// Part 7: Calculus. Limits, e, derivative, chain rule, max/min, gradient, Jacobian, Taylor, integrals.
import { fmt, clamp, handle, arrowDefs, C, plot } from '../engines.js';

const R = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const f4 = n => { const r = Math.round(n * 1e4) / 1e4; return (r < 0 ? '−' : '') + Math.abs(r); };
const ring = (x, y, rx, ry) => ({ p: t => [x + rx * Math.cos(t), y + ry * Math.sin(t)], t: [0, 2 * Math.PI], c: 'ink', w: 2.5 });
const INK = '#1d1b18';

/* =====================================================================
   1. LIMITS
   ===================================================================== */
const lfh = x => Math.abs(x - 1) < 1e-9 ? 2 : (x * x - 1) / (x - 1);
const lfHole = x => Math.abs(x - 1) < 1e-9;
const jg = x => x < 1 ? 1 : 3;
const invf = x => 1 / Math.max(x, 1e-3);
const HOLE_H = [{ id: 'a', c: 'g', on: lfh, snap: .05, name: 'green point, x value' }];
const HOLE_H2 = [...HOLE_H, { id: 'b', c: 'o', on: lfh, snap: .05, name: 'orange point, x value' }];
const JUMP_H = [{ id: 'a', c: 'g', on: jg, snap: .05, name: 'green point, x value' }, { id: 'b', c: 'o', on: jg, snap: .05, name: 'orange point, x value' }];
const INV_H = [{ id: 'a', c: 'g', on: invf, snap: .05, name: 'x value' }];
const limDraw = s => {
  const d = { curves: [], segs: [], texts: [], dots: [] };
  if (s.mode === 'hole') {
    if (s.curve) { d.curves.push({ f: x => lfHole(x) ? NaN : (x * x - 1) / (x - 1) }, ring(1, 2, .04, .09)); d.texts.push([1, 1.55, 'hole', 'ink']); }
    else { d.segs.push([1, 0, 1, 4, 'mut', { dash: true }]); d.texts.push([1, 3.7, 'x = 1', 'ink']); }
    if (s.target) { d.segs.push([0, 2, 3, 2, 'p', { dash: true }]); d.texts.push([2.5, 2.2, 'height 2', 'p']); }
  } else if (s.mode === 'jump') {
    d.segs.push([1, 0, 1, 4, 'mut', { dash: true }]);
    if (s.curve) { d.curves.push({ f: () => 1, t: [0, 1] }, { f: () => 3, t: [1, 3] }, ring(1, 1, .04, .09)); d.dots.push([1, 3, 'b']); }
  } else d.curves.push({ f: x => 1 / x });
  for (const h of s.handles || []) { const x = s[h.id + 'x'], y = h.on(x); d.segs.push([x, 0, x, y, h.c, { dash: true }], [0, y, x, y, h.c, { dash: true }]); }
  return d;
};
const limStats = s => {
  if (s.mode === 'jump') return [['GREEN x', f4(s.ax)], ['GREEN HEIGHT', f4(jg(s.ax))], ['ORANGE x', f4(s.bx)], ['ORANGE HEIGHT', f4(jg(s.bx))]];
  if (s.mode === 'inv') return [['x', f4(s.ax)], ['1 ÷ x', f4(1 / s.ax)]];
  const fv = a => lfHole(a) ? 'no value' : f4(lfh(a));
  if (s.two) return [['GREEN x', f4(s.ax)], ['GREEN f(x)', fv(s.ax)], ['ORANGE x', f4(s.bx)], ['ORANGE f(x)', fv(s.bx)]];
  return [['x', f4(s.ax)], ['f(x)', fv(s.ax)], ['x IS THIS FAR FROM 1', f4(Math.abs(s.ax - 1))], ['f(x) IS THIS FAR FROM 2', lfHole(s.ax) ? '—' : f4(Math.abs(lfh(s.ax) - 2))]];
};
const limits = {
  id: 'limits', part: 7, title: 'Limits', mins: 9, level: 'Core', engine: 'plot',
  blurb: 'Some functions have no value at a point, yet they head for a number. That number is the limit.',
  learn: ['A function can have a hole and still head somewhere', 'A limit is what f(x) gets close to as x gets close to a point', 'The two sides must agree', 'Some values grow without end, and have no limit'],
  base: { x: [0, 3], y: [0, 4], snap: .25, ax: 2, bx: .5, mode: 'hole', curve: true, handles: HOLE_H, draw: limDraw },
  fix: s => { if (s.mode === 'inv') { s.ax = Math.max(s.ax, .001); s.y = [0, Math.max(5, 1.3 / s.ax)]; } },
  stats: limStats,
  steps: [
    { t: 'A hole in the curve', tag: 'IDEA', set: { ax: 2 },
      body: `<p>A function is a rule: put a number x in, and a number f(x) comes out. This rule is f(x) = (x² − 1) ÷ (x − 1).</p><p>Drag the green point along the curve. At x = 1 the rule asks for 0 ÷ 0, and that has no answer. The curve has a hole there.</p>`,
      key: 'A function can have no value at a point and still head somewhere.', changed: ['A hole at x = 1, drawn as an open circle'] },
    { t: 'Near the hole', tag: 'PREDICT', set: { curve: false, ax: 2.5 },
      body: `<p>The curve is hidden. Drag the green point to values of x near 1, on both sides, and read f(x) at the top.</p><p>As x gets close to 1, what does f(x) get close to?</p>`,
      predict: { options: ['0, because 0 ÷ 0 is 0', '2', 'Nothing, because the rule has no value at 1'], answer: 1, reveal: { curve: true, target: true },
        why: 'For x = 1.1 the rule gives 0.21 ÷ 0.1 = 2.1. For x = 0.9 it gives −0.19 ÷ −0.1 = 1.9. The values close in on 2. The hole itself does not matter: only the values around it do.' } },
    { t: 'Slide toward the hole', tag: 'IDEA', set: { target: true, ax: 2.5 }, actions: [['Halve the distance to x = 1', s => ({ ax: 1 + (s.ax - 1) / 2 })]],
      body: `<p>Press the button. Each press cuts the distance between x and 1 in half.</p><p>The distance shrinks, and f(x) gets closer and closer to 2. It never needs to be 2 at x = 1. It only needs to get as close as you ask.</p>`,
      key: 'Closer in x means closer in f(x). Watch the two distances at the top.', changed: ['Dashed purple line at height 2'] },
    { t: 'Get inside 0.1', tag: 'TRY IT', set: { target: true, ax: 2.5 }, goal: s => s.ax !== 1 && Math.abs(s.ax - 1) < .1, sol: { ax: 1.05 },
      goalText: 'Put the point where f(x) is less than 0.1 away from 2, but not on the hole.',
      body: `<p>You choose how close you want f(x) to be to 2. Here the target is a distance under 0.1.</p><p>Find x values that do it. Check the last number at the top.</p>` },
    { t: 'From both sides', tag: 'IDEA', set: { two: true, target: true, ax: 1.5, bx: .5, handles: HOLE_H2 },
      actions: [['Halve both distances', s => ({ ax: 1 + (s.ax - 1) / 2, bx: 1 + (s.bx - 1) / 2 })]],
      body: `<p>You can come at x = 1 from the right (green) or from the left (orange).</p><p>Here both sides head for the same height, 2. When that happens we say the <b>limit</b> of f(x) as x goes to 1 is 2.</p><p>In symbols: lim<sub>x→1</sub> f(x) = 2. Read it aloud: "the limit of f of x, as x goes to 1, is 2".</p>`,
      key: 'The limit is the number both sides head for, even if the function has no value at the point itself.' },
    { t: 'A jump', tag: 'PREDICT', set: { mode: 'jump', curve: false, ax: 1.5, bx: .5, handles: JUMP_H },
      body: `<p>Here is a different machine. Its curve is hidden. Drag the green point to the right of 1 and the orange point to the left of 1. Read the heights at the top.</p><p>As x goes to 1, what is the limit of this function?</p>`,
      predict: { options: ['1', '3', 'There is no limit, because the two sides head for different numbers'], answer: 2, reveal: { curve: true },
        why: 'From the left, every height is 1. From the right, every height is 3. A limit needs both sides to head for the same number. These two do not, so there is no limit at 1.' } },
    { t: 'Growing without end', tag: 'IDEA', set: { mode: 'inv', ax: 1, x: [0, 4], y: [0, 5], handles: INV_H }, actions: [['Halve x', s => ({ ax: s.ax / 2 })]],
      body: `<p>Now f(x) = 1 ÷ x. Press the button to halve x again and again, so x gets close to 0 from the right.</p><p>The height is 1 ÷ 0.5 = 2, then 4, then 8, and it keeps climbing. It does not head for any one number, so there is no limit. We say it grows without end.</p><p>Where this shows up in a model: layers that divide by a spread, such as layer normalisation, add a tiny number to the divisor so it never gets close to 0. Also, the derivative in the next lessons is defined as a limit.</p>`,
      key: 'Dividing by a number close to 0 gives a huge number.' , changed: ['The vertical axis stretches as the height grows'] },
    { t: 'Pass 100', tag: 'TRY IT', set: { mode: 'inv', ax: 1, x: [0, 4], y: [0, 5], handles: INV_H }, actions: [['Halve x', s => ({ ax: s.ax / 2 })]],
      goal: s => 1 / s.ax > 100, sol: { ax: .005 }, goalText: 'Make 1 ÷ x bigger than 100.',
      body: `<p>Use the button, or drag the point to the left. How small must x be before 1 ÷ x passes 100?</p>` },
    { t: 'Check yourself', tag: 'CHECK', set: { ax: 2 },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const a = R(2, 6), x = [.5, .25, .2, .1, .05, .04, .02][R(0, 6)], p = R(1, 4), q = R(5, 9);
        return [{ q: `f(x) = (x² − ${a * a}) ÷ (x − ${a}). What number does f(x) get close to as x gets close to ${a}?`, a: 2 * a },
          { q: `For f(x) = 1 ÷ x, what is f(${x})?`, a: 1 / x },
          { q: `A machine heads for ${p} from the left of a point and for ${q} from the right. How far apart are the two numbers?`, a: q - p }]; } },
  ],
};

/* =====================================================================
   2. THE NUMBER e
   ===================================================================== */
