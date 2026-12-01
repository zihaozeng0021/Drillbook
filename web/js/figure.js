// Figures inside knowledge points
//
// A figure is an HTML fragment kept with its page (pages/<page>/figures/<name>.html). A knowledge point shows it with a
// line of its own, ![title](figures/<name>.html). The server sends the fragments along with the page (page.figures),
// md.js leaves a placeholder where the line was, and mountFigures() swaps the placeholder for a frame.
// · The frame is sandboxed without allow-same-origin and carries its own content security policy: a figure can't
//   reach the page around it (answer records, notes) and can't load anything from the network
// · The site supplies the document around the fragment: colors, type and controls that match the site, and a script
//   that reports the content height, so the frame is always exactly as tall as the figure
// · It works the same in the phone app, where the fragments arrive inside the synced topic

const FRAME_CSS = `
:root {
  color-scheme: dark;
  --surface: #0a111e;
  --cell: #172337;
  --line: #2c3e5c;
  --text: #e3eaf4;
  --text-2: #9aabc5;
  --text-3: #66799b;
  --signal: #8ec5ff;
  --on-signal: #08162a;
  --pos: #3987e5;
  --neg: #d95926;
  --font: "Segoe UI Variable Text", "Segoe UI", "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC",
    "Hiragino Sans GB", "Noto Sans CJK SC", "Noto Sans SC", system-ui, sans-serif;
  --font-code: "Cascadia Code", "Cascadia Mono", "JetBrains Mono", Consolas, "SF Mono", Menlo, monospace;
}
*, *::before, *::after { box-sizing: border-box; }
html { overflow: hidden; -webkit-text-size-adjust: 100%; }
body {
  margin: 0;
  background: transparent;
  color: var(--text);
  font: 13px/1.5 var(--font);
  -webkit-font-smoothing: antialiased;
}
#figure { padding: 16px; overflow-x: auto; }
button, select, input { font: inherit; color: inherit; }
button, select, input[type="text"] {
  min-height: 34px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--cell);
}
button, select { cursor: pointer; }
button:hover, select:hover { border-color: var(--text-3); }
input[type="range"] { accent-color: var(--signal); }
:focus-visible { outline: 2px solid var(--signal); outline-offset: 2px; }
.cap { color: var(--text-2); font-size: 12px; }
.controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; }
.panels { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 14px 24px; }
svg { display: block; max-width: 100%; height: auto; overflow: visible; }
svg text { fill: var(--text-2); font-size: 11px; font-variant-numeric: tabular-nums; }
svg text.strong { fill: var(--text); }
svg text.muted { fill: var(--text-3); }
.axis { fill: none; stroke: var(--text-3); stroke-width: 1; }
.grid { fill: none; stroke: var(--line); stroke-width: 1; }
.curve { fill: none; stroke: var(--pos); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.curve.neg { stroke: var(--neg); }
.curve.ref { stroke: var(--text-3); stroke-width: 1.5; }
.curve.now { stroke: var(--signal); }
.shape { fill: var(--cell); }
.shape.pos { fill: var(--pos); }
.shape.neg { fill: var(--neg); }
.shape.now { fill: var(--signal); }
.shape.ink { fill: var(--text-2); }
.edge { fill: none; stroke: var(--text-3); stroke-width: 1.5; }
.head { fill: var(--text-3); }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
`;

// Runs before the figure: the phone app's native interface is none of a figure's business, and a script error
// inside the frame is passed on so that it shows up in the page's console
const FRAME_BEFORE = `try { Object.defineProperty(window, 'DrillbookNative', { value: undefined }); } catch (e) {}
addEventListener('error', (e) => parent.postMessage({ drillbookFigureError: String(e.message || e.type) }, '*'));`;

// Runs after the figure: tells the page how tall the content is, now and whenever it changes
const FRAME_AFTER = `(() => {
  const root = document.getElementById('figure');
  let sent = 0;
  const report = () => {
    const height = Math.ceil(root.getBoundingClientRect().height);
    if (height !== sent) parent.postMessage({ drillbookFigureHeight: (sent = height) }, '*');
  };
  new ResizeObserver(report).observe(root);
  report();
})();`;

const MAX_HEIGHT = 2400;

// The height each figure last reported at the current window width, so a figure shown again starts at its real size
const heights = new Map();
const heightKey = (fragment) => `${window.innerWidth}\n${fragment}`;

// The whole document shown in the frame. Exported for testing: a figure's DOM can't be read through the sandbox,
// but this document loaded into a frame without the sandbox attribute can be measured and clicked from outside
export function frameDocument(fragment) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">
<style>${FRAME_CSS}</style>
<script>${FRAME_BEFORE}</script>
</head>
<body>
<div id="figure">
${fragment}
</div>
<script>${FRAME_AFTER}</script>
</body>
</html>`;
}

// Replaces the figure placeholders under root with the figures themselves. figures is the page's { name: fragment };
// a placeholder with no matching figure keeps showing its title. Safe to call more than once on the same element.
export function mountFigures(root, figures) {
  if (!figures) return;
  for (const box of root.querySelectorAll('.figure[data-figure]')) {
    const fragment = figures[box.dataset.figure];
    if (box.classList.contains('on') || typeof fragment !== 'string') continue;
    const frame = document.createElement('iframe');
    frame.className = 'figure-frame';
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.title = box.dataset.title || 'Figure';
    frame.srcdoc = frameDocument(fragment);
    frame.figureSource = fragment;
    frame.figureName = box.dataset.figure;
    const known = heights.get(heightKey(fragment));
    if (known) frame.style.height = `${known}px`;
    box.classList.add('on');
    box.replaceChildren(frame);
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('message', (e) => {
    const reported = e.data?.drillbookFigureHeight;
    const failed = e.data?.drillbookFigureError;
    if (!(typeof reported === 'number' && reported > 0) && typeof failed !== 'string') return;
    for (const frame of document.querySelectorAll('iframe.figure-frame')) {
      if (frame.contentWindow !== e.source) continue;
      if (typeof failed === 'string') {
        console.error(`Figure "${frame.figureName}": ${failed.slice(0, 300)}`);
      } else {
        const height = Math.min(Math.ceil(reported), MAX_HEIGHT);
        frame.style.height = `${height}px`;
        heights.set(heightKey(frame.figureSource), height);
      }
      return;
    }
  });
}
