// A single page: knowledge points / practice

import { h, icon, cell, plainText } from '../ui.js';
import { md } from '../md.js';
import { mountFigures } from '../figure.js';
import * as store from '../store.js';
import { STATE_LABEL, aggregateState } from '../rank.js';
import { getSession, newSession, mountQuiz } from './quiz.js';
import { mountKnowledgeEditor } from './editor.js';
import { APP } from '../native.js';

const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

export function renderPage(main, topic, pageId, tab, params, shell) {
  const page = topic.pageById.get(pageId);
  const base = `#/p/${encodeURIComponent(topic.id)}`;
  if (!page) {
    main.append(
      h('div', { class: 'empty' }, h('h2', null, 'Page not found'), h('a', { class: 'btn', href: base }, 'Back to overview')),
    );
    return {};
  }
  const pageHref = `${base}/page/${encodeURIComponent(page.id)}`;

  // Notes toggle: the panel itself belongs to the shell, so switching tabs does not rebuild it
  const panel = shell.notes;
  const notesBtn = h(
    'button',
    { class: 'notes-toggle', type: 'button', onclick: () => panel.toggle() },
    icon('note'),
    h('span', { class: 'lbl' }, 'Notes'),
    h('i', { class: 'has-dot', 'aria-hidden': 'true' }),
  );
  const paintNotesBtn = () => {
    const has = page.noteSize > 0;
    notesBtn.setAttribute('aria-pressed', String(panel.visible));
    notesBtn.classList.toggle('has', has);
    notesBtn.setAttribute('aria-label', has ? 'Notes (has content)' : 'Notes');
  };
  paintNotesBtn();
  const offNotes = panel.onChange(paintNotesBtn);

  // Edit this page's knowledge.md: ?edit=1 enters edit mode and the exit button lives in the editor (not offered in the phone app, which is read-only)
  const editing = !APP && tab === 'learn' && params.get('edit') === '1';
  const editLink = editing || APP
    ? null
    : h(
        'a',
        { class: 'notes-toggle edit-link', href: `${pageHref}?edit=1`, 'data-tip': "Edit this page's knowledge.md directly" },
        icon('edit'),
        h('span', { class: 'lbl' }, 'Edit'),
      );

  const head = h(
    'header',
    { class: 'pg-head' },
    h('span', { class: 'pg-no num', 'aria-hidden': 'true' }, page.no),
    h(
      'div',
      { class: 'pg-title' },
      h('h1', null, page.title),
      h(
        'p',
        { class: 'pg-meta' },
        h('span', null, h('b', { class: 'num' }, page.points.length), page.points.length === 1 ? ' knowledge point' : ' knowledge points'),
        h('span', null, h('b', { class: 'num' }, page.questions.length), page.questions.length === 1 ? ' question' : ' questions'),
      ),
    ),
    h(
      'div',
      { class: 'pg-bar' },
      h(
        'nav',
        { class: 'tabs', role: 'tablist' },
        h('a', { class: `tab${tab === 'learn' ? ' active' : ''}`, href: pageHref, role: 'tab', 'aria-selected': String(tab === 'learn') }, 'Learn'),
        h(
          'a',
          { class: `tab${tab === 'quiz' ? ' active' : ''}`, href: `${pageHref}/quiz`, role: 'tab', 'aria-selected': String(tab === 'quiz') },
          'Practice',
          h('span', { class: 'tab-count num' }, page.questions.length),
        ),
      ),
      h('div', { class: 'pg-tools' }, editLink, notesBtn),
    ),
  );
  const body = h('div', { class: 'pg-body' });
  main.append(h('div', { class: 'page' }, head, body));

  const view =
    tab === 'quiz'
      ? quizTab(body, topic, page, pageHref)
      : editing
        ? mountKnowledgeEditor(body, topic, page, pageHref)
        : learnTab(body, topic, page, pageHref, params.get('kp'));
  return {
    destroy() {
      view.destroy?.();
      offNotes();
    },
  };
}

