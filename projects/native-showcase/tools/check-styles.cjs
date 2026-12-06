const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const sass = require('sass');
const postcss = require('postcss');

async function main() {
  const source = path.resolve(__dirname, '../src/app.scss');
  const css =
    sass.compile(source).css +
    '\n' +
    sass.compile(path.resolve(__dirname, '../src/app/app.component.scss')).css;
  const result = await postcss([
    require('@tailwindcss/postcss')({ optimize: true }),
    require('@nativescript/tailwind'),
  ]).process(css, { from: source });
  const rules = new Map();
  result.root.walkRules((rule) => {
    rules.set(rule.selector, rule.toString());
  });
  assert.match(rules.get('.bg-base-200'), /var\(--color-base-200\)/);
  assert.match(rules.get('.text-primary'), /var\(--color-primary\)/);
  assert.match(rules.get('.rounded-box'), /var\(--radius-box\)/);
  assert.match(rules.get('.p-5'), /padding:/);
  assert.match(rules.get('.font-semibold'), /font-weight:var\(--font-weight-semibold\)/);
  assert.match(
    rules.get('.native-navigation-overlay-panel'),
    /box-shadow:\s*var\(--dsy-native-overlay-shadow\)/,
  );
  assert.doesNotMatch(result.css, /@(?:plugin|source|import|layer|property)\b/);
  assert.ok(!rules.has('button,input,optgroup,select,textarea'), 'Browser preflight must stay out');
  // Ensure the plugin is shipped, not only available through a source-tree import.
  assert.ok(fs.existsSync(path.resolve(__dirname, '../../../dist/ngx-daisy-native/tailwind.cjs')));
  for (const [file, type] of [
    ['popover/popover.scss', 'DsyPopoverPanel'],
    ['modal/modal.scss', 'DsyModalPanel'],
  ]) {
    const surface = sass.compile(path.resolve(__dirname, '../../ngx-daisy-native', file)).css;
    const compiled = await postcss([require('@nativescript/tailwind')]).process(surface, {
      from: undefined,
    });
    let defaults;
    compiled.root.walkRules((rule) => {
      if (
        rule.selector.includes(type) &&
        rule.nodes.some((node) => node.type === 'decl' && node.prop === 'box-shadow')
      )
        defaults = rule;
    });
    assert.ok(defaults, `${type}: low-specificity native type defaults`);
    assert.match(defaults.toString(), /box-shadow:\s*var\(--dsy-native-overlay-shadow\)/);
    assert.match(defaults.toString(), /border-radius:\s*var\(--radius-box\)/);
  }
  const toastCss = sass.compile(
    path.resolve(__dirname, '../../ngx-daisy-native/toast/toast.scss'),
  ).css;
  assert.match(toastCss, /box-shadow:\s*var\(--dsy-native-overlay-shadow\)/);
  assert.match(toastCss, /border-radius:\s*var\(--radius-box\)/);
  const tooltipCss = sass.compile(
    path.resolve(__dirname, '../../ngx-daisy-native/tooltip/tooltip.scss'),
  ).css;
  assert.match(tooltipCss, /background-color:\s*var\(--color-info\)/);
  assert.match(tooltipCss, /color:\s*var\(--color-info-content\)/);
  const buttonCss = sass.compile(
    path.resolve(__dirname, '../../ngx-daisy-native/button/button.component.scss'),
  ).css;
  // NativeScript's fallback resolver truncates resolved rgba values at their first comma.
  assert.doesNotMatch(buttonCss, /var\([^;{}]*,\s*var\(/);
  assert.match(buttonCss, /background-color:\s*var\(--dsy-color-primary-pressed\)/);
  assert.doesNotMatch(buttonCss, /--dsy-button-pressed-background/);
  // New visual families must keep theme tokens and native (unitless) geometry.
  for (const family of [
    'badge',
    'card',
    'calendar',
    'divider',
    'drawer',
    'dock',
    'navbar',
    'pagination',
    'megamenu',
    'footer',
    'hero',
    'mockup-browser',
    'mockup-code',
    'mockup-phone',
    'mockup-window',
    'link',
    'list',
    'stat',
    'status',
    'alert',
    'progress',
    'skeleton',
    'loader',
    'radial-progress',
    'rating',
    'otp',
  ]) {
    const surface = sass.compile(
      path.resolve(__dirname, `../../ngx-daisy-native/${family}/${family}.scss`),
    ).css;
    const compiled = await postcss([require('@nativescript/tailwind')]).process(surface, {
      from: undefined,
    });
    assert.match(compiled.css, /var\(--color-base-/);
    assert.doesNotMatch(compiled.css, /(?:document|:root|!important|#[0-9a-f]{3,8}\b)/i);
    if (family === 'badge') {
      assert.match(compiled.css, /var\(--dsy-color-success-soft\)/);
      assert.match(compiled.css, /var\(--radius-selector\)/);
    }
    if (family === 'skeleton') {
      assert.match(compiled.css, /@keyframes dsy-native-skeleton-pulse/);
      assert.match(compiled.css, /animation-iteration-count: infinite/);
    }
    if (family === 'loader') assert.match(compiled.css, /@keyframes dsy-native-loader-spin/);
    if (family === 'otp') assert.match(compiled.css, /var\(--radius-field\)/);
    if (family === 'card') assert.match(compiled.css, /var\(--radius-box\)/);
    if (family === 'divider') assert.match(compiled.css, /dsy-native-divider-vertical/);
    if (family === 'drawer') assert.match(compiled.css, /var\(--dsy-native-overlay-shadow\)/);
  }
  console.log(
    'Native Tailwind semantic colors, radii, spacing, typography and overlay shadows verified.',
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
