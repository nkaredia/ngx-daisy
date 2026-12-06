import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyLink } from '@ngx-daisy/native/link';
import { DsyBreadcrumbItem, DsyBreadcrumbs } from './public-api';

vi.mock('@nativescript/core', () => ({ isIOS: true, isAndroid: false, Utils: {} }));

@Component({
  imports: [DsyBreadcrumbs, DsyBreadcrumbItem],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <ScrollView dsyBreadcrumbs label="Project trail">
      <GridLayout
        dsyBreadcrumbItem
        text="Projects"
        [current]="!invoice()"
        (pressed)="invoice.set(false)"
      ></GridLayout>
      @if (invoice()) {
        <GridLayout dsyBreadcrumbItem text="Invoices" current></GridLayout>
      }
    </ScrollView>
  `,
})
class Host {
  readonly invoice = signal(true);
}

it('keeps ancestor navigation actionable and represents the current page as static text', async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const ancestor = fixture.debugElement.query(By.directive(DsyLink));
  const current = () => fixture.nativeElement.querySelector('.dsy-native-breadcrumb-current');
  expect(ancestor.nativeElement.accessibilityLabel).toBe('Projects');
  expect(current().accessibilityLabel).toBe('Invoices, Current page');
  expect(fixture.nativeElement.querySelectorAll('.dsy-native-breadcrumb-separator')).toHaveLength(
    1,
  );

  ancestor.triggerEventHandler('tap', {});
  await fixture.whenStable();
  expect(fixture.componentInstance.invoice()).toBe(false);
  expect(fixture.debugElement.queryAll(By.directive(DsyLink))).toHaveLength(0);
  expect(current().accessibilityLabel).toBe('Projects, Current page');
  expect(fixture.nativeElement.querySelector('.dsy-native-breadcrumb-separator')).toBeNull();
});
