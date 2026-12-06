import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyKbd, DsyKbdGroup } from './public-api';

@Component({
  imports: [DsyKbd, DsyKbdGroup],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <FlexboxLayout dsyKbdGroup [label]="label()">
      <Label dsyKbd text="⌘" label="Command"></Label>
      <Label dsyKbd text="K"></Label>
    </FlexboxLayout>
    <Label dsyKbd text="Esc" label="Escape"></Label>
  `,
})
class Host {
  readonly label = signal('Command and K');
}

it('announces a named group once and retains standalone key labels', async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const group = fixture.debugElement.query(By.directive(DsyKbdGroup)).nativeElement;
  const [first, second, standalone] = fixture.debugElement
    .queryAll(By.directive(DsyKbd))
    .map((node) => node.nativeElement);
  expect(group.accessible).toBe(true);
  expect(group.accessibilityLabel).toBe('Command and K');
  expect(first.text).toBe('⌘');
  expect(first.accessibilityHidden).toBe(true);
  expect(second.accessibilityHidden).toBe(true);
  expect(standalone.accessibilityHidden).toBe(false);
  expect(standalone.accessibilityLabel).toBe('Escape');

  fixture.componentInstance.label.set('');
  await fixture.whenStable();
  expect(group.accessible).toBe(false);
  expect(first.accessibilityHidden).toBe(false);
  expect(first.accessibilityLabel).toBe('Command');
  expect(second.accessibilityLabel).toBe('K');
});
