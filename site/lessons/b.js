// Part 2: Algebra. Variables, equations, graphs, lines, quadratics, exponentials, logarithms, sum notation.
import { fmt, clamp, handle, bars } from '../engines.js';

const R = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const INK = '#1d1b18';

/* =====================================================================
   1. VARIABLES: custom engine of bars-as-boxes
   ===================================================================== */
const TFILL = { x: '#b9dba0', y: '#a9c6ee', b: '#cfc0ee', n: '#f3c88d' };
const tv = (s, t) => typeof t === 'number' ? t : s[t];
const vTotal = s => s.terms.reduce((a, t) => a + tv(s, t), 0);
const exprText = s => {
  const c = {}, parts = []; let k = 0;
  for (const t of s.terms) if (typeof t === 'number') k += t; else c[t] = (c[t] || 0) + 1;
  for (const [l, n] of Object.entries(c)) parts.push((n > 1 ? n : '') + l);
  if (k) parts.push(k);
  return parts.join(' + ');
};
const U_V = 19, X0_V = 110;
const varBoxes = {
  vb: '0 0 800 440',
  render(s) {
    let o = '', y = 26, hdl = '';
    const hi = s.hx ? s.terms.indexOf(s.hx) : -1;
    s.terms.forEach((t, k) => {
      const v = tv(s, t), w = v * U_V, fill = typeof t === 'number' ? TFILL.n : TFILL[t];
      o += `<text x="${X0_V - 16}" y="${y + 24}" class="val" style="text-anchor:end">${t}</text>`;
      o += `<rect x="${X0_V}" y="${y}" width="${w}" height="34" fill="${fill}" stroke="${INK}" stroke-width="2"/>`;
      for (let u = 1; u < v; u++) o += `<line x1="${X0_V + u * U_V}" y1="${y}" x2="${X0_V + u * U_V}" y2="${y + 34}" stroke="${INK}" stroke-opacity=".35" stroke-width="1"/>`;
      o += `<text x="${X0_V + w + (k === hi ? 28 : 12)}" y="${y + 24}" class="val" style="text-anchor:start">${v}</text>`;
      if (k === hi) hdl = handle(s.hx, X0_V + w, y + 17, fill, `the number inside ${s.hx}`, String(v));
      y += 44;
    });
    const yT = 292;
    o += `<text x="${X0_V - 16}" y="${yT + 24}" class="val" style="text-anchor:end">total</text>`;
    if (s.hide) o += `<text x="${X0_V + 8}" y="${yT + 24}" class="val" style="text-anchor:start">?</text>`;
    else {
      let run = 0;
      for (const t of s.terms) {
        const v = tv(s, t);
        o += `<rect x="${X0_V + run * U_V}" y="${yT}" width="${v * U_V}" height="34" fill="${typeof t === 'number' ? TFILL.n : TFILL[t]}" stroke="${INK}" stroke-width="2"/>`;
        run += v;
      }
      o += `<text x="${X0_V + run * U_V + 12}" y="${yT + 24}" class="val" style="text-anchor:start">${run}</text>`;
    }
    if (s.target != null)
      o += `<line x1="${X0_V + s.target * U_V}" y1="${yT - 12}" x2="${X0_V + s.target * U_V}" y2="${yT + 48}" stroke="#c8483b" stroke-width="3" stroke-dasharray="6 5"/>
            <text x="${X0_V + s.target * U_V}" y="${yT + 74}" class="lbl" fill="#c8483b">target ${s.target}</text>`;
    return o + hdl;
  },
  drag(id, pt) { return { [id]: clamp(Math.round((pt.x - X0_V) / U_V), 0, 10) }; },
  key(id, key, s) {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[key];
    return d ? { [id]: clamp(s[id] + d, 0, 10) } : null;
  },
};

const variablesLesson = {
  id: 'variables', part: 2, title: 'Variables', mins: 10, level: 'Beginner', engine: varBoxes,
  blurb: 'A letter is a box with a number inside. Write an expression with it, and the number inside decides the answer.',
  learn: ['A letter is a box that holds a number', '3x means 3 × x, three copies of the box', 'The same letter is the same number in one expression', 'A parameter is a variable that training sets'],
  base: { terms: ['x'], x: 4, y: 5, b: 1, hx: 'x', hide: false },
  stats: s => [['EXPRESSION', exprText(s)], ['x HOLDS', s.x],
    ...(s.terms.includes('y') ? [['y HOLDS', s.y]] : []), ...(s.terms.includes('b') ? [['b HOLDS', s.b]] : []),
    ['VALUE', s.hide ? '?' : vTotal(s)]],
  steps: [
    { t: 'A letter is a box', tag: 'IDEA', set: { terms: ['x'], x: 4 },
      body: `<p>In algebra we write a letter such as <b>x</b> for a number we do not know yet, or a number that can change. The letter is called a <b>variable</b>.</p><p>Think of x as a box. The number inside is its value. The green bar shows 4 small squares, so the box holds 4.</p><p>Drag the knob. The box now holds a different number.</p>`,
      key: 'A variable is a name for a number. The number inside can change.', changed: ['A green bar: the number inside x', 'A knob you can drag'] },
    { t: 'Put 7 in the box', tag: 'TRY IT', set: { terms: ['x'], x: 2 }, goal: s => s.x === 7, sol: { x: 7 }, goalText: 'Make x hold 7.',
      body: `<p>Drag the knob until the number next to the bar says 7. Count the small squares if you like.</p>` },
    { t: 'Three boxes and a two', tag: 'IDEA', set: { terms: ['x', 'x', 'x', 2], x: 4 },
      body: `<p>Now we make a bigger answer from x. Three green bars, then one orange bar of 2: <b>3x + 2</b>.</p><p>The 3 in front of the x means 3 × x, three copies of the box. We do not write the × between a number and a letter. The 2 has no letter, so it never changes.</p><p>With x = 4 the total is 3 × 4 + 2 = 14. Drag x and watch the total.</p>`,
      key: 'Writing a number next to a letter means multiply: 3x is 3 × x.', changed: ['Three green bars: three copies of x', 'One orange bar: the fixed number 2', 'A total bar at the bottom'] },
    { t: 'What is 3x + 2 when x = 5?', tag: 'PREDICT', set: { terms: ['x', 'x', 'x', 2], x: 5, hx: null, hide: true },
      body: `<p>The box x holds 5. Work out the value of 3x + 2 before the total appears.</p>`,
      predict: { options: ['35', '17', '10'], answer: 1, reveal: { hide: false },
        why: '3x means 3 × 5 = 15. Then add 2 to get 17. Writing 3 and 5 side by side does not make 35. Adding 3 + 5 + 2 = 10 forgets to multiply.' } },
    { t: 'Reach a total of 20', tag: 'TRY IT', set: { terms: ['x', 'x', 'x', 2], x: 2 }, goal: s => vTotal(s) === 20, sol: { x: 6 }, goalText: 'Choose x so that 3x + 2 is 20.',
      body: `<p>Work backwards. The total must be 20, and 2 of it is the orange bar. How much is left for the three green bars? Then drag x.</p>` },
    { t: 'One letter, one number', tag: 'IDEA', set: { terms: ['x', 'x', 'y'], x: 3, y: 5 }, controls: [['y', 'y holds', 0, 10]],
      body: `<p>Here are two letters: <b>2x + y</b>. Drag x. Both green bars change together, because they are the same box.</p><p>The letter y is a different box. Move its slider and only the blue bar changes. It may hold the same number as x, or a different one.</p>`,
      key: 'In one expression, the same letter always holds the same number.', changed: ['A blue bar for y, with its own slider'] },
    { t: 'What happens when x grows?', tag: 'PREDICT', set: { terms: ['x', 'x', 1], x: 3, hx: null },
      body: `<p>The expression is 2x + 1. With x = 3 the total is 7. Now x changes from 3 to 4.</p><p>By how much does the total grow?</p>`,
      predict: { options: ['1', '2', '3'], answer: 1, reveal: { x: 4 },
        why: 'The letter x appears twice. When x grows by 1, each green bar grows by 1, so the total grows by 2: from 7 to 9.' } },
    { t: 'A parameter', tag: 'IDEA', set: { terms: ['x', 'x', 'b'], x: 3, b: 1, hx: null }, controls: [['b', 'b holds', 0, 10]],
      body: `<p>A tiny model can be written as output = 2x + b. The input x comes from outside, and here it is 3. The letter b is a <b>parameter</b>: a number inside the model that training is allowed to change.</p><p>Move b and watch the output change. Real models have millions of parameters, and training sets all of them.</p>`,
      key: 'A parameter is a variable that training sets, so that the output gets close to the right answer.', changed: ['A purple bar for b, with a slider'] },
    { t: 'Train b by hand', tag: 'TRY IT', set: { terms: ['x', 'x', 'b'], x: 3, b: 0, hx: null, target: 9 }, controls: [['b', 'b holds', 0, 10]],
      goal: s => 2 * s.x + s.b === 9, sol: { b: 3 }, goalText: 'Set b so the output reaches the red target of 9.',
      body: `<p>The right answer for the input x = 3 is 9. The dashed red line marks it.</p><p>Move b until the total bar ends on the line. Training does this too, with far more numbers and a computer doing the moving.</p>` },
    { t: 'Check yourself', tag: 'CHECK', set: { terms: ['x', 'x', 'x', 2], x: 4 },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const x = R(2, 9), a = R(2, 5), c = R(1, 9), x2 = R(2, 9), p = R(2, 6), q = R(2, 6);
        return [{ q: `x = ${x}. What is ${a}x + ${c}?`, a: a * x + c },
          { q: `${a}x + ${c} = ${a * x2 + c}. What is x?`, a: x2 },
          { q: `x = ${p} and y = ${q}. What is 3x + 2y?`, a: 3 * p + 2 * q }]; } },
  ],
};

