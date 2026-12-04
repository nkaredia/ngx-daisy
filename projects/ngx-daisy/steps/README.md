# @ngx-daisy/cdk/steps

Use Steps to **display progress**. A workspace dashboard can show which setup details are saved and which step is in progress. The app supplies that status and handles any navigation or validation separately.

| What you want to build                                           | Use                                                       |
| ---------------------------------------------------------------- | --------------------------------------------------------- |
| Show the status of Name, Contact, and Review                     | `DsySteps` on the list and `DsyStep` on each item         |
| Let people complete Name, Contact, and Review in separate panels | [`DsyStepper` and `DsyStepperStep`](../stepper/README.md) |

Import `DsySteps` and `DsyStep` from `@ngx-daisy/cdk/steps`. A **step** is one list item. The `current` input marks that item as the current milestone, and `color` styles its indicator. Use `DsyStepIcon` to project a custom marker.

```html
<ol dsySteps aria-label="Workspace setup progress">
  <li dsyStep color="primary">Name</li>
  <li dsyStep color="primary" current>Contact</li>
  <li dsyStep>Review</li>
</ol>
<p>Workspace details are saved. Contact details are in progress.</p>
```

The `/steps` showcase displays the workspace setup status. The `/steppers` showcase lets you complete the setup. See the [component guide](../../../docs/remaining-components.md) for more on navigation components.
