// Part 6, Linear algebra (core lessons 1-3 and 5-10). `matrix-moves-space` lives in core.js.
import { fmt, plot, gridMap } from '../engines.js';

const R = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const tup = (x, y) => `(${fmt(x)}, ${fmt(y)})`;
const par = v => (v < 0 ? `(${fmt(v)})` : fmt(v));
const mx = (a, b, c, d) => `<span class="mx"><b>${fmt(a)}</b><b>${fmt(b)}</b><b>${fmt(c)}</b><b>${fmt(d)}</b></span>`;
const mxl = (a, b, c, d) => `<span class="mx"><b>${a}</b><b>${b}</b><b>${c}</b><b>${d}</b></span>`;
const sgn = v => (v < 0 ? -1 : 1);
const cl = v => Math.round(v * 1e6) / 1e6 + 0; // tidy float noise and negative zero

/* ---------- shared grid helpers (same drawing constants as engines.js gridMap) ---------- */
const OX = 400, OY = 250, U = 56;
const HOUSE = [[0, 0], [2, 0], [2, 1.5], [1, 2.5], [0, 1.5]];
const gridPlus = overlay => ({
  vb: '0 0 800 460',
  render: s => gridMap.render(s) + overlay(s),
  drag: (id, pt, s) => gridMap.drag(id, pt, s),
  key: (id, k, s) => gridMap.key(id, k, s),
});
// A = [a, b, c, d] applied AFTER the current matrix: result = A x current
const mulPatch = (A, s) => ({
  a: cl(A[0] * s.a + A[1] * s.c), b: cl(A[0] * s.b + A[1] * s.d),
  c: cl(A[2] * s.a + A[3] * s.c), d: cl(A[2] * s.b + A[3] * s.d),
});
const dt = s => s.a * s.d - s.b * s.c;
const invOf = s => { const D = dt(s); return Math.abs(D) < 1e-9 ? null : [s.d / D, -s.b / D, -s.c / D, s.a / D]; };
const TURN = [0, -1, 1, 0], SHEAR = [1, 1, 0, 1];

/* =====================================================================
   1. VECTORS
   green = arrow a, orange = arrow b, blue = results (a + b, k x a)
   ===================================================================== */
const HA = { id: 'a', c: 'g', name: 'tip of arrow a', snap: 1 };
const HB = { id: 'b', c: 'o', name: 'tip of arrow b', snap: 1 };
const WORDS = [['cat', 3, 2], ['dog', 3, 1], ['car', -1, 2]];

const vectorsLesson = {
  id: 'vectors', part: 6, title: 'Vectors', mins: 10, level: 'Core', engine: 'plot',
  blurb: 'An arrow and a list of numbers are the same thing. You can add arrows, stretch them and flip them.',
  learn: ['An arrow is a list of numbers', 'Adding arrows: put them tip to tail', 'Multiplying stretches, shrinks or flips an arrow', 'A model stores a word as a long list of numbers'],
  base: {
    x: [-6, 6], square: true, snap: 1, handles: [HA], ax: 3, ay: 2, bx: null, by: null,
    draw: s => {
      const g = [], t = [], dots = [];
      if (s.words) {
        for (const [w, x, y] of WORDS) { g.push([0, 0, x, y, 'p', { arrow: true }]); t.push([x, y + .45, w, 'p']); }
        return { segs: g, texts: t };
      }
      if (s.target) dots.push([s.target[0], s.target[1], 'r', 'goal']);
      if (s.k != null) {
        g.push([0, 0, s.k * s.ax, s.k * s.ay, 'b', { arrow: true }]);
        t.push([s.k * s.ax, s.k * s.ay - .55, 'k × a', 'b']);
      }
      if (s.bx != null) {
        if (s.showSum) {
          g.push([0, 0, s.bx, s.by, 'o', { arrow: true, dash: true }]);
          g.push([s.ax, s.ay, s.ax + s.bx, s.ay + s.by, 'o', { arrow: true }]);
          g.push([0, 0, s.ax + s.bx, s.ay + s.by, 'b', { arrow: true }]);
          t.push([s.ax + s.bx, s.ay + s.by + .45, 'a + b', 'b']);
        } else g.push([0, 0, s.bx, s.by, 'o', { arrow: true }]);
        t.push([s.bx, s.by + .45, 'b', 'o']);
      }
      g.push([0, 0, s.ax, s.ay, 'g', { arrow: true }]);
      t.push([s.ax, s.ay + .45, 'a', 'g']);
      return { segs: g, texts: t, dots };
    },
  },
  stats: s => {
    if (s.words) return WORDS.map(([w, x, y]) => [`"${w}"`, tup(x, y)]);
    const o = [['ARROW a', tup(s.ax, s.ay)]];
    if (s.k != null) o.push(['k', fmt(s.k)], ['k × a', tup(s.k * s.ax, s.k * s.ay)]);
    if (s.bx != null) {
      o.push(['ARROW b', tup(s.bx, s.by)]);
      if (s.showSum) o.push(['a + b', tup(s.ax + s.bx, s.ay + s.by)]);
    }
    return o;
  },
  steps: [
    { t: 'An arrow is two numbers', tag: 'IDEA', set: { ax: 3, ay: 2 },
      body: `<p>Look at the green arrow. It starts at the centre of the grid, (0, 0). Its tip is 3 steps right and 2 steps up.</p><p>Those two numbers, 3 and 2, describe the arrow completely. We write it (3, 2). An arrow described by a list of numbers is a <b>vector</b>.</p><p>Drag the tip and watch the numbers change.</p>`,
      key: 'A vector is an arrow, and an arrow is a list of numbers: how far right, how far up.' },
    { t: 'Make (−2, 3)', tag: 'TRY IT', set: { ax: 3, ay: 2 }, goal: s => s.ax === -2 && s.ay === 3, sol: { ax: -2, ay: 3 }, goalText: 'Drag the tip so the arrow is (−2, 3).',
      body: `<p>A negative first number means left. A positive second number means up.</p>` },
    { t: 'Walk one arrow, then the other', tag: 'PREDICT', set: { ax: 3, ay: 1, bx: 1, by: 2, handles: [] },
      body: `<p>Green arrow a is (3, 1). Orange arrow b is (1, 2).</p><p>Walk along a. Then, from where you stand, walk along b. Where do you end up, counted from the centre?</p>`,
      predict: { options: ['(3, 2)', '(4, 3)', '(4, 1)'], answer: 1, reveal: { showSum: true },
        why: 'You moved 3 + 1 = 4 steps right and 1 + 2 = 3 steps up. You end at (4, 3). Walking one arrow after the other is called adding them.' } },
    { t: 'Adding arrows', tag: 'IDEA', set: { ax: 3, ay: 1, bx: 1, by: 2, showSum: true, handles: [HA, HB] },
      body: `<p>Slide b so its tail sits on the tip of a. The blue arrow from the centre to the end is the sum <b>a + b</b>.</p><p>You do not need the picture to find it. Add the first numbers, then add the second numbers: (3 + 1, 1 + 2) = (4, 3).</p><p>Drag either tip. The dashed orange arrow is b in its first place.</p>`,
      key: 'a + b: add the first numbers together, add the second numbers together.', changed: ['Orange b slides to the tip of a', 'Blue arrow: the sum a + b'] },
    { t: 'Reach the red dot', tag: 'TRY IT', set: { ax: 2, ay: 2, bx: 1, by: 1, showSum: true, target: [5, 1], handles: [HB] },
      goal: s => s.ax + s.bx === 5 && s.ay + s.by === 1, sol: { bx: 3, by: -1 }, goalText: 'Drag the tip of b so that a + b ends on the red dot (5, 1).',
      body: `<p>Arrow a stays at (2, 2). Choose b so that the sum lands on the dot.</p><p>Ask: what must I add to (2, 2) to get (5, 1)?</p>` },
    { t: 'Multiply by −2', tag: 'PREDICT', set: { ax: 2, ay: 1, handles: [] },
      body: `<p>You can also multiply an arrow by a plain number. Take a = (2, 1) and multiply it by −2.</p><p>What does the arrow do?</p>`,
      predict: { options: ['Twice as long, same direction', 'Twice as long, pointing the opposite way', 'Same length, pointing the opposite way'], answer: 1, reveal: { k: -2 },
        why: 'Multiplying by 2 doubles the length. The minus sign flips the arrow through the centre. So you get (−4, −2): twice as long, pointing back.' } },
    { t: 'Stretch, shrink, flip', tag: 'IDEA', set: { ax: 2, ay: 1, k: 2, handles: [] }, controls: [['k', 'multiply by', -2, 2.5, .5]],
      body: `<p>To multiply an arrow by a number <b>k</b>, multiply each part by k. With k = 2, a = (2, 1) becomes (4, 2): the same direction, twice as long.</p><p>Move the slider. Between 0 and 1 the arrow shrinks. At 0 it is a dot. Below 0 it flips to the other side of the centre.</p>`,
      key: 'k × a: multiply each part by k. Big k stretches, small k shrinks, negative k flips.', changed: ['Blue arrow: k × a'] },
    { t: 'Shrink it and flip it', tag: 'TRY IT', set: { ax: 4, ay: 2, k: 1, target: [-2, -1], handles: [] }, controls: [['k', 'multiply by', -1, 1, .5]],
      goal: s => s.k === -.5, sol: { k: -.5 }, goalText: 'Move the slider so k × a ends on the red dot (−2, −1).',
      body: `<p>You want an arrow half as long that points the other way.</p>` },
    { t: 'A word is a long list', tag: 'IDEA', set: { words: true, handles: [] },
      body: `<p>A language model stores every word as a vector: a list of numbers, often hundreds or thousands long. The lists are learned during training, not typed in.</p><p>Here the lists have only two numbers, so we can draw them. These three are made up. Words with similar meaning get arrows that point nearly the same way: "cat" and "dog" here, but not "car".</p><p>Adding and multiplying work the same on a list of 1,000 numbers as on two.</p>`,
      key: 'In a model, a word is a vector. Similar words get arrows that point nearly the same way.', changed: ['Three word arrows'] },
    { t: 'Check yourself', tag: 'CHECK', set: { ax: 3, ay: 1, bx: 1, by: 2, showSum: true, handles: [HA, HB] },
      body: `<p>Three fresh questions. Drag the arrows to help. Two right and the lesson is done.</p>`,
      quiz: () => { const p = R(-4, 4), q = R(-3, 3), r = R(-4, 4), t = R(-3, 3), k = [-3, -2, 2, 3, 4][R(0, 4)], x = R(-3, 3), y = R(-3, 3);
        return [{ q: `a = ${tup(p, q)} and b = ${tup(r, t)}. The first number of a + b is?`, a: p + r },
          { q: `With the same a and b, the second number of a + b is?`, a: q + t },
          { q: `${fmt(k)} × ${tup(x, y)}. The second number of the result is?`, a: k * y }]; } },
  ],
};

