# Project requirements

Recovered from the complete “Plan Angular Design System” execution history and “Angular DaisyUI Design System” voice chat on October 20, 2026, and updated with the decisions in this chat.

## Purpose and scope

See [Web follow-ups](web-todo.md) for the outstanding implementation and verification work.

- Build a reusable Angular component library for any kind of app. hexaVU is the first consumer; monitoring-specific features belong in the consumer.
- Target the complete Angular Material component catalog plus additional daisyUI components. Review existing library APIs first, extend or compose them when they fit, and preserve their existing contracts. Add a separate component family when the behavior or data model needs its own public contract. Deliver this catalog in phases.
- Follow familiar Angular Material composition and behavior patterns, including form fields, input directives, dialogs, validation and Angular forms integration. Expose daisyUI semantic colors, variants and sizes naturally.
- Provide our own documentation, examples and API references. Material documentation is a familiarity reference, not a substitute.

## Styling and interaction

- Use SCSS for global and component styles, including Angular CLI generation defaults.

- Use Tailwind CSS and daisyUI for styling, with standard daisyUI appearance initially and app-controlled themes. No separate brand theme is required.
- Use Angular CDK as the foundation for overlays, focus management, keyboard navigation and accessibility as applicable.
- Keep behavior and accessibility consistent throughout the catalog.
- `DsyIcon` is a content projection wrapper only. Apps project their chosen provider's component, font markup or inline SVG into it. Apps own all icon dependencies, imports, registrations, loading and tree shaking; ngx-daisy has no default provider or provider integration layer.
- The icon wrapper supplies a CSS size input (default `1em`), an inherited color by default, semantic daisyUI colors (`primary`, `secondary`, `accent`, `neutral`, `info`, `success`, `warning`, `error`), and optional accessible labeling. `--dsy-icon-color` supports arbitrary CSS colors.
- Unlabeled icon wrappers are decorative. Labeled wrappers use `role="img"`; projected icon content must remain noninteractive and avoid duplicate accessible labels. Keep styling scoped to the wrapper and respect the chosen provider's markup. Document the limits of inherited styling with Shadow DOM or explicit inline sizes/colors.
- The showcase defaults to Lucide (@lucide/angular), with individual icon imports. Other providers are demonstrated only in explicit compatibility examples.
- Library-owned functional icons and showcase UI use individual Lucide assets throughout. Web controls use @lucide/angular; native controls share an internal native image renderer for Lucide geometry. Native Button hosts, accessibility state, theme colors and icon tree shaking are preserved. DsyIcon remains provider-neutral; explicit provider-compatibility examples may demonstrate other packs.
- `DsyLoader` supplies spinner, ring, dots, bars, ball, infinity and bar visuals with inline, section overlay and page placement. Support daisyUI semantic colors, size presets, CSS size/color overrides, speed and animation controls, an optional visible label and app-controlled active state.
- Rings and bars optionally accept a finite percentage value, clamped to 0–100. Determinate loaders use progressbar semantics and stop repeating animations; changes in value can transition. Indeterminate loaders use status semantics with accessible label text. Inactive loaders hide their content and semantics. Honor reduced motion by disabling all animation and transitions.
- Overlay and page loaders are visual loading indicators. Apps own focus, keyboard access, inert content, scroll locking, busy regions and loading start/stop. Position section overlays relative to their containing element. Demonstrate loader variants, motion controls, progress and placement in the showcase.
- Provide a composed drawer family (`DsyDrawerContainer`, `DsyDrawerContent`, `DsyDrawer`) with one directly nested drawer per container. Apps project their panel content and keep main page interaction inside the content component. Support a two-way `opened` model, `open`/`close`/`toggle` methods, CSS panel width, and logical start/end positions for RTL layouts.
- Drawer over mode is a viewport modal with backdrop/Escape dismissal, focus trapping, background inertness, scroll locking and focus restoration. Allow dismissal to be disabled while retaining explicit close controls. Side mode is persistent and nonmodal. Use daisyUI theme colors, scoped styling and reduced-motion-aware transitions. Demonstrate both modes and logical positions on `/drawers`.

## Angular conventions

- Use the latest stable Angular features, with no legacy compatibility layers or experimental APIs by default.
- Standalone components and directives; components use OnPush and ViewEncapsulation.None.
- No Zone.js dependency.
- Signal-based inputs, outputs, state, computed values, models where appropriate, signal queries and inject(). Use built-in template control flow.
- Component selectors use dsy-, native element selectors/directives use dsy, and TypeScript classes use Dsy.
- Scope any library-specific global styles carefully.
- Preserve daisyUI's CSS configuration surface: arbitrary built-in/custom/nested themes, scoped roots, include/exclude, class prefix and build logging. Support Tailwind's optional class prefix too. Apps own CSS configuration; match runtime class prefixes through the `@ngx-daisy/cdk/config` provider. Keep styles utility-overridable and inherit applicable theme tokens. Provide panel/backdrop styling hooks for the drawer. Validate native CSS configurations alongside behavior tests; see `docs/daisyui-customization.md` for the support matrix and interaction/layout boundaries.

