import { playground as buttons } from '../buttons-demo/playground';
import { playground as dropdowns } from '../dropdowns-demo/playground';
import { playground as fabs } from '../fabs-demo/playground';
import { playground as modals } from '../modals-demo/playground';
import { playground as swaps } from '../swaps-demo/playground';
import { playground as theme_controllers } from '../theme-controllers-demo/playground';
import { playground as icons } from '../icons-demo/playground';
import { playground as inputs } from '../inputs-demo/playground';
import { playground as inputMasking } from '../input-masking-demo/playground';
import { playground as textareas } from '../textareas-demo/playground';
import { playground as toggles } from '../toggles-demo/playground';
import { playground as checkboxes } from '../checkboxes-demo/playground';
import { playground as radios } from '../radios-demo/playground';
import { playground as ranges } from '../ranges-demo/playground';
import { playground as selects } from '../selects-demo/playground';
import { playground as form_fields } from '../form-fields-demo/playground';
import { playground as fieldsets } from '../fieldsets-demo/playground';
import { playground as cards } from '../cards-demo/playground';
import { playground as badges } from '../badges-demo/playground';
import { playground as dividers } from '../dividers-demo/playground';
import { playground as alerts } from '../alerts-demo/playground';
import { playground as progress } from '../progress-demo/playground';
import { playground as skeletons } from '../skeletons-demo/playground';
import { playground as loaders } from '../loaders-demo/playground';
import { playground as ratings } from '../ratings-demo/playground';
import { playground as otp } from '../otp-demo/playground';
import { playground as filters } from '../filters-demo/playground';
import { playground as labels } from '../labels-demo/playground';
import { playground as validators } from '../validators-demo/playground';
import { playground as autocompletes } from '../autocompletes-demo/playground';
import { playground as calendars } from '../calendars-demo/playground';
import { playground as datepickers } from '../datepickers-demo/playground';
import { playground as fileInputs } from '../file-inputs-demo/playground';
import { playground as searchableSelects } from '../searchable-selects-demo/playground';
import { playground as drawers } from '../drawers-demo/playground';
import { playground as indicators } from '../indicators-demo/playground';
import { playground as joins } from '../joins-demo/playground';
import { playground as stacks } from '../stacks-demo/playground';
import { playground as links } from '../links-demo/playground';
import { playground as accordions } from '../accordions-demo/playground';
import { playground as collapses } from '../collapses-demo/playground';
import { playground as lists } from '../lists-demo/playground';
import { playground as stats } from '../stats-demo/playground';
import { playground as statuses } from '../statuses-demo/playground';
import { playground as avatars } from '../avatars-demo/playground';
import { playground as chat } from '../chat-demo/playground';
import { playground as countdowns } from '../countdowns-demo/playground';
import { playground as keyboard } from '../keyboard-demo/playground';
import { playground as timelines } from '../timelines-demo/playground';
import { playground as radialProgress } from '../radial-progress-demo/playground';
import { playground as breadcrumbs } from '../breadcrumbs-demo/playground';
import { playground as docks } from '../docks-demo/playground';
import { playground as menus } from '../menus-demo/playground';
import { playground as navbars } from '../navbars-demo/playground';
import { playground as pagination } from '../pagination-demo/playground';
import { playground as steps } from '../steps-demo/playground';
import { playground as tabs } from '../tabs-demo/playground';
import { playground as megamenus } from '../megamenus-demo/playground';
import { playground as auras } from '../auras-demo/playground';
import { playground as carousels } from '../carousels-demo/playground';
import { playground as diffs } from '../diffs-demo/playground';
import { playground as hover_3d } from '../hover-3d-demo/playground';
import { playground as hover_galleries } from '../hover-galleries-demo/playground';
import { playground as tables } from '../tables-demo/playground';
import { playground as text_rotate } from '../text-rotate-demo/playground';
import { playground as toasts } from '../toasts-demo/playground';
import { playground as tooltips } from '../tooltips-demo/playground';
import { playground as footers } from '../footers-demo/playground';
import { playground as heroes } from '../heroes-demo/playground';
import { playground as masks } from '../masks-demo/playground';
import { playground as browser_mockups } from '../browser-mockups-demo/playground';
import { playground as code_mockups } from '../code-mockups-demo/playground';
import { playground as phone_mockups } from '../phone-mockups-demo/playground';
import { playground as window_mockups } from '../window-mockups-demo/playground';
import type { NativePageId } from '../shell/catalog';
import type { NativePlaygroundConfig } from './types';
export const nativePlaygrounds = {
  buttons: buttons,
  dropdowns: dropdowns,
  fabs: fabs,
  modals: modals,
  swaps: swaps,
  'theme-controllers': theme_controllers,
  icons: icons,
  inputs: inputs,
  'input-masking': inputMasking,
  textareas: textareas,
  toggles: toggles,
  checkboxes: checkboxes,
  radios: radios,
  ranges: ranges,
  selects: selects,
  'form-fields': form_fields,
  fieldsets: fieldsets,
  cards: cards,
  badges: badges,
  dividers: dividers,
  alerts: alerts,
  progress: progress,
  skeletons: skeletons,
  loaders,
  ratings,
  otp,
  filters,
  labels,
  validators,
  autocompletes,
  calendars,
  datepickers,
  'file-inputs': fileInputs,
  'searchable-selects': searchableSelects,
  drawers,
  indicators,
  joins,
  stacks,
  links,
  accordions,
  collapses,
  lists,
  stats,
  statuses,
  avatars,
  chat,
  countdowns,
  keyboard,
  timelines,
  'radial-progress': radialProgress,
  breadcrumbs,
  docks,
  menus,
  navbars,
  pagination,
  steps,
  tabs,
  megamenus,
  auras,
  carousels,
  diffs,
  'hover-3d': hover_3d,
  'hover-galleries': hover_galleries,
  tables,
  'text-rotate': text_rotate,
  toasts,
  tooltips,
  footers,
  heroes,
  masks,
  'browser-mockups': browser_mockups,
  'code-mockups': code_mockups,
  'phone-mockups': phone_mockups,
  'window-mockups': window_mockups,
} satisfies Record<Exclude<NativePageId, 'themes'>, NativePlaygroundConfig>;