/* =====================================================================
   2. DOT PRODUCT
   green = a, orange = b, blue = the shadow of b on a
   ===================================================================== */
const dotOf = s => s.ax * s.bx + s.ay * s.by;
const dotLesson = {
  id: 'dot-product', part: 6, title: 'Dot Product', mins: 9, level: 'Core', engine: 'plot',
  blurb: 'Multiply the matching parts of two arrows and add. One number tells you how much they point the same way.',
  learn: ['Multiply matching parts, then add', 'Positive: same way. Zero: right angle. Negative: opposite way', 'The shadow of one arrow on the other', 'Neurons and attention are made of dot products'],
  base: {
    x: [-6, 6], square: true, snap: 1, handles: [HA, HB], ax: 3, ay: 1, bx: 2, by: 2,
    draw: s => {
      const g = [], t = [];
      if (s.shadow) {
        const n2 = s.ax * s.ax + s.ay * s.ay;
        if (n2 > 0) {
          const f = dotOf(s) / n2, px = f * s.ax, py = f * s.ay, L = 30 / Math.sqrt(n2);
          g.push([-s.ax * L, -s.ay * L, s.ax * L, s.ay * L, 'mut', { dash: true, w: 2 }]);
          g.push([s.bx, s.by, px, py, 'mut', { dash: true }]);
          g.push([0, 0, px, py, 'b', { w: 8 }]);
          t.push([px - .3, py - .95, 'shadow', 'b']);
        }
      }
      g.push([0, 0, s.bx, s.by, 'o', { arrow: true }]);
      g.push([0, 0, s.ax, s.ay, 'g', { arrow: true }]);
      t.push([s.ax, s.ay + .45, 'a', 'g'], [s.bx, s.by + .45, 'b', 'o']);
      return { segs: g, texts: t };
    },
  },
  stats: s => {
    const d = dotOf(s);
    if (s.shadow) {
      const n = Math.hypot(s.ax, s.ay), sh = n ? d / n : 0;
      return [['LENGTH OF a', fmt(n)], ['SHADOW OF b ON a', fmt(sh)], ['LENGTH × SHADOW', fmt(n * sh)], ['DOT PRODUCT a · b', fmt(d)]];
    }
    const o = [['DOT PRODUCT a · b', s.hide ? '?' : fmt(d)], ['WORKING', s.hide ? '?' : `${fmt(s.ax)} × ${par(s.bx)} + ${fmt(s.ay)} × ${par(s.by)}`]];
    if (s.meaning) o.push(['MEANING', d > 0 ? 'same way' : d < 0 ? 'opposite way' : 'right angle']);
    else o.push(['ARROW a', tup(s.ax, s.ay)], ['ARROW b', tup(s.bx, s.by)]);
    return o;
  },
  steps: [
    { t: 'Multiply the parts, then add', tag: 'IDEA', set: { ax: 3, ay: 1, bx: 2, by: 2 },
      body: `<p>Take two arrows, a = (3, 1) and b = (2, 2). Multiply the first numbers: 3 × 2 = 6. Multiply the second numbers: 1 × 2 = 2. Add: 6 + 2 = 8.</p><p>The answer is one plain number, not an arrow. It is the <b>dot product</b>, written a · b and read "a dot b".</p><p>Drag either tip and watch the working change.</p>`,
      key: 'a · b = (first × first) + (second × second). The result is a single number.' },
    { t: 'Make the dot product 10', tag: 'TRY IT', set: { ax: 2, ay: 1, bx: 1, by: 1, handles: [HB] },
      goal: s => dotOf(s) === 10, sol: { bx: 4, by: 2 }, goalText: 'Drag the tip of b so that a · b = 10.',
      body: `<p>Arrow a stays at (2, 1). Check your working at the top as you drag.</p>` },
    { t: 'Two arrows at a right angle', tag: 'PREDICT', set: { ax: 2, ay: 1, bx: -1, by: 2, handles: [], hide: true },
      body: `<p>Here a = (2, 1) and b = (−1, 2). They meet at a right angle, like the corner of a page.</p><p>What is a · b?</p>`,
      predict: { options: ['Positive, because both arrows point up', 'Zero', 'Negative, because b points left'], answer: 1, reveal: { hide: false },
        why: '(2 × −1) + (1 × 2) = −2 + 2 = 0. At a right angle the two arrows share no direction at all. What one gains going right, the other loses going up.' } },
    { t: 'Same way, across, opposite', tag: 'IDEA', set: { ax: 3, ay: 1, bx: 2, by: 2, meaning: true, handles: [HB] },
      body: `<p>Drag b around a. Watch the sign of a · b.</p><p>When the arrows point the same general way, the dot product is <b>positive</b>. At a right angle it is <b>zero</b>. When they point opposite ways it is <b>negative</b>.</p>`,
      key: 'Positive: same way. Zero: right angle. Negative: opposite way.', changed: ['A MEANING readout at the top'] },
    { t: 'Find a right angle', tag: 'TRY IT', set: { ax: 2, ay: 3, bx: 3, by: 3, meaning: true, handles: [HB] },
      goal: s => dotOf(s) === 0 && (s.bx !== 0 || s.by !== 0), sol: { bx: 3, by: -2 }, goalText: 'Drag the tip of b so that a · b = 0. Not the zero arrow.',
      body: `<p>Arrow a is (2, 3). Find an arrow b at a right angle to it.</p>` },
    { t: 'The shadow of b on a', tag: 'IDEA', set: { ax: 4, ay: 3, bx: 3, by: 1, shadow: true, handles: [HA, HB] },
      body: `<p>Shine a light straight down onto the line of a, from the side. The arrow b leaves a <b>shadow</b> on that line. The shadow is the blue segment.</p><p>The dot product is (how long a is) × (how long the shadow is). Here a is 5 long and the shadow is 3 long: 5 × 3 = 15. The parts give the same: 4 × 3 + 3 × 1 = 15.</p><p>If b points back against a, the shadow counts as negative.</p>`,
      key: 'a · b = (length of a) × (length of the shadow of b on a). The next lesson shows how to measure length.', changed: ['Blue shadow of b on the line of a', 'Dashed drop line from the tip of b'] },
    { t: 'Turn b around', tag: 'PREDICT', set: { ax: 3, ay: 1, bx: 2, by: 1, meaning: true, handles: [] },
      body: `<p>Now a · b = 3 × 2 + 1 × 1 = 7.</p><p>Turn b around so that it points the opposite way: b = (−2, −1). What is the new dot product?</p>`,
      predict: { options: ['7', '0', '−7'], answer: 2, reveal: { bx: -2, by: -1 },
        why: '3 × (−2) + 1 × (−1) = −6 − 1 = −7. Flipping an arrow flips the sign of the dot product and keeps its size.' } },
    { t: 'Where models use it', tag: 'IDEA', set: { ax: 3, ay: 1, bx: 2, by: 2, handles: [HA, HB] },
      body: `<p>Every artificial neuron computes a dot product: multiply each input by its weight and add. That is a · b with a as the inputs and b as the weights.</p><p>Attention in a language model also scores two words with a dot product. A big positive score means the words matter to each other.</p>`,
      key: 'A neuron adds up (input × weight). That sum is a dot product. Attention scores are dot products too.' },
    { t: 'Check yourself', tag: 'CHECK', set: { ax: 3, ay: 1, bx: 2, by: 2, handles: [HA, HB] },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const p = R(-3, 3), q = R(-3, 3), r = R(-3, 3), t = R(-3, 3), u = [R(1, 3), R(-3, 3), R(1, 3)], w = [R(-3, 3), R(1, 3), R(-3, 3)], m = R(1, 3), n = R(1, 3), k = R(1, 3);
        return [{ q: `${tup(p, q)} · ${tup(r, t)} =`, a: p * r + q * t },
          { q: `Three numbers work the same way: (${u.map(fmt).join(', ')}) · (${w.map(fmt).join(', ')}) =`, a: u[0] * w[0] + u[1] * w[1] + u[2] * w[2] },
          { q: `Two arrows at a right angle have dot product 0. (${m}, ${n}) · (x, ${m * k}) = 0. What is x?`, a: -n * k }]; } },
  ],
};

/* =====================================================================
   3. NORMS
   green = arrow v, orange = the grid walk (L1), blue = circle of length 1 (L2)
   ===================================================================== */
