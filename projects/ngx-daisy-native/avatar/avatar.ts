import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  linkedSignal,
  numberAttribute,
} from '@angular/core';
import {
  isAndroid,
  type EventData,
  type GridLayout,
  type Image,
  type ImageAsset,
  type ImageSource,
} from '@nativescript/core';
import type { DsyButtonColor, DsyButtonSize } from '@ngx-daisy/core/button';

export type DsyAvatarSource = string | ImageSource | ImageAsset;
export type DsyAvatarShape = 'circle' | 'rounded' | 'square';
export type DsyAvatarStatus = 'none' | 'online' | 'offline';
const dimensions = { xs: 28, sm: 36, md: 48, lg: 64, xl: 80 };

@Component({
  selector: 'FlexboxLayout[dsyAvatarGroup]',
  standalone: true,
  template: '<ng-content />',
  host: { class: 'dsy-native-avatar-group', alignItems: 'center', flexDirection: 'row' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyAvatarGroup {
  readonly overlap = input(8, { transform: numberAttribute });
  private readonly avatars = contentChildren<DsyAvatar>(
    forwardRef(() => DsyAvatar),
    { descendants: false },
  );

  overlapFor(avatar: DsyAvatar): number | null {
    const avatars = this.avatars();
    const index = avatars.indexOf(avatar);
    if (index <= 0) return null;
    const overlap = Number.isFinite(this.overlap()) ? Math.max(0, this.overlap()) : 8;
    return -Math.min(overlap, avatar.extent() / 2, avatars[index - 1].extent() / 2);
  }
}

/** Marks a render-only, app-provided status marker. Set the Avatar's statusLabel to name it. */
@Directive({ selector: '[dsyAvatarStatus]', standalone: true })
export class DsyAvatarStatusSlot {}

@Component({
  selector: 'GridLayout[dsyAvatar]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './avatar.html',
  styleUrl: './avatar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-avatar',
    '[class]': 'classes()',
    '[attr.width]': 'extent()',
    '[attr.height]': 'extent()',
    '[attr.marginLeft]': 'rtl() ? null : groupOffset()',
    '[attr.marginRight]': 'rtl() ? groupOffset() : null',
    '[accessible]': '!decorative() && !!accessibleName()',
    '[accessibilityHidden]': 'decorative()',
    '[accessibilityLabel]': 'accessibleName()',
    accessibilityRole: 'image',
  },
})
export class DsyAvatar {
  readonly src = input<DsyAvatarSource | null>(null);
  readonly size = input<DsyButtonSize>('md');
  readonly dimension = input<number | undefined, string | number | undefined>(undefined, {
    transform: numberAttribute,
  });
  readonly shape = input<DsyAvatarShape>('circle');
  readonly status = input<DsyAvatarStatus>('none');
  readonly placeholder = input(false, { transform: booleanAttribute });
  readonly decorative = input(false, { transform: booleanAttribute });
  readonly initials = input('');
  readonly label = input('');
  readonly statusLabel = input('');
  readonly color = input<DsyButtonColor>(undefined, { alias: 'dsyColor' });
  readonly frameClass = input('');
  readonly imageClass = input('');
  readonly fallbackClass = input('');
  readonly statusClass = input('');

  private readonly host = inject<ElementRef<GridLayout>>(ElementRef).nativeElement;
  private readonly group = inject(DsyAvatarGroup, { skipSelf: true, optional: true });
  readonly extent = computed(() => {
    const size = this.dimension();
    return size !== undefined && Number.isFinite(size) && size > 0 ? size : dimensions[this.size()];
  });
  protected readonly groupOffset = computed(() => this.group?.overlapFor(this) ?? null);
  protected rtl(): boolean {
    return this.host.direction === 'rtl';
  }
  protected readonly classes = computed(() =>
    [
      `dsy-native-avatar-${this.shape()}`,
      `dsy-native-avatar-${this.size()}`,
      this.color() ? `dsy-native-avatar-color-${this.color()}` : '',
    ]
      .filter(Boolean)
      .join(' '),
  );
  protected readonly initialsText = computed(
    () =>
      this.initials() ||
      this.label()
        .trim()
        .split(/\s+/u)
        .slice(0, 2)
        .map((word) => [...word][0] ?? '')
        .join('')
        .toUpperCase(),
  );
  protected readonly accessibleName = computed(() => {
    const status = this.status();
    const state =
      this.statusLabel() || (status === 'none' ? '' : status === 'online' ? 'Online' : 'Offline');
    return this.decorative()
      ? ''
      : [this.label() || this.initials(), state].filter(Boolean).join(', ');
  });

  private readonly requestedSource = computed(() => {
    const src = this.src();
    return this.placeholder() ? null : typeof src === 'string' ? src.trim() || null : src;
  });
  protected readonly imageRequests = computed(() => {
    const src = this.requestedSource();
    return src === null ? [] : [src];
  });
  private readonly loadedSource = linkedSignal<DsyAvatarSource | null, DsyAvatarSource | null>({
    source: this.requestedSource,
    computation: () => null,
  });
  protected readonly imageReady = computed(() => {
    const source = this.requestedSource();
    return source !== null && source === this.loadedSource();
  });

  protected readImage(source: DsyAvatarSource, event: unknown): void {
    const image = (event as EventData).object as Image | undefined;
    if (source !== this.requestedSource() || image?.src !== source) return;
    const decoded = image.imageSource;
    this.loadedSource.set(decoded && decoded.width > 0 && decoded.height > 0 ? source : null);
  }

  protected clipFrame(event: unknown): void {
    if (!isAndroid) return;
    const frame = (event as EventData).object as GridLayout;
    (frame.android as { setClipToOutline?(value: boolean): void } | undefined)?.setClipToOutline?.(
      true,
    );
  }
}
