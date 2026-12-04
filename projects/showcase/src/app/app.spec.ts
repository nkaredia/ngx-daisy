import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { BreakpointObserver, type BreakpointState } from '@angular/cdk/layout';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { onTestFinished, vi } from 'vitest';
import { showcasePages, showcaseGroups } from './showcase-pages';
import { App } from './app';
import { appConfig } from './app.config';

const desktopQuery = '(min-width: 1024px)';

function breakpointState(matches: boolean): BreakpointState {
  return { matches, breakpoints: { [desktopQuery]: matches } };
}

async function renderShowcase(path: string, desktop = true) {
  const breakpoints = new BehaviorSubject(breakpointState(desktop));
  TestBed.configureTestingModule({
    providers: [
      ...appConfig.providers,
      {
        provide: BreakpointObserver,
        useValue: {
          isMatched: () => breakpoints.value.matches,
          observe: () => breakpoints.asObservable(),
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(App);
  const router = TestBed.inject(Router);
  await fixture.whenStable();
  await router.navigateByUrl(path);
  await fixture.whenStable();
  return { fixture, router, breakpoints, root: fixture.nativeElement as HTMLElement };
}

function buttonNamed(root: HTMLElement, name: string) {
  const button = Array.from(root.querySelectorAll('button')).find(
    (button) => button.getAttribute('aria-label') === name || button.textContent?.trim() === name,
  );
  if (!button) throw new Error(`Expected a button named "${name}".`);
  return button;
}

function componentSearch(root: HTMLElement): HTMLInputElement | null {
  return root.querySelector<HTMLInputElement>(
    '#showcase-navigation input[role="combobox"][aria-label="Search components"]',
  );
}

async function openComponentSearch(fixture: ComponentFixture<App>, root: HTMLElement) {
  if (!('scrollIntoView' in HTMLElement.prototype)) {
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: vi.fn(),
      writable: true,
    });
    onTestFinished(() => {
      Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
    });
  }
  buttonNamed(root, 'Search components').click();
  await fixture.whenStable();
  const search = componentSearch(root);
  if (!search) throw new Error('Expected the component search input to open.');
  return search;
}

function enterSearchQuery(search: HTMLInputElement, query: string): void {
  search.value = query;
  search.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }));
}

function searchResults(search: HTMLInputElement): HTMLElement[] {
  const listbox = document.getElementById(search.getAttribute('aria-controls') ?? '');
  return Array.from(listbox?.querySelectorAll<HTMLElement>('[role="option"]') ?? []);
}

