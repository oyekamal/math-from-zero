// Parts 4 and 5: Geometry and trig, Counting.
import { fmt, clamp } from '../engines.js';

const R = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const RAD = Math.PI / 180, TAU = 2 * Math.PI;
const r6 = v => Math.round(v * 1e6) / 1e6 + 0;
const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
const nPk = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r *= n - i; return r; };
const comb = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
const INK = '#1d1b18';

/* =====================================================================
   Part 4, lesson 1: Angles and Pythagoras
   Green = leg a (across), orange = leg b (up), blue = the long side / the straight line.
   ===================================================================== */
const HP = [{ id: 'p', c: 'p', snap: 1, name: 'corner of the triangle' }];
const HAB = [{ id: 'p', c: 'p', snap: 1, name: 'point A' }, { id: 'q', c: 'p', snap: 1, name: 'point B' }];
const turnDeg = s => Math.atan2(s.py, s.px) / RAD;

const pythDraw = s => {
  const o = { polys: [], segs: [], curves: [], dots: [], texts: [] };
  if (s.dist) {
    const { px, py, qx, qy } = s, dx = qx - px, dy = qy - py, L = Math.hypot(dx, dy) || 1;
    if (s.legs) {
      o.polys.push([[[px, py], [qx, py], [qx, qy]], 'y']);
      o.segs.push([px, py, qx, py, 'g', { w: 5 }], [qx, py, qx, qy, 'o', { w: 5 }]);
      if (dx && dy) {
        const sx = Math.sign(px - qx) * .3, sy = Math.sign(qy - py) * .3;
        o.segs.push([qx + sx, py, qx + sx, py + sy, 'ink'], [qx + sx, py + sy, qx, py + sy, 'ink']);
      }
      o.texts.push([(px + qx) / 2, py - (Math.sign(dy) || 1) * .62, `across ${Math.abs(dx)}`, 'g'],
        [qx + (Math.sign(dx) || 1) * 1.1, (py + qy) / 2, `height ${Math.abs(dy)}`, 'o']);
    }
    o.segs.push([px, py, qx, qy, 'b', { w: 5 }]);
    o.dots.push([px, py, 'p'], [qx, qy, 'p']);
    o.texts.push([px - dx / L * .65, py - dy / L * .65 - .1, 'A', 'ink'], [qx + dx / L * .65, qy + dy / L * .65 - .1, 'B', 'ink']);
    return o;
  }
  const a = s.px, b = s.py, th = Math.atan2(b, a), m = s.sq ? .45 : .3;
  if (s.sq) {
    o.polys.push([[[0, 0], [a, 0], [a, -a], [0, -a]], 'g'], [[[a, 0], [a + b, 0], [a + b, b], [a, b]], 'o']);
    o.texts.push([a / 2, -a / 2 - .15, String(a * a), 'ink'], [a + b / 2, b / 2 - .15, String(b * b), 'ink']);
    if (s.sq === 'all') {
      o.polys.push([[[0, 0], [a, b], [a - b, a + b], [-b, a]], 'b']);
      o.texts.push([(a - b) / 2, (a + b) / 2 - .15, String(a * a + b * b), 'ink']);
    }
  }
  o.polys.push([[[0, 0], [a, 0], [a, b]], 'y']);
  o.segs.push([0, 0, a, 0, 'g', { w: 5 }], [a, 0, a, b, 'o', { w: 5 }], [0, 0, a, b, 'b', { w: 5 }],
    [a - m, 0, a - m, m, 'ink'], [a - m, m, a, m, 'ink']);
  if (s.arc) {
    o.curves.push({ p: t => [1.2 * Math.cos(t), 1.2 * Math.sin(t)], t: [0, th], c: 'r', w: 5 },
      { p: t => [2 * Math.cos(t), 2 * Math.sin(t)], t: [0, Math.PI / 2], c: 'mut', dash: true, w: 2.5 });
    o.texts.push([1.6 * Math.cos(th / 2), 1.6 * Math.sin(th / 2) - .1, `${fmt(turnDeg(s))}°`, 'r'], [a + .75, .3, '90°', 'ink']);
  }
  return o;
};

const quads = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]];
const pythagoras = {
  id: 'pythagoras', part: 4, title: 'Angles and Pythagoras', mins: 10, level: 'Core', engine: 'plot',
  blurb: 'An angle is an amount of turn. In a right triangle the squares on the sides obey one rule, and the same rule measures distance.',
  learn: ['An angle is an amount of turn', 'Squares on the three sides of a right triangle', 'a² + b² = c²', 'Distance between two points', 'How a model measures how far apart two things are'],
  base: { square: true, x: [-2, 8], yc: 2.2, px: 3, py: 2, qx: 1, qy: 1, handles: HP, draw: pythDraw },
  fix: s => {
    if (s.dist) { s.px = clamp(s.px, -5, 5); s.qx = clamp(s.qx, -5, 5); s.py = clamp(s.py, -3, 3); s.qy = clamp(s.qy, -3, 3); }
    else { s.px = clamp(s.px, 1, 4); s.py = clamp(s.py, 1, 4); }
  },
  stats: s => {
    if (s.dist) {
      const dx = Math.abs(s.qx - s.px), dy = Math.abs(s.qy - s.py), h = s.hideD;
      return [['POINT A', `(${fmt(s.px)}, ${fmt(s.py)})`], ['POINT B', `(${fmt(s.qx)}, ${fmt(s.qy)})`],
        ['ACROSS AND HEIGHT', `${dx} and ${dy}`], ['STRAIGHT DISTANCE', h ? '?' : fmt(Math.hypot(dx, dy))]];
    }
    const a = s.px, b = s.py;
    if (s.sq === 'legs') return [['a² (GREEN SQUARE)', a * a], ['b² (ORANGE SQUARE)', b * b]];
    if (s.sq) return [['a² (GREEN)', a * a], ['b² (ORANGE)', b * b], ['a² + b²', a * a + b * b], ['c, THE LONG SIDE', fmt(Math.hypot(a, b))]];
    return [['SIDE a', a], ['SIDE b', b], ['ANGLE AT LEFT CORNER', fmt(turnDeg(s)) + '°']];
  },
  steps: [
    { t: 'An angle is an amount of turn', tag: 'IDEA', set: { px: 3, py: 2, arc: true },
      body: `<p>An <b>angle</b> is an amount of turn. Stand on the left corner and face along the green side. Now turn until you face along the blue side. How far you turned is the angle.</p><p>A full turn is 360 degrees, written 360°. A quarter turn is 90°. The dashed arc is one quarter turn, and the square mark on the right shows a 90° corner.</p><p>Drag the purple corner. The red arc and the number are your turn.</p>`,
      key: 'An angle is an amount of turn. A full turn is 360°, a quarter turn is 90°.', changed: ['Red arc: the turn at the left corner', 'Dashed arc: a quarter turn, 90°'] },
    { t: 'Turn exactly 45°', tag: 'TRY IT', set: { px: 3, py: 1, arc: true }, goal: s => Math.abs(turnDeg(s) - 45) < 1e-6, sol: { px: 2, py: 2 }, goalText: 'Drag the corner until the angle reads 45°.',
      body: `<p>45° is half of a quarter turn. Watch the number as you drag.</p><p>Hint: look at the two short sides. How long are they when the turn is exactly half of a quarter?</p>` },
    { t: 'Squares on the short sides', tag: 'IDEA', set: { px: 3, py: 4, sq: 'legs', x: [-11.5, 11.5], yc: 2 },
      body: `<p>Name the sides. The two sides that meet at the right angle are the <b>legs</b>, called a and b. The long side across from the right angle is the <b>hypotenuse</b>, called c.</p><p>Build a square on each leg. The green square on a has sides of 3, so its area is 3 × 3 = 9. The orange square on b has area 4 × 4 = 16.</p><p>We write the area of the square on a as a², and read it "a squared".</p>`,
      key: 'The square on a side has area side × side. For side a that is a².', changed: ['A green square on leg a', 'An orange square on leg b'] },
    { t: 'The square on the long side', tag: 'PREDICT', set: { px: 3, py: 4, sq: 'legs', x: [-11.5, 11.5], yc: 2, handles: [] },
      body: `<p>Now picture a square on the long side c. It is not drawn yet.</p><p>The two small areas are 9 and 16. What is the area of the square on c?</p>`,
      predict: { options: ['49, because c = 3 + 4 = 7', '25, the two small areas added', 'About 12, between the two'], answer: 1, reveal: { sq: 'all' },
        why: 'The blue square has area 9 + 16 = 25. So the long side is 5, not 7. Walking along both legs (7) is a longer way than the straight line (5).' } },
    { t: 'a² + b² = c²', tag: 'IDEA', set: { px: 3, py: 4, sq: 'all', x: [-11.5, 11.5], yc: 2 },
      body: `<p>The blue area equals the green area plus the orange area: 9 + 16 = 25. This holds for every right triangle. It is the <b>Pythagorean rule</b>: a² + b² = c².</p><p>The blue area is c², so the long side is c = √25 = 5.</p><p>Drag the corner. The sum a² + b² always matches the blue square.</p>`,
      key: 'In a right triangle, a² + b² = c². Add the two small squares to get the big square.', changed: ['A blue square on the long side', 'Readouts: a² + b², and the length c'] },
    { t: 'Blue area 20', tag: 'TRY IT', set: { px: 3, py: 3, sq: 'all', x: [-11.5, 11.5], yc: 2 }, goal: s => s.px * s.px + s.py * s.py === 20, sol: { px: 2, py: 4 }, goalText: 'Drag the corner until the blue square has area 20.',
      body: `<p>Find two legs whose squares add up to 20. No whole number times itself gives 20, so the long side will not be a whole number. The rule still works.</p>` },
    { t: 'How far apart are A and B?', tag: 'PREDICT', set: { dist: true, hideD: true, px: -3, py: -2, qx: 1, qy: 1, x: [-7, 7], yc: 0, handles: [] },
      body: `<p>Point A is at (−3, −2) and point B is at (1, 1). To walk from A to B you go 4 across and 3 up.</p><p>How far apart are A and B in a straight line?</p>`,
      predict: { options: ['7, because 4 + 3 = 7', '5', '12, because 4 × 3 = 12'], answer: 1, reveal: { hideD: false, legs: true },
        why: 'The across gap and the height gap are the two legs of a right triangle. The straight line is its long side: √(4² + 3²) = √25 = 5.' } },
    { t: 'Distance is the same rule', tag: 'IDEA', set: { dist: true, legs: true, px: -3, py: -2, qx: 1, qy: 1, x: [-7, 7], yc: 0, handles: HAB },
      body: `<p>Any two points make a right triangle: go across, then up. The straight line between the points is the long side.</p><p>So the distance is √(across² + height²). Here it is √(4² + 3²) = √25 = 5.</p><p>Drag A and B. The readout always follows the rule.</p>`,
      key: 'Distance between two points = √(across² + height²). It is the Pythagorean rule.', changed: ['Green: the gap across', 'Orange: the gap up', 'Blue: the straight distance'] },
    { t: 'Distance inside a model', tag: 'IDEA', set: { dist: true, legs: true, px: -3, py: -2, qx: 1, qy: 1, x: [-7, 7], yc: 0, handles: HAB },
      body: `<p>A model stores a word or a picture as a list of numbers. Two numbers make a point on a page. Hundreds of numbers make a point in a space you cannot draw.</p><p>The distance rule does not change. Square the gap in every number, add them up, take the root. This is one common way a model measures how far apart two things are: near means similar.</p>`,
      key: 'With 2 numbers or 768 numbers: square every gap, add, take the square root.' },
    { t: 'Check yourself', tag: 'CHECK', set: { px: 3, py: 4, sq: 'all', x: [-11.5, 11.5], yc: 2 },
      body: `<p>Three fresh questions. Use the drawing if you want. Two right and the lesson is done.</p>`,
      quiz: () => { const k = R(1, 4), [a, b, c] = quads[R(0, 4)], [d, e, f] = quads[R(0, 4)], x = R(0, 4), y = R(0, 4);
        return [{ q: `${k} quarter turns make how many degrees?`, a: 90 * k },
          { q: `A right triangle has legs ${a} and ${b}. How long is the long side?`, a: c },
          { q: `How far apart are the points (${x}, ${y}) and (${x + d}, ${y + e})?`, a: f }]; } },
  ],
};

