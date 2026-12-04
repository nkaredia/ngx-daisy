import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

const ipv4 = '#variable-mask-demo-ipv4';
const dynamic = '#custom-mask-demo-code';
const predicate = '#custom-mask-demo-related';
const raw = '#masked-value-demo-code';
const amount = '#masked-value-demo-amount';
const date = '#masked-value-demo-date';
const formExample = 'demo-masked-value-example';
const sourceId = 'masking-browser-clipboard-source';

const meta = '\uE03D';
const control = '\uE009';
const enter = '\uE007';

async function waitFor(read, matches) {
  const deadline = Date.now() + 5_000;
  let actual;
  do {
    actual = await read();
    if (matches(actual)) return actual;
    await delay(40);
  } while (Date.now() < deadline);
  return actual;
}

function fieldState(browser, selector) {
  return browser.execute(
    `const field = document.querySelector(arguments[0]);
     return field && {
       value: field.value.replace(/[\u00a0\u202f]/g, ' '),
       model: field.closest('dsy-form-field')?.parentElement.querySelector('p code')?.textContent.trim() ?? null,
       start: field.selectionStart,
       end: field.selectionEnd,
     };`,
    selector,
  );
}

async function expectField(browser, selector, expected) {
  const matches = (actual) =>
    actual && Object.entries(expected).every(([key, value]) => actual[key] === value);
  const actual = await waitFor(() => fieldState(browser, selector), matches);
  assert.ok(actual, `${selector} has not rendered.`);
  const state = Object.fromEntries(Object.keys(expected).map((key) => [key, actual[key]]));
  assert.deepEqual(
    state,
    expected,
    `Expected ${selector} to be ${JSON.stringify(expected)}. Received ${JSON.stringify(state)}.`,
  );
}

async function select(browser, selector, start, end = start) {
  await browser.execute(
    `const field = document.querySelector(arguments[0]);
     field.focus();
     if (arguments[1] == null) field.select();
     else field.setSelectionRange(arguments[1], arguments[2]);`,
    selector,
    start,
    end,
  );
}

async function replace(browser, selector, text) {
  await select(browser, selector);
  await browser.sendKeys(selector, text);
}

async function paste(browser, selector, text, modifier) {
  await browser.execute(
    `const source = document.createElement('input');
     source.id = arguments[0];
     source.style.cssText = 'position:fixed;inset-inline-start:0;inset-block-start:0;opacity:0';
     source.value = arguments[1];
     source.addEventListener('copy', () => { source.dataset.copied = 'true'; }, { once: true });
     document.body.append(source);
     source.focus();
     source.select();`,
    sourceId,
    text,
  );
  try {
    await browser.press(modifier, 'c');
    const copied = await waitFor(
      () =>
        browser.execute('return document.getElementById(arguments[0])?.dataset.copied;', sourceId),
      (value) => value === 'true',
    );
    assert.equal(copied, 'true', 'Native copy did not reach the clipboard source.');
    await select(browser, selector);
    await browser.execute(
      `const field = document.querySelector(arguments[0]);
       field.dataset.maskingBrowserPaste = '';
       field.addEventListener('paste', (event) => {
         const matches = event.clipboardData?.getData('text/plain') === arguments[1];
         field.dataset.maskingBrowserPaste = matches ? 'matched' : 'mismatch';
         if (!matches) event.preventDefault();
       }, { capture: true, once: true });`,
      selector,
      text,
    );
    await browser.press(modifier, 'v');
    const pasted = await waitFor(
      () =>
        browser.execute(
          'return document.querySelector(arguments[0]).dataset.maskingBrowserPaste;',
          selector,
        ),
      Boolean,
    );
    assert.equal(
      pasted,
      'matched',
      `Native paste did not supply the copied test text to ${selector}.`,
    );
  } finally {
    await browser.execute('document.getElementById(arguments[0])?.remove();', sourceId);
  }
}

async function exerciseIpv4(browser, modifier) {
  await browser.sendKeys(ipv4, 'abc');
  await expectField(browser, ipv4, { value: '', model: '—', start: 0, end: 0 });
  await browser.sendKeys(ipv4, '1921');
  await expectField(browser, ipv4, { value: '192.1', model: '192.1', start: 5, end: 5 });
  await browser.sendKeys(ipv4, '68100254');
  await expectField(browser, ipv4, {
    value: '192.168.100.254',
    model: '192.168.100.254',
    start: 15,
    end: 15,
  });
  await browser.sendKeys(ipv4, '9-a.');
  await expectField(browser, ipv4, {
    value: '192.168.100.254',
    model: '192.168.100.254',
    start: 15,
    end: 15,
  });

  await select(browser, ipv4, 1, 2);
  await browser.sendKeys(ipv4, '8');
  await expectField(browser, ipv4, {
    value: '182.168.100.254',
    model: '182.168.100.254',
    start: 2,
    end: 2,
  });

  await paste(browser, ipv4, '192.168.0.10/24', modifier);
  await expectField(browser, ipv4, {
    value: '182.168.100.254',
    model: '182.168.100.254',
    start: 0,
    end: 15,
  });
  await paste(browser, ipv4, ' 192 . 0 . 2 . 1 ', modifier);
  await expectField(browser, ipv4, { value: '192.0.2.1', model: '192.0.2.1', start: 9, end: 9 });
}