## Workspace and packaging

- Use Yarn 4 with the node-modules linker and yarn.lock for dependency installs.

- Use an Angular CLI multi-project workspace with a library and docs/showcase application. Prefer CLI commands and generators wherever possible.
- Give every component family its own lazy-loaded showcase page. The shared showcase catalog lists all current component routes, each with a descriptive browser title. Use one shared catalog for route definitions and responsive component navigation. Keep theme selection in the shared shell so it persists while navigating. Redirect the root URL and unknown paths to `/buttons`.
- One ng-packagr library; each component family has its own secondary entry point with ng-package.json and public-api.ts. Keep components out of the root barrel and support tree shaking.
- The package name is `@ngx-daisy/cdk`; component families use secondary entry points such as `@ngx-daisy/cdk/button`. The package remains private until publishing is configured.
- Local project path: /Users/noorsil/workspace/ngx-daisy.

## Recreated starter

The workspace includes all six daisyUI Actions families: Button (including links/loading/layouts), Dropdown, FAB/Speed Dial, Modal, Swap and Theme Controller. CDK focus navigation supports menus and speed dials. Modals and drawers share focus trapping, inertness and scroll locking. Swaps support Angular forms; theme controllers retain native form semantics. See [Actions](actions.md) for API contracts and scope. Icon, loader and drawer components remain available.

## Data Input delivery

All 15 current daisyUI Data Input families are implemented with their own entry points and showcase routes: Calendar, Checkbox, Fieldset, File Input, Filter, Label, Radio, Range, Rating, Select, Text Input, Textarea, Toggle, Validator and OTP. A shared Form Field entry point provides labels, hints, errors, adornments and an error-state policy. Functional behavior follows Angular CDK/Material conventions; daisyUI provides appearance.

Use stable Angular 22 Signal Forms contracts for composed controls, retaining typed Reactive Forms and ngModel support through Angular's integration. Native control directives preserve built-in Angular bindings and accessors. Validation and availability belong to the form schema/validators. See [Data Inputs](data-inputs.md) for the implemented contracts, routes and scope, including the inline Calendar and single-date popup Datepicker.

Build input masking into ngx-daisy without external mask runtime packages. Keep editor logic reusable outside the Angular directive, retain native Forms bindings, and keep each formatter and its data opt-in through secondary entry points. Bundle published numbering data for the phone formatter with source attribution and a reproducible update path. The dedicated showcase guide at `/input-masking` covers masks and Angular form values, with links from the Text Inputs and Textareas pages. See [Opt-in input masks](../projects/ngx-daisy/input-mask/README.md).

## Data Display implementation

All 19 families from the installed daisyUI 5.7 catalog are implemented with standalone secondary entry points and dedicated lazy showcase routes. See [Data Display](data-display.md). CDK coordinates accordions and renders data-source tables; native controls support carousel navigation, comparisons, sortable headings and galleries. Native content markup, signals, prefix/theme customization and reduced-motion behavior remain supported. The showcase now has 44 component routes.

## Remaining daisyUI families

The remaining 26 navigation, feedback, layout and mockup families are implemented. All 68 families in the installed daisyUI 5.7.50 catalog have secondary entry points and showcase pages. The web catalog now has 73 component pages and a dedicated Input Masking guide. Component pages include Angular examples, API references, styling and accessibility guidance. The [Getting Started guide](getting-started.md) covers a standalone installation. See [catalog](catalog.md) and [remaining components](remaining-components.md) for APIs and interaction boundaries.

## Showcase sidebar

Group navigation using daisyUI categories: Actions, Data Display, Navigation, Feedback, Data Input, Layout and Mockup. Icons live under Data Display; Form Field lives under Data Input. The sidebar header shows ngx-daisy and the library package version. The sidebar footer owns the light/dark theme control. Only the component list scrolls, preserving visible branding and theme controls on desktop and within the mobile drawer. Category and route metadata share one catalog.

On mobile, a titlebar contains an icon-only sidebar opener plus the brand/version. Hide duplicate branding inside the mobile drawer and retain its close control. Desktop keeps branding in the sidebar and has no titlebar.

## Custom showcase build pipeline

The showcase uses the private `@ngx-daisy/showcase-builder` Yarn workspace for builds and serving. Both Architect builders invoke Angular's exported experimental build APIs and install the playground extraction plugin. Installed option schemas are synchronized during dependency installation. See `tools/showcase-builder/README.md`.

