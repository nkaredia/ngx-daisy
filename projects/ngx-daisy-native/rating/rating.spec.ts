import { Component, NO_ERRORS_SCHEMA, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, readonly } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { DsyRange } from '@ngx-daisy/native/range';
import { DsyRating } from './rating';

vi.mock('@nativescript/core', () => ({
  Color: class {},
  ImageSource: class {},
  Utils: {},
  isIOS: false,
  isAndroid: false,
}));

@Component({
  imports: [DsyRating, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyRating [formField]="fields.rating" [half]="half()" allowClear></StackLayout>
  `,
})
class Host {
  readonly data = signal<{ rating: number | null }>({ rating: null });
  readonly locked = signal(false);
  readonly half = signal(false);
  readonly fields = form(this.data, (path) => readonly(path.rating, this.locked));
  readonly rating = viewChild.required(DsyRating);
}

it('commits one form edit when iOS delivers the same rating press twice', () => {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const host = fixture.componentInstance;
  const choices = fixture.debugElement.queryAll(By.css('button'));
  const touched = vi.fn();
  host.rating().touch.subscribe(touched);

  // UIKit can dispatch both callbacks before change detection refreshes the selected mark.
  choices[3].triggerEventHandler('tap', {});
  choices[3].triggerEventHandler('tap', {});
  fixture.detectChanges();
  expect(host.data().rating).toBe(4);
  expect(host.fields.rating().touched()).toBe(true);
  expect(touched).toHaveBeenCalledTimes(1);
  expect(choices[3].nativeElement.accessibilityRole).toBe('radioButton');
});

it('accepts half-step slider values and keeps a read-only form value intact', () => {
  const fixture = TestBed.createComponent(Host);
  const host = fixture.componentInstance;
  host.half.set(true);
  fixture.detectChanges();
  const slider = fixture.debugElement.query(By.directive(DsyRange));
  slider.injector.get(DsyRange).value.set(3.5);
  fixture.detectChanges();
  expect(host.data().rating).toBe(3.5);
  host.locked.set(true);
  fixture.detectChanges();
  slider.injector.get(DsyRange).value.set(2.5);
  fixture.detectChanges();
  expect(host.data().rating).toBe(3.5);
});
