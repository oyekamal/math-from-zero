// Part 10 (Optimization) and Part 13 (Inside the models). Lessons are data; see core.js for the shape.
import { fmt, clamp, handle, arrowDefs, C } from '../engines.js';

const R = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const pick = a => a[R(0, a.length - 1)];
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
const sgn = () => (Math.random() < .5 ? -1 : 1);
const r2 = v => Math.round(v * 100) / 100;
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const INK = '#1d1b18', PAPER = '#fbf6ee';
const FILL = { g: '#b9dba0', o: '#f3c88d', b: '#a9c6ee', p: '#cfc0ee', r: '#f2aaa2', y: '#f6e2a0' };
const sig = z => 1 / (1 + Math.exp(-z));
const T = (x, y, str, extra = '') => `<text x="${x}" y="${y}" ${extra}>${str}</text>`;

/* =====================  PART 10  ===================== */

/* ---------- loss ---------- */
const LPTS = [[1, 2], [2, 2.6], [3, 3.9], [4, 4.1], [5, 5.4], [6, 5.6], [7, 7.1], [8, 7.4]];
const mse = (pts, m, b) => mean(pts.map(([x, y]) => (y - m * x - b) ** 2));
const lineDraw = s => {
  const line = x => s.m * x + s.b;
  const lab = p => { const e = Math.abs(p[1] - line(p[0])); return s.lab === 'sq' ? (s.pts.length < 4 ? `${fmt(e)}² = ${fmt(e * e)}` : fmt(e * e)) : fmt(e); };
  return {
    segs: s.pts.map(([x, y]) => [x, y, x, line(x), 'r', { w: 3 }]),
    curves: [{ f: line, c: 'b', w: 4 }],
    dots: s.pts.map(([x, y]) => [x, y, 'o']),
    texts: s.lab ? s.pts.map(p => [p[0] + .5, (p[1] + line(p[0])) / 2, lab(p), 'r']) : [],
  };
};
const bowlDraw = s => ({
  curves: [{ f: x => mse(s.pts, x, s.b), c: 'b', w: 4 }],
  segs: [[s.ax, 0, s.ax, mse(s.pts, s.ax, s.b), 'mut', { dash: true }]],
  texts: [[.12, 18.6, 'loss', 'mut'], [1.42, 1.3, 'slope m', 'mut']],
});
const BOWL = {
  view: 'bowl', x: [0, 1.6], y: [0, 20], b: 1.4, ax: .25, draw: bowlDraw,
  handles: [{ id: 'a', c: 'p', on: (x, s) => mse(s.pts, x, s.b), snap: .05, name: 'slope m', label: s => 'loss ' + fmt(mse(s.pts, s.ax, s.b)) }],
};
const MB = [['m', 'slope m', -.5, 2, .05], ['b', 'intercept b', -2, 8, .05]];
const lossLesson = {
  id: 'loss', part: 10, title: 'Loss', mins: 10, level: 'Core', engine: 'plot',
  blurb: 'One number says how wrong a model is. Training means making that number small.',
  learn: ['A model is a guess with knobs', 'An error is how far one point is missed', 'Loss = the average squared error', 'Loss plotted against a knob is a bowl'],
  base: { pts: LPTS, x: [0, 9], y: [0, 10], snap: .25, m: .5, b: 2, handles: [], draw: lineDraw, view: 'line', lab: null, ax: .25 },
  stats: s => {
    if (s.view === 'bowl') return [['SLOPE m', fmt(s.ax)], ['INTERCEPT b (FIXED)', fmt(s.b)], ['LOSS', fmt(mse(s.pts, s.ax, s.b))]];
    const two = [['SLOPE m', fmt(s.m)], ['INTERCEPT b', fmt(s.b)]];
    return s.noLoss ? two : [...two, ['LOSS', fmt(mse(s.pts, s.m, s.b))]];
  },
  steps: [
    { t: 'A line and eight points', tag: 'IDEA', controls: MB,
      body: `<p>Here are eight measured points. We want a straight line that fits them.</p><p>The line is a guess. Its slope <b>m</b> and its intercept <b>b</b> are two knobs. Move the sliders and watch the line move.</p>`,
      key: 'The knobs of a model are its parameters. Training is the search for good settings.' },
    { t: 'How wrong is one point', tag: 'IDEA', set: { lab: 'err' }, controls: MB,
      body: `<p>Each red segment is one <b>error</b>: how far the line misses a point, measured straight up or down. The number beside it is the length.</p><p>Move the sliders. Some segments grow while others shrink.</p>`,
      changed: ['Red segments: the miss at each point', 'The number on each segment is its length'] },
    { t: 'Big misses and small misses', tag: 'PREDICT', set: { pts: [[2, 3], [6, 7]], m: 0, b: 4, lab: 'err', noLoss: true },
      body: `<p>This flat line misses the left point by 1 and the right point by 3.</p><p>We will square each miss: multiply it by itself. After squaring, how much more does the big miss count than the small one?</p>`,
      predict: { options: ['3 times as much', '6 times as much', '9 times as much'], answer: 2, reveal: { lab: 'sq', noLoss: false },
        why: '1 × 1 = 1 and 3 × 3 = 9. Squaring makes big misses count far more: a miss three times as big counts nine times as much.' } },
    { t: 'One number for the whole line', tag: 'IDEA', set: { lab: 'sq' }, controls: MB,
      body: `<p>Square every error. Then take the average. That one number is the <b>loss</b>:</p><p>loss = (e₁² + e₂² + … + e₈²) ÷ 8</p><p>Read e₁² as "e one squared". The number on each segment is now its squared error. Squaring also makes a miss up count the same as a miss down.</p>`,
      key: 'Loss = the average squared error. Zero means a perfect fit. Lower is better.', changed: ['Numbers on segments are now squared errors', 'LOSS appears at the top'] },
    { t: 'Get the loss below 0.12', tag: 'TRY IT', set: { m: .2, b: 4, lab: 'sq' }, controls: MB,
      goal: s => mse(s.pts, s.m, s.b) < .12, sol: { m: .8, b: 1.2 }, goalText: 'Move the sliders until the loss is below 0.12.',
      body: `<p>Watch the red segments get shorter. Change one slider at a time. The loss at the top is your score.</p>` },
    { t: 'Change only the slope', tag: 'PREDICT', set: { m: .2, b: 1.4, noLoss: false }, controls: [MB[0]],
      body: `<p>Now keep b fixed at 1.4 and change only the slope m. Try a few slopes and look at the loss.</p><p>Imagine plotting the loss on the up axis and the slope m along the bottom. What shape would the curve have?</p>`,
      predict: { options: ['A straight line that slopes down', 'A bowl: down to one best slope, then up again', 'A wave with many hills and dips'], answer: 1, reveal: BOWL,
        why: 'Far from the best slope, the line misses badly on both sides, so the loss is large. Near the best slope the misses are small. A bowl is what you get.' } },
    { t: 'Loss as a bowl', tag: 'IDEA', set: BOWL,
      body: `<p>Now the bottom axis is the slope m. The height is the loss for that slope, with b fixed at 1.4. The purple point rides the curve. Drag it.</p><p>The bottom of the bowl is the best slope. Training means going there.</p>`,
      key: 'Training = finding the bottom of the loss bowl. With two knobs the bowl is a surface. With a billion knobs it is a shape we cannot draw.', changed: ['Bottom axis: slope m', 'Height: the loss for that slope'] },
    { t: 'Find the bottom', tag: 'TRY IT', set: BOWL, goal: s => mse(s.pts, s.ax, s.b) < .15, sol: { ax: .75 }, goalText: 'Drag the point to the bottom of the bowl: loss below 0.15.',
      body: `<p>Use the loss at the top as your guide. Click the point and press the arrow keys for small moves.</p>` },
    { t: 'Where this shows up in a model', tag: 'IDEA', set: { ...BOWL, ax: .75 },
      body: `<p>A language model has a loss too. It is one number that says how badly the model guessed the next words in its training text. It is called cross-entropy, and a later lesson explains it.</p><p>Training makes that number smaller. The knobs are billions of weights, not two.</p>`,
      key: 'Every model is trained against one loss number. The next lessons show how to push it down.' },
    { t: 'Check yourself', tag: 'CHECK', set: { lab: 'sq' },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const a = R(1, 5), b = R(1, 5), p = R(1, 3), q = R(1, 4), x = R(2, 6), e = R(1, 4) * sgn(), y = p * x + q + e;
        return [{ q: `A line misses two points by ${a} and by ${b}. What is the loss (the average squared miss)?`, a: (a * a + b * b) / 2 },
          { q: `The line is y = ${p}x + ${q}. At x = ${x} a data point sits at y = ${y}. How far is the miss? (a positive number)`, a: Math.abs(e) },
          { q: `Same line and same point. What is the squared miss?`, a: e * e }]; } },
  ],
};

/* ---------- gradient descent ---------- */
const gb = w => (w - 3) ** 2 / 2;
const gdDraw = s => {
  const w = s.ax, g = w - 3, L = gb(w), o = { curves: [{ f: gb, c: 'b', w: 4 }], segs: [], texts: [] };
  if (s.tan) o.segs.push([w - 1.3, L - 1.3 * g, w + 1.3, L + 1.3 * g, 'o', { w: 3 }]);
  if (s.arrow) { const nw = w - s.lr * g; o.segs.push([w, .4, nw, .4, 'g', { arrow: true, w: 5 }]); o.texts.push([(w + nw) / 2, 1.1, 'step ' + fmt(nw - w), 'g']); }
  return o;
};
const GDS = { x: [-1, 7], y: [0, 9], snap: .25, ax: -.5, lr: .3, n: 0, tan: false, arrow: false, draw: gdDraw,
  handles: [{ id: 'a', c: 'g', on: x => gb(x), snap: .25, name: 'weight w' }] };
const gdStep = s => ({ ax: s.ax - s.lr * (s.ax - 3), n: s.n + 1 });
const gdRun = (w0, lr, n) => { let w = w0; for (let k = 0; k < n; k++) w -= lr * (w - 3); return w; };
const gdAfter = gdRun(-.5, .3, 50);
const gradientDescentLesson = {
  id: 'gradient-descent', part: 10, title: 'Gradient Descent', mins: 9, level: 'Core', engine: 'plot',
  blurb: 'Feel the slope where you stand, take a step downhill, and repeat.',
  learn: ['A model cannot see the whole bowl, only the slope under it', 'Downhill is against the slope', 'New w = old w − lr × slope', 'Steps shrink as the bottom comes near'],
  base: GDS,
  stats: s => [['WEIGHT w', fmt(s.ax)], ['SLOPE', fmt(s.ax - 3)], ['LOSS', fmt(gb(s.ax))], ['STEPS', s.n]],
  steps: [
    { t: 'A bowl with one knob', tag: 'IDEA',
      body: `<p>Say a model has one knob, w. For each setting of w the loss has a height. The heights form a bowl. The green point is the current w.</p><p>We want the bottom. A model cannot see the whole bowl. It can only measure the slope at the spot where it stands. Drag the point to see the numbers change.</p>`,
      key: 'To lower the loss we only need to know which way is downhill.' },
    { t: 'The slope points uphill', tag: 'IDEA', set: { tan: true },
      body: `<p>The orange line touches the bowl at the point. Its slope is the slope of the loss there. Here it is −3.5: the line tilts down to the right, so the loss falls as w grows.</p><p>A positive slope means the loss falls as w shrinks. Drag the point to both sides and read the SLOPE.</p>`,
      key: 'The slope points uphill. Downhill is the opposite way.', changed: ['Orange line: the slope at the point'] },
    { t: 'Which way to step', tag: 'PREDICT', set: { ax: 5, tan: true, lr: .5 },
      body: `<p>The point sits at w = 5. The slope here is 2, so it is positive. To lower the loss, which way should w move?</p>`,
      predict: { options: ['Right, to a bigger w', 'Left, to a smaller w', 'The slope alone cannot tell'], answer: 1, reveal: { arrow: true },
        why: 'A positive slope means the loss climbs as w grows. So we go the other way, to the left. The green arrow shows a step of 0.5 × 2 = 1 to the left.' } },
    { t: 'The update rule', tag: 'IDEA', set: { tan: true, arrow: true }, actions: [['take a step', gdStep]],
      body: `<p>Step against the slope, and scale the step with a number we choose: the <b>learning rate</b>, lr. Here lr = 0.3.</p><p>w ← w − lr × slope</p><p>Read it: "new w equals old w minus lr times slope". From w = −0.5 the slope is −3.5, so the step is −0.3 × (−3.5) = +1.05, and w lands on 0.55. Press the button to take it.</p>`,
      key: 'w ← w − lr × slope. This one line is gradient descent.', changed: ['Green arrow: the step the rule will take'] },
    { t: 'Walk to the bottom', tag: 'TRY IT', set: { tan: true, arrow: true }, actions: [['take a step', gdStep], ['start again', () => ({ ax: -.5, n: 0 })]],
      goal: s => gb(s.ax) < .1, sol: { ax: 3, n: 8 }, goalText: 'Take steps until the loss is below 0.1.',
      body: `<p>Press the button and watch the steps. Notice how their length changes as you go.</p>` },
    { t: 'Where does it settle', tag: 'PREDICT', set: { tan: true },
      body: `<p>The point starts at w = −0.5 and the rule runs again and again with lr = 0.3. After 50 steps, where is w?</p>`,
      predict: { options: ['Close to the bottom, w = 3', 'It passes the bottom and keeps going', 'Half way, because the steps get too small'], answer: 0, reveal: { ax: gdAfter, n: 50, tan: true },
        why: 'The step is lr × slope, and the slope shrinks to 0 as the bottom comes near. So the steps shrink too. They never stop early, because the slope is only 0 at the bottom.' } },
    { t: 'Many knobs, same rule', tag: 'IDEA', set: { ax: 1.5, tan: true },
      body: `<p>A real model has millions or billions of weights. The slope then becomes a list with one number per weight. It is called the <b>gradient</b>.</p><p>Training applies the same rule to every weight at once: step against its own slope. Every neural network you use was trained by a refined version of this loop.</p>`,
      key: 'Training = measure the gradient, step against it, repeat.' },
    { t: 'Check yourself', tag: 'CHECK',
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const c = R(1, 5), d = R(2, 6), w0 = c + d, lr = pick([.1, .25, .5]), g = R(2, 9) * sgn();
        return [{ q: `The loss is (w − ${c})², so the slope at w is 2(w − ${c}). With w = ${w0} and lr = ${lr}, what is the new w?`, a: r2(w0 - lr * 2 * d) },
          { q: `At some w the slope is ${fmt(g)}. With lr = 0.1, how far does w move? (a positive number)`, a: r2(.1 * Math.abs(g)) },
          { q: `Same loss (w − ${c})² and lr = 0.25. Start at w = ${w0}. What is w after two steps?`, a: r2((w0 + 3 * c) / 4) }]; } },
  ],
};

/* ---------- learning rate ---------- */
const lrRun = (w0, lr, n) => { const h = [w0]; for (let k = 0; k < n; k++) h.push(h[h.length - 1] - lr * (h[h.length - 1] - 3)); return h; };
const lrState = (w0, lr, n) => { const h = lrRun(w0, lr, n); return { lr, hist: h, ax: h[n], n }; };
const lrDraw = s => {
  const H = s.hist, inb = w => w >= -3 && w <= 9 && gb(w) <= 16, segs = [];
  for (let k = 1; k < H.length; k++) if (inb(H[k - 1]) && inb(H[k])) segs.push([H[k - 1], gb(H[k - 1]), H[k], gb(H[k]), 'mut', { w: 2 }]);
  return { curves: [{ f: gb, c: 'b', w: 4 }], segs, dots: H.map((w, k) => [w, gb(w), k === H.length - 1 ? 'g' : 'o']).filter(d => inb(d[0])),
    texts: inb(s.ax) ? [] : [[3, 13, 'the point is off the chart', 'r']] };
};
const lrAct = [['take a step', s => { const w = s.ax - s.lr * (s.ax - 3); return { ax: w, hist: [...s.hist, w].slice(-40), n: s.n + 1 }; }],
  ['start again', () => ({ ax: -.5, hist: [-.5], n: 0 })]];