Intercept imports resolving to `playground.ts`. Each exports a `playground` object with a `components` array whose entries reference component classes via `class`. Resolve each reference against authored source and inject extracted metadata at the `Generate props during build` placeholder only in the module text held in builder memory. Never persist generated metadata to authored files or temporary TS/JSON files. Support multiple referenced classes, aliases, inherited inputs/models, types, literal options, documentation and default expressions without evaluating initializers.

Use an esbuild loader with an isolated namespace for plain playground configuration modules. Keep Angular component compilation with Angular's compiler. Regenerate in-memory metadata on rebuilds and track source/type dependencies. The loader transforms runtime module contents; Angular type checking still sees authored source. The shared Playground type models generated props as optional, with discriminated action metadata and an exhaustive action-component registry. Literal unions map to select, booleans to toggle, strings to text and numbers to numeric actions; complex types are explicitly unsupported. Classify the value type, preserve null/undefined separately, and retain accepted transform types. The showcase consumes extracted metadata for playground controls and example code views.

## Playground component

The showcase playground presents a live example and generated property controls. Support a two-way `propsPosition` preference (`side` or `bottom`) with an in-component switch; stack on narrow containers. The playground config lists example component classes in `previews`. Register the config once on its showcase page with providePlayground. Each playground instance accepts only one preview class through `component`, resolves metadata internally by class identity and renders that one example. Create separate instances for multiple previews; each has independent values, Reset and position. Pass that instance’s complete values array to its preview’s `values` input. Values are grouped in component-array order and keyed by source property name while controls display public aliases. Preview indices do not map to component indices, supporting multiple examples of a component and compound examples. Demo pages no longer supply preview templates. Emit typed value changes, preserve edits across layout changes and provide Reset. Each referenced component has independent values. Use the typed action registry and ngx-daisy controls for literal selects, boolean toggles, text and number editing, with explicit unset/null actions and unsupported-type explanations. All 70 showcase pages now have ordinary full example files under their own demo/example folder, using the same renderer introduced for Buttons. Metadata stays in builder memory; generated class names provide stable property group labels. Existing examples remain below the playground. The web build runs each full preview in its own Angular iframe application, with generated package information and a separate consumer verification step.

Playground configurations also support optional `inlinePreviews`, an array of title/component descriptors rendered through InlinePreviewShell in the playground folder. The shell owns the showcase title, accessible section, card border, spacing and background, and hosts a render-only InlinePreview. Keep example files limited to actual demonstration markup and behavior; no showcase headings, outer sections or shell styling belong in them. These have no property controls, toolbar, injected values or metadata registration requirement. Preserve their authored defaults and any local behavior. Buttons uses inline previews for Basics, Colors, Sizes, Variants and Shapes/layouts/states in a responsive compact grid; full previews retain their independent playgrounds.

Inline preview examples use a single component .ts file with an inline template and optional inline SCSS. This does not apply to the full interactive preview examples, which keep separate HTML/SCSS files.

Extract authored example code at build time from both previews and inlinePreviews. Capture complete component TypeScript files and directly referenced literal HTML/style resources; keep inline templates/styles in the single TypeScript tab. Preserve exact content, comments and line endings. Inject class-associated exampleSources only into the builder’s in-memory config, track external resource changes and reject missing/dynamic resources clearly. Display code in both playground and inline shells through the shared collapsible ExampleCode viewer, with keyboard-accessible file tabs, safe text rendering and exact-source copying. Code remains the authored example, independent of current control selections.

## Catalog playground delivery (October 25)

All remaining 69 component pages now register a typed playground and retain their curated examples below it. Each example binds the corresponding supported scalar inputs; compound classes use separate property groups. Form edits and local model state survive unrelated styling changes. Reset restores property defaults and recreates the preview to clear local edits. Select controls explicitly select their matching literal default, including non-first and numeric options. No generated metadata or source snapshots are persisted.

Validation: production library/showcase builds, 114 library tests, 24 showcase tests, 3 builder tests and 14 CSS configurations passed. Browser checks verified playground rendering and TS/HTML/SCSS tabs on all 70 desktop routes, plus no document overflow on all 70 routes at 375px. Targeted interaction checks covered property changes, local form state, Reset, modal and drawer dismissal. The initial bundle remains above its warning budget (about 828 kB versus 600 kB), below the 1 MB error budget.

## Native mobile foundation