/* =====================================================================
   Part 4, lesson 2: Sine and Cosine
   Green = cosine (right), orange = sine (up), blue = the radius (length 1).
   A free handle rides the unit circle: fix() snaps it back to the nearest 5 degrees.
   ===================================================================== */
const atDeg = d => ({ deg: d, d0: d, px: r6(Math.cos(d * RAD)), py: r6(Math.sin(d * RAD)) });
const HC = [{ id: 'p', c: 'p', snap: .05, name: 'point on the circle' }];
const scDraw = s => {
  const rad = s.deg * RAD, c = s.px, v = s.py;
  const o = { curves: [{ p: t => [Math.cos(t), Math.sin(t)], t: [0, TAU], c: 'ink', w: 2.5 }], segs: [], dots: [], texts: [] };
  if (s.marks) o.dots.push([1, 0, 'ink', '0°'], [0, 1, 'ink', '90°'], [-1, 0, 'ink', '180°'], [0, -1, 'ink', '270°']);
  o.segs.push([0, 0, c, v, 'b', { w: 4 }]);
  if (s.deg > 0) o.curves.push({ p: t => [.3 * Math.cos(t), .3 * Math.sin(t)], t: [0, rad], c: 'r', w: 4 });
  if (s.legs) {
    o.segs.push([0, 0, c, 0, 'g', { w: 6 }], [c, 0, c, v, 'o', { w: 6 }]);
    o.texts.push([c / 2, v >= 0 ? -.17 : .17, 'cos', 'g'], [c + (c >= 0 ? .22 : -.22), v / 2, 'sin', 'o']);
  }
  return o;
};
const sineCosine = {
  id: 'sine-cosine', part: 4, title: 'Sine and Cosine', mins: 10, level: 'Core', engine: 'plot',
  blurb: 'Put a point on a circle of radius 1. How far right it is and how far up it is are called cosine and sine.',
  learn: ['An angle picks one point on a circle', 'Cosine is how far right, sine is how far up', 'Their values at 0°, 90°, 180°', 'sin² + cos² = 1', 'Turning pairs of numbers inside a model'],
  base: { square: true, x: [-2.4, 2.4], ...atDeg(40), handles: HC, draw: scDraw },
  fix: s => {
    let d;
    if (s.deg !== s.d0) d = s.deg;
    else d = ((Math.round(Math.atan2(s.py, s.px) / RAD / 5) * 5) + 360) % 360;
    s.deg = d; s.d0 = d; s.px = r6(Math.cos(d * RAD)); s.py = r6(Math.sin(d * RAD));
  },
  stats: s => {
    if (!s.legs && !s.hide) return [['ANGLE', s.deg + '°'], ['FRACTION OF A FULL TURN', fmt(s.deg / 360)]];
    const q = [['ANGLE', s.deg + '°'], ['COSINE (RIGHT)', s.hide ? '?' : fmt(s.px)], ['SINE (UP)', s.hide ? '?' : fmt(s.py)]];
    if (s.sum && !s.hide) q.push(['sin² + cos²', fmt(s.px * s.px + s.py * s.py)]);
    return q;
  },
  steps: [
    { t: 'A point on a circle', tag: 'IDEA', set: { ...atDeg(40), marks: true },
      body: `<p>Draw a circle with radius 1. A point sits on it. Its angle is how far you turned, counter-clockwise, from the right-hand side of the circle.</p><p>Right is 0°, the top is 90°, the left is 180° and the bottom is 270°. Drag the purple point around the circle. The red arc and the number at the top show the angle.</p>`,
      key: 'Each angle picks exactly one point on the circle.', changed: ['The four compass points: 0°, 90°, 180°, 270°'] },
    { t: 'Turn to 60°', tag: 'TRY IT', set: { ...atDeg(10), marks: true }, goal: s => s.deg === 60, sol: { deg: 60 }, goalText: 'Drag the point to 60°.',
      body: `<p>The angle moves in steps of 5°. Keep going until the number reads 60°.</p>` },
    { t: 'Right and up', tag: 'IDEA', set: { ...atDeg(40), legs: true },
      body: `<p>Drop a straight line from the point down to the horizontal axis. You get a right triangle. Its long side is the radius, so it has length 1.</p><p>How far right the point is has a name: the <b>cosine</b> of the angle, written cos. How far up it is: the <b>sine</b>, written sin. Read them as "cosine" and "sine".</p><p>At 40° the point is 0.77 to the right and 0.64 up.</p>`,
      key: 'cos = how far right the point is. sin = how far up. The circle has radius 1.', changed: ['Green: how far right (cosine)', 'Orange: how far up (sine)', 'Blue: the radius, length 1'] },
    { t: 'Where is 90°?', tag: 'PREDICT', set: { ...atDeg(90), hide: true, marks: true, handles: [] },
      body: `<p>The point is at the top of the circle, at 90°.</p><p>What are its cosine (how far right) and its sine (how far up)?</p>`,
      predict: { options: ['cosine 1, sine 0', 'cosine 0, sine 1', 'cosine 0, sine 0'], answer: 1, reveal: { legs: true, hide: false },
        why: 'At the top the point is 0 steps to the right of the centre, so the cosine is 0. It is 1 step up, so the sine is 1. The orange leg is the whole radius and the green leg has shrunk to nothing.' } },
    { t: 'Where is 180°?', tag: 'PREDICT', set: { ...atDeg(180), hide: true, marks: true, handles: [] },
      body: `<p>Half a turn puts the point on the left side of the circle.</p><p>What are its cosine and its sine?</p>`,
      predict: { options: ['cosine 1, sine 0', 'cosine −1, sine 0', 'cosine 0, sine −1'], answer: 1, reveal: { legs: true, hide: false },
        why: 'The point is 1 step to the left of the centre, so how far right it is equals −1. It is neither up nor down, so the sine is 0. The cosine is negative on the whole left half of the circle.' } },
    { t: 'Round and round', tag: 'IDEA', set: { ...atDeg(0), legs: true, marks: true, handles: [] }, controls: [['deg', 'angle (degrees)', 0, 360, 5]],
      body: `<p>Move the slider and watch both numbers. At 0° the cosine is 1 and the sine is 0. At 90° the cosine is 0 and the sine is 1. At 180° the sine is 0 again, and at 270° it is −1.</p><p>Sine and cosine never go above 1 or below −1. The point cannot leave a circle of radius 1.</p>`,
      key: 'cos and sin are always between −1 and 1. They are the two coordinates of a point on the circle.' },
    { t: 'Find a sine of 0.5', tag: 'TRY IT', set: { ...atDeg(80), legs: true, marks: true }, goal: s => Math.abs(s.py - .5) < .001, sol: { deg: 30 }, goalText: 'Drag the point until the sine reads 0.5.',
      body: `<p>Make the orange leg exactly half as long as the radius. Read the sine at the top.</p>` },
    { t: 'sin² + cos² = 1', tag: 'IDEA', set: { ...atDeg(40), legs: true, sum: true },
      body: `<p>The two legs are cos and sin. The long side is the radius, which is 1. The rule from the last lesson says a² + b² = c². Here that reads cos² + sin² = 1² = 1.</p><p>So sin² + cos² = 1 at every angle. Drag the point: the last readout stays at 1.</p>`,
      key: 'sin² + cos² = 1 at every angle. It is the Pythagorean rule on the circle.', changed: ['A new readout: sin² + cos²'] },
    { t: 'Turning inside a model', tag: 'IDEA', set: { ...atDeg(40), legs: true },
      body: `<p>Many models mark where a word sits in a sentence by turning pairs of numbers. To turn a pair by an angle, the model uses the cosine and the sine of that angle, the two numbers you read here.</p><p>Cosine also tells how far two arrows point the same way: 1 for the same direction, 0 at a right angle, −1 for opposite directions. Models use that to compare meanings.</p>`,
      key: 'To turn a pair of numbers by an angle you need cos and sin of that angle.' },
    { t: 'Check yourself', tag: 'CHECK', set: { ...atDeg(40), legs: true, sum: true, marks: true },
      body: `<p>Three fresh questions. Drag the point to help. Two right and the lesson is done.</p>`,
      quiz: () => { const c = [.6, .8, .5, .3, .4][R(0, 4)], d1 = [0, 90, 180, 270][R(0, 3)], d2 = [0, 90, 180, 270][R(0, 3)];
        return [{ q: `A point on a circle of radius 1 has cosine ${c}. What is sin²?`, a: +(1 - c * c).toFixed(2) },
          { q: `The point is at ${d1}°. What is its cosine?`, a: r6(Math.cos(d1 * RAD)) },
          { q: `The point is at ${d2}°. What is its sine?`, a: r6(Math.sin(d2 * RAD)) }]; } },
  ],
};