const LRC = [['lr', 'learning rate lr', .05, 2.4, .05]];
const lrSmall = lrState(-.5, .05, 10), lrBig = lrState(-.5, 2.2, 2);
const learningRateLesson = {
  id: 'learning-rate', part: 10, title: 'Learning Rate', mins: 8, level: 'Core', engine: 'plot',
  blurb: 'The step size is a number you pick. Too small is slow. Too big makes things worse.',
  learn: ['Small steps crawl', 'Big steps overshoot the bottom', 'Past a limit the steps grow and the loss blows up', 'The best learning rate has to be found by trying'],
  base: { x: [-3, 9], y: [0, 16], snap: .25, ax: -.5, lr: .3, n: 0, hist: [-.5], handles: [], draw: lrDraw },
  stats: s => [['WEIGHT w', fmt(s.ax)], ['DISTANCE FROM BOTTOM', fmt(Math.abs(s.ax - 3))], ['LOSS', fmt(gb(s.ax))], ['STEPS', s.n]],
  steps: [
    { t: 'The step size knob', tag: 'IDEA', controls: LRC, actions: lrAct,
      body: `<p>Same bowl as before. The bottom is at w = 3. The rule is w ← w − lr × slope.</p><p>Slide the learning rate, press the button, and watch the trail. Orange dots are past positions. The green dot is where w is now.</p>`,
      key: 'The learning rate lr is not learned. We choose it before training starts.', changed: ['A trail of dots shows every past step'] },
    { t: 'A very small lr', tag: 'PREDICT', set: { lr: .05 },
      body: `<p>Start at w = −0.5. The bottom is 3.5 away. With lr = 0.05, take 10 steps. Where is w?</p>`,
      predict: { options: ['At the bottom already', 'Past the bottom', 'Still less than half way there'], answer: 2, reveal: lrSmall,
        why: `Each step covers only 5% of the distance that is left. After 10 steps w is ${fmt(lrSmall.ax)}. The half way point is 1.25. A tiny lr is safe but slow, and a real model has no steps to waste.` } },
    { t: 'Reach the bottom fast', tag: 'TRY IT', set: { lr: .1 }, controls: LRC, actions: lrAct,
      goal: s => gb(s.ax) < .05 && s.n <= 3, sol: { lr: 1, ax: 3, n: 1, hist: [-.5, 3] }, goalText: 'Choose a learning rate so that 3 steps or fewer bring the loss below 0.05.',
      body: `<p>Set a learning rate. Press "start again", then take steps. If you use more than 3, start again.</p>` },
    { t: 'A learning rate of 2.2', tag: 'PREDICT', set: { lr: 2.2 },
      body: `<p>Now a big one. Start at w = −0.5 with lr = 2.2. What happens in the first few steps?</p>`,
      predict: { options: ['It reaches the bottom faster', 'It bounces across the bottom and settles', 'It bounces across the bottom and lands farther away each time'], answer: 2, reveal: lrBig,
        why: 'The first step is so long that it jumps over the bottom and lands higher up the other side. The next step is longer still. Each bounce is bigger, so the loss gets larger instead of smaller.' } },
    { t: 'Why there is a limit', tag: 'IDEA', set: { lr: 1.5 }, controls: LRC, actions: lrAct,
      body: `<p>For this bowl, each step multiplies the distance from the bottom by (1 − lr). With lr = 0.3 that is 0.7 each time: the distance shrinks. With lr = 1 it is 0: one step lands on the bottom.</p><p>For lr between 1 and 2 the point bounces across the bottom but still settles. Above 2 the factor is bigger than 1 in size, so the distance grows.</p>`,
      key: 'Too small crawls. Too big overshoots. Above a limit it blows up.' },
    { t: 'Make it blow up', tag: 'TRY IT', set: { lr: 1 }, controls: LRC, actions: lrAct,
      goal: s => Math.abs(s.ax - 3) > 20, sol: { lr: 2.4, ax: 30, hist: [-.5, 30], n: 7 }, goalText: 'Choose lr and take steps until w is more than 20 away from the bottom.',
      body: `<p>Pick a learning rate above 2 and keep stepping. Watch the loss at the top.</p>` },
    { t: 'In a real model', tag: 'IDEA', set: { lr: .3 },
      body: `<p>This bowl is simple, so the limit is exactly 2. In a real model the loss bowl is far steeper in some directions than others, and the safe limit changes during training. Nobody knows it in advance.</p><p>So the learning rate is one of the most tuned settings in training. Large models usually start small, rise for a short warm-up, then fall over time. If it is too big, the loss spikes or turns into nonsense numbers.</p>`,
      key: 'In practice the learning rate is found by trying and watching the loss curve.' },
    { t: 'Check yourself', tag: 'CHECK',
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const c = R(4, 8), d = R(2, 7), w0 = c + d, lr = pick([.1, .25, .5]), d2 = 4 * R(1, 4), e = R(1, 3);
        return [{ q: `The slope is (w − ${c}). With lr = ${lr} and w = ${w0}, what is w after one step?`, a: r2(w0 - lr * d) },
          { q: `With lr = 0.5 each step halves the distance to the bottom. The distance now is ${d2}. What is it after two steps?`, a: d2 / 4 },
          { q: `The slope is (w − ${c}). With lr = 2 and w = ${c + e}, what is w after one step?`, a: c - e }]; } },
  ],
};

/* ---------- mini-batches ---------- */
const MX = [0.22, 0.63, 0.55, 1.78, 0.33, 1.86, 0.36, 1.44, 0.54, 1.69, 1.93, 0.21, 1.2, 0.63, 1.31, 1.65, 0.49, 1.98, 1.63, 0.65, 0.39, 1.52, 1.64, 0.65, 0.65, 0.99, 1.71, 0.49, 0.36, 1.5, 0.71, 1.32, 1.04, 0.72, 0.7, 1.95, 1.84, 1, 0.69, 1.59, 1.81, 1.98, 1.6, 0.26, 0.51, 1.23, 0.83, 1.35, 0.64, 1.53, 1.17, 1.12, 0.6, 0.5, 0.21, 1.19, 1.02, 1.55, 1.78, 0.57];
const MY = [0.61, 1.24, 0.75, 2.4, 2.4, 2.25, 1.59, 1.85, 1.3, 4.35, 6.06, 1.5, 3.04, 0.56, 4.18, 4.14, 1.84, 4.73, 2.99, -0.88, 0.78, 3.75, 2.83, 2.75, 2.07, 2.75, 4.41, 1.28, 0.76, 5.17, 2.38, 2.69, 2.33, 2.86, 2.85, 2.56, 3.29, 2.02, 0.41, 2.88, 2.71, 3.3, 2.44, 1.35, 0.79, 1.25, 3.98, 2.81, 1.46, 2.86, 2.91, 2.57, 2.55, 0.21, 0.72, 1.62, 3.45, 4.37, 4.27, 1.52];
const MN = MX.length, ALL = MX.map((_, i) => i);
const mbLoss = w => mean(MX.map((x, i) => (MY[i] - w * x) ** 2));
const mbGrad = (w, idx) => -2 * mean(idx.map(i => MX[i] * (MY[i] - w * MX[i])));
const WSTAR = MX.reduce((a, x, i) => a + x * MY[i], 0) / MX.reduce((a, x) => a + x * x, 0);
const sample = (n, rand) => { const a = [...ALL]; for (let i = 0; i < n; i++) { const j = i + Math.floor(rand() * (MN - i)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
const fanAt = (w, n, rand, k = 15) => Array.from({ length: k }, () => mbGrad(w, sample(n, rand)));
const mbDraw = s => {
  const w = s.ax, hw = .45, tail = (x, g, c, wd) => { const L0 = mbLoss(x); return [x - hw, L0 - hw * g, x + hw, L0 + hw * g, c, { w: wd }]; };
  const segs = s.fan.map(g => tail(s.fanw, g, 'p', 2));
  const H = s.hist;
  for (let k = 1; k < H.length; k++) segs.push([H[k - 1], mbLoss(H[k - 1]), H[k], mbLoss(H[k]), 'mut', { w: 2 }]);
  segs.push(tail(w, mbGrad(w, ALL), 'g', 4));
  if (s.gb != null) segs.push(tail(s.gbw, s.gb, 'r', 4));
  return { curves: [{ f: mbLoss, c: 'b', w: 4 }], segs, dots: H.slice(0, -1).map(x => [x, mbLoss(x), 'mut']) };
};
const mbStep = s => { const g = mbGrad(s.ax, sample(s.n, Math.random)), w = clamp(+(s.ax - s.lr * g).toFixed(4), -1, 5);
  return { ax: w, gb: g, gbw: s.ax, fan: [], hist: [...s.hist, w].slice(-80), steps: s.steps + 1, seen: s.seen + s.n }; };
const mbFull = s => { const w = clamp(+(s.ax - s.lr * mbGrad(s.ax, ALL)).toFixed(4), -1, 5);
  return { ax: w, gb: null, fan: [], hist: [...s.hist, w].slice(-80), steps: s.steps + 1, seen: s.seen + MN }; };
const mbFan = s => ({ fan: fanAt(s.ax, s.n, Math.random), fanw: s.ax });
const mbReset = () => ({ ax: 0, gb: null, fan: [], hist: [0], steps: 0, seen: 0 });
const mbN = [['n', 'batch size n', 1, 60, 1]];
const mbFanReveal = { fan: fanAt(1.5, 1, rng(5)), fanw: 1.5 };
const miniBatchesLesson = {
  id: 'mini-batches', part: 10, title: 'Mini-batches', mins: 10, level: 'Core', engine: 'plot',
  blurb: 'Reading all the data for every step is too slow. A small random batch gives a noisy slope that still leads downhill.',
  learn: ['The true slope uses all the data', 'A batch slope is a cheap, noisy copy', 'Bigger batches are calmer but cost more', 'One pass over the data is an epoch'],
  base: { x: [-1, 5], y: [0, 16], snap: .1, ax: 0, n: 8, lr: .2, gb: null, gbw: 0, fan: [], fanw: 0, hist: [0], steps: 0, seen: 0, draw: mbDraw,
    handles: [{ id: 'a', c: 'b', on: x => mbLoss(x), snap: .1, name: 'weight w' }] },
  stats: s => {
    const gt = mbGrad(s.fanw, ALL), wrong = s.fan.filter(g => Math.sign(g) !== Math.sign(gt)).length;
    return [['WEIGHT w', fmt(s.ax)], ['TRUE SLOPE', fmt(mbGrad(s.ax, ALL))], ['LAST BATCH SLOPE', s.gb == null ? '—' : fmt(s.gb)],
      s.fan.length ? ['WRONG WAY', `${wrong} of ${s.fan.length}`] : ['EPOCHS DONE', fmt(s.seen / MN)]];
  },
  steps: [
    { t: 'The true loss uses all the data', tag: 'IDEA', actions: [['step with all the data', mbFull], ['start again', mbReset]],
      body: `<p>A model with one weight w fits 60 data points. For each w the loss is the average squared error over all 60. The blue curve is that loss, and the green line is its true slope at the blue point.</p><p>Press "step with all the data". Each step reads all 60 points. Real training sets have millions of points, so this is too slow.</p>`,
      key: 'The true slope needs every data point. That is the expensive part.', changed: ['Green line: the true slope at the point'] },
    { t: 'A step with a small batch', tag: 'IDEA', controls: mbN, actions: [['step with a batch of size n', mbStep], ['start again', mbReset]],
      body: `<p>Instead, pick n points at random. This is a <b>batch</b>. Work out the slope from only those points, and step against it.</p><p>The red line is the slope that batch gave. It is not exactly the green one. Press the button several times. The path is wobbly, yet it still goes down.</p>`,
      key: 'A batch slope is a cheap, noisy estimate of the true slope.', changed: ['Red line: the slope from the last batch', 'Grey trail: the path of w'] },
    { t: 'One example at a time', tag: 'PREDICT', set: { ax: 1.5, n: 1 },
      body: `<p>Use batches of size 1: one data point only. We draw 15 batches at w = 1.5 and look at each slope. The true slope is the green line. It slopes down, so w should grow.</p><p>Will every one of the 15 slopes point the same way?</p>`,
      predict: { options: ['Yes, every one slopes down like the green line', 'No: some batches give a slope that points the wrong way', 'No: all of them are much too small'], answer: 1, reveal: mbFanReveal,
        why: 'One point can sit on either side of the best fit, so its own slope can point the wrong way. Purple lines show the 15 slopes. A few slope up. Averaged over many points these errors cancel, which is why batches work.' } },
    { t: 'Bigger batch, calmer slope', tag: 'IDEA', set: { n: 8, ax: 1.5 }, controls: mbN, actions: [['draw 15 batches', mbFan]],
      body: `<p>Move the batch size slider, then draw 15 batches. The purple lines are the slopes of those batches.</p><p>With a bigger n the lines bunch up around the green line. The noise shrinks in proportion to 1 ÷ √n: a batch four times bigger has about half the noise. But each step then costs more.</p>`,
      key: 'Bigger batch: less noise, more cost per step.', changed: ['Purple lines: slopes of 15 random batches'] },
    { t: 'Find the best w with small batches', tag: 'TRY IT', set: { n: 8 }, controls: mbN, actions: [['step with a batch of size n', mbStep], ['start again', mbReset]],
      goal: s => Math.abs(s.ax - WSTAR) < .4 && s.steps >= 3 && s.n <= 8, sol: { ax: 2.1, steps: 6 }, goalText: 'Using a batch size of 8 or less, take at least 3 steps and bring w within 0.4 of the bottom.',
      body: `<p>Keep n at 8 or smaller. The bottom of the curve is near w = ${fmt(WSTAR)}. Some steps will go the wrong way. Keep stepping.</p>` },
    { t: 'How many steps to read the data', tag: 'PREDICT', set: { n: 10 },
      body: `<p>There are 60 data points. Each step uses a batch of 10 different points, and we keep going until every point has been used once.</p><p>How many steps is that?</p>`,
      predict: { options: ['6 steps', '10 steps', '60 steps'], answer: 0, reveal: { steps: 6, seen: 60 },
        why: '6 steps × 10 points = 60 points. The stat EPOCHS DONE now reads 1.' } },
    { t: 'An epoch', tag: 'IDEA', set: { n: 10 }, controls: mbN, actions: [['step with a batch of size n', mbStep], ['start again', mbReset]],
      body: `<p>One pass over all the data is an <b>epoch</b>. The number of steps in an epoch is the number of data points ÷ the batch size.</p><p>Step until EPOCHS DONE reaches 1. A batch step costs n points. A full step costs 60. Many cheap noisy steps beat a few exact ones.</p>`,
      key: 'Steps per epoch = data points ÷ batch size.' },
    { t: 'In a real model', tag: 'IDEA', set: { n: 8 },
      body: `<p>This method is called stochastic gradient descent. "Stochastic" means random. Real training shuffles the data and cuts it into batches, so each example is used once per epoch. Here we picked batches at random to keep the picture simple.</p><p>A batch is often thousands of examples. For large language models it is often millions of tokens per step.</p>`,
      key: 'Every large model is trained on noisy batch slopes, never on the full gradient.' },
    { t: 'Check yourself', tag: 'CHECK',
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const N = pick([600, 1200, 2400]), n = pick([20, 30, 40, 50, 60]), st = R(5, 20), bs = R(4, 16), w = R(1, 6), g = R(2, 9) * sgn();
        return [{ q: `A data set has ${N} examples and a batch has ${n}. How many steps make one epoch?`, a: N / n },
          { q: `After ${st} steps with batches of ${bs}, how many examples have been used in total?`, a: st * bs },
          { q: `w = ${w}, lr = 0.1, and a batch gives slope ${fmt(g)}. What is the new w?`, a: r2(w - .1 * g) }]; } },
  ],
};

/* ---------- momentum and Adam ---------- */
const AB = 50, ALOSS = p => .5 * (p[0] ** 2 + AB * p[1] ** 2), AGR = p => [p[0], AB * p[1]];
const aInit = () => ({ t: 0, gd: { p: [-5, 1], path: [[-5, 1]] }, mo: { p: [-5, 1], m: [0, 0], path: [[-5, 1]] }, ad: { p: [-5, 1], m: [0, 0], v: [0, 0], path: [[-5, 1]] } });
const aAdv = s => {
  const t = s.t + 1, g1 = AGR(s.gd.p), g2 = AGR(s.mo.p), g3 = AGR(s.ad.p);
  const gp = [s.gd.p[0] - s.lr * g1[0], s.gd.p[1] - s.lr * g1[1]];
  const mm = [.8 * s.mo.m[0] + g2[0], .8 * s.mo.m[1] + g2[1]], mp = [s.mo.p[0] - s.lr * mm[0], s.mo.p[1] - s.lr * mm[1]];
  const am = [.9 * s.ad.m[0] + .1 * g3[0], .9 * s.ad.m[1] + .1 * g3[1]], av = [.999 * s.ad.v[0] + .001 * g3[0] ** 2, .999 * s.ad.v[1] + .001 * g3[1] ** 2];
  const ap = [0, 1].map(k => s.ad.p[k] - s.lra * (am[k] / (1 - .9 ** t)) / (Math.sqrt(av[k] / (1 - .999 ** t)) + 1e-8));
  return { t, gd: { p: gp, path: [...s.gd.path, gp] }, mo: { p: mp, m: mm, path: [...s.mo.path, mp] }, ad: { p: ap, m: am, v: av, path: [...s.ad.path, ap] } };
};
const aRun = (n, lr) => { let s = { ...aInit(), lr, lra: .3 }; for (let k = 0; k < n; k++) s = { ...s, ...aAdv(s) }; return { t: s.t, gd: s.gd, mo: s.mo, ad: s.ad }; };
const aMany = k => s => { let c = { ...s }; for (let i = 0; i < k; i++) c = { ...c, ...aAdv(c) }; return { t: c.t, gd: c.gd, mo: c.mo, ad: c.ad }; };
const AMCOL = { gd: 'b', mo: 'o', ad: 'g' }, ANAME = { gd: 'plain', mo: 'momentum', ad: 'Adam' };
const aDraw = s => {
  const curves = [1, 4, 10, 20, 37.5, 60].map(c => ({ p: t => [Math.sqrt(2 * c) * Math.cos(t), Math.sqrt(2 * c / AB) * Math.sin(t)], t: [0, 2 * Math.PI], c: 'mut', w: 1.5 }));
  const segs = [], dots = [], texts = [];
  s.show.forEach((k, j) => {
    const P = s[k].path;
    for (let i = 1; i < P.length; i++) segs.push([P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], AMCOL[k], { w: 2.5 }]);
    dots.push([s[k].p[0], s[k].p[1], AMCOL[k]]);
    texts.push([-4.6, 3 - j * .55, ANAME[k], AMCOL[k]]);
  });
  dots.push([0, 0, 'ink', 'bottom']);
  return { curves, segs, dots, texts };
};
const aFix = s => { if (s.lrp != null && s.lrp !== s.lr) Object.assign(s, aInit()); s.lrp = s.lr; };
const aAct = [['take one step', aAdv], ['take 5 steps', aMany(5)], ['start again', () => aInit()]];
const aLrSlider = [['lr', 'learning rate (plain and momentum)', .01, .05, .005]];
const aGd10 = aRun(10, .03);
const aSolPlain = aRun(20, .03);
const adamLesson = {
  id: 'adam', part: 10, title: 'Momentum and Adam', mins: 10, level: 'Core', engine: 'plot',
  blurb: 'In a long narrow valley plain steps zig-zag. Two upgrades fix most of that: momentum and Adam.',
  learn: ['Contour lines show a valley', 'Plain steps zig-zag across it and crawl along it', 'Momentum remembers past steps', 'Adam also sizes each direction by its own slopes'],
  base: { x: [-6, 6], square: true, snap: .5, handles: [], draw: aDraw, show: ['gd'], lr: .03, lra: .3, ...aInit() },
  fix: aFix,
  stats: s => [...s.show.map(k => [ANAME[k].toUpperCase() + ' LOSS', fmt(ALOSS(s[k].p))]), ['STEPS', s.t]],
  steps: [
    { t: 'A long narrow valley', tag: 'IDEA',
      body: `<p>Now the model has two weights. The picture is a map. Each grey ring is a line of equal loss, like a contour line on a hill map. The bottom is the black dot in the middle.</p><p>This valley is much steeper across (up and down) than along (left and right). Many real loss surfaces look like this. The blue dot is where we start.</p>`,
      key: 'Contour lines close together mean a steep slope. Far apart means a gentle one.', changed: ['Grey rings: lines of equal loss', 'Blue dot: the start'] },
    { t: 'Plain steps zig-zag', tag: 'IDEA', actions: aAct,
      body: `<p>Take plain gradient descent steps with lr = 0.03. The slope across the valley is steep, so each step swings from one side to the other. The slope along it is gentle, so progress to the right is slow.</p><p>Press the button and watch the zig-zag.</p>`,
      key: 'Steep directions make plain steps swing. Gentle directions make them crawl.', changed: ['Blue trail: plain gradient descent'] },
    { t: 'Tame the zig-zag', tag: 'TRY IT', controls: aLrSlider, actions: aAct, set: { lr: .02 },
      goal: s => ALOSS(s.gd.p) < 5 && s.t <= 20 && s.t > 0, sol: { ...aSolPlain, lr: .03 }, goalText: 'Choose lr, then take 20 steps or fewer, so that the plain loss falls below 5.',
      body: `<p>Try different learning rates. Changing lr starts the trail again. Too small crawls. Above about 0.04 the swing across the valley grows and the path blows up.</p>` },
    { t: 'Progress along the valley', tag: 'PREDICT', set: { show: ['gd', 'mo'] },
      body: `<p>Momentum gives the point a memory. Along the valley, every slope points the same way, so each new push adds to the push before.</p><p>After 10 steps, which is farther along the valley, plain (blue) or momentum (orange)?</p>`,
      predict: { options: ['Plain', 'Momentum', 'They are level'], answer: 1, reveal: { ...aGd10, show: ['gd', 'mo'] },
        why: `The pushes along the valley pile up. After 10 steps plain has reached x = ${fmt(aGd10.gd.p[0])} and momentum x = ${fmt(aGd10.mo.p[0])}. The bottom is at 0.` } },
    { t: 'Momentum', tag: 'IDEA', set: { show: ['gd', 'mo'] }, actions: aAct,
      body: `<p>Momentum keeps a velocity v. Each step, v keeps 0.8 of the old value and adds the new slope:</p><p>v ← 0.8 × v + slope, then w ← w − lr × v</p><p>Read it: "new v is 0.8 of old v plus the slope". Old slopes still count, but less and less: 0.8, then 0.64. (0.9 is more common. We use 0.8 to keep the picture calm.)</p><p>Momentum can overshoot the bottom and swing back. It settles later.</p>`,
      key: 'Momentum = a fading memory of past slopes. It speeds up along steady directions.', changed: ['Orange trail: momentum'] },
    { t: 'Who gets the bigger step', tag: 'PREDICT', set: { show: ['gd', 'ad'] },
      body: `<p>Adam keeps track of how big each direction's slope has been lately, and divides that direction's step by it.</p><p>In this valley the slopes are large across and small along. What does the division do?</p>`,
      predict: { options: ['Bigger steps along the valley, smaller steps across it', 'Smaller steps along the valley, bigger steps across it', 'Nothing: the two effects cancel'], answer: 0, reveal: { ...aGd10, show: ['gd', 'ad'] },
        why: `Dividing by a large number shrinks the step, and dividing by a small one boosts it. Across the valley the slopes are big, so those steps shrink. Along it they are small, so those steps grow. After 10 steps Adam (green) is at x = ${fmt(aGd10.ad.p[0])}. Plain is at ${fmt(aGd10.gd.p[0])}.` } },
    { t: 'Adam', tag: 'IDEA', set: { show: ['gd', 'mo', 'ad'] }, actions: aAct,
      body: `<p>Adam keeps two running averages for each weight: m, the average slope, and s, the average of the slope squared. Then:</p><p>m ← 0.9 × m + 0.1 × slope &nbsp; s ← 0.999 × s + 0.001 × slope²</p><p>w ← w − lr × m ÷ √s</p><p>√s is the typical size of the slope. So each step is about "average direction" times lr, whatever the scale. Real Adam also corrects m and s for the first few steps, and adds a tiny number to √s to avoid dividing by zero. The picture includes both.</p><p>Adam's lr is a different kind of number, about how far each weight moves per step. Here it is 0.3.</p>`,
      key: 'Adam: each weight steps by (average slope) ÷ (typical size of its slope).', changed: ['Green trail: Adam'] },
    { t: 'Where this shows up in a model', tag: 'IDEA', set: { show: ['gd', 'mo', 'ad'], ...aRun(15, .03) }, actions: aAct,
      body: `<p>Most large language models are trained with Adam or a close variant such as AdamW. Each weight gets its own scale. The price is memory: Adam stores two extra numbers, m and s, for every weight.</p><p>Real losses are not clean valleys like this one, so Adam is not always faster. It is popular because it works well with little tuning.</p>`,
      key: 'Adam is the usual optimiser for transformers. It stores two extra numbers per weight.' },
    { t: 'Check yourself', tag: 'CHECK', set: { show: ['gd'] },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const v = R(1, 5) * 10, g = R(1, 9), vn = .8 * v + g, m = R(1, 9), sc = pick([2, 4, 5, 10]);
        return [{ q: `Momentum: v ← 0.8 × v + slope. The old v is ${v} and the slope is ${g}. What is the new v?`, a: r2(vn) },
          { q: `With lr = 0.01 and the new v = ${r2(vn)}, how far does w move? (a positive number)`, a: r2(.01 * vn) },
          { q: `Adam: the average slope m is ${m} and the typical slope size is ${sc}. With lr = 0.2, how big is the step? (m ÷ size × lr)`, a: r2(.2 * m / sc) }]; } },
  ],
};

