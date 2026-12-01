# Figures

A knowledge point can show a figure: a small picture, static or interactive, in the middle of its text. This guide starts with the judgment (where a figure helps, and which kind), then gives the mechanics (the format, how to add a figure, how to check it).

It is guidance, not a rulebook. The examples show the reasoning; when a case doesn't fit them, decide by what would help someone learn the point.

## Where a figure helps

Most knowledge points don't need a figure: in a typical topic, expect only a small minority of them to have one. A figure tends to earn its place when the idea is, at heart, something you would draw on a whiteboard:

| The idea is… | Such as |
| --- | --- |
| A shape | How a function bends, saturates or gets clipped; an approximation next to the curve it approximates; a surface |
| Geometry | Vectors, projections and angles; a tangent line; a gradient standing perpendicular to a level curve |
| Structure: what connects to what, what sits where | The blocks of an architecture; where a normalization or a low-rank bypass is inserted; which heads share which keys; a tree of candidates; a table that maps one thing onto another |
| A process whose intermediate states matter | A window sliding over an input; a quantity shrinking step by step |
| A relationship you grasp by changing something | A temperature, a step size, a threshold |

A good sign is that the text is already describing a picture: "the two curves converge", "tangent to the constraint curve", "draw branches down from z".

A figure usually adds little to definitions and terminology, to lists of properties, advantages or risks, to comparisons across named attributes (a table does that better), to history and motivation, and to a procedure of a few steps (an ordered list does that). Be wary of a figure that would come out as words in boxes joined by arrows: unless the layout itself means something (containment, overlap, two separate channels, a path that is blocked next to one that is not), it is the text again, only harder to read. A conceptual topic can go many pages without a figure.

When in doubt, leave the figure out. A page with a few figures that matter reads better than one with a figure everywhere.

## Static or interactive

Start from a static figure, and make it interactive when the interaction teaches something a still picture can't. Most figures end up static.

**Static is usually enough** when one picture tells the whole story: a curve, a diagram of a structure, a geometric construction, a finished tree. Two things that look like they need interaction often don't:

- A process can often be shown by its result, or by a few snapshots side by side, without a player that steps through it. A beam search can be drawn as the finished tree, with the kept and the pruned candidates of every step marked.
- Several values of a parameter can often sit in one picture instead of behind a slider: level lines that cross, touch and miss a constraint curve; one panel for a positive value and one for a negative.

**Interaction tends to earn its place** when the insight lies in how the picture changes:

- a parameter with distinct regimes, where crossing a boundary changes the behavior (a factor below or above 1, a step size that crawls, converges, oscillates or diverges, a threshold that trades one error for another);
- an invariance, which has to be seen in several states to be believed (shifting both positions leaves the angle unchanged);
- a computation worth trying on inputs of one's own (drawing an image, choosing another kernel);
- a long computation that is easiest to follow one position at a time. This is the case for stepping through something: when following the order is the point.

Controls stay few (one slider or one choice is often enough), and the starting state already shows something worth seeing, so the figure says something before anyone touches it.

## Examples

How the choice might go for some typical knowledge points:

| A knowledge point about… | A fitting figure | Kind | Why |
| --- | --- | --- | --- |
| Convolution | A kernel sliding over an image | Interactive | The sum at each position is the point, and drawing one's own image shows what a kernel responds to |
| Vanishing gradients | An unrolled network, and the gradient that reaches each step | Interactive, one slider | Everything turns on whether a factor is below or above 1 |
| Sampling temperature | Bars of an example distribution | Interactive, one slider | Text can name two or three temperatures; a slider shows all of them |
| Rotary position embeddings | A query and a key turning on a circle | Interactive, two sliders | An invariance: the same relative position at different absolute positions |
| Gradient descent | Iterates on a parabola | Interactive, one slider | The learning rate has distinct regimes |
| A classifier's threshold | Histograms of scores, with the counts and metrics they give | Interactive, one slider | A trade-off set by a threshold |
| Activation functions | A small plot of each | Static | Shapes to compare; nothing to vary |
| A clipped objective | One panel per sign | Static | Two cases side by side say it all |
| Lagrange multipliers | Level lines that cross, touch and miss the constraint | Static | Several values at once replace a slider |
| The second derivatives test | A bowl, a dome and a saddle as surfaces | Static | Three shapes to recognize |
| Beam search | The finished search tree | Static | Every step is visible in the result |
| Where a normalization sits; a low-rank bypass; a block table | A block diagram | Static | The idea is where something sits, or what maps to what |
| Three conditions that are dangerous only together | Three overlapping circles | Static | The overlap is the idea |
| A context built from several messages | The whole context as one row of tokens | Static | Laying it out flat is the point |

And some cases that are usually better left without a figure:

- A method the text explains without working an example: the nodes and scores of its picture would have to be invented.
- A passage that describes the source's own picture (its colors, its layout): a figure drawn differently right below would contradict it, so the text would have to change first.
- Lists of attacks and defenses, comparisons of frameworks: tables and lists already carry them.

## What goes in a figure