/* =====================================================================
   Part 4, lesson 3: Radians and Waves
   Orange = the distance walked (the arc), blue = the wave, purple = the moving point.
   ===================================================================== */
const rwDraw = s => {
  const o = { curves: [], segs: [], dots: [], texts: [] };
  const rad = s.rad;
  if (s.mode === 'circle') {
    o.curves.push({ p: t => [Math.cos(t), Math.sin(t)], t: [0, TAU], c: 'ink', w: 2 }, { p: t => [Math.cos(t), Math.sin(t)], t: [0, rad], c: 'o', w: 7 });
    o.segs.push([0, 0, Math.cos(rad), Math.sin(rad), 'mut', { dash: true }]);
    if (s.marks) o.dots.push([1, 0, 'ink', '0'], [0, 1, 'ink', 'π/2'], [-1, 0, 'ink', 'π'], [0, -1, 'ink', '3π/2']);
    else o.dots.push([1, 0, 'ink', 'start']);
    o.dots.push([Math.cos(rad), Math.sin(rad), 'p']);
  } else if (s.mode === 'unroll') {
    const cx = -1.8;
    o.curves.push({ p: t => [cx + Math.cos(t), Math.sin(t)], t: [0, TAU], c: 'ink', w: 2 }, { p: t => [cx + Math.cos(t), Math.sin(t)], t: [0, rad], c: 'o', w: 5 },
      { f: x => Math.sin(x), t: [0, rad], c: 'b', w: 4 });
    o.segs.push([cx, 0, cx + Math.cos(rad), Math.sin(rad), 'mut', { dash: true }], [cx + Math.cos(rad), Math.sin(rad), rad, Math.sin(rad), 'mut', { dash: true }],
      [rad, 0, rad, Math.sin(rad), 'b', { dash: true }]);
    o.dots.push([cx + Math.cos(rad), Math.sin(rad), 'p'], [rad, Math.sin(rad), 'b']);
    for (let k = 1; k <= 4; k++) if (k * Math.PI <= s.x[1] - .3) o.texts.push([k * Math.PI, -.4, k === 1 ? 'π' : `${k}π`.replace(/^2π$/, '2π'), 'ink']);
  } else if (s.mode === 'wave') {
    const { A, f } = s;
    o.curves.push({ f: x => A * Math.sin(f * x), t: [0, TAU], c: 'b', w: 4 });
    o.segs.push([0, A, TAU, A, 'mut', { dash: true }], [0, -A, TAU, -A, 'mut', { dash: true }]);
    for (let k = 0; k < f; k++) o.dots.push([(Math.PI / 2 + TAU * k) / f, A, 'o']);
    o.texts.push([Math.PI, -.28, 'π', 'ink'], [TAU - .25, -.28, '2π', 'ink']);
  } else {
    o.curves.push({ f: x => Math.sin(x), t: [0, TAU], c: 'b', w: 3.5 }, { f: x => Math.sin(2 * x), t: [0, TAU], c: 'p', w: 3.5 }, { f: x => Math.sin(4 * x), t: [0, TAU], c: 'o', w: 3.5 });
    o.segs.push([s.wx, -1.15, s.wx, 1.15, 'mut', { dash: true }]);
    o.dots.push([s.wx, Math.sin(2 * s.wx), 'p'], [s.wx, Math.sin(4 * s.wx), 'o']);
    o.texts.push([.7, 1.25, 'f = 1', 'b'], [1.7, 1.25, 'f = 2', 'p'], [2.7, 1.25, 'f = 4', 'o']);
  }
  return o;
};
const HW = [{ id: 'w', c: 'b', on: x => Math.sin(x), snap: .25, name: 'position along the wave' }];
const wvBase = { square: false, y: [-2.3, 2.3] };
const radiansWaves = {
  id: 'radians-waves', part: 4, title: 'Radians and Waves', mins: 10, level: 'Core', engine: 'plot',
  blurb: 'Measure a turn by the distance walked on a circle. Unroll the circle and a wave appears.',
  learn: ['A radian is a distance along the circle', 'A full turn is 2π', 'A wave is the height of a point going round', 'Amplitude and frequency', 'Waves that mark word positions'],
  base: { square: true, x: [-2.4, 2.4], mode: 'circle', rad: 1, A: 1, f: 1, wx: 1, handles: [], draw: rwDraw },
  stats: s => {
    if (s.mode === 'circle') return [['ANGLE IN RADIANS', fmt(s.rad)], ['IN DEGREES', fmt(s.rad / RAD) + '°'], ['FULL TURNS', fmt(s.rad / TAU)]];
    if (s.mode === 'unroll') return [['ANGLE x (RADIANS)', fmt(s.rad)], ['HEIGHT sin(x)', fmt(Math.sin(s.rad))], ['FULL TURNS', fmt(s.rad / TAU)]];
    if (s.mode === 'wave') return [['AMPLITUDE A', fmt(s.A)], ['FREQUENCY f', fmt(s.f)], ['LENGTH OF ONE WAVE', fmt(TAU / s.f)]];
    return [['POSITION x', fmt(s.wx)], ['HEIGHT, f = 1', fmt(Math.sin(s.wx))], ['HEIGHT, f = 2', fmt(Math.sin(2 * s.wx))], ['HEIGHT, f = 4', fmt(Math.sin(4 * s.wx))]];
  },
  steps: [
    { t: 'Measure a turn by walking', tag: 'IDEA', set: { mode: 'circle', rad: 1 }, controls: [['rad', 'distance walked', 0, 6.28, .01]],
      body: `<p>You have measured a turn in degrees. Here is a second way: walk along a circle of radius 1 and measure the distance you walked.</p><p>That distance is the angle in <b>radians</b>. Walk 1 unit and you have turned 1 radian, about 57.3°.</p><p>Move the slider. The orange arc is your walk.</p>`,
      key: 'On a circle of radius 1, the angle in radians is the length of the arc.', changed: ['An orange arc from the start to the point'] },
    { t: 'Once around', tag: 'PREDICT', set: { mode: 'circle', rad: 0 },
      body: `<p>You walk all the way around the circle of radius 1 and arrive back at the start.</p><p>How far did you walk? (The distance around a circle is 2 × π × its radius, and π is about 3.14.)</p>`,
      predict: { options: ['1', '2π, about 6.28', '360'], answer: 1, reveal: { rad: TAU },
        why: 'The distance around a circle is 2 × π × radius. With radius 1 that is 2π, about 6.28. The number 360 belongs to degrees, not to distance.' } },
    { t: '2π is one full turn', tag: 'IDEA', set: { mode: 'circle', rad: Math.PI / 2, marks: true }, controls: [['rad', 'distance walked', 0, 6.28, .01]],
      body: `<p>The number <b>π</b> is about 3.14. It is the distance around a circle divided by the distance across it.</p><p>One full turn is 2π, about 6.28 radians. Half a turn is π, about 3.14. A quarter turn is π/2, about 1.57. Read π/2 as "pi over two".</p>`,
      key: '360° = 2π radians. So 180° = π and 90° = π/2.', changed: ['Marks at each quarter turn, with their names'] },
    { t: 'Half a turn', tag: 'TRY IT', set: { mode: 'circle', rad: 1, marks: true }, controls: [['rad', 'distance walked', 0, 6.28, .01]],
      goal: s => Math.abs(s.rad - Math.PI) < .02, sol: { rad: 3.14 }, goalText: 'Set the slider to half a turn, 180°.',
      body: `<p>Half of 2π is π. Move the slider until the point reaches the far left of the circle.</p>` },
    { t: 'Unroll the circle', tag: 'IDEA', set: { mode: 'unroll', rad: 1, x: [-3.2, 7.4] }, controls: [['rad', 'angle x (radians)', 0, 6.28, .01]],
      body: `<p>Now follow only the height of the point as it goes round. The dashed line carries that height across to a graph on the right. The graph's horizontal axis is the angle in radians.</p><p>The blue curve is the height of the point. It is called <b>sin(x)</b>, the sine of x. It rises to 1, falls to −1 and comes back, all in one turn of 2π.</p>`,
      key: 'A sine wave is the height of a point going round a circle. One full turn is one full wave.', changed: ['The circle moved left', 'A graph on the right: angle across, height up'] },
    { t: 'After one full turn', tag: 'PREDICT', set: { mode: 'unroll', rad: TAU, x: [-3.2, 13.4] },
      body: `<p>The point keeps walking round the circle, past 2π.</p><p>What does the blue wave do next?</p>`,
      predict: { options: ['It stops at 0', 'It repeats the same shape', 'It keeps rising'], answer: 1, reveal: { rad: 2 * TAU },
        why: 'After 2π the point is back at the start, and it goes round again. Its height repeats the same way. The wave repeats every 2π, for ever.' } },
    { t: 'Amplitude and frequency', tag: 'IDEA', set: { ...wvBase, mode: 'wave', A: 1, f: 1, x: [0, TAU] }, controls: [['A', 'amplitude A', .5, 2, .5], ['f', 'frequency f', 1, 4, 1]],
      body: `<p>A wave has two settings. The <b>amplitude</b> A is how tall it is. The <b>frequency</b> f is how many waves fit into one full turn, 2π.</p><p>The curve is <b>A sin(f x)</b>, read "A times sine of f x". Move both sliders. The orange dots mark the peaks.</p>`,
      key: 'A sin(f x): A sets the height, f sets how many waves fit in one turn.', changed: ['Dashed lines at the height A', 'Orange dots on each peak'] },
    { t: 'Height 2, three peaks', tag: 'TRY IT', set: { ...wvBase, mode: 'wave', A: 1, f: 1, x: [0, TAU] }, controls: [['A', 'amplitude A', .5, 2, .5], ['f', 'frequency f', 1, 4, 1]],
      goal: s => s.A === 2 && s.f === 3, sol: { A: 2, f: 3 }, goalText: 'Make a wave of height 2 with 3 peaks.',
      body: `<p>Set the amplitude first, then count the orange dots.</p>` },
    { t: 'Waves that mark positions', tag: 'IDEA', set: { ...wvBase, y: [-1.4, 1.4], mode: 'many', wx: 1, x: [0, TAU], handles: HW },
      body: `<p>A model reads all the words of a sentence at once, with no sense of order. So it adds a pattern of wave heights to each word to mark its place.</p><p>Here are three waves with frequencies 1, 2 and 4. Drag the blue point along the first wave. The three heights at one position are a fingerprint of that position. Real models use many more frequencies, so each position gets its own fingerprint.</p>`,
      key: 'Waves of many frequencies together tell positions apart.', changed: ['Three waves: f = 1 (blue), f = 2 (purple), f = 4 (orange)', 'A dashed line to read all three heights at one position'] },
    { t: 'Check yourself', tag: 'CHECK', set: { mode: 'unroll', rad: 2, x: [-3.2, 7.4] }, controls: [['rad', 'angle x (radians)', 0, 6.28, .01]],
      body: `<p>Three fresh questions. Use π = 3.14 where it is needed. Two right and the lesson is done.</p>`,
      quiz: () => { const L = [.5, 1.5, 2, 2.5, 3][R(0, 4)], d = [90, 180, 270, 360][R(0, 3)], f = [1, 2, 4][R(0, 2)];
        return [{ q: `A point walks ${L} units along a circle of radius 1. What is its angle in radians?`, a: L },
          { q: `How many radians is ${d}°? Use π = 3.14.`, a: +(d / 180 * 3.14).toFixed(2) },
          { q: `How long is one full wave of sin(${f} x)? Use π = 3.14.`, a: +(6.28 / f).toFixed(2) }]; } },
  ],
};