/* ---------- regularisation (custom: curve on the left, weights on the right) ---------- */
const RPX = [-.9, -.7, -.5, -.3, -.1, .1, .3, .5, .7, .9];
const rTrue = x => .8 * Math.sin(2.6 * x);
const RPY = RPX.map((x, i) => rTrue(x) + [.25, -.3, .2, -.2, .3, -.25, .15, .3, -.25, .2][i]);
const RD = 8, rFeat = x => Array.from({ length: RD }, (_, j) => x ** (j + 1));
const RZ = RPX.map(rFeat), RN = RPX.length;
const RZM = Array.from({ length: RD }, (_, j) => mean(RZ.map(r => r[j]))), RYM = mean(RPY);
const RZC = RZ.map(r => r.map((v, j) => v - RZM[j])), RYC = RPY.map(v => v - RYM);
const gauss = (A, b) => {
  const m = b.length; A = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < m; i++) {
    let p = i; for (let r = i + 1; r < m; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]];
    for (let r = i + 1; r < m; r++) { const k = A[r][i] / A[i][i]; for (let c = i; c <= m; c++) A[r][c] -= k * A[i][c]; }
  }
  const x = Array(m).fill(0);
  for (let i = m - 1; i >= 0; i--) { let t = A[i][m]; for (let c = i + 1; c < m; c++) t -= A[i][c] * x[c]; x[i] = t / A[i][i]; }
  return x;
};
const ridgeW = lam => gauss(Array.from({ length: RD }, (_, i) => Array.from({ length: RD }, (_, j) => RZC.reduce((s, r) => s + r[i] * r[j], 0) / RN + (i === j ? lam : 0))),
  Array.from({ length: RD }, (_, i) => RZC.reduce((s, r, k) => s + r[i] * RYC[k], 0) / RN));