/* =====================================================================
   2. EQUATIONS AS A BALANCE: custom engine, a scale that tilts
   left pan: a boxes (x) + b units, right pan: c boxes + d units, x is the secret weight
   ===================================================================== */
const balSide = (k, u) => { const p = []; if (k) p.push(k === 1 ? 'x' : k + 'x'); if (u || !k) p.push(u); return p.join(' + '); };
const eqText = s => `${balSide(s.a, s.b)} = ${balSide(s.c, s.d)}`;
const wL = s => s.a * s.x + s.b, wR = s => s.c * s.x + s.d;
const balance = {
  vb: '0 0 800 440',
  render(s) {
    const th = clamp((wL(s) - wR(s)) * 4, -14, 14) * Math.PI / 180, PX = 400, PY = 170, Lh = 250;
    const lx = PX - Lh * Math.cos(th), ly = PY + Lh * Math.sin(th), rx = PX + Lh * Math.cos(th), ry = PY - Lh * Math.sin(th);
    let o = `<polygon points="${PX},${PY} ${PX - 40},400 ${PX + 40},400" fill="#e3d5bf" stroke="${INK}" stroke-width="2.5"/>
             <rect x="${PX - 90}" y="400" width="180" height="14" rx="4" fill="#e3d5bf" stroke="${INK}" stroke-width="2.5"/>`;
    const pan = (cx, cy, k, u) => {
      const ys = cy + 120, x0 = cx - 136;
      let p = `<path d="M${cx} ${cy}L${cx - 140} ${ys}M${cx} ${cy}L${cx + 140} ${ys}" stroke="${INK}" stroke-width="2" fill="none"/>
               <rect x="${cx - 140}" y="${ys}" width="280" height="12" rx="4" fill="#e3d5bf" stroke="${INK}" stroke-width="2.5"/>`;
      for (let i = 0; i < k; i++)
        p += `<rect x="${x0 + i * 54}" y="${ys - 50}" width="50" height="50" rx="5" fill="#b9dba0" stroke="${INK}" stroke-width="2.5"/>
              <text x="${x0 + i * 54 + 25}" y="${ys - 18}" class="val">x</text>`;
      const ux = x0 + k * 54 + (k ? 6 : 0);
      for (let i = 0; i < u; i++)
        p += `<rect x="${ux + (i % 5) * 22}" y="${ys - 21 - Math.floor(i / 5) * 22}" width="20" height="20" rx="3" fill="#f3c88d" stroke="${INK}" stroke-width="2"/>`;
      return p;
    };
    o += pan(lx, ly, s.a, s.b) + pan(rx, ry, s.c, s.d);
    o += `<line x1="${lx}" y1="${ly}" x2="${rx}" y2="${ry}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
          <circle cx="${PX}" cy="${PY}" r="11" fill="#fbf6ee" stroke="${INK}" stroke-width="3"/>`;
    return o;
  },
};
const takeBoth = ['Take 1 from both sides', s => s.b > 0 && s.d > 0 ? { b: s.b - 1, d: s.d - 1 } : {}];
const addBoth = ['Add 1 to both sides', s => s.b < 11 && s.d < 13 ? { b: s.b + 1, d: s.d + 1 } : {}];
const halveBoth = ['Halve both sides', s => [s.a, s.b, s.c, s.d].every(v => v % 2 === 0) ? { a: s.a / 2, b: s.b / 2, c: s.c / 2, d: s.d / 2 } : {}];

const equationsLesson = {
  id: 'equations', part: 2, title: 'Equations as a Balance', mins: 10, level: 'Beginner', engine: balance,
  blurb: 'An equation is a scale that is level. Do the same thing to both sides and it stays level. That is how you find the unknown.',
  learn: ['An equation says two sides weigh the same', 'Do the same to both sides and the balance holds', 'Undo what sticks to x, one step at a time', 'Training aims for a balance too'],
  base: { a: 2, b: 3, c: 0, d: 11, x: 4 },
  stats: s => [['EQUATION', eqText(s)], ['SCALE', wL(s) === wR(s) ? 'level' : wL(s) > wR(s) ? 'left side heavier' : 'right side heavier']],
  steps: [
    { t: 'A level scale', tag: 'IDEA',
      body: `<p>This scale is level. On the left: two green boxes and three orange cubes. On the right: eleven orange cubes.</p><p>Each orange cube weighs 1. The green boxes all weigh the same, but we do not know how much. We call that weight <b>x</b>.</p><p>The scale is level, so both sides weigh the same. We write that as <b>2x + 3 = 11</b>. The equals sign says "level".</p>`,
      key: 'An equation is a scale that is level: both sides weigh the same.', changed: ['Green boxes of unknown weight x', 'Orange cubes of weight 1'] },
    { t: 'Break the balance', tag: 'TRY IT', actions: [['Take 1 from the left side only', s => s.b > 0 ? { b: s.b - 1 } : {}], ['Put 1 back on the left side', s => s.b < 11 ? { b: s.b + 1 } : {}]],
      goal: s => wL(s) !== wR(s), sol: { b: 2 }, goalText: 'Change only the left side and make the scale tilt.',
      body: `<p>Use the buttons. Take one cube from the left side only. Watch the beam tilt toward the heavier side.</p><p>The equals sign was true only while both sides stayed equal.</p>` },
    { t: 'How heavy is one box?', tag: 'PREDICT',
      body: `<p>The scale shows 2x + 3 = 11. You cannot see the weight of x, but you can reason about it.</p><p>What does one green box weigh?</p>`,
      predict: { options: ['8', '4', '5.5'], answer: 1, reveal: { a: 1, b: 0, c: 0, d: 4 },
        why: 'Two boxes plus 3 weigh 11, so two boxes weigh 11 − 3 = 8. One box weighs half of 8, which is 4. The answer 8 forgets to share between two boxes. The answer 5.5 halves 11 before taking away the 3.' } },
    { t: 'Do the same to both sides', tag: 'IDEA', actions: [takeBoth, addBoth],
      body: `<p>Here is the rule that solves every equation: <b>whatever you do to one side, do to the other.</b></p><p>Press "Take 1 from both sides". The scale stays level every time. Press "Add 1 to both sides" and it stays level again.</p><p>The equation changes shape, but the unknown x keeps its weight.</p>`,
      key: 'Do the same to both sides and the balance holds.', changed: ['Buttons that act on both sides at once'] },
    { t: 'Remove the 3', tag: 'TRY IT', actions: [takeBoth, addBoth], goal: s => s.b === 0 && s.d === 8, sol: { b: 0, d: 8 }, goalText: 'Take cubes from both sides until the left side has no loose cubes.',
      body: `<p>You want the boxes alone on the left. The 3 loose cubes are in the way. Take them away from both sides, one step at a time.</p>` },
    { t: 'Share it out', tag: 'IDEA', set: { a: 2, b: 0, c: 0, d: 8 }, actions: [halveBoth, ['Put it back', () => ({ a: 2, b: 0, c: 0, d: 8 })]],
      body: `<p>Now two boxes weigh the same as eight cubes. Halve both sides: one box on the left, four cubes on the right.</p><p>So <b>x = 4</b>. Check it in the first scale: 2 × 4 + 3 = 11. It is level.</p>`,
      key: 'To solve, undo what sticks to x one step at a time, and do each step to both sides.', changed: ['A button that halves both sides'] },
    { t: 'Solve 2x + 5 = 13', tag: 'TRY IT', set: { a: 2, b: 5, c: 0, d: 13 }, actions: [takeBoth, addBoth, halveBoth, ['Start again', () => ({ a: 2, b: 5, c: 0, d: 13 })]],
      goal: s => s.a === 1 && s.b === 0, sol: { a: 1, b: 0, c: 0, d: 4 }, goalText: 'Leave one box alone on the left side.',
      body: `<p>Same idea, new numbers. First remove the loose cubes from both sides. Then halve both sides.</p><p>When one box stands alone, the right side tells you its weight.</p>` },
    { t: 'Solve 3x + 1 = 13', tag: 'PREDICT', set: { a: 3, b: 1, c: 0, d: 13 },
      body: `<p>Three boxes and one cube on the left, thirteen cubes on the right.</p><p>What does one box weigh?</p>`,
      predict: { options: ['12', '4', '14'], answer: 1, reveal: { a: 1, b: 0, c: 0, d: 4 },
        why: 'Take 1 from both sides: three boxes weigh 12. Share between three boxes: each weighs 12 ÷ 3 = 4. The answer 12 forgets to share. The answer 14 added the 1 instead of taking it away.' } },
    { t: 'Training chases a level scale', tag: 'IDEA', set: { a: 1, b: 0, c: 0, d: 3 }, actions: [['Add 1 to the right side', s => s.d < 13 ? { d: s.d + 1 } : {}], ['Take 1 from the right side', s => s.d > 0 ? { d: s.d - 1 } : {}]],
      body: `<p>A model has the same kind of scale. On one pan is the answer the model gave. On the other is the right answer. The <b>loss</b> measures how far the beam tilts.</p><p>Training changes the model's parameters, step by step, until the scale is nearly level. Try it here: change the right side until it matches the box.</p>`,
      key: 'The loss is how far the scale tilts. Training works to level it.', changed: ['The right side can now be moved a step at a time'] },
    { t: 'Check yourself', tag: 'CHECK',
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const x0 = R(2, 9), a = R(2, 5), b = R(1, 9), x1 = R(2, 9), a1 = R(2, 6), b1 = R(1, 3), x2 = R(2, 6), a2 = R(2, 4), b2 = R(1, 8);
        return [{ q: `${a}x + ${b} = ${a * x0 + b}. What is x?`, a: x0 },
          { q: `${a1}x − ${b1} = ${a1 * x1 - b1}. What is x? (Add ${b1} to both sides first.)`, a: x1 },
          { q: `${a2}x + ${b2} = x + ${(a2 - 1) * x2 + b2}. What is x? (Take one x from both sides first.)`, a: x2 }]; } },
  ],
};

