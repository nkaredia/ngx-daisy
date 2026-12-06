import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { Button } from '@nativescript/core';
import { DsyPopoverService, type DsyPopoverCloseReason } from '@ngx-daisy/native/popover';
import { Subject } from 'rxjs';
import { DsyMegamenu, DsyMegamenuItem } from './public-api';

vi.mock('@nativescript/core', () => ({
  AbsoluteLayout: class AbsoluteLayout {},
  Application: {},
  CSSType: () => () => {},
  GridLayout: class GridLayout {},
  isIOS: false,
  Utils: {},
}));
vi.mock('@nativescript/angular', () => ({ registerElement: vi.fn() }));

@Component({
  imports: [DsyMegamenu, DsyMegamenuItem],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyMegamenu [(activeIndex)]="active" panelWidth="auto">
      @if (showItems()) {
        <ng-template dsyMegamenuItem="Docs"><Label text="Documentation"></Label></ng-template>
        <ng-template dsyMegamenuItem="Support"><Label text="Contact support"></Label></ng-template>
      }
    </GridLayout>
  `,
})
class Host {
  readonly active = signal<number | null>(null);
  readonly showItems = signal(true);
}

it('switches anchored templates and clears the active index if its item is removed', async () => {
  const dismissals = [new Subject<DsyPopoverCloseReason>(), new Subject<DsyPopoverCloseReason>()];
  const closes = [vi.fn(), vi.fn()];
  let opened = 0;
  const open = vi.fn((_anchor: Button, _content, _config) => {
    const index = opened++;
    return { closed: dismissals[index], close: closes[index], opened: Promise.resolve() };
  });
  TestBed.configureTestingModule({
    providers: [{ provide: DsyPopoverService, useValue: { open } }],
  });
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const buttons = [...fixture.nativeElement.querySelectorAll('button')];
  for (const button of buttons) button.dispatchEvent(new Event('loaded'));
  fixture.componentInstance.active.set(0);
  await fixture.whenStable();
  expect(open.mock.calls[0][2].label).toBe('Docs');

  fixture.componentInstance.active.set(1);
  await fixture.whenStable();
  expect(closes[0]).toHaveBeenCalledWith('superseded');
  expect(open.mock.calls[1][2].label).toBe('Support');
  dismissals[0].next('superseded');
  expect(fixture.componentInstance.active()).toBe(1);

  fixture.componentInstance.showItems.set(false);
  await fixture.whenStable();
  expect(closes[1]).toHaveBeenCalledWith('owner');
  expect(fixture.componentInstance.active()).toBeNull();

  fixture.componentInstance.showItems.set(true);
  await fixture.whenStable();
  for (const button of fixture.nativeElement.querySelectorAll('button')) {
    button.dispatchEvent(new Event('loaded'));
  }
  await fixture.whenStable();
  expect(open).toHaveBeenCalledTimes(2);
});