const lassoW = lam => {
  const w = Array(RD).fill(0);
  for (let it = 0; it < 1500; it++) for (let j = 0; j < RD; j++) {
    let rho = 0, a = 0;
    for (let i = 0; i < RN; i++) { let r = RYC[i]; for (let k = 0; k < RD; k++) if (k !== j) r -= RZC[i][k] * w[k]; rho += 2 / RN * RZC[i][j] * r; a += 2 / RN * RZC[i][j] ** 2; }
    w[j] = Math.sign(rho) * Math.max(Math.abs(rho) - lam, 0) / a;
  }
  return w;
};
const rCache = new Map();
const rFit = s => {
  const lam = s.off ? 1e-8 : 10 ** s.lg, key = s.mode + '|' + lam;
  if (!rCache.has(key)) {
    const w = s.mode === 'l1' ? lassoW(lam) : ridgeW(lam), b = RYM - w.reduce((t, v, j) => t + v * RZM[j], 0);
    const f = x => b + rFeat(x).reduce((t, v, j) => t + v * w[j], 0);
    const grid = Array.from({ length: 39 }, (_, k) => -.95 + k * .05);
    rCache.set(key, { w, f, rms: Math.sqrt(mean(RPX.map((x, i) => (f(x) - RPY[i]) ** 2))), terr: Math.sqrt(mean(grid.map(x => (f(x) - rTrue(x)) ** 2))),
      zeros: w.filter(v => v === 0).length, wmax: Math.max(...w.map(Math.abs)) });
  }
  return rCache.get(key);
};
const RSUP = ['x', 'x²', 'x³', 'x⁴', 'x⁵', 'x⁶', 'x⁷', 'x⁸'];
const regEngine = {
  vb: '0 0 800 440',
  render(s) {
    const F = rFit(s), L = 60, Rr = 500, Tp = 30, Bt = 390;
    const X = x => L + (x + 1.1) / 2.2 * (Rr - L), Y = y => Bt - (y + 2) / 4 * (Bt - Tp);
    let o = `<clipPath id="rc"><rect x="${L}" y="${Tp}" width="${Rr - L}" height="${Bt - Tp}"/></clipPath><rect x="${L}" y="${Tp}" width="${Rr - L}" height="${Bt - Tp}" fill="${PAPER}" stroke="#dccfbc" stroke-width="1.5"/>`;
    for (const v of [-1, 0, 1]) o += `<line x1="${X(v)}" y1="${Tp}" x2="${X(v)}" y2="${Bt}" class="g0"/>${T(X(v), Bt + 22, fmt(v), 'class="tick"')}<line x1="${L}" y1="${Y(v)}" x2="${Rr}" y2="${Y(v)}" class="g0"/>${T(L - 10, Y(v) + 5, fmt(v), 'class="tick" style="text-anchor:end"')}`;
    const path = f => { let p = ''; for (let k = 0; k <= 160; k++) { const x = -1.1 + 2.2 * k / 160; p += `${k ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`; } return p; };
    o += '<g clip-path="url(#rc)">';
    if (s.truth) o += `<path d="${path(rTrue)}" fill="none" stroke="${C.g}" stroke-width="3" stroke-dasharray="7 6"/>`;
    o += `<path d="${path(F.f)}" fill="none" stroke="${C.b}" stroke-width="4" stroke-linejoin="round"/></g>`;
    RPX.forEach((x, i) => { o += `<circle cx="${X(x)}" cy="${Y(RPY[i])}" r="7" fill="${FILL.o}" stroke="${INK}" stroke-width="2"/>`; });
    o += T(L + 8, Tp + 20, s.truth ? 'blue: the fit    dashed green: the true curve' : 'blue: the fit    orange: the data', 'class="lbl" style="text-anchor:start"');
    // weights
    const Z = 655, K = 11, RowY = i => 100 + i * 36;
    o += T(675, 62, 'weights', 'class="lbl big"') + `<line x1="${Z}" y1="${RowY(0) - 18}" x2="${Z}" y2="${RowY(RD - 1) + 18}" stroke="${INK}" stroke-width="2"/>`;
    F.w.forEach((w, i) => {
      const len = clamp(w, -6, 6) * K, y = RowY(i), zero = w === 0;
      o += T(572, y + 5, RSUP[i], 'class="tick" style="text-anchor:start"');
      if (!zero) o += `<rect x="${Math.min(Z, Z + len)}" y="${y - 11}" width="${Math.abs(len)}" height="22" fill="${w > 0 ? FILL.b : FILL.r}" stroke="${INK}" stroke-width="2"/>`;
      o += T(793, y + 5, zero ? '0' : fmt(w), `class="lbl" style="text-anchor:end" fill="${zero ? C.g : INK}"`);
    });
    o += T(675, 420, s.mode === 'l1' ? 'L1 penalty' : 'L2 penalty', 'class="lbl"');
    return o;
  },
  drag() { return null; }, key() { return null; },
};
const lamText = s => s.off ? 'none' : '10^' + fmt(s.lg);
const RLG = [['lg', 'penalty strength: 10 to the power', -6, 0, .5]];
const MODEACT = [['use L2 penalty', () => ({ mode: 'l2' })], ['use L1 penalty', () => ({ mode: 'l1' })]];
const regularisationLesson = {
  id: 'regularisation', part: 10, title: 'Regularisation', mins: 10, level: 'Core', engine: regEngine,
  blurb: 'A model with many knobs can memorise noise. A penalty on big weights keeps it honest.',
  learn: ['Too many knobs chase noise', 'A penalty on big weights smooths the fit', 'Too much penalty flattens everything', 'L1 sets some weights to exactly 0'],
  base: { mode: 'l2', lg: -6, off: false, truth: false },
  stats: s => { const F = rFit(s); return [['PENALTY STRENGTH', lamText(s)], ['ERROR ON THE DATA', fmt(F.rms)], ['BIGGEST WEIGHT', fmt(F.wmax)], s.truth ? ['ERROR VS TRUE CURVE', fmt(F.terr)] : ['WEIGHTS EXACTLY 0', F.zeros]]; },
  steps: [
    { t: 'A curve with too many knobs', tag: 'IDEA', set: { off: true },
      body: `<p>Ten noisy points. The curve is made from the powers of x: x, x², and so on up to x⁸. Each power has its own weight, shown on the right. With 8 weights and an intercept the curve has 9 knobs for 10 points.</p><p>It passes close to every point, but it wiggles between them and swings at the ends. It has learned the noise as well as the pattern. This is <b>overfitting</b>. Look at the huge weights.</p>`,
      key: 'A flexible model with no restraint will fit noise. The weights grow very large to do it.', changed: ['Orange points: the data', 'Right: the 8 weights, as bars and numbers'] },
    { t: 'A penalty for big weights', tag: 'PREDICT', set: { lg: -6 },
      body: `<p>Change the loss. Add a cost for big weights:</p><p>loss = average squared error + λ × (w₁² + w₂² + … + w₈²)</p><p>λ is the penalty strength. Read it "lambda". A bigger λ makes big weights more expensive. What happens to the curve when the penalty is strong?</p>`,
      predict: { options: ['It gets wigglier', 'It gets smoother, and flatter if the penalty is very strong', 'Nothing changes'], answer: 1, reveal: { lg: -1 },
        why: 'To keep the penalty small, the model has to use small weights. Small weights cannot make sharp wiggles. The curve smooths out. This is called L2 regularisation, or ridge.' } },
    { t: 'Turn the penalty up', tag: 'IDEA', set: { lg: -3 }, controls: RLG,
      body: `<p>Slide the penalty strength. The scale is a power of 10: −6 means 0.000001 and 0 means 1.</p><p>Watch the bars on the right shrink as the penalty grows. The error on the data goes up a little, because the curve no longer chases every point.</p>`,
      key: 'The penalty trades a little fit on the data for smaller weights.', changed: ['Slider: penalty strength λ'] },
    { t: 'Tame the curve', tag: 'TRY IT', set: { lg: -6 }, controls: RLG,
      goal: s => { const F = rFit(s); return F.wmax < 2 && F.rms < .25; }, sol: { lg: -2.5 }, goalText: 'Make the biggest weight smaller than 2 while the error on the data stays below 0.25.',
      body: `<p>Too little penalty leaves big weights. Too much flattens the curve and the error rises. Find the middle.</p>` },
    { t: 'Is the smooth curve better', tag: 'IDEA', set: { lg: -6, truth: true }, controls: RLG,
      body: `<p>Because we made this data, we know the curve that made it: the dashed green line. A real problem has no such line, so people keep some data aside and test on it. Here we can compare directly.</p><p>Look at ERROR VS TRUE CURVE as you slide. With no penalty it is large. In the middle it is smallest. With a very strong penalty it rises again, because the fit ignores the data.</p>`,
      key: 'Too little penalty chases noise. Too much ignores the data. The best value is in the middle.', changed: ['Dashed green: the true curve behind the data'] },
    { t: 'A different penalty', tag: 'PREDICT', set: { mode: 'l2', lg: -2.5 },
      body: `<p>Another penalty adds the sizes of the weights instead of their squares:</p><p>loss = average squared error + λ × (|w₁| + |w₂| + … + |w₈|)</p><p>This is L1 regularisation. The bars now show the L2 fit. What will L1 do to the weights, at the same strength?</p>`,
      predict: { options: ['Shrink all weights a little, none exactly 0', 'Push some weights to exactly 0', 'Make all weights equal'], answer: 1, reveal: { mode: 'l1' },
        why: 'L1 pulls on each weight with the same force, however small the weight is, so small weights get pulled all the way to 0 and stay there. L2 pulls weakly on small weights, so they shrink but stay above 0.' } },
    { t: 'L2 shrinks, L1 removes', tag: 'IDEA', set: { mode: 'l1', lg: -2.5 }, controls: RLG, actions: MODEACT,
      body: `<p>Switch between the two penalties and slide the strength. Compare the bars.</p><p>L2 makes every weight smaller. L1 sets some weights to exactly 0, so those powers drop out of the model. Zero weights are shown in green.</p>`,
      key: 'L2 shrinks all weights. L1 pushes some to exactly 0.', changed: ['Buttons: switch between L2 and L1'] },
    { t: 'Zero out four weights', tag: 'TRY IT', set: { mode: 'l2', lg: -3 }, controls: RLG, actions: MODEACT,
      goal: s => { const F = rFit(s); return s.mode === 'l1' && F.zeros >= 4 && F.rms < .25; }, sol: { mode: 'l1', lg: -2.5 }, goalText: 'Use L1 and find a strength that sets at least 4 weights to exactly 0 while the error on the data stays below 0.25.',
      body: `<p>Start by switching to L1. Then slide the strength. More penalty means more zeros, but the error rises too.</p>` },
    { t: 'Where this shows up in a model', tag: 'IDEA', set: { mode: 'l2', lg: -2.5 },
      body: `<p>Large models are usually trained with weight decay, which works like an L2 penalty: it keeps weights from growing without limit. Dropout is another way to keep a network honest: during training it switches off a random part of the network at each step.</p>`,
      key: 'Regularisation is a standard part of training. Weight decay is the common form.' },
    { t: 'Check yourself', tag: 'CHECK',
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const a = R(1, 4) * sgn(), b = R(1, 4) * sgn(), c = R(1, 4) * sgn(), mse2 = R(1, 9) / 10, p = R(1, 3), q = R(1, 3);
        return [{ q: `The weights are ${fmt(a)}, ${fmt(b)} and ${fmt(c)}. With λ = 0.1, what is the L2 penalty λ × (w₁² + w₂² + w₃²)?`, a: r2(.1 * (a * a + b * b + c * c)) },
          { q: `Same weights. With λ = 0.5, what is the L1 penalty λ × (|w₁| + |w₂| + |w₃|)?`, a: r2(.5 * (Math.abs(a) + Math.abs(b) + Math.abs(c))) },
          { q: `The average squared error is ${mse2}. There are two weights, ${p} and ${q}, and an L2 penalty with λ = 0.1. What is the total loss?`, a: r2(mse2 + .1 * (p * p + q * q)) }]; } },
  ],
};

/* =====================  PART 13  ===================== */

/* ---------- neuron ---------- */
const zOf = (s, x, y) => s.w1 * x + s.w2 * y + s.b;
const rectOf = s => { const h = (s.x[1] - s.x[0]) * 380 / 700 / 2, c = s.yc || 0; return [s.x[0], c - h, s.x[1], c + h]; };
const halfPlane = s => {
  const [x0, y0, x1, y1] = rectOf(s), poly = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], out = [];
  for (let i = 0; i < 4; i++) {
    const a = poly[i], b = poly[(i + 1) % 4], fa = zOf(s, ...a), fb = zOf(s, ...b);
    if (fa > 0) out.push(a);
    if ((fa > 0) !== (fb > 0)) { const t = fa / (fa - fb); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); }
  }
  return out;
};
const nnOk = s => s.pts.filter(([x, y, t]) => (zOf(s, x, y) > 0 ? 1 : 0) === t).length;
const planeDraw = s => {
  const nn = s.w1 ** 2 + s.w2 ** 2, hp = halfPlane(s), len = Math.sqrt(nn);
  const line = (w1, w2, b, c, dash) => ({ p: t => [-b * w1 / nn - t * w2 / len, -b * w2 / nn + t * w1 / len], t: [-15, 15], c, w: dash ? 2 : 3, dash });
  const curves = nn > 1e-9 ? [line(s.w1, s.w2, s.b, 'ink')] : [];
  if (s.ghost && nn > 1e-9) { const [g1, g2, gb2] = s.ghost, gn = g1 * g1 + g2 * g2, gl = Math.sqrt(gn); curves.push({ p: t => [-gb2 * g1 / gn - t * g2 / gl, -gb2 * g2 / gn + t * g1 / gl], t: [-15, 15], c: 'mut', w: 2, dash: true }); }
  return {
    polys: hp.length > 2 ? [[hp, 'g']] : [], curves,
    dots: s.pts.map(([x, y, t]) => [x, y, t ? 'g' : 'o', String(t) + ((zOf(s, x, y) > 0 ? 1 : 0) === t ? '' : ' ✗')]),
    texts: s.note ? [[s.x[0] + (s.x[1] - s.x[0]) / 2, rectOf(s)[3] - .25, s.note, 'r']] : [],
  };
};
const actDraw = s => {
  const z = s.ax, rl = Math.max(0, z);
  return { curves: [{ f: x => Math.max(0, x), c: 'p', w: 4 }, { f: x => sig(x), c: 'y', w: 4 }], segs: [[z, -1, z, rl, 'mut', { dash: true }]],
    dots: [[z, rl, 'p', fmt(rl)], [z, sig(z), 'y', fmt(sig(z))]], texts: [[2.4, 3.55, 'ReLU', 'p'], [3.2, 1.45, 'sigmoid', 'y']] };
};
const IN = { id: 'a', c: 'b', name: 'input point', snap: .25, label: s => `(${fmt(s.ax)}, ${fmt(s.ay)})` };
const NSL = [['w1', 'weight w1', -3, 3, .25], ['w2', 'weight w2', -3, 3, .25], ['b', 'bias b', -3, 3, .25]];
const GROUPS = [[1.25, 1.5, 1], [2, .5, 1], [1.5, -1, 1], [-1.5, 1, 0], [-2, -.5, 0], [-.5, -1.5, 0]];
const GATE = (a, b, c, d) => [[0, 0, a], [1, 0, b], [0, 1, c], [1, 1, d]];
const AND = GATE(0, 0, 0, 1), XOR = GATE(0, 1, 1, 0);
const GSET = { x: [-1.5, 2.5], yc: .5 };
const neuronLesson = {
  id: 'neuron', part: 13, title: 'A Neuron', mins: 10, level: 'Core', engine: 'plot',
  blurb: 'Multiply the inputs by weights, add a bias, squash the result. That is one neuron.',
  learn: ['A neuron = weighted sum + bias, then an activation', 'With two inputs its boundary is a straight line', 'ReLU and sigmoid are common activations', 'One neuron cannot do XOR'],
  base: { x: [-4, 4], square: true, snap: .25, w1: 1, w2: 1, b: 0, ax: 1.5, ay: 1, pts: [], handles: [IN], draw: planeDraw, view: 'plane' },
  stats: s => {
    if (s.view === 'act') return [['z', fmt(s.ax)], ['ReLU(z)', fmt(Math.max(0, s.ax))], ['sigmoid(z)', fmt(sig(s.ax))]];
    if (s.pts.length) return [['CORRECT', `${nnOk(s)} of ${s.pts.length}`], ['w1, w2, b', `${fmt(s.w1)}, ${fmt(s.w2)}, ${fmt(s.b)}`]];
    const z = zOf(s, s.ax, s.ay);
    return [['INPUT x1, x2', `${fmt(s.ax)}, ${fmt(s.ay)}`], ['WEIGHTS, BIAS', `${fmt(s.w1)}, ${fmt(s.w2)}, ${fmt(s.b)}`], ['z', fmt(z)], ['SIDE', z > 0 ? 'fires' : 'quiet']];
  },
  steps: [
    { t: 'Weigh the inputs', tag: 'IDEA',
      body: `<p>A neuron takes numbers in. Here there are two: x1 and x2. They are the position of the blue point. The neuron multiplies each input by a <b>weight</b>, adds a <b>bias</b>, and gets one number:</p><p>z = w1 × x1 + w2 × x2 + b</p><p>The simplest neuron "fires" (says 1) when z is above 0, and stays quiet otherwise. Drag the blue point and watch z change. Here w1 = 1, w2 = 1 and b = 0.</p>`,
      key: 'A neuron computes z = w1 × x1 + w2 × x2 + b. The sign of z is its decision.', changed: ['Blue point: the two inputs', 'Black line: where z = 0', 'Green side: where the neuron fires'] },
    { t: 'Weights tilt, bias slides', tag: 'IDEA', controls: NSL,
      body: `<p>All the points where z = 0 lie on a straight line. That is the neuron's decision boundary. Points on the green side fire.</p><p>Change w1 and w2 and the line turns. Change b and it slides sideways. Try each slider.</p>`,
      key: 'Weights set the direction of the boundary. The bias sets where it sits.' },
    { t: 'Split the two groups', tag: 'TRY IT', set: { pts: GROUPS, w1: 1, w2: -1, b: 0, handles: [] }, controls: NSL,
      goal: s => nnOk(s) === s.pts.length, sol: { w1: 1, w2: 1, b: 0 }, goalText: 'Make the neuron fire for every point labelled 1 and stay quiet for every point labelled 0.',
      body: `<p>Green points should fire (label 1). Orange points should stay quiet (label 0). A cross marks a wrong one. Use the sliders.</p>` },
    { t: 'Double everything', tag: 'PREDICT', set: { w1: 1, w2: 1, b: -1, ax: 1.5, ay: 1, ghost: null },
      body: `<p>The boundary is the line x1 + x2 = 1. Now we double all three numbers: w1 = 2, w2 = 2, b = −2. What happens to the boundary line?</p>`,
      predict: { options: ['It moves farther from the middle', 'It stays exactly where it is', 'It turns'], answer: 1, reveal: { w1: 2, w2: 2, b: -2, ghost: [1, 1, -1] },
        why: 'z = 2x1 + 2x2 − 2 is exactly twice the old z. It is 0 at the same points, so the line is the same, and the same points fire. Only the size of z changed: look at z in the stats. Bigger z means a sharper decision once an activation is added.' } },
    { t: 'The activation', tag: 'IDEA', set: { view: 'act', x: [-4, 4], square: false, y: [-1, 4], ax: 1, handles: [{ id: 'a', c: 'p', on: x => Math.max(0, x), snap: .25, name: 'z' }], draw: actDraw },
      body: `<p>Real neurons do not make a hard yes or no. They pass z through an <b>activation function</b>. Two common ones are drawn here. Drag the point along z.</p><p><b>ReLU</b> keeps positive z and turns negative z into 0. <b>Sigmoid</b> squeezes any z into a number between 0 and 1, with sigmoid(0) = 0.5.</p><p>Without a bend like these, stacking neurons would add nothing: layers of straight maps collapse into one straight map.</p>`,
      key: 'neuron output = activation(w1 × x1 + w2 × x2 + b)', changed: ['Purple: ReLU', 'Yellow: sigmoid'] },
    { t: 'Build an AND neuron', tag: 'TRY IT', set: { ...GSET, pts: AND, w1: 1, w2: 1, b: 0, handles: [] }, controls: NSL,
      goal: s => nnOk(s) === 4, sol: { w1: 1, w2: 1, b: -1.5 }, goalText: 'Make the neuron fire only when both inputs are 1.',
      body: `<p>The four points are the inputs (0, 0), (1, 0), (0, 1) and (1, 1). The label says what the neuron should answer. AND means 1 only when both inputs are 1.</p><p>Hint: change the bias.</p>` },
    { t: 'Can one neuron do XOR', tag: 'PREDICT', set: { ...GSET, pts: XOR, w1: 1, w2: 1, b: -1.5, handles: [] }, controls: NSL,
      body: `<p>XOR means "one or the other, but not both": the answer is 1 for (1, 0) and (0, 1), and 0 for (0, 0) and (1, 1).</p><p>Try the sliders. Then decide: is there any choice of w1, w2 and b that gets all four right?</p>`,
      predict: { options: ['Yes, with the right weights and bias', 'No: no straight line has both 1s on one side and both 0s on the other', 'Yes, but only with a negative bias'], answer: 1, reveal: { w1: 1, w2: 1, b: -.5, note: 'No line gets 4 of 4' },
        why: 'The two 1s sit at opposite corners and so do the two 0s. Any straight line that puts both 1s on one side also puts a 0 on that side. The best a single neuron can do is 3 of 4.' } },
    { t: 'Where this shows up in a model', tag: 'IDEA', set: { ...GSET, pts: XOR, w1: 1, w2: 1, b: -.5, handles: [] },
      body: `<p>A layer of a neural network is many neurons side by side. All their weighted sums are one matrix multiplication, and then the activation is applied to each result.</p><p>XOR needs two layers: neurons in the first layer cut the space with several lines, and a neuron in the second layer combines them. The next lesson trains such a network.</p>`,
      key: 'A layer = matrix multiply + bias + activation. One neuron is a straight cut. Stacked layers can make any shape.' },
    { t: 'Check yourself', tag: 'CHECK', set: { pts: [], handles: [IN] },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const w1 = R(1, 4) * sgn(), w2 = R(1, 4) * sgn(), b = R(-3, 3), x1 = R(1, 4), x2 = R(1, 4), p = R(1, 4), q = R(1, 4);
        const z = w1 * x1 + w2 * x2 + b;
        return [{ q: `w1 = ${fmt(w1)}, w2 = ${fmt(w2)}, b = ${fmt(b)}. The inputs are x1 = ${x1} and x2 = ${x2}. What is z?`, a: z },
          { q: `A ReLU neuron has z = ${fmt(z)}. What does it output?`, a: Math.max(0, z) },
          { q: `With w1 = ${w1 > 0 ? w1 : -w1}, w2 = ${w2 > 0 ? w2 : -w2}, what bias b puts the point (${p}, ${q}) exactly on the boundary (z = 0)?`, a: -((Math.abs(w1) * p) + Math.abs(w2) * q) }]; } },
  ],
};

