import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  output,
} from '@angular/core';
import { DsyControlIcon } from '@ngx-daisy/native/control-icon';
import { DsyLink } from '@ngx-daisy/native/link';
import type { EventData } from '@nativescript/core';
import { ChevronRight } from 'lucide';

/** A horizontally scrollable trail of app-owned destinations. */
@Component({
  selector: 'ScrollView[dsyBreadcrumbs]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout orientation="horizontal" class="dsy-native-breadcrumbs" [class]="listClass()">
      <ng-content />
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { orientation: 'horizontal', scrollBarIndicatorVisible: 'false' },
})
export class DsyBreadcrumbs {
  readonly label = input('Breadcrumb');
  readonly listClass = input('');
  readonly items = contentChildren(DsyBreadcrumbItem, { descendants: false });
}

/** A navigation link or the static label for the current location. */
@Component({
  selector: 'GridLayout[dsyBreadcrumbItem]',
  standalone: true,
  imports: [DsyControlIcon, DsyLink],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout columns="auto,auto" class="dsy-native-breadcrumb-item">
      @if (hasPrevious()) {
        <Image
          row="0"
          col="0"
          class="dsy-native-breadcrumb-separator"
          [dsyControlIcon]="separator"
          [iconSize]="14"
          verticalAlignment="middle"
        ></Image>
      }
      @if (current()) {
        <Label
          col="1"
          [text]="text()"
          [accessibilityLabel]="name() + ', ' + currentLabel()"
          class="dsy-native-breadcrumb-current"
          verticalAlignment="middle"
          accessibilityRole="staticText"
        ></Label>
      } @else {
        <Button
          col="1"
          dsyLink
          [text]="text()"
          [href]="href()"
          [disabled]="disabled()"
          [accessibilityLabel]="name()"
          [attr.accessibilityHint]="context()"
          (pressed)="pressed.emit($event)"
          (openFailed)="openFailed.emit($event)"
        ></Button>
      }
    </GridLayout>
  `,
  styleUrl: './breadcrumbs.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyBreadcrumbItem {
  readonly text = input('');
  readonly label = input('');
  readonly current = input(false, { transform: booleanAttribute });
  readonly currentLabel = input('Current page');
  readonly href = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly pressed = output<EventData>();
  readonly openFailed = output<string>();

  private readonly owner = inject(DsyBreadcrumbs, { optional: true, skipSelf: true });
  protected readonly separator = ChevronRight;
  protected readonly context = computed(() => this.owner?.label() ?? '');
  protected readonly name = computed(() => this.label() || this.text());
  protected readonly hasPrevious = computed(() => (this.owner?.items().indexOf(this) ?? -1) > 0);
}