async function exerciseUndo(browser, load, modifier) {
  async function afterUndo(edit, rejectEdit) {
    await load();
    await browser.sendKeys(ipv4, '19');
    await expectField(browser, ipv4, { value: '19', model: '19' });
    if (rejectEdit) {
      await rejectEdit();
      await expectField(browser, ipv4, { value: '19', model: '19' });
    }
    if (browser.name === 'safari') {
      // Safari WebDriver's Meta+Z does not invoke Undo even on a plain input.
      // The browser edit command exercises the same history input events.
      await browser.execute("document.execCommand('undo');");
    } else {
      await browser.press(modifier, 'z');
    }
    const actual = await waitFor(
      () => fieldState(browser, ipv4),
      (state) => state && state.value !== '19' && state.model === (state.value || '—'),
    );
    assert.ok(
      actual && actual.value !== '19',
      `Native Undo did not revert the previous IPv4 edit after ${edit}.`,
    );
    assert.equal(
      actual.model,
      actual.value || '—',
      `Undo after ${edit} showed ${JSON.stringify(actual.value)} but the model was ${JSON.stringify(actual.model)}.`,
    );
    return actual.value;
  }

  const baseline = await afterUndo('ordinary typing');
  assert.equal(
    await afterUndo('rejected typing', () => browser.sendKeys(ipv4, '-')),
    baseline,
    'Rejected typing must preserve Undo.',
  );
  assert.equal(
    await afterUndo('rejected paste', () => paste(browser, ipv4, '192.168.1.1/24', modifier)),
    baseline,
    'Rejected paste must preserve Undo.',
  );
}

async function exerciseCustom(browser) {
  await browser.sendKeys(dynamic, '315428');
  await expectField(browser, dynamic, { value: '315-428', model: '315428' });
  await replace(browser, dynamic, 'AB1234');
  await expectField(browser, dynamic, { value: 'AB-1234', model: 'AB1234' });

  await browser.sendKeys(predicate, 'AB-12' + enter + 'CD-34');
  await expectField(browser, predicate, { value: 'AB-12\nCD-34', start: 11, end: 11 });
  await browser.sendKeys(predicate, '?');
  await expectField(browser, predicate, { value: 'AB-12\nCD-34', start: 11, end: 11 });
}

async function exerciseFormValues(browser, modifier) {
  await browser.click(`${formExample} button:first-of-type`);
  await expectField(browser, raw, { value: 'AB-1234', model: 'AB1234' });
  await expectField(browser, amount, { value: '1.234,56 €', model: '1234.56' });
  await expectField(browser, date, { value: '2024-02-29', model: '2024-02-29T00:00:00.000Z' });

  await replace(browser, raw, 'CD4321');
  await expectField(browser, raw, { value: 'CD-4321', model: 'CD4321' });
  await paste(browser, amount, '4321,07', modifier);
  await expectField(browser, amount, { value: '4.321,07 €', model: '4321.07' });

  await replace(browser, date, '2024022');
  await expectField(browser, date, { value: '2024-02-2', model: 'null' });
  await browser.sendKeys(date, '9');
  await expectField(browser, date, { value: '2024-02-29', model: '2024-02-29T00:00:00.000Z' });

  // A reset must clear the visible draft even if its typed form value is already null.
  await replace(browser, date, '202402');
  await expectField(browser, date, { value: '2024-02', model: 'null' });
  await browser.click(`${formExample} button:last-of-type`);
  await expectField(browser, raw, { value: '', model: '""' });
  await expectField(browser, amount, { value: '', model: 'null' });
  await expectField(browser, date, { value: '', model: 'null' });
}

export async function runMaskingCases(browser, url) {
  const load = async () => {
    await browser.navigate(url);
    const sectionId = 'input-masking-specialized-formats';
    const sectionReady = await waitFor(
      () => browser.execute('return !!document.getElementById(arguments[0]);', sectionId),
      Boolean,
    );
    assert.ok(sectionReady, 'The specialized formats section did not render.');
    await browser.execute(
      'document.getElementById(arguments[0]).scrollIntoView({ block: "start" });',
      sectionId,
    );
    await expectField(browser, ipv4, { value: '', model: '—' });
  };

  await load();
  const platform = await browser.execute('return navigator.platform;');
  const modifier = platform.startsWith('Mac') ? meta : control;
  const cases = [
    ['IPv4 typing, selection, and paste', () => exerciseIpv4(browser, modifier)],
    ['Undo after rejected IPv4 edits', () => exerciseUndo(browser, load, modifier)],
    ['Dynamic patterns and textarea predicates', () => exerciseCustom(browser)],
    [
      'Raw and typed form values, external writes, and reset',
      () => exerciseFormValues(browser, modifier),
    ],
  ];
  const passed = [];
  for (const [label, run] of cases) {
    try {
      await run();
      passed.push(label);
    } catch (cause) {
      throw new Error(`${label}: ${cause.message}`, { cause });
    }
  }
  return passed;
}