/* =====================================================================
   3. GRAPHS
   ===================================================================== */
const gf = (x, s) => s.rule === 'sq' ? x * x : 2 * x + 1;
const gHandle = { p: { id: 'p', c: 'g', name: 'point' }, a: { id: 'a', c: 'g', on: gf, name: 'point on the rule' } };
const graphsLesson = {
  id: 'graphs', part: 2, title: 'Graphs', mins: 9, level: 'Beginner', engine: 'plot',
  blurb: 'A graph is a picture of a rule. Every point is a pair of numbers, and a rule makes a whole line of them.',
  learn: ['A point is a pair (x, y): across, then up', 'A rule turns each x into a y', 'The points of a rule make a line or a curve', 'A graph shows the shape of a rule at a glance'],
  base: { x: [0, 8], y: [0, 8], snap: 1, px: 3, py: 2, ax: 0, n: 1, mode: 'pt', rule: 'line', handles: [gHandle.p],
    draw: s => {
      const d = { curves: [], dots: [], segs: [], texts: [] };
      if (s.mode === 'pt') {
        const [qx, qy] = s.fixp ? [4, 1] : [s.px, s.py];
        d.segs.push([qx, 0, qx, qy, 'mut', { dash: true }], [0, qy, qx, qy, 'mut', { dash: true }]);
        if (s.fixp) d.dots.push([4, 1, 'g', '(4, 1)']);
        if (s.q2) { d.segs.push([1, 0, 1, 4, 'o', { dash: true }], [0, 4, 1, 4, 'o', { dash: true }]); d.dots.push([1, 4, 'o', '(1, 4)']); }
      }
      if (s.mode === 'table') {
        for (let k = 0; k < s.n; k++) d.dots.push([k, 2 * k + 1, 'b', `(${k}, ${2 * k + 1})`]);
        d.texts.push([0.7, 12.2, 'x → y', 'ink']);
        for (let k = 0; k < s.n; k++) d.texts.push([0.7, 11.2 - k * 0.9, `${k} → ${2 * k + 1}`, 'b']);
      }
      if (s.mode === 'line') {
        d.curves.push({ f: x => 2 * x + 1, c: 'b', w: 4 });
        for (let k = 0; k < 5; k++) d.dots.push([k, 2 * k + 1, 'b']);
        d.dots.push([1.5, 4, 'o', '(1.5, 4)']);
      }
      if (s.mode === 'ride') {
        d.curves.push({ f: gf, c: 'b', w: 4 });
        const y = gf(s.ax, s);
        d.segs.push([s.ax, 0, s.ax, y, 'mut', { dash: true }], [0, y, s.ax, y, 'mut', { dash: true }]);
      }
      if (s.mode === 'sqshow') {
        d.segs.push([0, 0, 3, 9, 'mut', { dash: true }]);
        d.curves.push({ f: x => x * x, c: 'b', w: 4 });
        for (let k = 0; k < 4; k++) d.dots.push([k, k * k, 'b', `(${k}, ${k * k})`]);
      }
      return d;
    } },
  fix: s => { if (s.mode === 'ride') s.ax = clamp(s.ax, 0, s.rule === 'sq' ? 3 : 5); },
  stats: s => {
    if (s.mode === 'pt') { const [qx, qy] = s.fixp ? [4, 1] : [s.px, s.py]; return [['ACROSS (x)', fmt(qx)], ['UP (y)', fmt(qy)], ['THE PAIR', `(${fmt(qx)}, ${fmt(qy)})`]]; }
    if (s.mode === 'table') return [['RULE', 'y = 2x + 1'], ['POINTS PLOTTED', s.n]];
    if (s.mode === 'line') return [['RULE', 'y = 2x + 1'], ['ORANGE POINT', '2 × 1.5 + 1 = 4']];
    if (s.mode === 'ride') return [['x', fmt(s.ax)], ['y', fmt(gf(s.ax, s))], ['RULE', s.rule === 'sq' ? 'y = x × x' : 'y = 2x + 1']];
    return [['RULE', 'y = x × x']];
  },
  steps: [
    { t: 'A point is a pair', tag: 'IDEA', set: { mode: 'pt', px: 3, py: 2, handles: [gHandle.p] },
      body: `<p>A graph has two number lines that cross. The one going <b>across</b> is x. The one going <b>up</b> is y.</p><p>A point is then a <b>pair</b> of numbers: how far across, then how far up. The green point is 3 across and 2 up, written (3, 2).</p><p>Drag it and read the pair at the top.</p>`,
      key: 'A point is a pair (x, y): go across by x, then up by y.', changed: ['Dashed lines from the point to each axis'] },
    { t: 'Find (5, 3)', tag: 'TRY IT', set: { mode: 'pt', px: 1, py: 1, handles: [gHandle.p] }, goal: s => s.px === 5 && s.py === 3, sol: { px: 5, py: 3 }, goalText: 'Put the point at (5, 3).',
      body: `<p>Across 5, then up 3. The order matters: the first number is always across.</p>` },
    { t: 'Where is (1, 4)?', tag: 'PREDICT', set: { mode: 'pt', fixp: true, handles: [] },
      body: `<p>The green point is (4, 1). Now think about the pair (1, 4), with the numbers in the other order.</p><p>Where does that point sit?</p>`,
      predict: { options: ['In the same place', 'Further left and higher up', 'Further right and lower down'], answer: 1, reveal: { q2: true },
        why: 'The first number is across and the second is up. For (1, 4) you go across 1 and up 4: left of the green point and higher. (4, 1) and (1, 4) are different places.' } },
    { t: 'A rule makes a table', tag: 'IDEA', set: { mode: 'table', n: 1, x: [-0.5, 5.5], y: [0, 13], handles: [] }, actions: [['Add the next point', s => ({ n: Math.min(5, s.n + 1) })], ['Start again', () => ({ n: 1 })]],
      body: `<p>A <b>rule</b> tells you y when you know x. Take the rule y = 2x + 1: double x, then add 1.</p><p>x = 0 gives y = 1. x = 1 gives y = 3. Press the button to build the table. Each row of the table is one point on the graph.</p>`,
      key: 'A rule turns each x into a y. Each pair is a point.', changed: ['A table in the corner', 'One blue point for each row'] },
    { t: 'The points make a line', tag: 'IDEA', set: { mode: 'line', x: [-0.5, 5.5], y: [0, 13], handles: [] },
      body: `<p>Five points all sit on one straight line. Join them.</p><p>The line also holds points between the ones in the table. The orange point is x = 1.5. The rule gives y = 2 × 1.5 + 1 = 4, and the line passes through (1.5, 4).</p><p>Every point on the line obeys the rule, and every point that obeys the rule is on the line.</p>`,
      key: 'A graph is a picture of a rule: every point on it obeys the rule.', changed: ['The blue line through the points', 'An orange point between two table rows'] },
    { t: 'Ride the rule to y = 7', tag: 'TRY IT', set: { mode: 'ride', rule: 'line', x: [-0.5, 5.5], y: [0, 13], ax: 0, handles: [gHandle.a] }, goal: s => gf(s.ax, s) === 7, sol: { ax: 3 }, goalText: 'Slide the point along the line until y is 7.',
      body: `<p>The point can only move along the line, so it always obeys the rule. Slide it, and read x and y at the top.</p><p>Which x gives y = 7?</p>` },
    { t: 'Is the graph a line?', tag: 'PREDICT', set: { mode: 'sqpred', x: [-0.5, 4.5], y: [0, 10], handles: [] },
      body: `<p>Here is another rule: y = x × x. It gives the points (0, 0), (1, 1), (2, 4) and (3, 9).</p><p>Will these points line up on a straight line?</p>`,
      predict: { options: ['Yes, they line up', 'No, the climb gets steeper', 'No, the climb gets flatter'], answer: 1, reveal: { mode: 'sqshow' },
        why: 'From (0, 0) to (1, 1) the graph rises 1. From (2, 4) to (3, 9) it rises 5. The climb keeps getting steeper, so the points bend upward away from the dashed straight line. Different rules make different shapes.' } },
    { t: 'What models do with graphs', tag: 'IDEA', set: { mode: 'ride', rule: 'sq', x: [-0.5, 4.5], y: [0, 10], snap: 0.5, ax: 1, handles: [gHandle.a] },
      body: `<p>A model is a rule too: numbers go in, a number comes out. Plot the rule and you see its shape at a glance.</p><p>Slide the point along this curve. For each x there is exactly one y. Models also plot the error against one setting to see which way to turn it. You will meet that curve soon.</p>`,
      key: 'A graph shows how the output of a rule changes as the input changes.', changed: ['A curve, not a line'] },
    { t: 'Check yourself', tag: 'CHECK', set: { mode: 'line', x: [-0.5, 5.5], y: [0, 13], handles: [] },
      body: `<p>Three fresh questions. Use the rule to make the numbers. Two right and the lesson is done.</p>`,
      quiz: () => { const a = R(2, 5), b = R(1, 6), x = R(1, 6), x0 = R(2, 7), s = R(3, 6), k = R(1, 4);
        return [{ q: `The rule is y = ${a}x + ${b}. When x = ${x}, what is y?`, a: a * x + b },
          { q: `The rule is y = ${a}x + ${b}. When y = ${a * x0 + b}, what is x?`, a: x0 },
          { q: `The rule is y = x × x − ${k}. When x = ${s}, what is y?`, a: s * s - k }]; } },
  ],
};