const HV = { id: 'v', c: 'g', name: 'tip of arrow v' };
const normsLesson = {
  id: 'norms', part: 6, title: 'Norms', mins: 9, level: 'Core', engine: 'plot',
  blurb: 'How long is an arrow? There is more than one honest answer, and each one is useful.',
  learn: ['Length by Pythagoras (the L2 norm)', 'Length by walking the grid (the L1 norm)', 'All arrows of length 1: a circle or a diamond', 'Cosine similarity compares directions'],
  base: {
    x: [-8, 8], square: true, snap: 1, handles: [HV], vx: 3, vy: 4, ax: 2, ay: 1, bx: 1, by: 2,
    draw: s => {
      const { vx, vy } = s, g = [], t = [], curves = [], dots = [];
      if (s.circle) curves.push({ p: a => [Math.cos(a), Math.sin(a)], t: [0, 2 * Math.PI], c: 'b', w: 4 });
      if (s.diamond) for (const q of [[1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1], [0, -1, 1, 0]]) g.push([...q, 'o', { w: 4 }]);
      if (s.cos) {
        const la = Math.hypot(s.ax, s.ay), lb = Math.hypot(s.bx, s.by);
        if (la) { g.push([0, 0, s.ax / la, s.ay / la, 'g', { w: 8, dash: true }]); dots.push([s.ax / la, s.ay / la, 'g']); }
        if (lb) { g.push([0, 0, s.bx / lb, s.by / lb, 'o', { w: 8, dash: true }]); dots.push([s.bx / lb, s.by / lb, 'o']); }
        g.push([0, 0, s.bx, s.by, 'o', { arrow: true }], [0, 0, s.ax, s.ay, 'g', { arrow: true }]);
        t.push([s.ax, s.ay + .3, 'a', 'g'], [s.bx, s.by + .3, 'b', 'o']);
        return { curves, segs: g, texts: t, dots };
      }
      if (s.path) g.push([0, 0, vx, 0, 'o', { w: 6 }], [vx, 0, vx, vy, 'o', { w: 6 }]);
      if (s.legs) g.push([0, 0, vx, 0, 'mut', { dash: true, w: 3 }], [vx, 0, vx, vy, 'mut', { dash: true, w: 3 }]);
      if (s.legs || s.path) t.push([vx / 2, -sgn(vy) * .55, fmt(Math.abs(vx)), 'mut'], [vx + sgn(vx) * .55, vy / 2, fmt(Math.abs(vy)), 'mut']);
      g.push([0, 0, vx, vy, 'g', { arrow: true }]);
      t.push([vx, vy + .4, 'v', 'g']);
      return { curves, segs: g, texts: t, dots };
    },
  },
  stats: s => {
    if (s.cos) {
      const la = Math.hypot(s.ax, s.ay) || 1, lb = Math.hypot(s.bx, s.by) || 1, ux = s.ax / la, uy = s.ay / la, wx = s.bx / lb, wy = s.by / lb;
      return [['a SHRUNK TO LENGTH 1', tup(ux, uy)], ['b SHRUNK TO LENGTH 1', tup(wx, wy)], ['COSINE SIMILARITY', fmt(ux * wx + uy * wy)]];
    }
    const L2 = Math.hypot(s.vx, s.vy), L1 = Math.abs(s.vx) + Math.abs(s.vy);
    if (s.mode === 'pyth') return [['ARROW v', tup(s.vx, s.vy)], ['x² + y²', fmt(s.vx * s.vx + s.vy * s.vy)], ['LENGTH √(x² + y²)', fmt(L2)]];
    const o = [['ARROW v', tup(s.vx, s.vy)], ['L2 LENGTH (STRAIGHT)', fmt(L2)]];
    if (s.showL1) o.push(['L1 LENGTH (GRID WALK)', fmt(L1)]);
    return o;
  },
  steps: [
    { t: 'Length by Pythagoras', tag: 'IDEA', set: { vx: 3, vy: 4, mode: 'pyth', legs: true },
      body: `<p>The arrow v = (3, 4) goes 3 right and 4 up. Together with the dashed sides it makes a triangle with a right angle.</p><p>Pythagoras says: the long side squared equals the sum of the other two squared. So the length is √(3 × 3 + 4 × 4) = √25 = 5. The square root of 25 is the number that gives 25 when multiplied by itself.</p><p>The length of a vector has a name: its <b>norm</b>. This kind is the <b>L2 norm</b>, because of the squares.</p>`,
      key: 'Length of (x, y) = √(x² + y²). It is the straight-line distance from the centre to the tip.', changed: ['Dashed sides of the right-angled triangle'] },
    { t: 'Make the length 5', tag: 'TRY IT', set: { vx: 1, vy: 1, mode: 'pyth', legs: true },
      goal: s => s.vx * s.vx + s.vy * s.vy === 25, sol: { vx: 4, vy: 3 }, goalText: 'Drag the tip so the length is exactly 5.',
      body: `<p>Watch x² + y² at the top. You need it to reach 25.</p>` },
    { t: 'A taxi on the grid', tag: 'PREDICT', set: { vx: 3, vy: 4, mode: 'ruler' },
      body: `<p>The straight-line length of (3, 4) is 5. But a taxi in a city of square blocks cannot drive straight across. It must follow the grid lines: some blocks right, then some blocks up.</p><p>How far does the taxi drive to reach the tip?</p>`,
      predict: { options: ['5 blocks', '7 blocks', '12 blocks'], answer: 1, reveal: { path: true, showL1: true },
        why: 'The taxi drives 3 blocks right and 4 blocks up: 3 + 4 = 7. It cannot cut the corner, so its trip is longer than the straight line.' } },
    { t: 'Two ways to measure', tag: 'IDEA', set: { vx: 3, vy: 4, mode: 'ruler', path: true, showL1: true },
      body: `<p>The orange path is the taxi route. Its length is |x| + |y|: the sizes of the two parts added up. For (3, 4) that is 3 + 4 = 7. This is the <b>L1 norm</b>, or "city block" length.</p><p>The straight-line length, 5, is the L2 norm. Same arrow, two rulers.</p><p>Drag the tip and compare the two readouts.</p>`,
      key: 'L2: straight line, √(x² + y²). L1: along the grid, |x| + |y|.', changed: ['Orange taxi route', 'A second readout: L1 length'] },
    { t: 'When both rulers agree', tag: 'TRY IT', set: { vx: 3, vy: 4, mode: 'ruler', path: true, showL1: true },
      goal: s => Math.abs(Math.hypot(s.vx, s.vy) - (Math.abs(s.vx) + Math.abs(s.vy))) < 1e-9 && Math.abs(s.vx) + Math.abs(s.vy) > 0, sol: { vx: 4, vy: 0 }, goalText: 'Find an arrow where the L2 length and the L1 length are the same number.',
      body: `<p>The two rulers usually disagree. Think about an arrow that has no up or down part, so there is no corner to cut.</p>` },
    { t: 'Which shape has length 1?', tag: 'PREDICT', set: { x: [-3, 3], snap: .25, handles: [], vx: .6, vy: .8, mode: 'ruler', circle: true },
      body: `<p>The blue circle holds every arrow whose L2 length is 1. The green arrow (0.6, 0.8) is one of them: √(0.36 + 0.64) = 1.</p><p>Now collect every arrow whose <b>L1</b> length is 1. What shape do their tips make?</p>`,
      predict: { options: ['A circle as well', 'A diamond: a square standing on its corner', 'A square with flat sides'], answer: 1, reveal: { diamond: true, showL1: true, vx: .5, vy: .5 },
        why: 'The tips with |x| + |y| = 1 include (1, 0), (0, 1), (−1, 0) and (0, −1), and all the straight lines between those corners. That is a diamond. The arrow (0.5, 0.5) is on it: 0.5 + 0.5 = 1.' } },
    { t: 'Put the tip on the diamond', tag: 'TRY IT', set: { x: [-3, 3], snap: .25, vx: .75, vy: .75, mode: 'ruler', circle: true, diamond: true, showL1: true },
      goal: s => Math.abs(Math.abs(s.vx) + Math.abs(s.vy) - 1) < 1e-9 && s.vx !== 0 && s.vy !== 0, sol: { vx: .5, vy: .5 }, goalText: 'Put the tip on the orange diamond, away from the corners.',
      body: `<p>Blue circle: L2 length 1. Orange diamond: L1 length 1. Watch the L1 readout reach 1.</p>` },
    { t: 'Comparing word vectors', tag: 'IDEA', set: { x: [-3, 3], snap: .25, cos: true, circle: true, handles: [{ id: 'a', c: 'g', name: 'tip of arrow a', snap: .25 }, { id: 'b', c: 'o', name: 'tip of arrow b', snap: .25 }], ax: 2, ay: 1, bx: 1, by: 2 },
      body: `<p>To compare two arrows by direction only, shrink or stretch each one to length 1: divide each part by the arrow's length. The thick dashed arrows show that.</p><p>Then take the dot product of the two short arrows. The result is the <b>cosine similarity</b>. It is 1 when they point the same way, 0 at a right angle and −1 when opposite.</p><p>Models use it to find similar words, sentences and search results from their vectors. Training also adds a small L2 or L1 penalty on the weights to keep them small.</p>`,
      key: 'Cosine similarity = the dot product of two length-1 arrows. It compares direction and ignores length.', changed: ['Both arrows shrunk to length 1, on the circle'] },
    { t: 'Check yourself', tag: 'CHECK', set: { vx: 3, vy: 4, mode: 'pyth', legs: true },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const tr = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10]][R(0, 4)], sx = [-1, 1][R(0, 1)], sy = [-1, 1][R(0, 1)], p = R(1, 6), q = R(1, 6),
          w = [[.8, .6], [.6, .8], [-.6, -.8], [1, 0], [0, 1], [0, -1]][R(0, 5)];
        return [{ q: `The length (L2 norm) of ${tup(sx * tr[0], sy * tr[1])} is?`, a: tr[2] },
          { q: `The L1 length ("city block") of ${tup(-p, q)} is?`, a: p + q },
          { q: `Both arrows have length 1: (0.6, 0.8) and ${tup(w[0], w[1])}. Their dot product (the cosine similarity) is?`, a: .6 * w[0] + .8 * w[1] }]; } },
  ],
};

/* =====================================================================
   4. MATRIX MULTIPLY   (gridMap + a ghost outline)
   ===================================================================== */
const ghostOverlay = s => {
  if (!s.ghost) return '';
  const [a, b, c, d] = s.ghost;
  const pts = HOUSE.map(([x, y]) => `${(OX + (a * x + b * y) * U).toFixed(1)},${(OY - (c * x + d * y) * U).toFixed(1)}`).join(' ');
  return `<polygon points="${pts}" fill="none" stroke="#c77f1c" stroke-width="3.5" stroke-dasharray="9 6"/>`;
};
const SMAT = [[1, 1], [0, 1]], TMAT = [[0, -1], [1, 0]], NAMES = ['top left', 'top right', 'bottom left', 'bottom right'];
const move = (A, name) => s => (s.log.length >= 4 ? {} : { ...mulPatch(A, s), log: [...s.log, name] });
const startOver = () => ({ a: 1, b: 0, c: 0, d: 1, log: [] });

