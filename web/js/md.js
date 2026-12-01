// Markdown rendering: GFM tables, code highlighting, $formulas$ (KaTeX)

import { Marked } from '../vendor/marked.esm.js';
import katex from '../vendor/katex/katex.mjs';
import hljs from '../vendor/highlight.mjs';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

function tex(src, displayMode) {
  try {
    return katex.renderToString(src, { displayMode, throwOnError: false, output: 'html' });
  } catch {
    return `<code>${esc(src)}</code>`;
  }
}

const marked = new Marked({ gfm: true, breaks: false });

// A figure: a line holding nothing but ![title](figures/name.html)
const FIGURE_LINE = /^!\[([^\]\n]*)\]\(figures\/([a-z0-9]+(?:-[a-z0-9]+)*)\.html\)[^\S\n]*(?:\n|$)/;
const FIGURE_AHEAD = /\n!\[[^\]\n]*\]\(figures\/[a-z0-9]+(?:-[a-z0-9]+)*\.html\)[^\S\n]*(?:\n|$)/;

marked.use({
  extensions: [
    {
      // Becomes a placeholder showing the title; figure.js swaps in the figure itself where the page has one
      name: 'figure',
      level: 'block',
      start(src) {
        const m = FIGURE_AHEAD.exec(src);
        return m ? m.index + 1 : undefined;
      },
      tokenizer(src) {
        const m = FIGURE_LINE.exec(src);
        if (m) return { type: 'figure', raw: m[0], name: m[2], title: m[1].trim() || m[2] };
        return undefined;
      },
      renderer(token) {
        const title = esc(token.title);
        return `<div class="figure" data-figure="${token.name}" data-title="${title}">Figure: ${title}</div>\n`;
      },
    },
    {
      name: 'mathBlock',
      level: 'block',
      start(src) {
        const i = src.indexOf('$$');
        return i < 0 ? undefined : i;
      },
      tokenizer(src) {
        const m = /^\$\$([\s\S]+?)\$\$[^\S\n]*(?:\n|$)/.exec(src);
        if (m) return { type: 'mathBlock', raw: m[0], text: m[1].trim() };
        return undefined;
      },
      renderer(token) {
        return `<div class="math-block">${tex(token.text, true)}</div>\n`;
      },
    },
    {
      name: 'mathInline',
      level: 'inline',
      start(src) {
        const i = src.indexOf('$');
        return i < 0 ? undefined : i;
      },
      tokenizer(src) {
        let m = /^\$\$([^$]+?)\$\$/.exec(src);
        if (m) return { type: 'mathInline', raw: m[0], text: m[1].trim(), display: true };
        m = /^\$(?![\s$])((?:\\.|[^\\$\n])+?)(?<!\s)\$(?!\d)/.exec(src);
        if (m) return { type: 'mathInline', raw: m[0], text: m[1], display: false };
        return undefined;
      },
      renderer(token) {
        return tex(token.text, token.display);
      },
    },
  ],
  renderer: {
    code({ text, lang }) {
      const name = String(lang || '').trim().split(/\s+/)[0].toLowerCase();
      const body =
        name && hljs.getLanguage(name)
          ? hljs.highlight(text, { language: name, ignoreIllegals: true }).value
          : esc(text);
      return `<pre class="code"><code class="hljs">${body}</code></pre>\n`;
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const external = /^https?:/i.test(href || '');
      return `<a href="${esc(href || '')}"${title ? ` title="${esc(title)}"` : ''}${
        external ? ' target="_blank" rel="noopener"' : ''
      }>${text}</a>`;
    },
  },
});

const blockCache = new Map();
const inlineCache = new Map();

function render(src) {
  return marked
    .parse(src)
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>');
}

// Question bank content doesn't change, so rendered results are cached
export function md(src) {
  if (!src) return '';
  let html = blockCache.get(src);
  if (html === undefined) {
    html = render(src);
    blockCache.set(src, html);
  }
  return html;
}

// Note content keeps changing, so it isn't cached
export function mdFresh(src) {
  return src ? render(src) : '';
}

export function mdInline(src) {
  if (!src) return '';
  let html = inlineCache.get(src);
  if (html === undefined) {
    html = marked.parseInline(src);
    inlineCache.set(src, html);
  }
  return html;
}
