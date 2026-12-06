import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  contentChildren,
  inject,
  input,
} from '@angular/core';

export type DsyJoinOrientation = 'horizontal' | 'vertical';

@Component({
  selector: 'StackLayout[dsyJoin]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: '<ng-content />',
  styleUrl: './join.scss',
  host: { class: 'dsy-native-join', '[orientation]': 'orientation()' },
})
export class DsyJoin {
  readonly orientation = input<DsyJoinOrientation>('horizontal');
  readonly items = contentChildren(DsyJoinItem, { descendants: false });
}

/** Connect the edges of adjacent native views while retaining their own behaviour. */
@Directive({
  selector: '[dsyJoinItem]',
  standalone: true,
  host: { '[class]': 'classes()' },
})
export class DsyJoinItem {
  private readonly join = inject(DsyJoin, { optional: true, skipSelf: true });
  protected readonly classes = computed(() => {
    const join = this.join;
    if (!join) return 'dsy-native-join-item';
    const items = join.items();
    const index = items.indexOf(this);
    const orientation = join.orientation();
    return [
      'dsy-native-join-item',
      index > 0 ? `dsy-native-join-${orientation}-leading-edge` : '',
      index >= 0 && index < items.length - 1 ? `dsy-native-join-${orientation}-trailing-edge` : '',
    ]
      .filter(Boolean)
      .join(' ');
  });
}