const ef = x => x <= 0 ? 1 : Math.pow(1 + 1 / x, x);
const f3 = n => String(+n.toFixed(3));
const E_H = [{ id: 'a', c: 'g', on: ef, snap: 1, name: 'number of payments n' }];
const EX_H = [{ id: 'a', c: 'g', on: x => Math.exp(x), snap: .25, name: 'x value' }];
const eDraw = s => {
  const d = { curves: [], segs: [], dots: [], texts: [] }, [x0, x1] = s.x;
  if (s.mode === 'comp') {
    d.curves.push({ f: ef, t: [1, x1] });
    if (s.dots) for (let n = 1; n <= x1; n++) d.dots.push([n, ef(n), 'b']);
    if (s.showE) { d.segs.push([0, Math.E, x1, Math.E, 'p', { dash: true }]); d.texts.push([x1 * .8, Math.E + .08, 'e = 2.718…', 'p']); }
    d.segs.push([s.ax, 1.5, s.ax, ef(s.ax), 'g', { dash: true }]);
  } else {
    const a = s.ax, h = Math.exp(a);
    d.curves.push({ f: x => Math.exp(x) });
    d.segs.push([a, 0, a, h, 'g', { w: 4 }]);
    if (s.tan) d.segs.push([a - .5, h - .5 * h, a + 1, 2 * h, 'p', { w: 3 }], [a, h, a + 1, h, 'ink', { dash: true }], [a + 1, h, a + 1, 2 * h, 'o', { arrow: true }]);
  }
  return d;
};
const numberE = {
  id: 'number-e', part: 7, title: 'The Number e', mins: 9, level: 'Core', engine: 'plot',
  blurb: 'Pay interest more and more often. The total does not grow for ever. It settles on a number called e.',
  learn: ['Interest paid more often earns interest on interest', 'The total settles near 2.718: that number is e', 'e^x is the curve whose steepness equals its height', 'e^x is never zero or negative'],
  base: { mode: 'comp', x: [0, 12], y: [1.5, 3], snap: 1, ax: 1, dots: true, handles: E_H, draw: eDraw },
  fix: s => { if (s.mode === 'comp') s.ax = Math.max(1, Math.round(s.ax)); },
  stats: s => s.mode === 'comp'
    ? [['PAYMENTS n', s.ax], ['EACH PAYMENT ADDS', `1/${s.ax} of the money`], ['MONEY AFTER 1 YEAR', f3(ef(s.ax))], ...(s.showE ? [['e', '2.718']] : [])]
    : [['x', fmt(s.ax)], ['HEIGHT e^x', f3(Math.exp(s.ax))], ['STEEPNESS', s.tan ? f3(Math.exp(s.ax)) : '?']],
  steps: [
    { t: 'Pay it once, pay it twice', tag: 'IDEA', set: { ax: 1 },
      body: `<p>A bank pays 100% interest in one year. You put in 1 unit of money. One payment at the end gives you 1 + 1 = 2.</p><p>Now the bank pays twice a year, 50% each time. After 6 months you have 1.5. The second payment is 50% of 1.5, which is 0.75. Total: 2.25.</p><p>The green point is the number of payments n in the year. The curve shows the money at the end. Drag the point.</p>`,
      key: 'Paid n times, each payment adds 1/n of what you hold: the total is (1 + 1/n) multiplied by itself n times.', changed: ['Blue dots: the money for each number of payments'] },
    { t: 'More payments, more money', tag: 'TRY IT', set: { ax: 1 }, goal: s => ef(s.ax) > 2.5, sol: { ax: 6 }, goalText: 'Drag n until the money after one year is more than 2.5.',
      body: `<p>Interest now earns interest. Drag n to the right and watch the money.</p>` },
    { t: 'Keep adding payments', tag: 'PREDICT', set: { ax: 12 },
      body: `<p>Try n = 100 payments, then every day, then every second. Each extra payment adds a little more.</p><p>Does the money after one year grow without end?</p>`,
      predict: { options: ['Yes, it passes 3, then 4, and never stops', 'No, it settles near a number a little above 2.7', 'No, it turns around and gets smaller'], answer: 1, reveal: { x: [0, 100], ax: 100, showE: true, dots: false },
        why: 'More payments do help, but each extra payment adds less than the one before. With n = 100 the money is 2.7048. It creeps toward a ceiling a little above 2.718 and never passes it.' } },
    { t: 'The ceiling is e', tag: 'IDEA', set: { x: [0, 100], ax: 50, showE: true, dots: false }, controls: [['ax', 'payments n', 1, 100, 1]],
      body: `<p>The ceiling has a name: <b>e</b>. It is about 2.71828. Its digits never end and never repeat.</p><p>Drag n or use the slider. With n = 10 you have 2.5937. With n = 50 you have 2.6916. With n = 100 you have 2.7048.</p><p>Paying every moment, with no gap, gives exactly e.</p>`,
      key: 'e ≈ 2.718 is what 1 unit becomes in one year when 100% interest is paid at every moment.', changed: ['Dashed purple line at e'] },
    { t: 'How steep is e^x?', tag: 'PREDICT', set: { mode: 'exp', x: [-2, 2.5], y: [-1, 14], snap: .25, ax: 1, tan: false, handles: EX_H },
      body: `<p>The curve <b>e<sup>x</sup></b> (read "e to the x") is e raised to the power x. The green point is at x = 1, and its height is e, about 2.718.</p><p>Steepness means: how far the curve climbs for one step to the right, if it keeps going straight. How steep is it at the green point?</p>`,
      predict: { options: ['1', 'About 2.718, the same as the height', 'About 5.4, twice the height'], answer: 1, reveal: { tan: true },
        why: 'e^x has a special property: at every point its steepness equals its height. Here both are 2.718.' } },
    { t: 'Steepness equals height', tag: 'IDEA', set: { mode: 'exp', x: [-2, 2.5], y: [-1, 14], snap: .25, ax: 0, tan: true, handles: EX_H },
      body: `<p>Slide the green point. The green line is the height. The orange arrow is how much the curve climbs in one step to the right. They have the same length at every x.</p><p>At x = 0 the height is 1 and the climb is 1. At x = 2 the height is 7.389 and the climb is 7.389.</p>`,
      key: 'e^x is the curve whose steepness is always equal to its height.', changed: ['Purple tangent line', 'Orange arrow: the climb in one step to the right'] },
    { t: 'Find steepness 10', tag: 'TRY IT', set: { mode: 'exp', x: [-2, 2.5], y: [-1, 14], snap: .25, ax: 0, tan: true, handles: EX_H },
      goal: s => Math.exp(s.ax) >= 10, sol: { ax: 2.5 }, goalText: 'Move the green point until the steepness is at least 10.',
      body: `<p>Where the curve is high, it is also steep. Read the steepness at the top.</p>` },
    { t: 'Never below zero', tag: 'IDEA', set: { mode: 'exp', x: [-2, 2.5], y: [-1, 14], snap: .25, ax: -2, tan: true, handles: EX_H },
      body: `<p>e^x is never zero or negative. At x = −2 the height is only 0.135. It gets closer to 0 as x goes further left, but it never reaches it.</p><p>Where this shows up in a model: the softmax step uses e^x to turn any score, even a negative one, into a positive number. It then shares probability out in proportion.</p>`,
      key: 'A model turns a score into a positive weight with e^x.' },
    { t: 'Check yourself', tag: 'CHECK', set: { ax: 1 },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const S = [40, 80, 100, 200][R(0, 3)], H = R(2, 9), n = R(3, 4);
        return [{ q: `You put in ${S} units. 100% interest is paid in 2 equal payments in one year. How much do you have at the end?`, a: S * 2.25 },
          { q: `On the curve e^x, the height at a point is ${H}. What is the steepness there?`, a: H },
          { q: `1 unit, 100% interest paid in ${n} equal payments. The total is (1 + 1/${n}) multiplied by itself ${n} times. Round to 2 decimals.`, a: +Math.pow(1 + 1 / n, n).toFixed(2) }]; } },
  ],
};

/* =====================================================================
   3. DERIVATIVE AS SLOPE   (curve y = x²)
   ===================================================================== */
