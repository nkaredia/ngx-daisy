import type {
  DsyInputMaskFormatter,
  DsyInputMaskPosition,
  DsyInputMaskResult,
} from '@ngx-daisy/core/input-mask';

export interface DsyPatternMaskOptions {
  /** Use brackets for optional groups and escape literal characters with a backslash. */
  readonly pattern: string;
  /** Each custom token name and accepted character is one Unicode code point. */
  readonly tokens?: Readonly<Record<string, RegExp>>;
}

type Step =
  | { readonly kind: 'literal'; readonly value: string }
  | { readonly kind: 'token'; readonly rule: RegExp; readonly required: boolean }
  | { readonly kind: 'optional'; end: number };

interface MatchScore {
  readonly tokens: number;
  readonly required: number;
  readonly literals: number;
  readonly firstToken: number;
  readonly stop: number;
}

const emptyScore: MatchScore = {
  tokens: 0,
  required: 0,
  literals: 0,
  firstToken: Infinity,
  stop: Infinity,
};

function compile({ pattern, tokens }: DsyPatternMaskOptions): Step[] {
  const definitions = new Map<string, RegExp>([
    ['#', /[0-9]/],
    ['A', /[A-Za-z]/],
    ['*', /[A-Za-z0-9]/],
  ]);
  for (const [name, rule] of Object.entries(tokens ?? {})) {
    if ([...name].length !== 1 || ['[', ']', '\\'].includes(name)) {
      throw new TypeError(`Invalid mask token ${JSON.stringify(name)}.`);
    }
    if (Object.prototype.toString.call(rule) !== '[object RegExp]') {
      throw new TypeError(`Mask token ${JSON.stringify(name)} requires a regular expression.`);
    }
    // Match the entire code point without inheriting the caller's lastIndex state.
    definitions.set(
      name,
      new RegExp(`^(?:${rule.source})(?![\\s\\S])`, rule.flags.replace(/[gmy]/g, '')),
    );
  }

  const steps: Step[] = [];
  const groups: Extract<Step, { kind: 'optional' }>[] = [];
  let escaped = false;
  for (const character of pattern) {
    if (escaped) {
      steps.push({ kind: 'literal', value: character });
      escaped = false;
    } else if (character === '\\') {
      escaped = true;
    } else if (character === '[') {
      const group: Extract<Step, { kind: 'optional' }> = { kind: 'optional', end: 0 };
      groups.push(group);
      steps.push(group);
    } else if (character === ']') {
      const group = groups.pop();
      if (!group) throw new SyntaxError('Unexpected closing bracket in mask pattern.');
      group.end = steps.length;
    } else {
      const rule = definitions.get(character);
      steps.push(
        rule
          ? { kind: 'token', rule, required: groups.length === 0 }
          : { kind: 'literal', value: character },
      );
    }
  }
  if (escaped) throw new SyntaxError('Mask pattern ends with an escape.');
  if (groups.length) throw new SyntaxError('Unclosed optional group in mask pattern.');
  return steps;
}

function compare(a: MatchScore, b: MatchScore): number {
  return a.tokens - b.tokens || a.required - b.required || a.literals - b.literals;
}

type Ending = 'complete' | 'partial' | 'suffix';

interface GroupMatch {
  readonly choices: Map<number, Uint8Array>;
  readonly score: MatchScore;
}

function endingsAfterInput(steps: Step[]): Ending[] {
  const endings: Ending[] = [];
  endings[steps.length] = 'complete';
  for (let index = steps.length - 1; index >= 0; index--) {
    const step = steps[index];
    if (step.kind === 'optional') endings[index] = endings[step.end];
    else if (step.kind === 'token' || endings[index + 1] === 'partial') endings[index] = 'partial';
    else endings[index] = 'suffix';
  }
  return endings;
}

