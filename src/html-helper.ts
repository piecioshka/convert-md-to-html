import assert from 'assert';
import MarkdownIt from 'markdown-it';
import { full as emoji } from 'markdown-it-emoji';
import { taskLists } from './task-lists';

type Token = MarkdownIt.Token;

export interface BuildHTMLOptions {
  /**
   * Escape raw HTML from the Markdown source instead of passing it through.
   * Links with `javascript:`, `vbscript:`, `file:` and non-image `data:` URLs
   * are never turned into links (also without this option).
   */
  safe?: boolean;
}

export interface BuildDocumentOptions extends BuildHTMLOptions {
  /** Value of `<html lang>`. Default: `en`. */
  lang?: string;
  /** Title used when the Markdown has no heading. Default: empty. */
  title?: string;
}

function createParser(options: BuildHTMLOptions): MarkdownIt.MarkdownIt {
  return new MarkdownIt({
    html: !options.safe,
    linkify: true,
    breaks: true,
  })
    .use(emoji)
    .use(taskLists);
}

function assertSource(text: unknown): asserts text is string {
  assert(typeof text === 'string', 'options.source is not a string');
}

export function buildHTML(
  text: string,
  options: BuildHTMLOptions = {},
): string {
  assertSource(text);
  return createParser(options).render(text);
}

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHTML(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}

function inlineText(token: Token): string {
  return (token.children ?? [])
    .map((child) => {
      if (child.type === 'text' || child.type === 'code_inline') {
        return child.content;
      }
      if (child.type === 'softbreak' || child.type === 'hardbreak') {
        return ' ';
      }
      if (child.type === 'emoji') {
        return child.content;
      }
      return '';
    })
    .join('')
    .trim();
}

function findFirstHeading(tokens: Token[]): string {
  const index = tokens.findIndex((token) => token.type === 'heading_open');
  if (index === -1 || !tokens[index + 1]) {
    return '';
  }
  return inlineText(tokens[index + 1]);
}

export function buildDocument(
  text: string,
  options: BuildDocumentOptions = {},
): string {
  assertSource(text);
  const parser = createParser(options);
  const env = {};
  const tokens = parser.parse(text, env);
  const body = parser.renderer.render(tokens, parser.options, env);
  const title = findFirstHeading(tokens) || options.title || '';
  const lang = options.lang || 'en';

  return `<!doctype html>
<html lang="${escapeHTML(lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHTML(title)}</title>
</head>
<body>
${body}</body>
</html>
`;
}
