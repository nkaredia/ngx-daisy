import { Grid, GridCell, GridCellWidget, GridRow } from '@angular/aria/grid';
import { Toolbar, ToolbarWidget } from '@angular/aria/toolbar';
import {
  ChangeDetectionStrategy,
  Component,
  getDebugNode,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyCalendar } from '@ngx-daisy/cdk/calendar';
import { provideDaisyUI } from '@ngx-daisy/cdk/config';
import { DsyJoin, DsyJoinItem } from '@ngx-daisy/cdk/join';

// A calendar-shaped Aria grid compared with the shipped calendar and its real form contract.
@Component({
  imports: [DsyCalendar, FormField, Grid, GridRow, GridCell, GridCellWidget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <dsy-calendar aria-label="Shipment date" [formField]="fields.date" [dateFilter]="available" />
    <div class="react-day-picker">
      <table
        ngGrid
        class="rdp-month_grid"
        aria-label="Grid date probe"
        [enableSelection]="false"
        [softDisabled]="false"
        rowWrap="nowrap"
        colWrap="continuous"
      >
        <tbody class="rdp-weeks">
          @for (week of weeks; track $index) {
            <tr ngGridRow class="rdp-week">
              @for (date of week; track date) {
                <td
                  ngGridCell
                  class="rdp-day"
                  [disabled]="!available(date)"
                  [attr.aria-selected]="gridValue() === date"
                >
                  <button
                    ngGridCellWidget
                    type="button"
                    class="rdp-day_button"
                    [attr.data-date]="date"
                    [attr.disabled]="available(date) ? null : ''"
                    (click)="gridValue.set(date)"
                  >
                    {{ date }}
                  </button>
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
class CalendarEvaluation {
  readonly model = signal({ date: '2026-10-09' as string | null });
  readonly fields = form(this.model);
  readonly gridValue = signal('2026-10-09');
  readonly weeks = Array.from({ length: 3 }, (_, row) =>
    Array.from({ length: 7 }, (_, col) => `2026-10-${String(4 + row * 7 + col).padStart(2, '0')}`),
  );
  readonly available = (date: string) => !['2026-10-10', '2026-10-11', '2026-10-12'].includes(date);
}

@Component({
  imports: [DsyJoin, DsyJoinItem, DsyButton, Toolbar, ToolbarWidget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div
      dsyJoin
      ngToolbar
      aria-label="Document commands"
      [softDisabled]="false"
      [orientation]="axis()"
    >
      <button dsyButton dsyJoinItem ngToolbarWidget (click)="clicks.set(clicks() + 1)">Save</button>
      <button dsyButton dsyJoinItem ngToolbarWidget disabled>Unavailable</button>
      @if (showLoading()) {
        <button dsyButton dsyJoinItem ngToolbarWidget loading [disabled]="mirrorLoading()">
          Pending
        </button>
      }
      <button dsyButton dsyJoinItem ngToolbarWidget>Export</button>
    </div>
  `,
})
class JoinToolbarEvaluation {
  readonly axis = signal<'horizontal' | 'vertical'>('horizontal');
  readonly showLoading = signal(false);
  readonly mirrorLoading = signal(false);
  readonly clicks = signal(0);
}

// Mirrors the Speed Dial boundary: the caller declares actions and the component owns their group.
@Component({
  selector: 'evaluation-projected-toolbar',
  imports: [Toolbar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `<div ngToolbar aria-label="Quick actions" class="dsy-fab-actions">
    <ng-content />
  </div>`,
})
class ProjectedToolbarEvaluation {}

@Component({
  imports: [ProjectedToolbarEvaluation, ToolbarWidget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `<evaluation-projected-toolbar
    ><button ngToolbarWidget type="button">Create</button></evaluation-projected-toolbar
  >`,
})
class ProjectedToolbarHost {}

async function render<T>(component: Type<T>) {
  const fixture = TestBed.createComponent(component);
  await fixture.whenStable();
  return { fixture, state: fixture.componentInstance, root: fixture.nativeElement as HTMLElement };
}

function press(target: HTMLElement, key: string, modifiers: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    ...modifiers,
    key,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
}

function day(scope: Element, date: string): HTMLButtonElement {
  return scope.querySelector<HTMLButtonElement>(`[data-date="${date}"]`)!;
}

describe('Web Angular Aria catalog evaluation', () => {
  it('preserves the shipped Calendar date model and DayPicker hooks under combined prefixes', async () => {
    TestBed.configureTestingModule({
      providers: [provideDaisyUI({ prefix: 'd-', tailwindPrefix: 'tw' })],
    });
    const { fixture, root, state } = await render(CalendarEvaluation);
    const calendar = root.querySelector('dsy-calendar')!;
    const friday = day(calendar, '2026-10-09');
    expect(calendar.querySelector('.dsy-calendar-view')!.classList).toContain(
      'tw:d-react-day-picker',
    );
    expect(friday.classList).toContain('tw:rdp-day_button');
    expect(friday.classList).toContain('rdp-day_button');
    expect(friday.closest('td')!.getAttribute('aria-selected')).toBe('true');

    friday.focus();
    expect(press(friday, 'PageDown').defaultPrevented).toBe(true);
    await fixture.whenStable();
    expect(document.activeElement).toBe(day(calendar, '2026-11-09'));
    expect(
      press(document.activeElement as HTMLElement, 'PageDown', { altKey: true }).defaultPrevented,
    ).toBe(true);
    await fixture.whenStable();
    expect(document.activeElement).toBe(day(calendar, '2027-11-09'));
    expect(state.model().date).toBe('2026-10-09');
    day(calendar, '2027-11-09').click();
    expect(state.model().date).toBe('2027-11-09');
  });

  it('moves through a styled Grid without selecting dates and leaves PageDown for calendar logic', async () => {
    const { root, fixture, state } = await render(CalendarEvaluation);
    const grid = root.querySelector('[ngGrid]')!;
    const friday = day(grid, '2026-10-09');
    expect(friday.closest('td')!.getAttribute('aria-selected')).toBeNull();
    friday.focus();
    press(friday, 'ArrowRight');
    await fixture.whenStable();
    const tuesday = day(grid, '2026-10-13');
    expect(document.activeElement).toBe(tuesday);
    expect(tuesday.classList).toContain('rdp-day_button');
    expect(tuesday.closest('td')!.getAttribute('role')).toBe('gridcell');
    expect(state.gridValue()).toBe('2026-10-09');
    expect(press(tuesday, 'PageDown').defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(tuesday);
    expect(press(tuesday, 'Enter').defaultPrevented).toBe(false);
    tuesday.click();
    expect(state.gridValue()).toBe('2026-10-13');
  });

  it('finds different targets for disabled dates in Grid and Calendar vertical navigation', async () => {
    const { root, fixture } = await render(CalendarEvaluation);
    const calendar = root.querySelector('dsy-calendar')!;
    const grid = root.querySelector('[ngGrid]')!;
    const shippedMonday = day(calendar, '2026-10-05');
    const probeMonday = day(grid, '2026-10-05');
    shippedMonday.focus();
    press(shippedMonday, 'ArrowDown');
    await fixture.whenStable();
    expect(document.activeElement).toBe(day(calendar, '2026-10-13'));
    probeMonday.focus();
    press(probeMonday, 'ArrowDown');
    await fixture.whenStable();
    expect(document.activeElement).toBe(day(grid, '2026-10-19'));
  });

  it('keeps explicit Join toolbar classes and skips native disabled commands', async () => {
    TestBed.configureTestingModule({
      providers: [provideDaisyUI({ prefix: 'd-', tailwindPrefix: 'tw' })],
    });
    const { root, fixture, state } = await render(JoinToolbarEvaluation);
    const toolbar = root.querySelector('[role="toolbar"]')!;
    const [save, unavailable, exportCommand] = toolbar.querySelectorAll('button');
    expect(toolbar.classList).toContain('tw:d-join');
    expect(save.classList).toContain('tw:d-join-item');
    expect(save.classList).toContain('tw:d-btn');
    expect(unavailable.disabled).toBe(true);
    expect(save.tabIndex).toBe(0);
    expect(exportCommand.tabIndex).toBe(-1);
    save.focus();
    press(save, 'ArrowRight');
    await fixture.whenStable();
    expect(document.activeElement).toBe(exportCommand);
    expect(exportCommand.tabIndex).toBe(0);
    expect(press(exportCommand, 'Enter').defaultPrevented).toBe(false);
    press(exportCommand, 'Home');
    await fixture.whenStable();
    expect(document.activeElement).toBe(save);
    save.click();
    expect(state.clicks()).toBe(1);
  });

  it('finds the Toolbar gaps for composed loading, typeahead and Speed Dial arrow axes', async () => {
    const { root, fixture, state } = await render(JoinToolbarEvaluation);
    state.axis.set('vertical');
    state.showLoading.set(true);
    await fixture.whenStable();
    const [save, , pending, exportCommand] = root.querySelectorAll('button');
    const widget = getDebugNode(pending)!.injector.get(ToolbarWidget);
    expect(getDebugNode(pending)!.injector.get(DsyButton).isDisabled()).toBe(true);
    expect(widget.disabled()).toBe(false);
    save.focus();
    expect(press(save, 'ArrowRight').defaultPrevented).toBe(false);
    expect(press(save, 'e').defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(save);
    press(save, 'ArrowDown');
    await fixture.whenStable();
    expect(widget.active()).toBe(true);

    state.mirrorLoading.set(true);
    await fixture.whenStable();
    expect(widget.disabled()).toBe(true);
    save.focus();
    press(save, 'Home');
    press(save, 'ArrowDown');
    await fixture.whenStable();
    expect(document.activeElement).toBe(exportCommand);
  });

  it('cannot provide a Toolbar context to caller-projected actions from an internal wrapper', () => {
    expect(() => TestBed.createComponent(ProjectedToolbarHost)).toThrow(/Toolbar/i);
  });
});