/* =====================================================================
   4. LINES AND SLOPE
   ===================================================================== */
const ruleText = (m, c) => {
  const mt = m === 0 ? '' : m === 1 ? 'x' : m === -1 ? '−x' : fmt(m) + 'x';
  if (!mt) return 'y = ' + fmt(c);
  return c === 0 ? 'y = ' + mt : `y = ${mt} ${c < 0 ? '−' : '+'} ${fmt(Math.abs(c))}`;
};
const lsHandles = [{ id: 'p', c: 'b', name: 'first point' }, { id: 'q', c: 'b', name: 'second point' }];
const slopeOf = s => s.qx === s.px ? null : (s.qy - s.py) / (s.qx - s.px);
const linesLesson = {
  id: 'lines-slope', part: 2, title: 'Lines and Slope', mins: 10, level: 'Beginner', engine: 'plot',
  blurb: 'Every straight line has two numbers: how steep it is and where it starts. Read them off the picture.',
  learn: ['Slope is how far a line goes up for one step across', 'The number c is where the line crosses the y axis', 'A negative slope goes down as you move right', 'Slope = rise ÷ run from any two points'],
  base: { x: [-10, 10], square: true, snap: 1, m: 2, c: 0, mode: 'mc', px: -2, py: -1, qx: 2, qy: 2, handles: [],
    draw: s => {
      const d = { curves: [], dots: [], segs: [], texts: [] };
      if (s.mode === 'mc') {
        d.curves.push({ f: x => s.m * x + s.c, c: 'b', w: 4 });
        if (s.tri) {
          d.segs.push([0, s.c, 1, s.c, 'g', { w: 5 }], [1, s.c, 1, s.c + s.m, 'o', { w: 5 }]);
          d.texts.push([0.5, s.c + (s.m >= 0 ? -0.7 : 0.6), 'run 1', 'g'], [2.4, s.c + s.m / 2, 'rise ' + fmt(s.m), 'o']);
        }
        if (s.showC) d.dots.push([0, s.c, 'p', 'c = ' + fmt(s.c)]);
      } else {
        const m = slopeOf(s);
        if (m === null) d.segs.push([s.px, -6, s.px, 6, 'b', { w: 4 }]);
        else d.curves.push({ f: x => s.py + m * (x - s.px), c: 'b', w: 4 });
        if (s.tri && m !== null) {
          d.segs.push([s.px, s.py, s.qx, s.py, 'g', { w: 5 }], [s.qx, s.py, s.qx, s.qy, 'o', { w: 5 }]);
          d.texts.push([(s.px + s.qx) / 2, s.py + (s.qy >= s.py ? -0.7 : 0.6), 'run ' + fmt(s.qx - s.px), 'g'], [s.qx + (s.qx >= s.px ? 1.8 : -1.8), (s.py + s.qy) / 2, 'rise ' + fmt(s.qy - s.py), 'o']);
        }
        if (s.dotsOnly) d.dots.push([s.px, s.py, 'b'], [s.qx, s.qy, 'b']);
        if (s.data) for (const [x, y] of [[-3, -2], [-1, 0], [1, 1], [3, 3]]) d.dots.push([x, y, 'o']);
      }
      if (s.mode === 'mc' && s.data) for (const [x, y] of [[-3, -2], [-1, 0], [1, 1], [3, 3]]) d.dots.push([x, y, 'o']);
      return d;
    } },
  stats: s => {
    if (s.mode === 'mc') return [['SLOPE m', fmt(s.m)], ['CROSSES y AXIS AT c', fmt(s.c)], ['RULE', ruleText(s.m, s.c)]];
    const m = slopeOf(s);
    return [['RISE', s.hide ? '?' : fmt(s.qy - s.py)], ['RUN', s.hide ? '?' : fmt(s.qx - s.px)], ['SLOPE', s.hide || m === null ? (s.hide ? '?' : '—') : fmt(m)]];
  },
  steps: [
    { t: 'How steep is a line?', tag: 'IDEA', set: { mode: 'mc', m: 1, c: 0, tri: true }, controls: [['m', 'slope m', 0, 3, 0.5]],
      body: `<p>A straight line follows a rule of the form <b>y = m x + c</b>. Two numbers, m and c, decide everything. For now c is 0.</p><p>Stand on the line and take one step to the right. That step is the green <b>run</b>, always 1. Now look at how far the line goes up. That is the orange <b>rise</b>.</p><p>The rise for one step across is called the <b>slope</b>, and it is the number m. Move the slider.</p>`,
      key: 'Slope is how far the line goes up for one step across.', changed: ['Green step: run 1', 'Orange step: the rise, which equals m'] },
    { t: 'Make a slope of 2', tag: 'TRY IT', set: { mode: 'mc', m: 1, c: 0, tri: true }, controls: [['m', 'slope m', 0, 3, 0.5]], goal: s => s.m === 2, sol: { m: 2 }, goalText: 'Make the orange rise equal 2.',
      body: `<p>A bigger slope means a steeper line. A slope of 0 is a flat line.</p>` },
    { t: 'Going downhill', tag: 'PREDICT', set: { mode: 'mc', m: -1, c: 0 },
      body: `<p>This line goes down as you move to the right. Each step across takes it one step down.</p><p>What is its slope?</p>`,
      predict: { options: ['1', '−1', '0'], answer: 1, reveal: { tri: true },
        why: 'One step across gives a rise of −1, because the line goes down. A negative slope means the line falls as you move right. The slope 1 would climb, and the slope 0 would stay flat.' } },
    { t: 'Where the line starts', tag: 'IDEA', set: { mode: 'mc', m: 1, c: 1, tri: true, showC: true }, controls: [['c', 'start c', -2, 2, 1]],
      body: `<p>The other number, <b>c</b>, is where the line crosses the vertical axis. That is the place where x = 0, because m × 0 is 0 and only c is left.</p><p>Move the slider. The whole line slides up or down, and its steepness does not change.</p>`,
      key: 'c is the height of the line at x = 0, where it crosses the y axis.', changed: ['A purple point on the y axis showing c'] },
    { t: 'Build y = 2x − 1', tag: 'TRY IT', set: { mode: 'mc', m: 1, c: 0, tri: true, showC: true }, controls: [['m', 'slope m', -2, 2, 0.5], ['c', 'start c', -2, 2, 1]],
      goal: s => s.m === 2 && s.c === -1, sol: { m: 2, c: -1 }, goalText: 'Make the rule read y = 2x − 1.',
      body: `<p>You need a slope of 2 and a start of −1. Watch the rule at the top change as you move the sliders.</p>` },
    { t: 'Slope from two points', tag: 'IDEA', set: { mode: 'pts', tri: true, px: -2, py: -1, qx: 2, qy: 2, handles: lsHandles },
      body: `<p>You do not need the rule to find a slope. Any two points on the line are enough.</p><p>The <b>run</b> is how far you go across, from the first point to the second. The <b>rise</b> is how far you go up. Then <b>slope = rise ÷ run</b>.</p><p>Here the run is 4 and the rise is 3, so the slope is 3 ÷ 4 = 0.75. Drag the points. If the second point is lower than the first, the rise is negative.</p>`,
      key: 'Slope = rise ÷ run, from any two points on the line.', changed: ['Two draggable points', 'A triangle with the run and the rise'] },
    { t: 'Predict the slope', tag: 'PREDICT', set: { mode: 'pts', px: -2, py: -3, qx: 2, qy: 3, dotsOnly: true, hide: true },
      body: `<p>The line passes through (−2, −3) and (2, 3).</p><p>What is its slope?</p>`,
      predict: { options: ['1.5', '0.67', '6'], answer: 0, reveal: { tri: true, hide: false },
        why: 'The run is 2 − (−2) = 4. The rise is 3 − (−3) = 6. The slope is 6 ÷ 4 = 1.5. The answer 0.67 turns the fraction upside down. The answer 6 is the rise alone.' } },
    { t: 'A slope of −1', tag: 'TRY IT', set: { mode: 'pts', tri: true, px: -2, py: 2, qx: 2, qy: 2, handles: lsHandles },
      goal: s => slopeOf(s) === -1, sol: { qy: -2 }, goalText: 'Drag a point so the slope is −1.',
      body: `<p>Right now the line is flat. Move one point until the rise is the same size as the run, but downward.</p>` },
    { t: 'The simplest model', tag: 'IDEA', set: { mode: 'mc', m: 1, c: 0, data: true, tri: true, showC: true }, controls: [['m', 'slope m', -2, 2, 0.5], ['c', 'start c', -2, 2, 1]],
      body: `<p>The simplest model has one input x and one output y: output = m × input + c. In a model, m is called the <b>weight</b> and c the <b>bias</b>.</p><p>The orange dots are data. Training moves m and c until the line passes close to the dots. Big models do the same with millions of numbers.</p>`,
      key: 'A line is the simplest model: two numbers, a slope and a start, that training can set.', changed: ['Orange dots: data the line should follow'] },
    { t: 'Check yourself', tag: 'CHECK', set: { mode: 'mc', m: 2, c: 1, tri: true, showC: true },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const m = [-3, -2, -1, 1, 2, 3][R(0, 5)], dx = R(1, 4), x1 = R(-3, 2), y1 = R(-3, 3), mm = R(2, 5), c = R(1, 6), X = R(2, 6), k = R(2, 5), D = R(2, 5);
        return [{ q: `A line passes through (${x1}, ${y1}) and (${x1 + dx}, ${y1 + m * dx}). What is its slope?`, a: m },
          { q: `The rule is y = ${mm}x + ${c}. When x = ${X}, what is y?`, a: mm * X + c },
          { q: `A line rises ${k * D} over a run of ${D}. What is its slope?`, a: k }]; } },
  ],
};

