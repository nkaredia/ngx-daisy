import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyAvatar, DsyAvatarGroup, DsyAvatarStatusSlot } from './avatar';

vi.mock('@nativescript/core', () => ({ isAndroid: false }));

const firstSource = '~/assets/design.png';
const replacementSource = '~/assets/research.png';

@Component({
  imports: [DsyAvatar, DsyAvatarGroup, DsyAvatarStatusSlot],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <FlexboxLayout dsyAvatarGroup [overlap]="8">
      <GridLayout
        dsyAvatar
        [src]="src()"
        [placeholder]="placeholder()"
        label="Design team"
        initials="DS"
        status="online"
      />
      <GridLayout
        dsyAvatar
        label="Alex Morgan"
        [decorative]="decorative()"
        statusLabel="Away"
        [dimension]="40"
      >
        <Label text="AM"></Label>
        <Label dsyAvatarStatus text="On break"></Label>
      </GridLayout>
    </FlexboxLayout>
  `,
})
class Host {
  readonly src = signal(firstSource);
  readonly placeholder = signal(false);
  readonly decorative = signal(false);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const avatars = fixture.debugElement.queryAll(By.directive(DsyAvatar));
  return { fixture, host: fixture.componentInstance, first: avatars[0], second: avatars[1] };
}

it('retains the fallback until a decoded image and rejects stale image events on replacement', () => {
  const { fixture, host, first } = setup();
  const fallback = first.nativeElement.querySelector('.dsy-native-avatar-fallback');
  const findImage = () => first.query(By.css('image'));
  const load = (image: ReturnType<typeof findImage>, src: string) => {
    const nativeImage = image.nativeElement;
    Object.assign(nativeImage, { src, imageSource: { width: 80, height: 80 } });
    image.triggerEventHandler('imageSourceChange', { object: nativeImage });
    fixture.detectChanges();
  };

  const initial = findImage();
  expect(fallback.visibility).toBe('visible');
  load(initial, firstSource);
  expect(fallback.visibility).toBe('collapse');
  expect(initial.nativeElement.opacity).toBe(1);

  host.src.set(replacementSource);
  fixture.detectChanges();
  const replacement = findImage();
  expect(replacement.nativeElement).not.toBe(initial.nativeElement);
  load(initial, firstSource);
  expect(fallback.visibility).toBe('visible');
  load(replacement, replacementSource);
  expect(fallback.visibility).toBe('collapse');

  host.placeholder.set(true);
  fixture.detectChanges();
  expect(findImage()).toBeNull();
  expect(fallback.visibility).toBe('visible');
  host.placeholder.set(false);
  fixture.detectChanges();
  expect(findImage()).toBeTruthy();
  expect(fallback.visibility).toBe('visible');
});

it('keeps fallback and status projections separate and exposes one accessible identity', () => {
  const { fixture, host, first, second } = setup();
  const fallback = second.nativeElement.querySelector('.dsy-native-avatar-fallback');
  const status = second.nativeElement.querySelector('.dsy-native-avatar-status');
  expect(fallback.querySelector('label').getAttribute('text')).toBe('AM');
  expect(status.querySelector('label').getAttribute('text')).toBe('On break');
  expect(status.querySelector('.dsy-native-avatar-status-dot')).toBeNull();
  expect(first.nativeElement.accessibilityLabel).toBe('Design team, Online');
  expect(second.nativeElement.accessibilityLabel).toBe('Alex Morgan, Away');
  expect(second.nativeElement.getAttribute('width')).toBe('40');
  expect(second.nativeElement.getAttribute('marginLeft')).toBe('-8');
  host.decorative.set(true);
  fixture.detectChanges();
  expect(second.nativeElement.accessibilityHidden).toBe(true);
  expect(second.nativeElement.accessibilityLabel).toBe('');
});