const sq = x => x * x;
const D_A = { id: 'a', c: 'g', on: sq, snap: .25, name: 'green point' };
const D_B = { id: 'b', c: 'o', on: sq, snap: .25, name: 'orange point' };
const dLabel = s => s.ax > 0 ? 'rising' : s.ax < 0 ? 'falling' : 'flat';
const D_AL = { ...D_A, label: dLabel };
const dDraw = s => {
  const d = { curves: [{ f: sq, c: 'b' }], segs: [], dots: [], texts: [] }, a = s.ax, b = s.bx, ya = sq(a), yb = sq(b);
  if (s.mode === 'sec') {
    const m = a + b;
    d.segs.push([-3, ya + m * (-3 - a), 3, ya + m * (3 - a), 'p', { w: 3 }], [a, ya, b, ya, 'ink', { dash: true }], [b, ya, b, yb, 'ink', { dash: true }]);
    if (Math.abs(b - a) >= .75) { d.texts.push([(a + b) / 2, ya - .55, 'run', 'ink'], [b + (b > a ? .35 : -.35), (ya + yb) / 2, 'rise', 'ink']); }
    if (!(s.handles || []).length) d.dots.push([a, ya, 'g'], [b, yb, 'o']);
  } else {
    if (!s.hideTan) d.segs.push([a - 1.2, ya - 2.4 * a, a + 1.2, ya + 2.4 * a, 'p', { w: 3 }]);
    if (!(s.handles || []).length) d.dots.push([a, ya, 'g']);
    (s.rec || []).slice(-5).forEach((x, k) => d.texts.push([0, 8.4 - k * .75, `x = ${fmt(x)}   slope ${fmt(2 * x)}`, 'ink']));
    if ((s.rec || []).length) d.texts.push([0, 9.1, 'table', 'mut']);
  }
  return d;
};
const derivative = {
  id: 'derivative', part: 7, title: 'Derivative as Slope', mins: 9, level: 'Core', engine: 'plot',
  blurb: 'Slide two points of a curve together. The line through them turns into the tangent, and its slope is the derivative.',
  learn: ['Slope is rise ÷ run', 'Two points together make a tangent line', 'The slope of the tangent is the derivative', 'For x² the derivative at x is 2x', 'The sign says rising, flat or falling'],
  base: { x: [-3, 3], y: [-1, 9], snap: .25, mode: 'sec', ax: 1, bx: 2, rec: [], handles: [D_A, D_B], draw: dDraw },
  stats: s => s.mode === 'sec'
    ? [['RISE', f4(sq(s.bx) - sq(s.ax))], ['RUN', f4(s.bx - s.ax)], ['SLOPE OF THE LINE', f4(s.ax + s.bx)]]
    : [['x', fmt(s.ax)], ['HEIGHT x²', f4(sq(s.ax))], ['SLOPE (DERIVATIVE)', s.hideTan ? '?' : f4(2 * s.ax)]],
  steps: [
    { t: 'Slope of a line', tag: 'IDEA', set: {},
      body: `<p>The purple line passes through two points of the curve y = x². The green point is at x = 1 and the orange point at x = 2.</p><p><b>Slope</b> says how steep a line is: slope = rise ÷ run. The run is how far you go right. The rise is how far you go up. Here the run is 1 and the rise is 3, so the slope is 3.</p><p>Drag both points and watch the three numbers.</p>`,
      key: 'Slope = rise ÷ run.', changed: ['Dashed run and rise between the two points'] },
    { t: 'Make the line flat', tag: 'TRY IT', set: {}, goal: s => s.ax !== s.bx && s.ax + s.bx === 0, sol: { ax: -1, bx: 1 }, goalText: 'Make the slope 0, with the two points in different places.',
      body: `<p>A flat line has slope 0. It needs two points at the same height. Drag them until the line is flat.</p>` },
    { t: 'Bring the points together', tag: 'PREDICT', set: { ax: 1, bx: 3, handles: [] },
      body: `<p>The green point stays at x = 1. Imagine the orange point sliding closer and closer to it. Now it is at x = 3 and the slope is 4.</p><p>What happens to the slope of the line?</p>`,
      predict: { options: ['It grows bigger and bigger', 'It settles close to one number', 'It drops to 0'], answer: 1, reveal: { bx: 1.05 },
        why: 'As orange slides toward green the slope goes 4, 3, 2.5, 2.25 and so on. At x = 1.05 it is 2.05. It settles near 2. This is the limit idea from the first lesson.' } },
    { t: 'The tangent', tag: 'IDEA', set: { ax: 1, bx: 3 }, actions: [['Halve the gap', s => ({ bx: s.ax + (s.bx - s.ax) / 2 })]],
      body: `<p>Press the button. The orange point moves halfway to the green one each time. The purple line turns until it only touches the curve at the green point. That line is the <b>tangent</b>.</p><p>Its slope is the <b>derivative</b> of the curve at that point. At x = 1 it is 2.</p><p>Write f′(x) and read it "f prime of x".</p>`,
      key: 'The derivative is the slope the line settles on as the two points merge.', changed: ['The slope heads for 2 as the gap shrinks'] },
    { t: 'The slope of x² at any point', tag: 'IDEA', set: { mode: 'tan', ax: 1, rec: [], handles: [D_A] }, actions: [['Add to table', s => ({ rec: [...s.rec, s.ax] })]],
      body: `<p>Now there is one point. The purple tangent line has the derivative as its slope.</p><p>Drag the point and press "Add to table". At x = 1 the slope is 2, at x = 2 it is 4, at x = 3 it is 6.</p><p>The slope is always twice x. We write: the derivative of x² is 2x.</p>`,
      key: 'For y = x², the slope at x is 2x.', changed: ['A table of x and slope above the bowl'] },
    { t: 'Find slope 3', tag: 'TRY IT', set: { mode: 'tan', ax: 0, rec: [], handles: [D_A] }, goal: s => 2 * s.ax === 3, sol: { ax: 1.5 }, goalText: 'Move the point until the slope is 3.',
      body: `<p>Use the rule you just found: slope = 2 × x. Which x gives 3?</p>` },
    { t: 'Left side of the bowl', tag: 'PREDICT', set: { mode: 'tan', ax: -1.5, hideTan: true, handles: [] },
      body: `<p>The point is at x = −1.5, on the left side of the bowl. Read the curve from left to right.</p><p>Is the slope there positive, zero or negative?</p>`,
      predict: { options: ['Positive: the curve goes up', 'Zero: the curve is flat', 'Negative: the curve goes down'], answer: 2, reveal: { hideTan: false },
        why: 'Read left to right. From x = −3 the curve falls until the bottom. A falling curve has a negative slope. Here the slope is 2 × (−1.5) = −3.' } },
    { t: 'Rising, flat, falling', tag: 'IDEA', set: { mode: 'tan', ax: 0, handles: [D_AL] },
      body: `<p>Slide the point across the bowl. Left of 0 the slope is negative: the curve falls. At 0 the slope is 0: the curve is flat. Right of 0 the slope is positive: the curve rises.</p><p>Where this shows up in a model: training measures the slope of the loss at each weight. A positive slope means the loss rises if the weight rises, so training lowers the weight. A slope of 0 means the loss has stopped changing.</p>`,
      key: 'Positive slope: rising. Zero slope: flat. Negative slope: falling.' },
    { t: 'Check yourself', tag: 'CHECK', set: {},
      body: `<p>Three fresh questions about y = x². Two right and the lesson is done.</p>`,
      quiz: () => { const k = R(-5, 6), a = R(1, 4), b = R(5, 8), x = R(-4, 4);
        return [{ q: `What is the slope of y = x² at x = ${fmt(k)}?`, a: 2 * k },
          { q: `A line passes through the points of y = x² at x = ${a} and x = ${b}. What is its slope?`, a: (b * b - a * a) / (b - a) },
          { q: `The slope of y = x² is ${fmt(2 * x)} at some x. What is x?`, a: x }]; } },
  ],
};

/* =====================================================================
   4. CHAIN RULE  (custom boxes for steps with fixed rates, plot for (3x+1)²)
   ===================================================================== */
