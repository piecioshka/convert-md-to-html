# convert-md-to-html

<!-- prettier-ignore-start -->
[![cli-available](https://badgen.net/static/cli/available/?icon=terminal)](#cli)
[![node version](https://img.shields.io/node/v/convert-md-to-html.svg)](https://www.npmjs.com/package/convert-md-to-html)
[![npm version](https://badge.fury.io/js/convert-md-to-html.svg)](https://badge.fury.io/js/convert-md-to-html)
[![downloads count](https://img.shields.io/npm/dt/convert-md-to-html.svg)](https://www.npmjs.com/package/convert-md-to-html)
[![size](https://packagephobia.com/badge?p=convert-md-to-html)](https://packagephobia.com/result?p=convert-md-to-html)
[![license](https://img.shields.io/npm/l/convert-md-to-html.svg)](https://piecioshka.mit-license.org)
[![github-ci](https://github.com/piecioshka/convert-md-to-html/actions/workflows/ci.yml/badge.svg)](https://github.com/piecioshka/convert-md-to-html/actions/workflows/ci.yml)
[![typescript](https://img.shields.io/badge/built%20with-TypeScript-3178c6.svg)](https://www.typescriptlang.org/)
<!-- prettier-ignore-end -->

🔨 Convert Markdown file to HTML file

![](demo/convert-md-to-html.gif)

> Give a ⭐️ if this project helped you!

## Usage

```js
const { buildHTML, buildDocument } = require('convert-md-to-html');
const markdownText = `# title
- item 1
- item 2
`;
const html = buildHTML(markdownText);
console.log(html);
```

Output:

<!-- prettier-ignore -->
```html
<h1>title</h1>
<ul>
<li>item 1</li>
<li>item 2</li>
</ul>
```

`buildHTML(text, options?)` returns an HTML fragment. `buildDocument(text, options?)` returns a full HTML document (`<!doctype html>`, `<meta charset="utf-8">`, `<meta name="viewport">` and `<title>` taken from the first heading).

Options:

- `safe` (`boolean`, default `false`) - escape raw HTML from the Markdown source instead of passing it through. Use it for Markdown you do not trust.
- `lang` (`string`, default `en`, only `buildDocument`) - value of `<html lang>`.
- `title` (`string`, only `buildDocument`) - title used when the Markdown has no heading.

> [!WARNING]
>
> Raw HTML in Markdown (e.g. `<script>`) is passed through by default. Links with `javascript:`, `vbscript:`, `file:` and non-image `data:` URLs are never turned into links.

## CLI

Installation:

```bash
npm install -g convert-md-to-html
```

```bash
convert-md-to-html README.md
# Created: README-2024-08-01-15-30-47.html
```

The output is a full HTML document saved next to the source file. Options:

- `--safe` - escape raw HTML from the Markdown source
- `--lang <code>` - language of the document (default: `en`)
- `--help`, `--version`

## 🤝 Contributing

Contributions, issues and feature requests are welcome!<br /> Feel free to check [issues page](/issues/).

## Related

- [convert-md-to-pdf](https://github.com/piecioshka/convert-md-to-pdf) - 🔨 Convert Markdown file to PDF file

## Credits

Thanks to the authors of [markdown-it](https://github.com/markdown-it/markdown-it)

## License

[The MIT License](https://piecioshka.mit-license.org) @ 2026
