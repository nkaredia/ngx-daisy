# @ngx-daisy/cdk library

Reusable Angular components built on daisyUI and Tailwind, with Angular CDK for interaction foundations.

Follow [Getting Started](../../docs/getting-started.md) to install the private packages from local archives, configure Tailwind and daisyUI, and render a component in a standalone Angular app. The [component catalog](../../docs/catalog.md) lists the available entry points and showcase routes.

Import the button through `@ngx-daisy/cdk/button`, the icon wrapper through `@ngx-daisy/cdk/icon`, the loader through `@ngx-daisy/cdk/loader` and drawer components through `@ngx-daisy/cdk/drawer`. Every component family has a secondary entry point containing its own `ng-package.json` and `public-api.ts`.

`DsyIcon` wraps projected content from the app's chosen icon provider or inline SVG. Apps install their own icon packages and manage imports, registration and tree shaking. The wrapper supplies size, semantic daisyUI color and accessible labeling. See [the icon guide](icon/README.md) for examples.

`DsyLoader` supplies seven loading visuals, semantic daisyUI colors, animation controls and inline, overlay or page placement. Rings and bars also support percentage progress. Apps manage loading state and interaction behavior. See [the loader guide](loader/README.md) for usage and accessibility.

`DsyDrawerContainer`, `DsyDrawerContent` and `DsyDrawer` compose a persistent side panel or a modal viewport drawer with focus and background interaction management. Apps project navigation and close controls. See [the drawer guide](drawer/README.md) for usage and accessibility.

Configure daisyUI's themes, root, include/exclude and logging in the consuming stylesheet. Match nondefault class prefixes with `provideDaisyUI` from `@ngx-daisy/cdk/config`. See [configuration and customization](../../docs/daisyui-customization.md) for prefix safelists, theme tokens, utility overrides and the compatibility test matrix.

In the source workspace, run `yarn build:lib` to prepare the packages with their documentation, or `yarn build` before `yarn test` to include the showcase. Use `yarn start` to open the showcase.