/* =====================================================================
   Part 4, lesson 4: Complex Numbers
   Green = z (the number you start with), orange = w (the second number), blue = the result.
   ===================================================================== */
const wr = (x, y) => `${fmt(x)} ${y < 0 ? '−' : '+'} ${fmt(Math.abs(y))}i`;
const ndeg = d => { d = ((d % 360) + 360) % 360; return d > 359.995 ? 0 : d; };
const angOf = (x, y) => ndeg(Math.atan2(y, x) / RAD);
const mulC = (a, b, c, d) => [a * c - b * d, a * d + b * c];
const cxDraw = s => {
  const o = { segs: [], dots: [], texts: [[8.1, -.5, 'real', 'mut'], [1.7, 4.55, 'imaginary', 'mut']], curves: [] };
  const { zx, zy, wx, wy } = s;
  if (s.mode === 'one') {
    o.segs.push([0, 0, zx, 0, 'mut', { dash: true }], [zx, 0, zx, zy, 'mut', { dash: true }], [0, 0, zx, zy, 'g', { arrow: true }]);
  } else if (s.mode === 'add') {
    o.segs.push([0, 0, wx, wy, 'o', { dash: true, w: 3 }], [0, 0, zx, zy, 'g', { arrow: true }], [zx, zy, zx + wx, zy + wy, 'o', { arrow: true }], [0, 0, zx + wx, zy + wy, 'b', { arrow: true, w: 5 }]);
    o.dots.push([zx + wx, zy + wy, 'b']);
  } else if (s.mode === 'rot') {
    const a = Math.atan2(zy, zx), r = Math.hypot(zx, zy);
    if (s.gh) {
      o.curves.push({ p: t => [r * Math.cos(t), r * Math.sin(t)], t: [a - Math.PI / 2, a], c: 'o', w: 3, dash: true });
      o.dots.push([zy, -zx, 'mut', wr(zy, -zx)]);
    }
    o.segs.push([0, 0, zx, zy, 'g', { arrow: true }]);
    o.dots.push([zx, zy, 'g', wr(zx, zy)]);
  } else {
    const [px, py] = mulC(zx, zy, wx, wy);
    o.segs.push([0, 0, zx, zy, 'g', { arrow: true }], [0, 0, wx, wy, 'o', { arrow: true }]);
    o.dots.push([zx, zy, 'g', 'z'], [wx, wy, 'o', s.prod ? '' : 'w']);
    if (s.prod) { o.segs.push([0, 0, px, py, 'b', { arrow: true, w: 5 }]); o.dots.push([px, py, 'b', 'z × w']); }
  }
  return o;
};
const HZ = { id: 'z', c: 'g', snap: 1, name: 'the number z' }, HWc = { id: 'w', c: 'o', snap: 1, name: 'the number w' };
const complexNumbers = {
  id: 'complex-numbers', part: 4, title: 'Complex Numbers', mins: 10, level: 'Core', engine: 'plot',
  blurb: 'A number with two parts is a point on a plane. Adding slides it. Multiplying turns and stretches it.',
  learn: ['A number with two parts is a point on a plane', 'Adding is sliding', 'Multiplying by i is a quarter turn', 'i × i = −1', 'Multiplying is turn and stretch'],
  base: { square: true, x: [-9, 9], mode: 'one', zx: 3, zy: 2, wx: 3, wy: -1, lim: [4, 4], gh: false, handles: [HZ], draw: cxDraw },
  fix: s => {
    const [lx, ly] = s.lim;
    s.zx = clamp(s.zx, -lx, lx); s.zy = clamp(s.zy, -ly, ly); s.wx = clamp(s.wx, -lx, lx); s.wy = clamp(s.wy, -ly, ly);
  },
  stats: s => {
    const { zx, zy, wx, wy } = s;
    if (s.mode === 'one' || s.mode === 'rot') return [['THE NUMBER', wr(zx, zy)], ['REAL PART (ACROSS)', fmt(zx)], ['IMAGINARY PART (UP)', fmt(zy)]];
    if (s.mode === 'add') return [['z', wr(zx, zy)], ['w', wr(wx, wy)], ['z + w', wr(zx + wx, zy + wy)]];
    const [px, py] = mulC(zx, zy, wx, wy);
    if (!s.lens) return [['z', wr(zx, zy)], ['w', wr(wx, wy)], ['z × w', s.prod ? wr(px, py) : '?']];
    const none = !wx && !wy;
    return [['LENGTH z × LENGTH w', fmt(Math.hypot(zx, zy) * Math.hypot(wx, wy))], ['LENGTH OF z × w', fmt(Math.hypot(px, py))],
      ['ANGLE z + ANGLE w', none ? '—' : fmt(ndeg(angOf(zx, zy) + angOf(wx, wy))) + '°'], ['ANGLE OF z × w', none ? '—' : fmt(angOf(px, py)) + '°']];
  },
  steps: [
    { t: 'Two parts, one point', tag: 'IDEA', set: { mode: 'one', zx: 3, zy: 2, lim: [4, 4], handles: [HZ] },
      body: `<p>An ordinary number sits on a line. Some numbers need two parts, so they sit on a flat plane. Go across for the first part. Go up for the second part.</p><p>The first part is the <b>real part</b>. The second part is the <b>imaginary part</b>, and we mark it with the letter i: 2i means 2 steps up. The point 3 across and 2 up is the number 3 + 2i.</p><p>Drag the green point and read its two parts.</p>`,
      key: 'A number with two parts is a point on a plane: real part across, imaginary part up.' },
    { t: 'Find −2 + 2i', tag: 'TRY IT', set: { mode: 'one', zx: 3, zy: 1, lim: [4, 4], handles: [HZ] }, goal: s => s.zx === -2 && s.zy === 2, sol: { zx: -2, zy: 2 }, goalText: 'Drag the point to the number −2 + 2i.',
      body: `<p>Go 2 steps to the left, then 2 steps up. Negative real parts lie on the left.</p>` },
    { t: 'Adding is sliding', tag: 'IDEA', set: { mode: 'add', zx: 1, zy: 2, wx: 3, wy: -1, lim: [4, 2], handles: [HZ, HWc] },
      body: `<p>To add two numbers, add their real parts and add their imaginary parts. (1 + 2i) + (3 − 1i) = 4 + 1i.</p><p>In the picture: draw the first number as a green arrow. Start the second arrow where the first one ends. The blue arrow from the centre to the end is the sum.</p><p>Drag either point. The dashed orange arrow is the second number before it slides.</p>`,
      key: 'Add real parts to real parts and imaginary parts to imaginary parts. As arrows: start the second where the first ends.', changed: ['Orange: the second number, slid to the end of the first', 'Blue: the sum'] },
    { t: 'Multiply by i', tag: 'PREDICT', set: { mode: 'rot', zx: 3, zy: 1, handles: [], gh: false },
      body: `<p>The number i is the point 1 step up. The green point is 3 + 1i.</p><p>Multiply it by i. Where does it land?</p>`,
      predict: { options: ['(1, 3)', '(−1, 3)', '(3, −1)'], answer: 1, reveal: { zx: -1, zy: 3, gh: true },
        why: '(3 + 1i) × i = 3i + i × i. The rule is i × i = −1 (you will see why in two steps). So the result is 3i − 1 = −1 + 3i, the point (−1, 3). It is the old point turned a quarter turn counter-clockwise. (3, −1) would be a turn the other way.' } },
    { t: 'A quarter turn', tag: 'IDEA', set: { mode: 'rot', zx: 2, zy: 1, handles: [], gh: false }, actions: [['multiply by i', s => ({ zx: 0 - s.zy, zy: s.zx, gh: true })]],
      body: `<p>Press the button. The point turns a quarter turn counter-clockwise around the centre: 2 + 1i becomes −1 + 2i. Its distance from the centre does not change.</p><p>Press again, and again. After four presses you are back where you started.</p>`,
      key: 'Multiplying by i turns a point a quarter turn counter-clockwise.', changed: ['Dashed arc: the quarter turn', 'Grey point: where it was before'] },
    { t: 'Turn 1 into −1', tag: 'TRY IT', set: { mode: 'rot', zx: 1, zy: 0, handles: [], gh: false }, actions: [['multiply by i', s => ({ zx: 0 - s.zy, zy: s.zx, gh: true })]],
      goal: s => s.zx === -1 && s.zy === 0, sol: { zx: -1, zy: 0 }, goalText: 'Use the button to move the point from 1 to −1.',
      body: `<p>The point starts on the number 1, one step to the right. Press the button until it lands on −1. Count the presses.</p>` },
    { t: 'i × i = −1', tag: 'IDEA', set: { mode: 'rot', zx: 0, zy: 1, handles: [], gh: false }, actions: [['multiply by i', s => ({ zx: 0 - s.zy, zy: s.zx, gh: true })]],
      body: `<p>The number i is the point 0 across and 1 up. Press the button once. It turns a quarter turn and lands on −1, one step to the left.</p><p>So i × i = −1. In the last task, two presses took 1 to −1. Two quarter turns make a half turn, and a half turn sends every point to the opposite side. That is the same as multiplying by −1.</p><p>No number on the ordinary line gives a negative number when you multiply it by itself. That is why numbers needed a second direction.</p>`,
      key: 'i × i = −1. Two quarter turns make a half turn.' },
    { t: 'Multiply by 2i', tag: 'PREDICT', set: { mode: 'mul', zx: 1, zy: 1, wx: 0, wy: 2, lim: [4, 4], handles: [], prod: false },
      body: `<p>The green point is z = 1 + 1i. The orange point is w = 2i, 2 steps up.</p><p>Where does z × w land?</p>`,
      predict: { options: ['(2, 2)', '(−2, 2)', '(−1, 1)'], answer: 1, reveal: { prod: true },
        why: '(1 + 1i) × 2i = 2i + 2 × i × i = 2i − 2 = −2 + 2i. The i turned the point a quarter turn, from (1, 1) to (−1, 1). The 2 doubled its distance from the centre, giving (−2, 2).' } },
    { t: 'Multiplying: turn and stretch', tag: 'IDEA', set: { mode: 'mul', zx: 1, zy: 1, wx: 2, wy: 1, lim: [2, 2], handles: [HWc], prod: true, lens: true },
      body: `<p>To multiply z by w, turn z by the angle of w and stretch z by the length of w. So you add the angles and multiply the lengths.</p><p>Drag the orange point w. The first two readouts always match, and so do the last two.</p><p>Inside a model: some models mark a word's position by turning pairs of numbers. They read each pair as a number with two parts and multiply it by a number of length 1. That turns the pair and leaves its size alone.</p>`,
      key: 'Multiply two numbers: the lengths multiply and the angles add. A number of length 1 is a pure turn.', changed: ['Blue: the product z × w', 'Readouts: lengths multiply, angles add'] },
    { t: 'Check yourself', tag: 'CHECK', set: { mode: 'mul', zx: 1, zy: 1, wx: 2, wy: 1, lim: [2, 2], handles: [HWc], prod: true, lens: true },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const a = R(1, 5), b = R(1, 5), c = R(1, 5), d = R(1, 5), p = R(1, 5), q = R(1, 5), l1 = R(2, 5), l2 = R(2, 6);
        return [{ q: `(${a} + ${b}i) + (${c} + ${d}i). What is the real part of the sum?`, a: a + c },
          { q: `Multiply ${p} + ${q}i by i. What is the real part of the answer?`, a: -q },
          { q: `A number of length ${l1} is multiplied by a number of length ${l2}. How long is the product?`, a: l1 * l2 }]; } },
  ],
};

