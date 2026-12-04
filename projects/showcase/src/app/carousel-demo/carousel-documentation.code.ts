import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'carousel',
  entryPoint: '@ngx-daisy/cdk/carousel',
  summary: 'Browse a collection of projected slides with native scrolling and explicit navigation.',
  usage: [
    'Use viewport-width slides for content people should read one item at a time, such as featured destinations. Size slides individually for a strip that leaves nearby cards visible.',
    'Turn on loop when moving past the last slide should return to the first. For a sequence with a clear beginning and end, keep the default limits.',
  ],
  angular: [
    'Project each slide with dsyCarouselItem and give the collection and its slides descriptive labels. The carousel updates the active slide when people scroll or use its navigation controls.',
    'Bind activeIndex when surrounding Angular UI needs to read or change the current slide. The two-way binding uses a zero-based index.',
  ],
  styling: [
    'Set slideSize="full" for viewport-width slides, or style slides individually with the default intrinsic sizing. Use snap to align to the start, center or end of the viewport.',
    'Use viewportClass for gaps and sizing and controlsClass or buttonClass for the navigation. Give a vertical carousel a bounded viewport height so its slides can scroll.',
  ],
  accessibility: [
    'Label the collection by its purpose and label each slide by its content. Keep instructions and essential text on the slide so they are available when it is active.',
    'Previous and Next move between slides. With the viewport focused, use the appropriate arrow keys, Home to jump to the first slide, and End to jump to the last. Inactive slides are inert, and controls inside the active slide keep their native behavior.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'carousel-example.ts',
      language: 'typescript',
      content:
        'import { Component } from \'@angular/core\';\nimport { DsyCarousel, DsyCarouselItem } from \'@ngx-daisy/cdk/carousel\';\n\n@Component({\n  selector: \'app-carousel-example\',\n  imports: [DsyCarousel, DsyCarouselItem],\n  template: `\n    <dsy-carousel label="Project highlights" slideSize="full"\n      ><section dsyCarouselItem label="Planning">Planning the next release</section>\n      <section dsyCarouselItem label="Delivery">\n        Delivering the new workspace\n      </section></dsy-carousel\n    >\n  `,\n})\nexport class CarouselUsageExample {}\n',
    },
  ],
} satisfies ComponentDocumentationContent;
