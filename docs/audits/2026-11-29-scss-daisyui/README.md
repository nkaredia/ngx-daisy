# SCSS reuse audit

Start with the web showcase. Its example surfaces, labels and swatches already use daisyUI theme values that can move to reusable classes. Keep library changes selective because app overrides, prefix configuration and accessibility depend on where those declarations sit in the cascade.

## Coverage

The [file inventory](inventory.csv) lists every tracked SCSS file at baseline `9dd833f`. Each file was compiled with the workspace Sass compiler. Rules were attributed to their original file through source maps so shared imports counted once. The scan matched literal theme-token declarations to daisyUI utility spellings, then checked representative selectors alongside their Angular markup and existing component APIs. Counts include rules expanded by Sass loops.

| Scope           | SCSS files | Files with local rules | Files with direct token matches | Matched declarations |
| --------------- | ---------: | ---------------------: | ------------------------------: | -------------------: |
| Web showcase    |        158 |                     91 |                              82 |                  417 |
| Web library     |         66 |                     43 |                              10 |                   25 |
| Native showcase |          3 |                      2 |                               2 |                    4 |
| Native library  |         23 |                     22 |                              19 |                  272 |
| **Total**       |    **250** |                **158** |                         **113** |              **718** |

The remaining 92 files are empty, shared imports, or configuration. A token match is a review candidate. It does not establish that a utility has the same selector reach, inheritance, fallback or precedence. The audit covers tracked SCSS and uses adjacent templates to check how classes would be applied.

## Start with existing semantic utilities

Use a single class where the existing rule sets the equivalent theme value. Keep surrounding dimensions, wrapping, layout and shadow rules as they are. For example, a neutral surface using `background: var(--color-base-200)` and `border-radius: var(--radius-field)` can use `bg-base-200 rounded-field` on its own element. Check that the old background shorthand was not also clearing a background image.