/* =====================================================================
   Part 5, lesson 1: Permutations (custom picture: tokens in slots)
   Each token keeps its colour and letter.
   ===================================================================== */
const TOK = ['#b9dba0', '#f3c88d', '#a9c6ee', '#cfc0ee', '#f2aaa2', '#f6e2a0'], LET = 'ABCDEF';
const ID = n => [...Array(n).keys()];
const kperms = (n, k) => { const out = []; const rec = cur => { if (cur.length === k) { out.push(cur); return; } for (let t = 0; t < n; t++) if (!cur.includes(t)) rec([...cur, t]); }; rec([]); return out; };
const ksubs = (n, k) => { const out = []; const rec = (from, cur) => { if (cur.length === k) { out.push(cur); return; } for (let t = from; t < n; t++) rec(t + 1, [...cur, t]); }; rec(0, []); return out; };
const token = (t, x, y, r, drag, label, now) =>
  `<g ${drag ? `data-drag="${drag}" tabindex="0" role="slider" aria-label="${label}" aria-valuetext="${now}"` : ''}>
     ${drag ? `<circle cx="${x}" cy="${y}" r="${r + 10}" fill="transparent"/>` : ''}
     <circle class="knob" cx="${x}" cy="${y}" r="${r}" fill="${TOK[t]}" stroke="${INK}" stroke-width="2.5"/>
     <text x="${x}" y="${y + 9}" style="font-size:26px;font-weight:800">${LET[t]}</text></g>`;

