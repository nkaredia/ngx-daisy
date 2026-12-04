import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'card',
  entryPoint: '@ngx-daisy/cdk/card',
  summary: 'Group one item’s heading, details, media, and actions.',
  usage: [
    'Give each card a heading that identifies its item. Put its most useful detail first, then add a short description, image, or action as the task requires.',
    'In a grid of cards, keep comparable details in the same order so people can scan across items.',
  ],
  angular: [
    'Apply dsyCard to a suitable element, such as an article for a self-contained listing. Put an optional figure directly inside the card, and compose the heading and actions inside its body.',
    'Use a native button for an action like saving a trip, and use a link for navigation to its details. Your app owns state, destinations, and feedback.',
  ],
  styling: [
    'Use size and border to match nearby surfaces. Set side to place the image beside the body, or set imageFull to place the body over the image.',
    'Let the surrounding grid or container set each card’s width. Size a projected figure so text and actions still fit in narrow columns.',
  ],
  accessibility: [
    'Choose a native heading level that fits the surrounding page. Give a meaningful image descriptive alt text, and use an empty alt for decoration.',
    'Give each action a name that identifies what it affects. For imageFull, check text contrast against the actual image across responsive crops.',
  ],
  apiNotes: [
    { name: 'DsyCardBody', description: 'Groups the card heading, details, and optional actions.' },
    { name: 'DsyCardTitle', description: 'Styles an existing heading without choosing its level.' },
    { name: 'DsyCardActions', description: 'Lays out projected links and buttons in the body.' },
  ],
  files: [
    {
      path: 'trip-card.ts',
      language: 'typescript',
      content: `import { Component } from '@angular/core';
import { DsyCard, DsyCardActions, DsyCardBody, DsyCardTitle } from '@ngx-daisy/cdk/card';

@Component({
  selector: 'app-trip-card',
  imports: [DsyCard, DsyCardActions, DsyCardBody, DsyCardTitle],
  template: \`
    <article dsyCard border="solid">
      <dsy-card-body>
        <h3 dsyCardTitle>Alpine escape</h3>
        <p>Three nights in Innsbruck.</p>
        <dsy-card-actions>
          <a href="/trips/alpine-escape">View Alpine escape</a>
        </dsy-card-actions>
      </dsy-card-body>
    </article>
  \`,
})
export class TripCard {}\n`,
    },
  ],
} satisfies ComponentDocumentationContent;
