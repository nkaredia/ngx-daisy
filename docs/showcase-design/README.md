# Showcase page design reviews

Review component pages one at a time in the shared catalog order, starting with Buttons. Each pass should produce a concrete page that can be reviewed before its layout is copied across the catalog. Preserve the existing Angular architecture, daisyUI customization, generated playground/source extraction, right-hand section navigation and code palettes. Component colors and sizes remain frozen. Screen-reader and keyboard verification are parked at the user's request; do not represent a visual review as completing those audits.

## Research and installed skills

- [Carbon component guidance](https://v10.carbondesignsystem.com/contributing/component/) separates usage, style and code concerns. [Current Button guidance](https://www.carbondesignsystem.com/building-blocks/core/components/button/guidelines) puts examples alongside contextual usage decisions. Adapt the information hierarchy, not Carbon's visual language or React APIs.
- [NN/g progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) supports exposing common tasks first and keeping secondary detail clearly reachable. Preserve visible static example source as previously requested; do not hide it merely to shorten the page.
- [daisyUI Button](https://daisyui.com/components/button/) remains the visual/API reference for the supported variants. The showcase should help users choose among them, not redesign them.
- [r/DesignSystems discussion](https://www.reddit.com/r/DesignSystems/comments/1wv77dq/how_and_what_do_you_document_for_usage_guidelines/) offers practitioner suggestions to explain when a pattern is appropriate and record decisions. Treat this as qualitative community input, not a usability study or authoritative standard.
- [Anthropic frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) is installed at `.agents/skills/frontend-design`. Use its hierarchy, content and deliberate-composition guidance within our existing theme/font system. Do not invent the hex palette or replacement fonts suggested for unconstrained new projects.
- [Vercel web-design-guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) is installed at `.agents/skills/web-design-guidelines`. Review current upstream rules when applying it; interpret framework examples for Angular. Native HTML behavior, our Angular forms contracts, user decisions and daisyUI configuration take precedence over generic React-oriented examples.

Both skills were downloaded from official repositories through the skill-installer helper. Sources were reviewed before installation. The skills.sh listings showed approximately 1.1M frontend-design installs and 811.4K web-design-guidelines installs at review time; these are popularity signals, not correctness guarantees. The installer preserves upstream files. Existing skill lock entries are unchanged because this installer does not generate Skills CLI lock hashes.

## Buttons: first-page direction

Audience: application developers choosing a button treatment and integrating it into an Angular app. The page should answer “what should I use?” and “what do I copy?” before showing every configurable property.

Baseline issues (before the first pass):

- `button-demo.html:3`: the page begins with an h2 and moves into a large property editor before a minimal integration example.
- `button-demo.html:17`: playground controls dominate the opening experience even for a reader seeking a single native button.
- `button-demo.html:30`: variation headings group features but do not explain why a reader would choose them.
- `button-documentation.html:1`: the first complete Angular example arrives below every variation, requiring substantial scrolling for new users.

Composition:

```text
Buttons                         category / import
Short purpose statement         links to examples and API

Get started
Minimal native button + exact extracted HTML / component source

Choose the right control
Actions / navigation / emphasis guidance

Playground
Existing live product scenario + generated properties

Examples
Existing static variations + purpose-led descriptions

Angular integration / Styling / API / Accessibility
Existing deeper documentation and right-hand section navigation
```

Use the current theme's semantic tokens and existing typeface. Page typography, spacing and responsive composition may improve; do not change library control sizes or palettes. Favor left-aligned reading, short paragraphs and a restrained opening. Avoid decorative gradients, replacement branding, animated introductions and a wall of identical advice cards. Make no global shell or playground redesign in this first pass. Keep the right-hand index vertical on desktop; for Buttons only, use a horizontal scrolling index below 1200px so section links do not bury the introduction. Keep all existing examples, source tabs and section anchors available.

The initial alternative—a large decorative hero with repeated quick-link cards—was rejected because it delays the code and duplicates the persistent section navigation. The page's visual emphasis should come from an understandable live example and a clear reading sequence.

## First pass delivered

Buttons now leads with a page title, package identity and a generated-source starter example. A concise decision list explains actions, navigation and emphasis. The existing full playground and all five variation sets remain, with descriptive context. Deeper Angular integration, styling, API and accessibility guidance retain their anchors; their heading levels now follow the page hierarchy. The shared inline shell accepts optional editorial descriptions and puts HTML before optional supporting TypeScript, preserving exact source contents.

The change is scoped to Buttons, with the small shared shell extensions available for reuse. No library component styles, theme definitions, control sizes, font packages or highlighting palettes were changed. No additional animations were introduced.

## Validation and review artifacts

Production core/library/showcase builds pass, with the existing bundle and theme-builder style warnings. All 35 showcase tests, four builder tests and 72 documentation examples pass. The inline-source regression now checks that HTML remains the default when supporting TypeScript is requested. Route checks accept a page h1 followed by section headings and validate all eight Buttons section links.

[Theme/layout summary](buttons-validation.json) and [raw preset results](buttons-theme-results.json.gz) cover all 35 shipped themes at 1440px and 320px: 70 cases, no missing combinations and no document overflow. Existing contrast flags and incomplete checks remain in the evidence; colors/sizing are frozen, and this is not a new accessibility conformance audit. Native and manual screen-reader/keyboard verification were excluded.

Visual review: [before](buttons-before.jpg), [desktop after](buttons-after.jpg), [mobile after](buttons-mobile.jpg). The starter HTML and TypeScript tabs were inspected in the built page: HTML contains only the authored native button; TypeScript includes its actual DsyButton import and component declaration. All five original inline variation sets and the full interactive playground remain.

Next component in catalog order: Dropdowns. Review its content needs before copying the Buttons composition; a menu needs guidance about action items, navigation and custom content rather than button-emphasis advice.

The development showcase is running at `http://127.0.0.1:4401/`. An older offline service-worker cache was showing the previous Buttons page while that server was stopped. The current page was verified at `/buttons?ngsw-bypass=1`; this bypasses the old cache for the review without clearing offline application data.

## Second pass: example presentation

The user authorized richer page/example design. [The inline-example follow-up](inline-examples/README.md) adds optional preview framing, a responsive preview/source composition and a contextual action example. Other component pages retain their current presentation. Component palettes and sizes remain frozen.

## Accordions

The Accordions page starts with an order-help example that opens one answer at a time, with copyable HTML and TypeScript. The full playground keeps its account questions and expansion control. A release checklist demonstrates `multi`, `openAll()`, and `closeAll()`. The guide also shows how to bind an individual panel's `opened` model and links to Collapse for an independent panel.

Chrome layout checks covered all 35 showcase themes at 320px and 1440px, including the playground frame, with no horizontal overflow in the checked containers. The browser checks exercised both expansion modes, the section links, and copying the authored HTML and TypeScript for both starter examples.

## Avatars, Auras, and Badges

- Avatars starts with an initials fallback beside a member name. Copyable examples show presence with visible text and a group with member names. The playground switches between an image and initials and updates the presence text with its status control.
- Auras starts with a still border around a featured workshop. The finish and effect samples stay still, and the product playground lets readers start and pause motion. Reduced-motion preferences keep the effect still.
- Badges starts with release approval states. Its playground and variant samples show how to choose a treatment. A separate section demonstrates when to use editable or selectable chips.

Chrome checked all 35 showcase presets at 320px and 1440px. The 210 page cases and 280 isolated playground frames fit horizontally and used the selected theme. Browser checks also covered copying starter HTML, switching source tabs, updating avatar presence, controlling aura motion, and adding a chip before switching to selection mode.

## Cards, Carousels, and Chat Bubbles

- Cards opens with a booking summary. The playground shows a save action and media layouts, and the destination cards show how to match actions to individual items.
- Carousels opens with an illustrated, full-width destination example with Previous, Next, and optional looping. A separate strip shows intrinsic-width cards that leave the next item partly visible.
- Chat Bubbles opens with a short pickup conversation. The project playground lets readers change alignment and color, and the team example pairs visible sender names with timestamps and delivery states.

Chrome checked all 35 presets at 320px and 1440px across 210 page layouts and 210 isolated playground frames. The browser checks also covered starter source copying, card selection and saved-state retention, carousel navigation and looping, and chat alignment and color changes.

## Data Display completion

All 20 Data Display pages now open with copyable Angular examples. The final 13 pages add the following starters.

- Collapse, Countdown, Diff, and Hover 3D Cards show pickup instructions, a workshop duration, an illustration comparison, and a decorative trail guide.
- Hover Galleries, Keyboard Shortcuts, Lists, and Stats show trail photos, editing keys, a release queue, and a response-time metric. Lists links directly to its Tree playground.
- Status Indicators, Tables, Text Rotate, Timelines, and Icons show service availability, a native table, reader-controlled motion, delivery history, and a decorative icon next to visible status text.

Chrome checked the category’s 35 presets at 320px and 1440px across 1,400 page layouts and 1,540 isolated playground frames. Checks also covered copyable starter source, the disclosure trigger, the comparison slider, gallery selection, table filtering and sorting, and reduced-motion behavior in the rotating text starter.

## Navigation completion

- Breadcrumbs, Docks, and Links use real showcase destinations. The breadcrumb trail and dock identify the current page, and the link example names its destination in a sentence.
- Megamenus, Menus, and Navbars show grouped destinations, an active route in a navigation list, and a compact app header.
- Pagination, Steps, and Tabs show paged release notes, a status list and a validated workflow, and order-support panels. Steps retains the workspace playground and the redirect from `/steppers`. Tabs retains its named-value example.

Chrome checked all 35 themes at 320px and 1440px across 630 page layouts and 630 isolated playground frames. The open Megamenu panel fit within the viewport and inherited the chosen theme. Checks also covered source copying, the active destination, page changes, workflow validation and mode switching, and tab selection.

## Feedback and Data Input completion

- The seven Feedback pages lead with examples for a payment reminder, inventory refresh, import progress, a radial metric, loading placeholders, a draft notification, and a tooltip on an action.
- The Data Input pages use examples from forms people might build, including request categories, travel dates, delivery instructions, notification preferences, and workspace validation. Each component page pairs its starter with its existing isolated playground and variants.
- Input Masking stays a dedicated guide. The pickup-code example shows what the user types and what Angular Forms stores. The preset and specialized format examples still load as readers reach those sections.

Chrome checked all 35 themes at 320px and 1440px across 1,890 page layouts and 1,820 isolated playground frames. Checks included starter source copying, status feedback, form validation, Select model updates, and the formatted pickup-code value. The Calendar starter showed all seven day columns at 320px, and the open Autocomplete and Datepicker panels fit at both widths.

## Actions, Layout, and Mockups completion

- Actions starts with a native button, a document menu, a creation speed dial, a confirmation dialog, a mute toggle, and a theme switch that updates a reading preview.
- Layout shows an order total, project filters, resource links, a coastal getaway, an unread count, task filters, a masked destination image, and stacked travel documents. Join still includes the opt-in command toolbar.
- Mockups show a browser report, build output, a mobile transit pass, and an editable workspace setting. Decorative frame chrome leaves the projected content available to assistive technology.

Each page puts the starter and its extracted Angular source before the interactive playground and the deeper examples.

Chrome checked all 35 themes at 320px and 1440px across 1,260 page layouts and 1,260 isolated playground frames. Checks covered starter source copying, completing menu and dialog actions, changing a local theme, applying project and task filters, and interacting with controls inside Mockups. A catalog-wide check opened all 74 routes at 320px and found a copyable starter on every route, including the dedicated Input Masking guide.
