# Native Calendar and Datepicker

## Calendar

Import `DsyCalendar` from `@ngx-daisy/native/calendar` and attach it to a NativeScript `GridLayout`. Calendar displays a month at a time and selects one date. Its Signal Forms value is a date-only `YYYY-MM-DD` string or `null`. The same model can be bound directly with `[(value)]`.

```typescript
readonly visit = signal<{ date: string | null }>({ date: null });
readonly fields = form(this.visit);
```

```html
<GridLayout
  dsyCalendar
  [formField]="fields.date"
  label="Studio visit"
  startAt="2026-12-01"
  minDate="2026-12-01"
  maxDate="2027-01-31"
  locale="en-US"
  [firstDayOfWeek]="1"
></GridLayout>
```

`startAt` is the initial month when there is no valid selection. The fallback is the current local date. `minDate` and `maxDate` are inclusive. These date-specific inputs work alongside `[formField]`, where Angular reserves `min` and `max` for schema metadata. `dateFilter` receives one ISO date and returns whether it can be selected. Use the Angular schema for form validation, particularly when other controls can set the same value. Changing availability can disable the visible selection while preserving the app’s value.

Use `valueChange` for model updates and `dateSelected` for deliberate selections, including reselecting the current date. The latter lets a popup close when the user confirms an already selected date. Accepted selections mark the Signal Forms field touched. Browsing months leaves the value and touched state alone. Native Calendar also exports `parseDateOnly` for controls that accept typed dates and `formatDateOnly` for a localized date label.

`locale` defaults to Angular’s locale and falls back to it if the supplied tag is invalid. It determines month and day labels and number formatting in the Gregorian calendar. iOS uses Foundation when the JavaScript engine lacks `Intl`. `firstDayOfWeek` ranges from Sunday (`0`, the default) to Saturday (`6`). Use `previousMonthLabel` and `nextMonthLabel` for localized navigation announcements. Native buttons expose full dates and their selected and disabled states. The visual weekday headings are redundant because each date button already includes its weekday in its accessible name.

Use `panelClass`, `navigationClass` and `weekdayClass` to style those slots. `dateClass` receives an ISO date and returns classes for its button. Project extra content such as a booking hint with `dsyCalendarFooter`. The month view uses native button gestures, theme tokens and decorative Lucide chevrons. For range selection, multi-year browsing or a web keyboard grid, see the [web Calendar](data-inputs.md#calendar).

## Datepicker

Import `DsyDatepicker` from `@ngx-daisy/native/datepicker` and attach it to a `GridLayout`. Type a date in `YYYY-MM-DD` format or use the calendar button to choose a day. Datepicker shares Calendar's bounds, availability and locale. Typing applies the same date availability checks as a calendar selection. The model holds a date-only string or `null` when the editor is empty.

```html
<StackLayout dsyFormField label="Delivery date" hint="Choose the day your order should arrive.">
  <GridLayout
    dsyDatepicker
    [formField]="fields.date"
    minDate="2026-12-01"
    maxDate="2027-01-31"
  ></GridLayout>
</StackLayout>
```

Incomplete, invalid and unavailable dates stay visible while editing. The last valid value stays committed until the text becomes valid or is cleared. Signal Forms exposes the parse errors for schema-backed fields. Datepicker presents the error on touch and accepts custom text through `parseMessage` for invalid date formats. `dateSelected` emits a deliberate calendar selection, and `valueChange` covers both calendar and valid typed updates.

The native calendar is anchored to the trailing Lucide button. Use `inputClass`, `triggerClass` and `panelClass` for the editor, button and popover. Use `triggerLabel` to localize the calendar button. Datepicker supports one date.