const chRates = s => [s.r0, s.r1, s.r2].slice(0, s.n);
const chCum = s => chRates(s).reduce((a, r) => [...a, a[a.length - 1] * r], [1]);
const chU = s => Math.min(100, 600 / chCum(s)[s.n]);
const NAMES = ['g', 'f', 'h'];
const chBoxes = s => {
  const rs = chRates(s), cum = chCum(s), U = chU(s), n = s.n;
  const vals = rs.reduce((a, r) => [...a, a[a.length - 1] * r], [s.x0]);
  const col = k => k === 0 ? '#b9dba0' : k === n ? '#f3c88d' : '#a9c6ee';
  let o = arrowDefs([['ink', INK]]);
  const W = (n + 1) * 70 + n * 84 + 2 * n * 22; let x = (800 - W) / 2; const y = 40, h = 54;
  const arrow = () => { o += `<line x1="${x}" y1="${y + h / 2}" x2="${x + 18}" y2="${y + h / 2}" stroke="${INK}" stroke-width="2" marker-end="url(#ah-ink)"/>`; x += 22; };
  const val = k => { o += `<rect x="${x}" y="${y}" width="70" height="${h}" rx="10" fill="${col(k)}" stroke="${INK}" stroke-width="2.5"/><text x="${x + 35}" y="${y + h / 2 + 6}" class="val">${fmt(vals[k])}</text><text x="${x + 35}" y="${y - 10}" class="lbl">${k === 0 ? 'x' : 'after ' + NAMES[k - 1]}</text>`; x += 70; };
  const mach = k => { o += `<rect x="${x}" y="${y}" width="84" height="${h}" rx="10" fill="#fbf6ee" stroke="${INK}" stroke-width="2.5"/><text x="${x + 42}" y="${y + h / 2 + 6}" class="val">${NAMES[k]}: × ${fmt(rs[k])}</text>`; x += 84; };
  val(0);
  for (let k = 0; k < n; k++) { arrow(); mach(k); arrow(); val(k + 1); }
  for (let k = 0; k <= n && k < s.show; k++) {
    const yy = 142 + k * 72, w = s.dx * cum[k] * U;
    const txt = k === 0 ? `x moves by ${f4(s.dx)}` : `after ${NAMES[k - 1]}: ${fmt(rs[k - 1])} × ${f4(s.dx * cum[k - 1])} = ${f4(s.dx * cum[k])}`;
    o += `<rect x="100" y="${yy}" width="${w}" height="30" fill="${col(k)}" stroke="${INK}" stroke-width="2"/><text x="100" y="${yy - 9}" class="lbl" style="text-anchor:start">${txt}</text>`;
  }
  return o + handle('dx', 100 + s.dx * U, 157, '#b9dba0', 'size of the nudge to x', f4(s.dx));
};
const chainEngine = {
  vb: '0 0 800 440',
  render(s) { return s.pl ? plot.render(s) : chBoxes(s); },
  drag(id, pt, s) { return s.pl ? plot.drag(id, pt, s) : { dx: +clamp(Math.round((pt.x - 100) / chU(s) / .1) * .1, .1, 1).toFixed(1) }; },
  key(id, key, s) {
    if (s.pl) return plot.key(id, key, s);
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[key];
    return d ? { dx: +clamp(s.dx + d * .1, .1, 1).toFixed(1) } : null;
  },
};
const gx = x => 3 * x + 1;
const cH = x => gx(x) * gx(x);
const CH_H = [{ id: 'a', c: 'g', on: cH, snap: .25, name: 'point on the curve' }];
const cPlot = { pl: true, x: [-1, 1.5], y: [-2, 32], snap: .25, handles: CH_H, draw: s => ({ curves: [{ f: cH }], segs: [[s.ax - .4, cH(s.ax) - .4 * 6 * gx(s.ax), s.ax + .4, cH(s.ax) + .4 * 6 * gx(s.ax), 'p', { w: 3 }], [s.ax, -2, s.ax, cH(s.ax), 'g', { dash: true }]] }) };
const chain = {
  id: 'chain-rule', part: 7, title: 'Chain Rule', mins: 10, level: 'Core', engine: chainEngine,
  blurb: 'When one machine feeds another, a nudge is stretched twice. The rates multiply.',
  learn: ['A nudge passes through each machine in a row', 'Rates multiply: 3 × 2 = 6', 'When a rate changes with the input, use the rate at that spot', 'Backpropagation is the chain rule run through every layer'],
  base: { n: 2, r0: 3, r1: 2, r2: 4, x0: 1, dx: .5, show: 3 },
  stats: s => {
    if (s.pl) { const u = gx(s.ax); return [['x', fmt(s.ax)], ['u = 3x + 1', f4(u)], ['RATE OF g', '3'], ['RATE OF f (2u)  ×  3', `${f4(2 * u)} × 3 = ${f4(6 * u)}`]]; }
    const full = s.show >= s.n + 1, c = chCum(s)[s.n];
    return [['x', fmt(s.x0)], ['NUDGE TO x', f4(s.dx)], ['OUTPUT MOVES BY', full ? f4(s.dx * c) : '?'], ['OUTPUT ÷ NUDGE', full ? f4(c) : '?']];
  },
  steps: [
    { t: 'Two machines in a row', tag: 'IDEA', set: { show: 1 },
      body: `<p>A <b>machine</b> takes a number and gives back a number. Machine g multiplies by 3. Machine f multiplies by 2.</p><p>Put them in a row. Start with x = 1. After g you have 3. After f you have 6.</p><p>Now nudge x a little. The green bar is the size of the nudge. Drag its handle to change it.</p>`,
      key: 'A nudge is a small push on the input. We ask how big the push is at the output.', changed: ['A row of two machines', 'Green bar: the nudge to x'] },
    { t: 'Nudge x by 0.5', tag: 'PREDICT', set: { show: 1, dx: .5 },
      body: `<p>You nudge x by 0.5. Machine g triples any nudge. Machine f doubles any nudge.</p><p>How much does the final output move, compared with the nudge to x?</p>`,
      predict: { options: ['5 times as much (3 + 2)', '6 times as much (3 × 2)', '3 times as much (only g counts)'], answer: 1, reveal: { show: 3 },
        why: 'The nudge of 0.5 becomes 1.5 after g, then 3 after f. That is 6 times the original. Machine f works on a nudge that g has already tripled, so the rates multiply.' } },
    { t: 'Multiply the rates', tag: 'IDEA', set: { show: 3 }, controls: [['dx', 'nudge to x', .1, 1, .1]],
      body: `<p>Pick any size of nudge with the handle or the slider. The output always moves 6 times as much.</p><p>The <b>rate</b> of a machine is how many times it stretches a nudge. For machines in a row, multiply the rates. This is the <b>chain rule</b>.</p>`,
      key: 'Chain rule: the rate of the whole chain is the rate of g times the rate of f.' },
    { t: 'Make the output move 9 times', tag: 'TRY IT', set: { show: 3, r0: 2, r1: 2 }, controls: [['r0', 'g multiplies by', 1, 4, 1], ['r1', 'f multiplies by', 1, 4, 1]],
      goal: s => s.r0 * s.r1 === 9, sol: { r0: 3, r1: 3 }, goalText: 'Set the two multipliers so the output moves 9 times as much as x.',
      body: `<p>Use the sliders to change what each machine does. Read the last number at the top.</p>` },
    { t: 'Three machines', tag: 'PREDICT', set: { n: 3, r0: 2, r1: 3, r2: 4, show: 1, dx: 1 },
      body: `<p>Now three machines in a row: ×2, then ×3, then ×4. A nudge to x is passed through all three.</p><p>How many times as large is the nudge at the end?</p>`,
      predict: { options: ['9 times (2 + 3 + 4)', '24 times (2 × 3 × 4)', '12 times (2 × 3 × 4, then halved)'], answer: 1, reveal: { show: 4 },
        why: 'The nudge is doubled, then tripled, then multiplied by 4. That is 2 × 3 × 4 = 24 times the nudge. Each machine adds one more factor.' } },
    { t: 'When the rate changes', tag: 'IDEA', set: { ...cPlot, ax: 1 },
      body: `<p>So far each machine used a fixed number. Now g is "multiply by 3, then add 1" and f squares its input: f(u) = u². Adding 1 does not change a nudge, so g has rate 3.</p><p>Squaring has no single rate. Its slope at u is 2u, so the rate depends on where you are.</p><p>At x = 1, g gives u = 4. The rate of f at u = 4 is 2 × 4 = 8. The whole chain: 3 × 8 = 24. That is the slope of the purple tangent.</p>`,
      key: 'Chain rule: slope of f(g(x)) = slope of g at x times slope of f at g(x).', changed: ['The curve is (3x + 1)²', 'The purple tangent has slope 24 at x = 1'] },
    { t: 'Find total rate 15', tag: 'TRY IT', set: { ...cPlot, ax: 1 }, goal: s => Math.abs(6 * gx(s.ax) - 15) < 1e-6, sol: { ax: .5 }, goalText: 'Move the point to where the total rate, the last number at the top, is 15.',
      body: `<p>Drag the green point along y = (3x + 1)². The total rate is 3 × 2u, where u = 3x + 1.</p>` },
    { t: 'Backpropagation', tag: 'IDEA', set: { n: 3, r0: 2, r1: 3, r2: 4, show: 4, dx: 1 },
      body: `<p>A neural network is a long chain of machines called layers. The loss at the end depends on a weight deep inside.</p><p>To learn how much that weight matters, <b>backpropagation</b> multiplies the rate of each layer, from the end back to that weight. It is the chain rule, used over and over.</p>`,
      key: 'Backpropagation is the chain rule, run backwards through every layer.' },
    { t: 'Check yourself', tag: 'CHECK', set: { show: 3 },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const a = R(2, 5), b = R(2, 6), p = R(2, 4), q = R(2, 4), r = R(2, 5), k = R(2, 4), x0 = R(0, 2);
        return [{ q: `Machine g multiplies a nudge by ${a}. Machine f multiplies it by ${b}. A nudge to x becomes how many times as large at the end?`, a: a * b },
          { q: `Three machines in a row multiply a nudge by ${p}, ${q} and ${r}. How many times as large is the nudge at the end?`, a: p * q * r },
          { q: `f(g(x)) = (${k}x + 1)². The rate of g is ${k}. The rate of f at u is 2u. What is the slope of f(g(x)) at x = ${x0}?`, a: k * 2 * (k * x0 + 1) }]; } },
  ],
};

/* =====================================================================
   5. MAX AND MIN   f(x) = x³/3 − x
   ===================================================================== */
const mf = x => x * x * x / 3 - x;
const ms = x => x * x - 1;          // slope of f
const M_H = [{ id: 'a', c: 'g', on: mf, snap: .25, name: 'ball on the curve', label: s => Math.abs(ms(s.ax)) < 1e-9 ? 'slope 0' : '' }];
const mDraw = s => {
  const d = { curves: [], segs: [], dots: [], texts: [] }, a = s.ax;
  if (s.mode === 'cube') {
    d.curves.push({ f: x => x * x * x, t: [-1.5, s.full ? 1.5 : 0] });
    d.segs.push([-.7, 0, .7, 0, 'o', { w: 3 }]); d.dots.push([0, 0, 'g']); d.texts.push([0, .6, 'slope 0', 'ink']);
    return d;
  }
  if (s.showMain) d.curves.push({ f: mf });
  if (s.slopeCurve) d.curves.push({ f: ms, c: 'p', dash: true });
  if (s.mode === 'slopeOnly') { d.dots.push([1, 0, 'p']); d.texts.push([1, .55, 'slope 0', 'p']); return d; }
  d.segs.push([a - .7, mf(a) - .7 * ms(a), a + .7, mf(a) + .7 * ms(a), 'o', { w: 3 }]);
  if (s.slopeCurve) { d.dots.push([a, ms(a), 'p']); d.segs.push([a, mf(a), a, ms(a), 'p', { dash: true }]); }
  return d;
};
const maxmin = {
  id: 'max-min', part: 7, title: 'Max and Min', mins: 9, level: 'Core', engine: 'plot',
  blurb: 'At the bottom of a valley or the top of a hill the slope is zero. That is how to find the lowest point.',
  learn: ['Slope zero marks a turn in the curve', 'Slope zero is not always a turn', 'The second derivative tells a bowl from a hill', 'Training a model is a search for a low point'],
  base: { x: [-2.5, 2.5], y: [-3, 3], snap: .25, mode: 'main', showMain: true, ax: -2, handles: M_H, draw: mDraw },
  stats: s => s.mode === 'cube' ? [['x', '0'], ['HEIGHT', '0'], ['SLOPE', '0']]
    : s.mode === 'slopeOnly' ? [['SLOPE AT x = 1', '0'], ['SECOND DERIVATIVE', '+2']]
    : [['x', fmt(s.ax)], ['HEIGHT', f4(mf(s.ax))], ['SLOPE', f4(ms(s.ax))], ...(s.d2 ? [['SLOPE OF THE SLOPE', `${f4(2 * s.ax)} (${s.ax > 0 ? 'bowl' : s.ax < 0 ? 'hill' : 'flat'})`]] : [])],
  steps: [
    { t: 'A ball on a curve', tag: 'IDEA', set: {},
      body: `<p>The green ball sits on the blue curve. The orange line shows the slope under the ball. The slope is in the numbers at the top. At x = −2 it is 3.</p><p>Drag the ball. A real ball would roll downhill, so it comes to rest only where the curve is flat: where the slope is 0.</p>`,
      key: 'A ball rests only where the curve is flat: slope 0.' },
    { t: 'Rest in the valley', tag: 'TRY IT', set: {}, goal: s => s.ax === 1, sol: { ax: 1 }, goalText: 'Put the ball at the bottom of the valley.',
      body: `<p>Drag the ball to the lowest point of the valley on the right. Watch the slope number as you get close.</p>` },
    { t: 'Hilltops are flat too', tag: 'IDEA', set: { ax: -1 },
      body: `<p>The top of the hill is flat as well. At x = −1 the slope is 0 again.</p><p>So slope 0 marks the lowest point of a valley and the highest point of a hill. A turning point is where the curve stops going one way and starts going the other.</p>`,
      key: 'To find a lowest or highest point nearby, look for slope 0.' },
    { t: 'Flat is not always a turn', tag: 'PREDICT', set: { mode: 'cube', x: [-1.5, 1.5], y: [-4, 4], handles: [] },
      body: `<p>This curve is y = x³. At x = 0 its slope is 0, so the line there is flat. The part of the curve right of 0 is hidden.</p><p>Is the point (0, 0) the highest point of a hill, the lowest point of a valley, or neither?</p>`,
      predict: { options: ['The highest point of a hill', 'The lowest point of a valley', 'Neither: the curve keeps going the same way'], answer: 2, reveal: { full: true },
        why: 'The curve keeps rising to the right of 0. The slope touches 0 for a moment and then grows again. Slope 0 tells you where to look. It does not prove there is a turn.' } },
    { t: 'Bowl or hill?', tag: 'IDEA', set: { ax: 1, slopeCurve: true, d2: true },
      body: `<p>How do you tell a valley from a hill? Look at how the slope itself changes. The dashed purple curve shows the slope of the blue curve at every x.</p><p>At the bottom of a valley the slope goes from negative to positive: it is rising. At the top of a hill it goes from positive to negative: it is falling.</p><p>The slope of the slope is the <b>second derivative</b>. Positive means bowl. Negative means hill. Drag the ball to x = 1, then to x = −1, and read it.</p>`,
      key: 'At a flat point: second derivative above 0 means a bowl (lowest point). Below 0 means a hill (highest point).', changed: ['Dashed purple curve: the slope at each x'] },
    { t: 'A flat point with +2', tag: 'PREDICT', set: { mode: 'slopeOnly', showMain: false, slopeCurve: true, handles: [] },
      body: `<p>The blue curve is hidden. You see only its slope, in dashed purple. At x = 1 the slope is 0, and it is rising there: the second derivative is +2.</p><p>What kind of flat point does the hidden curve have at x = 1?</p>`,
      predict: { options: ['The top of a hill', 'The bottom of a bowl', 'Not a turning point'], answer: 1, reveal: { mode: 'main', showMain: true, ax: 1, d2: true, handles: M_H },
        why: 'The slope is negative to the left of x = 1, 0 at x = 1 and positive to the right. The curve falls, flattens and then rises, so it has a bowl bottom.' } },
    { t: 'Find the hilltop', tag: 'TRY IT', set: { ax: 1, slopeCurve: true, d2: true }, goal: s => Math.abs(ms(s.ax)) < 1e-9 && s.ax < 0, sol: { ax: -1 }, goalText: 'Put the ball on the flat point that is a hill, not a bowl.',
      body: `<p>There are two flat points. At one the second derivative is positive, at the other it is negative. Find the negative one.</p>` },
    { t: 'Training rolls downhill', tag: 'IDEA', set: { ax: 0 }, actions: [['Roll downhill', s => ({ ax: clamp(s.ax - .4 * ms(s.ax), -2.5, 2.5) })]],
      body: `<p>A model has a number called the <b>loss</b>: big when it answers badly, small when it answers well. Training tries to make the loss small.</p><p>Picture the loss as this curve. Press "Roll downhill". Each press moves the ball against the slope: the steeper the slope, the bigger the step.</p><p>The ball slows down and stops where the slope is 0, at the bottom of the valley. A curve can have more than one valley. The ball stops in the one it rolls into. A real model does this with millions of numbers at once.</p>`,
      key: 'Training is the search for a low point of the loss.' },
    { t: 'Check yourself', tag: 'CHECK', set: {},
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const a = R(1, 6), c = R(1, 9), m = R(2, 5), x0 = R(1, 6);
        return [{ q: `y = (x − ${a})² + ${c}. At what x is the lowest point?`, a: a },
          { q: `y = (x − ${a})² + ${c}. What is the height at the lowest point?`, a: c },
          { q: `The slope of a curve is ${m}x − ${m * x0}. At what x is the slope 0?`, a: x0 }]; } },
  ],
};

