# Native Footer, Hero and Mask

## Footer

Import `DsyFooter` and `DsyFooterTitle` from `@ngx-daisy/native/footer`. Attach `dsyFooter` to FlexboxLayout and group native links, descriptions and actions in projected layouts. `orientation="horizontal"` wraps groups on narrow screens. `center` centers the layout. Put `dsyFooterTitle` on group heading Labels.

## Hero

Import `DsyHero`, `DsyHeroContent`, `DsyHeroBackdrop` and `DsyHeroOverlay` from `@ngx-daisy/native/hero`. Use a GridLayout with `dsyHero` and an authored foreground layout with `dsyHeroContent`. Project an optional backdrop and overlay into the same grid cell. Decorative layers stay out of accessibility navigation and never intercept foreground actions. Keep meaningful descriptions in the foreground.

## Mask

Import `DsyMask` from `@ngx-daisy/native/mask`. Apply it to a native Image or a decorative view. Choose from fifteen named shapes using `shape`, show one physical side with `half="first"` or `half="second"`. The named paths use native polygon clipping and scale to the view. Clipping changes presentation and keeps the view's layout bounds and accessibility role.
