import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyButton } from '@ngx-daisy/native/button';
import {
  DsyChat,
  DsyChatActions,
  DsyChatBubble,
  DsyChatFooter,
  DsyChatHeader,
  DsyChatImage,
  type DsyChatPosition,
} from './chat';

vi.mock('@nativescript/core', () => ({ isIOS: false, Utils: {} }));

@Component({
  imports: [
    DsyChat,
    DsyChatActions,
    DsyChatBubble,
    DsyChatFooter,
    DsyChatHeader,
    DsyChatImage,
    DsyButton,
  ],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyChat [position]="position()">
      <Label dsyChatImage text="AM"></Label>
      <Label dsyChatHeader text="Alex"></Label>
      <StackLayout dsyChatBubble dsyColor="primary"
        ><Label text="Review the release"></Label
      ></StackLayout>
      @if (footer()) {
        <Label dsyChatFooter text="Sent"></Label>
      }
      <Button dsyChatActions dsyButton text="Mark reviewed" (pressed)="reviewed.set(true)"></Button>
    </GridLayout>
  `,
})
class Host {
  readonly position = signal<DsyChatPosition>('start');
  readonly footer = signal(true);
  readonly reviewed = signal(false);
}

it('places projected message parts in separate rows and retains actions on direction changes', () => {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const host = fixture.componentInstance;
  const message = fixture.debugElement.query(By.directive(DsyChat));
  const root = message.nativeElement;
  const avatar = root.querySelector('.dsy-native-chat-image');
  const bubble = root.querySelector('.dsy-native-chat-bubble');
  const footer = root.querySelector('.dsy-native-chat-footer');
  const action = message.query(By.directive(DsyButton));
  expect(root.classList.contains('dsy-native-chat-left')).toBe(true);
  expect(avatar.col).toBe(0);
  expect(avatar.getAttribute('row')).toBe('1');
  expect(bubble.classList.contains('dsy-native-chat-bubble-primary')).toBe(true);
  expect(footer.visibility).toBe('visible');

  host.position.set('end');
  fixture.detectChanges();
  expect(root.classList.contains('dsy-native-chat-right')).toBe(true);
  expect(avatar.col).toBe(2);
  expect(message.query(By.directive(DsyButton)).nativeElement).toBe(action.nativeElement);
  action.triggerEventHandler('tap', {});
  expect(host.reviewed()).toBe(true);
  expect(root.accessibilityLiveRegion).toBeUndefined();

  root.direction = 'rtl';
  message.triggerEventHandler('layoutChanged', {});
  host.footer.set(false);
  fixture.detectChanges();
  expect(root.classList.contains('dsy-native-chat-left')).toBe(true);
  expect(avatar.col).toBe(0);
  expect(footer.visibility).toBe('collapse');
  expect(root.querySelector('.dsy-native-chat-bubble')).toBe(bubble);
});