const multiplyLesson = {
  id: 'matrix-multiply', part: 6, title: 'Matrix Multiply', mins: 9, level: 'Core', engine: gridPlus(ghostOverlay),
  blurb: 'Do one move, then another. The pair is itself one move, and the order matters.',
  learn: ['Two moves in a row make one matrix', 'Order matters: A then B is not B then A', 'Each entry is a row dotted with a column', 'A model layer after layer is a chain of these'],
  base: { a: 1, b: 0, c: 0, d: 1, log: [], lock: ['i', 'j'], shape: true },
  stats: s => {
    if (s.pick != null) {
      const r = s.pick >> 1, c = s.pick & 1, row = SMAT[r], col = [TMAT[0][c], TMAT[1][c]], v = row[0] * col[0] + row[1] * col[1];
      return [['ENTRY OF S × T', NAMES[s.pick]], ['ROW OF S', tup(...row)], ['COLUMN OF T', tup(...col)], ['ROW · COLUMN', `${fmt(row[0])} × ${par(col[0])} + ${fmt(row[1])} × ${par(col[1])} = ${fmt(v)}`]];
    }
    const o = [['MATRIX', mx(s.a, s.b, s.c, s.d)], ['MOVES SO FAR', s.log.length ? s.log.join(' → ') : 'none']];
    if (s.ghost) o.push(['OTHER ORDER', mx(...s.ghost)]);
    else o.push(['GREEN ARROW LANDS', tup(s.a, s.c)], ['ORANGE ARROW LANDS', tup(s.b, s.d)]);
    return o;
  },
  steps: [
    { t: 'One move, then another', tag: 'IDEA', set: {}, actions: [['Turn', move(TURN, 'turn')], ['Shear', move(SHEAR, 'shear')], ['Start over', startOver]],
      body: `<p>A quarter turn is a matrix: ${mx(0, -1, 1, 0)}. A shear is another: ${mx(1, 1, 0, 1)}. Each button applies one of them to the picture as it stands.</p><p>Press <b>Turn</b>, then <b>Shear</b>. The house moves twice. Look at the matrix at the top: it is one matrix that does both moves at once. You can press up to four moves.</p>`,
      key: 'One move followed by another is the same as one single move. Its matrix is the product of the two.' },
    { t: 'Turn, then shear', tag: 'TRY IT', set: {}, actions: [['Turn', move(TURN, 'turn')], ['Shear', move(SHEAR, 'shear')], ['Start over', startOver]],
      goal: s => s.a === 1 && s.b === -1 && s.c === 1 && s.d === 0, sol: { a: 1, b: -1, c: 1, d: 0, log: ['turn', 'shear'] }, goalText: 'Make the matrix show 1, −1, 1, 0 by doing a turn and then a shear.',
      body: `<p>Press Start over, then Turn, then Shear. The matrix at the top is the single move that matches the two.</p>` },
    { t: 'Shear first, then turn?', tag: 'PREDICT', set: { a: 1, b: -1, c: 1, d: 0, log: ['turn', 'shear'] },
      body: `<p>The purple house is what you get from "turn, then shear".</p><p>Start again from the beginning, but do the moves in the other order: shear first, then turn. Where does the house end up?</p>`,
      predict: { options: ['The same place. Order does not matter.', 'A different place. Order matters.', 'The house ends up flat'], answer: 1, reveal: { ghost: [0, -1, 1, 1] },
        why: 'The dashed outline is shear, then turn. It is not where the purple house is. With numbers, 3 × 4 = 4 × 3, but with moves the order changes the result.' } },
    { t: 'Order matters', tag: 'IDEA', set: { a: 1, b: -1, c: 1, d: 0, log: ['turn', 'shear'], ghost: [0, -1, 1, 1] },
      body: `<p>Solid purple: turn, then shear. Dashed orange: shear, then turn. Two different matrices.</p><p>Call the turn <b>T</b> and the shear <b>S</b>. "Turn, then shear" is written S T. Read it from the right: T acts first. Here S T = ${mx(1, -1, 1, 0)}, but T S = ${mx(0, -1, 1, 1)}.</p>`,
      key: 'A × B is usually not B × A. The order of the moves changes the result.', changed: ['Dashed outline: the other order'] },
    { t: 'One entry: row times column', tag: 'IDEA', set: { a: 1, b: -1, c: 1, d: 0, log: ['turn', 'shear'], pick: 0 },
      actions: NAMES.map((n, k) => [n, () => ({ pick: k })]),
      body: `<p>How do you get S T without drawing? S = ${mx(1, 1, 0, 1)} and T = ${mx(0, -1, 1, 0)}. Each number of the product is one dot product: a <b>row</b> of S with a <b>column</b> of T. Multiply matching parts and add.</p><p>Press the buttons to see each of the four entries. They build S T = ${mx(1, -1, 1, 0)}.</p>`,
      key: 'Entry in row r and column c of A × B = (row r of A) · (column c of B).', changed: ['The readouts now show one entry being worked out'] },
    { t: 'Two quarter turns', tag: 'TRY IT', set: {}, actions: [['Turn', move(TURN, 'turn')], ['Start over', startOver]],
      goal: s => s.a === -1 && s.d === -1 && s.b === 0 && s.c === 0, sol: { a: -1, b: 0, c: 0, d: -1, log: ['turn', 'turn'] }, goalText: 'Turn twice, so that green lands on (−1, 0) and orange on (0, −1).',
      body: `<p>Two quarter turns make a half turn. The house ends up upside down.</p>` },
    { t: 'Shear twice', tag: 'PREDICT', set: { a: 1, b: 1, c: 0, d: 1, log: ['shear'] },
      body: `<p>After one shear, orange lands on (1, 1).</p><p>Shear again. Where does orange land now?</p>`,
      predict: { options: ['(1, 1) again', '(2, 1)', '(1, 2)'], answer: 1, reveal: { a: 1, b: 2, c: 0, d: 1, log: ['shear', 'shear'] },
        why: 'Each shear pushes the top sideways by one more. After two it leans 2 to the right, and orange stays one step up. Row times column: top-right = 1 × 1 + 1 × 1 = 2.' } },
    { t: 'Layers are chained matrices', tag: 'IDEA', set: { a: 1.25, b: -.75, c: .5, d: 1.25 },
      body: `<p>A neural network is a chain of layers. Each layer holds a matrix and moves its input. Layer one, then layer two, is one matrix times another.</p><p>Training and running a model is mostly huge matrix multiplications, which graphics chips do very fast. Between layers a model also adds a bend that is not a matrix. Without those bends, the whole chain would collapse into a single matrix.</p>`,
      key: 'A stack of matrix layers without bends is one matrix: the product of them all.' },
    { t: 'Check yourself', tag: 'CHECK', set: {},
      body: `<p>Three fresh questions. Rows of the left matrix meet columns of the right one. Two right and the lesson is done.</p>`,
      quiz: () => { const v = () => R(-1, 3), p = v(), q = v(), r = v(), s2 = v(), t = v(), u = v(), w = v(), z = v();
        const AB = `A = ${mx(p, q, r, s2)} and B = ${mx(t, u, w, z)}.`;
        return [{ q: `${AB} The top-left number of A × B is?`, a: p * t + q * w },
          { q: `${AB} The bottom-right number of A × B is?`, a: r * u + s2 * z },
          { q: `${AB} The top-left number of B × A (the other order) is?`, a: t * p + u * r }]; } },
  ],
};

/* =====================================================================
   5. DETERMINANT   (gridMap)
   ===================================================================== */
