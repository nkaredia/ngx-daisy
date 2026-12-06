import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyJoin, DsyJoinItem, type DsyJoinOrientation } from './public-api';

@Component({
  imports: [DsyJoin, DsyJoinItem],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyJoin [orientation]="orientation()">
      @if (showFirst()) {
        <Label dsyJoinItem text="Start"></Label>
      }
      <Label dsyJoinItem text="Middle"></Label>
      <Label dsyJoinItem text="End"></Label>
    </StackLayout>
  `,
})
class Host {
  readonly showFirst = signal(true);
  readonly orientation = signal<DsyJoinOrientation>('horizontal');
}

it('updates the native orientation and joined edges when projected views change', async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const layout = fixture.debugElement.query(By.directive(DsyJoin)).nativeElement;
  const items = () =>
    fixture.debugElement.queryAll(By.directive(DsyJoinItem)).map((node) => node.nativeElement);
  const edges = (axis: DsyJoinOrientation, edge: 'leading' | 'trailing') =>
    `dsy-native-join-${axis}-${edge}-edge`;
  const [first, middle, last] = items().map((item) => item.classList);
  expect(layout.orientation).toBe('horizontal');
  expect(first.contains(edges('horizontal', 'leading'))).toBe(false);
  expect(first.contains(edges('horizontal', 'trailing'))).toBe(true);
  expect(middle.contains(edges('horizontal', 'leading'))).toBe(true);
  expect(middle.contains(edges('horizontal', 'trailing'))).toBe(true);
  expect(last.contains(edges('horizontal', 'trailing'))).toBe(false);

  fixture.componentInstance.orientation.set('vertical');
  fixture.componentInstance.showFirst.set(false);
  await fixture.whenStable();
  expect(layout.orientation).toBe('vertical');
  expect(middle.contains(edges('horizontal', 'leading'))).toBe(false);
  expect(middle.contains(edges('vertical', 'leading'))).toBe(false);
  expect(middle.contains(edges('vertical', 'trailing'))).toBe(true);
  expect(last.contains(edges('vertical', 'leading'))).toBe(true);
});
