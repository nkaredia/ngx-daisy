# Getting Started

Install ngx-daisy in a standalone Angular app. This setup was verified with Node 22.23, Angular 22.2, Yarn 4.18.1, Tailwind CSS 4.3 and daisyUI 5.7.

## Create an Angular app

From outside an existing Angular workspace, run Angular CLI 22.2 with SCSS and skip the initial dependency install. If Angular CLI is unavailable, run the same command with `yarn dlx -p @angular/cli@22.2.3 ng` in place of `ng`.

```sh
ng new delivery-app --standalone --zoneless --style=scss --package-manager=yarn --skip-install --routing=false --ssr=false --defaults
cd delivery-app
```

Set `"packageManager": "yarn@4.18.1"` in the generated `package.json`. Create `.yarnrc.yml` in the app root so Yarn installs dependencies into `node_modules`.

```yaml
nodeLinker: node-modules
```

## Install both packages

The packages are private. Use the supplied `ngx-daisy-core.tgz` and `ngx-daisy-cdk.tgz` files, or build them from a checkout of the ngx-daisy repository. The following commands produce the tarballs under `.angular/consumer-artifacts` in that checkout. Skip this block if you already have both tarballs.

```sh
yarn install --immutable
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
)
```

In the Angular app, put both tarballs in a `vendor/` directory. Install them as local dependencies along with their styling and Angular peers. Keep the Angular dependencies, RxJS and tslib that Angular CLI added to the app.

```sh
yarn add \
  @ngx-daisy/core@file:./vendor/ngx-daisy-core.tgz \
  @ngx-daisy/cdk@file:./vendor/ngx-daisy-cdk.tgz \
  @angular/cdk@22.2.3 @angular/aria@22.2.3 @lucide/angular@1.61.0 \
  tailwindcss@4.3.3 daisyui@5.7.50
yarn add -D @tailwindcss/postcss@4.3.3 postcss@8.5.31
```

## Configure Tailwind and daisyUI

Create `.postcssrc.json` in the app root, next to `angular.json`.

```json
{
  "plugins": {
    "@tailwindcss/postcss": {}
  }
}
```

Add the following to `src/styles.scss`. The `@source` path is relative to the stylesheet and lets Tailwind discover class names used by installed components. Enable the themes your app needs. This example enables `light` and `cupcake`.

```scss
@use 'tailwindcss';

@source '../node_modules/@ngx-daisy/cdk';
@plugin 'daisyui' {
  themes:
    light --default,
    cupcake;
  logs: false;
}
```

This setup uses default class names and needs no Angular styling provider. If your app prefixes daisyUI or Tailwind classes, see the [configuration guide](daisyui-customization.md#prefixed-classes).

## Render your first component

Replace `src/app/app.ts` with this standalone root component. Import each component from its own secondary entry point.

```ts
import { ChangeDetectionStrategy, Component, ViewEncapsulation, signal } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';

@Component({
  selector: 'app-root',
  imports: [DsyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <main data-theme="cupcake" class="grid justify-items-start gap-4 bg-base-100 p-6">
      <h1 class="text-xl font-semibold">Delivery app</h1>
      <button dsyButton type="button" color="primary" (click)="saved.set(true)">Save draft</button>
      <p role="status">{{ saved() ? 'Draft saved.' : '' }}</p>
    </main>
  `,
})
export class App {
  protected readonly saved = signal(false);
}
```

Run `yarn start`, then open the URL printed by Angular CLI. You should see a primary button in the cupcake theme. Select **Save draft** to see the status update. Use `yarn build` to create a production build.

## Add forms and dialogs

Use native inputs or form-aware components inside Form Field. The Datepicker accepts typed ISO dates and selections from the calendar. Use the modal entry point to open a component with typed data and read its result.

- [Data Input integration](data-inputs.md)
- [Datepicker](../projects/ngx-daisy/datepicker/README.md)
- [Opening a component dialog](../projects/ngx-daisy/modal/README.md#open-a-component-from-code)
- [Theme configuration](daisyui-customization.md)
