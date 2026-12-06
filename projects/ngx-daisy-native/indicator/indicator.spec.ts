import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyIndicator, DsyIndicatorItem, type DsyIndicatorHorizontal } from './public-api';

@Component({
  imports: [DsyIndicator, DsyIndicatorItem],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyIndicator>
      <Label
        dsyIndicatorItem
        [horizontal]="position()"
        [decorative]="decorative()"
        text="New"
      ></Label>
      <Label text="Message"></Label>
    </GridLayout>
  `,
})
class Host {
  readonly decorative = signal(false);
  readonly position = signal<DsyIndicatorHorizontal>('end');
}

it('stacks the status above its content with independent placement and decoration', async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const indicator = fixture.debugElement.query(By.directive(DsyIndicator)).nativeElement;
  const item = fixture.debugElement.query(By.directive(DsyIndicatorItem)).nativeElement;
  expect(indicator.children[0].getAttribute('text')).toBe('Message');
  expect(indicator.children[1]).toBe(item);
  expect(item.getAttribute('horizontalAlignment')).toBe('end');
  expect(item.getAttribute('verticalAlignment')).toBe('top');
  expect(item.getAttribute('isUserInteractionEnabled')).toBe('false');
  expect(item.getAttribute('accessibilityHidden')).toBe('false');

  fixture.componentInstance.decorative.set(true);
  fixture.componentInstance.position.set('center');
  await fixture.whenStable();
  expect(item.getAttribute('accessibilityHidden')).toBe('true');
  expect(item.getAttribute('horizontalAlignment')).toBe('center');
});