const permEngine = {
  vb: '0 0 800 440',
  render(s) {
    const { n, k, perm } = s, count = nPk(n, k), CW = 100, cx = j => 400 + (j - (n - 1) / 2) * CW;
    let o = '';
    for (let j = 0; j < n; j++) {
      const slot = j < k;
      o += `<rect x="${cx(j) - 46}" y="38" width="92" height="92" rx="14" fill="${slot ? '#fbf6ee' : 'none'}" stroke="${slot ? INK : '#6f675c'}" stroke-width="${slot ? 2.5 : 1.5}" ${slot ? '' : 'stroke-dasharray="6 5"'}/>`;
    }
    if (k < n) o += `<text x="${(cx(k) + cx(n - 1)) / 2}" y="152" class="lbl">left out</text>`;
    if (s.choices) {
      for (let j = 0; j < k; j++) {
        o += `<text x="${cx(j)}" y="26" class="val">${n - j}</text>`;
        if (j < k - 1) o += `<text x="${(cx(j) + cx(j + 1)) / 2}" y="26" class="val">×</text>`;
      }
      o += `<text x="${cx(k - 1) + 82}" y="26" class="val">= ${count}</text>`;
    }
    perm.forEach((t, i) => { o += token(t, cx(i), 84, 34, s.lock ? '' : 't' + t, `token ${LET[t]}`, `place ${i + 1}`); });
    const list = !s.hideList && count <= 60 ? kperms(n, k) : null;
    o += `<text x="400" y="186" class="lbl">${s.hideList ? 'how many ways?' : list ? `all ${count} ways to fill the slots` : `${count} ways, too many to draw`}</text>`;
    if (list) {
      const big = count <= 24, cols = big ? 6 : 10, cw = big ? 124 : 74, rh = big ? 50 : 38, r = big ? 10 : 7, sp = big ? 26 : 19, gx = 400 - cols * cw / 2;
      list.forEach((m, i) => {
        const x0 = gx + (i % cols) * cw + cw / 2, y0 = 204 + ((i / cols) | 0) * rh + rh / 2, now = m.every((t, j) => t === perm[j]), w = (k - 1) * sp + 2 * r + 12;
        if (now) o += `<rect x="${x0 - w / 2}" y="${y0 - r - 6}" width="${w}" height="${2 * r + 12}" rx="8" fill="#f6e2a0" stroke="${INK}" stroke-width="2.5"/>`;
        m.forEach((t, j) => { o += `<circle cx="${x0 + (j - (k - 1) / 2) * sp}" cy="${y0}" r="${r}" fill="${TOK[t]}" stroke="${INK}" stroke-width="1.5"/>`; });
      });
    }
    return o;
  },
  drag(id, pt, s) {
    const t = +id.slice(1), i = s.perm.indexOf(t), j = clamp(Math.round((pt.x - 400) / 100 + (s.n - 1) / 2), 0, s.n - 1);
    if (j === i) return null;
    const p = [...s.perm]; [p[i], p[j]] = [p[j], p[i]]; return { perm: p };
  },
  key(id, key, s) {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[key], t = +id.slice(1), i = s.perm.indexOf(t), j = i + d;
    if (!d || j < 0 || j >= s.n) return null;
    const p = [...s.perm]; [p[i], p[j]] = [p[j], p[i]]; return { perm: p };
  },
};
const PS = (n, k, extra) => ({ n, k, perm: ID(n), ...extra });
const nSliders = [['n', 'things (n)', 2, 5, 1], ['k', 'slots (k)', 1, 5, 1]];
const permutations = {
  id: 'permutations', part: 5, title: 'Permutations', mins: 10, level: 'Core', engine: permEngine,
  blurb: 'How many ways can you put things in order? Fill the slots one at a time and multiply the choices.',
  learn: ['An order is a choice', 'Count by multiplying the choices', 'Factorial: n × (n − 1) × ... × 1', 'Choosing and ordering k from n', 'Why a model must be told the order'],
  base: { ...PS(3, 3) },
  fix: s => { if (s.tie) s.k = s.n; s.k = Math.min(s.k, s.n); if (!Array.isArray(s.perm) || s.perm.length !== s.n) s.perm = ID(s.n); },
  stats: s => [['THINGS (n)', s.n], ['SLOTS (k)', s.k], [s.fac ? 'WAYS = n!' : 'WAYS TO FILL THE SLOTS', s.hideList ? '?' : nPk(s.n, s.k)]],
  steps: [
    { t: 'Order is a choice', tag: 'IDEA', set: PS(3, 3),
      body: `<p>Three tokens sit in three slots. Drag a token onto another one to swap them. Each different order is a different <b>arrangement</b>.</p><p>Below, every possible arrangement is drawn as a row of coloured dots. The yellow box marks the order you have on top.</p>`,
      key: 'The same things in a different order are a different arrangement.', changed: ['Six small rows: every order of A, B and C', 'Yellow box: the order on top'] },
    { t: 'Make C, B, A', tag: 'TRY IT', set: PS(3, 3), goal: s => s.perm[0] === 2 && s.perm[1] === 1 && s.perm[2] === 0, sol: { perm: [2, 1, 0] }, goalText: 'Put the tokens in the order C, B, A.',
      body: `<p>Drag A onto the place where C sits. Watch the yellow box jump to a new row in the list.</p>` },
    { t: 'Four books', tag: 'PREDICT', set: PS(4, 4, { hideList: true, lock: true }),
      body: `<p>Four books, A to D, stand on a shelf. You can put them in any order.</p><p>How many different orders are there?</p>`,
      predict: { options: ['8', '16', '24'], answer: 2, reveal: { hideList: false },
        why: 'The first place can take any of 4 books. The second place can take any of the 3 left, then 2, then 1. The choices multiply: 4 × 3 × 2 × 1 = 24.' } },
    { t: 'Count by choices', tag: 'IDEA', set: PS(4, 4, { choices: true }),
      body: `<p>Fill the slots one at a time. The first slot has 4 choices. Each choice leaves one fewer for the next slot: 3, then 2, then 1.</p><p>The choices multiply: 4 × 3 × 2 × 1 = 24. The list below has 24 rows.</p>`,
      key: 'Orders of n things = n × (n − 1) × (n − 2) × ... × 1.', changed: ['The number of choices above each slot', 'Their product at the end'] },
    { t: 'Factorial', tag: 'IDEA', set: PS(4, 4, { choices: true, tie: true, fac: true }), controls: [['n', 'things (n)', 1, 5, 1]],
      body: `<p>The product n × (n − 1) × ... × 1 comes up so often that it has a name: the <b>factorial</b>. It is written n! and read "n factorial".</p><p>4! = 4 × 3 × 2 × 1 = 24. Move the slider. The count grows very fast: 5! is already 120, and 10! is 3,628,800.</p>`,
      key: 'n! = n × (n − 1) × ... × 1. It counts the orders of n things.', changed: ['A slider for the number of things'] },
    { t: 'Two slots, four tokens', tag: 'PREDICT', set: PS(4, 2, { hideList: true, lock: true }),
      body: `<p>Now there are 4 tokens but only 2 slots. You pick 2 of the 4 and put them in order.</p><p>How many different ways are there?</p>`,
      predict: { options: ['24, the same as ordering all 4', '12', '8'], answer: 1, reveal: { hideList: false },
        why: 'The first slot has 4 choices. The second slot has 3 choices left. That is 4 × 3 = 12. You stop multiplying when the slots are full.' } },
    { t: 'Fewer slots than things', tag: 'IDEA', set: PS(4, 2, { choices: true }), controls: nSliders,
      body: `<p>Stop multiplying when the slots are full. For 2 slots and 4 tokens: 4 × 3 = 12.</p><p>This is the same as 4! ÷ 2! = 24 ÷ 2 = 12, because the leftover factors 2 × 1 cancel. In general, k slots from n things means k numbers multiplied, starting at n and counting down.</p>`,
      key: 'k slots from n things: multiply k numbers, starting at n and counting down by 1.', changed: ['Dashed cells: the tokens left out', 'Sliders for n and k'] },
    { t: 'Find 60 ways', tag: 'TRY IT', set: PS(4, 2), controls: nSliders, goal: s => nPk(s.n, s.k) === 60, sol: { n: 5, k: 3 }, goalText: 'Set n and k so there are exactly 60 ways.',
      body: `<p>Use both sliders. Watch the count at the top and the list below.</p>` },
    { t: 'Why a model needs order', tag: 'IDEA', set: PS(3, 3),
      body: `<p>A model's attention step looks at all the words of a sentence at once, like a pile with no order. On its own, it cannot tell the n! orders of the same words apart.</p><p>"Dog bites man" and "Man bites dog" use the same 3 words, in 3! = 6 possible orders, and they mean different things. So models add position marks to the words, like the waves you met earlier.</p>`,
      key: 'Order carries meaning. A model must be given the order, because attention alone cannot see it.' },
    { t: 'Check yourself', tag: 'CHECK', set: PS(4, 3),
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const n = R(3, 6), m = R(4, 8), j = R(4, 8);
        return [{ q: `In how many orders can ${n} books stand on a shelf?`, a: fact(n) },
          { q: `${m} runners race. How many ways can gold, silver and bronze go to three different runners?`, a: m * (m - 1) * (m - 2) },
          { q: `${j}! ÷ ${j - 2}! =`, a: j * (j - 1) }]; } },
  ],
};

/* =====================================================================
   Part 5, lesson 2: Combinations (custom picture: pick a team)
   ===================================================================== */