/* =====================================================================
   6. GRADIENT   f(x, y) = x² + 2y²
   ===================================================================== */
const gf = (x, y) => x * x + 2 * y * y;
const ellPts = c => { const p = []; for (let k = 0; k < 64; k++) { const t = 2 * Math.PI * k / 64; p.push([Math.sqrt(c) * Math.cos(t), Math.sqrt(c / 2) * Math.sin(t)]); } return p; };
const ellCurve = c => ({ p: t => [Math.sqrt(c) * Math.cos(t), Math.sqrt(c / 2) * Math.sin(t)], t: [0, 2 * Math.PI], c: 'ink', w: 1.5 });
const LEVELS = [[16, 'r'], [11, 'o'], [6, 'y'], [2, 'b']];
const GK = .25;
const G_H = [{ id: 'p', c: 'p', snap: .25, name: 'point on the sheet' }];
const gDraw = s => {
  const x = s.px, y = s.py, gx = 2 * x, gy = 4 * y;
  const d = { polys: LEVELS.map(([c, col]) => [ellPts(c), col]), curves: LEVELS.map(([c]) => ellCurve(c)), segs: [], dots: [], texts: [] };
  for (const [c] of LEVELS) d.texts.push([Math.sqrt(c) * .707, Math.sqrt(c / 2) * .707, String(c), 'ink']);
  d.texts.push([-2.6, -1.95, 'blue is low, red is high', 'ink']);
  if (s.parts) d.segs.push([x, y, x + GK * gx, y, 'g', { arrow: true }], [x, y, x, y + GK * gy, 'o', { arrow: true }]);
  if (s.grad) d.segs.push([x, y, x + GK * gx, y + GK * gy, 'ink', { arrow: true, w: 5 }]);
  for (const [tx, ty] of s.trail || []) d.dots.push([tx, ty, 'ink']);
  return d;
};
const gradient = {
  id: 'gradient', part: 7, title: 'Gradient', mins: 10, level: 'Core', engine: 'plot',
  blurb: 'With two inputs, the slope becomes an arrow. It points uphill, the steepest way.',
  learn: ['A function of two inputs gives a height at every point', 'A partial derivative is the slope when one input moves', 'The gradient is the arrow of all partial derivatives', 'It points steepest uphill; step the other way to go down'],
  base: { square: true, x: [-4, 4], snap: .25, px: 1, py: 1, handles: G_H, draw: gDraw },
  stats: s => {
    const out = [['POINT (x, y)', `(${fmt(s.px)}, ${fmt(s.py)})`], ['HEIGHT f', f4(gf(s.px, s.py))]];
    if (s.grad) out.push(['GRADIENT', `(${f4(2 * s.px)}, ${f4(4 * s.py)})`], ['STEEPNESS', f4(Math.hypot(2 * s.px, 4 * s.py))]);
    else if (s.parts) out.push(['∂f/∂x = 2x', f4(2 * s.px)], ['∂f/∂y = 4y', f4(4 * s.py)]);
    return out;
  },
  steps: [
    { t: 'A height from two inputs', tag: 'IDEA', set: { px: 1, py: 1 },
      body: `<p>A function with two inputs gives a number at every point of a flat sheet. Here f(x, y) = x² + 2y².</p><p>The colour shows the height: blue is low, red is high. The thin lines are <b>contours</b>. Every point on one contour has the same height.</p><p>Drag the purple point and watch the height at the top.</p>`,
      key: 'A function of two inputs gives a height at every point of the sheet.', changed: ['Coloured bands and contour lines, labelled with their height'] },
    { t: 'Find height 6', tag: 'TRY IT', set: { px: 1, py: 1 }, goal: s => gf(s.px, s.py) === 6, sol: { px: 2, py: 1 }, goalText: 'Put the point somewhere with height exactly 6.',
      body: `<p>Move the point onto the contour labelled 6. Read the height at the top to be sure.</p>` },
    { t: 'One input at a time', tag: 'IDEA', set: { px: 1, py: 1, parts: true },
      body: `<p>Move only x and keep y still. The height changes at some rate. That rate is the <b>partial derivative</b> with respect to x, written ∂f/∂x. Read it "partial f, partial x".</p><p>For this function ∂f/∂x = 2x and ∂f/∂y = 4y. At the purple point (1, 1) they are 2 and 4.</p><p>The green arrow shows the x rate and the orange arrow the y rate. Both are drawn at one quarter of their true length.</p>`,
      key: 'A partial derivative is the slope when one input moves and the others stay still.', changed: ['Green arrow: the x rate', 'Orange arrow: the y rate'] },
    { t: 'Which way is steepest?', tag: 'PREDICT', set: { px: 2, py: 1 },
      body: `<p>The purple point is at (2, 1). The steepest way up is not obvious on a sheet with two inputs.</p><p>Which way does the steepest uphill direction lean, compared with pointing straight away from the centre?</p>`,
      predict: { options: ['It points straight away from the centre', 'It leans more toward up (the y direction)', 'It leans more toward sideways (the x direction)'], answer: 1, reveal: { parts: true, grad: true },
        why: 'At (2, 1) the two rates are 4 and 4, equal pushes in x and in y, so the arrow is a diagonal. Straight away from the centre would lean more sideways, along (2, 1). The bowl is steeper in the y direction, so uphill leans toward y.' } },
    { t: 'The gradient', tag: 'IDEA', set: { px: 2, py: 1, parts: true, grad: true },
      body: `<p>Put the two partial derivatives side by side: (∂f/∂x, ∂f/∂y). That pair is an arrow. It is the <b>gradient</b>, written ∇f.</p><p>The gradient points steepest uphill. Its length says how steep the climb is. It always meets the contour line at a right angle.</p><p>Drag the point and watch the arrow turn and change length.</p>`,
      key: 'The gradient is the arrow of all the partial derivatives. It points steepest uphill.', changed: ['Black arrow: the gradient, the sum of the green and orange arrows'] },
    { t: 'Straight above the centre', tag: 'PREDICT', set: { px: 0, py: 1 },
      body: `<p>Now the purple point is at (0, 1), straight above the centre.</p><p>Which way does the gradient arrow point there?</p>`,
      predict: { options: ['Straight up, away from the centre', 'Sideways', 'Down, toward the centre'], answer: 0, reveal: { parts: true, grad: true },
        why: 'At x = 0 a small step sideways barely changes the height, so the x part is 0. Only the y part counts: 4 × 1 = 4. The arrow points straight up. Uphill is always away from the bottom of the bowl.' } },
    { t: 'Where is it flat?', tag: 'TRY IT', set: { px: 1, py: 1, parts: true, grad: true }, goal: s => s.px === 0 && s.py === 0, sol: { px: 0, py: 0 }, goalText: 'Find the one point where the gradient has no length.',
      body: `<p>Watch the black arrow as you drag. Find the place where it shrinks to nothing.</p>` },
    { t: 'Step downhill', tag: 'IDEA', set: { px: 2, py: 1, parts: true, grad: true, trail: [] },
      actions: [['Step downhill', s => ({ px: s.px - .1 * 2 * s.px, py: s.py - .1 * 4 * s.py, trail: [...(s.trail || []), [s.px, s.py]] })]],
      body: `<p>To go downhill, step against the gradient. Press the button. The point moves by one tenth of the gradient, in the opposite direction, and the height drops each time.</p><p>The steps shrink as the arrow shrinks. The point settles at the bottom, where the gradient is zero.</p><p>A model works the same way. Its loss depends on a huge number of weights, so its gradient has one part per weight. Training repeats this step many times.</p>`,
      key: 'Step against the gradient to go downhill. This is gradient descent.', changed: ['Black dots: where the point has been'] },
    { t: 'Check yourself', tag: 'CHECK', set: { px: 1, py: 1 },
      body: `<p>Three fresh questions about f(x, y) = x² + 2y². Two right and the lesson is done.</p>`,
      quiz: () => { const a = R(1, 5), b = R(1, 4), c = R(1, 5);
        return [{ q: `∂f/∂x = 2x. What is ∂f/∂x at (${a}, ${b})?`, a: 2 * a },
          { q: `∂f/∂y = 4y. What is ∂f/∂y at (${a}, ${b})?`, a: 4 * b },
          { q: `You are at x = ${c} and step against the gradient by one tenth of it. The x part of the gradient is 2x. What is your new x?`, a: +(c - .1 * 2 * c).toFixed(2) }]; } },
  ],
};