/* ---------- backpropagation (custom drawing of a 2-2-1 network) ---------- */
const BX = [1, .5], BT = .8;
const bpNet = s => {
  const z = s.W.map(r => r[0] * BX[0] + r[1] * BX[1]), h = z.map(sig), y = h[0] * s.v[0] + h[1] * s.v[1], L = (y - BT) ** 2;
  const dy = 2 * (y - BT), dv = h.map(v => dy * v), dh = s.v.map(v => dy * v), dz = dh.map((g, k) => g * h[k] * (1 - h[k])), dW = dz.map(g => BX.map(x => g * x));
  return { z, h, y, L, dy, dv, dh, dz, dW };
};
const bpUpdate = s => { const g = bpNet(s); return { W: s.W.map((r, k) => r.map((w, i) => w - s.lr * g.dW[k][i])), v: s.v.map((w, k) => w - s.lr * g.dv[k]) }; };
const bpInit = { W: [[.5, -.4], [.3, .8]], v: [.7, -.5] };
const BP0 = bpNet(bpInit);
const bpFull = s => ({ ...bpUpdate(s), phase: 1, prev: bpNet(s).L, n: s.n + 1 });
const bpRun = (k, lr) => { let s = { ...bpInit, lr, n: 0 }; for (let i = 0; i < k; i++) s = { ...s, ...bpFull(s) }; return { W: s.W, v: s.v, n: s.n, prev: s.prev, phase: 1 }; };
const bpEngine = {
  vb: '0 0 800 440',
  render(s) {
    const N = bpNet(s), P = s.phase;
    const IP = [[95, 140], [95, 300]], HP = [[365, 100], [365, 340]], OP = [620, 220];
    const edges = [];
    s.W.forEach((r, k) => r.forEach((w, i) => edges.push({ a: IP[i], b: HP[k], w, g: N.dW[k][i], t: [[.4, .7], [.7, .4]][k][i] })));
    s.v.forEach((w, k) => edges.push({ a: HP[k], b: OP, w, g: N.dv[k], t: .5 }));
    let o = '';
    for (const e of edges) {
      const col = P === 2 ? C.r : P >= 1 ? C.b : '#9a9183', wd = P === 2 ? 2 + Math.min(8, Math.abs(e.g) * 14) : P >= 1 ? 2 + Math.min(8, Math.abs(e.w) * 5) : 2;
      o += `<line x1="${e.a[0]}" y1="${e.a[1]}" x2="${e.b[0]}" y2="${e.b[1]}" stroke="${col}" stroke-width="${wd.toFixed(1)}" stroke-linecap="round" opacity=".85"/>`;
    }
    for (const e of edges) {
      const x = e.a[0] + (e.b[0] - e.a[0]) * e.t, y = e.a[1] + (e.b[1] - e.a[1]) * e.t, two = P === 2;
      o += `<rect x="${x - 36}" y="${y - (two ? 19 : 11)}" width="72" height="${two ? 38 : 22}" rx="6" fill="${PAPER}" stroke="#dccfbc"/>`
        + T(x, y + (two ? -3 : 5), fmt(e.w), `class="lbl" fill="${C.b}" style="stroke:none"`)
        + (two ? T(x, y + 15, fmt(e.g), `class="lbl" fill="${C.r}" style="stroke:none"`) : '');
    }
    const node = (p, name, val, fill) => `<circle cx="${p[0]}" cy="${p[1]}" r="36" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>`
      + T(p[0], p[1] - 3, name, 'class="tick"') + (val == null ? '' : T(p[0], p[1] + 16, fmt(val), 'class="val"'));
    IP.forEach((p, i) => { o += node(p, 'x' + (i + 1), BX[i], FILL.g) ; });
    HP.forEach((p, k) => { o += node(p, 'h' + (k + 1), P >= 1 ? N.h[k] : null, FILL.b); });
    o += node(OP, 'y', P >= 1 ? N.y : null, FILL.p);
    if (P === 2) {
      o += T(HP[0][0], HP[0][1] - 48, 'slope here ' + fmt(N.dh[0]), `class="lbl" fill="${C.r}"`) + T(HP[1][0], HP[1][1] + 62, 'slope here ' + fmt(N.dh[1]), `class="lbl" fill="${C.r}"`)
        + T(OP[0], OP[1] - 48, 'slope here ' + fmt(N.dy), `class="lbl" fill="${C.r}"`);
    }
    o += T(OP[0], OP[1] + 62, 'target ' + BT, 'class="lbl"');
    if (P >= 1) o += T(OP[0], OP[1] + 84, 'loss ' + N.L.toFixed(3), `class="lbl big" fill="${C.r}"`);
    if (s.local) o += T(492, 396, `v1 changes y by h1 = ${fmt(N.h[0])} per unit`, `class="lbl" fill="${C.b}"`);
    o += T(400, 425, P === 0 ? 'blue numbers: weights' : P === 1 ? 'forward pass: values flow left to right' : 'backward pass: red numbers are slopes of the loss', 'class="lbl"');
    return o;
  },
  drag() { return null; }, key() { return null; },
};
const f3 = v => v.toFixed(3);
const bpLesson = {
  id: 'backpropagation', part: 13, title: 'Backpropagation', mins: 11, level: 'Core', engine: bpEngine,
  blurb: 'Training needs the slope of the loss for every weight. Backpropagation gets all of them in one backward sweep.',
  learn: ['The forward pass turns inputs into a loss', 'The chain rule passes slopes backward', 'Each weight gets its own slope', 'One update moves every weight downhill'],
  base: { ...bpInit, lr: .2, phase: 0, prev: null, n: 0, local: false },
  stats: s => [['LOSS', s.phase >= 1 ? f3(bpNet(s).L) : '—'], ['LOSS BEFORE LAST UPDATE', s.prev == null ? '—' : f3(s.prev)], ['UPDATES', s.n]],
  steps: [
    { t: 'A tiny network', tag: 'IDEA',
      body: `<p>Two inputs (green), two hidden neurons (blue), one output (purple). Each blue number on a line is a weight. Each hidden neuron computes a weighted sum of x1 and x2 and applies the sigmoid. The output is a weighted sum of the two hidden values.</p><p>To keep the picture small we leave out the biases. The inputs are x1 = 1 and x2 = 0.5. The target answer is 0.8.</p>`,
      key: 'A network is weighted sums and activations, chained.' },
    { t: 'Forward pass', tag: 'IDEA', actions: [['forward', () => ({ phase: 1 })]],
      body: `<p>Press "forward". Values flow left to right.</p><p>h1 = sigmoid(${fmt(bpInit.W[0][0])} × 1 + ${fmt(bpInit.W[0][1])} × 0.5) = sigmoid(${fmt(BP0.z[0])}) = ${fmt(BP0.h[0])}</p><p>h2 = sigmoid(${fmt(bpInit.W[1][0])} × 1 + ${fmt(bpInit.W[1][1])} × 0.5) = sigmoid(${fmt(BP0.z[1])}) = ${fmt(BP0.h[1])}</p><p>y = ${fmt(bpInit.v[0])} × ${fmt(BP0.h[0])} + (${fmt(bpInit.v[1])}) × ${fmt(BP0.h[1])} = ${fmt(BP0.y)}</p>`,
      key: 'The forward pass computes every value, left to right, and ends with y.', changed: ['Node values appear', 'Thicker lines: bigger weights'] },
    { t: 'The loss', tag: 'IDEA', set: { phase: 1 },
      body: `<p>The output y = ${fmt(BP0.y)} is far from the target 0.8. The loss for this one example is the squared miss:</p><p>loss = (y − target)² = (${fmt(BP0.y)} − 0.8)² = ${f3(BP0.L)}</p><p>Now the question for training: for each of the six weights, if I nudge it up a little, does the loss go up or down, and how fast? That is the slope of the loss for that weight.</p>`,
      key: 'Training needs one slope of the loss per weight.' },
    { t: 'One step of the chain', tag: 'PREDICT', set: { phase: 1 },
      body: `<p>Look at the weight v1 on the line from h1 to y. Since y = v1 × h1 + v2 × h2, raising v1 by a small amount changes y.</p><p>By how much does y change for each unit of change in v1?</p>`,
      predict: { options: ['By 1, the same amount', `By ${fmt(BP0.h[0])}, the value h1 on that line`, `By ${fmt(bpInit.v[0])}, the value of v1 itself`], answer: 1, reveal: { local: true },
        why: 'y = v1 × h1 + v2 × h2, so only the first term moves, and it moves h1 times as much as v1 does. Each line passes on the value of the neuron it leaves. This is a local slope: one tiny step of the chain.' } },
    { t: 'Backward pass: the chain rule', tag: 'IDEA', set: { phase: 1 }, actions: [['backward', s => (s.phase >= 1 ? { phase: 2 } : null)], ['back to forward', () => ({ phase: 1 })]],
      body: `<p>Press "backward". Slopes flow right to left, and every step multiplies by the local slope of that step. This is the chain rule.</p><p>Slope at y: 2 × (y − target) = ${fmt(BP0.dy)}.</p><p>Weight v1: ${fmt(BP0.dy)} × h1 = ${fmt(BP0.dv[0])}. Weight v2: ${fmt(BP0.dy)} × h2 = ${fmt(BP0.dv[1])}.</p><p>Slope at h1: ${fmt(BP0.dy)} × v1 = ${fmt(BP0.dh[0])}. Through the sigmoid, multiply by h1 × (1 − h1), then by x1 to get the weight w11 slope ${fmt(BP0.dW[0][0])}. The same recipe gives the others.</p>`,
      key: 'Backpropagation = the chain rule, run from the loss back to every weight, reusing each result.', changed: ['Red numbers on the lines: the slope of the loss for that weight', 'Lines thicken with the size of the slope'] },
    { t: 'Update the weights', tag: 'IDEA', set: { phase: 2 }, actions: [['update weights', s => (s.phase === 2 ? { ...bpUpdate(s), phase: 0, prev: bpNet(s).L, n: s.n + 1 } : null)], ['forward', () => ({ phase: 1 })], ['backward', s => (s.phase >= 1 ? { phase: 2 } : null)]],
      body: `<p>Each weight now has its slope. Use the rule from gradient descent on every weight: new weight = old weight − lr × slope. Here lr = 0.2.</p><p>Press "update weights", then "forward". Compare LOSS with LOSS BEFORE LAST UPDATE. The loss should be lower.</p>`,
      key: 'One cycle: forward, backward, update. Repeat it and the loss falls.', changed: ['The weights change after "update weights"'] },
    { t: 'Train the network', tag: 'TRY IT', actions: [['one full step', bpFull], ['start again', () => ({ ...bpInit, phase: 0, prev: null, n: 0 })]],
      goal: s => bpNet(s).L < .01, sol: bpRun(6, .2), goalText: 'Press "one full step" until the loss is below 0.01.',
      body: `<p>One full step is forward, backward and update together. Watch the lines and the loss.</p>` },
    { t: 'A step that is too long', tag: 'PREDICT', set: { lr: 1.5 },
      body: `<p>The slopes only describe the loss right where the weights are now. Suppose we update with a very large learning rate, lr = 1.5, from the starting weights.</p><p>After this one update, is the loss lower or higher?</p>`,
      predict: { options: ['Lower: the slopes always point downhill', 'Higher: the step overshoots', 'Exactly the same'], answer: 1, reveal: bpRun(1, 1.5),
        why: `The slope points downhill only for a small move. With lr = 1.5 the weights jump far past the good region and the loss rises from ${f3(BP0.L)} to ${f3(bpNet({ ...bpInit, ...bpRun(1, 1.5) }).L)}. This is the learning rate lesson again.` } },
    { t: 'Where this shows up in a model', tag: 'IDEA', set: { phase: 2 },
      body: `<p>Every neural network is trained this way. Software such as PyTorch does the backward pass for you, for billions of weights, by running the chain rule through the whole computation. The forward values are stored so the backward pass can use them.</p><p>A backward pass costs about twice as much as a forward pass. That is why training a large model is feasible at all.</p>`,
      key: 'Backpropagation makes one slope per weight cost about as much as a couple of forward passes.' },
    { t: 'Check yourself', tag: 'CHECK',
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const y = R(1, 6), t = R(1, 6), h = R(2, 5), g = R(1, 8);
        return [{ q: `The loss is (y − target)². With y = ${y} and target = ${t}, what is the slope at y, 2 × (y − target)?`, a: 2 * (y - t) },
          { q: `The slope at y is ${2 * (y - t)} and the hidden value h1 on the line to y is ${h}. What is the slope for the weight v1 (slope × h1)?`, a: 2 * (y - t) * h },
          { q: `The slope arriving at a sigmoid neuron is ${g}. Its output h is 0.5. What is the slope after the sigmoid, ${g} × h × (1 − h)?`, a: r2(g * .25) }]; } },
  ],
};