const combEngine = {
  vb: '0 0 800 440',
  render(s) {
    const { n, k, pick } = s, count = comb(n, k), hx = i => 400 + (i - (n - 1) / 2) * 90, HY = 178;
    const bw = Math.max(200, k * 76 + 40), sx = j => 400 + (j - (k - 1) / 2) * 76;
    let o = `<rect x="${400 - bw / 2}" y="14" width="${bw}" height="112" rx="16" fill="#fbf6ee" stroke="${INK}" stroke-width="2.5"/>
      <text x="400" y="36" class="lbl">team of ${k}</text>`;
    for (let j = 0; j < k; j++) o += `<circle cx="${sx(j)}" cy="84" r="30" fill="none" stroke="#6f675c" stroke-width="1.5" stroke-dasharray="6 5"/>`;
    for (let i = 0; i < n; i++) {
      const j = pick.indexOf(i), drag = s.lock ? '' : 't' + i;
      if (j >= 0) {
        o += `<circle cx="${hx(i)}" cy="${HY}" r="30" fill="none" stroke="#6f675c" stroke-width="1.5" stroke-dasharray="6 5"/>`;
        o += token(i, sx(j), 84, 30, drag, `person ${LET[i]}`, 'in the team');
      } else o += token(i, hx(i), HY, 30, drag, `person ${LET[i]}`, 'not in the team');
    }
    const list = ksubs(n, k), step = 20, cw = n * step + 22, cols = Math.max(1, Math.floor(780 / cw)), rh = 44, gx = 400 - cols * cw / 2;
    o += `<text x="400" y="236" class="lbl">${s.hideList ? 'how many teams?' : `all ${count} possible teams${s.sym ? ' (filled: on the team, empty: left out)' : ''}`}</text>`;
    if (!s.hideList) list.forEach((m, i) => {
      const x0 = gx + (i % cols) * cw + cw / 2, y0 = 252 + ((i / cols) | 0) * rh + rh / 2, now = pick.length === k && m.every((t, j) => t === pick[j]), w = n * step + 6;
      if (now) o += `<rect x="${x0 - w / 2}" y="${y0 - 14}" width="${w}" height="28" rx="8" fill="#f6e2a0" stroke="${INK}" stroke-width="2.5"/>`;
      for (let t = 0; t < n; t++) {
        const on = m.includes(t), x = x0 + (t - (n - 1) / 2) * step;
        o += on ? `<circle cx="${x}" cy="${y0}" r="8" fill="${TOK[t]}" stroke="${INK}" stroke-width="1.5"/>`
          : `<circle cx="${x}" cy="${y0}" r="6" fill="none" stroke="#6f675c" stroke-width="1.5"/>`;
      }
    });
    return o;
  },
  drag(id, pt, s) {
    const t = +id.slice(1), has = s.pick.includes(t);
    if (pt.y < 150 && !has && s.pick.length < s.k) return { pick: [...s.pick, t].sort((a, b) => a - b) };
    if (pt.y >= 150 && has) return { pick: s.pick.filter(x => x !== t) };
    return null;
  },
  key(id, key, s) {
    const t = +id.slice(1), has = s.pick.includes(t);
    if ((key === 'ArrowUp' || key === 'Enter' || key === ' ') && !has && s.pick.length < s.k) return { pick: [...s.pick, t].sort((a, b) => a - b) };
    if ((key === 'ArrowDown' || key === 'Enter' || key === ' ') && has) return { pick: s.pick.filter(x => x !== t) };
    return null;
  },
};
const CS = (n, k, extra) => ({ n, k, pick: [], ...extra });
const ncSliders = [['n', 'people (n)', 2, 6, 1], ['k', 'team size (k)', 1, 6, 1]];
const combinations = {
  id: 'combinations', part: 5, title: 'Combinations', mins: 10, level: 'Core', engine: combEngine,
  blurb: 'Choose a team where order does not matter. Count the ordered picks, then divide out the orders.',
  learn: ['A combination ignores order', 'Divide the ordered picks by the orders of one team', '"n choose k"', 'Taking k is the same as leaving n − k', 'Choosing among the parts of a model'],
  base: { ...CS(4, 2) },
  fix: s => { s.k = Math.min(s.k, s.n); s.pick = s.pick.filter(t => t < s.n).slice(0, s.k); },
  stats: s => {
    const c = comb(s.n, s.k);
    if (s.div) return [['ORDERED PICKS', nPk(s.n, s.k)], ['ORDERINGS OF ONE TEAM (k!)', fact(s.k)], ['TEAMS = ORDERED ÷ k!', c]];
    if (s.sym) return [['TAKE (k)', s.k], ['LEAVE OUT (n − k)', s.n - s.k], ['TEAMS', c]];
    return [['PEOPLE (n)', s.n], ['TEAM SIZE (k)', s.k], ['TEAMS POSSIBLE', s.hideList ? '?' : c]];
  },
  steps: [
    { t: 'A team, not a line', tag: 'IDEA', set: CS(4, 2, { hideList: true }),
      body: `<p>Four people, A to D. You must choose a team of 2. Drag a person up into the team box. Drag them back down to put them back.</p><p>The team of A and B is the same team as B and A. In a team, order does not matter. A choice where order does not matter is called a <b>combination</b>.</p>`,
      key: 'A combination is a choice where order does not matter.' },
    { t: 'Pick B and D', tag: 'TRY IT', set: CS(4, 2, { hideList: true }), goal: s => s.pick.length === 2 && s.pick[0] === 1 && s.pick[1] === 3, sol: { pick: [1, 3] }, goalText: 'Make a team of B and D.',
      body: `<p>Drag B and D into the team box. Either one can go first.</p>` },
    { t: 'How many teams of 2?', tag: 'PREDICT', set: CS(4, 2, { hideList: true, lock: true }),
      body: `<p>From 4 people, how many different teams of 2 are there?</p><p>Remember: A and B is the same team as B and A.</p>`,
      predict: { options: ['12', '6', '8'], answer: 1, reveal: { hideList: false },
        why: 'List them: AB, AC, AD, BC, BD, CD. That is 6. Counting orders would give 4 × 3 = 12, but then every team is counted twice.' } },
    { t: 'Divide out the orders', tag: 'IDEA', set: CS(4, 2, { div: true }),
      body: `<p>Count as if order mattered: 4 × 3 = 12 ordered picks. But each team was counted once for every order of its members. A team of 2 has 2! = 2 orders (AB and BA).</p><p>So divide: 12 ÷ 2 = 6 teams. The ordered count is too big by exactly k!.</p>`,
      key: 'Teams = ordered picks ÷ k!.', changed: ['Readouts: ordered picks, orders of one team, teams'] },
    { t: 'Find 10 teams', tag: 'TRY IT', set: CS(4, 2), controls: ncSliders, goal: s => comb(s.n, s.k) === 10, sol: { n: 5, k: 2 }, goalText: 'Set n and k so there are exactly 10 possible teams.',
      body: `<p>Use both sliders. Read the number of teams at the top.</p>` },
    { t: 'n choose k', tag: 'IDEA', set: CS(5, 2, { div: true }), controls: ncSliders,
      body: `<p>The number of teams of k chosen from n people is called "<b>n choose k</b>". For 5 choose 2: 5 × 4 = 20 ordered picks, divided by 2! = 2, gives 10 teams.</p><p>In words: n choose k = (n × (n − 1) × ... with k numbers) ÷ k!. Move the sliders and check the three readouts.</p>`,
      key: 'n choose k = ordered picks ÷ k!. For example, 5 choose 2 = 10.', changed: ['Sliders for n and k'] },
    { t: 'Six people, teams of 4', tag: 'PREDICT', set: CS(6, 2, { lock: true }),
      body: `<p>From 6 people there are 15 teams of 2. Now choose teams of 4 from the same 6 people.</p><p>How many teams of 4 are there?</p>`,
      predict: { options: ['15', '30', '360'], answer: 0, reveal: { k: 4 },
        why: 'Choosing 4 people to take is the same as choosing 2 people to leave out. There are 15 ways to choose 2, so there are 15 teams of 4. (The number 360 counts ordered picks. Divide it by 4! = 24 and you get 15.)' } },
    { t: 'Take k, leave n − k', tag: 'IDEA', set: CS(5, 2, { sym: true }), controls: [['k', 'team size (k)', 1, 5, 1]],
      body: `<p>Every team of k people leaves n − k people out. Counting teams is the same as counting the groups left out.</p><p>With 5 people, teams of 2 and teams of 3 both number 10. Teams of 1 and teams of 4 both number 5. Move the slider to see the pairs match. Filled dots are on the team, empty dots are left out.</p>`,
      key: 'n choose k = n choose (n − k). Taking k is the same as leaving n − k.', changed: ['Filled dots: on the team. Empty dots: left out.'] },
    { t: 'Choosing inside a model', tag: 'IDEA', set: CS(6, 2),
      body: `<p>Some models have several expert sub-networks and send each word to 2 of them. Read the six people as six experts, A to F.</p><p>The pair of experts {C, E} is the same as {E, C}, so order does not matter. There are 6 choose 2 = 15 possible pairs. Real models pick from more experts, so there are more pairs.</p>`,
      key: 'When order does not matter, the number of choices is "n choose k".' },
    { t: 'Check yourself', tag: 'CHECK', set: CS(5, 2),
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const n = R(4, 9), m = R(5, 8), j = R(4, 7);
        return [{ q: `How many different teams of 2 can you choose from ${n} people?`, a: comb(n, 2) },
          { q: `How many different teams of 3 can you choose from ${m} people?`, a: comb(m, 3) },
          { q: `There are ${j * (j - 1) * (j - 2)} ordered picks of 3 people. How many teams of 3 is that?`, a: j * (j - 1) * (j - 2) / 6 }]; } },
  ],
};

/* =====================================================================
   Part 5, lesson 3: Binomial (bars)
   Bars are always green; the tallest is orange when highlighted.
   ===================================================================== */
