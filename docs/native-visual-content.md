# Native Avatar and Chat Bubbles

## Avatar

Import `DsyAvatar` from `@ngx-daisy/native/avatar` and apply `dsyAvatar` to a native `GridLayout`. Pass an app resource, URL, NativeScript `ImageSource`, or `ImageAsset` as `src`. The fallback stays visible while the image loads and whenever the source is unavailable. Set `placeholder` to show the fallback on purpose. Project your own fallback, supply `initials`, or let the avatar derive initials from the first two words of `label`.

```html
<GridLayout
  dsyAvatar
  src="~/assets/team.png"
  label="Design team"
  initials="DT"
  size="lg"
  shape="rounded"
  status="online"
/>
```

Choose `size` from `xs` through `xl`, or give the frame a positive `dimension` in device-independent points. `shape` accepts `circle`, `rounded`, and `square`. `dsyColor` selects the fallback's theme colors. Use `frameClass`, `imageClass`, `fallbackClass`, and `statusClass` for the corresponding parts.

The avatar exposes one accessibility label. Its built-in `online` and `offline` indicators append a status to the name. Override that text with `statusLabel`. To render a custom indicator, import `DsyAvatarStatusSlot` and project a view with `dsyAvatarStatus`, then provide its `statusLabel`. Mark an avatar `decorative` when adjacent content already identifies the person and their status.

Import `DsyAvatarGroup` and apply `dsyAvatarGroup` to a `FlexboxLayout` to overlap its direct avatar children. Set `overlap` in device-independent points, or use zero for no overlap. Each named member remains available to assistive technology.

## Chat Bubbles

Import `DsyChat` and `DsyChatBubble` from `@ngx-daisy/native/chat`. Use `dsyChat` on a `GridLayout` for one message, and place a `StackLayout` with `dsyChatBubble` inside it. The logical `position` is `start` or `end` and follows the native layout direction. Apply `dsyColor` to the bubble for a semantic theme color. Use `textWrap="true"` on message labels to fit longer text within the available width.

```html
<GridLayout dsyChat position="start">
  <GridLayout dsyChatImage dsyAvatar initials="AM" size="sm" decorative />
  <label dsyChatHeader text="Alex · 9:15 am"></label>
  <StackLayout dsyChatBubble dsyColor="primary">
    <label text="The release notes are ready for review." textWrap="true"></label>
  </StackLayout>
  <label dsyChatFooter text="Waiting for review"></label>
  <button dsyChatActions dsyButton text="Mark reviewed" (pressed)="markReviewed()"></button>
</GridLayout>
```

Import `DsyChatImage`, `DsyChatHeader`, `DsyChatFooter`, and `DsyChatActions` for the optional slots used in this example. Pass one view per slot, wrapping several views in a native layout when needed. Use `imageClass`, `headerClass`, `footerClass`, and `actionsClass` to style the slot containers. Projected controls retain their native interaction and accessibility. The app owns message state, feed scrolling, and announcements for incoming messages.