/* =====================================================================
   5. QUADRATICS
   ===================================================================== */
const qf = (x, s) => s.a * x * x + s.b * x + s.c;
const qText = s => {
  let t = '';
  const add = (v, sym) => {
    if (v === 0) return;
    const mag = Math.abs(v), body = mag === 1 && sym ? sym : fmt(mag) + sym;
    t += t ? (v < 0 ? ' − ' : ' + ') + body : (v < 0 ? '−' : '') + body;
  };
  add(s.a, 'x²'); add(s.b, 'x'); add(s.c, '');
  return 'y = ' + (t || '0');
};
const qRoots = s => {
  if (s.a === 0) return [];
  const disc = s.b * s.b - 4 * s.a * s.c;
  if (disc < 0) return [];
  if (disc === 0) return [-s.b / (2 * s.a)];
  const r = Math.sqrt(disc);
  return [(-s.b - r) / (2 * s.a), (-s.b + r) / (2 * s.a)].sort((p, q) => p - q);
};
const qHandle = { id: 'p', c: 'g', on: qf, name: 'point on the curve' };
const quadraticsLesson = {
  id: 'quadratics', part: 2, title: 'Quadratics', mins: 10, level: 'Beginner', engine: 'plot',
  blurb: 'Put x times x in a rule and the line bends into a bowl. Three numbers control its shape.',
  learn: ['x² means x × x, and its graph is a bowl', 'a flips the bowl and makes it wider or narrower', 'c lifts it, b slides it, and the lowest point is the vertex', 'Roots are where the bowl crosses zero: two, one or none', 'Loss curves look like bowls'],
  base: { x: [-6, 6], y: [-8, 10], snap: 1, a: 1, b: 0, c: 0, px: 2, handles: [], pl: -3, ph: 3,
    draw: s => {
      const d = { curves: [], dots: [], segs: [], texts: [] };
      if (!s.hidden) d.curves.push({ f: qf, c: 'b', w: 4 });
      if (s.showV && s.a !== 0) { const vx = -s.b / (2 * s.a); d.dots.push([vx, qf(vx, s), 'p', s.vlabel || 'vertex']); }
      if (s.showR && !s.hidden) for (const r of qRoots(s)) d.dots.push([r, 0, 'r', 'root']);
      return d;
    } },
  fix: s => { s.px = clamp(s.px, s.pl, s.ph); },
  stats: s => {
    const o = [['RULE', qText(s)]];
    if (s.handles.length) o.push(['POINT', `(${fmt(s.px)}, ${fmt(qf(s.px, s))})`]);
    if (s.showV && s.a !== 0) { const vx = -s.b / (2 * s.a); o.push(['VERTEX', `(${fmt(vx)}, ${fmt(qf(vx, s))})`]); }
    if (s.showR) { const r = qRoots(s); o.push(['ROOTS', s.hidden ? '?' : r.length === 0 ? 'none' : r.map(v => 'x = ' + fmt(v)).join(' and ')]); }
    return o;
  },
  steps: [
    { t: 'A bowl from x × x', tag: 'IDEA', set: { handles: [qHandle], px: 2 },
      body: `<p>Take the rule y = x × x, written <b>y = x²</b> and read "x squared". It gives y = 4 at x = 2 and y = 9 at x = 3.</p><p>Its graph is a bowl. It is the same on both sides of the vertical axis, because a negative number times itself is positive: (−3) × (−3) = 9.</p><p>Slide the point and watch y.</p>`,
      key: 'x² means x × x. Its graph is a bowl.', changed: ['A blue bowl', 'A green point that rides on it'] },
    { t: 'Two places where y = 9', tag: 'TRY IT', set: { handles: [qHandle], px: 0 }, goal: s => qf(s.px, s) === 9, sol: { px: 3 }, goalText: 'Slide the point to a place where y is 9.',
      body: `<p>You will find two such places, one on each side of the axis. Find either one.</p>` },
    { t: 'A minus sign in front', tag: 'PREDICT', set: { handles: [] },
      body: `<p>This is y = x², the bowl that opens upward. Now put a minus sign in front: y = −x².</p><p>What happens to the bowl?</p>`,
      predict: { options: ['It flips upside down', 'It slides down', 'It gets wider'], answer: 0, reveal: { a: -1 },
        why: 'Every y value changes sign. A point that was high becomes low, so the bowl turns upside down and opens downward. The vertex stays at (0, 0).' } },
    { t: 'The number a', tag: 'IDEA', set: { a: 1, handles: [] }, controls: [['a', 'a', -2, 2, 0.5]],
      body: `<p>The general rule is <b>y = a x² + b x + c</b>. It is called a <b>quadratic</b>. Here b and c are 0, so only a is left.</p><p>Move a. When a is positive the bowl opens up. When a is negative it opens down. The bigger the size of a, the narrower the bowl. At a = 0 the bowl is gone and only a flat line is left.</p>`,
      key: 'The sign of a sets the direction. The size of a sets how narrow the bowl is.', changed: ['A slider for a'] },
    { t: 'The lowest point', tag: 'IDEA', set: { a: 1, b: 0, c: 0, showV: true, handles: [] }, controls: [['b', 'b', -4, 4, 1], ['c', 'c', -4, 4, 1]],
      body: `<p>The bottom of the bowl has a name: the <b>vertex</b>. The purple point marks it.</p><p>Move c: the whole bowl goes up or down. Move b: the bowl slides sideways, and it also changes height.</p><p>With a = 1, the vertex is at x = −b ÷ 2. Check it against the readout at the top.</p>`,
      key: 'c lifts the bowl. When a = 1, the lowest point is at x = −b ÷ 2.', changed: ['A purple vertex point', 'Sliders for b and c'] },
    { t: 'Put the vertex at (2, −1)', tag: 'TRY IT', set: { a: 1, b: 0, c: 0, showV: true, handles: [] }, controls: [['b', 'b', -4, 4, 1], ['c', 'c', -4, 4, 1]],
      goal: s => s.b === -4 && s.c === 3, sol: { b: -4, c: 3 }, goalText: 'Move b and c until the vertex reads (2, −1).',
      body: `<p>First use the rule for x: you want −b ÷ 2 = 2. Then lift the bowl with c until the vertex height is −1.</p>` },
    { t: 'Crossing zero', tag: 'IDEA', set: { a: 1, b: 0, c: -4, showR: true, handles: [] }, controls: [['c', 'c', -4, 4, 1]],
      body: `<p>The horizontal axis is the line y = 0. A place where the curve meets it is called a <b>root</b>: an x that makes y = 0. Red points mark the roots.</p><p>Start with y = x² − 4. It has two roots, x = −2 and x = 2. Raise c. The roots come together, meet, and then disappear.</p>`,
      key: 'A bowl can cross zero twice, touch it once, or miss it.', changed: ['Red points at the roots'] },
    { t: 'How many roots?', tag: 'PREDICT', set: { a: 1, b: -2, c: 1, showR: true, hidden: true, handles: [] },
      body: `<p>The rule is y = x² − 2x + 1. The curve is hidden for now.</p><p>How many roots does it have?</p>`,
      predict: { options: ['Two', 'One', 'None'], answer: 1, reveal: { hidden: false },
        why: 'The vertex is at x = −b ÷ 2 = 1. There y = 1 − 2 + 1 = 0, so the lowest point sits exactly on the axis. The curve touches zero once and goes back up.' } },
    { t: 'Loss curves are bowls', tag: 'IDEA', set: { a: 0.5, b: -1, c: -1.5, showV: true, vlabel: 'lowest loss', handles: [qHandle], px: -2, pl: -3, ph: 4 },
      body: `<p>A model has a number called its <b>loss</b>: how wrong the model is. The loss depends on the model's parameters. For one parameter, the loss near its best value often looks like a bowl.</p><p>Treat the green point as the model's setting and its height as the loss. Training moves the point downhill toward the lowest point.</p>`,
      key: 'Near its best setting, a loss curve looks like a bowl. Training walks down the bowl.', changed: ['The green point is a model setting; its height is the loss'] },
    { t: 'Check yourself', tag: 'CHECK', set: { handles: [] },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const x = R(2, 6), c = R(1, 9), p = R(2, 6), h = R(1, 4), c3 = R(1, 9);
        return [{ q: `The rule is y = x² + ${c}. When x = ${x}, what is y?`, a: x * x + c },
          { q: `The rule is y = x² − ${p * p}. The positive root is x = ?`, a: p },
          { q: `For y = x² − ${2 * h}x + ${c3}, at what x is the lowest point? (Use x = −b ÷ 2.)`, a: h }]; } },
  ],
};

