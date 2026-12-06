import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyPagination, type DsyPageEvent } from './public-api';

vi.mock('@nativescript/core', () => ({ isIOS: false, Utils: {} }));

@Component({
  imports: [DsyPagination],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout
      dsyPagination
      [pageIndex]="page()"
      [length]="length()"
      [disabled]="disabled()"
      (pageChange)="events.push($event)"
    ></GridLayout>
  `,
})
class Host {
  readonly page = signal(2);
  readonly length = signal(25);
  readonly disabled = signal(false);
  readonly events: DsyPageEvent[] = [];
}

it('emits one normalized event when navigating and displays a clamped final page', async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const host = fixture.componentInstance;
  const control = fixture.debugElement.query(By.directive(DsyPagination));
  const paginator: DsyPagination = control.componentInstance;
  const status = () => control.nativeElement.querySelector('label').text;
  expect(status()).toBe('Page 3 of 3');
  paginator.go(3);
  paginator.go(1);
  paginator.go(1);
  paginator.go(NaN);
  await fixture.whenStable();
  expect(status()).toBe('Page 2 of 3');
  expect(host.events).toEqual([{ pageIndex: 1, previousPageIndex: 2, pageSize: 10, length: 25 }]);

  host.length.set(4);
  host.disabled.set(true);
  await fixture.whenStable();
  paginator.go(1);
  expect(status()).toBe('Page 1 of 1');
  expect(host.events).toHaveLength(1);
});
