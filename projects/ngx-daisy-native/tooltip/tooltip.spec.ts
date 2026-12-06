import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyPopoverService, type DsyPopoverCloseReason } from '@ngx-daisy/native/popover';
import { DsyTooltip } from '@ngx-daisy/native/tooltip';
import { Subject } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@nativescript/core', () => ({
  AbsoluteLayout: class AbsoluteLayout {},
  Application: {},
  CSSType: () => () => {},
  GridLayout: class GridLayout {},
  isIOS: true,
  Utils: {},
}));
vi.mock('@nativescript/angular', () => ({ registerElement: vi.fn() }));

@Component({
  imports: [DsyButton, DsyTooltip],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <Button
      dsyButton
      text="Receipt help"
      [dsyTooltip]="message()"
      [tooltipDisabled]="disabled()"
      (pressed)="pressed.update(increment)"
    ></Button>
  `,
})
class HelpHost {
  readonly message = signal('Receipts go to the billing contact.');
  readonly disabled = signal(false);
  readonly pressed = signal(0);
  readonly increment = (count: number) => count + 1;
}

function popover() {
  const closed = new Subject<DsyPopoverCloseReason>();
  let finishOpen!: () => void;
  const ref = {
    opened: new Promise<void>((resolve) => (finishOpen = resolve)),
    closed,
    close: vi.fn(),
  };
  return { ref, finishOpen };
}

function createHost() {
  const first = popover();
  const second = popover();
  const open = vi.fn().mockReturnValueOnce(first.ref).mockReturnValueOnce(second.ref);
  TestBed.configureTestingModule({
    providers: [{ provide: DsyPopoverService, useValue: { open } }],
  });
  const fixture = TestBed.createComponent(HelpHost);
  fixture.detectChanges();
  const node = fixture.debugElement.query(By.directive(DsyTooltip));
  const anchor = node.nativeElement;
  anchor.isLoaded = true;
  anchor.accessibilityAnnouncement = vi.fn();
  return { fixture, node, anchor, tooltip: node.injector.get(DsyTooltip), open, first, second };
}

describe('native Tooltip', () => {
  it('opens a nonmodal layer using ordinary button activation and announces the message', async () => {
    const { fixture, node, anchor, tooltip, open, first } = createHost();
    node.triggerEventHandler('tap', { eventName: 'tap' });
    expect(fixture.componentInstance.pressed()).toBe(1);
    expect(open).toHaveBeenCalledOnce();
    expect(open).toHaveBeenCalledWith(
      anchor,
      expect.any(Function),
      expect.objectContaining({
        interaction: 'nonmodal',
        placement: 'top',
        align: 'end',
      }),
    );
    expect(tooltip.opened()).toBe(true);
    first.finishOpen();
    await first.ref.opened;
    expect(anchor.accessibilityAnnouncement).toHaveBeenCalledExactlyOnceWith(
      'Receipts go to the billing contact.',
    );

    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();
    expect(first.ref.close).toHaveBeenCalledOnce();
    expect(tooltip.opened()).toBe(false);
    node.triggerEventHandler('tap', { eventName: 'tap' });
    expect(fixture.componentInstance.pressed()).toBe(2);
    expect(node.injector.get(DsyButton).isDisabled()).toBe(false);
    expect(open).toHaveBeenCalledOnce();
  });

  it('ignores stale announcements and close events when a help button reopens', async () => {
    const { fixture, anchor, tooltip, first, second } = createHost();
    tooltip.show();
    tooltip.hide();
    tooltip.show();
    first.ref.closed.next('dismiss');
    first.finishOpen();
    await first.ref.opened;
    expect(tooltip.opened()).toBe(true);
    expect(anchor.accessibilityAnnouncement).not.toHaveBeenCalled();
    fixture.destroy();
    expect(second.ref.close).toHaveBeenCalledWith('owner');
    second.finishOpen();
    await second.ref.opened;
    expect(anchor.accessibilityAnnouncement).not.toHaveBeenCalled();
  });
});