/* =====================================================================
   6. EXPONENTIALS
   ===================================================================== */
const ef = (x, s) => Math.pow(s.b, x);
const eHandle = { id: 'a', c: 'g', on: ef, name: 'point on the curve' };
const exponentialsLesson = {
  id: 'exponentials', part: 2, title: 'Exponentials', mins: 10, level: 'Core', engine: 'plot',
  blurb: 'Multiply again and again, and a number grows faster than any line. Multiply by a fraction and it shrinks without ever reaching zero.',
  learn: ['b^x means: start at 1 and multiply by b, x times', 'Above 1 the curve grows, below 1 it decays', 'A growing curve beats any straight line in the end', 'The curve never reaches zero'],
  base: { x: [-0.5, 5.5], y: [0, 36], snap: 1, b: 2, n: 1, mode: 'bars', handles: [], ax: 1, vx: 5, al: -1, ah: 5,
    draw: s => {
      const d = { curves: [], dots: [], segs: [], polys: [], texts: [] };
      if (s.mode === 'bars') for (let k = 0; k < s.n; k++) {
        const v = 2 ** k;
        d.polys.push([[[k - 0.3, 0], [k + 0.3, 0], [k + 0.3, v], [k - 0.3, v]], 'g']);
        d.dots.push([k, v, 'g', String(v)]);
      }
      if (s.mode === 'curve') {
        if (!s.hidden) d.curves.push({ f: ef, c: 'b', w: 4 });
        if (s.at0) d.dots.push([0, 1, 'ink', '(0, 1)']);
        if (s.mark) d.dots.push([...s.mark]);
        if (s.handles.length) { const y = ef(s.ax, s); d.segs.push([s.ax, 0, s.ax, y, 'mut', { dash: true }], [s.x[0], y, s.ax, y, 'mut', { dash: true }]); }
      }
      if (s.mode === 'vs') {
        d.curves.push({ f: x => 10 * x, c: 'o', w: 4 }, { f: x => 2 ** x, c: 'b', w: 4 });
        d.dots.push([s.vx, 10 * s.vx, 'o'], [s.vx, 2 ** s.vx, 'b']);
      }
      return d;
    } },
  fix: s => { s.ax = clamp(s.ax, s.al, s.ah); s.n = clamp(s.n, 1, 11); },
  stats: s => {
    if (s.mode === 'bars') return [['DOUBLINGS', s.n - 1], ['VALUE NOW', 2 ** (s.n - 1)]];
    if (s.mode === 'vs') return [['LINE 10x AT x = ' + s.vx, fmt(10 * s.vx)], ['CURVE 2<sup>x</sup> AT x = ' + s.vx, fmt(2 ** s.vx)]];
    const o = [['BASE b', fmt(s.b)]];
    if (s.handles.length) o.push(['x', fmt(s.ax)], ['y = b<sup>x</sup>', fmt(ef(s.ax, s))]);
    else o.push(['b<sup>2</sup>', s.hidden ? '?' : fmt(ef(2, s))], ['KIND', s.hidden ? '?' : s.b > 1 ? 'growth' : s.b < 1 ? 'decay' : 'flat']);
    return o;
  },
  steps: [
    { t: 'Doubling', tag: 'IDEA', set: { mode: 'bars', n: 1 }, actions: [['Double again', s => ({ n: Math.min(6, s.n + 1) })], ['Start over', () => ({ n: 1 })]],
      body: `<p>Start with 1. Each step, multiply by 2. After one step you have 2, then 4, then 8.</p><p>Press the button and watch the bars. Each bar is twice the one before. This is <b>repeated multiplying</b>.</p>`,
      key: 'Repeated multiplying: every step multiplies by the same number.', changed: ['A new green bar for each doubling'] },
    { t: 'After ten doublings', tag: 'PREDICT', set: { mode: 'bars', n: 6 },
      body: `<p>The bars show 1, 2, 4, 8, 16 and 32, after five doublings.</p><p>How big is the number after ten doublings?</p>`,
      predict: { options: ['20', '100', '1024'], answer: 2, reveal: { n: 11, x: [-0.5, 10.5], y: [0, 1100] },
        why: 'Each doubling doubles the last number: 32, 64, 128, 256, 512, 1024. If you add 2 each step you get 20, but the rule here is multiply. Repeated multiplying grows far faster than people expect.' } },
    { t: 'Powers', tag: 'IDEA', set: { mode: 'curve', b: 2, handles: [eHandle], ax: 3, x: [-1, 6], y: [0, 36], al: -1, ah: 5 },
      body: `<p>Joining the doubling gives a smooth curve. We write it <b>y = 2<sup>x</sup></b> and read "2 to the power x". It means: start at 1 and multiply by 2, x times.</p><p>So 2<sup>3</sup> = 2 × 2 × 2 = 8, and 2<sup>0</sup> = 1 because no doubling has happened. Going left divides by 2: 2<sup>−1</sup> is one half.</p>`,
      key: 'b^x means: start at 1 and multiply by b, x times.', changed: ['A smooth blue curve', 'A green point that rides on it'] },
    { t: 'Find 2^x = 16', tag: 'TRY IT', set: { mode: 'curve', b: 2, handles: [eHandle], ax: 1, x: [-1, 6], y: [0, 36], al: -1, ah: 5 }, goal: s => ef(s.ax, s) === 16, sol: { ax: 4 }, goalText: 'Slide the point to the height 16.',
      body: `<p>Slide the point until the dashed line is at height 16. Then read the power x.</p>` },
    { t: 'Growth and decay', tag: 'IDEA', set: { mode: 'curve', b: 2, at0: true, x: [-3, 4], y: [0, 10], handles: [] }, controls: [['b', 'base b', 0.5, 3, 0.5]],
      body: `<p>The number b is the <b>base</b>. Move it.</p><p>When b is above 1, each step multiplies by more than 1 and the curve climbs: <b>growth</b>. When b is below 1, each step shrinks the number and the curve falls: <b>decay</b>. At b = 1, nothing changes.</p><p>Every curve passes through (0, 1), because b<sup>0</sup> = 1. None of them ever touches zero.</p>`,
      key: 'Above 1 it grows, below 1 it decays, and b^x is never zero.', changed: ['A slider for the base b', 'A black point at (0, 1)'] },
    { t: 'Pass through (2, 9)', tag: 'TRY IT', set: { mode: 'curve', b: 2, mark: [2, 9, 'o', '(2, 9)'], x: [-1, 4], y: [0, 12], handles: [] }, controls: [['b', 'base b', 0.5, 3, 0.5]],
      goal: s => s.b === 3, sol: { b: 3 }, goalText: 'Choose b so the curve goes through the orange point.',
      body: `<p>You want b to the power 2, that is b × b, to equal 9.</p>` },
    { t: 'Halving three times', tag: 'PREDICT', set: { mode: 'curve', b: 0.5, hidden: true, x: [-1, 4], y: [-0.4, 2.2], handles: [] },
      body: `<p>Start at 1 and multiply by 0.5 three times: that is the curve with b = 0.5 at x = 3.</p><p>What number do you reach?</p>`,
      predict: { options: ['−0.5', '0.125', '0'], answer: 1, reveal: { hidden: false, mark: [3, 0.125, 'o', '1/8 = 0.125'] },
        why: 'The numbers are 1, then 0.5, then 0.25, then 0.125. Multiplying by a positive number never gives a negative result, and it never reaches 0. Taking away 0.5 three times would give −0.5, but that is a different rule.' } },
    { t: 'Line against curve', tag: 'PREDICT', set: { mode: 'vs', vx: 5, x: [0, 5], y: [0, 52], handles: [] },
      body: `<p>The orange straight line is y = 10x. The blue curve is y = 2<sup>x</sup>. At x = 5 the line is ahead: 50 against 32.</p><p>Which one is bigger at x = 10?</p>`,
      predict: { options: ['The straight line', 'The exponential curve', 'They are equal'], answer: 1, reveal: { vx: 10, x: [0, 10], y: [0, 1100] },
        why: 'At x = 10 the line gives 10 × 10 = 100, and the curve gives 2 multiplied ten times, which is 1024. The curve overtakes the line a little before x = 6 and stays ahead. Repeated multiplying wins in the end.' } },
    { t: 'Why a model uses e^x', tag: 'IDEA', set: { mode: 'curve', b: Math.E, handles: [eHandle], ax: 1, snap: 0.5, x: [-3, 3], y: [0, 13], al: -3, ah: 2.5 },
      body: `<p>A model's raw score can be any number, even a negative one. To turn a score into a chance, it needs something that is always above zero. A common choice is e<sup>x</sup>, where <b>e</b> is a special base, about 2.72.</p><p>The curve never reaches zero, so every answer keeps some chance, and a higher score gives a higher chance. The model then divides by the total, so all chances add up to 1.</p>`,
      key: 'The exponential turns any score into a positive number, which is what a chance needs.', changed: ['The base is now e, about 2.72'] },
    { t: 'Check yourself', tag: 'CHECK', set: { mode: 'curve', b: 2, handles: [], x: [-1, 6], y: [0, 36] },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const b = R(2, 4), x = R(2, 4), n = R(5, 9), k = R(2, 5);
        return [{ q: `What is ${b}<sup>${x}</sup>?`, a: b ** x },
          { q: `Start at 1 and double ${n} times. What number do you reach?`, a: 2 ** n },
          { q: `A number starts at 64 and halves ${k} times. What is it now?`, a: 64 / 2 ** k }]; } },
  ],
};

