import { NativeSectionNavigation, nativeDocumentationSections } from './section-navigation';
import { nativePages } from '../shell/catalog';
import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NO_ERRORS_SCHEMA,
  Type,
  ViewEncapsulation,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';
import type { View, ScrollView } from '@nativescript/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { NativeExampleCode } from './example-code';
import { NativePlayground } from './playground.component';
import type { NativePlaygroundConfig } from './types';
@Component({
  selector: 'app-native-component-page',
  standalone: true,
  imports: [
    NativePlayground,
    NativeExampleCode,
    NativeSectionNavigation,
    DsyButton,
    NgComponentOutlet,
  ],
  schemas: [NO_ERRORS_SCHEMA],
  template: `<GridLayout [columns]="wide() ? '*, 160' : '*'">
    <StackLayout>
      <Label
        [text]="title()"
        class="text-[28px] font-bold mb-2"
        textWrap="true"
        accessibilityRole="header"
      ></Label>
      <Label [text]="description()" class="text-[16px] opacity-65 mb-4" textWrap="true"></Label>
      <Label
        [text]="'@ngx-daisy/native/' + entrypoint()"
        class="text-[12px] font-semibold bg-base-200 rounded-selector p-2 mb-6"
        horizontalAlignment="left"
      ></Label>
      @if (!wide() && !externalNavigation()) {
        <ScrollView orientation="horizontal" class="mb-4"
          ><StackLayout orientation="horizontal">
            @for (section of sections; track section.id) {
              <Button
                dsyButton
                [text]="section.label"
                variant="ghost"
                size="sm"
                (pressed)="scrollTo(section.id)"
              ></Button>
            }</StackLayout
        ></ScrollView>
      }
      <Label
        #trySection
        text="Try it out"
        class="text-[22px] font-bold mb-2"
        accessibilityRole="header"
      ></Label>
      <Label
        text="Change the inputs to explore appearance and state. Open the code panel for the complete Angular example."
        class="opacity-65 mb-4"
        textWrap="true"
      ></Label>
      <app-native-playground [config]="config()" [width]="bodyWidth()" [dark]="dark()" />
      <Label
        #examplesSection
        text="UI examples"
        class="text-[22px] font-bold mb-2"
        accessibilityRole="header"
      ></Label>
      <Label
        text="Explore real application scenarios and common variations."
        class="opacity-65 mb-5"
        textWrap="true"
      ></Label>
      @if (configuredExamples()) {
        @for (preview of config().inlinePreviews ?? []; track preview.component) {
          <StackLayout class="native-inline-preview mb-5">
            <Label [text]="preview.title" class="font-semibold p-4" textWrap="true"></Label>
            <StackLayout class="p-4">
              <ng-container [ngComponentOutlet]="preview.component" />
            </StackLayout>
            <app-native-example-code [files]="inlineFiles(preview.component)" [dark]="dark()" />
          </StackLayout>
        }
      } @else {
        <StackLayout class="native-inline-preview mb-5">
          <Label text="Common variations" class="font-semibold p-4"></Label>
          <StackLayout class="p-4"><ng-content /></StackLayout>
          <app-native-example-code
            [files]="inlineFiles(config().inlinePreviews?.[0]?.component)"
            [dark]="dark()"
          />
        </StackLayout>
      }
      <Label
        #usageSection
        text="Angular usage"
        class="text-[22px] font-bold mt-8 mb-3"
        accessibilityRole="header"
      ></Label>
      <Label
        [text]="
          'Import the standalone components from @ngx-daisy/native/' +
          entrypoint() +
          ' into your Angular component. The example source above includes the actual imports and NativeScript markup.'
        "
        textWrap="true"
        class="opacity-75 mb-3"
      ></Label>
      <Label [text]="angularUsage()" textWrap="true" class="opacity-75 mb-3"></Label>
      <Label
        text="Dropdown and Select use a platform popover anchored to the trigger. Use a RootLayout to host layered overlays. Components inherit dsyTheme and expose styling hooks for native properties and utility classes."
        textWrap="true"
        class="opacity-75"
      ></Label>
      <Label
        #apiSection
        text="API reference"
        class="text-[22px] font-bold mt-8 mb-3"
        accessibilityRole="header"
      ></Label>
      @for (component of config().components; track $index) {
        <Label [text]="component.name ?? 'Component'" class="font-bold mb-3"></Label>
        @for (prop of component.props ?? []; track prop.property) {
          <StackLayout class="native-api-row py-3">
            <Label
              [text]="prop.name + (prop.required ? ' · required' : '')"
              class="font-semibold"
              textWrap="true"
            ></Label>
            <Label [text]="prop.type" class="text-[12px] opacity-65 mt-1" textWrap="true"></Label>
            @if (prop.description) {
              <Label [text]="prop.description" class="text-[13px] mt-1" textWrap="true"></Label>
            }
          </StackLayout>
        }
      }
      <Label
        #accessibilitySection
        text="Accessibility"
        class="text-[22px] font-bold mt-8 mb-3"
        accessibilityRole="header"
      ></Label>
      <Label
        text="Give interactive controls meaningful labels and explicit dismissal actions for overlays. Keep decorative icons and placeholders outside screen-reader traversal. Test your app with VoiceOver, TalkBack, large text and system reduced motion."
        textWrap="true"
        class="opacity-75 mb-6"
      ></Label>
    </StackLayout>
    @if (wide()) {
      <StackLayout col="1" class="ml-5"
        ><app-native-section-navigation (selected)="scrollTo($event)"
      /></StackLayout>
    }
  </GridLayout>`,
  styles: [
    `
      .native-inline-preview {
        border-width: 1;
        border-color: var(--color-base-300);
        border-radius: var(--radius-box);
      }
      .native-api-row {
        border-bottom-width: 1;
        border-bottom-color: var(--color-base-300);
      }
      .native-section-link {
        text-align: left;
        font-size: 13;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeComponentPage {
  readonly page = input.required<string>();
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly config = input.required<NativePlaygroundConfig>();
  readonly width = input(360);
  readonly dark = input(false);
  readonly externalNavigation = input(false);
  readonly sectionChange = output<string>();
  readonly wide = computed(() => !this.externalNavigation() && this.width() >= 1000);
  readonly bodyWidth = computed(() => this.width() - (this.wide() ? 180 : 0));
  private readonly pageInfo = computed(() => nativePages.find(({ id }) => id === this.page()));
  readonly entrypoint = computed(() => this.pageInfo()?.entryPoint);
  readonly configuredExamples = computed(() => {
    const page = this.pageInfo();
    return page && 'inlineExamples' in page && page.inlineExamples === 'configured';
  });
  private readonly inlineSources = computed(() => {
    const config = this.config();
    const withTypescript = new Set(
      config.inlinePreviews
        ?.filter(({ showTypescript }) => showTypescript)
        .map(({ component }) => component),
    );
    return new Map(
      config.exampleSources?.map(
        ({ component, files }) =>
          [
            component,
            files.filter(
              ({ language }) =>
                language === 'html' || (language === 'typescript' && withTypescript.has(component)),
            ),
          ] as const,
      ),
    );
  });
  private readonly noFiles = [];
  inlineFiles(component: Type<unknown> | undefined) {
    return (component && this.inlineSources().get(component)) || this.noFiles;
  }
  readonly angularUsage = computed(() => {
    const page = this.pageInfo();
    if (page && 'angularUsage' in page) return page.angularUsage;
    return page?.category === 'data-input'
      ? 'Use Angular Signal Forms for schema constraints, validation and disabled state. Keep each form value in a signal; local changes survive unrelated playground property edits.'
      : 'Use signal inputs for appearance and explicit outputs for actions. Keep application data, navigation and lifecycle decisions in your own component.';
  });
  readonly sections = nativeDocumentationSections;
  private readonly trySection = viewChild<ElementRef<View>>('trySection');
  private readonly examplesSection = viewChild<ElementRef<View>>('examplesSection');
  private readonly usageSection = viewChild<ElementRef<View>>('usageSection');
  private readonly apiSection = viewChild<ElementRef<View>>('apiSection');
  private readonly accessibilitySection = viewChild<ElementRef<View>>('accessibilitySection');
  scrollTo(section: string): void {
    this.sectionChange.emit(section);
    const view = (
      {
        try: this.trySection(),
        examples: this.examplesSection(),
        usage: this.usageSection(),
        api: this.apiSection(),
        accessibility: this.accessibilitySection(),
      } as Record<string, ElementRef<View> | undefined>
    )[section]?.nativeElement;
    let ancestor = view?.parent as View | undefined;
    while (ancestor && typeof (ancestor as ScrollView).scrollToVerticalOffset !== 'function')
      ancestor = ancestor.parent as View | undefined;
    if (ancestor && view) {
      const scroll = ancestor as ScrollView;
      const location = view.getLocationRelativeTo(scroll.content as View);
      if (location) scroll.scrollToVerticalOffset(Math.max(0, location.y - 16), true);
    }
  }
}