const detLesson = {
  id: 'determinant', part: 6, title: 'Determinant', mins: 10, level: 'Core', engine: 'gridMap',
  blurb: 'One number says how much a matrix grows areas, whether it flips the grid, and whether it flattens it.',
  learn: ['The determinant is the area factor', 'Compute it: a × d − b × c', 'Negative means flipped, zero means flat', 'For two moves in a row, determinants multiply'],
  base: { a: 1, b: 0, c: 0, d: 1, area: true },
  stats: s => {
    if (s.hide === 'all') return [['MATRIX', 'shown after you choose'], ['DETERMINANT', '?']];
    const o = [['MATRIX', mx(s.a, s.b, s.c, s.d)], ['DETERMINANT', s.hide ? '?' : fmt(dt(s))]];
    if (s.calc) o.push(['a × d', fmt(s.a * s.d)], ['b × c', fmt(s.b * s.c)]);
    return o;
  },
  steps: [
    { t: 'How much bigger?', tag: 'IDEA', set: { a: 3, b: 0, c: 0, d: 2 },
      body: `<p>You have seen that a matrix moves the whole grid. The yellow patch is what one grid square becomes. It started with area 1.</p><p>Here green lands on (3, 0) and orange on (0, 2). The patch is 3 wide and 2 tall, so its area is 3 × 2 = 6. Every shape grows by that same factor.</p><p>The factor is the <b>determinant</b>. Drag the tips and read it at the top.</p>`,
      key: 'Determinant = the number that areas get multiplied by.' },
    { t: 'A slanted patch', tag: 'PREDICT', set: { a: 2, b: 1, c: 1, d: 2, hide: true, lock: ['i', 'j'] },
      body: `<p>Green lands on (2, 1) and orange on (1, 2). The yellow patch is now a slanted shape.</p><p>How many times bigger is its area than the original square?</p>`,
      predict: { options: ['4', '3', '5'], answer: 1, reveal: { hide: false },
        why: 'The slant makes the patch thinner than the 2 × 2 box you might expect. The area is 2 × 2 − 1 × 1 = 3. The next step shows why.' } },
    { t: 'The formula', tag: 'IDEA', set: { a: 2, b: 1, c: 1, d: 2, calc: true },
      body: `<p>For a matrix ${mxl('a', 'b', 'c', 'd')} the determinant is <b>a × d − b × c</b>. Multiply down the main diagonal (top left times bottom right), then take away the other diagonal.</p><p>Here: 2 × 2 − 1 × 1 = 4 − 1 = 3.</p><p>Remember that green lands on (a, c) and orange on (b, d). Drag the tips and watch the two products.</p>`,
      key: 'det = a × d − b × c. Read it "a d minus b c".', changed: ['Readouts for a × d and b × c'] },
    { t: 'Make the determinant 6', tag: 'TRY IT', set: { a: 1, b: 0, c: 0, d: 1, calc: true },
      goal: s => dt(s) === 6, sol: { a: 2, d: 3 }, goalText: 'Drag the tips so the determinant is exactly 6.',
      body: `<p>Many answers work. The simplest keeps the arrows on the axes: then b × c is 0 and you only need a × d = 6.</p>` },
    { t: 'Swap the arrows', tag: 'PREDICT', set: { hide: 'all', lock: ['i', 'j'], shape: true },
      body: `<p>Swap the two arrows: green now lands on (0, 1) and orange on (1, 0). The matrix is ${mx(0, 1, 1, 0)}.</p><p>The grid has the same area as before. What is the determinant?</p>`,
      predict: { options: ['1', '0', '−1'], answer: 2, reveal: { a: 0, b: 1, c: 1, d: 0, hide: false },
        why: '0 × 0 − 1 × 1 = −1. The size is 1, since areas did not change. The minus sign says the grid was turned over, like a page. The house is now a mirror image.' } },
    { t: 'Negative means flipped', tag: 'IDEA', set: { a: 0, b: 1, c: 1, d: 0, shape: true, calc: true },
      body: `<p>Compare the house with its dashed start. It is a mirror image: left and right are swapped.</p><p>Drag one tip across the other arrow and watch the sign flip. The size of the determinant is still the area factor.</p>`,
      key: 'Negative determinant: the grid is flipped like a page turned over.' },
    { t: 'Flatten the grid', tag: 'TRY IT', set: { a: 1, b: 0, c: 0, d: 1, calc: true },
      goal: s => Math.abs(dt(s)) < 1e-9, sol: { b: 2, d: 0 }, goalText: 'Make the determinant 0.',
      body: `<p>Drag the orange tip onto the line of the green arrow. A determinant of 0 means the whole grid is squashed onto a line (or a point). The patch has no area left, and the move cannot be undone.</p>` },
    { t: 'One move, then another', tag: 'PREDICT', set: { a: 2, b: 0, c: 0, d: 1, shape: true, lock: ['i', 'j'] },
      body: `<p>Move A stretches the grid wide: its determinant is 2, as the top shows. Move B is ${mx(1, 1, 0, 3)}, with determinant 1 × 3 − 1 × 0 = 3.</p><p>Do A, then B. How many times bigger do areas become?</p>`,
      predict: { options: ['5', '6', 'It depends on the order'], answer: 1, reveal: { a: 2, b: 1, c: 0, d: 3 },
        why: 'Areas first grow 2 times, then 3 times: 2 × 3 = 6. The order does not matter here. The product matrices differ with the order, but their determinants are the same: 6.' } },
    { t: 'What it means in a model', tag: 'IDEA', set: { a: 1, b: 2, c: .5, d: 1, shape: true },
      body: `<p>A determinant of 0 means a move squashes different points onto the same place, so information is lost. A layer of a model that does this cannot be reversed.</p><p>Models rarely compute a determinant directly. The idea still matters: does a layer squash its inputs together, and by how much does it grow or shrink space? Some models, called normalizing flows, do compute it, to track how probability spreads.</p>`,
      key: 'Determinant 0 = information lost. The move has no way back.' },
    { t: 'Check yourself', tag: 'CHECK', set: { shape: true },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const a = R(1, 4), b = R(-2, 3), c = R(-2, 3), d = R(1, 4), e = R(-3, 3), f = R(-3, 3), g = R(-3, 3), h = R(-3, 3), p = R(2, 4), q = -R(2, 4);
        return [{ q: `The determinant of ${mx(a, b, c, d)} is?`, a: a * d - b * c },
          { q: `The determinant of ${mx(e, f, g, h)} is? A negative answer means the grid is flipped.`, a: e * h - f * g },
          { q: `Move A has determinant ${p}. Move B has determinant ${fmt(q)}. Do A, then B. The determinant of the two together is?`, a: p * q }]; } },
  ],
};

/* =====================================================================
   6. INVERSE   (gridMap + target, pair and many overlays)
   ===================================================================== */
const invOverlay = s => {
  const P = (x, y) => [OX + x * U, OY - y * U];
  let o = '';
  if (s.target) {
    const [x, y] = P(...s.target);
    o += `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#c8483b" stroke-width="3.5"/><text x="${x - 18}" y="${y - 14}" class="lbl" fill="#c8483b" text-anchor="end">target ${tup(...s.target)}</text>`;
  }
  if (s.pair) {
    const [tx, ty] = P(2, 1);
    for (const [x, y] of [[2, 0], [0, 1]]) {
      const [px, py] = P(x, y);
      o += `<line x1="${px}" y1="${py}" x2="${tx}" y2="${ty}" stroke="#1d1b18" stroke-width="2" stroke-dasharray="5 5"/><circle cx="${px}" cy="${py}" r="8" fill="#6f9fe0" stroke="#1d1b18" stroke-width="2"/><text x="${px - 14}" y="${py + 24}" class="lbl" text-anchor="end">${tup(x, y)}</text>`;
    }
    o += `<text x="${tx + 16}" y="${ty - 12}" class="lbl" text-anchor="start">both land on (2, 1)</text>`;
  }
  if (s.many) {
    const [tx, ty] = P(1, 2);
    for (const [x, y] of [[-1, 2], [0, 1], [1, 0], [2, -1]]) {
      const [px, py] = P(x, y);
      o += `<line x1="${px}" y1="${py}" x2="${tx}" y2="${ty}" stroke="#1d1b18" stroke-width="1.5" stroke-dasharray="4 5"/><circle cx="${px}" cy="${py}" r="7" fill="#6f9fe0" stroke="#1d1b18" stroke-width="2"/>`;
    }
    const [lx, ly] = P(2, -1);
    o += `<text x="${lx + 16}" y="${ly + 5}" class="lbl" text-anchor="start">all land on the target</text>`;
  }
  return o;
};
const undo = s => { const i = invOf(s); return i ? mulPatch(i, s) : {}; };
const M1 = { a: 2, b: 1, c: 0, d: 1 }, M2 = { a: 1, b: 1, c: 0, d: 1 };
const inverseLesson = {
  id: 'inverse', part: 6, title: 'Inverse', mins: 9, level: 'Core', engine: gridPlus(invOverlay),
  blurb: 'The inverse is the move that undoes a move. Flattening moves have none. Solving equations needs one.',
  learn: ['The inverse undoes a matrix', 'A flat move (determinant 0) cannot be undone', 'Compute it: swap, flip signs, divide by the determinant', 'Solving equations is finding the point that lands on a target'],
  base: { a: 1, b: 0, c: 0, d: 1 },
  fix: s => { if (s.px != null) s.pt = [s.px, s.py]; },
  stats: s => {
    const i = invOf(s);
    return [['MATRIX', mx(s.a, s.b, s.c, s.d)], ['INVERSE', i ? mx(...i) : 'none'], ['DETERMINANT', fmt(dt(s))]];
  },
  steps: [
    { t: 'The move that undoes a move', tag: 'IDEA', set: { ...M1, shape: true, lock: ['i', 'j'] },
      actions: [['Undo (apply the inverse)', undo], ['Redo the move', () => ({ ...M1 })]],
      body: `<p>This matrix sends green to (2, 0) and orange to (1, 1). Its <b>inverse</b> is the move that puts everything back. Look at the INVERSE readout: green goes to (0.5, 0), orange to (−0.5, 1).</p><p>Press <b>Undo</b>. The house goes home and the matrix becomes the "do nothing" matrix. Press <b>Redo</b> to bring the move back.</p>`,
      key: 'The inverse of M, written M⁻¹ and read "M inverse", undoes M. Do M then M⁻¹ and nothing has changed.' },
    { t: 'Undo a shear', tag: 'TRY IT', set: { ...M2, shape: true, lock: ['i', 'j'] },
      actions: [['Shear right', s => mulPatch([1, 1, 0, 1], s)], ['Shear left', s => mulPatch([1, -1, 0, 1], s)], ['Turn left', s => mulPatch([0, -1, 1, 0], s)], ['Turn right', s => mulPatch([0, 1, -1, 0], s)], ['Start again', () => ({ ...M2 })]],
      goal: s => s.a === 1 && s.b === 0 && s.c === 0 && s.d === 1, sol: { a: 1, b: 0, c: 0, d: 1 }, goalText: 'The house is sheared. Press a button to bring it back to the plain grid.',
      body: `<p>The grid was sheared to the right. Which button is the inverse of that move?</p>` },
    { t: 'Can you undo a flatten?', tag: 'PREDICT', set: { a: 1, b: 2, c: .5, d: 1, shape: true, lock: ['i', 'j'] },
      body: `<p>This move squashes the whole house onto a line. Its determinant is 1 × 1 − 2 × 0.5 = 0.</p><p>Is there a move that brings the house back?</p>`,
      predict: { options: ['Yes: a move that stretches it back', 'No: different points got squashed onto the same spot', 'Only for some points'], answer: 1, reveal: { pair: true },
        why: 'The points (2, 0) and (0, 1) both land on (2, 1). After that, nothing can tell which one you started from, so no move can send (2, 1) back to both. A move that flattens space has no inverse.' } },
    { t: 'How to compute it', tag: 'IDEA', set: { a: 2, b: 0, c: 1, d: 1 },
      body: `<p>For ${mxl('a', 'b', 'c', 'd')}: swap a and d, put a minus sign on b and c, then divide every number by the determinant.</p><p>Here a = 2, b = 0, c = 1, d = 1 and the determinant is 2 × 1 − 0 × 1 = 2. After the swap and the signs you have ${mx(1, 0, -1, 2)}. Divide by 2: ${mx(.5, 0, -.5, 1)}. That is the INVERSE readout.</p><p>If the determinant is 0 you would divide by 0. That is why a flat move has no inverse. Drag a tip onto the line of the other and watch "none" appear.</p>`,
      key: 'M⁻¹ = (1 ÷ det) × the matrix with a and d swapped and b and c negated. No inverse when det = 0.' },
    { t: 'Equations are a hunt for a point', tag: 'IDEA', set: { a: 2, b: 1, c: 1, d: 1, target: [3, 2], px: 2, py: 0, pt: [2, 0], lock: ['i', 'j'], shape: false },
      controls: [['px', 'x (green steps)', -4, 4, 1], ['py', 'y (orange steps)', -4, 4, 1]],
      body: `<p>Two equations: 2x + y = 3 and x + y = 2. Find x and y.</p><p>Read them as a matrix. Green lands on (2, 1) and orange on (1, 1). The blue point "x green + y orange" lands on (2x + y, x + y). The equations say it must land on (3, 2), the red ring.</p><p>With x = 2 and y = 0 it lands on (4, 2). Move the sliders.</p>`,
      key: 'Solving a pair of equations means finding the point that the matrix sends to the target.', changed: ['Red ring: the target', 'Blue point: x green + y orange'] },
    { t: 'Hit the target', tag: 'TRY IT', set: { a: 2, b: 1, c: 1, d: 1, target: [3, 2], px: 0, py: 0, pt: [0, 0], lock: ['i', 'j'], shape: false },
      controls: [['px', 'x (green steps)', -4, 4, 1], ['py', 'y (orange steps)', -4, 4, 1]],
      goal: s => s.px === 1 && s.py === 1, sol: { px: 1, py: 1 }, goalText: 'Move the sliders until the blue point lands on the red ring.',
      body: `<p>You are solving 2x + y = 3 and x + y = 2 by hand. The inverse does it in one go: this matrix has the inverse ${mx(1, -1, -1, 2)}. Apply it to the target (3, 2): (1 × 3 − 1 × 2, −1 × 3 + 2 × 2) = (1, 1).</p>` },
    { t: 'Equations with no inverse', tag: 'PREDICT', set: { a: 1, b: 1, c: 2, d: 2, target: [1, 2], shape: false, lock: ['i', 'j'] },
      body: `<p>Now the equations are x + y = 1 and 2x + 2y = 2. The matrix is ${mx(1, 1, 2, 2)}, with determinant 0. The target is (1, 2).</p><p>How many points (x, y) solve both equations?</p>`,
      predict: { options: ['Exactly one', 'None', 'Many: a whole line of them'], answer: 2, reveal: { many: true },
        why: 'The second equation is the first one doubled, so both say x + y = 1. Every point on that line works, such as (1, 0) and (0, 1). The matrix squashes them all onto the target. With no inverse you cannot tell which point you started from.' } },
    { t: 'Where models use it', tag: 'IDEA', set: { a: 1.5, b: .5, c: -.5, d: 1, shape: true },
      body: `<p>Fitting a straight line to data is a hunt like this one: find the numbers that the matrix sends closest to the data. The textbook answer uses an inverse. Computers get the same answer by faster routes that do not build the inverse.</p><p>A layer of a model that squashes its inputs has no inverse. Some layers do this on purpose, to keep only what matters.</p>`,
      key: 'Solving for unknown numbers = undoing a matrix. When the matrix flattens, there is no unique answer.' },
    { t: 'Check yourself', tag: 'CHECK', set: { shape: true },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const p = [2, 4, 5][R(0, 2)], q = R(2, 5), a = R(1, 3), b = R(1, 3), t = R(1, 3), x = R(2, 6), y = R(1, x - 1);
        return [{ q: `A matrix stretches x by ${p} and leaves y alone: ${mx(p, 0, 0, 1)}. The top-left number of its inverse is?`, a: 1 / p },
          { q: `${mxl(fmt(a), fmt(b), fmt(a * t), 'd')}. For which d does this matrix have no inverse? (Its determinant must be 0.)`, a: b * t },
          { q: `x + y = ${x + y} and x − y = ${x - y}. What is x?`, a: x }]; } },
  ],
};

