import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'hover-gallery',
  entryPoint: '@ngx-daisy/cdk/hover-gallery',
  summary: 'Browse alternate images by moving across the stage or choosing a numbered button.',
  usage: [
    'Group related images, such as product angles or scenes from one location. Keep the number of views small so the numbered buttons remain easy to scan.',
  ],
  angular: [
    'Pass images as src and alt pairs. Bind activeIndex when captions or other details need to follow the current image. Leaving the image stage with the pointer restores the first view.',
  ],
  styling: [
    'Use images with a matching aspect ratio to keep the stage the same size across views. Constrain the gallery width to match its containing card or page.',
  ],
  accessibility: [
    'Give the collection a label and describe what distinguishes each view in its alt text. Keep the numbered buttons available for touch. The focused stage supports arrow keys, Home, and End.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'hover-gallery-example.ts',
      language: 'typescript',
      content:
        "import { Component } from '@angular/core';\nimport { DsyHoverGallery } from '@ngx-daisy/cdk/hover-gallery';\n\n@Component({\n  selector: 'app-hover-gallery-example',\n  imports: [DsyHoverGallery],\n  template: `\n    <dsy-hover-gallery\n      label=\"Product views\"\n      controls\n      [images]=\"[\n        { src: '/assets/front.jpg', alt: 'Front view' },\n        { src: '/assets/back.jpg', alt: 'Back view' },\n      ]\"\n    />\n  `,\n})\nexport class HoverGalleryUsageExample {}\n",
    },
  ],
} satisfies ComponentDocumentationContent;
