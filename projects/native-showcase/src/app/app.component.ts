import { nativeShowcaseGeometry } from './shell/layout';
import { NativeSectionNavigation } from './playground/section-navigation';
import { NativeComponentPage } from './playground/component-page';
import { nativePlaygrounds } from './playground/catalog';
import { NativeFeedbackExample } from './feedback-example/feedback-example';
import { NativeDisplayExample } from './display-example/display-example';
import { NativeSidebarMotion } from './shell/sidebar-motion';
import { DsyMotionPresence } from '@ngx-daisy/native/motion';
import { NativeFormCompositionExample } from './form-composition-example/form-composition-example';
import { NativeSelectionExample } from './selection-example/selection-example';
import { NativeDataInputExample } from './data-input-example/data-input-example';
import { NativeIconButton } from './shell/icon-button';
import { DsyPopoverService } from '@ngx-daisy/native/popover';
import { NativeThemePicker } from './shell/theme-picker';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { Application, ApplicationSettings, Device, isIOS } from '@nativescript/core';
import type {
  EventData,
  View,
  ScrollView,
  AndroidActivityBackPressedEventData,
} from '@nativescript/core';
import { Sun, Moon, Menu, X, Paintbrush } from 'lucide';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyIcon } from '@ngx-daisy/native/icon';

import {
  DsyTheme,
  defineDaisyTheme,
  resolveNativeTheme,
  type DsyThemeDefinition,
} from '@ngx-daisy/native/theme';
import { NativeActionsExample } from './actions-example/actions-example';
import { NativeIconExample } from './icon-example/icon-example';
import { NativeButtonExample } from './button-example/button-example';
import { NativeThemeEditor } from './shell/theme-editor';
import { nativeGroups, nativePages, type NativePageId } from './shell/catalog';
import { nativeThemes } from './shell/themes';
import { lucideArtwork } from './icons/svg-artwork';
import libraryPackage from '../../../ngx-daisy-native/package.json';

const horizontalCornerAdaptation: UIViewLayoutRegionAdaptivityAxis = 1;

