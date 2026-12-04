import type { ExampleCodeFile } from '../playground/example-code';

export const gettingStartedCode = {
  create: [
    {
      path: 'Terminal',
      language: 'shellscript',
      content: `ng new delivery-app --standalone --zoneless --style=scss --package-manager=yarn --skip-install --routing=false --ssr=false --defaults
cd delivery-app`,
    },
    {
      path: '.yarnrc.yml',
      language: 'yaml',
      content: `nodeLinker: node-modules`,
    },
  ],
  pack: [
    {
      path: 'Repository terminal',
      language: 'shellscript',
      content: `yarn install --immutable
yarn build:lib

workspace_dir="$(pwd)"
staging_dir="$(mktemp -d)"
mkdir -p "$workspace_dir/.angular/consumer-artifacts"
cp -R dist/ngx-daisy-core "$staging_dir/core"
cp -R dist/ngx-daisy "$staging_dir/cdk"
touch "$staging_dir/core/yarn.lock" "$staging_dir/cdk/yarn.lock"

(
  cd "$staging_dir/core"
  node "$workspace_dir/.yarn/releases/yarn-4.18.1.cjs" pack --out "$workspace_dir/.angular/consumer-artifacts/ngx-daisy-core.tgz"
)
(
  cd "$staging_dir/cdk"
  node "$workspace_dir/.yarn/releases/yarn-4.18.1.cjs" pack --out "$workspace_dir/.angular/consumer-artifacts/ngx-daisy-cdk.tgz"
)`,
    },
  ],
  install: [
    {
      path: 'App terminal',
      language: 'shellscript',
      content: `yarn add \\
  @ngx-daisy/core@file:./vendor/ngx-daisy-core.tgz \\
  @ngx-daisy/cdk@file:./vendor/ngx-daisy-cdk.tgz \\
  @angular/cdk@22.2.3 @angular/aria@22.2.3 @lucide/angular@1.61.0 \\
  tailwindcss@4.3.3 daisyui@5.7.50
yarn add -D @tailwindcss/postcss@4.3.3 postcss@8.5.31`,
    },
  ],
  styles: [
    {
      path: '.postcssrc.json',
      language: 'json',
      content: `{
  "plugins": {
    "@tailwindcss/postcss": {}
  }
}`,
    },
    {
      path: 'src/styles.scss',
      language: 'scss',
      content: `@use 'tailwindcss';

@source '../node_modules/@ngx-daisy/cdk';
@plugin 'daisyui' {
  themes:
    light --default,
    cupcake;
  logs: false;
}`,
    },
  ],
  button: [
    {
      path: 'app.ts',
      language: 'typescript',
      content: `import { ChangeDetectionStrategy, Component, ViewEncapsulation, signal } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';

@Component({
  selector: 'app-root',
  imports: [DsyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: \`
    <main data-theme="cupcake" class="grid justify-items-start gap-4 bg-base-100 p-6">
      <h1 class="text-xl font-semibold">Delivery app</h1>
      <button dsyButton type="button" color="primary" (click)="saved.set(true)">Save draft</button>
      <p role="status">{{ saved() ? 'Draft saved.' : '' }}</p>
    </main>
  \`,
})
export class App {
  protected readonly saved = signal(false);
}`,
    },
  ],
  delivery: [
    {
      path: 'delivery-app.ts',
      language: 'typescript',
      content: `import {
  ChangeDetectionStrategy,
  Component,
  ViewContainerRef,
  ViewEncapsulation,
  inject,
  signal,
} from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyDatepicker } from '@ngx-daisy/cdk/datepicker';
import { DsyFormField } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyDialog, injectDsyDialogRef } from '@ngx-daisy/cdk/modal';
interface Delivery {
  note: string;
  date: string;
}

@Component({
  selector: 'app-confirm-delivery',
  imports: [DsyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: \`
    <div class="grid gap-4">
      <h2 class="text-lg font-semibold">Confirm delivery</h2>
      <p>
        {{ dialog.data.note }} on
        <time [attr.datetime]="dialog.data.date">{{ dialog.data.date }}</time>
      </p>
      <div class="flex flex-wrap gap-2">
        <button dsyButton type="button" (click)="dialog.close()">Cancel</button>
        <button dsyButton type="button" color="primary" (click)="dialog.close(dialog.data)">
          Save delivery
        </button>
      </div>
    </div>
  \`,
})
class ConfirmDelivery {
  readonly dialog = injectDsyDialogRef<Delivery, Delivery>();
}

@Component({
  selector: 'app-root',
  imports: [DsyButton, DsyDatepicker, DsyFormField, DsyInput, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: \`
    <main class="min-h-screen bg-base-100 p-6 text-base-content" data-theme="cupcake">
      <section class="mx-auto grid max-w-md gap-4">
        <h1 class="text-2xl font-semibold">Schedule a delivery</h1>
        <form class="grid justify-items-start gap-4" (submit)="review($event)">
          <dsy-form-field label="Delivery note">
            <input dsyInput type="text" [formField]="fields.note" />
          </dsy-form-field>
          <dsy-form-field label="Delivery date">
            <dsy-datepicker [formField]="fields.date" locale="en-US" startAt="2026-12-01" />
          </dsy-form-field>
          <p id="current-date">Chosen date: {{ details().date ?? 'None' }}</p>
          <button dsyButton type="submit" color="primary" [disabled]="fields().invalid()">
            Review delivery
          </button>
        </form>
        <p id="receipt" role="status">
          @if (receipt(); as saved) {
            Scheduled {{ saved.note }} for {{ saved.date }}.
          }
        </p>
      </section>
    </main>
  \`,
})
export class App {
  private readonly dialogs = inject(DsyDialog);
  private readonly viewContainerRef = inject(ViewContainerRef);
  protected readonly details = signal<{ note: string; date: string | null }>({
    note: '',
    date: null,
  });
  protected readonly fields = form(this.details, (path) => {
    required(path.note, { message: 'Enter a delivery note' });
    required(path.date, { message: 'Choose a delivery date' });
  });
  protected readonly receipt = signal<Delivery | undefined>(undefined);

  protected review(event: SubmitEvent): void {
    event.preventDefault();
    const { note, date } = this.details();
    if (this.fields().invalid() || !date) return;
    this.dialogs
      .open(ConfirmDelivery, {
        data: { note, date },
        ariaLabel: 'Confirm delivery',
        origin: event.submitter ?? undefined,
        viewContainerRef: this.viewContainerRef,
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) this.receipt.set(result);
      });
  }
}`,
    },
  ],
} satisfies Record<string, readonly ExampleCodeFile[]>;
