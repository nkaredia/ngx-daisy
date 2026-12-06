import { ChangeDetectionStrategy, Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import type { TextField } from '@nativescript/core';
import { dateMask } from '@ngx-daisy/core/input-mask/date';
import { patternMask } from '@ngx-daisy/core/input-mask/pattern';
import { DsyMaskedInput } from './masked-input';
import { DSY_NATIVE_MASK_BINDER } from './mask-binding';

vi.mock('@nativescript/core', () => ({ isIOS: false, Application: {} }));

@Component({
  imports: [DsyMaskedInput, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <TextField dsyMaskedInput [mask]="reference" [formField]="fields.formatted"></TextField>
    <TextField dsyMaskedInput [mask]="reference" mode="raw" [formField]="fields.raw"></TextField>
    <TextField dsyMaskedInput [mask]="date" mode="typed" [formField]="fields.day"></TextField>
  `,
})
class Host {
  readonly reference = patternMask({ pattern: 'AA-##' });
  readonly date = dateMask();
  readonly data = signal<{ formatted: string; raw: string; day: Date | null }>({
    formatted: '',
    raw: '',
    day: null,
  });
  readonly fields = form(this.data);
}

function mount() {
  const editors: Array<{ node: TextField; edit(display: string): void; dispose: () => void }> = [];
  TestBed.configureTestingModule({
    providers: [
      {
        provide: DSY_NATIVE_MASK_BINDER,
        useValue: (
          node: TextField,
          _mask: unknown,
          _editable: unknown,
          publish: (display: string) => void,
        ) => {
          const dispose = vi.fn();
          editors.push({
            node,
            dispose,
            edit(display) {
              node.text = display;
              publish(display);
            },
          });
          return {
            write: (display: string) => (node.text = display),
            dispose,
            endEditing: vi.fn(),
          };
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const components = fixture.debugElement.queryAll(By.directive(DsyMaskedInput));
  for (const component of components) component.triggerEventHandler('loaded', {});
  return { fixture, host: fixture.componentInstance, components, editors };
}

it('uses one Signal Forms contract for formatted, raw and typed values', () => {
  const { fixture, host, editors } = mount();
  const [formatted, raw, typed] = editors;
  formatted.edit('AB-12');
  raw.edit('CD-56');
  typed.edit('2026-12-0');
  fixture.detectChanges();

  expect(host.data()).toEqual({ formatted: 'AB-12', raw: 'CD56', day: null });
  expect(typed.node.text).toBe('2026-12-0');
  typed.edit('2026-12-07');
  fixture.detectChanges();
  expect(host.data().day).toEqual(new Date('2026-12-07T00:00:00Z'));
});

it('retains drafts that store a typed null and clears them on a Signal Forms reset', () => {
  const { fixture, host, editors } = mount();
  editors[2].edit('2026-12');
  fixture.detectChanges();
  expect(host.data().day).toBeNull();
  expect(editors[2].node.text).toBe('2026-12');
  host.fields.day().reset(null);
  fixture.detectChanges();
  expect(editors[2].node.text).toBe('');
});

it('renders parent-model writes without a native edit and ignores duplicate blur notifications', () => {
  const { fixture, host, editors, components } = mount();
  host.data.set({ formatted: 'WX34', raw: 'CD56', day: new Date('2026-12-09T00:00:00Z') });
  fixture.detectChanges();
  expect(editors.map(({ node }) => node.text)).toEqual(['WX-34', 'CD-56', '2026-12-09']);
  expect(host.data().formatted).toBe('WX34');
  const touch = vi.fn();
  (components[0].componentInstance as DsyMaskedInput).touch.subscribe(touch);
  components[0].triggerEventHandler('focus', {});
  components[0].triggerEventHandler('blur', {});
  components[0].triggerEventHandler('blur', {});
  expect(touch).toHaveBeenCalledTimes(1);
  fixture.destroy();
  expect(editors[0].dispose).toHaveBeenCalledOnce();
});