/* =====================================================================
   7. JACOBIAN   F(x, y) = (x + 0.5y², y + 0.5x²), J = [[1, y], [x, 1]]
   ===================================================================== */
const jF = (x, y) => [x + .5 * y * y, y + .5 * x * x];
const jSnap = (x, y) => ({ px: clamp(Math.round(x / .25) * .25, -1.5, 1.5), py: clamp(Math.round(y / .25) * .25, -1.5, 1.5) });
const jdet = s => 1 - s.px * s.py;
const jacEngine = {
  vb: '0 0 800 440',
  render(s) {
    const U1 = 52, CL = [200, 250], CR = [600, 250], U2 = s.zoom ? 80 : 52, h = s.h || 1;
    const [fx, fy] = jF(s.px, s.py);
    const Lp = (x, y) => [CL[0] + x * U1, CL[1] - y * U1];
    const Rp = (x, y) => [CR[0] + x * U2, CR[1] - y * U2];
    const pts = a => a.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
    const panel = (c, title) => `<rect x="${c[0] - 150}" y="100" width="300" height="300" fill="#fbf6ee" stroke="#dccfbc" stroke-width="1.5"/><text x="${c[0]}" y="88" class="lbl big">${title}</text>`;
    const grid = (c, u) => { let r = ''; for (let k = -3; k <= 3; k++) { const d = k * u; if (Math.abs(d) > 150) continue; r += `<line x1="${c[0] + d}" y1="100" x2="${c[0] + d}" y2="400" class="g0"/><line x1="${c[0] - 150}" y1="${c[1] + d}" x2="${c[0] + 150}" y2="${c[1] + d}" class="g0"/>`; } return r; };
    const axes = (c, dash) => `<line x1="${c[0] - 150}" y1="${c[1]}" x2="${c[0] + 150}" y2="${c[1]}" stroke="${INK}" stroke-width="2" ${dash ? 'stroke-dasharray="5 5"' : ''}/><line x1="${c[0]}" y1="100" x2="${c[0]}" y2="400" stroke="${INK}" stroke-width="2" ${dash ? 'stroke-dasharray="5 5"' : ''}/>`;
    let o = arrowDefs([['ink', INK], ['g', C.g], ['o', C.o]])
      + `<clipPath id="jl"><rect x="50" y="100" width="300" height="300"/></clipPath><clipPath id="jr"><rect x="450" y="100" width="300" height="300"/></clipPath>`
      + panel(CL, 'input (x, y)') + panel(CR, s.zoom ? 'output, zoomed in' : 'output F(x, y)')
      + grid(CL, U1) + grid(CR, U2) + axes(CL, false) + axes(CR, !!s.zoom ? true : false);
    // left clipped content
    let l = '', r = '';
    if (s.sq) {
      const c0 = [s.px - h / 2, s.py - h / 2];
      l += `<polygon points="${pts([[c0[0], c0[1]], [c0[0] + h, c0[1]], [c0[0] + h, c0[1] + h], [c0[0], c0[1] + h]].map(p => Lp(...p)))}" fill="#f6e2a0" fill-opacity=".85" stroke="${INK}" stroke-width="2"/>`;
      if (s.jac) l += `<line x1="${Lp(...c0)[0]}" y1="${Lp(...c0)[1]}" x2="${Lp(c0[0] + h, c0[1])[0]}" y2="${Lp(c0[0] + h, c0[1])[1]}" stroke="${C.g}" stroke-width="3" marker-end="url(#ah-g)"/>
        <line x1="${Lp(...c0)[0]}" y1="${Lp(...c0)[1]}" x2="${Lp(c0[0], c0[1] + h)[0]}" y2="${Lp(c0[0], c0[1] + h)[1]}" stroke="${C.o}" stroke-width="3" marker-end="url(#ah-o)"/>`;
    }
    if (!s.zoom) {
      const [qx, qy] = Rp(fx, fy);
      r += `<circle cx="${qx}" cy="${qy}" r="9" fill="#cfc0ee" stroke="${INK}" stroke-width="2"/><text x="${qx}" y="${qy - 16}" class="lbl">F(p)</text>`;
    } else {
      const bd = [], m = 6;
      for (let k = 0; k < m; k++) bd.push([-.5 + k / m, -.5]);
      for (let k = 0; k < m; k++) bd.push([.5, -.5 + k / m]);
      for (let k = 0; k < m; k++) bd.push([.5 - k / m, .5]);
      for (let k = 0; k < m; k++) bd.push([-.5, .5 - k / m]);
      const img = bd.map(([vx, vy]) => { const [a, b] = jF(s.px + h * vx, s.py + h * vy); return Rp((a - fx) / h, (b - fy) / h); });
      r += `<polygon points="${pts(img)}" fill="#f6e2a0" fill-opacity=".85" stroke="${INK}" stroke-width="2"/>`;
      if (s.jac) {
        const c1 = [1, s.px], c2 = [s.py, 1], J = (vx, vy) => Rp(c1[0] * vx + c2[0] * vy, c1[1] * vx + c2[1] * vy);
        r += `<polygon points="${pts([J(-.5, -.5), J(.5, -.5), J(.5, .5), J(-.5, .5)])}" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="7 6"/>`;
        const o0 = J(-.5, -.5), t1 = J(.5, -.5), t2 = J(-.5, .5);
        r += `<line x1="${o0[0]}" y1="${o0[1]}" x2="${t1[0]}" y2="${t1[1]}" stroke="${C.g}" stroke-width="3" marker-end="url(#ah-g)"/><line x1="${o0[0]}" y1="${o0[1]}" x2="${t2[0]}" y2="${t2[1]}" stroke="${C.o}" stroke-width="3" marker-end="url(#ah-o)"/>`;
      }
      r += `<circle cx="${CR[0]}" cy="${CR[1]}" r="5" fill="${INK}"/>`;
    }
    o += `<g clip-path="url(#jl)">${l}</g><g clip-path="url(#jr)">${r}</g>`;
    return o + handle('p', Lp(s.px, s.py)[0], Lp(s.px, s.py)[1], '#cfc0ee', 'input point', `${fmt(s.px)}, ${fmt(s.py)}`);
  },
  drag(id, pt) { return jSnap((pt.x - 200) / 52, -(pt.y - 250) / 52); },
  key(id, key, s) {
    const m = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[key];
    return m ? jSnap(s.px + m[0] * .25, s.py + m[1] * .25) : null;
  },
};
const jacobian = {
  id: 'jacobian', part: 7, title: 'Jacobian', mins: 10, level: 'Core', engine: jacEngine,
  blurb: 'A function with many inputs and many outputs acts, up close, like a matrix. That matrix is the Jacobian.',
  learn: ['A function can take a point to a point', 'Close up, a small square turns into almost a parallelogram', 'The Jacobian is the matrix of that parallelogram', 'Each column: how the output moves when one input is nudged'],
  base: { px: .5, py: 1, h: 1, sq: false, zoom: false, jac: false, J: false },
  stats: s => {
    const [fx, fy] = jF(s.px, s.py);
    return [['POINT p', `(${fmt(s.px)}, ${fmt(s.py)})`], ['OUTPUT F(p)', `(${f4(fx)}, ${f4(fy)})`],
      ...(s.J ? [['JACOBIAN', `<span class="mx"><b>1</b><b>${f4(s.py)}</b><b>${f4(s.px)}</b><b>1</b></span>`], ['DETERMINANT', f4(jdet(s))]] : [])];
  },
  steps: [
    { t: 'Two numbers in, two out', tag: 'IDEA', set: { px: .5, py: 1 },
      body: `<p>This machine takes a point (x, y) and gives back another point. Its rule is F(x, y) = (x + 0.5y², y + 0.5x²).</p><p>The left sheet is the input. The right sheet is the output. Drag the purple point on the left and watch where its output lands on the right.</p>`,
      key: 'A function with 2 inputs and 2 outputs moves points around a sheet.' },
    { t: 'First output equals 1', tag: 'TRY IT', set: { px: -1, py: 1 }, goal: s => Math.abs(jF(s.px, s.py)[0] - 1) < 1e-9, sol: { px: 1, py: 0 }, goalText: 'Move the point until the first number of F(p) is exactly 1.',
      body: `<p>Find an input whose output has first number 1. Read F(p) in the numbers at the top.</p>` },
    { t: 'A small square', tag: 'IDEA', set: { px: -.5, py: .5, h: 1.5, sq: true, zoom: true }, controls: [['h', 'size of the square', .25, 2, .25]],
      body: `<p>Put a square around the input point (yellow, left). Send its corners and edges through F. The right sheet is zoomed in around the output, so you can see the shape.</p><p>The square lands as a new shape, with slightly bent sides. Change the size of the square with the slider.</p>`,
      key: 'Zoom in far enough on a smooth function and the picture looks straight.', changed: ['Yellow square on the left', 'Its image on the right, zoomed in around F(p)'] },
    { t: 'Shrink the square', tag: 'PREDICT', set: { px: -.5, py: .5, h: 2, sq: true, zoom: true },
      body: `<p>The square is big (side 2) and its image is bent. You shrink the square to side 0.25 and zoom in on the output again.</p><p>What does the image look like?</p>`,
      predict: { options: ['Just as bent as before', 'Almost a flat parallelogram with straight sides', 'A single dot, with no shape'], answer: 1, reveal: { h: .25 },
        why: 'A smooth function bends only a little over a tiny distance. In a small enough square the sides are almost straight, so the image is almost a parallelogram. The zoom keeps the shape visible, so it is not a dot.' } },
    { t: 'The Jacobian', tag: 'IDEA', set: { px: -.5, py: .5, h: .5, sq: true, zoom: true, jac: true, J: true }, controls: [['h', 'size of the square', .25, 2, .25]],
      body: `<p>The dashed parallelogram is the straight-sided version of the image. It comes from a matrix, the <b>Jacobian</b>. In "A Matrix Moves Space" you saw that a matrix says where two arrows land.</p><p>Here the green arrow is a nudge in x and the orange arrow is a nudge in y. Each column of the Jacobian is where one nudge lands: the first column is how the output moves when x is nudged, the second when y is nudged.</p><p>For this F the top row is 1 and y, and the bottom row is x and 1. At (−0.5, 0.5) the columns are (1, −0.5) and (0.5, 1).</p>`,
      key: 'Jacobian: a matrix whose columns say how the output moves when each input is nudged.', changed: ['Dashed parallelogram, from the Jacobian', 'Green and orange arrows: the two columns'] },
    { t: 'Flatten the parallelogram', tag: 'TRY IT', set: { px: -.5, py: .5, h: .5, sq: true, zoom: true, jac: true, J: true }, goal: s => Math.abs(jdet(s)) < 1e-9, sol: { px: 1, py: 1 }, goalText: 'Move the point until the determinant is 0.',
      body: `<p>The determinant says how many times bigger areas become. When it is 0 the parallelogram collapses to a line.</p><p>Find where the green and orange arrows point the same way.</p>` },
    { t: 'At the origin', tag: 'PREDICT', set: { px: 0, py: 0, h: .5, sq: true, zoom: true },
      body: `<p>Put the point at (0, 0). Both inputs are 0.</p><p>What does the Jacobian look like there?</p>`,
      predict: { options: ['All four numbers are 0', 'The identity: 1 and 0 on top, 0 and 1 below', 'It is not defined at 0'], answer: 1, reveal: { jac: true, J: true },
        why: 'The columns are (1, x) and (y, 1). At x = 0 and y = 0 they are (1, 0) and (0, 1), so the two arrows stay where they are. Near the origin this F leaves small shapes alone.' } },
    { t: 'In a model', tag: 'IDEA', set: { px: -1, py: .5, h: .5, sq: true, zoom: true, jac: true, J: true },
      body: `<p>A layer of a neural network is a machine with many numbers in and many numbers out. Its Jacobian lists how every output moves when each input is nudged.</p><p>Training uses these: the chain rule multiplies the Jacobians of the layers, from the last back to the first. For big layers a model never writes out the whole matrix, but each step is built on this idea.</p>`,
      key: 'The Jacobian is what the chain rule multiplies when there are many inputs and outputs.' },
    { t: 'Check yourself', tag: 'CHECK', set: { px: .5, py: 1 },
      body: `<p>Three fresh questions. For F(x, y) = (x + 0.5y², y + 0.5x²) the Jacobian has top row 1 and y, bottom row x and 1. Two right and the lesson is done.</p>`,
      quiz: () => { const a = R(1, 4), b = R(1, 4);
        return [{ q: `At the point (${a}, ${b}), what is the top right number of the Jacobian?`, a: b },
          { q: `At the point (${a}, ${b}), what is the bottom left number of the Jacobian?`, a: a },
          { q: `At the point (${a}, ${b}), the determinant is 1 × 1 − (top right) × (bottom left). What is it?`, a: 1 - a * b }]; } },
  ],
};