- **One figure, one idea**, and only the picture and the text the picture needs: labels, captions, controls. No title, introduction or explanatory notes. Explanation belongs in the knowledge point, and the figure doesn't repeat it.
- **The knowledge point's own notation, terms and examples**: its symbols, its names for the steps, its numbers where it works an example out. A figure shouldn't teach more, or something else, than the text around it. For a book or course topic, the rest of an example the text only starts may come from the same source.
- **Nothing invented**: if there is no example to draw and none can be computed, there is probably no figure. Synthetic data is fine when it is plainly a made-up sample (scores of benign and harmful requests) and the text says so.
- **Correct by construction**: compute what is drawn from the formula or the algorithm instead of placing it by eye, check it against a case worked by hand, and make sure every setting of a control behaves the way the text says it should. A simple model that matches the text is better than a realistic one that surprises the reader: a simulated network can saturate and contradict the simple statement it was meant to show, where setting the quantity directly would not.
- **Readable without color or hovering**: the values that matter are printed on or beside the marks, and things are told apart by labels as well as by color.
- **Placed where it is needed**: in `knowledge.md`, right after the text it illustrates. A short sentence may introduce it (what it shows, or what to try); often the paragraph above already has.

## Format

A figure is a file `figures/<name>.html` in the page folder, shown where `knowledge.md` has this line of its own, starting at the left edge:

```markdown
![A 3×3 kernel sliding over an 8×8 image, followed by 2×2 max pooling](figures/convolution.html)
```

- The name is lowercase letters, digits and hyphens. The title in the square brackets says what the figure shows: screen readers read it, and it is displayed when the figure can't load.
- The file is an HTML fragment, not a whole document: an optional `<style>`, the markup (HTML or inline SVG) and an optional inline `<script>`. Leave out `<!doctype>`, `<html>`, `<head>` and `<body>`; the site wraps the fragment in a frame of its own and sizes the frame to the content.
- The frame is sandboxed and offline. Nothing may be loaded from outside the file: no fonts, stylesheets, scripts or images by address, no network requests, no storage, no access to the page around it. KaTeX is not available inside a figure; write symbols as plain characters, and subscripts with `<sub>` or, in SVG, a small `<tspan dy="3">`. Keep a figure under 64 KB (it travels to the phone with the topic).
- A static figure may still use a script to compute what it draws; "static" means it has no controls.

The site supplies the look, so a figure needs little CSS of its own:

| Provided | Use |
| --- | --- |
| `--text`, `--text-2`, `--text-3` | Primary, secondary and muted text |
| `--surface`, `--cell`, `--line` | The panel the figure sits on, an empty cell or track, a hairline |
| `--signal` | What is being computed or selected now |
| `--pos`, `--neg` | Positive and negative values, or a thing and the thing it is contrasted with (blue and orange); a single series uses `--pos` |
| `--font`, `--font-code` | The site's text and code fonts (turn ligatures off for code shown token by token) |
| `button`, `select`, `input` | Already styled; `.controls` lays a row of them out, `.cap` is a caption |
| `.panels` | A row of small pictures that wraps onto more lines when narrow |
| `svg`, `svg text` | An SVG scales down to the width available; its text is small secondary text, `.strong` primary, `.muted` muted |
| `.axis`, `.grid` | An axis or baseline; a gridline or other hairline |
| `.curve` | A line of data (blue); `.curve.neg` orange, `.curve.ref` a thinner gray reference line, `.curve.now` the highlight color |
| `.shape` | A filled box or node (neutral); `.shape.pos`, `.shape.neg`, `.shape.now`, `.shape.ink` in those colors |
| `.edge`, `.head` | A connector line and its arrowhead (draw the head as a small filled triangle) |

A few things that work well:

- **Color** shows data only: the thing itself in blue, what it is contrasted with in orange, context in gray, the current selection in the highlight color. Keep away from the site's state colors (red, amber, green: Weak, Fair, Mastered). Labels and numbers stay in the text colors, with the mark beside them carrying the color.
- **Width**: a figure has to fit a phone. The frame is between about 330px wide (a phone) and 760px (a wide desktop), and its content 32px narrower, with nothing scrolling sideways. The simplest way is to keep each picture at most about 290px wide and put several in `.panels`, so they sit side by side on a desktop and stack on a phone. A picture that needs more room can be drawn by its script in two layouts, wide and narrow (a search tree can run left to right on a desktop and top to bottom on a phone). Give an SVG a `viewBox` and `width` / `height` attributes; text inside it should stay at least about 10px after any scaling.
- **Height** should not jump while a control moves: reserve room for the longest label or number.
- **Equal scales on both axes** wherever angles, tangency or perpendicularity are the point.
- **Things that coincide** (a vector and its multiple, two equations of the same line) are drawn side by side or one dashed over the other, and starting values are chosen so that nothing hides something else.

`--check` reports a reference that is not on a line of its own, a missing file, a file nothing shows, and anything a figure may not contain.

## Adding a figure

1. Read the knowledge point and decide whether it needs a figure at all, then which kind. Say in a sentence what the picture shows; if that sentence is a list of facts, it is probably a table.
2. Write `figures/<name>.html`. A figure the site already has is the best reference for style and code.
3. Add the line to `knowledge.md` after the text it illustrates. Nothing else in the page changes: no ids, no questions, no mind map.
4. Run `python server.py --check`.
5. Look at it rendered (see below), fix what you see, and look again.

When a knowledge point's text changes later (its notation, the numbers of an example), update its figure to match; when a knowledge point is removed, remove its figures too.

## Checking a figure

`--check` validates only the format. A figure also has to be looked at, at a phone width and at a desktop width, with every control tried: labels that overlap or get clipped, a picture that is cramped, and a value that is wrong at one end of a slider only show up rendered.

- In the site: open the page's Learn tab in a browser, at a desktop width and at about 360px.
- Without a browser at hand: take a screenshot with a headless browser (Chrome or Edge with `--headless --screenshot`).
- A figure runs in a sandboxed frame, so its DOM can't be read from the page. [site-code.md](site-code.md) says how to load one where it can be measured and its controls driven from a script, which is the way to check every setting of a slider against values computed separately.
