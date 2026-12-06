import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyRange } from '@ngx-daisy/native/range';
import { DsyDiff, DsyDiffAfter, DsyDiffBefore } from './diff';

@Component({
  imports: [DsyDiff, DsyDiffAfter, DsyDiffBefore],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout
      dsyDiff
      [(position)]="position"
      [disabled]="disabled()"
      beforeLabel="Original card"
      beforeDescription="The date and tracking ID have the same emphasis"
    >
      <Label dsyDiffBefore text="Original artwork"></Label>
      <Label dsyDiffAfter text="Updated artwork"></Label>
    </StackLayout>
  `,
})
class Host {
  readonly position = signal(25);
  readonly disabled = signal(false);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const diff = fixture.debugElement.query(By.directive(DsyDiff));
  const stage = diff.query(By.css('.dsy-native-diff-stage'));
  const measure = (direction: string) => {
    stage.triggerEventHandler('layoutChanged', {
      object: {
        direction,
        getActualSize: () => ({ width: 320, height: 140 }),
      },
    });
    fixture.detectChanges();
  };
  const clip = diff.query(By.css('.dsy-native-diff-clip')).nativeElement;
  const before = diff.query(By.css('.dsy-native-diff-before')).nativeElement;
  const slider = diff.query(By.directive(DsyRange));
  return { fixture, diff, stage, clip, before, slider, measure };
}

it('keeps both layers at the original scale while clipping from the current layout start', () => {
  const { diff, stage, clip, before, measure, fixture } = setup();
  measure('ltr');
  expect(clip.width).toBe(80);
  expect(before.width).toBe(320);
  expect(before.left).toBe(0);
  expect(stage.nativeElement.accessibilityHidden).toBe(true);
  expect(stage.nativeElement.isUserInteractionEnabled).toBe(false);
  expect(before.querySelector('label').getAttribute('text')).toBe('Original artwork');
  expect(diff.nativeElement.querySelector('label').accessibilityLabel).toBe(
    'Original card, The date and tracking ID have the same emphasis',
  );

  measure('rtl');
  expect(before.left).toBe(-240);
  fixture.componentInstance.position.set(130);
  fixture.detectChanges();
  expect(clip.width).toBe(320);
  expect(before.left).toBe(0);
  expect(fixture.componentInstance.position()).toBe(130);
});

it('commits only the typed range value, syncs accessible text and guards disabled edits', () => {
  const { fixture, slider } = setup();
  const host = fixture.componentInstance;
  slider.triggerEventHandler('valueChange', { value: 70 });
  expect(host.position()).toBe(25);
  (slider.componentInstance as DsyRange).value.set(72);
  fixture.detectChanges();
  expect(host.position()).toBe(72);
  expect(slider.nativeElement.accessibilityValue).toBe('72% before');

  host.disabled.set(true);
  fixture.detectChanges();
  (slider.componentInstance as DsyRange).value.set(40);
  fixture.detectChanges();
  expect(host.position()).toBe(72);
});