/* =====================================================================
   8. TAYLOR   sin(x) near a centre a
   ===================================================================== */
const tay = (a, n, x) => {
  const d = [Math.sin(a), Math.cos(a), -Math.sin(a), -Math.cos(a)];
  let sum = 0, fact = 1;
  for (let k = 0; k < n; k++) { if (k > 0) fact *= k; sum += d[k % 4] * Math.pow(x - a, k) / fact; }
  return sum;
};
const T_A = { id: 'a', c: 'g', on: Math.sin, snap: .25, name: 'centre point' };
const T_B = { id: 'b', c: 'o', on: Math.sin, snap: .25, name: 'test point' };
const tErr = s => Math.abs(Math.sin(s.bx) - tay(s.ax, s.n, s.bx));
const tDraw = s => {
  const d = { curves: [{ f: Math.sin, c: 'b' }, { f: x => tay(s.ax, s.n, x), c: 'p', w: 3.5, t: s.near ? [s.ax - 2, s.ax + 2] : undefined }], segs: [[s.ax, -3, s.ax, 3, 'g', { dash: true }]], dots: [] };
  const hs = (s.handles || []).map(h => h.id);
  if (!hs.includes('a')) d.dots.push([s.ax, Math.sin(s.ax), 'g']);
  if (s.showB && !hs.includes('b')) d.dots.push([s.bx, Math.sin(s.bx), 'o']);
  if (s.err) { d.segs.push([s.bx, Math.sin(s.bx), s.bx, tay(s.ax, s.n, s.bx), 'r', { w: 5 }]); d.dots.push([s.bx, tay(s.ax, s.n, s.bx), 'p']); }
  return d;
};
const taylor = {
  id: 'taylor', part: 7, title: 'Taylor', mins: 9, level: 'Core', engine: 'plot',
  blurb: 'Copy a curve near one point with a line, then a parabola, then more terms. Good close by, poor far away.',
  learn: ['One number gives a flat guess', 'Adding the slope gives a line', 'Each new term uses one more derivative', 'A fit is good near the point and bad far away', 'Models use the first one or two terms'],
  base: { x: [-6, 6], y: [-3, 3], snap: .25, n: 1, ax: 1, bx: 2.5, showB: false, err: false, near: false, handles: [T_A], draw: tDraw },
  stats: s => [['CENTRE a', f4(s.ax)], ['TERMS', s.n], s.err ? ['ERROR AT ORANGE', f4(tErr(s))] : ['HEIGHT sin(a)', f4(Math.sin(s.ax))], ...(!s.err && s.n >= 2 ? [['SLOPE cos(a)', f4(Math.cos(s.ax))]] : [])],
  steps: [
    { t: 'Start with one number', tag: 'IDEA', set: { n: 1, ax: 1 },
      body: `<p>Here is the wave sin(x), in blue. The green point sits on it at x = 1, where the height is 0.841. Suppose you know only this one number.</p><p>Your best guess for the curve nearby is that it stays at that height. That is the purple flat line, an approximation with one term.</p><p>Drag the green point. The flat line follows it.</p>`,
      key: 'With one number, guess that the curve stays at the same height.' },
    { t: 'Add the slope', tag: 'IDEA', set: { n: 2, ax: 1 }, controls: [['n', 'terms', 1, 2, 1]],
      body: `<p>Now use the slope at the green point too. The slope of sin(x) at x = 1 is 0.540. The purple line tilts: height + slope × (distance from the green point).</p><p>It is the tangent line. Close to the green point it lies on the wave. Use the slider to switch between one and two terms.</p>`,
      key: 'Two terms: height and slope make a line.', changed: ['The purple line is now tilted'] },
    { t: 'One more term', tag: 'PREDICT', set: { n: 2, ax: 1 },
      body: `<p>The next term uses how fast the slope changes, the second derivative. It bends the line into a parabola.</p><p>Compared with the line, will the bent curve stay close to sin(x) for a shorter distance, a longer distance, or the same distance?</p>`,
      predict: { options: ['A shorter distance', 'A longer distance', 'The same distance'], answer: 1, reveal: { n: 3 },
        why: 'A line cannot bend, so it leaves the wave quickly. The parabola bends the same way the wave bends at the green point, so it hugs the wave for longer.' } },
    { t: 'More terms', tag: 'IDEA', set: { n: 3, ax: 1, bx: 2.5, showB: true, err: true, handles: [T_A, T_B] }, controls: [['n', 'terms', 1, 6, 1]],
      body: `<p>Each new term uses one more derivative: the slope, the slope of the slope, and so on. Use the slider to add terms.</p><p>The orange point sits on the wave at x = 2.5. The red bar shows how far the purple curve is from the wave there. It can jump up and down as terms are added, but with more terms it ends up small.</p>`,
      key: 'More terms hold the fit over a longer stretch.', changed: ['Orange test point and a red error bar'] },
    { t: 'Make the error small', tag: 'TRY IT', set: { n: 3, ax: 1, bx: 2.5, showB: true, err: true, handles: [] }, controls: [['n', 'terms', 1, 6, 1]],
      goal: s => tErr(s) < .05, sol: { n: 5 }, goalText: 'Use the slider so the error at the orange point is under 0.05.',
      body: `<p>The centre and the test point are fixed. Only the number of terms can change. Watch the error at the top.</p>` },
    { t: 'Far from the centre', tag: 'PREDICT', set: { n: 4, ax: 1, bx: 5, showB: true, near: true, handles: [] },
      body: `<p>The purple curve now has 4 terms and is drawn only near the green point. The orange point is far away, at x = 5.</p><p>How well will the 4-term curve fit the wave at the orange point?</p>`,
      predict: { options: ['Very well: a good fit stays good everywhere', 'Badly: the fit is only good near the green point', 'Exactly: the error is zero'], answer: 1, reveal: { near: false, err: true },
        why: 'Far from the centre the powers of the distance become huge and the polynomial runs away from the wave. At x = 5 the 4-term curve is about 8.5 away from sin(x), far off the chart.' } },
    { t: 'Move the centre', tag: 'TRY IT', set: { n: 2, ax: 0, bx: 2, showB: true, err: true, handles: [T_A] }, goal: s => tErr(s) < .05, sol: { ax: 2 }, goalText: 'Move the green point so the line is within 0.05 of the wave at the orange point.',
      body: `<p>You keep the line with two terms. Where you put its centre matters. Move the green point so the line passes close to the orange point.</p>` },
    { t: 'Why models use this', tag: 'IDEA', set: { n: 3, ax: 1 }, controls: [['n', 'terms', 1, 6, 1]],
      body: `<p>A model's loss is a curve we cannot see whole. Near where we stand, we replace it with a line or a parabola.</p><p>Gradient descent uses the line, which needs one derivative. Some optimisers also use the parabola, which needs the second derivative, to choose better steps. Both fits are good only near the point, so steps must stay small.</p>`,
      key: 'Models use the first one or two terms, and only trust them nearby.' },
    { t: 'Check yourself', tag: 'CHECK', set: { n: 2, ax: 1 },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const h = R(2, 9), m = R(1, 4), d = [.5, 1, 2][R(0, 2)], c = 2 * R(1, 3), x = [.2, .4, .6][R(0, 2)];
        return [{ q: `A curve has height ${h} and slope ${m} at a point. The line approximation at ${d} to the right of it gives what height?`, a: +(h + m * d).toFixed(2) },
          { q: `A curve has height ${h}, slope ${m} and second derivative ${c} at a point. The parabola approximation at 2 to the right gives what height? (height + slope × 2 + second derivative × 2² ÷ 2)`, a: h + 2 * m + c * 2 },
          { q: `Use e^x ≈ 1 + x + x²/2. What does it give for x = ${x}?`, a: +(1 + x + x * x / 2).toFixed(2) }]; } },
  ],
};

