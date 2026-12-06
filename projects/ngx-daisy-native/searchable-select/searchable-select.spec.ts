import { Component, NO_ERRORS_SCHEMA, ViewContainerRef, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, readonly } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import type { View } from '@nativescript/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyInput } from '@ngx-daisy/native/input';
import {
  DsyNativeMenuService,
  type DsyNativeMenuItem,
  type DsyNativeMenuOptions,
} from '@ngx-daisy/native/menu';
import type { DsyPopoverCloseReason } from '@ngx-daisy/native/popover';
import { DsySelectOptionTemplate } from '@ngx-daisy/native/select';
import { ReplaySubject } from 'rxjs';
import { DsySearchableSelect, type DsySearchableSelectOption } from './searchable-select';

vi.mock('@nativescript/core', () => ({
  AbsoluteLayout: class AbsoluteLayout {},
  Application: {},
  CSSType: () => () => {},
  GridLayout: class GridLayout {},
  ScrollView: class ScrollView {},
  Utils: {},
  getRootLayout: vi.fn(),
  isAndroid: false,
  isIOS: false,
}));
vi.mock('@nativescript/angular', () => ({
  generateNativeScriptView: vi.fn(),
  registerElement: vi.fn(),
}));

const workspaces: readonly DsySearchableSelectOption[] = [
  { value: 'ops', label: 'Operations Hub' },
  { value: 'design', label: 'Design Studio', description: 'Prototypes and handoff files' },
  { value: 'archive', label: 'Legacy Studio', description: 'Read-only archive', disabled: true },
];