/* =====================================================================
   7. LOGARITHMS
   ===================================================================== */
const lg2 = x => Math.log2(x);
const lHandle = { id: 'a', c: 'g', on: x => 2 ** x, name: 'point on the curve' };
const logsLesson = {
  id: 'logarithms', part: 2, title: 'Logarithms', mins: 9, level: 'Core', engine: 'plot',
  blurb: 'A logarithm asks which power gives this number. It undoes the exponential, and it turns multiplying into adding.',
  learn: ['log₂ 8 asks: 2 to what power makes 8?', 'The log is the mirror image of the exponential', 'log (a × b) = log a + log b', 'Models add log probabilities instead of multiplying'],
  base: { x: [-1, 6.5], y: [0, 70], snap: 1, ax: 3, i: 2, j: 3, n: 10, mode: 'q', handles: [], hide: false,
    draw: s => {
      const d = { curves: [], dots: [], segs: [], polys: [], texts: [] };
      if (s.mode === 'q') {
        d.curves.push({ f: x => 2 ** x, c: 'b', w: 4 });
        if (s.handles.length) { const y = 2 ** s.ax; d.segs.push([s.ax, 0, s.ax, y, 'mut', { dash: true }], [-1, y, s.ax, y, 'mut', { dash: true }]); }
      }
      if (s.mode === 'mirror') {
        const y = 2 ** s.ax;
        d.curves.push({ f: x => 2 ** x, c: 'b', w: 4 }, { f: lg2, c: 'o', w: 4 }, { f: x => x, c: 'mut', dash: true, w: 2 });
        d.segs.push([s.ax, y, y, s.ax, 'mut', { dash: true }]);
        d.dots.push([y, s.ax, 'o', `(${y}, ${s.ax})`]);
      }
      if (s.mode === 'prod') {
        const a = 2 ** s.i, b = 2 ** s.j;
        d.curves.push({ f: lg2, c: 'o', w: 4 });
        d.dots.push([a, s.i, 'g'], [b, s.j, 'p']);
        d.texts.push([a, s.i + 0.5, 'a', 'g'], [b, s.j - 0.6, 'b', 'p']);
        d.segs.push([-2, 0, -2, s.i, 'g', { w: 10 }], [-2, s.i, a, s.i, 'g', { dash: true }]);
        if (!s.hide) {
          d.segs.push([-2, s.i, -2, s.i + s.j, 'p', { w: 10 }], [-2, s.i + s.j, a * b, s.i + s.j, 'r', { dash: true }]);
          d.dots.push([a * b, s.i + s.j, 'r']);
          d.texts.push([a * b, s.i + s.j + 0.5, 'a × b', 'r']);
        }
      }
      if (s.mode === 'lp') {
        d.curves.push({ f: x => x * Math.log(0.1), c: 'o', w: 4 });
        d.dots.push([s.n, s.n * Math.log(0.1), 'g']);
      }
      return d;
    } },
  fix: s => { if (s.mode === 'mirror') s.ax = clamp(s.ax, 0, 3); else s.ax = clamp(s.ax, 0, 6); },
  stats: s => {
    if (s.mode === 'q') return [['POWER x', fmt(s.ax)], ['2<sup>x</sup>, THE NUMBER', fmt(2 ** s.ax)], ...(s.showLog ? [['IN WORDS', `log₂ ${2 ** s.ax} = ${s.ax}`]] : [])];
    if (s.mode === 'mirror') return [['GREEN POINT', `(${s.ax}, ${2 ** s.ax})`], ['ORANGE POINT', `(${2 ** s.ax}, ${s.ax})`]];
    if (s.mode === 'prod') { const a = 2 ** s.i, b = 2 ** s.j; return [['a, b', `${a}, ${b}`], ['log₂ a + log₂ b', s.hide ? '?' : s.i + s.j], ['log₂ (a × b)', s.hide ? '?' : fmt(lg2(a * b))]]; }
    return [['ONE CHANCE', '0.1'], ['PRODUCT OF ' + s.n, `10<sup>−${s.n}</sup>`], ['SUM OF LOGS', fmt(s.n * Math.log(0.1))]];
  },
  steps: [
    { t: 'A question about powers', tag: 'IDEA', set: { mode: 'q', ax: 3, showLog: true, handles: [lHandle] },
      body: `<p>This is the curve 2<sup>x</sup> from the last lesson. Slide the point. The power x goes in, and the number 2<sup>x</sup> comes out.</p><p>Now turn the question around: "I have 8. Which power of 2 makes it?" The answer is 3. That question has a name: the <b>logarithm</b>. We write <b>log₂ 8 = 3</b> and say "log base 2 of 8 is 3". The small 2 is the base.</p>`,
      key: 'log₂ 8 asks: 2 to what power makes 8? The answer is 3.', changed: ['The readout at the top shows the log'] },
    { t: 'Find log₂ of 32', tag: 'TRY IT', set: { mode: 'q', ax: 1, handles: [lHandle] }, goal: s => 2 ** s.ax === 32, sol: { ax: 5 }, goalText: 'Slide the point to the height 32. The x there is log₂ 32.',
      body: `<p>Move the point until the number at the top reads 32. The power at that place is the answer to "2 to what power makes 32?"</p>` },
    { t: 'What is log₂ 64?', tag: 'PREDICT', set: { mode: 'q', ax: 0, handles: [] },
      body: `<p>2 to what power makes 64?</p>`,
      predict: { options: ['6', '32', '8'], answer: 0, reveal: { handles: [lHandle], ax: 6, showLog: true },
        why: 'Count the doublings from 1: 2, 4, 8, 16, 32, 64. That is six, so log₂ 64 = 6. Half of 64 is 32, but that answers a different question.' } },
    { t: 'The mirror image', tag: 'IDEA', set: { mode: 'mirror', ax: 3, handles: [lHandle], x: [-3, 13], square: true, yc: 4, snap: 1 },
      body: `<p>Look at the dashed diagonal, y = x. Fold the picture along it. The blue curve 2<sup>x</sup> lands on the orange curve, the logarithm log₂ x.</p><p>For each green point (x, y) on the blue curve, the orange point is (y, x): x and y swap places. That is because the log undoes the exponential. 2<sup>x</sup> turns x into y, and log₂ turns y back into x.</p>`,
      key: 'log₂ and 2^x undo each other: swap x and y on one curve to get the other.', changed: ['An orange curve: the logarithm', 'A dashed diagonal mirror', 'An orange point partnering the green one'] },
    { t: 'Put the mirror at height 3', tag: 'TRY IT', set: { mode: 'mirror', ax: 0, handles: [lHandle], x: [-3, 13], square: true, yc: 4, snap: 1 }, goal: s => s.ax === 3, sol: { ax: 3 }, goalText: 'Drag the green point until the orange point is at height 3.',
      body: `<p>The orange point has the swapped pair. Its height is the x of the green point. Find where its height is 3, and read the x position of the orange point at the top.</p>` },
    { t: 'Log turns × into +', tag: 'IDEA', set: { mode: 'prod', i: 1, j: 1, x: [-4, 70], y: [0, 7], handles: [] }, controls: [['i', 'log₂ a', 1, 3], ['j', 'log₂ b', 1, 3]],
      body: `<p>Pick two numbers, a and b. The green bar on the left has the length log₂ a. The purple bar has the length log₂ b. Stack them.</p><p>The stack ends exactly at log₂ of a × b. The red dashed line shows it. Check the readouts: the two logs added match the log of the product.</p>`,
      key: 'log (a × b) = log a + log b: the log turns multiplying into adding.', changed: ['Green and purple bars stacked on the left', 'A red point for a × b on the orange curve'] },
    { t: 'What is log₂ (4 × 16)?', tag: 'PREDICT', set: { mode: 'prod', i: 2, j: 4, x: [-4, 70], y: [0, 7], hide: true, handles: [] },
      body: `<p>The green point is 4 and the purple point is 16. Their heights are log₂ 4 and log₂ 16.</p><p>What is log₂ of 4 × 16?</p>`,
      predict: { options: ['8', '6', '64'], answer: 1, reveal: { hide: false },
        why: 'log₂ 4 = 2 and log₂ 16 = 4, and the rule says to add them: 2 + 4 = 6. Check: 4 × 16 = 64, and 2 to the power 6 is 64. The answer 8 multiplies the logs, but you add them. The answer 64 is the product itself, not its log.' } },
    { t: 'Why models add logs', tag: 'IDEA', set: { mode: 'lp', n: 10, x: [0, 40], y: [-100, 10], snap: 1, handles: [] }, controls: [['n', 'words n', 1, 40]],
      body: `<p>A model gives a chance to each next word. The chance of a whole sentence is all those chances multiplied. If each word has chance 0.1, then n words have chance 10<sup>−n</sup>. Long texts give numbers too small for a computer to store well.</p><p>Take the log of each chance (the natural log, base e) and the product turns into a sum. Each word adds about −2.3. The total stays an ordinary number, and a higher total still means a more likely sentence.</p>`,
      key: 'Models add log probabilities instead of multiplying probabilities. The numbers stay a normal size.', changed: ['A straight line: each word adds the same amount'] },
    { t: 'Check yourself', tag: 'CHECK', set: { mode: 'q', ax: 3, handles: [lHandle] },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const k = R(3, 7), m = R(2, 5), i = R(1, 4), j = R(1, 4);
        return [{ q: `log<sub>2</sub> ${2 ** k} = ?`, a: k },
          { q: `log<sub>10</sub> ${10 ** m} = ?`, a: m },
          { q: `log<sub>2</sub> ${2 ** i} + log<sub>2</sub> ${2 ** j} = ?`, a: i + j }]; } },
  ],
};

