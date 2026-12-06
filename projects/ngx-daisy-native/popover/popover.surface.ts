import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InjectionToken,
  NO_ERRORS_SCHEMA,
  TemplateRef,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import { Utils, type View } from '@nativescript/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyButtonIcon } from '@ngx-daisy/native/control-icon';
import { X } from 'lucide';
import { DsyTheme, DSY_LIGHT_THEME, resolveNativeTheme } from '@ngx-daisy/native/theme';
import type { DsyPopoverConfig, DsyPopoverContent } from './popover.types';
import { ensurePopoverLayer } from './popover.layer';
import {
  keyboardViewport,
  revealKeyboardAnchor,
  type KeyboardFrame,
} from '@ngx-daisy/native/keyboard-viewport';
import { positionPopover, type PopoverPosition } from './position';

export interface DsyPopoverData {
  content: DsyPopoverContent;
  config: DsyPopoverConfig;
  updateLayout?(): void;
  close(): void;
}
export const DSY_POPOVER_DATA = new InjectionToken<DsyPopoverData>('DsyPopoverData');

function popoverTheme({ theme }: DsyPopoverConfig) {
  return computed(() => (typeof theme === 'function' ? theme() : (theme ?? DSY_LIGHT_THEME)));
}

@Component({
  selector: 'dsy-native-popover-heading',
  standalone: true,
  imports: [DsyButton, DsyButtonIcon],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout columns="*, auto" class="dsy-native-popover-heading">
      <Label
        [text]="data.config.label ?? 'Actions'"
        textWrap="true"
        accessibilityRole="header"
        verticalAlignment="middle"
        class="dsy-native-popover-title"
      ></Label>
      <Button
        col="1"
        dsyButton
        text=""
        [dsyControlIcon]="closeIcon"
        size="xs"
        variant="ghost"
        shape="square"
        accessibilityLabel="Close popover"
        (pressed)="data.close()"
      ></Button>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
class DsyNativePopoverHeading {
  readonly data = inject(DSY_POPOVER_DATA);
  readonly closeIcon = X;
}

@Component({
  selector: 'dsy-native-popover-body',
  standalone: true,
  imports: [NgTemplateOutlet, NgComponentOutlet, DsyNativePopoverHeading],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout rows="auto, *">
      @if (data.config.pinnedHeader; as pinned) {
        <StackLayout
          #header
          class="dsy-native-popover-content dsy-native-popover-pinned-header"
          (layoutChanged)="measureContent()"
        >
          <dsy-native-popover-heading />
          <ng-container [ngTemplateOutlet]="pinned" />
        </StackLayout>
      }
      <ScrollView row="1">
        <StackLayout
          #content
          class="dsy-native-popover-content"
          [class.dsy-native-popover-under-pinned-header]="!!data.config.pinnedHeader"
          (layoutChanged)="measureContent()"
        >
          @if (data.config.interaction !== 'nonmodal' && !data.config.pinnedHeader) {
            <dsy-native-popover-heading />
          }
          @if (template) {
            <ng-container [ngTemplateOutlet]="template" />
          } @else {
            <ng-container
              [ngComponentOutlet]="component"
              [ngComponentOutletInjector]="data.config.injector"
            />
          }
        </StackLayout>
      </ScrollView>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
class DsyNativePopoverBody {
  readonly data = inject(DSY_POPOVER_DATA);
  readonly template = this.data.content instanceof TemplateRef ? this.data.content : null;
  readonly component = this.template
    ? null
    : (this.data.content as Exclude<DsyPopoverContent, TemplateRef<unknown>>);
  readonly contentHeightChange = output<number>();
  private readonly content = viewChild<ElementRef<View>>('content');
  private readonly header = viewChild<ElementRef<View>>('header');
  private contentHeight?: number;

  measureContent(): void {
    const content = this.content()?.nativeElement.getActualSize()?.height ?? 0;
    const header = this.header()?.nativeElement.getActualSize()?.height ?? 0;
    const height = content + header;
    if (height && height !== this.contentHeight) {
      this.contentHeight = height;
      this.contentHeightChange.emit(height);
    }
  }

  measurePreferredHeight(width: number): number | undefined {
    const content = this.content()?.nativeElement;
    if (!content?.isLoaded) return undefined;
    const header = this.header()?.nativeElement;
    const { layout } = Utils;
    const measure = (view: View) => {
      view.measure(
        layout.makeMeasureSpec(Math.round(layout.toDevicePixels(width)), layout.EXACTLY),
        layout.makeMeasureSpec(0, layout.UNSPECIFIED),
      );
      return view.getMeasuredHeight();
    };
    const height = measure(content) + (header?.isLoaded ? measure(header) : 0);
    return Math.ceil(layout.toDeviceIndependentPixels(height));
  }
}

@Component({
  selector: 'dsy-native-platform-popover',
  standalone: true,
  imports: [DsyTheme, DsyNativePopoverBody],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <DsyPlatformPopoverHost
      [dsyTheme]="theme()"
      class="dsy-native-popover-panel dsy-native-platform-popover"
      [class]="data.config.panelClass ?? ''"
      (dismissRequest)="data.close()"
    >
      <dsy-native-popover-body (contentHeightChange)="data.updateLayout?.()" />
    </DsyPlatformPopoverHost>
  `,
  styleUrl: './popover.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyNativePlatformPopover {
  readonly data = inject(DSY_POPOVER_DATA);
  readonly theme = popoverTheme(this.data.config);
  private readonly body = viewChild(DsyNativePopoverBody);

  constructor() {
    ensurePopoverLayer();
    effect(() => {
      this.theme();
      this.data.updateLayout?.();
    });
  }

  measureContentHeight(width: number): number | undefined {
    return this.body()?.measurePreferredHeight(width);
  }
}

@Component({
  selector: 'dsy-native-popover-surface',
  standalone: true,
  imports: [DsyTheme, DsyNativePopoverBody],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <DsyPopoverLayer
      #overlay
      [dsyTheme]="theme()"
      width="100%"
      height="100%"
      [iosOverflowSafeArea]="false"
      [isPassThroughParentEnabled]="!modal"
      (layoutChanged)="reposition()"
      (dismissRequest)="data.close()"
    >
      @if (modal) {
        <Button
          text=""
          class="dsy-native-popover-backdrop"
          androidElevation="0"
          androidDynamicElevationOffset="0"
          [class]="data.config.backdropClass ?? ''"
          width="100%"
          height="100%"
          accessibilityLabel="Close popover"
          [accessible]="false"
          (tap)="data.close()"
        ></Button>
      }
      <DsyPopoverPanel
        #panel
        [materialScheme]="theme().colorScheme"
        [materialColor]="nativeTheme().tokens['--color-base-100']"
        class="dsy-native-popover-panel"
        [class]="data.config.panelClass ?? ''"
        [left]="position().left"
        [top]="position().top"
        [width]="position().width"
        [maxHeight]="position().maxHeight"
        [visibility]="anchorVisible() ? 'visible' : 'collapse'"
        opacity="0"
      >
        <dsy-native-popover-body (contentHeightChange)="measureContent($event)" />
      </DsyPopoverPanel>
    </DsyPopoverLayer>
  `,
  styleUrl: './popover.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyNativePopoverSurface {
  readonly data = inject(DSY_POPOVER_DATA);
  readonly theme = popoverTheme(this.data.config);
  readonly nativeTheme = computed(() => resolveNativeTheme(this.theme()));
  readonly modal = this.data.config.interaction !== 'nonmodal';
  readonly overlay = viewChild<unknown, ElementRef<View>>('overlay', { read: ElementRef });
  readonly panel = viewChild<unknown, ElementRef<View>>('panel', { read: ElementRef });
  readonly anchorVisible = signal(true);
  readonly position = signal<PopoverPosition>({
    left: 12,
    top: 12,
    width: 280,
    maxHeight: 360,
    side: 'bottom',
  });
  private contentHeight?: number;
  private revealedAnchor = false;
  anchor?: View;
  keyboardFrame?: KeyboardFrame;

  constructor() {
    ensurePopoverLayer();
  }

  measureContent(height: number): void {
    this.contentHeight = height;
    this.reposition();
  }

  reposition(): void {
    const overlay = this.overlay()?.nativeElement;
    const anchor = this.anchor;
    const viewport = overlay?.getActualSize();
    let point = overlay && anchor?.getLocationRelativeTo(overlay);
    const size = anchor?.getActualSize();
    if (!overlay || !anchor || !point || !size || !viewport?.width || !viewport.height) return;
    const available = this.modal
      ? viewport
      : keyboardViewport(overlay, viewport, this.keyboardFrame);
    if (!this.modal) {
      const bottom = point.y + size.height;
      this.anchorVisible.set(bottom > 0 && point.y < viewport.height);
      const overlap = bottom + 12 - available.height;
      if (!this.revealedAnchor && available.height < viewport.height && overlap > 0) {
        this.revealedAnchor = true;
        if (revealKeyboardAnchor(anchor, overlap)) {
          point = anchor.getLocationRelativeTo(overlay) ?? point;
        }
      }
    }
    const next = positionPopover({ ...point, ...size }, available, {
      ...this.data.config,
      contentHeight: this.contentHeight,
    });
    if (JSON.stringify(next) !== JSON.stringify(this.position())) this.position.set(next);
  }
}