@Component({
  imports: [DsySearchableSelect, DsySelectOptionTemplate, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout
      dsySearchableSelect
      [formField]="fields.workspace"
      [options]="options()"
      searchLabel="Search workspaces"
      emptyText="No workspaces match your search."
    >
      <ng-template dsySelectOption let-option let-selected="selected">
        <Label [text]="option.description" [class.selected]="selected"></Label>
      </ng-template>
    </GridLayout>
    <ng-container #popoverContent />
  `,
})
class Host {
  readonly options = signal(workspaces);
  readonly project = signal<{ workspace: string | null }>({ workspace: 'ops' });
  readonly locked = signal(false);
  readonly fields = form(this.project, ({ workspace }) => readonly(workspace, this.locked));
  readonly outlet = viewChild.required<unknown, ViewContainerRef>('popoverContent', {
    read: ViewContainerRef,
  });
}

function setup() {
  const requests: {
    options: DsyNativeMenuOptions;
    items: () => readonly DsyNativeMenuItem[];
    close(reason?: DsyPopoverCloseReason): void;
  }[] = [];
  const open = vi.fn(
    (_anchor: View, items: () => readonly DsyNativeMenuItem[], options: DsyNativeMenuOptions) => {
      const closed = new ReplaySubject<DsyPopoverCloseReason>(1);
      const close = vi.fn((reason: DsyPopoverCloseReason = 'dismiss') => {
        closed.next(reason);
        closed.complete();
      });
      requests.push({ options, items, close });
      return { close, closed: closed.asObservable(), opened: Promise.resolve() };
    },
  );
  TestBed.configureTestingModule({
    providers: [{ provide: DsyNativeMenuService, useValue: { open } }],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const host = fixture.componentInstance;
  const control = fixture.debugElement.query(By.directive(DsySearchableSelect))
    .componentInstance as DsySearchableSelect;
  const trigger = fixture.debugElement.query(By.directive(DsyButton));
  trigger.nativeElement.isLoaded = true;
  const editor = () => fixture.debugElement.query(By.directive(DsyInput));
  const request = () => requests.at(-1)!;

  const openPanel = () => {
    trigger.triggerEventHandler('tap', {});
    const panel = request();
    host.outlet().clear();
    host.outlet().createEmbeddedView(panel.options.pinnedHeader!, {});
    fixture.detectChanges();
    return panel;
  };

  const filter = (text: string) => {
    const field = editor();
    field.triggerEventHandler('textChange', { value: text, object: field.nativeElement });
    fixture.detectChanges();
  };

  return { fixture, control, host, editor, open, openPanel, request, filter };
}

it('filters a single anchored panel and locates its projected search editor for initial focus', () => {
  const { host, editor, open, openPanel, filter } = setup();
  const { options, items } = openPanel();
  expect(options.presentation).toBe('native');
  expect(options.initialFocus?.()).toBe(editor().nativeElement);
  expect(editor().nativeElement.accessibilityLabel).toBe('Search workspaces');
  expect(items().map(({ id }) => id)).toEqual(['ops', 'design', 'archive']);

  filter('  STUDIO  ');
  expect(items().map(({ id }) => id)).toEqual(['design', 'archive']);
  expect(open).toHaveBeenCalledTimes(1);
  expect(host.project().workspace).toBe('ops');
  expect(host.fields.workspace().touched()).toBe(false);

  const customOption = options.itemTemplate!.createEmbeddedView({
    $implicit: items()[0],
    checked: false,
  });
  customOption.detectChanges();
  const supportingText = customOption.rootNodes.find((node) => node.nodeName === 'LABEL');
  expect(supportingText.text).toBe('Prototypes and handoff files');
  customOption.destroy();

  filter('missing');
  expect(items()).toEqual([]);
  expect(options.emptyText).toBe('No workspaces match your search.');
  expect(host.project().workspace).toBe('ops');
});

it('dismisses without committing and rejects disabled and stale choices before one real commit', () => {
  const { fixture, host, control, openPanel, filter } = setup();
  const emit = vi.fn();
  const touched = vi.fn();
  control.optionSelected.subscribe(emit);
  control.touch.subscribe(touched);

  const first = openPanel();
  filter('missing');
  first.close();
  first.options.selected('design');
  expect(host.project().workspace).toBe('ops');
  expect(control.opened()).toBe(false);
  expect(emit).not.toHaveBeenCalled();
  expect(touched).toHaveBeenCalledTimes(1);

  const second = openPanel();
  expect(second.items().map(({ id }) => id)).toEqual(['ops', 'design', 'archive']);
  filter('studio');
  second.options.selected('archive');
  second.options.selected('ops');
  expect(emit).not.toHaveBeenCalled();
  expect(host.project().workspace).toBe('ops');
  second.options.selected('design');
  second.options.selected('design');
  fixture.detectChanges();
  expect(host.project().workspace).toBe('design');
  expect(host.fields.workspace().touched()).toBe(true);
  expect(emit).toHaveBeenCalledExactlyOnceWith('design');
  expect(second.close).toHaveBeenCalledExactlyOnceWith('selection');
  expect(touched).toHaveBeenCalledTimes(2);
});

it('commits a sole enabled keyboard match and closes safely if a live form becomes read-only', () => {
  const { fixture, host, control, editor, openPanel, filter } = setup();
  const emit = vi.fn();
  control.optionSelected.subscribe(emit);
  const first = openPanel();
  editor().triggerEventHandler('returnPress', {});
  expect(first.close).not.toHaveBeenCalled();
  filter('studio');
  editor().triggerEventHandler('returnPress', {});
  expect(first.close).toHaveBeenCalledExactlyOnceWith('selection');
  expect(emit).toHaveBeenCalledExactlyOnceWith('design');
  expect(host.project().workspace).toBe('design');

  const second = openPanel();
  host.options.set(workspaces.filter(({ value }) => value !== 'design'));
  fixture.detectChanges();
  expect(second.items().map(({ id }) => id)).toEqual(['ops', 'archive']);
  second.options.selected('design');
  expect(emit).toHaveBeenCalledTimes(1);
  host.locked.set(true);
  fixture.detectChanges();
  expect(second.close).toHaveBeenCalledExactlyOnceWith('owner');
  second.options.selected('ops');
  expect(host.project().workspace).toBe('design');
  expect(emit).toHaveBeenCalledTimes(1);
});
