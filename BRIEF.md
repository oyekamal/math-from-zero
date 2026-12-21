# Lesson author brief

You write lessons for "Math From Zero": an interactive course that takes an adult from zero to the math inside AI models. The learner drags a drawing, predicts, then solves. Read these files first, fully:

- `site/lessons/core.js`  four finished lessons. This is the quality bar and the exact shape. Copy its style.
- `site/engines.js`  the drawing engines and their state (read the comment above `plot` and `bars`).
- `site/check.mjs`  the gate your file must pass.

You own exactly ONE file, `site/lessons/<letter>.js`. Edit no other file. It must `export default [lesson, lesson, ...]`. Import helpers with `import { fmt, clamp, handle, arrowDefs, C } from '../engines.js';`.

## Lesson shape

```js
{ id, part, title, mins, level: 'Beginner'|'Core', engine, blurb, learn: [3-5 short lines],
  base: {...},                 // engine state shared by all steps
  fix: s => {...},             // optional: repair state after every change (clamp, renormalise)
  stats: s => [['LABEL', value], ...],   // 2-4 live readouts above the drawing; ALWAYS computed from s
  steps: [ ... ] }
```
`id` and `part` are given to you; use them exactly. State for a step is `{...base, ...step.set}` (not cumulative).

A step: `{ t, tag, body, key?, changed?, set?, controls?, actions?, goal?, goalText?, sol?, predict?, quiz? }`
- `t` title, at most 34 characters. `body` is HTML `<p>` paragraphs: 1 to 3 short ones.
- `tag: 'IDEA'` explains while the drawing shows it. Give most IDEA steps a `key` (one sentence to remember).
- `tag: 'TRY IT'` needs `goal: s => boolean`, `goalText`, and `sol` (a state patch that meets the goal; the gate checks the goal is false at start and true with `sol`). The goal must be reachable by dragging a handle or moving a control that the step shows. Mind the snap size.
- `tag: 'PREDICT'` needs `predict: { options: [3 strings], answer: index, reveal: {state patch that shows the answer}, why }`. The drawing must NOT show the answer before the reveal. Make wrong options the mistakes a beginner really makes.
- Last step: `tag: 'CHECK'` with `quiz: () => [{q, a}, {q, a}, {q, a}]`. Use random numbers, and compute every `a` in code from those numbers. `a` is a number; the learner types it (tolerance 0.01), so ask only for answers that are whole numbers or have at most 2 decimals.
- `controls: [[stateKey, label, min, max, step]]` gives sliders. `actions: [[label, s => patch]]` gives buttons (use for "take one step", "roll again", "add a sample").
- `changed: [...]` lists what is new in the drawing on this step, when something is.

Each lesson: 8 to 10 steps, with at least 2 TRY IT and 2 PREDICT, ending in CHECK. Order: start concrete, one new idea per step, and put a PREDICT before the idea it reveals.

## Engines

- `'numberLine'`, `'fractionBar'`, `'gridMap'`: see core.js for use.
- `'plot'`: x-y axes. Curves `f(x, s)`, parametric curves `{p:(t,s)=>[x,y], t:[t0,t1]}`, filled area under a curve, polygons, line segments (with `{arrow:true}` they are vectors), dots, text, and draggable handles. A handle `{id:'a', c:'g', on: f}` rides the curve f and its position is `s.ax`; without `on` it moves freely and its position is `s.ax, s.ay` (limit with `ax:'x'` or `ax:'y'`). You MUST put start values (`ax`, `ay`) in base or set. Use `square:true` when angles or lengths must look true (circles, vectors); then give only `x:[min,max]`. `draw` and handle `on` are functions inside state, which is fine.
- `'bars'`: a bar chart with draggable bar tops: `vals`, `labels`, `max`, `snap`, `cols`, `lock:true` for no dragging, `vals2` for a dashed comparison outline. To keep probabilities summing to 1, renormalise in `fix`.
- Custom: if no engine fits, set `engine` to your own object `{ vb: '0 0 800 440', render(s) -> svg string, drag(id, pt, s) -> patch, key(id, key, s) -> patch }` defined in your file. Draw with plain SVG; make draggable things with `handle(id, x, y, fillColour, ariaLabel, valueText)`. Colours: ink `#1d1b18`, fills `#b9dba0 #f3c88d #a9c6ee #cfc0ee #f2aaa2 #f6e2a0`, paper `#fbf6ee`; text classes `tick`, `lbl`, `val`. Keep text at least 14px in the 800-wide viewBox. Prefer an existing engine; write a custom one only when the idea truly needs its own picture (a balance scale, a unit circle with a wave, a small network, a heat-map grid).

Colour meaning inside one lesson must stay fixed (if green is the input, it is the input on every step).

## Teaching rules

- The learner is an adult who forgot school math. Never use a term before a step has explained it. Lessons earlier in the course can be assumed (course order is in `site/lessons.js`).
- Every claim must be true, and every number in the text must match what the drawing shows at that step. Compute, do not guess: if the body says "the slope is 2", the state must make it 2.
- Show first, name second. Introduce a symbol only after the idea, and say how to read it aloud.
- In each lesson, one step (usually the last IDEA) says in one or two plain sentences where this shows up inside an AI model. Be accurate; do not oversell.
- `mins` = roughly 1 minute per step.

## Writing rules

Plain English for readers whose first language may not be English. Short sentences, active voice, present tense. Common words. One idea per sentence. No idioms, no jokes that need culture, no exclamation marks, no em dashes, no "simply", "just", "obviously", "basically". Use the true minus sign `−` in text, and `×` and `÷`. Fractions in HTML: `<span class="fr"><b>3</b><i>4</i></span>`. Bold a term once, where it is defined.

## Gate (must pass before you finish)

Run from `site/`: `node check.mjs <letter>`. Fix every FAIL. It checks shape, that every step renders with no NaN/undefined, that each `sol` meets its goal, that controls and actions do not break the drawing, and that quiz answers are finite numbers.

Then re-read each lesson once as the learner and fix: any step where the drawing does not show what the text says, any TRY IT that cannot be done with the handles on screen, any drawing where things would overlap or fall outside the axes.

Your final message: the list of lesson ids written, the gate's last line, and anything you are unsure is mathematically or visually right. Nothing else.
