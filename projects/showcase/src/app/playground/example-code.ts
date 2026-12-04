import { LucideDynamicIcon, LucideCode, LucideCopy } from '@lucide/angular';
import { DsyIcon } from '@ngx-daisy/cdk/icon';
import { DsyTooltip } from '@ngx-daisy/cdk/tooltip';
import { Clipboard } from '@angular/cdk/clipboard';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  ViewEncapsulation,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyTabs, DsyTab, DsyTabPanel } from '@ngx-daisy/cdk/tabs';
import type { PlaygroundSourceFile, PlaygroundSourceToken } from './playground.types';

export type ExampleCodeFile = Omit<PlaygroundSourceFile, 'language'> & {
  readonly language: PlaygroundSourceFile['language'] | 'shellscript' | 'json' | 'yaml';
};

let nextCodeId = 0;

function sourceTokens(file: ExampleCodeFile): readonly PlaygroundSourceToken[] | undefined {
  const highlight = file.highlight;
  if (!highlight) return file.tokens;

  const { styles, runs } = highlight;
  const tokens: PlaygroundSourceToken[] = [];
  let offset = 0;
  for (let index = 0; index < runs.length; index += 2) {
    const end = offset + runs[index];
    const [color, fontStyle] = styles[runs[index + 1]] ?? [];
    tokens.push({ content: file.content.slice(offset, end), color: color ?? undefined, fontStyle });
    offset = end;
  }
  return tokens;
}

@Component({
  selector: 'demo-example-code',
  imports: [LucideDynamicIcon, DsyIcon, DsyTooltip, DsyButton, DsyTabs, DsyTab, DsyTabPanel],
  templateUrl: './example-code.html',
  styleUrl: './example-code.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ExampleCode {
  readonly icons = {
    code: LucideCode,
    copy: LucideCopy,
  };
  readonly files = input.required<readonly ExampleCodeFile[]>();
  readonly expanded = model(false);
  readonly showToggle = input(true);
  readonly copyPlacement = input<'overlay' | 'header'>('overlay');
  readonly wrap = input(false);
  readonly languageLabels = {
    typescript: 'TypeScript',
    html: 'HTML',
    scss: 'SCSS',
    css: 'CSS',
    shellscript: 'Shell',
    json: 'JSON',
    yaml: 'YAML',
  };
  readonly selectedIndex = linkedSignal({ source: this.files, computation: () => 0 });
  readonly selectedFile = computed(() => this.files()[this.selectedIndex()] ?? this.files()[0]);
  protected readonly renderedFiles = computed(() =>
    this.files().map((file) => ({ file, tokens: sourceTokens(file) })),
  );
  readonly copyStatus = linkedSignal({ source: this.selectedFile, computation: () => '' });
  readonly bodyId = `example-code-${nextCodeId++}`;
  private readonly clipboard = inject(Clipboard);

  copy(file: ExampleCodeFile): void {
    try {
      this.copyStatus.set(
        this.clipboard.copy(file.content) ? 'Copied.' : 'Copy failed. Select the code to copy it.',
      );
    } catch {
      this.copyStatus.set('Copy failed. Select the code to copy it.');
    }
  }
}