Carry the ngx-daisy design system and component concepts into NativeScript Angular, rebuilding the rendering and interaction for iOS/Android. Share platform-independent Button/theme contracts through `@ngx-daisy/core`; retain web imports through re-exports. Native components live in `@ngx-daisy/native` with secondary entry points, SCSS and zoneless modern Angular APIs. The initial foundation includes theme scopes, Button and a native showcase. See [native architecture](native.md) for delivered scope, validation boundaries and follow-up families.

Native Actions expansion: all six Actions families and Icon have native entry points and showcase examples. Use platform-anchored popovers with custom Angular content for Dropdown and Select, compact native dialogs for Modal, portable palette contracts through core, and Tailwind/daisyUI theme tokens where compatible. Keep provider-owned icons, native accessibility, Signal Forms and explicit platform differences; see [native Actions](native-actions.md).

Native Data Input expansion: Input, Textarea and Toggle use native TextField/TextView/Switch hosts and Signal Forms contracts. Share text editing behavior, preserve native keyboard properties, keep constraints in Angular schemas, and provide dedicated themed showcase examples. See [native Data Input](native-data-inputs.md).

Native selection controls: Checkbox supports mixed selection; a Radio Group owns a single string value across native button options; Range uses a native Slider with schema bounds and step snapping. Preserve native semantics, guarded form interactions, theme tokens and independent showcase pages.

Native form composition: Select commits immediately through a string Signal Forms model and displays a left-aligned value with a trailing chevron. Dropdown has an ordinary button trigger and supports interactive Angular content. Both use an anchored UIKit popover on iOS and a focusable `PopupWindow` on Android. Dropdown renders authored actions and independent controls, while Select renders option templates inside native rows that own activation. The shared popover service also supports RootLayout for overlays with app-styled panels and backdrops. Modal is a compact centered dialog. Form Field derives reactive labels, errors and native focus from one projected binding; Fieldset groups projected controls without a parallel form-state owner. Completed work is committed and pushed before beginning the next major task.

Native content composition: Card, Badge and Divider provide reusable themed native surfaces, noninteractive status labels and decorative horizontal/vertical separators. Keep card content/actions app-owned, expose visual slots and use the `dsyColor` alias for semantic badge/divider colors. Each family has a dedicated showcase page. See [native content composition](native-data-display.md) for explicit native differences.

Native feedback: Alert, Progress and Skeleton have native entry points and dedicated showcase pages. Keep alert actions and lifecycle app-owned, finite progress clamped without mutating app state, unknown progress on OS indicators and decorative skeletons excluded from accessibility. Skeleton pulse respects visibility, native lifecycle, shared motion opt-out and reduced-motion preferences. See [native feedback](native-feedback.md).

Native showcase page parity: every implemented native component page uses the shared documentation layout, an independent live playground, build-extracted property controls and exact-source example tabs. Native Webpack replaces plain playground configuration module text in memory through the shared non-emitting extractor; authored files never receive generated props/source. Portable playground contracts live in `@ngx-daisy/core/playground`, with web re-exports preserved. All scalar controls bind to authored native previews; complex inputs stay fixture-owned. Preserve state on unrelated edits and recreate only the preview for Reset. Full previews use titlebar code/layout/reset icons; inline example sources remain visible. Native Theme Builder exposes all 28 theme tokens, local preview, settings/flags, validation, JSON import and JSON/daisyUI CSS export. See [native showcase shell](native-showcase.md).

The native catalog expansion follows the [iOS component backlog](ios-backlog.md), with a native entry point, showcase examples and iOS verification for each family.

## Shared component documentation layout (November 1)

All 70 web showcase component routes now follow the Buttons page hierarchy: category/import identity, descriptive h1, dedicated playground and curated variation sections, and a responsive section index. A shared DocumentationHeader owns the repeated header presentation. Existing examples and their interactions stay page-owned. Shared Angular usage, styling, API and accessibility documentation uses consistent section headings and the existing lifted code viewer with header copy controls and visual wrapping. Theme palettes, component sizes, syntax-highlight palettes and native mobile scope are unchanged. See docs/showcase-design/all-components/README.md for validation and boundaries.

## Angular Aria evaluation

Angular Aria 22.2.3 was evaluated for web Tabs, Accordion/Collapse and Dropdown menus. See [the evaluation](angular-aria-evaluation.md) for projection and menu-context findings. Web consumers keep the Aria peer version aligned with CDK. [Accordion and Collapse](aria-accordion-validation/README.md) use Aria for enabled built-in triggers and panel relationships, with CDK expansion coordination and custom-template compatibility. [Tabs](../projects/ngx-daisy/tabs/README.md) uses one public composition for numeric and named selection, with CDK typeahead and projected panels. Web Dropdown uses an Aria menu panel inside the CDK overlay. Its existing native item directives retain CDK focus navigation and native click activation. Manual assistive-technology verification remains deferred.
