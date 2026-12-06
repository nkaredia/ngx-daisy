import { Component, NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyButton } from '@ngx-daisy/native/button';
import { DSY_MOTION_CONFIG } from '@ngx-daisy/native/motion';
import { DsyToast, DsyToastService } from '@ngx-daisy/native/toast';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@nativescript/core', () => ({ isIOS: true, Utils: {} }));

@Component({
  imports: [DsyToast],
  providers: [DsyToastService],
  schemas: [NO_ERRORS_SCHEMA],
  template: `<input aria-label="Background field" /><StackLayout dsyToast></StackLayout>`,
})
class OutletHost {}

afterEach(() => vi.useRealTimers());

describe('native Toast', () => {
  it('keeps messages persistent by default and prevents a timer from outliving its service', () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(OutletHost);
    const service = fixture.debugElement.injector.get(DsyToastService);
    const id = service.show('Export is ready');
    vi.advanceTimersByTime(60_000);
    expect(service.messages().map((message) => message.id)).toEqual([id]);
    service.show('Sync complete', { duration: 1000 });
    fixture.destroy();
    expect(service.messages()).toEqual([]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps timed notifications while one pause remains and uses their remaining duration', () => {
    vi.useFakeTimers();
    const service = TestBed.inject(DsyToastService);
    const id = service.show('Sync complete', { duration: 1000 });
    vi.advanceTimersByTime(250);
    service.pause(id, 'message-focus');
    service.pause(id, 'touch');
    vi.advanceTimersByTime(5000);
    service.resume(id, 'touch');
    vi.advanceTimersByTime(5000);
    expect(service.messages()).toHaveLength(1);
    service.resume(id, 'message-focus');
    vi.advanceTimersByTime(749);
    expect(service.messages()).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(service.messages()).toEqual([]);

    service.show('Keep this message', { duration: 1000 });
    service.setAccessibility({ persistent: true });
    service.setAccessibility({ persistent: false });
    vi.advanceTimersByTime(10_000);
    expect(service.messages().map((message) => message.text)).toEqual(['Keep this message']);
  });

  it('announces an attached iOS toast once and dismisses it without moving existing focus', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: DSY_MOTION_CONFIG, useValue: { enabled: false } }],
    });
    const fixture = TestBed.createComponent(OutletHost);
    const service = fixture.debugElement.injector.get(DsyToastService);
    const input = fixture.nativeElement.querySelector('input');
    document.body.appendChild(fixture.nativeElement);
    input.focus();
    try {
      service.show('Export is ready');
      fixture.detectChanges();
      const row = fixture.nativeElement.querySelector('[dsyNativeToastRow]');
      row.isLoaded = true;
      row.accessibilityAnnouncement = vi.fn();
      row.dispatchEvent(new Event('loaded'));
      fixture.detectChanges();
      row.dispatchEvent(new Event('loaded'));
      fixture.detectChanges();
      expect(row.accessibilityAnnouncement).toHaveBeenCalledExactlyOnceWith('Export is ready');
      expect(document.activeElement).toBe(input);
      const button = fixture.debugElement.query(By.directive(DsyButton));
      expect(button.injector.get(DsyButton).accessibleLabel()).toBe('Dismiss: Export is ready');
      button.triggerEventHandler('tap', { eventName: 'tap' });
      fixture.detectChanges();
      expect(service.messages()).toEqual([]);
      expect(document.activeElement).toBe(input);
    } finally {
      fixture.nativeElement.remove();
    }
  });
});
