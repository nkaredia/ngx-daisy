// A single build-side instance; no Shiki runtime or grammars enter the browser bundle.
let highlighter;
const highlightLanguages = ['typescript', 'html', 'scss', 'css', 'shellscript', 'json', 'yaml'];
/**
 *
 * @param {*} content
 * @param {string} language
 * @returns
 */
async function highlightSource(content, language) {
  highlighter ??= import('shiki').then(({ createHighlighter }) =>
    createHighlighter({
      themes: ['github-light', 'light-plus', 'github-dark', 'dark-plus'],
      langs: highlightLanguages,
    }),
  );
  const engine = await highlighter;
  const { tokens } = engine.codeToTokens(content, {
    lang: language,
    themes: {
      light: language.match(/html|scss|css$/) ? 'github-light' : 'light-plus',
      dark: language.match(/html|scss|css$/) ? 'github-dark' : 'dark-plus',
    },
    defaultColor: 'light-dark()',
  });
  const result = [];
  let cursor = 0;
  for (const token of tokens.flat()) {
    // Preserve gaps verbatim, including CRLF and trailing newlines omitted by tokenization.
    if (token.offset > cursor) result.push({ content: content.slice(cursor, token.offset) });
    if (content.slice(token.offset, token.offset + token.content.length) !== token.content)
      throw new Error('Highlighted tokens do not match the authored example source.');
    if (token.content)
      result.push({
        content: token.content,
        color: token.htmlStyle.color,
        fontStyle: token.fontStyle,
      });
    cursor = token.offset + token.content.length;
  }
  if (cursor < content.length) result.push({ content: content.slice(cursor) });
  return result;
}
/** Retain source text once and encode the styles applied to its UTF-16 spans. */
function compactHighlight(tokens) {
  const styles = [];
  const palette = new Map();
  const runs = [];
  for (const { content, color, fontStyle } of tokens) {
    let styleIndex = -1;
    if (color !== undefined || fontStyle !== undefined) {
      const style = fontStyle === undefined ? [color ?? null] : [color ?? null, fontStyle];
      const key = JSON.stringify(style);
      if (!palette.has(key)) {
        palette.set(key, styles.length);
        styles.push(style);
      }
      styleIndex = palette.get(key);
    }
    const previous = runs.length - 1;
    if (runs[previous] === styleIndex) runs[previous - 1] += content.length;
    else runs.push(content.length, styleIndex);
  }
  return { styles, runs };
}

module.exports = { compactHighlight, highlightLanguages, highlightSource };