function learnTab(body, topic, page, pageHref, focusPoint) {
  const byPoint = new Map(page.points.map((p) => [p.id, []]));
  for (const q of page.questions) for (const pid of q.points) byPoint.get(pid)?.push(q);

  const sections = [];
  const tocLinks = new Map();
  const cellBoxes = new Map();

  for (const pt of page.points) {
    const cells = h('span', { class: 'cells kp-cells' });
    cellBoxes.set(pt.id, cells);
    const text = h('div', { class: 'md', html: md(pt.content) });
    mountFigures(text, page.figures);
    const sec = h(
      'section',
      { class: 'kp', id: `kp-${pt.id}`, 'data-kp': pt.id },
      h('header', { class: 'kp-head' }, h('h2', null, pt.title), cells),
      text,
    );
    sections.push(sec);
  }

  const toc = h(
    'nav',
    { class: 'toc', 'aria-label': 'Knowledge point contents' },
    page.points.map((pt) => {
      const a = h(
        'a',
        {
          href: `#kp-${pt.id}`,
          onclick: (e) => {
            e.preventDefault();
            document.getElementById(`kp-${pt.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          },
        },
        h('i', { class: 'dot' }),
        h('span', null, pt.title),
      );
      tocLinks.set(pt.id, a);
      return a;
    }),
  );

  function paintStates() {
    const s = store.stats(topic);
    for (const pt of page.points) {
      const qs = byPoint.get(pt.id) || [];
      cellBoxes.get(pt.id).replaceChildren(
        ...qs.map((q) => {
          const st = s.get(q.gid);
          return cell(st.state, `${STATE_LABEL[st.state]} · ${plainText(q.stem, 50)}`);
        }),
      );
      const agg = aggregateState(qs.map((q) => s.get(q.gid).state));
      const dot = tocLinks.get(pt.id)?.querySelector('.dot');
      if (dot) dot.className = `dot s-${agg}`;
    }
  }

  const article = h(
    'article',
    { class: 'kn' },
    page.intro ? h('div', { class: 'md kn-intro', html: md(page.intro) }) : null,
    sections.length ? sections : h('p', { class: 'muted' }, `This page has no knowledge points yet. Edit ${page.dir}/knowledge.md and start one with "## Title {#id}".`),
    page.questions.length
      ? h(
          'div',
          { class: 'kn-end' },
          h('a', { class: 'btn primary', href: `${pageHref}/quiz` }, icon('play'), `Practice ${plural(page.questions.length, 'question')}`),
        )
      : null,
  );

  body.append(h('div', { class: 'kn-layout' }, article, page.points.length > 1 ? toc : null));
  paintStates();

  // Highlight the contents entry while scrolling: the last knowledge point whose top is above 30% of the viewport; at the bottom, the last one
  let raf = 0;
  const spy = () => {
    raf = 0;
    if (!sections.length) return;
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    let current = sections[0];
    if (atBottom) current = sections[sections.length - 1];
    else for (const s of sections) if (s.getBoundingClientRect().top <= window.innerHeight * 0.3) current = s;
    for (const [id, a] of tocLinks) a.classList.toggle('active', id === current.dataset.kp);
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(spy);
  };
  if (page.points.length > 1) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }

  if (focusPoint) {
    requestAnimationFrame(() => {
      const el = document.getElementById(`kp-${focusPoint}`);
      if (el) {
        el.scrollIntoView({ block: 'start' });
        el.classList.add('flash');
      }
    });
  }

  const off = store.on('records', (p) => p === topic && paintStates());
  return {
    destroy() {
      off();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    },
  };
}

function quizTab(body, topic, page, pageHref) {
  if (!page.questions.length) {
    body.append(h('p', { class: 'muted' }, `This page has no questions yet. Add them in ${page.dir}/questions.json.`));
    return {};
  }
  const key = `${topic.id}:page:${page.id}`;
  let session = getSession(key);
  const sig = page.questions.map((q) => q.gid).join('|');
  if (!session || session.sig !== sig) {
    session = newSession(key, page.questions, { mode: 'page' });
    session.sig = sig;
  }
  return mountQuiz(body, topic, session, {
    restartAll: () => {
      const s = newSession(key, page.questions, { mode: 'page' });
      s.sig = sig;
      return s;
    },
    exit: { label: 'Back to knowledge points', href: pageHref },
  });
}