/* =====================================================================
   7. RANK AND BASIS   (plot for spans, gridMap for rank)
   green = a, orange = b, purple = c, blue = what you can reach
   ===================================================================== */
const dual = {
  vb: '0 0 800 460',
  render: s => (s.grid ? gridMap.render(s) : plot.render(s)),
  drag: (id, pt, s) => (s.grid ? gridMap.drag(id, pt, s) : plot.drag(id, pt, s)),
  key: (id, k, s) => (s.grid ? gridMap.key(id, k, s) : plot.key(id, k, s)),
};
const rk = s => (Math.abs(dt(s)) > 1e-9 ? 2 : (s.a || s.b || s.c || s.d) ? 1 : 0);
const cr = s => s.ax * s.by - s.ay * s.bx;
const HC = { id: 'c', c: 'p', name: 'tip of arrow c', snap: 1 };
const recipe = s => { const D = cr(s); return [(s.cx * s.by - s.cy * s.bx) / D, (s.ax * s.cy - s.ay * s.cx) / D]; };

const rankLesson = {
  id: 'rank-basis', part: 6, title: 'Rank and Basis', mins: 10, level: 'Core', engine: dual,
  blurb: 'Which places can arrows reach? The answer gives you span, basis and rank.',
  learn: ['The span of an arrow is a line', 'Two arrows reach the whole plane, unless they share a line', 'A basis: the fewest arrows that reach everywhere', 'Rank: how many dimensions survive a matrix'],
  base: {
    a: 1, b: 0, c: 0, d: 1, x: [-6, 6], square: true, snap: 1, handles: [HA], ax: 2, ay: 1, bx: -1, by: 2, cx: 1, cy: 3,
    draw: s => {
      const g = [], t = [], polys = [], dots = [];
      const rank2 = cr(s) !== 0;
      if (s.target) dots.push([s.target[0], s.target[1], 'r', 'goal']);
      if (s.fill && rank2) polys.push([[[-50, -50], [50, -50], [50, 50], [-50, 50]], 'b']);
      const dir = s.oneArrow || s.ax || s.ay ? [s.ax, s.ay] : [s.bx, s.by];
      if ((s.oneArrow || (s.fill && !rank2)) && (dir[0] || dir[1])) {
        const L = 40 / Math.hypot(...dir);
        g.push([-dir[0] * L, -dir[1] * L, dir[0] * L, dir[1] * L, 'b', { w: 7 }]);
      }
      if (s.basis) {
        const [k, m] = recipe(s);
        g.push([0, 0, k * s.ax, k * s.ay, 'g', { dash: true, w: 3 }], [k * s.ax, k * s.ay, s.cx, s.cy, 'o', { dash: true, w: 3 }], [0, 0, s.cx, s.cy, 'p', { arrow: true }]);
        t.push([s.cx, s.cy + .45, 'c', 'p']);
      }
      if (s.bx != null && !s.oneArrow) { g.push([0, 0, s.bx, s.by, 'o', { arrow: true }]); t.push([s.bx, s.by + .45, 'b', 'o']); }
      g.push([0, 0, s.ax, s.ay, 'g', { arrow: true }]);
      t.push([s.ax, s.ay + .45, 'a', 'g']);
      return { polys, segs: g, texts: t, dots };
    },
  },
  stats: s => {
    if (s.grid) {
      if (s.hide) return [['MATRIX', 'shown after you choose'], ['RANK', '?']];
      const r = rk(s);
      return [['MATRIX', mx(s.a, s.b, s.c, s.d)], ['RANK', r], ['THE GRID BECOMES', ['a single point', 'a line', 'the whole plane'][r]]];
    }
    if (s.basis) {
      const [k, m] = recipe(s);
      return [['ARROW c', tup(s.cx, s.cy)], ['RECIPE FOR c', `${fmt(k)} × a ${m < 0 ? '−' : '+'} ${fmt(Math.abs(m))} × b`]];
    }
    if (s.oneArrow) { const z = !s.ax && !s.ay; return [['ARROW a', tup(s.ax, s.ay)], ['THE SPAN IS', z ? 'one point' : 'a line'], ['DIMENSIONS REACHED', z ? 0 : 1]]; }
    const D = cr(s), none = !s.ax && !s.ay && !s.bx && !s.by;
    return [['ARROW a', tup(s.ax, s.ay)], ['ARROW b', tup(s.bx, s.by)], ['THE SPAN IS', D !== 0 ? 'the whole plane' : none ? 'one point' : 'a line'], ['DIMENSIONS REACHED', D !== 0 ? 2 : none ? 0 : 1]];
  },
  steps: [
    { t: 'Where one arrow can reach', tag: 'IDEA', set: { ax: 2, ay: 1, oneArrow: true },
      body: `<p>Take one arrow, a. Stretch it, shrink it, flip it. The points you can reach make a straight line through the centre. Nowhere else.</p><p>All the places you can reach with an arrow is its <b>span</b>. The span of one arrow is a line. It has one dimension: you can only move along it.</p><p>Drag the tip. The line turns with it.</p>`,
      key: 'The span of an arrow = every point you reach by stretching, shrinking or flipping it. That is a line.', changed: ['Blue line: the span of a'] },
    { t: 'Reach the red dot', tag: 'TRY IT', set: { ax: 1, ay: 2, oneArrow: true, target: [4, 2] },
      goal: s => s.ax * 2 - s.ay * 4 === 0 && (s.ax !== 0 || s.ay !== 0), sol: { ax: 2, ay: 1 }, goalText: 'Drag a so that its line passes through the red dot (4, 2).',
      body: `<p>The dot is not on the line yet. Turn the arrow until the blue line goes through it.</p>` },
    { t: 'Add a second arrow', tag: 'PREDICT', set: { ax: 2, ay: 1, bx: -1, by: 2, handles: [] },
      body: `<p>Now there are two arrows, a = (2, 1) and b = (−1, 2). They are not on one line. You may stretch, shrink or flip each one, then add the results.</p><p>What can you reach?</p>`,
      predict: { options: ['Only a line', 'Only the points between the two arrows', 'Every point on the grid'], answer: 2, reveal: { fill: true },
        why: 'Flipping lets you go backwards, so you are not stuck between the arrows. With a for one direction and b for another, any point is some amount of a plus some amount of b. The span is the whole plane.' } },
    { t: 'Two arrows, whole plane', tag: 'IDEA', set: { ax: 2, ay: 1, bx: -1, by: 2, fill: true, handles: [HA, HB] },
      body: `<p>Two arrows not on one line reach the whole plane. The blue tint is the span.</p><p>Drag b until it lies along a. The plane collapses to a line, because b adds nothing new.</p>`,
      key: 'Two arrows reach the whole plane, unless they lie on one line. Then they reach only that line.', changed: ['Blue tint: everything the two arrows reach'] },
    { t: 'Collapse it to a line', tag: 'TRY IT', set: { ax: 2, ay: 1, bx: -1, by: 2, fill: true, handles: [HB] },
      goal: s => cr(s) === 0, sol: { bx: 4, by: 2 }, goalText: 'Drag b so that both arrows lie on one line.',
      body: `<p>Arrow a stays at (2, 1). Put b on the same line, in either direction.</p>` },
    { t: 'A basis', tag: 'IDEA', set: { ax: 1, ay: 1, bx: -1, by: 1, cx: 1, cy: 3, basis: true, handles: [HC] },
      body: `<p>Take a = (1, 1) and b = (−1, 1). Pick any other arrow c. It has exactly one recipe: some amount of a plus some amount of b. Here c = (1, 3) is 2 × a + 1 × b.</p><p>Drag c. Every place has a recipe. Two arrows that reach everywhere, with none to spare, are a <b>basis</b>. One arrow is too few. A third would be spare.</p><p>The green and orange arrows of the grid, (1, 0) and (0, 1), are the usual basis.</p>`,
      key: 'A basis is the fewest arrows that reach everywhere. In the plane that is exactly 2.', changed: ['Purple arrow c and its recipe from a and b'] },
    { t: 'What does the grid become?', tag: 'PREDICT', set: { grid: true, shape: true, lock: ['i', 'j'], hide: true },
      body: `<p>A matrix moves the grid. This one sends green to (2, 1) and orange to (0, 0): the matrix is ${mx(2, 0, 1, 0)}.</p><p>After the move, what does the grid look like?</p>`,
      predict: { options: ['The whole plane, but stretched', 'Everything lands on one line', 'Everything lands on one point'], answer: 1, reveal: { a: 2, b: 0, c: 1, d: 0, hide: false },
        why: 'Orange goes to the centre, so every point "x green + y orange" lands on x × (2, 1). All the points are multiples of one arrow: a line.' } },
    { t: 'Rank', tag: 'IDEA', set: { grid: true, a: 2, b: 0, c: 1, d: 0, shape: true },
      body: `<p>The <b>rank</b> of a matrix is how many dimensions survive the move. On this grid there are three cases.</p><p>Rank 2: the grid stays a whole plane. Rank 1: it is squashed onto a line. Rank 0: it is squashed onto one point, the centre.</p><p>Drag the tips to see all three. Rank 2 is the same as determinant not 0.</p>`,
      key: 'Rank = dimensions that survive: 2 is a plane, 1 is a line, 0 is a point.' },
    { t: 'Where models use it', tag: 'IDEA', set: { grid: true, a: 1, b: 2, c: .5, d: 1, shape: true },
      body: `<p>A weight matrix with n rows and n columns holds n × n numbers. If its rank is only r, it can be written with about 2 × n × r numbers instead. That is far fewer when r is small.</p><p>Research on fine-tuning found that the change made to a model's weights is often close to low rank. LoRA, which the SVD lesson explains, relies on that.</p>`,
      key: 'A matrix of low rank needs far fewer numbers than its size suggests.' },
    { t: 'Check yourself', tag: 'CHECK', set: { grid: true, shape: true },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const p = R(1, 3), q = R(1, 3), k = R(2, 3), e = R(0, 3), f = R(0, 3), g = R(0, 3), h = R(0, 3), x = R(2, 6), y = R(1, 4);
        const rank = (a, b, c, d) => rk({ a, b, c, d });
        return [{ q: `The rank of ${mx(p, q, k * p, k * q)} is? (Is the second row a copy of the first, stretched?)`, a: rank(p, q, k * p, k * q) },
          { q: `The rank of ${mx(e, f, g, h)} is? (2, 1 or 0)`, a: rank(e, f, g, h) },
          { q: `a = (1, 0) and b = (1, 1). Write c = (${x}, ${y}) as k × a + m × b. What is k?`, a: x - y }]; } },
  ],
};

