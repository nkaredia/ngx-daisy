import { Component, NO_ERRORS_SCHEMA, signal, type TemplateRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, readonly } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import {
  DsyNativeMenuService,
  type DsyNativeMenuItem,
  type DsyNativeMenuItemContext,
} from '@ngx-daisy/native/menu';
import type { DsyPopoverCloseReason } from '@ngx-daisy/native/popover';
import { ReplaySubject } from 'rxjs';
import { DsyAutocomplete, DsyAutocompleteOptionTemplate } from './autocomplete';

vi.mock('@nativescript/core', () => ({
  AbsoluteLayout: class AbsoluteLayout {},
  Application: {},
  CSSType: () => () => {},
  GridLayout: class GridLayout {},
  isIOS: false,
  getRootLayout: vi.fn(),
}));
vi.mock('@nativescript/angular', () => ({
  registerElement: vi.fn(),
  generateNativeScriptView: vi.fn(),
}));

interface CapturedRequest {
  readonly items: () => readonly DsyNativeMenuItem[];
  readonly interaction: 'modal' | 'nonmodal';
  readonly itemTemplate?: TemplateRef<DsyNativeMenuItemContext>;
  readonly selected: (id: string) => void;
}

@Component({
  imports: [DsyAutocomplete, DsyAutocompleteOptionTemplate, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <TextField
      dsyAutocomplete
      [formField]="fields.destination"
      [options]="options"
      inputClass="consumer-input"
    >
      <ng-template dsyAutocompleteOption let-place let-active="active">
        <Label [text]="place.description" [class.active]="active"></Label>
      </ng-template>
    </TextField>
  `,
})
class Host {
  readonly options = [
    { value: 'Portland', description: 'Oregon' },
    { value: 'Porto', description: 'Portugal' },
    { value: 'Portsmouth', description: 'Unavailable', disabled: true },
  ];
  readonly profile = signal({ destination: '' });
  readonly locked = signal(false);
  readonly fields = form(this.profile, (path) => readonly(path.destination, this.locked));
}

function create() {
  let request: CapturedRequest;
  const open = vi.fn(
    (_anchor, items: CapturedRequest['items'], config: Omit<CapturedRequest, 'items'>) => {
      request = { ...config, items };
      const closed = new ReplaySubject<DsyPopoverCloseReason>(1);
      const close = (reason: DsyPopoverCloseReason = 'dismiss') => {
        closed.next(reason);
        closed.complete();
      };
      return { close, closed, opened: Promise.resolve() };
    },
  );
  TestBed.configureTestingModule({
    providers: [{ provide: DsyNativeMenuService, useValue: { open } }],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const field = fixture.debugElement.query(By.directive(DsyAutocomplete));
  const control = field.componentInstance as DsyAutocomplete;
  const nativeEditor = field.nativeElement;
  const dismiss = vi.fn(() => field.triggerEventHandler('blur', {}));
  nativeEditor.dismissSoftInput = dismiss;
  nativeEditor.isLoaded = true;
  field.triggerEventHandler('loaded', {});
  field.triggerEventHandler('focus', {});
  fixture.detectChanges();

  function edit(value: string): void {
    field.triggerEventHandler('textChange', { value, object: nativeEditor });
    fixture.detectChanges();
  }

  return {
    fixture,
    field,
    control,
    edit,
    open,
    request: () => request,
    host: fixture.componentInstance,
    dismiss,
  };
}

it('keeps typing while one nonmodal list filters and renders the authored option', () => {
  const { field, host, edit, open, request } = create();
  edit('Po');
  expect(open).toHaveBeenCalledTimes(1);
  const suggestions = request();
  expect(suggestions.interaction).toBe('nonmodal');
  expect(suggestions.items().map(({ id }) => id)).toEqual(['Portland', 'Porto', 'Portsmouth']);

  edit('Portl');
  expect(host.profile().destination).toBe('Portl');
  expect(host.fields.destination().touched()).toBe(false);
  expect(field.nativeElement.editable).toBe(true);
  expect(field.nativeElement.classList.contains('dsy-native-field')).toBe(true);
  expect(field.nativeElement.classList.contains('consumer-input')).toBe(true);
  expect(open).toHaveBeenCalledTimes(1);

  const [item] = suggestions.items();
  const custom = suggestions.itemTemplate!.createEmbeddedView({ $implicit: item, checked: false });
  custom.detectChanges();
  const label = custom.rootNodes.find((node) => node.nodeName === 'LABEL');
  expect(label.text).toBe('Oregon');
  expect(label.classList.contains('active')).toBe(true);
  custom.destroy();
});

it('dismisses suggestions until the next edit and commits a selected option exactly once', () => {
  const { fixture, host, control, edit, open, request, dismiss } = create();
  const touched = vi.fn();
  const selected = vi.fn();
  control.touch.subscribe(touched);
  control.optionSelected.subscribe(selected);

  edit('Po');
  control.close();
  fixture.detectChanges();
  expect(open).toHaveBeenCalledTimes(1);
  edit('Por');
  expect(open).toHaveBeenCalledTimes(2);

  const menu = request();
  menu.selected('Portsmouth');
  expect(selected).not.toHaveBeenCalled();
  menu.selected('Portland');
  menu.selected('Portland');
  fixture.detectChanges();
  expect(host.profile().destination).toBe('Portland');
  expect(host.fields.destination().touched()).toBe(true);
  expect(touched).toHaveBeenCalledTimes(1);
  expect(selected).toHaveBeenCalledExactlyOnceWith(host.options[0]);
  expect(dismiss).toHaveBeenCalledTimes(1);
});

it('rejects stale selection and text when the field becomes read-only', () => {
  const { fixture, host, edit, request } = create();
  edit('Po');
  const menu = request();
  host.locked.set(true);
  fixture.detectChanges();
  menu.selected('Portland');
  edit('Portland');
  expect(host.profile().destination).toBe('Po');
  expect(host.fields.destination().touched()).toBe(false);
});