function chooseGroups(
  steps: Step[],
  characters: string[],
  exactEndings?: Ending[],
): GroupMatch | undefined {
  const choices = new Map<number, Uint8Array>();
  const length = characters.length;

  // Group ends only jump forwards. Work backwards so each step and input offset is scored once.
  const scores: (MatchScore | undefined)[][] = [];
  scores[steps.length] = new Array<MatchScore | undefined>(length + 1).fill(
    exactEndings ? undefined : emptyScore,
  );
  scores[steps.length][length] = emptyScore;
  for (let stepIndex = steps.length - 1; stepIndex >= 0; stepIndex--) {
    const step = steps[stepIndex];
    const next = scores[stepIndex + 1];
    const row = new Array<MatchScore | undefined>(length + 1);
    scores[stepIndex] = row;
    if (exactEndings?.[stepIndex] !== 'suffix') {
      if (step.kind === 'optional') row[length] = scores[step.end][length];
      else if (step.kind === 'token') row[length] = { ...emptyScore, stop: stepIndex };
      else row[length] = next[length];
    }
    if (step.kind === 'optional') {
      const skip = scores[step.end];
      const take = new Uint8Array(length);
      choices.set(stepIndex, take);
      for (let i = 0; i < length; i++) {
        const taken = next[i];
        const skipped = skip[i];
        // An optional separator by itself must not open a group with an empty editable slot.
        const hasData =
          exactEndings || (taken && (taken.firstToken < step.end || taken.stop >= step.end));
        const priority =
          taken &&
          skipped &&
          ((exactEndings
            ? Number(taken.tokens > 0) - Number(skipped.tokens > 0) ||
              taken.literals - skipped.literals
            : 0) ||
            compare(taken, skipped));
        if (taken && hasData && (!skipped || (priority && priority > 0))) {
          take[i] = 1;
          row[i] = taken;
        } else {
          row[i] = skipped;
        }
      }
    } else if (step.kind === 'literal') {
      for (let i = 0; i < length; i++) {
        if (characters[i] === step.value) {
          // Existing trailing literals are canonical only at a complete ending.
          if (exactEndings && i + 1 === length && exactEndings[stepIndex + 1] !== 'complete') {
            continue;
          }
          const later = next[i + 1];
          row[i] = later && { ...later, literals: later.literals + 1 };
        } else if (!exactEndings) {
          row[i] = next[i];
        }
      }
    } else {
      for (let i = length - 1; i >= 0; i--) {
        if (step.rule.test(characters[i])) {
          const later = next[i + 1];
          row[i] = later && {
            tokens: later.tokens + 1,
            required: later.required + Number(step.required),
            literals: later.literals,
            firstToken: stepIndex,
            stop: later.stop,
          };
        } else if (!exactEndings) {
          row[i] = row[i + 1];
        }
      }
    }
  }
  const score = scores[0][0];
  // Rendering a canonical value always consumes at least one editable character.
  return score && (!exactEndings || score.tokens > 0) ? { choices, score } : undefined;
}

export function patternMask(options: DsyPatternMaskOptions): DsyInputMaskFormatter {
  const steps = compile(options);
  const endings = steps.some((step) => step.kind === 'optional')
    ? endingsAfterInput(steps)
    : undefined;
  return {
    format(value: string): DsyInputMaskResult {
      const characters = [...value];
      // Prefer an existing canonical path so a literal cannot turn into optional data on reformat.
      const exact = endings && chooseGroups(steps, characters, endings);
      const raw = endings && !exact?.score.literals && chooseGroups(steps, characters);
      const choices =
        raw && (!exact || raw.score.required > exact.score.required) ? raw.choices : exact?.choices;
      const positions: DsyInputMaskPosition[] = [];
      let offset = 0;
      let source = 0;
      let text = '';
      let pending = '';

      for (let index = 0; index < steps.length; index++) {
        const step = steps[index];
        if (step.kind === 'optional') {
          if (!choices?.get(index)?.[offset]) index = step.end - 1;
        } else if (step.kind === 'literal') {
          pending += step.value;
          if (characters[offset] === step.value) {
            offset++;
            source += step.value.length;
          }
        } else {
          while (offset < characters.length && !step.rule.test(characters[offset])) {
            source += characters[offset++].length;
          }
          if (offset === characters.length) return { text, positions };

          const character = characters[offset++];
          text += pending;
          positions.push({
            source,
            display: text.length,
            ...(character.length > 1 && {
              sourceLength: character.length,
              displayLength: character.length,
            }),
          });
          text += character;
          source += character.length;
          pending = '';
        }
      }

      if (!positions.length || !pending) return { text, positions };
      return { text: text + pending, positions, caretEnd: text.length };
    },
  };
}