/* =====================================================================
   8. EIGENVECTORS   (plot, fixed matrix M, green = v, blue = M v)
   ===================================================================== */
const HVE = { id: 'v', c: 'g', name: 'tip of arrow v', snap: .5 };
const applyM = s => [s.a * s.vx + s.b * s.vy, s.c * s.vx + s.d * s.vy];
const eigAligned = s => { const [mxv, myv] = applyM(s); return (s.vx || s.vy) && Math.abs(s.vx * myv - s.vy * mxv) < 1e-9; };
const eigenLesson = {
  id: 'eigenvectors', part: 6, title: 'Eigenvectors', mins: 8, level: 'Core', engine: 'plot',
  blurb: 'A matrix knocks most arrows off their line. A few special arrows are only stretched.',
  learn: ['Most arrows get knocked off their line', 'Special arrows only stretch: eigenvectors', 'The stretch factor is the eigenvalue', 'A turn has no such arrow'],
  base: {
    x: [-8, 8], square: true, snap: .5, handles: [HVE], a: 2, b: 1, c: 1, d: 2, vx: 1, vy: 0, showMv: true,
    draw: s => {
      const [mxv, myv] = applyM(s), g = [], t = [], n = Math.hypot(s.vx, s.vy);
      if (n) { const L = 30 / n; g.push([-s.vx * L, -s.vy * L, s.vx * L, s.vy * L, 'mut', { dash: true, w: 2 }]); }
      if (s.showMv) { g.push([0, 0, mxv, myv, 'b', { arrow: true }]); t.push([mxv, myv - .6, 'M v', 'b']); }
      g.push([0, 0, s.vx, s.vy, 'g', { arrow: true }]);
      t.push([s.vx, s.vy + .45, 'v', 'g']);
      return { segs: g, texts: t };
    },
  },
  stats: s => {
    const [mxv, myv] = applyM(s), o = [['MATRIX', mx(s.a, s.b, s.c, s.d)], ['ARROW v', tup(s.vx, s.vy)]];
    if (s.showMv) o.push(['M v', tup(mxv, myv)], ['STRETCH FACTOR', eigAligned(s) ? fmt((mxv * s.vx + myv * s.vy) / (s.vx * s.vx + s.vy * s.vy)) : 'knocked off its line']);
    return o;
  },
  steps: [
    { t: 'Most arrows are knocked off', tag: 'IDEA', set: { vx: 1, vy: 0 },
      body: `<p>Here M is a matrix that sends green to (2, 1) and orange to (1, 2). Take an arrow v (green). <b>M v</b> is where M sends it (blue). For v = (1, 0), M v = (2, 1).</p><p>The grey dashed line is the line that v lies on. The blue arrow has left it.</p><p>Drag v. For most arrows, M v is knocked off the line of v.</p>`,
      key: 'M v is the arrow v after the move. Most arrows end up pointing somewhere new.' },
    { t: 'Stay on the line', tag: 'TRY IT', set: { vx: 1, vy: 0 },
      goal: eigAligned, sol: { vx: 1, vy: 1 }, goalText: 'Find an arrow v whose blue M v lies on the same dashed line as v.',
      body: `<p>Watch STRETCH FACTOR at the top. It shows a number when the blue arrow is on the line of v.</p>` },
    { t: 'Eigenvector and eigenvalue', tag: 'IDEA', set: { vx: 1, vy: 1 },
      body: `<p>For v = (1, 1), M v = (2 + 1, 1 + 2) = (3, 3). That is 3 × v. M only stretches this arrow, by 3, and does not turn it.</p><p>An arrow that M only stretches is an <b>eigenvector</b> of M. The stretch factor is its <b>eigenvalue</b>. Here it is 3. A negative eigenvalue means the arrow is flipped.</p>`,
      key: 'Eigenvector: M v = λ × v. M only stretches it, by λ (lambda), the eigenvalue.' },
    { t: 'A second special direction', tag: 'PREDICT', set: { vx: 1, vy: 1, handles: [] },
      body: `<p>This matrix has a second direction that it only stretches. The first was (1, 1), with factor 3.</p><p>Which direction is the second one?</p>`,
      predict: { options: ['Along (1, −1)', 'Along (1, 0)', 'Along (2, 1)'], answer: 0, reveal: { vx: 1, vy: -1, handles: [HVE] },
        why: 'M (1, −1) = (2 × 1 + 1 × (−1), 1 × 1 + 2 × (−1)) = (1, −1). It lands on itself, so the factor is 1. This matrix treats x and y alike, so the mirror direction is special too. (1, 0) goes to (2, 1), which is off its line.' } },
    { t: 'Find the unchanged arrow', tag: 'TRY IT', set: { vx: 1, vy: 1 },
      goal: s => { const [p, q] = applyM(s); return (s.vx || s.vy) && Math.abs(p - s.vx) < 1e-9 && Math.abs(q - s.vy) < 1e-9; }, sol: { vx: 1, vy: -1 }, goalText: 'Find an arrow that M leaves exactly as it is: M v = v.',
      body: `<p>That means an eigenvector with eigenvalue 1. The STRETCH FACTOR must read 1, and the blue arrow must cover the green one.</p>` },
    { t: 'What if the matrix turns?', tag: 'PREDICT', set: { a: 0, b: -1, c: 1, d: 0, vx: 2, vy: 1, showMv: false, handles: [] },
      body: `<p>Now M is a quarter turn: green lands on (0, 1) and orange on (−1, 0). v is (2, 1).</p><p>Is there any arrow that stays on its own line?</p>`,
      predict: { options: ['Yes, along the x axis', 'Yes, along the diagonal', 'No: every arrow is turned off its line'], answer: 2, reveal: { showMv: true, handles: [HVE] },
        why: 'A quarter turn rotates every arrow by 90 degrees. No arrow keeps its line, except the zero arrow. This matrix has no eigenvector on this grid. Drag v to check.' } },
    { t: 'Where models use it', tag: 'IDEA', set: { vx: 1, vy: 1 },
      body: `<p>Eigenvectors show the directions a matrix only stretches. In data analysis, PCA finds the main directions in a cloud of data as eigenvectors of its covariance matrix.</p><p>They also explain repeated moves. Apply the same matrix again and again, as a recurrent network does. An eigenvalue above 1 makes a signal grow without limit. One below 1 makes it fade away.</p>`,
      key: 'Eigenvalues above 1 blow a repeated move up. Eigenvalues below 1 fade it out.' },
    { t: 'Check yourself', tag: 'CHECK', set: { vx: 1, vy: 1 },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const p = R(2, 5), q = R(1, 4), x = R(-3, 3), y = R(-3, 3), l = R(2, 5), k = R(1, 3);
        return [{ q: `M = ${mx(p, 0, 0, q)} sends the arrow (0, 1) to (0, ${q}). The eigenvalue of (0, 1) is?`, a: q },
          { q: `M = ${mx(2, 1, 1, 2)} and v = ${tup(x, y)}. The first number of M v is 2 × ${fmt(x)} + 1 × ${par(y)} =`, a: 2 * x + y },
          { q: `M sends v = (${k}, ${k}) to (${l * k}, ${l * k}). The eigenvalue is?`, a: l }]; } },
  ],
};

