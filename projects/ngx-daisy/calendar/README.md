# Calendars

See the [Data Input integration and API guide](../../../docs/data-inputs.md) for Angular forms, composition, accessibility and customization.

Use [Datepicker](../datepicker/README.md) for a text input paired with a calendar popup. `dateSelected` emits on each explicit day selection, including selecting the current value.

## Navigate by month or year

The caption opens a grid of years. Select a year to see its months and a month to see its days. Set `startView` to `year` for the month grid or `multi-year` for the year grid. The default, `month`, shows the day grid. The `yearSelected` and `monthSelected` outputs emit the first ISO day of the chosen year or month. Only selecting a day commits a form value.

## Select a date range

Use `selection="range"` and bind `[(range)]` to a `DsyDateRange | null`. A complete range contains `start` and `end` in `YYYY-MM-DD` format. Pick a start and then an end. Picking an earlier day starts the range again. `min`, `max`, and `dateFilter` constrain both endpoints. `rangeSelected` emits when both endpoints are selected. For a range-valued Angular form field, use `DsyDateRangePicker`.

## daisyUI alignment

The Angular calendar now renders daisyUI's `react-day-picker` visual hooks without a React or DayPicker runtime. Include `calendar` in daisyUI CSS. Angular still owns date-only arithmetic, Signal Forms, disabled/readonly state and keyboard navigation. Provider part names (`rdp-*`) skip the daisyUI prefix but receive Tailwind's namespace; the root follows both configured prefixes. Native selected/today/disabled/outside-day styles and 2.25rem day geometry are used. Narrow containers scroll within the calendar rather than clipping days.
