import {
  LucideBookOpen,
  LucideDynamicIcon,
  LucideMenu,
  LucideMoon,
  LucidePaintbrush,
  LucideSearch,
  LucideSun,
  LucideX,
  LucideChevronDown,
  LucideCheck,
} from '@lucide/angular';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { DsyIcon } from '@ngx-daisy/cdk/icon';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyDrawer, DsyDrawerContainer, DsyDrawerContent } from '@ngx-daisy/cdk/drawer';
import { DsySearchableSelect } from '@ngx-daisy/cdk/searchable-select';
import { showcaseGroups, showcasePages } from './showcase-pages';
import { PREVIEW_THEME } from './playground/preview-protocol';
import libraryPackage from '../../../ngx-daisy/package.json';
import { NgStyle } from '@angular/common';
import { ThemeStore } from './theme-builder/theme-store';
import {
  daisyThemes,
  displayThemeName,
  type DaisyThemeName,
} from './theme-builder/showcase-themes';
import { DsyToggle } from '@ngx-daisy/cdk/toggle';
import { DsyTooltip } from '@ngx-daisy/cdk/tooltip';
import {
  DsyDropdown,
  DsyDropdownContent,
  DsyDropdownItem,
  DsyDropdownTrigger,
} from '@ngx-daisy/cdk/dropdown';

@Component({
  selector: 'demo-root',
  providers: [{ provide: PREVIEW_THEME, useFactory: () => inject(App).previewTheme }],
  imports: [
    NgStyle,
    LucideBookOpen,
    LucideDynamicIcon,
    LucideMenu,
    LucideMoon,
    LucidePaintbrush,
    LucideSearch,
    LucideSun,
    LucideX,
    LucideChevronDown,
    LucideCheck,
    DsyIcon,
    DsyButton,
    DsyToggle,
    DsyTooltip,
    DsyDropdown,
    DsyDropdownContent,
    DsyDropdownItem,
    DsyDropdownTrigger,
    DsyDrawer,
    DsyDrawerContainer,
    DsyDrawerContent,
    DsySearchableSelect,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
  ],
  templateUrl: './app.html',
  styleUrls: ['./app.scss', './app-sidebar.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class App {
  readonly customThemes = inject(ThemeStore);
  readonly daisyThemes = daisyThemes.filter((theme) => theme !== 'light' && theme !== 'dark');
  readonly displayThemeName = displayThemeName;
  readonly theme = signal<DaisyThemeName>('light');
  readonly previewTheme = computed(() => ({
    name: this.customThemes.active()?.name ?? this.theme(),
    styles: this.customThemes.styles(),
  }));
  readonly themeSelection = computed(() =>
    this.customThemes.active()
      ? `custom:${this.customThemes.active()!.name}`
      : `daisy:${this.theme()}`,
  );
  readonly groups = showcaseGroups;
  protected readonly componentSearchOptions = showcasePages
    .map(({ path, label }) => ({ value: path, label }))
    .sort((left, right) => left.label.localeCompare(right.label));
  readonly version = libraryPackage.version;
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);
  readonly themeBuilderPage = signal(this.router.url.split(/[?#]/)[0] === '/themes');
  private readonly breakpoints = inject(BreakpointObserver);
  readonly desktop = signal(this.breakpoints.isMatched('(min-width: 1024px)'));
  readonly persistentNavigation = computed(() => this.desktop() && !this.themeBuilderPage());
  readonly navigationOpened = signal(this.persistentNavigation());
  protected readonly componentSearchOpen = linkedSignal({
    source: this.navigationOpened,
    computation: () => false,
  });
  private readonly navigation = viewChild<DsyDrawer>('navigationDrawer');
  private readonly searchTrigger = viewChild('searchTrigger', {
    read: ElementRef<HTMLButtonElement>,
  });
  private readonly componentSearch = viewChild(DsySearchableSelect);
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('showcaseContent');

  constructor() {
    afterNextRender(
      () => {
        try {
          const theme = localStorage.getItem('ngx-daisy.showcase-theme');
          if (theme && daisyThemes.includes(theme as DaisyThemeName))
            this.theme.set(theme as DaisyThemeName);
        } catch {
          // Theme selection remains available when browser storage is unavailable.
        }
      },
      { injector: this.injector },
    );
    this.breakpoints
      .observe('(min-width: 1024px)')
      .pipe(takeUntilDestroyed())
      .subscribe(({ matches }) => {
        this.desktop.set(matches);
        this.navigationOpened.set(this.persistentNavigation());
      });
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((event) => {
        const wasThemeBuilder = this.themeBuilderPage();
        this.themeBuilderPage.set(event.urlAfterRedirects.split(/[?#]/)[0] === '/themes');
        if (wasThemeBuilder && this.persistentNavigation()) this.navigationOpened.set(true);
        // Leave focus at the beginning of the document on a fresh load so Tab reaches the skip link.
        this.finishComponentNavigation(
          !!this.router.lastSuccessfulNavigation()?.previousNavigation,
        );
      });
  }

  protected openComponentSearch(): void {
    this.componentSearchOpen.set(true);
    afterNextRender(() => this.componentSearch()?.focus({ preventScroll: true }), {
      injector: this.injector,
    });
  }

  protected closeComponentSearch(): void {
    this.componentSearchOpen.set(false);
    afterNextRender(
      () => {
        if (this.navigationOpened())
          this.searchTrigger()?.nativeElement.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }

  protected handleComponentSearchKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
    event.preventDefault();
    this.closeComponentSearch();
  }

  protected selectComponent(path: string): void {
    const url = '/' + path;
    if (this.router.url === url) this.finishComponentNavigation();
    else void this.router.navigateByUrl(url);
  }

  protected skipToContent(event: MouseEvent): void {
    if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    this.content().nativeElement.focus();
  }

  private finishComponentNavigation(focusContent = true): void {
    this.componentSearchOpen.set(false);
    if (!this.persistentNavigation()) this.navigation()?.close({ restoreFocus: false });
    if (!focusContent) return;
    afterNextRender(() => this.content().nativeElement.focus({ preventScroll: true }), {
      injector: this.injector,
    });
  }

  setColorMode(dark: boolean) {
    this.selectTheme(`daisy:${dark ? 'dark' : 'light'}`);
  }

  selectTheme(value: string) {
    if (value.startsWith('custom:')) {
      this.customThemes.activate(value.slice('custom:'.length));
      return;
    }
    const theme = value.slice('daisy:'.length);
    if (!daisyThemes.includes(theme as DaisyThemeName)) return;
    this.customThemes.apply(null);
    this.theme.set(theme as DaisyThemeName);
    try {
      localStorage.setItem('ngx-daisy.showcase-theme', theme);
    } catch {
      // Theme selection remains available for this session when storage is unavailable.
    }
  }
}