/* ---------- embeddings ---------- */
const WORDS = [['k', 'king', 'p'], ['q', 'queen', 'p'], ['m', 'man', 'b'], ['w', 'woman', 'b'], ['a', 'apple', 'o'], ['p', 'pear', 'o']];
const wInfo = id => WORDS.find(w => w[0] === id);
const wv = (s, id) => [s[id + 'x'], s[id + 'y']];
const dotv = (a, b) => a[0] * b[0] + a[1] * b[1], nrm = a => Math.hypot(a[0], a[1]);
const cosv = (a, b) => (nrm(a) * nrm(b) ? dotv(a, b) / (nrm(a) * nrm(b)) : 0);
const HW = ids => ids.map(id => ({ id, c: wInfo(id)[2], label: wInfo(id)[1], snap: .5, name: wInfo(id)[1] }));
const anRes = s => { const [a, b, c] = s.an.map(id => wv(s, id)); return [a[0] - b[0] + c[0], a[1] - b[1] + c[1]]; };
const anNearest = s => { const r = anRes(s); let best = null; for (const [id, name] of WORDS) if (!s.an.includes(id)) { const c = cosv(r, wv(s, id)); if (!best || c > best.c) best = { name, c }; } return best; };
const embDraw = s => {
  const segs = [], dots = [], texts = [], dragged = (s.handles || []).map(h => h.id);
  if (s.mode === 'uv') {
    const v = [1 * s.k, 2 * s.k];
    segs.push([0, 0, 2, 1, 'b', { arrow: true, w: 4 }], [0, 0, v[0], v[1], 'o', { arrow: true, w: 4 }]);
    if (s.k !== 1) segs.push([0, 0, 1, 2, 'mut', { dash: true, w: 2 }]);
    texts.push([2.4, .6, 'u', 'b'], [v[0] + .5, v[1] + .1, s.k === 1 ? 'v' : 'v × ' + s.k, 'o']);
    return { segs, texts };
  }
  for (const [id, name, c] of WORDS) {
    const [x, y] = wv(s, id);
    if (s.arrows) segs.push([0, 0, x, y, c, { arrow: true, w: 3 }]);
    if (!dragged.includes(id)) dots.push([x, y, c, name]);
  }
  if (s.mode === 'analogy') {
    const [a, b, c] = s.an.map(id => wv(s, id)), r = anRes(s);
    segs.push([b[0], b[1], c[0], c[1], 'b', { arrow: true, w: 4 }], [a[0], a[1], r[0], r[1], 'p', { arrow: true, w: 4, dash: true }]);
    dots.push([r[0], r[1], 'y']);
    texts.push([r[0], r[1] - .5, 'result', 'ink']);
  }
  return { segs, dots, texts };
};
const EB = { kx: 1, ky: 2.5, qx: 3, qy: 2.5, mx: 1, my: .5, wx: 3, wy: .5, ax: -4, ay: -1, px: -3.5, py: -2 };
const nm = id => wInfo(id)[1];
const embeddingsLesson = {
  id: 'embeddings', part: 13, title: 'Embeddings', mins: 10, level: 'Core', engine: 'plot',
  blurb: 'A model turns each word into a list of numbers. Words used alike get nearby numbers.',
  learn: ['An embedding is a list of numbers for a word', 'Cosine similarity compares directions', 'A direction can carry a meaning', 'Real embeddings have hundreds of numbers'],
  base: { x: [-6, 6], square: true, snap: .5, ...EB, mode: 'pts', arrows: false, an: ['k', 'm', 'w'], k: 1, handles: HW(['k', 'q', 'm', 'w', 'a', 'p']), draw: embDraw },
  stats: s => {
    const P = id => `${fmt(s[id + 'x'])}, ${fmt(s[id + 'y'])}`;
    if (s.mode === 'cos') return [['king and queen', fmt(cosv(wv(s, 'k'), wv(s, 'q')))], ['apple and pear', fmt(cosv(wv(s, 'a'), wv(s, 'p')))], ['king and apple', fmt(cosv(wv(s, 'k'), wv(s, 'a')))]];
    if (s.mode === 'uv') return [['u', '2, 1'], ['v × k', `${s.k}, ${2 * s.k}`], ['COSINE OF u AND v × k', fmt(cosv([2, 1], [s.k, 2 * s.k]))]];
    if (s.mode === 'analogy') { const r = anRes(s), n = anNearest(s); return [['A − B + C', `${nm(s.an[0])} − ${nm(s.an[1])} + ${nm(s.an[2])}`], ['LANDS AT', `${fmt(r[0])}, ${fmt(r[1])}`], ['NEAREST OTHER WORD', n.name], ['COSINE', fmt(n.c)]]; }
    return [['KING', P('k')], ['QUEEN', P('q')], ['APPLE', P('a')], ['PEAR', P('p')]];
  },
  steps: [
    { t: 'A word as a point', tag: 'IDEA',
      body: `<p>A model works with numbers, not words. An <b>embedding</b> gives each word a list of numbers. With two numbers per word, each word is a point on a map. Drag any word.</p><p>Training places words that are used in similar ways close together. Here we placed six words by hand to show the idea.</p>`,
      key: 'An embedding is a list of numbers for a word. Words used alike get nearby points.' },
    { t: 'Near means similar', tag: 'IDEA', set: { mode: 'cos', arrows: true },
      body: `<p>Each word is also an arrow from the middle. The angle between two arrows says how alike the words are. We measure it with <b>cosine similarity</b>:</p><p>cos = (a · b) ÷ (|a| × |b|)</p><p>The top is the dot product. The bottom is the lengths multiplied. The result is 1 for the same direction, 0 at a right angle, and −1 for opposite directions. Drag the points and read the three numbers.</p>`,
      key: 'Cosine similarity looks only at the angle between two arrows. 1 means the same direction.', changed: ['Arrows from the middle to each word', 'Three cosine similarities at the top'] },
    { t: 'Make apple and pear alike', tag: 'TRY IT', set: { mode: 'cos', arrows: true, px: 3, py: -2, handles: HW(['a', 'p']) },
      goal: s => cosv(wv(s, 'a'), wv(s, 'p')) > .95, sol: { px: -3.5, py: -2 }, goalText: 'Drag pear until the cosine of apple and pear is above 0.95.',
      body: `<p>Apple and pear are both fruit, so the model should put them in nearly the same direction. Move pear until their arrows point almost the same way.</p>` },
    { t: 'Stretch one arrow', tag: 'PREDICT', set: { mode: 'uv', x: [-8, 8], handles: [] },
      body: `<p>The blue arrow is u = (2, 1). The orange arrow is v = (1, 2). Their cosine is 0.8.</p><p>Now stretch v to twice its length, to (2, 4), and keep its direction. What happens to the cosine of u and v?</p>`,
      predict: { options: ['It doubles to 1.6', 'It stays at 0.8', 'It halves to 0.4'], answer: 1, reveal: { k: 2 },
        why: 'The top of the formula doubles and the bottom doubles too, so the length cancels. Cosine looks only at direction. The dot product alone would have doubled.' } },
    { t: 'A direction can mean something', tag: 'IDEA', set: { mode: 'analogy', an: ['k', 'm', 'w'], handles: [] },
      body: `<p>The blue arrow goes from man to woman. Draw the same arrow from king, and it lands on the yellow dot, right on top of queen. In words: king − man + woman ≈ queen. So the direction "male to female" carries a meaning.</p><p>This picture is an idealised toy: we placed the words so that it works exactly. In real embeddings the pattern is only approximate, and it holds for some word pairs and not others.</p>`,
      key: 'A direction in embedding space can stand for a relation, such as male to female.', changed: ['Blue arrow: man to woman', 'Purple dashed arrow: the same move, from king', 'Yellow dot: where it lands'] },
    { t: 'Land on queen', tag: 'TRY IT', set: { mode: 'analogy', an: ['k', 'm', 'w'], wx: -2, wy: -1, handles: HW(['w']) },
      goal: s => { const r = anRes(s); return Math.hypot(r[0] - s.qx, r[1] - s.qy) < .3; }, sol: { wx: 3, wy: .5 }, goalText: 'Drag woman so that the yellow dot lands on queen.',
      body: `<p>Only woman can move. The yellow dot is king − man + woman. Place woman so the dot covers queen.</p>` },
    { t: 'The other way round', tag: 'PREDICT', set: { mode: 'pts', handles: [] },
      body: `<p>The points are back in their idealised places. Now start from queen and do the opposite move: queen − woman + man.</p><p>Which word does it land nearest?</p>`,
      predict: { options: ['king', 'man', 'pear'], answer: 0, reveal: { mode: 'analogy', an: ['q', 'w', 'm'] },
        why: 'Going from woman to man is the reverse of man to woman. Apply it to queen and you land on king. The yellow dot sits on king.' } },
    { t: 'Where this shows up in a model', tag: 'IDEA', set: { mode: 'cos', arrows: true, handles: [] },
      body: `<p>A language model starts by swapping each token (a word or a piece of a word) for its row in a large table of learned numbers. That row is the token's embedding. It has hundreds to many thousands of numbers, not two. The numbers are learned during training.</p><p>Comparing vectors by dot product or cosine is used everywhere in a model. The next lesson uses dot products to let words look at each other.</p>`,
      key: 'The first step of a language model is a table lookup: token in, embedding vector out.' },
    { t: 'Check yourself', tag: 'CHECK', set: { mode: 'pts', handles: [] },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const a = R(-4, 5), b = R(-4, 5), c = R(1, 5), d = R(1, 5), k = [R(3, 6), R(1, 4)], m = [R(1, 3), R(1, 3)], w = [R(2, 5), R(1, 4)],
          u = pick([[3, 4], [4, 3], [6, 8], [8, 6]]), v = pick([[5, 12], [12, 5], [0, 5], [5, 0]]);
        return [{ q: `What is the dot product of (${fmt(a)}, ${fmt(b)}) and (${c}, ${d})?`, a: a * c + b * d },
          { q: `king = (${k[0]}, ${k[1]}), man = (${m[0]}, ${m[1]}), woman = (${w[0]}, ${w[1]}). The first number of king − man + woman is?`, a: k[0] - m[0] + w[0] },
          { q: `What is the cosine similarity of (${u[0]}, ${u[1]}) and (${v[0]}, ${v[1]})? Give two decimals.`, a: r2(cosv(u, v)) }]; } },
  ],
};

/* ---------- attention (custom) ---------- */
const AW = ['the', 'dog', 'chased', 'it'], ACOL = [C.g, C.o, C.b, C.p], AFIL = [FILL.g, FILL.o, FILL.b, FILL.p];
const AQ = [[.5, .5], [1, 0], [0, 1], [1.5, .5]], AV = [[-1, -.5], [1.5, 1], [-.5, 1.5], [1, -1]], AK0 = [[-.5, .5], [1.5, .5], [0, 1.5], [.5, -1]];
const atn = s => {
  const q = AQ[s.qi], sc = s.k.map(k => q[0] * k[0] + q[1] * k[1]), mx = Math.max(...sc), e = sc.map(v => Math.exp(v - mx)), z = e.reduce((a, b) => a + b), w = e.map(v => v / z);
  return { q, sc, w, out: [0, 1].map(j => w.reduce((a, wi, i) => a + wi * AV[i][j], 0)) };
};
const aTop = A => A.sc.indexOf(Math.max(...A.sc));
const AO = { A: [150, 245], B: [430, 245] }, AU = 50;
const aPlane = (c, title) => `<rect x="${c[0] - 125}" y="${c[1] - 125}" width="250" height="250" fill="${PAPER}" stroke="#dccfbc" stroke-width="1.5"/>
  <line x1="${c[0] - 125}" y1="${c[1]}" x2="${c[0] + 125}" y2="${c[1]}" stroke="${INK}" stroke-width="1.5" opacity=".45"/><line x1="${c[0]}" y1="${c[1] - 125}" x2="${c[0]}" y2="${c[1] + 125}" stroke="${INK}" stroke-width="1.5" opacity=".45"/>${T(c[0], c[1] - 135, title, 'class="lbl"')}`;
