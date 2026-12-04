# Datepicker

Import `DsyDatepicker` from `@ngx-daisy/cdk/datepicker`. Bind it to an Angular form field or to `[(value)]`. Users can enter `YYYY-MM-DD` in the text field or choose a day from the popup `DsyCalendar`. Both paths use the same date-only `string | null` model.

```html
<dsy-form-field label="Delivery date">
  <dsy-datepicker [formField]="fields.deliveryDate" />
</dsy-form-field>
```

Complete, available dates update the model as soon as they can be parsed. Clearing the input writes `null`. Invalid drafts stay visible for editing while Angular Forms receives the parse error. A subsequent valid edit, calendar selection, or form reset clears the draft error. Use `required` and schema validators for application rules and values written programmatically. With Signal Forms, `debounce(path.deliveryDate, 'blur')` can defer updating the form model until the user finishes editing.

`minDate` and `maxDate` limit selection to inclusive ISO dates. `dateFilter` can exclude days, such as weekends. These restrictions apply to typing and picking. `startAt` sets the initial month when the field has no value. `locale` and `firstDayOfWeek` configure the calendar, and the text format stays `YYYY-MM-DD` across locales.

Use `startView="year"` to open on the month grid or `startView="multi-year"` to open on the year grid. The default, `month`, opens on the day grid. The caption opens the year grid from either the day or month grid. `yearSelected` and `monthSelected` report the first ISO day of each chosen period. Selecting a year or month changes the calendar view and leaves the form value as it was.

The calendar button and `Alt+ArrowDown` open an anchored dialog. Focus moves to the selected day or the first available day it can focus. Selecting a day, pressing Escape, clicking the backdrop, or using **Close calendar** returns focus to the opener. The component also exposes `open()`, `close()`, `focus()`, and the `opened` state. [WAI datepicker interaction pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/)

Use `inputClass`, `triggerClass`, and `panelClass` to style the text field, button, and calendar popup. The overlay inherits its trigger's daisyUI theme. See the live example at `/datepickers`.

## Date ranges

Import `DsyDateRangePicker` and `DsyDateRange` from the same entry point. The range picker uses the same popup and form integration with two date inputs. Bind a `DsyDateRange | null` containing `start` and `end` ISO dates.

```html
<dsy-form-field label="Travel dates">
  <dsy-date-range-picker [formField]="fields.trip" startView="year" />
</dsy-form-field>
```

Typing both valid dates or choosing both endpoints in the calendar commits the complete range. Partial, inverted, or unavailable inputs leave the last accepted model value in place and report interpretation errors to the form. When picking days, an earlier second choice sets a new start. Clearing both inputs writes `null`. Dismissing the popup cancels an unfinished selection.