/* =====================================================================
   9. SVD   (plot: M = turn x stretch x turn; blue = circle becoming an ellipse)
   ===================================================================== */
const rot = t => [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]];
const m2 = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
const AL = Math.PI / 6, BE = Math.PI / 3;
const svdM = (s, s2 = s.s2) => {
  let M = [[1, 0], [0, 1]];
  if (s.stage >= 1) M = m2(rot(AL), M);
  if (s.stage >= 2) M = m2([[s.s1, 0], [0, s2]], M);
  if (s.stage >= 3) M = m2(rot(BE), M);
  return M;
};
const kept = s => { const q = s.s1 * s.s1 + s.s2 * s.s2; return q ? s.s1 * s.s1 / q : 0; };
const STAGES = ['start: a circle', '1: turned', '2: stretched', '3: turned again'];
const next = s => ({ stage: Math.min(3, s.stage + 1) });
const SLIDERS = [['s1', 'stretch along x', 0, 3, .5], ['s2', 'stretch along y', 0, 3, .5]];

const svdLesson = {
  id: 'svd', part: 6, title: 'SVD', mins: 9, level: 'Core', engine: 'plot',
  blurb: 'Every matrix is a turn, a stretch along the axes, and another turn. The stretches tell you what to keep.',
  learn: ['A matrix turns a circle into an ellipse', 'Turn, stretch, turn: three simple moves', 'The stretch amounts are the singular values', 'Keep only the biggest: a low-rank approximation'],
  base: {
    x: [-6, 6], square: true, snap: .5, handles: [], stage: 3, s1: 3, s2: 1,
    draw: s => {
      const M = svdM(s), img = (x, y) => [M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y];
      const pts = Array.from({ length: 96 }, (_, k) => img(Math.cos(k / 96 * 2 * Math.PI), Math.sin(k / 96 * 2 * Math.PI)));
      const curves = [{ p: a => [Math.cos(a), Math.sin(a)], t: [0, 2 * Math.PI], c: 'mut', dash: true, w: 2 }];
      if (s.approx) { const A = svdM(s, 0); curves.push({ p: a => [A[0][0] * Math.cos(a) + A[0][1] * Math.sin(a), A[1][0] * Math.cos(a) + A[1][1] * Math.sin(a)], t: [0, 2 * Math.PI], c: 'o', w: 6 }); }
      const [e1x, e1y] = img(1, 0), [e2x, e2y] = img(0, 1);
      return { polys: [[pts, 'b']], curves, segs: [[0, 0, e1x, e1y, 'g', { arrow: true }], [0, 0, e2x, e2y, 'o', { arrow: true }]] };
    },
  },
  stats: s => {
    const M = svdM(s), mm = mx(M[0][0], M[0][1], M[1][0], M[1][1]), sv = [s.s1, s.s2].sort((p, q) => q - p);
    if (s.mode === 'm1') return [['MATRIX', mm], ['GREEN ARROW LANDS', tup(M[0][0], M[1][0])], ['ORANGE ARROW LANDS', tup(M[0][1], M[1][1])]];
    if (s.mode === 'steps') return [['STEP', STAGES[s.stage]], ['MATRIX SO FAR', mm]];
    if (s.mode === 'low') return [['SINGULAR VALUES', `${fmt(sv[0])} and ${fmt(sv[1])}`], ['KEPT BY ONE PIECE', Math.round(kept(s) * 100) + '%'], ['MATRIX', mm]];
    return [['MATRIX', mm], ['SINGULAR VALUES', `${fmt(sv[0])} and ${fmt(sv[1])}`], ['RANK', (s.s1 > 0) + (s.s2 > 0)]];
  },
  steps: [
    { t: 'Circle in, ellipse out', tag: 'IDEA', set: { stage: 3, mode: 'm1' },
      body: `<p>Take all the points that are 1 step from the centre: a circle (dashed). Apply a matrix to every one of them. You get an <b>ellipse</b>: a stretched, tilted circle (blue). If the matrix flattens space, you get a flat line.</p><p>Green and orange show where the two grid arrows land. The matrix is at the top. How long the ellipse is and which way it points describe what the matrix does.</p>`,
      key: 'A matrix turns a circle into an ellipse. Its length and direction describe the matrix.' },
    { t: 'Turn, then stretch', tag: 'PREDICT', set: { stage: 1, s1: 3, s2: 1, mode: 'steps' },
      body: `<p>Turn the circle (done: green and orange show the turn, but the circle looks the same). Now stretch: 3 times along x, and leave y alone.</p><p>What shape comes out?</p>`,
      predict: { options: ['A circle, 3 times bigger', 'An ellipse 3 times wider than tall, lined up with the axes', 'A tilted ellipse'], answer: 1, reveal: { stage: 2 },
        why: 'A circle looks the same after a turn. Stretching along x then pulls it out into an ellipse that lines up with the axes. To tilt it, you need a second turn after the stretch.' } },
    { t: 'Turn, stretch, turn', tag: 'IDEA', set: { stage: 0, mode: 'steps' }, actions: [['Next step', next], ['Start over', () => ({ stage: 0 })]],
      body: `<p>Press <b>Next step</b> three times.</p><p>1: turn the plane. The circle stays a circle; green and orange turn. 2: stretch along the x and y axes, by 3 and by 1. The circle becomes an ellipse lined up with the axes. 3: turn again. The ellipse tilts.</p><p>That is the matrix at the end of step 3.</p>`,
      key: 'Every matrix = turn, then stretch along the axes, then turn. A turn here may also include a flip.', changed: ['Three buttons of steps'] },
    { t: 'Both stretches are 2', tag: 'TRY IT', set: { stage: 3, s1: 3, s2: 1, mode: 'sv' }, controls: SLIDERS,
      goal: s => s.s1 === 2 && s.s2 === 2, sol: { s1: 2, s2: 2 }, goalText: 'Set both stretches to 2.',
      body: `<p>The stretch step has two amounts: one along x, one along y. Move the sliders.</p><p>What shape do you get when both amounts are equal?</p>` },
    { t: 'Singular values', tag: 'IDEA', set: { stage: 3, s1: 3, s2: 1, mode: 'sv' }, controls: SLIDERS,
      body: `<p>The two stretch amounts are the <b>singular values</b>, written σ1 and σ2 (σ is the Greek letter sigma). They are listed from biggest to smallest. Here they are 3 and 1: the ellipse reaches 3 along its long axis and 1 along its short axis.</p><p>A big singular value is a direction that the matrix stretches a lot. Set one to 0 and the ellipse goes flat: the rank drops to 1.</p>`,
      key: 'Singular values are the stretch amounts, biggest first. The count of non-zero ones is the rank.', changed: ['Readouts: singular values and rank'] },
    { t: 'Drop the smaller stretch', tag: 'PREDICT', set: { stage: 3, s1: 3, s2: 1, mode: 'sv' },
      body: `<p>The stretches are 3 and 1. Keep the 3, and change the 1 to 0.</p><p>What happens to the ellipse?</p>`,
      predict: { options: ['It becomes a flat line segment', 'It becomes a smaller circle', 'Nothing changes'], answer: 0, reveal: { s2: 0 },
        why: 'With no stretch left in one direction, everything is squashed onto the other. The ellipse becomes a line, and the rank is 1. This is a rank-1 matrix.' } },
    { t: 'One piece may be enough', tag: 'TRY IT', set: { stage: 3, s1: 3, s2: 1, mode: 'low', approx: true }, controls: [['s2', 'smaller stretch', 0, 3, .1]],
      goal: s => kept(s) >= .99, sol: { s2: .3 }, goalText: 'Make the biggest stretch alone keep at least 99% of the matrix.',
      body: `<p>Blue: the true matrix, with stretches 3 and the slider value. Orange line: the matrix with only the biggest stretch kept.</p><p>With stretches 3 and 1, the orange line keeps 90% (measured with squares: 9 out of 9 + 1). Slide the smaller stretch down. When it is small, the orange line nearly matches the ellipse and little is lost.</p>` },
    { t: 'Where models use it', tag: 'IDEA', set: { stage: 3, s1: 3, s2: .3, mode: 'low', approx: true },
      body: `<p>A weight matrix with 4096 rows and 4096 columns holds 4096 × 4096 = 16,777,216 numbers. Keep only its 8 biggest stretches and the turns that go with them, and you store about 2 × 4096 × 8 = 65,536 numbers: 256 times fewer. This is a <b>low-rank approximation</b>.</p><p>LoRA, a popular way to fine-tune a model, uses the same low-rank idea. It keeps the big weight matrix fixed and trains only a small low-rank change added to it. LoRA learns that change directly. It does not run an SVD on the model.</p>`,
      key: 'Low rank means few big stretches. A huge matrix can be stored, or changed, with far fewer numbers.' },
    { t: 'Check yourself', tag: 'CHECK', set: { stage: 3, mode: 'sv' },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const p = R(3, 6), q = R(1, 2), rnk = R(1, 3), r = R(2, 10), vals = [R(2, 6), R(2, 6), R(2, 6), 0, 0].slice(0, 3).map((v, k) => (k < rnk ? v : 0));
        return [{ q: `A matrix has singular values ${p} and ${q}. A circle of radius 1 becomes an ellipse. How far does the ellipse reach along its long axis?`, a: p },
          { q: `A matrix has singular values ${vals.join(', ')}. What is its rank? (Count the ones that are not 0.)`, a: rnk },
          { q: `A 1000 × 1000 matrix has 1,000,000 numbers. A rank-${r} approximation stores two tables of 1000 × ${r} numbers. How many numbers is that?`, a: 2 * 1000 * r }]; } },
  ],
};

export default [vectorsLesson, dotLesson, normsLesson, multiplyLesson, detLesson, inverseLesson, rankLesson, eigenLesson, svdLesson];
