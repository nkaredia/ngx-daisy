import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyStack, DsyStackItem, type DsyStackPosition } from './public-api';

@Component({
  imports: [DsyStack, DsyStackItem],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyStack [position]="position()">
      @if (showFirst()) {
        <Label dsyStackItem text="Front"></Label>
      }
      <Label dsyStackItem text="Second"></Label>
      <Label dsyStackItem text="Third"></Label>
      <Label dsyStackItem text="Fourth"></Label>
    </GridLayout>
  `,
})
class Host {
  readonly showFirst = signal(true);
  readonly position = signal<DsyStackPosition>('bottom');
}

it('reserves space for the stack and leaves only the front view interactive and accessible', async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const items = () =>
    fixture.debugElement.queryAll(By.directive(DsyStackItem)).map((node) => node.nativeElement);
  const [front, rear, , hidden] = items();
  expect(front.getAttribute('isUserInteractionEnabled')).toBe('true');
  expect(front.getAttribute('accessibilityHidden')).toBe('false');
  expect(front.getAttribute('margin')).toBe('0 0 16 0');
  expect(Number(front.getAttribute('zIndex'))).toBeGreaterThan(Number(rear.getAttribute('zIndex')));
  expect(rear.getAttribute('isUserInteractionEnabled')).toBe('false');
  expect(rear.getAttribute('accessibilityHidden')).toBe('true');
  expect(hidden.getAttribute('visibility')).toBe('collapse');

  fixture.componentInstance.showFirst.set(false);
  fixture.componentInstance.position.set('top');
  await fixture.whenStable();
  expect(items()[0]).toBe(rear);
  expect(rear.getAttribute('isUserInteractionEnabled')).toBe('true');
  expect(rear.getAttribute('accessibilityHidden')).toBe('false');
  expect(rear.getAttribute('margin')).toBe('16 0 0 0');
  expect(hidden.getAttribute('visibility')).toBe('visible');
});