const attnEngine = {
  vb: '0 0 800 440',
  render(s) {
    const A = atn(s), st = s.stage, [ax, ay] = AO.A, [bx, by] = AO.B;
    const PA = p => [ax + p[0] * AU, ay - p[1] * AU], PB = p => [bx + p[0] * AU, by - p[1] * AU];
    let o = arrowDefs([['r', C.r], ['t0', ACOL[0]], ['t1', ACOL[1]], ['t2', ACOL[2]], ['t3', ACOL[3]], ['ink', INK]]);
    AW.forEach((w, i) => { o += `<rect x="${170 + i * 120}" y="14" width="100" height="40" rx="8" fill="${AFIL[i]}" stroke="${i === s.qi ? C.r : INK}" stroke-width="${i === s.qi ? 5 : 2}"/>${T(220 + i * 120, 41, w, 'class="val"')}`; });
    o += aPlane(AO.A, 'query and keys');
    const qp = PA(A.q);
    o += `<line x1="${ax}" y1="${ay}" x2="${qp[0]}" y2="${qp[1]}" stroke="${C.r}" stroke-width="5" marker-end="url(#ah-r)"/>`;
    s.k.forEach((k, i) => { const p = PA(k); o += `<line x1="${ax}" y1="${ay}" x2="${p[0]}" y2="${p[1]}" stroke="${ACOL[i]}" stroke-width="4" marker-end="url(#ah-t${i})"/>`; });
    o += T(qp[0], qp[1] + (A.q[1] >= 0 ? 24 : -14), 'query', `class="lbl" fill="${C.r}"`);
    s.k.forEach((k, i) => { const p = PA(k); o += T(p[0], p[1] - 20, AW[i], `class="lbl" fill="${ACOL[i]}"`) + handle('k' + i, p[0], p[1], AFIL[i], 'key of ' + AW[i], `${fmt(k[0])}, ${fmt(k[1])}`); });
    if (st >= 2) {
      o += T(690, 100, 'scores and weights', 'class="lbl"');
      AW.forEach((w, i) => {
        const y0 = 120 + i * 66;
        o += `<rect x="578" y="${y0 - 14}" width="14" height="14" fill="${AFIL[i]}" stroke="${INK}" stroke-width="1.5"/>` + T(598, y0 - 2, w, 'class="lbl" style="text-anchor:start"') + T(792, y0 - 2, 'score ' + fmt(A.sc[i]), 'class="lbl" style="text-anchor:end"');
        if (st >= 3) o += `<rect x="578" y="${y0 + 6}" width="${(150 * A.w[i]).toFixed(1)}" height="20" fill="${AFIL[i]}" stroke="${INK}" stroke-width="2"/>` + T(578 + 150 * A.w[i] + 8, y0 + 22, fmt(A.w[i]), 'class="lbl" style="text-anchor:start"');
      });
      if (st >= 3) o += T(640, 398, 'the weights add up to 1', 'class="tick"');
    }
    if (st >= 4) {
      o += aPlane(AO.B, 'values and output');
      let p = [0, 0];
      AV.forEach((v, i) => { const d = PB(v); o += `<circle cx="${d[0]}" cy="${d[1]}" r="7" fill="${AFIL[i]}" stroke="${INK}" stroke-width="2"/>` + T(d[0], d[1] + (i === 3 ? 24 : -14), AW[i], 'class="tick"'); });
      AV.forEach((v, i) => { const q0 = PB(p), n = [p[0] + A.w[i] * v[0], p[1] + A.w[i] * v[1]], q1 = PB(n);
        if (A.w[i] > .02) o += `<line x1="${q0[0]}" y1="${q0[1]}" x2="${q1[0]}" y2="${q1[1]}" stroke="${ACOL[i]}" stroke-width="4" marker-end="url(#ah-t${i})"/>`; p = n; });
      const f = PB(A.out);
      o += `<circle cx="${f[0]}" cy="${f[1]}" r="10" fill="${INK}"/>` + T(f[0] + 14, f[1] + 24, 'output', 'class="lbl" style="text-anchor:start"');
    }
    return o;
  },
  drag(id, pt, s) {
    const i = +id.slice(1), x = clamp(Math.round((pt.x - AO.A[0]) / AU * 4) / 4, -2.5, 2.5), y = clamp(Math.round((AO.A[1] - pt.y) / AU * 4) / 4, -2.5, 2.5);
    return { k: s.k.map((v, j) => (j === i ? [x, y] : v)) };
  },
  key(id, key, s) {
    const m = { ArrowRight: [.25, 0], ArrowLeft: [-.25, 0], ArrowUp: [0, .25], ArrowDown: [0, -.25] }[key], i = +id.slice(1);
    return m ? { k: s.k.map((v, j) => (j === i ? [clamp(v[0] + m[0], -2.5, 2.5), clamp(v[1] + m[1], -2.5, 2.5)] : v)) } : null;
  },
};
const A0 = atn({ qi: 3, k: AK0 });
const AQSL = [['qi', 'query word (0 the, 1 dog, 2 chased, 3 it)', 0, 3, 1]];
const attnSol1 = { k: [[2, 1], AK0[1], AK0[2], AK0[3]] }, attnSol2 = { k: [AK0[0], AK0[1], [2.5, 1.25], AK0[3]] };
const attentionLesson = {
  id: 'attention', part: 13, title: 'Attention', mins: 11, level: 'Core', engine: attnEngine,
  blurb: 'A word asks a question, every word offers a key, and the best matches pass on their values.',
  learn: ['Query and key: a score from a dot product', 'Softmax turns scores into weights', 'The output is a weighted mix of values', 'Moving a key changes where a word looks'],
  base: { qi: 3, k: AK0, stage: 1 },
  stats: s => {
    const A = atn(s), top = aTop(A), r = [['QUERY WORD', AW[s.qi]]];
    if (s.stage >= 2) r.push(['HIGHEST SCORE', `${AW[top]} ${fmt(A.sc[top])}`]);
    if (s.stage >= 3) r.push(['LARGEST WEIGHT', `${AW[A.w.indexOf(Math.max(...A.w))]} ${fmt(Math.max(...A.w))}`]);
    if (s.stage >= 4) r.push(['OUTPUT', `${fmt(A.out[0])}, ${fmt(A.out[1])}`]);
    return r;
  },
  steps: [
    { t: 'Words need their neighbours', tag: 'IDEA',
      body: `<p>In "the dog chased it", what does "it" mean? A model can only tell by looking at the other words. <b>Attention</b> is how a word looks around.</p><p>The red arrow is the <b>query</b> of "it": what it is looking for. Each word also has a <b>key</b>, an arrow that says what it offers. Drag a key tip.</p><p>The numbers are made up for the picture. A real model learns them.</p>`,
      key: 'A query asks. A key says what a word offers.', changed: ['Red arrow: the query of the word with the red outline', 'Coloured arrows: one key per word'] },
    { t: 'Score = dot product', tag: 'IDEA', set: { stage: 2 }, controls: AQSL,
      body: `<p>How well does a key match the query? Take the dot product. For "it" and "dog" it is 1.5 × 1.5 + 0.5 × 0.5 = 2.5. Arrows that point the same way give a big score.</p><p>The table shows one score per word. Change the query word with the slider, or drag a key.</p>`,
      key: 'score = query · key. A high score means a good match.', changed: ['Table: one score per word'] },
    { t: 'Make "the" win', tag: 'TRY IT', set: { stage: 2 },
      goal: s => aTop(atn(s)) === 0, sol: attnSol1, goalText: 'Drag the key of "the" so that "the" has the highest score for the query "it".',
      body: `<p>Point the key of "the" the same way as the red arrow, and make it longer than the key of "dog".</p>` },
    { t: 'A key facing away', tag: 'PREDICT', set: { stage: 2 },
      body: `<p>Next, softmax (see the Softmax lesson) turns the scores into <b>weights</b>. Suppose a key points exactly opposite to the query, so its score is a large negative number.</p><p>What weight does that word get?</p>`,
      predict: { options: ['A negative weight, so its value is subtracted', 'A weight close to 0, but never negative', 'The largest weight, because its score is biggest in size'], answer: 1, reveal: { stage: 3, k: [[-1.5, -.5], AK0[1], AK0[2], AK0[3]] },
        why: 'Softmax makes every weight positive and makes the weights add up to 1. A very negative score becomes a weight near 0: that word is nearly ignored.' } },
    { t: 'Softmax gives weights', tag: 'IDEA', set: { stage: 3 }, controls: AQSL,
      body: `<p>The bars show the weights. They are all above 0 and they add up to 1, so you can read them as "how much attention each word gets". For "it", "dog" gets ${fmt(A0.w[1])}.</p><p>Drag a key and watch the bars trade off. Raising one weight lowers the others.</p>`,
      key: 'weights = softmax(scores). They are positive and add up to 1.', changed: ['Bars: the weights'] },
    { t: 'Mix the values', tag: 'IDEA', set: { stage: 4 }, controls: AQSL,
      body: `<p>Each word also has a <b>value</b>: the information it passes on. The new picture shows the values as dots.</p><p>The output is the weighted mix of the values: add up weight × value for each word. The chain of coloured arrows builds it step by step. The black dot is the output: the new vector for "it", which now carries information from the words it looked at.</p>`,
      key: 'output = sum of (weight × value). Words with big weights contribute most.', changed: ['New picture: values and the output'] },
    { t: 'All scores equal', tag: 'PREDICT', set: { stage: 4 },
      body: `<p>Suppose all four scores come out the same. What is the output?</p>`,
      predict: { options: ['The value of the first word', 'The average of all four values', 'Zero'], answer: 1, reveal: { k: [[-.5, 1.5], [-.25, .75], [.5, -1.5], [.25, -.75]] },
        why: 'Equal scores give equal weights of 0.25 each, so the output is the plain average of the four values. In the picture every key now points at a right angle to the query, so every score is 0.' } },
    { t: 'Aim the output', tag: 'TRY IT', set: { stage: 4 },
      goal: s => atn(s).out[1] > 1.3, sol: attnSol2, goalText: 'Move keys so that the output is higher than 1.3.',
      body: `<p>The value of "chased" is the one that sits highest. Give "chased" most of the weight by pointing its key along the query.</p>` },
    { t: 'Where this shows up in a model', tag: 'IDEA', set: { stage: 4 },
      body: `<p>In a transformer, every token makes its own query, key and value from its vector, using learned matrices. Every token does this at once, and each one gets a new vector. A model runs many such "heads" side by side. In a language model a token only looks at the tokens before it.</p><p>Real models also divide each score by √d (d is the length of the vectors) before softmax, to keep the scores in a safe range. With d = 2 we left that out.</p>`,
      key: 'Attention lets every token build a new vector from the other tokens, weighted by relevance.' },
    { t: 'Check yourself', tag: 'CHECK', set: { stage: 4 },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const q = [R(-2, 3), R(-2, 3)], k = [R(-2, 3), R(-2, 3)], n = pick([2, 4, 5, 10]), a = R(1, 5), b = R(1, 5);
        return [{ q: `The query is (${fmt(q[0])}, ${fmt(q[1])}) and a key is (${fmt(k[0])}, ${fmt(k[1])}). What is the score (dot product)?`, a: q[0] * k[0] + q[1] * k[1] },
          { q: `${n} words all have the same score. What weight does each word get after softmax?`, a: r2(1 / n) },
          { q: `Two words have weights 0.8 and 0.2. Their values are ${a} and ${b}. What is the output, 0.8 × ${a} + 0.2 × ${b}?`, a: r2(.8 * a + .2 * b) }]; } },
  ],
};

