import fs from 'fs';
import { describe, it, expect } from 'vitest';
import { buildHTML, buildDocument } from './html-helper';

describe('HTML Helper', () => {
  it('should build *.html file base on *.md file', () => {
    const markdownContent = fs.readFileSync('mock/example.md', 'utf8');
    const html = buildHTML(markdownContent);
    expect(html).toEqual(`<h1>main header</h1>
<pre><code class="language-js">const a = 2;
</code></pre>
<ul>
<li class="task-list-item"><input class="task-list-item-checkbox" type="checkbox" disabled> item 1</li>
<li class="task-list-item"><input class="task-list-item-checkbox" type="checkbox" disabled checked> item 2</li>
</ul>
`);
  });

  it('should render tables, strikethrough, emoji, autolinks and line breaks', () => {
    const html = buildHTML(
      '| a | b |\n| - | - |\n| 1 | 2 |\n\n~~old~~ :smile: https://example.com\nnext line',
    );
    expect(html).toContain('<table>');
    expect(html).toContain('<th>a</th>');
    expect(html).toContain('<s>old</s>');
    expect(html).toContain('😄');
    expect(html).toContain(
      '<a href="https://example.com">https://example.com</a><br>',
    );
  });

  it('should keep raw HTML by default', () => {
    const html = buildHTML('<script>alert(1)</script>\n\n<b>bold</b>');
    expect(html).toContain('<script>alert(1)</script>');
    expect(html).toContain('<b>bold</b>');
  });

  it('should escape raw HTML in safe mode', () => {
    const html = buildHTML('<script>alert(1)</script>\n\n<b>bold</b>', {
      safe: true,
    });
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<b>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });

  it('should not create links with dangerous protocols in safe mode', () => {
    const html = buildHTML(
      '[a](javascript:alert(1)) [b](vbscript:msgbox(1)) [c](data:text/html;base64,PHNjcmlwdD4=)',
      { safe: true },
    );
    expect(html).not.toContain('<a');
    expect(html).not.toMatch(/href=/);
  });

  it('should not create javascript: links by default either', () => {
    const html = buildHTML('[x](javascript:alert(1))');
    expect(html).not.toContain('<a');
  });

  it('should keep data:image links for images in safe mode', () => {
    const html = buildHTML('![dot](data:image/png;base64,iVBORw0KGgo=)', {
      safe: true,
    });
    expect(html).toContain('<img src="data:image/png;base64,iVBORw0KGgo="');
  });

  it('should throw when the source is not a string', () => {
    // @ts-expect-error - checking runtime validation
    expect(() => buildHTML(123)).toThrow();
  });
});

describe('buildDocument', () => {
  it('should wrap the HTML in a full document', () => {
    const doc = buildDocument('# Zażółć *gęślą*\n\ntext');
    expect(doc.startsWith('<!doctype html>\n<html lang="en">')).toBe(true);
    expect(doc).toContain('<meta charset="utf-8">');
    expect(doc).toContain(
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
    );
    expect(doc).toContain('<title>Zażółć gęślą</title>');
    expect(doc).toContain('<h1>Zażółć <em>gęślą</em></h1>');
    expect(doc.trimEnd().endsWith('</html>')).toBe(true);
  });

  it('should escape the title', () => {
    const doc = buildDocument('## a &lt;b&gt; `<i>` & "c"');
    expect(doc).toContain(
      '<title>a &lt;b&gt; &lt;i&gt; &amp; &quot;c&quot;</title>',
    );
  });

  it('should fall back to the given title when there is no heading', () => {
    expect(buildDocument('text', { title: 'doc<1>' })).toContain(
      '<title>doc&lt;1&gt;</title>',
    );
    expect(buildDocument('text')).toContain('<title></title>');
  });

  it('should use the given language', () => {
    expect(buildDocument('# x', { lang: 'pl' })).toContain('<html lang="pl">');
  });

  it('should pass the safe option to the renderer', () => {
    const doc = buildDocument('# x\n\n<script>alert(1)</script>', {
      safe: true,
    });
    expect(doc).not.toContain('<script>');
  });
});
