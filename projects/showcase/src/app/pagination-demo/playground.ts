import { DsyPagination } from '@ngx-daisy/cdk/pagination';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { PaginationExample } from './example/pagination-example';
import { ReleaseNotePages } from './example/release-note-pages';

export const playground: Playground & { readonly inlinePreviews: [PlaygroundInlinePreview] } = {
  components: [{ class: DsyPagination /** Generate props during build */ }],
  previews: [PaginationExample],
  inlinePreviews: [{ title: 'Release notes', component: ReleaseNotePages, showTypescript: true }],
};