/* ---------- transformer block (custom) ---------- */
const POST = ['in', 'attn', 'add', 'norm', 'mlp', 'add', 'norm', 'out'], PRE = ['in', 'norm', 'attn', 'add', 'norm', 'mlp', 'add', 'out'];
const TLAB = { in: ['tokens', 'in'], attn: ['atten-', 'tion'], add: ['+'], norm: ['norm-', 'alise'], mlp: ['small', 'network'], out: ['tokens', 'out'] };
const TNAME = { in: 'tokens in', attn: 'attention', add: 'add back', norm: 'normalise', mlp: 'small network', out: 'tokens out' };
const TCAP = {
  in: ['Each token is a list of numbers: one vector per token.', 'The block will give back one new vector per token.'],
  attn: ['Every token looks at the others and takes in what it needs.', 'This is the only step where tokens exchange information.'],
  add: ['The output of the step is added to what went in.', 'This shortcut is called a residual connection.'],
  norm: ['Each token vector is rescaled to a steady size.', 'The next lesson shows how.'],
  mlp: ['The same small network is applied to each token on its own.', 'No information moves between tokens here.'],
  out: ['One new vector per token. Each now carries context from the others.', 'The next block takes these as its input.'],
};
const tCx = i => 85 + i * 90, FLY = 165;
const tokRow = (cx, y, r = 16, cols = [FILL.g, FILL.o, FILL.b, FILL.p]) => cols.map((c, i) => `<circle cx="${cx - 120 + i * 80}" cy="${y}" r="${Array.isArray(r) ? r[i] : r}" fill="${c}" stroke="${INK}" stroke-width="2"/>`).join('');
const blockEngine = {
  vb: '0 0 800 440',
  render(s) {
    const seq = s.pre ? PRE : POST, st = s.stage;
    let o = arrowDefs([['b', C.b], ['ink', INK], ['mut', '#9a9183']]);
    const half = k => (k === 'add' ? 19 : 37);
    // shortcuts
    const adds = seq.map((k, i) => (k === 'add' ? i : -1)).filter(i => i >= 0), srcs = s.pre ? [0, 3] : [0, 3];
    const srcOf = s.pre ? [0, 3] : [0, 3];
    adds.forEach((ai, n) => {
      const si = srcOf[n], x0 = tCx(si) + half(seq[si]) + 8, x1 = tCx(ai), on = st >= si + 1 && st >= 0, now = st === ai;
      o += `<path d="M${x0} ${FLY}V98H${x1}V${FLY - 21}" fill="none" stroke="${on ? C.b : '#b9b0a2'}" stroke-width="${now ? 5 : 3}" marker-end="url(#ah-${on ? 'b' : 'mut'})"/>`
        + T((x0 + x1) / 2, 88, 'shortcut', `class="lbl" fill="${on ? C.b : '#6f675c'}"`);
    });
    seq.forEach((k, i) => {
      if (i) o += `<line x1="${tCx(i - 1) + half(seq[i - 1]) + 2}" y1="${FLY}" x2="${tCx(i) - half(k) - 6}" y2="${FLY}" stroke="${INK}" stroke-width="2.5" marker-end="url(#ah-ink)"/>`;
      const fill = st === i ? FILL.y : st > i ? FILL.g : PAPER, sw = st === i ? 4 : 2.5;
      if (k === 'add') o += `<circle cx="${tCx(i)}" cy="${FLY}" r="19" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>` + T(tCx(i), FLY + 8, '+', 'class="val" style="font-size:24px"');
      else {
        o += `<rect x="${tCx(i) - 37}" y="${FLY - 25}" width="74" height="50" rx="8" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
        TLAB[k].forEach((line, j) => { o += T(tCx(i), FLY + (TLAB[k].length === 1 ? 5 : -2 + j * 17), line, 'class="lbl" style="stroke:none"'); });
      }
    });
    // lower picture
    if (s.stack) {
      const labs = ['block 1', 'block 2', '…', 'block N'];
      labs.forEach((l, i) => { const x = 150 + i * 165; if (l !== '…') o += `<rect x="${x - 60}" y="265" width="120" height="60" rx="10" fill="${i === 3 ? FILL.p : FILL.b}" stroke="${INK}" stroke-width="2.5"/>` + T(x, 301, l, 'class="val"'); else o += T(x, 303, l, 'class="val" style="font-size:30px"');
        if (i < 3) o += `<line x1="${x + 66}" y1="295" x2="${x + 99}" y2="295" stroke="${INK}" stroke-width="2.5" marker-end="url(#ah-ink)"/>`; });
      o += T(400, 365, 'the same recipe, with its own weights in every block', 'class="lbl big"') + T(400, 395, 'about a dozen blocks in small models, over a hundred in the largest', 'class="lbl"');
      return o;
    }
    const k = st >= 0 ? seq[st] : null, cx = 400, y = 285;
    if (!k) o += T(400, 285, 'Press "next stage" to walk through the block.', 'class="lbl big"');
    else if (k === 'attn') {
      o += tokRow(cx, y);
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const x1 = cx - 120 + i * 80, x2 = cx - 120 + j * 80, h = 18 + (j - i) * 14; o += `<path d="M${x1} ${y - 16}Q${(x1 + x2) / 2} ${y - 16 - 2 * h} ${x2} ${y - 16}" fill="none" stroke="${C.p}" stroke-width="2.5"/>`; }
    } else if (k === 'mlp') {
      o += tokRow(cx, y - 14);
      for (let i = 0; i < 4; i++) { const x = cx - 120 + i * 80; o += `<line x1="${x}" y1="${y + 2}" x2="${x}" y2="${y + 18}" stroke="${INK}" stroke-width="2"/><rect x="${x - 20}" y="${y + 18}" width="40" height="26" rx="5" fill="${FILL.y}" stroke="${INK}" stroke-width="2"/>` + T(x, y + 37, 'net', 'class="tick"'); }
    } else if (k === 'add') {
      o += tokRow(cx, y - 25, 12) + tokRow(cx, y + 25, s.zero ? 12 : 12).replace(/fill="[^"]*"/g, (m, n) => m);
      o += T(cx - 190, y - 20, 'sublayer output', 'class="tick" style="text-anchor:end"') + T(cx - 190, y + 30, 'input', 'class="tick" style="text-anchor:end"') + T(cx + 100, y + 2, s.zero ? '0 + input = input' : 'sum', 'class="val" style="text-anchor:start"');
      if (s.zero) o = o.replace(tokRow(cx, y - 25, 12), [0, 1, 2, 3].map(i => `<circle cx="${cx - 120 + i * 80}" cy="${y - 25}" r="12" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="4 4"/>`).join(''));
    } else if (k === 'norm') {
      o += tokRow(cx - 190, y, [8, 20, 13, 17]).replace(/cx="(\d+)"/g, (m, v) => `cx="${+v + 0}"`);
      o += `<line x1="${cx - 20}" y1="${y}" x2="${cx + 35}" y2="${y}" stroke="${INK}" stroke-width="2.5" marker-end="url(#ah-ink)"/>` + tokRow(cx + 190, y, 15);
    } else o += tokRow(cx, y);
    const cap = k ? TCAP[k].map(l => l) : [];
    if (k && s.zero && k === 'add') cap[0] = 'The attention output is all zeros, so the sum is just the input.';
    cap.forEach((l, i) => { o += T(400, 375 + i * 26, l, 'class="lbl"'); });
    return o;
  },
  drag() { return null; }, key() { return null; },
};
const blockActs = [['next stage', s => ({ stage: Math.min(7, s.stage + 1) })], ['back', s => ({ stage: Math.max(-1, s.stage - 1) })], ['start again', () => ({ stage: -1 })]];
const blockLesson = {
  id: 'transformer-block', part: 13, title: 'Transformer Block', mins: 10, level: 'Core', engine: blockEngine,
  blurb: 'A language model is mostly one recipe repeated many times: attention, a small network, and some housekeeping.',
  learn: ['Attention is where tokens talk to each other', 'The small network works on each token alone', 'Shortcuts add each result back to its input', 'Normalising keeps numbers steady, and models differ on where'],
  base: { pre: false, stage: -1, zero: false, stack: false },
  stats: s => [['ORDER', s.pre ? 'normalise first' : 'normalise after'], ['NOW', s.stage < 0 ? '—' : TNAME[(s.pre ? PRE : POST)[s.stage]]]],
  steps: [
    { t: 'One block, seen whole', tag: 'IDEA', actions: blockActs,
      body: `<p>A transformer is built from a stack of identical-looking blocks. This is one block. Vectors, one for each token, enter on the left. Vectors leave on the right.</p><p>Inside: <b>attention</b>, a <b>small network</b>, two <b>normalise</b> steps, and two <b>shortcuts</b> that add the input back. This is the layout of the original 2017 transformer.</p>`,
      key: 'A block turns one vector per token into a better vector per token.', changed: ['Boxes: the steps of the block', 'Arcs on top: the shortcuts'] },
    { t: 'Who exchanges information', tag: 'PREDICT',
      body: `<p>Each token is a vector. Which step lets a token take in information from the other tokens?</p>`,
      predict: { options: ['Attention', 'The small network', 'Normalise'], answer: 0, reveal: { stage: 1 },
        why: 'Attention is the only step where tokens meet: every token mixes in values from the others. The small network and the normalise step each treat a token alone.' } },
    { t: 'Add it back', tag: 'IDEA', set: { stage: 2 }, actions: blockActs,
      body: `<p>After attention, the result is <b>added to the vector that went in</b>. The arc on top carries the input around the box. This is a shortcut, also called a residual connection.</p><p>So the block does not replace a token's vector. It adds a change to it. It also gives training a direct path for the slopes to travel back along, which helps very deep stacks.</p>`,
      key: 'output = input + change. Each step only has to learn a correction.' },
    { t: 'Walk to the small network', tag: 'TRY IT', actions: blockActs,
      goal: s => s.stage === 4, sol: { stage: 4 }, goalText: 'Press "next stage" until the small network lights up.',
      body: `<p>Step through the block from the start. Read the caption under the picture at each stage.</p>` },
    { t: 'The small network', tag: 'IDEA', set: { stage: 4 }, actions: blockActs,
      body: `<p>The small network has two layers of neurons with an activation between them. It is applied to every token separately, with the same weights for each token. The tokens do not talk here.</p><p>In many transformers the middle layer is about four times wider than the token vector. A large share of a model's weights live in these small networks.</p>`,
      key: 'Attention mixes across tokens. The small network works on each token alone.' },
    { t: 'Attention outputs zero', tag: 'PREDICT', set: { stage: 2 },
      body: `<p>Suppose the attention step produces a vector of all zeros for every token. After the add-back step, what comes out of it?</p>`,
      predict: { options: ['All zeros', 'The input, unchanged', 'An error, because zeros cannot be added'], answer: 1, reveal: { zero: true },
        why: 'Zero plus the input is the input. Because of the shortcut, a step that has nothing useful to add does no harm. This is one reason very deep stacks can be trained.' } },
    { t: 'Where to normalise', tag: 'IDEA', set: { pre: false }, actions: [...blockActs.slice(0, 2), ['switch order', s => ({ pre: !s.pre, stage: -1 })]],
      body: `<p>The picture shows the order of the original 2017 transformer, which normalises <b>after</b> each add-back. Many later models, such as GPT-2, normalise <b>before</b> each step, inside the shortcut branch.</p><p>Press "switch order" and step through both. The order differs between models. Models that normalise first usually add one more normalise step after the last block.</p>`,
      key: 'The order of normalisation differs between models: after the add-back, or before each step.', changed: ['Button: switch the order'] },
    { t: 'Normalise first', tag: 'TRY IT', actions: [...blockActs.slice(0, 2), ['switch order', s => ({ pre: !s.pre, stage: -1 })]],
      goal: s => s.pre && s.stage === 1, sol: { pre: true, stage: 1 }, goalText: 'Switch to "normalise first", then step until the first box lights up.',
      body: `<p>In the new order, which step comes first after the tokens enter?</p>` },
    { t: 'Stacking blocks', tag: 'IDEA', set: { stack: true, stage: 7 },
      body: `<p>The output of one block is the input of the next. The same recipe repeats, but each block has its own weights. Small language models stack about a dozen blocks. The largest stack more than a hundred.</p><p>This is the transformer used by language models. Embeddings at the start, many blocks in the middle, and a final step that turns the last vectors into a guess for the next token.</p>`,
      key: 'A transformer = embeddings, then many blocks, then a prediction step.' },
    { t: 'Check yourself', tag: 'CHECK', set: { stage: 7 },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const x = R(3, 9), f = R(1, 5), a = R(1, 5), c = R(1, 5), L = R(6, 40);
        return [{ q: `A step gets the value ${x} and its output is ${f}. After the add-back, what is the value?`, a: x + f },
          { q: `A model has ${L} blocks. Each block has 2 normalise steps. How many normalise steps are there in total?`, a: 2 * L },
          { q: `A value ${x} enters a block. Attention adds ${a}, then the small network adds ${c}. Pretend the normalise steps do nothing. What value comes out?`, a: x + a + c }]; } },
  ],
};

/* ---------- normalisation (custom bars with negatives) ---------- */
const NEPS = 1e-5, NV = [3, -1, 4, 0, 2, -2];
const nStats = v => { const m = mean(v), sd = Math.sqrt(mean(v.map(x => (x - m) ** 2))); return { m, sd }; };
const nOut = s => { const { m, sd } = nStats(s.vals), v = Math.sqrt(sd * sd + NEPS);
  return s.stage === 1 ? s.vals.map(x => x - m) : s.stage === 2 ? s.vals.map(x => (x - m) / v) : s.stage === 3 ? s.vals.map(x => s.gam * (x - m) / v + s.bet) : null; };
const nRange = st => (st === 1 ? 10 : st === 2 ? 3 : 6);
const normEngine = {
  vb: '0 0 800 440',
  render(s) {
    const Z = 235, K = 15, out = nOut(s), rr = nRange(s.stage), K2 = 150 / rr, st = nStats(s.vals);
    const bar = (cx, v, k, fill) => { const h = clamp(v, -(k === K ? 10 : rr), k === K ? 10 : rr) * k; return `<rect x="${cx - 18}" y="${h >= 0 ? Z - h : Z}" width="36" height="${Math.abs(h)}" fill="${fill}" stroke="${INK}" stroke-width="2"/>`; };
    let o = `<rect x="40" y="60" width="340" height="320" fill="${PAPER}" stroke="#dccfbc" stroke-width="1.5"/>`;
    for (const v of [-10, -5, 0, 5, 10]) o += `<line x1="40" y1="${Z - v * K}" x2="380" y2="${Z - v * K}" class="g0"/>` + T(34, Z - v * K + 5, fmt(v), 'class="tick sm" style="text-anchor:end"');
    o += `<line x1="40" y1="${Z}" x2="380" y2="${Z}" stroke="${INK}" stroke-width="2"/>` + T(210, 40, 'BEFORE (drag the bar tops)', 'class="lbl big"');
    s.vals.forEach((v, i) => { const cx = 90 + i * 50; o += bar(cx, v, K, FILL.b) + T(cx, Z + (v >= 0 ? 18 + 0 : -10) + (v >= 0 ? 0 : 0), '', '') + T(cx, 372, 'n' + (i + 1), 'class="tick"'); });
    if (s.stage >= 1) { o += `<line x1="40" y1="${Z - st.m * K}" x2="380" y2="${Z - st.m * K}" stroke="${C.p}" stroke-width="3" stroke-dasharray="7 6"/>` + T(330, Z - st.m * K - 8, 'mean ' + fmt(st.m), `class="lbl" fill="${C.p}"`); }
    s.vals.forEach((v, i) => { const cx = 90 + i * 50; o += handle('b' + i, cx, Z - clamp(v, -10, 10) * K, FILL.b, 'value ' + (i + 1), fmt(v)); });
    o += `<rect x="420" y="60" width="340" height="320" fill="${PAPER}" stroke="#dccfbc" stroke-width="1.5"/>`;
    if (!out) o += T(590, 220, 'Press a button to see the result.', 'class="lbl big"');
    else {
      const ticks = rr === 10 ? [-10, -5, 0, 5, 10] : rr === 3 ? [-3, -2, -1, 0, 1, 2, 3] : [-6, -3, 0, 3, 6];
      for (const v of ticks) o += `<line x1="420" y1="${Z - v * K2}" x2="760" y2="${Z - v * K2}" class="g0"/>` + T(414, Z - v * K2 + 5, fmt(v), 'class="tick sm" style="text-anchor:end"');
      o += `<line x1="420" y1="${Z}" x2="760" y2="${Z}" stroke="${INK}" stroke-width="2"/>`;
      if (s.stage === 2) for (const v of [-1, 1]) o += `<line x1="420" y1="${Z - v * K2}" x2="760" y2="${Z - v * K2}" stroke="${C.p}" stroke-width="2.5" stroke-dasharray="7 6"/>`;
      out.forEach((v, i) => { const cx = 470 + i * 50; o += bar(cx, v, K2, FILL.g) + T(cx, Z - clamp(v, -rr, rr) * K2 + (v >= 0 ? -8 : 20), fmt(v), 'class="lbl"') + T(cx, 372, 'n' + (i + 1), 'class="tick"'); });
      o += T(590, 40, ['', 'AFTER: mean taken away', 'AFTER: also divided by the spread', 'AFTER: scaled and shifted'][s.stage], 'class="lbl big"');
    }
    return o;
  },
  drag(id, pt, s) { const i = +id.slice(1); return { vals: s.vals.map((v, j) => (j === i ? clamp(Math.round((235 - pt.y) / 15 * 2) / 2, -9.5, 9.5) : v)) }; },
  key(id, key, s) { const d = { ArrowUp: .5, ArrowRight: .5, ArrowDown: -.5, ArrowLeft: -.5 }[key], i = +id.slice(1); return d ? { vals: s.vals.map((v, j) => (j === i ? clamp(v + d, -9.5, 9.5) : v)) } : null; },
};
const nSliders = [['gam', 'scale γ (gamma)', .5, 2, .25], ['bet', 'shift β (beta)', -1, 1, .25]];
const normalisationLesson = {
  id: 'normalisation', part: 13, title: 'Normalisation', mins: 10, level: 'Core', engine: normEngine,
  blurb: 'Rescale a list of numbers to mean 0 and spread 1, so the next layer always sees numbers in a familiar range.',
  learn: ['Subtract the mean', 'Divide by the spread', 'The result ignores the starting scale and offset', 'A learned scale and shift can undo it if useful'],
  base: { vals: NV, stage: 0, gam: 1, bet: 0 },
  stats: s => {
    const a = nStats(s.vals), o = nOut(s);
    if (!o) return [['MEAN', fmt(a.m)], ['SPREAD', fmt(a.sd)]];
    const b = nStats(o);
    return [['BEFORE: MEAN', fmt(a.m)], ['BEFORE: SPREAD', fmt(a.sd)], ['AFTER: MEAN', fmt(b.m)], ['AFTER: SPREAD', fmt(b.sd)]];
  },
  steps: [
    { t: 'Numbers drift', tag: 'IDEA',
      body: `<p>Between the layers of a deep network, a vector of numbers flows along. Its numbers can drift: after many layers they may all be large, or all tiny. Big or wildly different numbers make training unstable.</p><p>These six bars are such a vector. Drag the tops. The <b>mean</b> is their average. The <b>spread</b> (standard deviation) says how far they sit from that average.</p>`,
      key: 'Normalisation keeps the numbers in a steady range from layer to layer.' },
    { t: 'Subtract the mean', tag: 'IDEA', actions: [['subtract the mean', () => ({ stage: 1 })]],
      body: `<p>Press the button. Every number has the mean taken away. The purple dashed line is the mean. Afterwards the bars on the right are centred on 0: their mean is 0.</p><p>Drag a bar on the left and the right side follows.</p>`,
      key: 'Step 1: x − mean. The new mean is 0.', changed: ['Right side: the result'] },
    { t: 'Divide by the spread', tag: 'IDEA', set: { stage: 1 }, actions: [['divide by the spread', () => ({ stage: 2 })], ['normalise', () => ({ stage: 2 })]],
      body: `<p>Now divide every centred number by the spread. In symbols, for each number x:</p><p>z = (x − mean) ÷ spread</p><p>The result has mean 0 and spread 1: the dashed lines at ±1 now sit at the typical distance. (Real code adds a tiny number, 0.00001, inside the square root so it never divides by 0.)</p>`,
      key: 'Normalise: z = (x − mean) ÷ spread. Always mean 0 and spread 1.', changed: ['Dashed lines at +1 and −1'] },
    { t: 'Make the spread large', tag: 'TRY IT', set: { stage: 2 },
      goal: s => nStats(s.vals).sd >= 6, sol: { vals: [9, -9, 9, -9, 9, -9] }, goalText: 'Drag the left bars until the BEFORE spread is at least 6. Watch the right side.',
      body: `<p>Spread the bars far apart. The right side hardly changes. Its AFTER spread stays at 1.</p>` },
    { t: 'Add 3 to every number', tag: 'PREDICT', set: { stage: 2 },
      body: `<p>Each number on the left goes up by 3. What happens to the normalised bars on the right?</p>`,
      predict: { options: ['Each goes up by 3', 'They do not change', 'They all become 0'], answer: 1, reveal: { vals: NV.map(v => v + 3) },
        why: 'Adding 3 to every number adds 3 to the mean too, and "x − mean" cancels it. The right side is identical.' } },
    { t: 'Double every number', tag: 'PREDICT', set: { stage: 2 },
      body: `<p>Each number on the left is now multiplied by 2. What happens to the right side?</p>`,
      predict: { options: ['Each doubles', 'They do not change', 'They all halve'], answer: 1, reveal: { vals: NV.map(v => v * 2) },
        why: 'Doubling the numbers doubles the spread, and dividing by the spread cancels it. Whatever the scale or offset of the input, the output is the same. A tiny difference at the fifth decimal place comes from the small safety number.' } },
    { t: 'A learned scale and shift', tag: 'IDEA', set: { stage: 3 }, controls: nSliders,
      body: `<p>Forcing every vector to mean 0 and spread 1 can be too rigid. So after normalising, the layer multiplies by a learned number γ (gamma) and adds a learned number β (beta):</p><p>output = γ × z + β</p><p>Training sets γ and β, one pair for each position in the vector. If the network is better off without the normalisation, it can learn to undo it.</p>`,
      key: 'LayerNorm: z = (x − mean) ÷ spread, then output = γ × z + β, with γ and β learned.', changed: ['Sliders: γ and β'] },
    { t: 'Set the scale and shift', tag: 'TRY IT', set: { stage: 3, gam: 1, bet: 0 }, controls: nSliders,
      goal: s => { const b = nStats(nOut(s)); return Math.abs(b.m - 1) < .01 && Math.abs(b.sd - 2) < .02; }, sol: { gam: 2, bet: 1 }, goalText: 'Make the AFTER mean 1 and the AFTER spread 2.',
      body: `<p>γ scales the spread. β moves the mean. Check the AFTER numbers at the top.</p>` },
    { t: 'Where this shows up in a model', tag: 'IDEA', set: { stage: 3, gam: 1.5, bet: .5 },
      body: `<p>A transformer block normalises the vector of each token on its own, using the numbers inside that one vector. This is called layer normalisation. Some recent models use a simpler version, RMSNorm, which skips the mean and only divides by the root of the average of the squares.</p><p>Either way the job is the same: keep numbers in a range where training stays stable, layer after layer.</p>`,
      key: 'Every transformer block has normalisation steps. They keep deep stacks trainable.' },
    { t: 'Check yourself', tag: 'CHECK', set: { stage: 2 },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { let a, b, c, d, m; do { m = R(2, 6); a = R(0, 9); b = R(0, 9); c = R(0, 9); d = 4 * m - a - b - c; } while (d < 0 || d > 12);
        const sd = pick([2, 4, 5]), x = R(1, 15), mu = R(3, 9);
        return [{ q: `The numbers are ${a}, ${b}, ${c} and ${d}. What is their mean?`, a: m },
          { q: `Same numbers. After subtracting the mean, what does the first number (${a}) become?`, a: a - m },
          { q: `A number is ${x}, the mean is ${mu} and the spread is ${sd}. What is (x − mean) ÷ spread?`, a: r2((x - mu) / sd) }]; } },
  ],
};

export default [lossLesson, gradientDescentLesson, learningRateLesson, miniBatchesLesson, adamLesson, regularisationLesson,
  neuronLesson, bpLesson, embeddingsLesson, attentionLesson, blockLesson, normalisationLesson];