const niceMax = (peak, prob) => {
  const c = prob ? [.04, .08, .12, .16, .2, .4, .6, .8, 1] : [2, 4, 8, 12, 20, 40, 80, 120, 200, 400];
  return c.find(v => v >= peak - 1e-9) || c.at(-1);
};
const binomCalc = s => {
  const n = s.n, p = s.p, vals = [], labels = [];
  for (let k = 0; k <= n; k++) {
    labels.push(k);
    vals.push(s.blank ? 0 : s.mode === 'count' ? comb(n, k) : comb(n, k) * p ** k * (1 - p) ** (n - k));
  }
  const mu = n * p, sd = Math.sqrt(n * p * (1 - p));
  const v2 = s.bell && !s.blank && sd > 0 ? vals.map((_, k) => Math.exp(-((k - mu) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(TAU))) : null;
  const top = Math.max(...vals);
  s.vals = vals; s.labels = labels; s.lock = true; s.vals2 = v2 || undefined;
  s.max = niceMax(Math.max(top, ...(v2 || [0])), s.mode !== 'count');
  s.cols = vals.map(v => (s.hi && !s.blank && v >= top - 1e-9 ? 'o' : 'g'));
};
const binomBase = { n: 3, p: .5, mode: 'count', blank: false, hi: false, bell: false };
const B = o => { const s = { ...binomBase, ...o }; binomCalc(s); return s; };
const argmax = v => v.indexOf(Math.max(...v));
const binomial = {
  id: 'binomial', part: 5, title: 'Binomial', mins: 10, level: 'Core', engine: 'bars',
  blurb: 'Flip a coin n times and count the heads. The counts come from "n choose k", and the bars grow into a bell.',
  learn: ['Counting heads in n flips', 'The counts form Pascal\'s triangle', 'Divide by 2^n to get chances', 'An unfair coin', 'The shape becomes a bell'],
  base: B({}),
  fix: binomCalc,
  stats: s => {
    if (s.mode === 'count') return [['FLIPS (n)', s.n], ['SEQUENCES (2^n)', 2 ** s.n], ['TALLEST BAR', s.blank ? '?' : Math.max(...s.vals)]];
    return [['FLIPS (n)', s.n], ['CHANCE OF HEADS (p)', fmt(s.p)], ['TALLEST BAR AT', s.blank ? '?' : `${argmax(s.vals)} heads`],
      ['ALL BARS ADD TO', s.blank ? '?' : fmt(s.vals.reduce((a, b) => a + b, 0))]];
  },
  steps: [
    { t: 'Heads in three flips', tag: 'IDEA', set: B({ n: 3 }), controls: [['n', 'flips (n)', 1, 8, 1]],
      body: `<p>Flip a coin 3 times. There are 2 × 2 × 2 = 8 possible sequences: HHH, HHT, HTH, THH, HTT, THT, TTH, TTT (H is heads, T is tails).</p><p>Sort them by how many heads they hold. The bars show how many sequences fall in each group: 1, 3, 3 and 1. The number under each bar is the number of heads. Move the slider to try other numbers of flips.</p>`,
      key: 'The bar for k heads is "n choose k": the number of ways to place k heads among n flips.' },
    { t: 'Tallest bar of 6', tag: 'TRY IT', set: B({ n: 3 }), controls: [['n', 'flips (n)', 1, 8, 1]], goal: s => !s.blank && Math.max(...s.vals) === 6, sol: { n: 4 }, goalText: 'Change the number of flips until the tallest bar is 6.',
      body: `<p>Use the slider. Watch how tall the middle bar gets as you add flips.</p>` },
    { t: 'Five flips', tag: 'PREDICT', set: B({ n: 5, blank: true }),
      body: `<p>Flip a coin 5 times. There are 2 × 2 × 2 × 2 × 2 = 32 sequences.</p><p>How many sequences hold 0, 1, 2, 3, 4 and 5 heads?</p>`,
      predict: { options: ['1, 5, 5, 5, 5, 1', '1, 5, 10, 10, 5, 1', '1, 4, 6, 4, 1, 0'], answer: 1, reveal: { blank: false },
        why: 'Each bar is 5 choose k: 1, 5, 10, 10, 5, 1. Together they make 32, the number of all sequences. The other two lists add up to 22 and 16.' } },
    { t: 'Pascal\'s triangle', tag: 'IDEA', set: B({ n: 5 }), controls: [['n', 'flips (n)', 1, 8, 1]],
      body: `<p>These counts form <b>Pascal's triangle</b>. Each number is the two numbers above it added together.</p><div style="text-align:center;font-weight:700;line-height:1.5">1<br>1 &nbsp;1<br>1 &nbsp;2 &nbsp;1<br>1 &nbsp;3 &nbsp;3 &nbsp;1<br>1 &nbsp;4 &nbsp;6 &nbsp;4 &nbsp;1<br>1 &nbsp;5 &nbsp;10 &nbsp;10 &nbsp;5 &nbsp;1</div><p>Row n of the triangle is the bar chart for n flips. The bottom row shown is 5 flips.</p>`,
      key: 'Each count is the sum of the two counts above it. Row n gives the counts for n flips.' },
    { t: 'From counts to chances', tag: 'IDEA', set: B({ n: 2, mode: 'prob', p: .5 }), controls: [['n', 'flips (n)', 1, 12, 1]],
      body: `<p>A count is not yet a chance. Divide each count by the number of sequences, 2^n, to get the chance of that many heads.</p><p>For 2 flips there are 4 sequences. The counts 1, 2, 1 become the chances 0.25, 0.5 and 0.25. All the chances add up to 1.</p><p>Slide the number of flips up and watch the bars.</p>`,
      key: 'For a fair coin, the chance of k heads = (n choose k) ÷ 2^n.', changed: ['Bar heights are now chances, from 0 to 1'] },
    { t: 'An unfair coin', tag: 'PREDICT', set: B({ n: 10, mode: 'prob', p: .8, blank: true }),
      body: `<p>This coin lands heads with chance 0.8. Flip it 10 times.</p><p>Which number of heads has the tallest bar?</p>`,
      predict: { options: ['5 heads, the middle', '8 heads', '10 heads, every flip'], answer: 1, reveal: { blank: false, hi: true },
        why: 'The chart leans toward many heads. The chance of 8 heads is about 0.30. The chance of 10 heads is only about 0.11, because all ten flips must land heads. The chance of 5 heads is only about 0.03.' } },
    { t: 'The chance formula', tag: 'IDEA', set: B({ n: 3, mode: 'prob', p: .8 }), controls: [['p', 'chance of heads (p)', .1, .9, .1], ['n', 'flips (n)', 1, 12, 1]],
      body: `<p>With an unfair coin each sequence has its own chance. A sequence with k heads has chance p for each head and (1 − p) for each tail.</p><p>Take p = 0.8 and 3 flips. Two heads can happen in 3 ways (HHT, HTH, THH). Each way has chance 0.8 × 0.8 × 0.2 = 0.128. So the chance is 3 × 0.128 = 0.384. The bar label shows 0.38, because labels round to two decimals.</p>`,
      key: 'Chance of k heads = (n choose k) × p^k × (1 − p)^(n − k).', changed: ['A slider for p, the chance of heads'] },
    { t: 'Two heads on top', tag: 'TRY IT', set: B({ n: 10, mode: 'prob', p: .5, hi: true }), controls: [['p', 'chance of heads (p)', .1, .9, .1]],
      goal: s => argmax(s.vals) === 2, sol: { p: .2 }, goalText: 'Change p so the tallest bar is at 2 heads.',
      body: `<p>Ten flips. The tallest bar is orange. Move p until it sits on 2 heads.</p>` },
    { t: 'A bell, and your test scores', tag: 'IDEA', set: B({ n: 12, mode: 'prob', p: .5, bell: true }), controls: [['n', 'flips (n)', 1, 12, 1], ['p', 'chance of heads (p)', .1, .9, .1]],
      body: `<p>Keep p at 0.5 and push the flips up. The bars climb in the middle and fall away at the sides in a smooth hump. The dashed outline is a bell curve. The bars fit it better and better as n grows. You will meet the bell curve again in the probability part.</p><p>Inside a model: when you score a model on n test questions, the number it gets right follows these bars if every question has the same chance p of being right. This spread is where the error bars on test scores come from.</p>`,
      key: 'Counting successes in n tries gives bars that grow into a bell.', changed: ['Dashed outline: a bell curve'] },
    { t: 'Check yourself', tag: 'CHECK', set: B({ n: 4 }), controls: [['n', 'flips (n)', 1, 8, 1]],
      body: `<p>Three fresh questions. The bars can help. Two right and the lesson is done.</p>`,
      quiz: () => { const n = R(4, 7), k = R(2, 3), m = R(3, 6), j = R(1, m - 2), q = R(3, 7);
        return [{ q: `How many sequences of ${n} coin flips hold exactly ${k} heads?`, a: comb(n, k) },
          { q: `In Pascal's triangle two neighbours are ${comb(m, j)} and ${comb(m, j + 1)}. What number sits right below them?`, a: comb(m + 1, j + 1) },
          { q: `How many different sequences are there for ${q} coin flips?`, a: 2 ** q }]; } },
  ],
};

export default [pythagoras, sineCosine, radiansWaves, complexNumbers, permutations, combinations, binomial];