/* =====================================================================
   8. SUM NOTATION: bars
   ===================================================================== */
const sList = s => s.all.slice(0, clamp(s.n, 1, 8));
const sSum = s => sList(s).reduce((a, v) => a + v, 0);
const sProd = s => sList(s).reduce((a, v) => a * v, 1);
// The app does not run fix() on first load of a step, so the engine and the stats derive the bar data themselves.
const sView = s => {
  const t = { ...s };
  t.n = clamp(t.n, 1, 8);
  t.vals = t.all.slice(0, t.n);
  t.labels = t.vals.map((_, k) => String(k + 1));
  if (t.mean && !t.hide) { const m = sSum(t) / t.n; t.vals2 = t.vals.map(() => m); } else delete t.vals2;
  return t;
};
const sumEngine = { ...bars, render: s => bars.render(sView(s)) };
const sumLesson = {
  id: 'sum-notation', part: 2, title: 'Sum Notation', mins: 10, level: 'Core', engine: sumEngine,
  blurb: 'The sign Σ is a loop that adds. Once you can read it aloud, long formulas stop being scary.',
  learn: ['Σ is a loop: it adds one term for each i', 'Read it: the sum, for i from 1 to n, of the term', 'The mean is a sum divided by n', 'Π is the same loop, but it multiplies'],
  base: { all: [3, 5, 2, 6, 4, 1, 7, 2], n: 3, max: 8, snap: 1, lock: true, cols: ['g', 'g', 'g', 'g', 'g', 'g', 'g', 'g'], mode: 'sum', hide: false, mean: false },
  stats: s0 => {
    const s = sView(s0), n = s.n, sum = sSum(s);
    if (s.mode === 'sum') return [['BARS ADDED', n], ['NEWEST BAR', s.vals[n - 1]], ['TOTAL', sum]];
    if (s.mode === 'sigma') return [['WRITTEN', `Σ<sub>i=1</sub><sup>${n}</sup> a<sub>i</sub>`], ['i RUNS FROM 1 TO', n], ['TOTAL', sum]];
    if (s.mode === 'sumi') return [['n', n], ['LAST TERM', s.vals[n - 1]], ['TOTAL', s.hide ? '?' : sum]];
    if (s.mode === 'const') return [['n', n], ['EACH TERM', 3], ['TOTAL', sum]];
    if (s.mode === 'mean') return [['TOTAL', sum], ['n', n], ['MEAN', s.hide ? '?' : fmt(sum / n)]];
    return [['SUM', sum], ['PRODUCT', sProd(s)], ['n', n]];
  },
  steps: [
    { t: 'Adding a list', tag: 'IDEA', set: { mode: 'sum', n: 3 }, controls: [['n', 'bars', 1, 8]],
      body: `<p>Each bar is one number from a list. The number under the bar says its place in the list: 1, 2, 3 and so on.</p><p>Add the bars from left to right. Move the slider to include more of them, and watch the total grow.</p>`,
      key: 'A sum adds up the numbers in a list.', changed: ['One bar per number', 'A running total at the top'] },
    { t: 'A total of 20', tag: 'TRY IT', set: { mode: 'sum', n: 2 }, controls: [['n', 'bars', 1, 8]], goal: s => sSum(s) === 20, sol: { n: 5 }, goalText: 'Choose how many bars to add so the total is 20.',
      body: `<p>The list is 3, 5, 2, 6, 4 and so on. Slide until the total reaches exactly 20.</p>` },
    { t: 'Σ is a loop', tag: 'IDEA', set: { mode: 'sigma', n: 5 }, controls: [['n', 'n', 1, 8]],
      body: `<p>Mathematicians write "add these up" as <b>Σ</b>, the Greek capital letter sigma. It is a loop. Below it, <b>i = 1</b> says: start a counter i at 1. Above it, <b>n</b> says: stop at n. After it, a<sub>i</sub> is the term to add: the bar in place i.</p><p>Read it aloud: <b>"the sum, for i from 1 to n, of a sub i."</b> Change n and the loop runs for longer.</p>`,
      key: 'Σ is a loop: start i at 1, add the term, raise i by 1, and stop at n.', changed: ['The written form of the sum at the top'] },
    { t: 'Sum of i, for i from 1 to 4', tag: 'PREDICT', set: { mode: 'sumi', all: [1, 2, 3, 4, 5, 6, 7, 8], n: 4, hide: true },
      body: `<p>Now the term to add is i itself. The bars are 1, 2, 3 and 4.</p><p>What is the sum, for i from 1 to 4, of i?</p>`,
      predict: { options: ['4', '10', '24'], answer: 1, reveal: { hide: false },
        why: 'Add the terms: 1 + 2 + 3 + 4 = 10. The answer 4 only counts the bars. The answer 24 comes from multiplying them, which is a different loop.' } },
    { t: 'Sum of i reaches 21', tag: 'TRY IT', set: { mode: 'sumi', all: [1, 2, 3, 4, 5, 6, 7, 8], n: 3 }, controls: [['n', 'n', 1, 8]], goal: s => sSum(s) === 21, sol: { n: 6 }, goalText: 'Choose n so that the sum of i, from 1 to n, is 21.',
      body: `<p>Watch the totals as you change n: 1, 3, 6 and so on. Find the n that gives 21.</p>` },
    { t: 'The same number, n times', tag: 'IDEA', set: { mode: 'const', all: [3, 3, 3, 3, 3, 3, 3, 3], n: 4 }, controls: [['n', 'n', 1, 8]],
      body: `<p>What if every term is the same, say 3? The term does not use i, so it never changes. The sum, for i from 1 to n, of 3 means: add 3, n times.</p><p>All the bars are 3. The total is n × 3. Adding the same number n times is multiplying.</p>`,
      key: 'Adding the same number c, n times, gives n × c.' },
    { t: 'Level the bars', tag: 'PREDICT', set: { mode: 'sumi', all: [4, 8, 6, 2, 6, 3, 7, 4], n: 4 },
      body: `<p>The four bars are 4, 8, 6 and 2. Their sum is 20.</p><p>Imagine you pour the bars out and share them so all four are the same height, with the same total. How tall is each one?</p>`,
      predict: { options: ['20', '5', '4'], answer: 1, reveal: { mode: 'mean', mean: true },
        why: 'The total stays 20, and it is shared between 4 bars: 20 ÷ 4 = 5. The dashed outlines show the level height. The answer 20 is the whole total. The answer 4 is the first bar, or the number of bars.' } },
    { t: 'The mean', tag: 'IDEA', set: { mode: 'mean', all: [4, 8, 6, 2, 6, 3, 7, 4], n: 4, mean: true }, controls: [['n', 'n', 1, 8]],
      body: `<p>The level height has a name: the <b>mean</b>, or average. It is the sum divided by n. In symbols the mean is <b>1 over n, times the sum</b>, for i from 1 to n, of a<sub>i</sub>.</p><p>Change n. The dashed outlines move to the new level. The total height of the dashed boxes always equals the total of the bars.</p>`,
      key: 'The mean is the sum of the terms divided by n.', changed: ['Dashed outlines at the mean height'] },
    { t: 'Π multiplies, and models', tag: 'IDEA', set: { mode: 'prod', all: [2, 3, 1, 2, 2, 1, 3, 2], n: 3, cols: ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'] }, controls: [['n', 'n', 1, 8]],
      body: `<p><b>Π</b>, the capital Greek letter pi, is the same loop as Σ but it multiplies. Read it: "the product, for i from 1 to n, of a sub i." Compare the sum and the product at the top as n grows.</p><p>Inside a model, the training loss is often a mean over many examples. The chance the model gives to all its data is a Π of chances. Taking the log turns that Π into a Σ, which is why logs matter.</p>`,
      key: 'Σ adds, Π multiplies, and a log turns a Π into a Σ.', changed: ['Purple bars: the factors to multiply'] },
    { t: 'Check yourself', tag: 'CHECK', set: { mode: 'sum', n: 4 },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const a = [R(1, 9), R(1, 9), R(1, 9), R(1, 9)], n = R(3, 9), m = R(3, 9), p = R(1, 2), q = R(1, 2);
        return [{ q: `The terms are ${a.join(', ')}. What is the sum for i from 1 to 4 of a<sub>i</sub>?`, a: a.reduce((x, y) => x + y, 0) },
          { q: `What is the sum, for i from 1 to ${n}, of i?`, a: n * (n + 1) / 2 },
          { q: `Four numbers are ${m - p - 1}, ${m + p + 1}, ${m - q}, ${m + q}. What is their mean?`, a: m }]; } },
  ],
};

export default [variablesLesson, equationsLesson, graphsLesson, linesLesson, quadraticsLesson, exponentialsLesson, logsLesson, sumLesson];