| Target                                                                                                               | Candidate replacement                                                                                                                                     | Preserve                                                              |
| -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [Join example chart](../../../projects/showcase/src/app/join-demo/example/join-example.scss#L51)                     | `bg-base-200 rounded-field` on the chart container                                                                                                        | Bar heights, chart gradient, dimensions, padding and gap              |
| [Breadcrumbs status label](../../../projects/showcase/src/app/breadcrumbs-demo/example/breadcrumbs-example.scss#L43) | `bg-warning text-warning-content rounded-selector` on “In review”                                                                                         | Label padding, font size and weight                                   |
| [Textarea tags](../../../projects/showcase/src/app/textarea-demo/example/textarea-example.scss#L79)                  | `bg-base-200` on the tag elements                                                                                                                         | Full-pill radius and tag wrapping                                     |
| [Status metrics](../../../projects/showcase/src/app/status-demo/example/status-example.scss#L53)                     | `text-base-content/60` on secondary metric labels                                                                                                         | Primary foreground contrast hook and responsive metric layout         |
| [Catalog notices and indicator targets](../../../projects/showcase/src/app/catalog-demo.scss#L49)                    | `bg-base-200 rounded-box` for the notice and target surfaces, and `bg-primary text-primary-content` on the indicator label                                | Positioning, fixed minimum dimensions and the indicator's pill radius |
| [Sidebar version](../../../projects/showcase/src/app/app-sidebar.scss#L45)                                           | `bg-base-200 text-base-content/65`                                                                                                                        | Existing font, padding and fallback radius                            |
| [Theme Builder swatch](../../../projects/showcase/src/app/theme-builder/theme-builder.scss#L53)                      | `bg-base-100` for the tile, plus `bg-base-content bg-primary bg-secondary bg-accent` assigned individually to the four dots, following the sidebar picker | Per-swatch `data-theme`, dot size, rounded corners and shadow         |
| [Shared documentation table](../../../projects/showcase/src/app/documentation/component-documentation.scss#L58)      | `bg-base-200` on table headings where that token is used                                                                                                  | Table semantics, horizontal scrolling and code viewer styles          |
| [Native showcase playground](../../../projects/native-showcase/src/app/playground/playground.scss#L13)               | Check the native plugin's equivalent semantic background utility for the properties surface                                                               | NativeScript border sizing and renderer support                       |

This is the lowest-risk first pass. It reduces repeated token declarations without reimplementing layouts in long utility strings. The full set of utility spellings for review is in the inventory.

## Reuse whole components when their defaults fit the example

| Example                                                                                                                                                                                                                                                                                                             | Existing reusable component                            | What to verify                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| [Breadcrumbs “In review”](../../../projects/showcase/src/app/breadcrumbs-demo/example/breadcrumbs-example.scss#L43), [Join percentage](../../../projects/showcase/src/app/join-demo/example/join-example.scss#L42) and [FAB heading pill](../../../projects/showcase/src/app/fab-demo/example/fab-example.scss#L39) | `DsyBadge`, such as `badge-warning` or `badge-success` | Badge applies its own border, font and size. Keep the utility-only alternatives if these differ from the current geometry.         |
| [Tabs completion bar](../../../projects/showcase/src/app/tabs-demo/example/tabs-example.scss#L80)                                                                                                                                                                                                                   | `DsyProgress` and the primary color variant            | Preserve the accessible name and numeric value, track height, fill color and radius.                                               |
| [Status metrics](../../../projects/showcase/src/app/status-demo/example/status-example.scss#L43) and [Tabs summary](../../../projects/showcase/src/app/tabs-demo/example/tabs-example.scss#L56)                                                                                                                     | `DsyStats` and `DsyStat`                               | Match responsive wrapping and current typography. `stats` defaults to columns with horizontal overflow.                            |
| [Pagination result rows](../../../projects/showcase/src/app/pagination-demo/example/pagination-example.scss#L54)                                                                                                                                                                                                    | `DsyList` and `DsyListRow`                             | Use semantic list markup where appropriate and check row geometry, separators and responsive wrapping.                             |
| [Shared demo cards](../../../projects/showcase/src/app/action-demo.scss#L19) and [example surfaces](../../../projects/showcase/src/app/button-demo/example/button-example.scss#L6)                                                                                                                                  | `DsyCard` and `DsyCardBody`                            | Use the component where a card is actually part of the example. Default padding and flex layout can alter example and page shells. |

Treat these as conditional candidates. Current colors and sizes are part of the visual baseline. daisyUI's default Badge, Card, List, Progress and Stats CSS can add layout, chrome or component sizes beyond the properties that matched.

## Preserve component contracts

- **Web library.** Modal, Dropdown, Drawer and Megamenu have theme surface declarations that resemble classes such as `bg-base-100` and `rounded-box`. Their positioning, sizing constraints and override layers support CDK overlays and app customization. Keep the existing styling until a candidate demonstrates equivalent cascade behavior with `panelClass`, inherited context and both prefixes. Use the library's class formatter when adding native daisyUI component classes. Semantic utilities also need the app's Tailwind namespace and source detection.
- **Focus, semantics and motion.** Keep the dropdown forced-colors focus rule, rating and gallery targets, contrast-aware `--dsy-*` fallbacks, lifted-tab seams, hidden/inert safeguards, compound selectors, and reduced-motion rules. Preserve code-viewer syntax palettes and backgrounds. Keep selectors that depend on real projected or portalled elements, responsive shell behavior, or component CSS variables.
- **NativeScript.** The native Tailwind plugin already reuses daisyUI color and radius tokens. Browser `btn`, `card`, `badge` and overlay CSS do not map to NativeScript rendering. Native pressed state, hit targets, material panels, overlay shadows, state colors and native property units belong to the platform adapter. The two native showcase stylesheets are the narrower place to investigate shared background and border utilities.

## Verification

The installed daisyUI 5.7.50 and Tailwind build emitted all 37 distinct showcase semantic utility spellings identified by the scan and all 19 reference component and part selectors used to evaluate the candidates. The probe emitted all 35 built-in theme selectors. That verifies class availability. Proposed substitutions still need browser comparison across the actual showcase themes before they land. For library changes, use the existing 14-configuration matrix and compare computed styles, responsive behavior and app overrides as appropriate.

References [daisyUI theme utilities](https://daisyui.com/docs/utilities/), [Card](https://daisyui.com/components/card/), [List](https://daisyui.com/components/list/), [project customization](../../daisyui-customization.md), and [native styling](../../native.md#styling-reuse).

## First web showcase pass

Join, Breadcrumbs, Textarea, Status, Indicator and Toast now apply semantic color and radius utilities where their SCSS used the same tokens. The desktop sidebar and mobile titlebar version badge use the same background and foreground utilities. This pass moved 34 declarations to the templates.

The browser comparison used the production builds before and after the change. It selected each of the showcase's 35 presets through the theme controls and measured all six routes at 1280px and 375px. All 420 route, theme and viewport comparisons matched after transitions and animations settled. The 3,920 paired elements included the changed markup, the version badge and nearby controls. Checks covered computed foregrounds, backgrounds, borders, corner radii, shadows, dimensions, padding and typography. The comparison also checked document width, visibility and selected accessibility attributes.

Live checks exercised Join selection, Textarea's character count, Indicator's inbox action and Toast creation and dismissal. The production build, Prettier and full test suite passed, including the 14 daisyUI configurations.

## Second web showcase pass

Text Input, Select, Filter, Label, Fieldset and Form Field now use daisyUI color and radius utilities for their example surfaces, avatars and supporting text. This pass moved 49 SCSS declarations to the templates.

The production builds before and after this pass matched across all 420 browser comparisons covering six routes, all 35 presets and viewport widths of 1280px and 375px. Checks covered 8,050 paired elements within the examples, including computed colors, backgrounds, borders, corner radii, shadows, dimensions and typography. The comparison also checked document width, visibility and control attributes.

Both builds produced the same results when editing the invite, display name and project name fields, changing the destination workspace, and selecting and clearing a team filter. The disabled filter option stayed disabled, and the required Form Field input kept its associated hint.

## Third web showcase pass

Checkbox, Radio Group, Range Slider, Toggle, Rating and Validator now use daisyUI color and radius utilities where they match the example's existing styles. This pass moved 29 SCSS declarations to the templates. State-dependent styling, contrast tokens and the Range Slider example's cover gradient remain in SCSS.

The production builds before and after this pass matched across all 420 browser comparisons covering six routes, all 35 theme presets and viewport widths of 1280px and 375px. Checks covered 6,790 paired elements within the examples, including computed colors, backgrounds, borders, radii, shadows, dimensions, typography, visibility and control attributes. The comparison also checked document width. Toggle colors matched once their 300 ms theme transition settled.

Both builds produced the same results when subscribing to the digest, selecting a radio option, adjusting slider volume, toggling focus mode, choosing a rating, and entering valid and invalid email addresses.

## Combined web showcase passes

Five focused changes moved 235 declarations from 56 showcase stylesheets to daisyUI utilities. They cover 48 component pages, the Theme Builder, and shared showcase markup for the titlebar, skip link, inline previews and documentation. The templates keep the existing layout classes. Selector-dependent states, theme fallbacks, contrast overrides, gradients and motion stay in SCSS.

After the passes were combined, the before-and-after production builds matched in all 3,430 browser comparisons across 49 routes, all 35 presets and widths of 1280px and 375px. The comparisons covered 140,840 element pairs and checked computed colors, backgrounds, borders, radii, typography, dimensions, visibility, control attributes and document width. The Aura gradient comparison uses its palette independently of the current rotation angle. One Forest render of the Aura page timed out on the first pass and matched on rerun.

Both production builds produced the same results when changing the Button shape, selecting a Dropdown item, creating a FAB note, confirming a Modal, changing a Swap state, applying the Theme Controller, editing a Tabs panel, dismissing a Drawer and selecting a Calendar date. The Theme Builder also matched when each of its 35 presets was selected in the preview.