function storedCustom(): DsyThemeDefinition | undefined {
  try {
    const raw = ApplicationSettings.getString('ngx-daisy.custom-theme', '');
    if (raw) {
      const theme = defineDaisyTheme(JSON.parse(raw));
      resolveNativeTheme(theme);
      return theme;
    }
  } catch {
    /* Ignore invalid persisted drafts. */
  }
  return undefined;
}
function storedTheme(): DsyThemeDefinition {
  const name = ApplicationSettings.getString(
    'ngx-daisy.theme',
    ApplicationSettings.getBoolean('ngx-daisy.dark', false) ? 'dark' : 'light',
  );
  return (
    (storedCustom()?.name === name ? storedCustom() : undefined) ??
    nativeThemes.find((theme) => theme.name === name) ??
    nativeThemes.find((theme) => theme.name === 'light')!
  );
}
@Component({
  selector: 'dsy-native-showcase',
  standalone: true,
  imports: [
    NativeSectionNavigation,
    NativeComponentPage,
    NativeFeedbackExample,
    NativeDisplayExample,
    DsyMotionPresence,
    NativeSidebarMotion,
    NativeScriptCommonModule,
    NativeIconButton,
    NativeThemePicker,
    DsyButton,
    DsyIcon,
    DsyTheme,
    NativeActionsExample,
    NativeIconExample,
    NativeButtonExample,
    NativeThemeEditor,
    NativeDataInputExample,
    NativeSelectionExample,
    NativeFormCompositionExample,
  ],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeShowcase {
  readonly actionsExample = NativeActionsExample;
  readonly playground = computed(() =>
    this.page() === 'themes'
      ? undefined
      : nativePlaygrounds[this.page() as keyof typeof nativePlaygrounds],
  );
  readonly version = libraryPackage.version;
  readonly page = signal<NativePageId>('buttons');
  readonly groups = nativeGroups;
  readonly theme = signal(storedTheme());
  readonly savedCustom = signal(storedCustom());
  readonly themes = computed(() => [
    ...nativeThemes.filter((theme) => theme.name !== 'light' && theme.name !== 'dark'),
    ...(this.savedCustom() ? [this.savedCustom()!] : []),
  ]);
  readonly dark = computed(() => this.theme().colorScheme === 'dark');
  readonly viewportWidth = signal(390);
  readonly geometry = computed(() =>
    nativeShowcaseGeometry(this.viewportWidth(), this.page() === 'themes'),
  );
  readonly showPageNavigation = computed(() => this.geometry().sectionNavigation);
  readonly activeSection = signal('try');
  private readonly componentPage = viewChild(NativeComponentPage);
  scrollDocumentation(section: string): void {
    this.componentPage()?.scrollTo(section);
  }
  readonly layoutColumns = computed(() => this.geometry().columns);
  readonly desktop = signal(false);
  readonly contentWidth = computed(() => this.geometry().contentWidth);
  readonly currentPage = computed(() => nativePages.find((page) => page.id === this.page()));
  readonly description = computed(() =>
    this.page() === 'themes'
      ? 'Create a theme that brings your interface to life. Preview, customize and save your colors.'
      : (this.currentPage()?.description ?? ''),
  );
  readonly persistentNavigation = computed(() => this.geometry().persistentNavigation);
  readonly navigationMounted = signal(false);
  readonly navigationOpened = signal(false);
  readonly overlayOpen = computed(() => this.navigationOpened() && !this.persistentNavigation());
  readonly title = computed(() =>
    this.page() === 'themes'
      ? 'Theme Builder'
      : nativePages.find((page) => page.id === this.page())!.label,
  );
  readonly menu = lucideArtwork(Menu);
  readonly closeIcon = lucideArtwork(X);
  readonly paintbrush = lucideArtwork(Paintbrush);
  readonly sun = lucideArtwork(Sun);
  readonly moon = lucideArtwork(Moon);
  private readonly scroll = viewChild<ElementRef<ScrollView>>('pageScroll');
  private readonly popovers = inject(DsyPopoverService);
  constructor() {
    const back = (event: AndroidActivityBackPressedEventData) => {
      if (this.popovers.closeActive()) {
        event.cancel = true;
      } else if (this.overlayOpen()) {
        event.cancel = true;
        this.navigationOpened.set(false);
      } else if (this.page() !== 'buttons') {
        event.cancel = true;
        this.selectPage('buttons');
      }
    };
    Application.android?.on('activityBackPressed', back);
    inject(DestroyRef).onDestroy(() => Application.android?.off('activityBackPressed', back));
  }
  openNavigation(): void {
    this.navigationMounted.set(true);
    this.navigationOpened.set(true);
  }
  onLayout(event: unknown): void {
    const width = ((event as EventData).object as View).getActualSize().width;
    if (width <= 0) return;
    this.viewportWidth.set(width);
    const desktop = width >= 1024;
    if (desktop !== this.desktop()) {
      this.desktop.set(desktop);
      this.navigationOpened.set(false);
    }
  }
  insetWindowControls(event: unknown, gutter: number): void {
    if (!isIOS || Device.deviceType !== 'Tablet' || typeof UIViewLayoutRegion === 'undefined')
      return;
    const view = (event as EventData).object as View;
    const nativeView = view.ios as UIView | undefined;
    if (!nativeView?.window) return;
    // LayoutChanged can run after the grid measured its columns for the current pass.
    queueMicrotask(() => {
      if (!view.isLoaded || view.ios !== nativeView || !nativeView.window) return;
      const region = UIViewLayoutRegion.marginsLayoutRegionWithCornerAdaptation(
        horizontalCornerAdaptation,
      );
      const { left, right } = nativeView.edgeInsetsForLayoutRegion(region);
      const safeArea = nativeView.safeAreaInsets;
      // NativeScript already applies the regular safe area when arranging GridLayout children.
      const paddingLeft = Math.max(gutter, left - safeArea.left);
      const paddingRight = Math.max(gutter, right - safeArea.right);
      if (view.style.paddingLeft !== paddingLeft) view.style.paddingLeft = paddingLeft;
      if (view.style.paddingRight !== paddingRight) view.style.paddingRight = paddingRight;
    });
  }
  selectPage(page: NativePageId): void {
    this.page.set(page);
    this.activeSection.set('try');
    this.navigationOpened.set(false);
    this.scroll()?.nativeElement.scrollToVerticalOffset(0, false);
  }
  selectTheme(theme: DsyThemeDefinition): void {
    this.theme.set(theme);
    ApplicationSettings.setString('ngx-daisy.theme', theme.name);
    if (!nativeThemes.some((preset) => preset.name === theme.name)) this.savedCustom.set(theme);
    if (!nativeThemes.some((preset) => preset.name === theme.name))
      ApplicationSettings.setString('ngx-daisy.custom-theme', JSON.stringify(theme));
  }
  colorMode(event: unknown): void {
    const checked = (event as EventData & { value: boolean }).value;
    if (checked === (this.theme().name === 'dark')) return;
    if (typeof checked === 'boolean')
      this.selectTheme(nativeThemes.find((theme) => theme.name === (checked ? 'dark' : 'light'))!);
  }
}
