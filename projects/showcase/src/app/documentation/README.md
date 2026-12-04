# Shared documentation layout

Import `DocumentationPage` into a showcase page and wrap the content in `demo-documentation-page`. Supply a readonly array of `DocumentationSection` objects (`id`, `label`). Each ID must identify an element inside the projected page content, including sections rendered by child documentation components.

```html
<demo-documentation-page [sections]="sections" navigationLabel="Card documentation sections">
  <section aria-labelledby="cards">
    <h2 id="cards">Cards</h2>
    <section id="card-usage">Usage content and examples</section>
    <section id="card-api">API reference</section>
  </section>
</demo-documentation-page>
```

The layout owns the right-hand sticky sidebar, available page width, responsive stacking and section scroll offset. It omits the sidebar when the section list is empty. `DocumentationNavigation` owns accessible native links, current-route fragments, smooth scrolling, reduced-motion handling and focus transfer. Modified clicks retain native link behavior. Targets are resolved within the supplied content root and existing tab indices are preserved.

Pages own their section metadata, content, examples and component-specific styles. Button provides the initial detailed article; every component page now uses this layout. Keep layout or navigation changes in this shared folder so new documentation pages inherit them.

## Component-specific content and API references

All component routes use the shared layout. Button keeps its detailed authored article. The other pages use `ComponentDocumentation`, passing their typed `ComponentDocumentationContent` and existing `Playground` configuration. `componentDocumentationSections(id)` supplies matching Overview, UI examples, Angular usage, Styling, API and Accessibility links. The [Getting Started guide](../../../../../docs/getting-started.md) covers setting up a separate application.

Each page owns a `*-documentation.code.ts` module with its usage guidance, Angular integration notes, styling guidance, accessibility notes, event/method descriptions and standalone example. The `.code.ts` loader adds light/dark highlighting in builder memory. Keep these modules plain configuration, not Angular-decorated classes. The existing playground examples and controls remain in the projected page content.

API references use build-time metadata from each page's public package entry points. They include declarations beyond the playground, with selectors, input and model bindings, output aliases and payload types, callable methods, and supporting exports. Runtime defaults are described without evaluating source expressions. Add documentation comments to library declarations and keep page-specific composition and behavioral guidance in `apiNotes`. Set `apiEntryPoints` on a playground configuration when the page documents multiple packages or subpaths.

Run `yarn test:docs` after editing snippets. It extracts all literal TypeScript documentation examples and compiles them with Angular's strict template checker against the built library. Temporary validation files stay in ignored `.angular` folders and are removed after checking. This check also runs in `yarn test`; build the library first.
