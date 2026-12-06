import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  DsyTimeline,
  DsyTimelineItem,
  type DsyTimelineOrientation,
  type DsyTimelineState,
} from './public-api';

vi.mock('@nativescript/core', () => ({
  Color: class {},
  ImageSource: class {},
  Utils: {},
  isIOS: false,
  isAndroid: false,
}));

@Component({
  imports: [DsyTimeline, DsyTimelineItem],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyTimeline [orientation]="orientation()">
      <GridLayout dsyTimelineItem title="Packing" time="10 AM" [state]="state()">
        <Label text="Preparing parcel"></Label>
      </GridLayout>
      <GridLayout dsyTimelineItem title="Ready for collection" state="upcoming"></GridLayout>
    </StackLayout>
  `,
})
class Host {
  readonly orientation = signal<DsyTimelineOrientation>('vertical');
  readonly state = signal<DsyTimelineState>('current');
}

it('projects milestone content and updates the track and native heading on input changes', async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root = fixture.debugElement.query(By.directive(DsyTimeline)).nativeElement;
  const title = root.querySelector('.dsy-native-timeline-title');
  expect(root.orientation).toBe('vertical');
  expect(title.accessibilityLabel).toBe('Packing, 10 AM, Current');
  expect(root.querySelector('[text="Preparing parcel"]')).not.toBeNull();
  expect(root.querySelectorAll('.dsy-native-timeline-line-vertical')).toHaveLength(1);

  fixture.componentInstance.orientation.set('horizontal');
  fixture.componentInstance.state.set('complete');
  await fixture.whenStable();
  expect(root.orientation).toBe('horizontal');
  expect(title.accessibilityLabel).toBe('Packing, 10 AM, Complete');
  expect(root.querySelectorAll('.dsy-native-timeline-line-horizontal')).toHaveLength(2);
});