describe('Showcase routes', () => {
  beforeEach(() => localStorage.removeItem('ngx-daisy.showcase-theme'));

  it('groups every route once and keeps branding and theme controls outside the scrolling list', async () => {
    const { root } = await renderShowcase('/buttons');
    expect(showcaseGroups.map((group) => group.label)).toEqual([
      'Actions',
      'Data Display',
      'Navigation',
      'Feedback',
      'Data Input',
      'Layout',
      'Mockup',
    ]);
    const paths = showcaseGroups.flatMap((group) => group.pages.map((page) => page.path));
    expect(new Set(paths).size).toBe(showcasePages.length);
    expect(paths).toHaveLength(74);
    const dataInputPaths = showcaseGroups
      .find((group) => group.id === 'data-input')!
      .pages.map((page) => page.path);
    expect(dataInputPaths[dataInputPaths.indexOf('inputs') + 1]).toBe('input-masking');
    expect(root.querySelector('.showcase-brand-name')?.textContent).toBe('ngx-daisy');
    expect(root.querySelector('.showcase-version')?.textContent).toMatch(/^v\d+\.\d+\.\d+/);
    expect(root.querySelectorAll('.showcase-navigation-group')).toHaveLength(7);
    expect(root.querySelector('dsy-dropdown')).not.toBeNull();
    expect(root.querySelector<HTMLInputElement>('input[dsyToggle]')?.checked).toBe(false);
    expect(root.querySelector('[aria-label="Open Theme Builder"]')).not.toBeNull();
    expect(root.querySelector('.showcase-mobile-titlebar')).toBeNull();
  });

  it('uses a closed overlay drawer on the theme builder and restores desktop navigation when leaving', async () => {
    const { fixture, router, root, breakpoints } = await renderShowcase('/themes');
    const navigation = root.querySelector<HTMLElement>('#showcase-navigation')!;
    expect(navigation.getAttribute('data-mode')).toBe('over');
    expect(navigation.getAttribute('data-opened')).toBe('false');
    expect(root.querySelector('.showcase-mobile-titlebar')).toBeNull();
    buttonNamed(root, 'Open component navigation').click();
    await fixture.whenStable();
    expect(navigation.getAttribute('data-opened')).toBe('true');
    buttonNamed(root, 'Close component navigation').click();
    await fixture.whenStable();
    expect(navigation.getAttribute('data-opened')).toBe('false');
    breakpoints.next(breakpointState(false));
    await fixture.whenStable();
    expect(root.querySelector('.showcase-mobile-titlebar')).toBeNull();
    expect(navigation.getAttribute('data-opened')).toBe('false');
    breakpoints.next(breakpointState(true));
    await fixture.whenStable();
    expect(navigation.getAttribute('data-mode')).toBe('over');
    expect(navigation.getAttribute('data-opened')).toBe('false');
    await router.navigateByUrl('/buttons');
    await fixture.whenStable();
    expect(navigation.getAttribute('data-mode')).toBe('side');
    expect(navigation.getAttribute('data-opened')).toBe('true');
    expect(root.querySelector('.showcase-floating-navigation')).toBeNull();
  });

  it('smoothly navigates documentation sections and honors reduced motion', async () => {
    const { fixture, root } = await renderShowcase('/buttons');
    const target = root.querySelector<HTMLElement>('#button-api')!;
    const scroll = vi.fn();
    target.scrollIntoView = scroll;
    const media = vi.fn();
    vi.stubGlobal('matchMedia', media);
    try {
      media.mockReturnValue({ matches: false } as MediaQueryList);
      root
        .querySelector<HTMLAnchorElement>('.documentation-section-links a[href$="#button-api"]')!
        .click();
      await fixture.whenStable();
      expect(scroll).toHaveBeenLastCalledWith({ behavior: 'smooth', block: 'start' });
      expect(document.activeElement).toBe(target);
      media.mockReturnValue({ matches: true } as MediaQueryList);
      root
        .querySelector<HTMLAnchorElement>('.documentation-section-links a[href$="#button-api"]')!
        .click();
      await fixture.whenStable();
      expect(scroll).toHaveBeenLastCalledWith({ behavior: 'instant', block: 'start' });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('redirects the root and unknown paths to the buttons page', async () => {
    const { fixture, router, root } = await renderShowcase('/');
    expect(router.url).toBe('/buttons');
    expect(root.querySelector('main h1, main h2')?.textContent?.trim()).toBe('Buttons');

    await router.navigateByUrl('/missing-component');
    await fixture.whenStable();
    expect(router.url).toBe('/buttons');
    expect(root.querySelector('main h1, main h2')?.textContent?.trim()).toBe('Buttons');
  });

  it('links to the standalone setup guide outside the component catalog', async () => {
    const { root } = await renderShowcase('/getting-started');
    const guideLink = root.querySelector('nav[aria-label="Documentation"] a');
    expect(guideLink?.getAttribute('href')).toBe('/getting-started');
    expect(guideLink?.getAttribute('aria-current')).toBe('page');
    expect(
      root.querySelector('nav[aria-label="Components"] a[href="/getting-started"]'),
    ).toBeNull();
    expect(root.querySelector('main h1')?.textContent?.trim()).toBe('Getting Started');
    expect(document.title).toBe('Getting Started | ngx-daisy');
    const guide = root.querySelector('demo-getting-started')!;
    expect(guide.querySelector('#getting-started-styles')?.textContent).toContain(
      '.postcssrc.json',
    );
    expect(guide.querySelector('#getting-started-delivery pre code')?.textContent).toContain(
      'DsyDatepicker',
    );
  });

  it('keeps the current component path and query parameters when skipping to the examples', async () => {
    const { fixture, router, root } = await renderShowcase('/icons?example=home');
    const skipLink = root.querySelector<HTMLAnchorElement>('.showcase-skip-link');
    const main = root.querySelector<HTMLElement>('main#showcase-content');
    const shell = root.querySelector('.showcase-shell');
    const iconDemo = root.querySelector('demo-icon-demo');

    expect(document.activeElement).toBe(document.body);
    expect(skipLink?.getAttribute('href')).toBe('/icons?example=home#showcase-content');
    skipLink!.focus();
    expect(document.activeElement).toBe(skipLink);
    skipLink!.click();
    await fixture.whenStable();

    expect(router.url).toBe('/icons?example=home#showcase-content');
    expect(root.querySelector('demo-icon-demo')).toBe(iconDemo);
    expect(root.querySelector('demo-button-demo')).toBeNull();
    expect(root.querySelector('.showcase-shell')).toBe(shell);
    expect(root.querySelector('main#showcase-content')).toBe(main);
    expect(document.activeElement).toBe(main);

    skipLink!.focus();
    skipLink!.click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(main);
  });

  it('swaps the header title for search and restores focus when search closes', async () => {
    const { fixture, root } = await renderShowcase('/buttons');
    const header = root.querySelector<HTMLElement>('.showcase-navigation-header')!;
    expect(header.querySelector('.showcase-brand-name')?.textContent).toBe('ngx-daisy');
    expect(componentSearch(root)).toBeNull();
    expect(header.contains(buttonNamed(root, 'Search components'))).toBe(true);

    const search = await openComponentSearch(fixture, root);
    expect(header.contains(search)).toBe(true);
    expect(header.querySelector('.showcase-brand-name')).toBeNull();
    expect(header.querySelector('button[aria-label="Search components"]')).toBeNull();
    expect(document.activeElement).toBe(search);

    buttonNamed(header, 'Close component search').click();
    await fixture.whenStable();
    expect(componentSearch(root)).toBeNull();
    expect(header.querySelector('.showcase-brand-name')?.textContent).toBe('ngx-daisy');
    expect(document.activeElement).toBe(buttonNamed(header, 'Search components'));
  });

  it('filters the component catalog and navigates from the sidebar with Enter', async () => {
    const { fixture, router, root } = await renderShowcase('/buttons');
    const search = await openComponentSearch(fixture, root);
    const navigation = root.querySelector('nav[aria-label="Components"]')!;

    expect(
      search.compareDocumentPosition(navigation) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    expect(searchResults(search)).toHaveLength(showcasePages.length);
    enterSearchQuery(search, 'not a component');
    await fixture.whenStable();
    expect(searchResults(search)).toHaveLength(0);
    expect(search.getAttribute('aria-expanded')).toBe('false');
    expect(router.url).toBe('/buttons');

    enterSearchQuery(search, 'DaTePi');
    await fixture.whenStable();
    expect(searchResults(search).map((option) => option.textContent.trim())).toEqual([
      'Datepickers',
    ]);
    expect(navigation.querySelectorAll('a')).toHaveLength(showcasePages.length);
    search.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();

    expect(router.url).toBe('/datepickers');
    expect(navigation.querySelector('a[aria-current="page"]')?.textContent.trim()).toBe(
      'Datepickers',
    );
    expect(componentSearch(root)).toBeNull();
    expect(document.activeElement).toBe(root.querySelector('main#showcase-content'));
  });

  it.each(['/buttons', '/icons'])(
    'closes mobile navigation and focuses Icons when searching from %s',
    async (currentPath) => {
      const { fixture, router, root } = await renderShowcase(currentPath, false);
      const menu = buttonNamed(root, 'Open component navigation');
      const main = root.querySelector('main#showcase-content')!;
      menu.focus();
      menu.click();
      await fixture.whenStable();

      const search = await openComponentSearch(fixture, root);
      enterSearchQuery(search, 'icons');
      await fixture.whenStable();
      const [option] = searchResults(search);
      expect(option?.textContent.trim()).toBe('Icons');

      option.click();
      await fixture.whenStable();

      expect(router.url).toBe('/icons');
      expect(componentSearch(root)).toBeNull();
      expect(menu.getAttribute('aria-expanded')).toBe('false');
      expect(main.closest('[inert]')).toBeNull();
      expect(document.activeElement).toBe(main);
    },
  );

  it('dismisses suggestions, search and the mobile drawer in Escape order', async () => {
    const { fixture, root } = await renderShowcase('/buttons', false);
    const menu = buttonNamed(root, 'Open component navigation');
    const header = root.querySelector<HTMLElement>('.showcase-navigation-header')!;
    menu.focus();
    menu.click();
    await fixture.whenStable();

    const search = await openComponentSearch(fixture, root);
    expect(header.querySelector('.showcase-navigation-title')).toBeNull();
    expect(header.querySelector('[aria-label="Close component navigation"]')).toBeNull();
    expect(search.getAttribute('aria-expanded')).toBe('true');
    search.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(search.getAttribute('aria-expanded')).toBe('false');
    expect(componentSearch(root)).toBe(search);
    expect(menu.getAttribute('aria-expanded')).toBe('true');

    search.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(componentSearch(root)).toBeNull();
    expect(header.querySelector('.showcase-navigation-title')?.textContent).toBe('Components');
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    const trigger = buttonNamed(header, 'Search components');
    expect(document.activeElement).toBe(trigger);

    trigger.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(menu);
  });

  it('reopens mobile navigation with its title after the backdrop dismisses search', async () => {
    const { fixture, root } = await renderShowcase('/buttons', false);
    const menu = buttonNamed(root, 'Open component navigation');
    menu.click();
    await fixture.whenStable();

    const search = await openComponentSearch(fixture, root);
    enterSearchQuery(search, 'icons');
    await fixture.whenStable();
    root.querySelector<HTMLButtonElement>('#showcase-navigation .dsy-drawer-backdrop')!.click();
    await fixture.whenStable();
    expect(menu.getAttribute('aria-expanded')).toBe('false');

    menu.click();
    await fixture.whenStable();
    expect(componentSearch(root)).toBeNull();
    expect(root.querySelector('.showcase-navigation-title')?.textContent).toBe('Components');
    expect((await openComponentSearch(fixture, root)).value).toBe('');
  });

  it('renders each component route in isolation with its active navigation link, title and focused main', async () => {
    const { fixture, router, root } = await renderShowcase('/buttons');
    const navigation = root.querySelector('nav[aria-label="Components"]');
    const main = root.querySelector<HTMLElement>('main#showcase-content');
    expect(navigation).not.toBeNull();
    expect(main?.tabIndex).toBe(-1);
    expect(
      Array.from(navigation!.querySelectorAll('a'), (link) => link.textContent?.trim()),
    ).toEqual(showcasePages.map((page) => page.label));

    const routes = [
      ['/buttons', 'Buttons', 'demo-button-demo'],
      ['/dropdowns', 'Dropdowns', 'demo-dropdown-demo'],
      ['/fabs', 'FAB / Speed Dial', 'demo-fab-demo'],
      ['/modals', 'Modals', 'demo-modal-demo'],
      ['/swaps', 'Swaps', 'demo-swap-demo'],
      ['/theme-controllers', 'Theme Controllers', 'demo-theme-controller-demo'],
      ['/inputs', 'Text Inputs', 'demo-input-demo'],
      ['/autocompletes', 'Autocomplete', 'demo-autocomplete-demo'],
      ['/textareas', 'Textareas', 'demo-textarea-demo'],
      ['/selects', 'Selects', 'demo-select-demo'],
      ['/searchable-selects', 'Searchable Select', 'demo-searchable-select-demo'],
      ['/checkboxes', 'Checkboxes', 'demo-checkbox-demo'],
      ['/toggles', 'Toggles', 'demo-toggle-demo'],
      ['/ranges', 'Range Sliders', 'demo-range-demo'],
      ['/radios', 'Radio Groups', 'demo-radio-demo'],
      ['/filters', 'Filters', 'demo-filter-demo'],
      ['/ratings', 'Ratings', 'demo-rating-demo'],
      ['/file-inputs', 'File Inputs', 'demo-file-input-demo'],
      ['/otp', 'OTP', 'demo-otp-demo'],
      ['/calendars', 'Calendars', 'demo-calendar-demo'],
      ['/datepickers', 'Datepickers', 'demo-datepicker-demo'],
      ['/fieldsets', 'Fieldsets', 'demo-fieldset-demo'],
      ['/labels', 'Labels', 'demo-label-demo'],
      ['/validators', 'Validators', 'demo-validator-demo'],
      ['/form-fields', 'Form Fields', 'demo-form-field-demo'],
      ['/icons', 'Icons', 'demo-icon-demo'],
      ['/drawers', 'Drawers', 'demo-drawer-demo'],
      ['/loaders', 'Loaders', 'demo-loader-demo'],
      ['/badges', 'Badges', 'demo-badge-demo'],
      ['/avatars', 'Avatars', 'demo-avatar-demo'],
      ['/auras', 'Auras', 'demo-aura-demo'],
      ['/cards', 'Cards', 'demo-card-demo'],
      ['/chat', 'Chat Bubbles', 'demo-chat-demo'],
      ['/keyboard', 'Keyboard Shortcuts', 'demo-kbd-demo'],
      ['/lists', 'Lists', 'demo-list-demo'],
      ['/stats', 'Stats', 'demo-stat-demo'],
      ['/statuses', 'Status Indicators', 'demo-status-demo'],
      ['/timelines', 'Timelines', 'demo-timeline-demo'],
      ['/collapses', 'Collapse', 'demo-collapse-demo'],
      ['/accordions', 'Accordions', 'demo-accordion-demo'],
      ['/countdowns', 'Countdown', 'demo-countdown-demo'],
      ['/carousels', 'Carousels', 'demo-carousel-demo'],
      ['/diffs', 'Diff', 'demo-diff-demo'],
      ['/hover-3d', 'Hover 3D Cards', 'demo-hover-3d-demo'],
      ['/hover-galleries', 'Hover Galleries', 'demo-hover-gallery-demo'],
      ['/text-rotate', 'Text Rotate', 'demo-text-rotate-demo'],
      ['/tables', 'Tables', 'demo-table-demo'],
      ['/breadcrumbs', 'Breadcrumbs', 'demo-breadcrumbs-demo'],
      ['/docks', 'Docks', 'demo-dock-demo'],
      ['/links', 'Links', 'demo-link-demo'],
      ['/menus', 'Menus', 'demo-menu-demo'],
      ['/navbars', 'Navbars', 'demo-navbar-demo'],
      ['/pagination', 'Pagination', 'demo-pagination-demo'],
      ['/steps', 'Steps', 'demo-steps-demo'],
      ['/tabs', 'Tabs', 'demo-tabs-demo'],
      ['/megamenus', 'Megamenus', 'demo-megamenu-demo'],
      ['/alerts', 'Alerts', 'demo-alert-demo'],
      ['/progress', 'Progress', 'demo-progress-demo'],
      ['/radial-progress', 'Radial Progress', 'demo-radial-progress-demo'],
      ['/skeletons', 'Skeletons', 'demo-skeleton-demo'],
      ['/toasts', 'Toasts', 'demo-toast-demo'],
      ['/tooltips', 'Tooltips', 'demo-tooltip-demo'],
      ['/dividers', 'Dividers', 'demo-divider-demo'],
      ['/footers', 'Footers', 'demo-footer-demo'],
      ['/heroes', 'Heroes', 'demo-hero-demo'],
      ['/indicators', 'Indicators', 'demo-indicator-demo'],
      ['/joins', 'Join Groups', 'demo-join-demo'],
      ['/masks', 'Masks', 'demo-mask-demo'],
      ['/stacks', 'Stacks', 'demo-stack-demo'],
      ['/browser-mockups', 'Browser Mockups', 'demo-mockup-browser-demo'],
      ['/code-mockups', 'Code Mockups', 'demo-mockup-code-demo'],
      ['/phone-mockups', 'Phone Mockups', 'demo-mockup-phone-demo'],
      ['/window-mockups', 'Window Mockups', 'demo-mockup-window-demo'],
    ];
    const demoSelectors = routes.map(([, , selector]) => selector).join(', ');
    const sectionLinkCounts = new Map([
      ['/buttons', 8],
      ['/accordions', 8],
      ['/avatars', 8],
      ['/auras', 8],
      ['/badges', 9],
      ['/cards', 8],
      ['/carousels', 8],
      ['/chat', 8],
      ['/collapses', 8],
      ['/countdowns', 8],
      ['/diffs', 8],
      ['/hover-3d', 8],
      ['/hover-galleries', 8],
      ['/keyboard', 8],
      ['/lists', 9],
      ['/stats', 8],
      ['/statuses', 8],
      ['/tables', 8],
      ['/text-rotate', 8],
      ['/timelines', 8],
      ['/icons', 8],
      ['/breadcrumbs', 8],
      ['/docks', 8],
      ['/links', 8],
      ['/megamenus', 8],
      ['/menus', 8],
      ['/navbars', 8],
      ['/pagination', 8],
      ['/steps', 8],
      ['/tabs', 8],
      ['/alerts', 8],
      ['/loaders', 8],
      ['/progress', 8],
      ['/radial-progress', 8],
      ['/skeletons', 8],
      ['/toasts', 8],
      ['/tooltips', 8],
      ['/autocompletes', 8],
      ['/calendars', 8],
      ['/datepickers', 8],
      ['/checkboxes', 8],
      ['/fieldsets', 8],
      ['/file-inputs', 8],
      ['/filters', 8],
      ['/labels', 8],
      ['/radios', 8],
      ['/ranges', 8],
      ['/ratings', 8],
      ['/selects', 8],
      ['/inputs', 8],
      ['/textareas', 8],
      ['/toggles', 8],
      ['/validators', 8],
      ['/otp', 8],
      ['/form-fields', 8],
      ['/dropdowns', 8],
      ['/fabs', 8],
      ['/modals', 8],
      ['/swaps', 8],
      ['/theme-controllers', 8],
      ['/dividers', 8],
      ['/drawers', 8],
      ['/footers', 8],
      ['/heroes', 8],
      ['/indicators', 8],
      ['/joins', 8],
      ['/masks', 8],
      ['/stacks', 8],
      ['/browser-mockups', 8],
      ['/code-mockups', 8],
      ['/phone-mockups', 8],
      ['/window-mockups', 8],
    ]);
    for (const [path, label, selector] of routes) {
      await router.navigateByUrl(path);
      await fixture.whenStable();
      const links = Array.from(navigation!.querySelectorAll('a'));
      const activeLink = links.find((link) => link.textContent?.trim() === label);

      expect(router.url).toBe(path);
      const pageHeading = main?.querySelector('h1, h2');
      expect(pageHeading?.textContent?.trim()).toBe(label);
      expect(main?.querySelectorAll(pageHeading!.tagName)).toHaveLength(1);
      expect(main?.querySelector(selector)).not.toBeNull();
      expect(main?.querySelector('demo-documentation-page')).not.toBeNull();
      const sectionLinks = main!.querySelectorAll<HTMLAnchorElement>(
        'demo-documentation-navigation a',
      );
      expect(sectionLinks, `${path} documentation links`).toHaveLength(
        sectionLinkCounts.get(path) ?? 7,
      );
      for (const link of sectionLinks) {
        const id = new URL(link.href).hash.slice(1);
        expect(
          Array.from(main!.querySelectorAll('[id]')).some((element) => element.id === id),
        ).toBe(true);
      }
      if (path !== '/buttons') {
        expect(main?.querySelector('demo-component-documentation')).not.toBeNull();
        expect(main?.querySelector('demo-component-documentation pre code')?.textContent).toContain(
          '@ngx-daisy/cdk/',
        );
      }

      expect(main?.querySelector('demo-api-reference')).not.toBeNull();
      expect(main?.querySelectorAll('demo-playground').length).toBeGreaterThan(0);
      expect(
        main?.querySelector('demo-playground .playground-example')?.children.length,
      ).toBeGreaterThan(0);
      expect(main?.querySelectorAll(demoSelectors)).toHaveLength(1);
      expect(activeLink?.getAttribute('href')).toBe(path);
      expect(activeLink?.getAttribute('aria-current')).toBe('page');
      expect(links.filter((link) => link.getAttribute('aria-current') === 'page')).toHaveLength(1);
      expect(document.title).toBe(`${label} | ngx-daisy`);
      expect(document.activeElement).toBe(path === '/buttons' ? document.body : main);
    }
  }, 15_000);

  it('shows both Steps compositions and redirects the former Stepper route to the workflow', async () => {
    const { router, root } = await renderShowcase('/steppers');
    expect(router.url).toBe('/steps#stepper-playground');
    expect(root.querySelector('#steps-playground demo-inline-preview-shell')).not.toBeNull();
    expect(root.querySelector('#stepper-playground demo-playground')).not.toBeNull();
    expect(root.querySelector('nav[aria-label="Components"] a[href="/steppers"]')).toBeNull();
  });

  it('links the native text controls to the input masking guide and its examples', async () => {
    const observed = vi.fn();
    const disconnected = vi.fn();
    let enterViewport: (() => void) | undefined;
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback) {
          enterViewport = () =>
            callback(
              [{ isIntersecting: true } as IntersectionObserverEntry],
              this as unknown as IntersectionObserver,
            );
        }
        observe = observed;
        disconnect = disconnected;
      },
    );
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const { fixture, router, root } = await renderShowcase('/inputs');
    const main = root.querySelector<HTMLElement>('main#showcase-content')!;
    const maskingLink = 'a[href="/input-masking"]';
    expect(main.querySelector(maskingLink)).not.toBeNull();

    await router.navigateByUrl('/textareas');
    await fixture.whenStable();
    main.querySelector<HTMLAnchorElement>(maskingLink)!.click();
    await fixture.whenStable();

    expect(router.url).toBe('/input-masking');
    expect(document.title).toBe('Input Masking | ngx-daisy');
    expect(main.querySelector('h1')?.textContent?.trim()).toBe('Input Masking');
    expect(main.querySelector('demo-input-masking-demo')).not.toBeNull();
    expect(main.querySelectorAll('demo-inline-preview-shell')).toHaveLength(3);
    expect(
      main.querySelector('#input-masking-get-started demo-inline-preview-shell'),
    ).not.toBeNull();
    expect(main.querySelector('demo-country-mask-example')).toBeNull();
    expect(
      root
        .querySelector(`nav[aria-label="Components"] ${maskingLink}`)
        ?.getAttribute('aria-current'),
    ).toBe('page');
    expect(document.activeElement).toBe(main);

    const sectionLinks = main.querySelectorAll<HTMLAnchorElement>(
      'demo-documentation-navigation a',
    );
    expect(sectionLinks.length).toBeGreaterThan(0);
    const ids = new Set(Array.from(main.querySelectorAll('[id]'), (element) => element.id));
    for (const link of sectionLinks) {
      expect(ids.has(new URL(link.href).hash.slice(1))).toBe(true);
    }

    expect(observed).toHaveBeenCalledTimes(2);
    enterViewport?.();
    await vi.waitFor(() =>
      expect(main.querySelectorAll('demo-inline-preview-shell')).toHaveLength(9),
    );
    expect(disconnected).toHaveBeenCalled();
    expect(main.querySelector('#input-masking-presets demo-input-mask-example')).not.toBeNull();
    expect(
      main.querySelector('#input-masking-specialized-formats demo-country-mask-example'),
    ).not.toBeNull();
  });

  it('keeps static button examples and icon color controls on their own pages', async () => {
    const { fixture, router, root } = await renderShowcase('/buttons');
    expect(buttonNamed(root, 'Primary').classList.contains('btn-primary')).toBe(true);

    await router.navigateByUrl('/icons');
    await fixture.whenStable();
    const select = root.querySelector<HTMLSelectElement>('main select');
    const home = root.querySelector<HTMLElement>('dsy-icon[aria-label="Home"]');
    expect(select?.value).toBe('primary');
    expect(home?.querySelector('svg[lucideHouse]')).not.toBeNull();

    select!.value = 'success';
    select!.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(home?.classList.contains('dsy-icon-success')).toBe(true);
  });

  it('selects, persists and retains built-in themes while component navigation changes the page', async () => {
    const { fixture, router, root } = await renderShowcase('/buttons');
    const shell = root.querySelector<HTMLElement>('.showcase-shell');
    const main = root.querySelector('main#showcase-content');
    expect(shell?.getAttribute('data-theme')).toBe('light');

    fixture.componentInstance.selectTheme('daisy:dracula');
    await fixture.whenStable();
    expect(shell?.getAttribute('data-theme')).toBe('dracula');
    expect(localStorage.getItem('ngx-daisy.showcase-theme')).toBe('dracula');

    const iconsLink = Array.from(root.querySelectorAll<HTMLAnchorElement>('nav a')).find(
      (link) => link.textContent?.trim() === 'Icons',
    );
    iconsLink!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/icons');
    expect(root.querySelector('.showcase-shell')).toBe(shell);
    expect(root.querySelector('main#showcase-content')).toBe(main);
    expect(shell?.getAttribute('data-theme')).toBe('dracula');
  });

  it('removes the page-loader preview and cancels its timeout when navigating away', async () => {
    const { fixture, router, root } = await renderShowcase('/loaders');
    const schedule = vi.spyOn(globalThis, 'setTimeout');
    const cancel = vi.spyOn(globalThis, 'clearTimeout');
    try {
      buttonNamed(root, 'Preview page loader').click();
      await fixture.whenStable();
      const pageLoader = root.querySelector<HTMLElement>('dsy-loader[data-placement="page"]');
      expect(pageLoader?.hidden).toBe(false);
      expect(pageLoader?.getAttribute('role')).toBe('status');
      const previewCallIndex = schedule.mock.calls.findIndex(([, delay]) => delay === 2000);
      expect(previewCallIndex).toBeGreaterThanOrEqual(0);
      const previewTimer = schedule.mock.results[previewCallIndex].value;

      await router.navigateByUrl('/buttons');
      await fixture.whenStable();
      expect(root.querySelector('demo-loader-demo')).toBeNull();
      expect(root.querySelector('dsy-loader[data-placement="page"]')).toBeNull();
      expect(cancel).toHaveBeenCalledWith(previewTimer);
    } finally {
      fixture.destroy();
      vi.restoreAllMocks();
    }
  });

  it('opens mobile component navigation as a modal with expanded state and background inertness', async () => {
    const { fixture, root } = await renderShowcase('/buttons', false);
    const menu = root.querySelector<HTMLButtonElement>('[aria-controls="showcase-navigation"]')!;
    const navigation = root.querySelector<HTMLElement>('#showcase-navigation')!;
    const panel = navigation.querySelector<HTMLElement>('.dsy-drawer-panel')!;
    const content = root.querySelector('dsy-drawer-content')!;

    expect(menu.getAttribute('aria-label')).toBe('Open component navigation');
    expect(menu.textContent?.trim()).toBe('');
    expect(root.querySelector('.showcase-mobile-titlebar .showcase-brand-name')?.textContent).toBe(
      'ngx-daisy',
    );
    expect(root.querySelector('.showcase-mobile-titlebar .showcase-version')?.textContent).toMatch(
      /^v\d+\.\d+\.\d+/,
    );
    expect(navigation.querySelector('.showcase-brand')).toBeNull();
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(navigation.getAttribute('data-mode')).toBe('over');
    expect(panel.hasAttribute('inert')).toBe(true);

    menu.focus();
    menu.click();
    await fixture.whenStable();

    expect(menu.getAttribute('aria-expanded')).toBe('true');
    expect(navigation.getAttribute('data-opened')).toBe('true');
    expect(panel.getAttribute('role')).toBe('dialog');
    expect(panel.getAttribute('aria-modal')).toBe('true');
    expect(panel.getAttribute('aria-label')).toBe('Component navigation');
    expect(panel.hasAttribute('inert')).toBe(false);
    expect(content.hasAttribute('inert')).toBe(true);
    expect(navigation.querySelectorAll('.cdk-focus-trap-anchor')).toHaveLength(2);
    expect(panel.contains(document.activeElement)).toBe(true);
  });

  it('closes mobile navigation after a route click, focuses its main content and keeps the theme', async () => {
    const { fixture, router, root } = await renderShowcase('/buttons', false);
    const shell = root.querySelector<HTMLElement>('.showcase-shell')!;
    const main = root.querySelector<HTMLElement>('main#showcase-content')!;
    const menu = root.querySelector<HTMLButtonElement>('[aria-controls="showcase-navigation"]')!;
    const navigation = root.querySelector<HTMLElement>('#showcase-navigation')!;

    menu.focus();
    menu.click();
    await fixture.whenStable();
    fixture.componentInstance.selectTheme('daisy:night');
    await fixture.whenStable();
    navigation.querySelector<HTMLAnchorElement>('nav a[href="/drawers"]')!.click();
    await fixture.whenStable();

    expect(router.url).toBe('/drawers');
    expect(main.querySelector('demo-drawer-demo')).not.toBeNull();
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(navigation.getAttribute('data-opened')).toBe('false');
    expect(navigation.querySelector('.dsy-drawer-panel')?.hasAttribute('aria-modal')).toBe(false);
    expect(navigation.querySelectorAll('.cdk-focus-trap-anchor')).toHaveLength(0);
    expect(main.closest('[inert]')).toBeNull();
    expect(document.activeElement).toBe(main);
    expect(shell.getAttribute('data-theme')).toBe('night');
    expect(root.querySelector('.showcase-shell')).toBe(shell);
  });

  it('returns focus to Menu when Escape dismisses mobile navigation', async () => {
    const { fixture, root } = await renderShowcase('/icons', false);
    const menu = root.querySelector<HTMLButtonElement>('[aria-controls="showcase-navigation"]')!;
    const navigation = root.querySelector<HTMLElement>('#showcase-navigation')!;
    menu.focus();
    menu.click();
    await fixture.whenStable();
    const close = navigation.querySelector<HTMLButtonElement>(
      '[aria-label="Close component navigation"]',
    )!;
    close.focus();
    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    close.dispatchEvent(escape);
    await fixture.whenStable();

    expect(escape.defaultPrevented).toBe(true);
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(menu);
    expect(root.querySelector('dsy-drawer-content')?.hasAttribute('inert')).toBe(false);
    expect(navigation.querySelectorAll('.cdk-focus-trap-anchor')).toHaveLength(0);
  });

  it('changes an open mobile modal to a desktop side panel and returns to a closed mobile menu without modal state', async () => {
    const { fixture, root, breakpoints } = await renderShowcase('/buttons', false);
    const navigation = root.querySelector<HTMLElement>('#showcase-navigation')!;
    const panel = navigation.querySelector<HTMLElement>('.dsy-drawer-panel')!;
    const content = root.querySelector('dsy-drawer-content')!;
    const menu = root.querySelector<HTMLButtonElement>('[aria-controls="showcase-navigation"]')!;
    menu.focus();
    menu.click();
    await fixture.whenStable();
    expect(content.hasAttribute('inert')).toBe(true);

    breakpoints.next(breakpointState(true));
    await fixture.whenStable();

    expect(root.querySelector('[aria-controls="showcase-navigation"]')).toBeNull();
    expect(navigation.getAttribute('data-mode')).toBe('side');
    expect(navigation.getAttribute('data-opened')).toBe('true');
    expect(panel.hasAttribute('aria-modal')).toBe(false);
    expect(panel.hasAttribute('inert')).toBe(false);
    expect(content.hasAttribute('inert')).toBe(false);
    expect(navigation.querySelectorAll('.cdk-focus-trap-anchor')).toHaveLength(0);

    breakpoints.next(breakpointState(false));
    await fixture.whenStable();

    const mobileMenu = root.querySelector<HTMLButtonElement>(
      '[aria-controls="showcase-navigation"]',
    )!;
    expect(mobileMenu.getAttribute('aria-expanded')).toBe('false');
    expect(navigation.getAttribute('data-mode')).toBe('over');
    expect(navigation.getAttribute('data-opened')).toBe('false');
    expect(panel.hasAttribute('aria-modal')).toBe(false);
    expect(panel.hasAttribute('inert')).toBe(true);
    expect(content.hasAttribute('inert')).toBe(false);
    expect(navigation.querySelectorAll('.cdk-focus-trap-anchor')).toHaveLength(0);
    expect(document.documentElement.classList.contains('cdk-global-scrollblock')).toBe(false);
    mobileMenu.focus();
    expect(document.activeElement).toBe(mobileMenu);
  });
});