/* =====================================================================
   9. INTEGRALS   speed f(x) = x²/2, area so far A(x) = x³/6
   ===================================================================== */
const iF = s => x => s.flat ? 2 : x * x / 2;
const iA = s => x => s.flat ? 2 * x : x * x * x / 6;
const rsum = n => { const h = 3 / n; let t = 0; for (let i = 0; i < n; i++) { const x = i * h; t += x * x / 2 * h; } return t; };
const I_H = [{ id: 'b', c: 'o', ax: 'x', snap: .25, name: 'right edge' }];
const iDraw = s => {
  const F = iF(s), A = iA(s), b = s.bx, d = { fills: [], curves: [{ f: x => F(x), c: 'b' }], polys: [], segs: [], dots: [], texts: [] };
  if (s.fill) d.fills.push({ f: x => F(x), from: 0, to: b, c: 'y' });
  if (s.rects) { const h = 3 / s.n; for (let i = 0; i < s.n; i++) { const x0 = i * h, ht = F(x0); d.polys.push([[[x0, 0], [x0, ht], [x0 + h, ht], [x0 + h, 0]], 'g']); } }
  if (s.run) {
    d.curves.push({ f: x => A(x), c: 'p' });
    d.dots.push([b, A(b), 'p']);
    d.segs.push([b, 0, b, F(b), 'b', { w: 3 }]);
    if (s.slope) d.segs.push([b - .6, A(b) - .6 * F(b), b + .6, A(b) + .6 * F(b), 'o', { w: 3 }]);
    d.texts.push([3.2, 9.5, 'area so far', 'p'], [3.55, 4.6, 'speed', 'b']);
  } else if (s.flat) d.texts.push([3.5, 2.5, 'speed', 'b']);
  return d;
};
const integrals = {
  id: 'integrals', part: 7, title: 'Integrals', mins: 10, level: 'Core', engine: 'plot',
  blurb: 'Area under a curve is found by adding thin rectangles. Area and slope undo each other.',
  learn: ['Area under a speed curve is the distance travelled', 'Thin rectangles add up to the area', 'The sum settles as the rectangles get thinner', 'The slope of the area-so-far curve is the original height'],
  base: { x: [0, 4], y: [-1, 11], snap: .25, bx: 2, by: 0, flat: false, fill: false, rects: false, run: false, slope: false, n: 3, handles: [], draw: iDraw },
  stats: s => {
    const F = iF(s), A = iA(s);
    if (s.rects) return [['RECTANGLES', s.n], ['WIDTH OF EACH', f4(3 / s.n)], ['SUM OF RECTANGLES', f4(rsum(s.n))]];
    if (s.run) return [['x', fmt(s.bx)], ['HEIGHT OF BLUE', f4(F(s.bx))], ['AREA SO FAR', f4(A(s.bx))], ...(s.slope ? [['SLOPE OF PURPLE', f4(F(s.bx))]] : [])];
    return [['TIME', fmt(s.bx)], ['SPEED', '2'], ['DISTANCE = AREA', f4(2 * s.bx)]];
  },
  steps: [
    { t: 'Speed times time', tag: 'IDEA', set: { flat: true, fill: true, bx: 2, handles: I_H },
      body: `<p>A car drives at a steady 2 metres per second. The horizontal axis is time in seconds. The blue line is the speed.</p><p>After 2 seconds the car has gone 2 × 2 = 4 metres. That is the area of the yellow rectangle: speed × time.</p><p>Drag the orange edge. The area under the speed line is always the distance travelled.</p>`,
      key: 'Area under a speed curve = distance travelled.' },
    { t: 'Go 7 metres', tag: 'TRY IT', set: { flat: true, fill: true, bx: 2, handles: I_H }, goal: s => Math.abs(2 * s.bx - 7) < 1e-9, sol: { bx: 3.5 }, goalText: 'Drag the edge until the distance is exactly 7.',
      body: `<p>Read the distance at the top as you drag.</p>` },
    { t: 'Speed that changes', tag: 'IDEA', set: { rects: true, n: 3 }, controls: [['n', 'rectangles', 1, 30, 1]],
      body: `<p>Now the speed grows. It is x²/2 at time x. The area under the curve is no longer a rectangle.</p><p>Cut the time from 0 to 3 into strips. Each strip is a rectangle (green), as tall as the curve at its left edge. Each rectangle is speed × time, an easy area. Add them up.</p><p>With 3 rectangles the sum is 2.5. Use the slider to change the number of rectangles.</p>`,
      key: 'The area under a curve is close to the sum of thin rectangles.', changed: ['Green rectangles under the curve', 'The sum of their areas at the top'] },
    { t: 'More, thinner rectangles', tag: 'PREDICT', set: { rects: true, n: 3 },
      body: `<p>With 3 rectangles the sum is 2.5, and there are gaps between the rectangles and the curve. Next you cut the same stretch into 30 thinner strips.</p><p>What happens to the sum?</p>`,
      predict: { options: ['It grows without end', 'It settles on one number', 'It shrinks toward 0'], answer: 1, reveal: { n: 30 },
        why: 'Thin rectangles fit the curve more tightly. Each is smaller, but there are more of them. With 30 rectangles the sum is 4.2775. It keeps creeping toward one number, the true area, 4.5.' } },
    { t: 'The area so far', tag: 'IDEA', set: { run: true, fill: true, bx: 2, handles: I_H },
      body: `<p>Now let the right edge move. The yellow area, from 0 to the orange edge, is the area so far. The purple curve plots it: at each x, its height is the area up to x.</p><p>At x = 3 the area so far is 4.5, the number the rectangles were creeping toward.</p><p>The area under a curve from 0 to x is called the <b>integral</b>. It is written ∫ f(x) dx. Read it "the integral of f of x".</p>`,
      key: 'The purple curve stores the area so far.', changed: ['Purple curve: the area so far', 'Blue line at the edge: the height of the speed curve'] },
    { t: 'How steep is the purple curve?', tag: 'PREDICT', set: { run: true, fill: true, bx: 2, handles: I_H },
      body: `<p>Look at the purple curve above the orange edge. How steep is it there?</p><p>Compare with the numbers at the top: the blue height, and the area so far.</p>`,
      predict: { options: ['The same as the area so far', 'The same as the height of the blue curve at the edge', 'Always 1'], answer: 1, reveal: { slope: true },
        why: 'Move the edge a tiny step to the right. The area grows by a thin strip as tall as the blue curve there. So the area gained per step is the blue height. At x = 2 the blue height is 2, and the purple curve climbs 2 per step.' } },
    { t: 'Area and slope undo each other', tag: 'IDEA', set: { run: true, fill: true, slope: true, bx: 2, handles: I_H },
      body: `<p>In plain words: take the area so far, and ask how fast it grows as the edge moves right. The answer is the height of the original curve at the edge.</p><p>So finding area and finding slope undo each other. This is the <b>fundamental theorem of calculus</b>.</p>`,
      key: 'The slope of the area-so-far curve is the height of the original curve.', changed: ['Orange tangent on the purple curve'] },
    { t: 'Find slope 4.5', tag: 'TRY IT', set: { run: true, fill: true, slope: true, bx: .5, handles: I_H }, goal: s => Math.abs(s.bx * s.bx / 2 - 4.5) < 1e-9, sol: { bx: 3 }, goalText: 'Move the edge until the slope of the purple curve is 4.5.',
      body: `<p>The purple curve climbs fastest where the blue curve is tallest. Find where its slope reaches 4.5.</p>` },
    { t: 'Where sums show up', tag: 'IDEA', set: { run: true, fill: true, bx: 3, handles: I_H },
      body: `<p>Where this shows up in a model: a loss is an average over many examples, which is a sum of many small pieces, the same idea as thin rectangles.</p><p>For values that change smoothly, a probability curve has a total area of 1. The chance that a value lands between two points is the area under the curve between them.</p>`,
      key: 'Sums of thin pieces, and areas that stand for probability, are integrals.' },
    { t: 'Check yourself', tag: 'CHECK', set: { flat: true, fill: true, bx: 2, handles: I_H },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const v = R(2, 9), t = R(2, 6), w = 2 * R(1, 5), u = R(2, 6), b = 2 * R(1, 3);
        return [{ q: `A car drives at ${v} metres per second for ${t} seconds. How many metres does it travel?`, a: v * t },
          { q: `Speed grows steadily from 0 to ${w} metres per second over ${u} seconds. The area under it is a triangle (base × height ÷ 2). How many metres?`, a: w * u / 2 },
          { q: `The speed curve is f(x) = x²/2. The area-so-far curve has a slope equal to the height of f. What is that slope at x = ${b}?`, a: b * b / 2 }]; } },
  ],
};

export default [limits, numberE, derivative, chain, maxmin, gradient, jacobian, taylor, integrals];
