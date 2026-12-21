// Lessons a: decimals, percentages, ratios, powers-roots, order-of-operations (part 1)
//            logic, symbols, functions, proof (part 3)
import { fmt, clamp, handle, arrowDefs, C } from '../engines.js';

const R = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const fr = (n, d) => `<span class="fr"><b>${n}</b><i>${d}</i></span>`;
const INK = '#1d1b18', PAPER = '#fbf6ee', MUT = '#6f675c';
const FILL = { g: '#b9dba0', o: '#f3c88d', b: '#a9c6ee', p: '#cfc0ee', r: '#f2aaa2', y: '#f6e2a0' };
// text helper: inline style beats the page CSS (text-anchor and fill are set by CSS on #svg text)
const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" style="font-size:${o.size || 16}px;font-weight:${o.w || 700};text-anchor:${o.a || 'middle'};fill:${o.f || INK}${o.halo ? ';paint-order:stroke;stroke:#f7efe4;stroke-width:5px' : ''}">${t}</text>`;
const box = (x, y, w, h, fill, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 8}" fill="${fill}" stroke="${INK}" stroke-width="${o.sw || 2}" ${o.dash ? 'stroke-dasharray="6 5"' : ''}/>`;
const pw = (b, e) => `${b}<tspan dy="-9" style="font-size:15px">${fmt(e)}</tspan>`;

/* =====================================================================
   1. DECIMALS  (numberLine engine)
   ===================================================================== */
const dg = (v, k) => Math.floor(Math.abs(v) * 10 ** k + 1e-6) % 10;
const decimalsLesson = {
  id: 'decimals', part: 1, title: 'Decimals', mins: 10, level: 'Beginner', engine: 'numberLine',
  blurb: 'Zoom in on the number line. Between any two marks there are ten smaller parts, and ten smaller again.',
  learn: ['The first digit after the point counts tenths', 'Each place is ten times smaller than the one on its left', 'To compare, line up the places', 'Adding decimals is hopping on the line'],
  base: { min: 0, max: 1, tick: .1, snap: .1 },
  stats: s => [['POINT', s.p == null ? '—' : fmt(s.p)], ['TENTHS DIGIT', s.p == null ? '—' : dg(s.p, 1)], ['HUNDREDTHS DIGIT', s.p == null ? '—' : dg(s.p, 2)],
    ...(s.q != null ? [['SECOND POINT', fmt(s.q)]] : [])],
  steps: [
    { t: 'Between 0 and 1', tag: 'IDEA', set: { p: .3 },
      body: `<p>The number line has room between 0 and 1. Here that gap is cut into ten equal parts. Each part is one <b>tenth</b>.</p><p>The dot is on 0.3. The dot between the 0 and the 3 is the <b>decimal point</b>. It separates the whole part from the small parts. Read 0.3 as "zero point three": 3 tenths.</p><p>Drag the dot and watch the TENTHS DIGIT change.</p>`,
      key: 'The first digit after the decimal point counts tenths. 0.3 means 3 tenths.' },
    { t: 'Find 0.7', tag: 'TRY IT', set: { p: 0 }, goal: s => Math.abs(s.p - .7) < 1e-6, sol: { p: .7 }, goalText: 'Put the dot on 0.7.',
      body: `<p>Seven tenths: count 7 parts from 0.</p>` },
    { t: 'Zoom in: hundredths', tag: 'IDEA', set: { min: .3, max: .4, tick: .01, snap: .01, p: .35, spans: [{ from: .3, to: .31, label: '0.01' }] },
      body: `<p>Zoom in on the gap from 0.3 to 0.4. It was one tenth wide. Now cut it into ten equal parts again.</p><p>Each new part is one <b>hundredth</b>, 0.01. The dot is on 0.35: 3 tenths and 5 hundredths.</p><p>Each place is ten times smaller than the place on its left. After tenths come hundredths, then thousandths.</p>`,
      key: 'Each place is ten times smaller than the place on its left.', changed: ['The line now runs from 0.3 to 0.4', 'Ten small parts, each 0.01 wide'] },
    { t: 'Find 0.37', tag: 'TRY IT', set: { min: .3, max: .4, tick: .01, snap: .01, p: .3 }, goal: s => Math.abs(s.p - .37) < 1e-6, sol: { p: .37 }, goalText: 'Put the dot on 0.37.',
      body: `<p>0.37 is 3 tenths and 7 hundredths. Start at 0.3 and count 7 small parts.</p>` },
    { t: 'Which is bigger?', tag: 'PREDICT', set: { min: 0, max: 1, tick: .1, snap: .01 },
      body: `<p>Two numbers: 0.5 and 0.45.</p><p>Which one is bigger?</p>`,
      predict: { options: ['0.45, because 45 is bigger than 5', '0.5', 'They are equal'], answer: 1, reveal: { min: .4, max: .6, tick: .02, snap: .01, p: .5, q: .45 },
        why: 'On the line, further right is bigger. 0.5 is 5 tenths. 0.45 is only 4 tenths and a little more, so it stops before 0.5. The digits after the point are not a whole number.' } },
    { t: 'Compare place by place', tag: 'IDEA', set: { min: .4, max: .6, tick: .02, snap: .01, p: .5, q: .45, marks: [{ x: .5, label: '0.5 = 0.50' }], spans: [{ from: .45, to: .5, label: '0.05 apart' }] },
      body: `<p>To compare, line the digits up and add zeros at the end until both have the same length. 0.5 becomes 0.50.</p><p>Now it is 50 hundredths against 45 hundredths. 50 is bigger.</p><p>A zero at the end of a decimal does not move it on the line.</p>`,
      key: 'Compare from the left, place by place. A zero at the end changes nothing: 0.5 = 0.50.' },
    { t: 'Adding decimals is hopping', tag: 'IDEA', set: { p: .7, hops: [{ from: .4, to: .7 }], marks: [{ x: .4, label: 'start' }] },
      body: `<p><b>0.4 + 0.3</b>. Start on 0.4. Hop right 0.3, which is three tenths.</p><p>You land on 0.7. In tenths it is 4 + 3 = 7. The tenths add like whole numbers.</p>`,
      key: 'Add decimals like whole numbers, as long as you count both in the same place.', changed: ['One hop of 0.3 to the right'] },
    { t: '0.6 + 0.7', tag: 'TRY IT', set: { min: 0, max: 2, tick: .1, snap: .1, p: .6, marks: [{ x: .6, label: 'start' }] }, goal: s => Math.abs(s.p - 1.3) < 1e-6, sol: { p: 1.3 }, goalText: 'Drag the dot to where 0.6 + 0.7 lands.',
      body: `<p>Hop right 0.7 from 0.6. You will pass 1 on the way. Count the tenths: 6 tenths plus 7 tenths is how many tenths?</p>` },
    { t: 'Decimals inside a model', tag: 'IDEA', set: { min: 0, max: .1, tick: .01, snap: .01, p: .03 },
      body: `<p>A model stores what it learned as numbers. Most of them are small decimals, such as 0.031 or −0.27.</p><p>This line runs only from 0 to 0.1. A number like 0.03 lives here: no tenths and 3 hundredths.</p>`,
      key: 'Most of the numbers inside a model are decimals close to zero.' },
    { t: 'Check yourself', tag: 'CHECK', set: { p: 0 },
      body: `<p>Three fresh questions. Use the line if you want. Two right and the lesson is done.</p>`,
      quiz: () => {
        const a = R(1, 9), b = R(1, 9), t = R(2, 8), q = R(1, 9), bigger = Math.random() < .5, n2 = bigger ? t * 10 + q : (t - 1) * 10 + q, n = R(11, 99), first = Math.random() < .5;
        const A = `0.${t}`, B = `0.${n2}`, A100 = t * 10, win = A100 > n2 ? 1 : 2;
        return [{ q: `0.${a} + 0.${b} =`, a: (a + b) / 10 },
          { q: first ? `Which is bigger: ${A} or ${B}? Type 1 for the first, 2 for the second.` : `Which is bigger: ${B} or ${A}? Type 1 for the first, 2 for the second.`, a: first ? win : 3 - win },
          { q: `${(n / 100).toFixed(2)} is how many hundredths?`, a: n }];
      } },
  ],
};

/* =====================================================================
   2. PERCENTAGES  (custom: hundred grid, and a price chain)
   ===================================================================== */
const chainVals = s => { const v0 = s.p0, v1 = v0 * (1 + s.up / 100); return [v0, v1, s.d == null ? null : v1 * (1 - s.d / 100)]; };
function pctGrid(s) {
  const n = s.n; let o = '';
  for (let i = 0; i < 100; i++) o += `<rect x="${40 + (i % 10) * 40}" y="${20 + Math.floor(i / 10) * 40}" width="40" height="40" fill="${i < n ? FILL.g : PAPER}" stroke="#8f8573" stroke-width="1.2"/>`;
  o += `<rect x="40" y="20" width="400" height="400" fill="none" stroke="${INK}" stroke-width="3"/>`;
  o += T(620, 100, n + '%', { size: 64, w: 800 }) + T(620, 140, `${n} out of 100`, { size: 20 });
  if (s.amt != null) {
    o += T(620, 205, `the whole amount: ${s.amt}`, { size: 18 }) + box(480, 220, 280, 50, PAPER, { rx: 4 }) + (n ? box(480, 220, 280 * n / 100, 50, FILL.g, { rx: 4 }) : '')
      + T(620, 305, `${n}% of ${s.amt} = ${fmt(n * s.amt / 100)}`, { size: 22 });
  }
  if (!s.lock) {
    const k = n - 1, x = n ? 40 + ((k % 10) + 1) * 40 : 40, y = n ? 20 + Math.floor(k / 10) * 40 + 20 : 40;
    o += handle('n', x, y, FILL.g, 'how many cells are filled', `${n} of 100`);
  }
  return o;
}
function pctChain(s) {
  const [v0, v1, v2] = chainVals(s), Y0 = 370, H = 290, hy = v => Y0 - v / 150 * H;
  let o = `<line x1="40" y1="${Y0}" x2="760" y2="${Y0}" stroke="${INK}" stroke-width="2.5"/>`
    + `<line x1="60" y1="${hy(v0)}" x2="740" y2="${hy(v0)}" stroke="${MUT}" stroke-width="2" stroke-dasharray="7 6"/>` + T(62, hy(v0) - 8, `start level ${v0}`, { size: 14, a: 'start', halo: true });
  [[v0, 'b', 'start', 170], [v1, 'g', `up ${s.up}%`, 400], [v2, 'o', v2 == null ? 'down ?' : `down ${s.d}%`, 630]].forEach(([v, c, lab, cx]) => {
    if (v != null) o += box(cx - 60, hy(v), 120, Y0 - hy(v), FILL[c], { rx: 4 }) + T(cx, hy(v) + 36, fmt(v), { size: 22 });
    o += T(cx, Y0 + 32, lab, { size: 16 });
  });
  if (!s.lock && v2 != null) o += handle('d', 630, hy(v2), FILL.o, 'size of the drop in percent', `${s.d}%`);
  return o;
}
const pctEngine = {
  vb: '0 0 800 440',
  render: s => s.view === 'chain' ? pctChain(s) : pctGrid(s),
  drag(id, pt, s) {
    if (id === 'n') return { n: clamp(clamp(Math.floor((pt.y - 20) / 40), 0, 9) * 10 + clamp(Math.floor((pt.x - 40) / 40), -1, 9) + 1, 0, 100) };
    const v1 = s.p0 * (1 + s.up / 100), v = (370 - pt.y) / 290 * 150;
    return { d: clamp(Math.round((1 - v / v1) * 100), 0, 60) };
  },
  key(id, key, s) {
    if (id === 'n') { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: 10, ArrowDown: -10 }[key]; return d ? { n: clamp(s.n + d, 0, 100) } : null; }
    const d = { ArrowRight: -1, ArrowUp: -1, ArrowLeft: 1, ArrowDown: 1 }[key]; return d ? { d: clamp(s.d + d, 0, 60) } : null;
  },
};
const percentagesLesson = {
  id: 'percentages', part: 1, title: 'Percentages', mins: 10, level: 'Beginner', engine: pctEngine,
  blurb: 'Fill a grid of 100 cells. A percent is a count out of 100, and it always means a part of something.',
  learn: ['Percent means out of 100', 'A percent is a fraction and a decimal', 'A percent of an amount', 'Up 20% then down 20% does not come back'],
  base: { view: 'grid', n: 30, p0: 100, up: 20, d: null },
  stats: s => {
    if (s.view === 'chain') { const [v0, v1, v2] = chainVals(s); return [['START PRICE', v0], [`AFTER UP ${s.up}%`, fmt(v1)], ['AFTER DOWN', v2 == null ? '—' : fmt(v2)], ['CHANGE FROM START', v2 == null ? '—' : fmt(v2 - v0)]]; }
    return [['CELLS FILLED', `${s.n} of 100`], ['PERCENT', s.n + '%'], ['AS A DECIMAL', fmt(s.n / 100)], ...(s.amt != null ? [[`${s.n}% OF ${s.amt}`, fmt(s.n * s.amt / 100)]] : [])];
  },
  steps: [
    { t: 'Percent means out of 100', tag: 'IDEA', set: { n: 30 }, controls: [['n', 'cells filled', 0, 100, 1]],
      body: `<p>Percent means <b>out of 100</b>. The grid has 100 equal cells. Here 30 are filled, so 30 out of 100.</p><p>We write that as 30%. Read it "thirty percent". The sign % is a short way to write "out of 100".</p><p>Drag the green knob, or use the slider.</p>`,
      key: 'n% means n out of every 100.' },
    { t: 'Show 45%', tag: 'TRY IT', set: { n: 10 }, controls: [['n', 'cells filled', 0, 100, 1]], goal: s => s.n === 45, sol: { n: 45 }, goalText: 'Fill the grid to show 45%.',
      body: `<p>45% is 45 cells out of 100. The knob always sits at the edge of the last filled cell.</p>` },
    { t: 'Percent is a fraction', tag: 'IDEA', set: { n: 25 }, controls: [['n', 'cells filled', 0, 100, 1]],
      body: `<p>25 out of 100 is the fraction ${fr(25, 100)}. Divide the top and the bottom by 25 and you get ${fr(1, 4)}. It is one quarter of the grid.</p><p>As a decimal it is 0.25. Percent, fraction and decimal are three names for one amount.</p>`,
      key: 'n% = n ÷ 100. So 50% is a half and 25% is a quarter.' },
    { t: 'A percent of an amount', tag: 'IDEA', set: { n: 25, amt: 80 }, controls: [['n', 'cells filled', 0, 100, 1]],
      body: `<p>Now the whole grid stands for an amount: 80. Each cell is one hundredth of it, which is 0.8.</p><p>25 cells make 25 × 0.8 = 20. So 25% of 80 is 20. The bar on the right shows the same thing.</p><p>Drag the knob to try other percents.</p>`,
      key: '"n% of A" means A × n ÷ 100.', changed: ['A bar for the whole amount on the right', 'A new readout: the percent of the amount'] },
    { t: 'What percent is 30 of 60?', tag: 'TRY IT', set: { n: 20, amt: 60 }, controls: [['n', 'cells filled', 0, 100, 1]], goal: s => s.n === 50, sol: { n: 50 }, goalText: 'Make the readout "% OF 60" equal 30.',
      body: `<p>The whole amount is 60. Move the knob until the amount reaches 30. The percent you stopped on is the answer.</p>` },
    { t: 'Up 20%, then down 20%', tag: 'PREDICT', set: { view: 'chain', up: 20, d: null, lock: true },
      body: `<p>A price is 100. It goes up 20%, so it is 120. Then it goes down 20%.</p><p>Where does the price end?</p>`,
      predict: { options: ['100, back where it started', '96', '104'], answer: 1, reveal: { d: 20 },
        why: 'The second 20% is taken from 120, not from 100. 20% of 120 is 24, so the price falls to 96. The drop is bigger than the rise was.' } },
    { t: 'The percent of what?', tag: 'IDEA', set: { view: 'chain', up: 20, d: 20 },
      body: `<p>A percent is always a part of some starting amount. Going up, the start is 100. Going down, the start is 120, a bigger amount.</p><p>So the same 20% is 20 the first time and 24 the second time.</p><p>Drag the orange top to try other drops.</p>`,
      key: 'A percent is a part of something. Change the something and the same percent means a different amount.' },
    { t: 'Get back to 100', tag: 'TRY IT', set: { view: 'chain', up: 20, d: 20 }, goal: s => Math.abs(chainVals(s)[2] - 100) <= 1, sol: { d: 17 }, goalText: 'Drag the orange top until the price is back at 100 (to the nearest whole percent).',
      body: `<p>How big a drop undoes a rise of 20%? Move the orange top until the price touches the dashed line.</p>` },
    { t: 'Percent inside a model', tag: 'IDEA', set: { view: 'grid', n: 92, lock: true },
      body: `<p>A model that sorts photos gives each label a share of 100. "Cat 92%, dog 6%, fox 2%" is one answer. The shares add up to 100%.</p><p>Accuracy is also a percent: 92% means 92 right answers in 100 tries.</p>`,
      key: 'The shares in a model answer add up to 100%.' },
    { t: 'Check yourself', tag: 'CHECK', set: { view: 'grid', n: 50 }, controls: [['n', 'cells filled', 0, 100, 1]],
      body: `<p>Three fresh questions. Use the grid if you want. Two right and the lesson is done.</p>`,
      quiz: () => { const p = [10, 20, 25, 40, 50, 75][R(0, 5)], A = R(2, 10) * 20, P = R(2, 10) * 20, u = [10, 20, 25, 50][R(0, 3)], c = [10, 20, 30, 40, 50][R(0, 4)];
        return [{ q: `What is ${p}% of ${A}?`, a: p * A / 100 }, { q: `A price of ${P} goes up ${u}%. What is the new price?`, a: P * (1 + u / 100) },
          { q: `A price of 100 goes down ${c}%, then goes up ${c}%. What is the final price?`, a: 100 * (1 - c / 100) * (1 + c / 100) }]; } },
  ],
};

/* =====================================================================
   3. RATIOS  (custom: cups + graph of rice against water)
   ===================================================================== */
const RX0 = 450, RY0 = 390, RSX = 31, RSY = 22;
const cup = (px, py, col, frac = 1) => `<rect x="${px}" y="${py}" width="22" height="28" rx="4" fill="${PAPER}"/>`
  + (frac > 0 ? `<rect x="${px}" y="${py + 28 * (1 - frac)}" width="22" height="${28 * frac}" rx="4" fill="${col}"/>` : '')
  + `<rect x="${px}" y="${py}" width="22" height="28" rx="4" fill="none" stroke="${INK}" stroke-width="2"/>`;
const ratioEngine = {
  vb: '0 0 800 440',
  render(s) {
    const { x, y, nx, ny, k } = s, GX = v => RX0 + v * RSX, GY = v => RY0 - v * RSY; let o = '';
    o += cup(24, 14, FILL.y) + T(54, 36, `${nx}: ${fmt(x)} cups`, { size: 16, a: 'start' }) + cup(236, 14, FILL.b) + T(266, 36, `${ny}: ${fmt(y)} cups`, { size: 16, a: 'start' });
    const row = (n, py, col, x0, sp = 25) => { let r = ''; for (let i = 0; i < Math.ceil(n); i++) r += cup(x0 + i * sp, py, col, Math.min(1, n - i)); return r; };
    if (s.group) {
      const nb = Math.round(x / 2);
      for (let b = 0; b < nb; b++) {
        const c0 = 24 + b * 78;
        o += box(c0 - 5, 78, 76, 106, '#fffaf0', { rx: 8, sw: 1.5 }) + row(2, 90, FILL.y, c0, 23) + row(3, 142, FILL.b, c0, 23) + T(c0 + 33, 208, `batch ${b + 1}`, { size: 15 });
      }
    } else o += row(x, 90, FILL.y, 24) + row(y, 142, FILL.b, 24);
    o += T(210, 305, `${fmt(x)} : ${fmt(y)}`, { size: 50, w: 800 }) + T(210, 342, `${nx} to ${ny}`, { size: 18 });
    // graph
    for (let v = 0; v <= 10; v++) o += `<line x1="${GX(v)}" y1="${GY(0)}" x2="${GX(v)}" y2="${GY(15)}" class="g0"/>` + (v % 2 === 0 ? T(GX(v), RY0 + 22, v, { size: 14 }) : '');
    for (let v = 0; v <= 15; v += 3) o += `<line x1="${GX(0)}" y1="${GY(v)}" x2="${GX(10)}" y2="${GY(v)}" class="g0"/>` + T(RX0 - 10, GY(v) + 5, v, { size: 14, a: 'end' });
    o += `<line x1="${GX(0)}" y1="${GY(0)}" x2="${GX(10)}" y2="${GY(0)}" stroke="${INK}" stroke-width="2"/><line x1="${GX(0)}" y1="${GY(0)}" x2="${GX(0)}" y2="${GY(15)}" stroke="${INK}" stroke-width="2"/>`
      + T(GX(5), RY0 + 46, `${nx} (cups)`, { size: 15 }) + T(RX0 + 8, 44, `${ny} (cups)`, { size: 15, a: 'start' });
    if (s.line) {
      o += `<line x1="${GX(0)}" y1="${GY(0)}" x2="${GX(10)}" y2="${GY(10 * k)}" stroke="${C.g}" stroke-width="4"/>`;
      if (s.dots) for (let b = 1; b <= 5; b++) o += `<circle cx="${GX(2 * b)}" cy="${GY(3 * b)}" r="5" fill="${FILL.g}" stroke="${INK}" stroke-width="1.5"/>`;
    }
    o += `<line x1="${GX(x)}" y1="${GY(y)}" x2="${GX(x)}" y2="${GY(0)}" stroke="${MUT}" stroke-width="1.5" stroke-dasharray="4 4"/><line x1="${GX(x)}" y1="${GY(y)}" x2="${GX(0)}" y2="${GY(y)}" stroke="${MUT}" stroke-width="1.5" stroke-dasharray="4 4"/>`;
    o += s.lock ? `<circle cx="${GX(x)}" cy="${GY(y)}" r="9" fill="${FILL.p}" stroke="${INK}" stroke-width="2.5"/>` : handle('p', GX(x), GY(y), FILL.p, 'a recipe: rice on the across axis, water going up', `${fmt(x)} rice, ${fmt(y)} water`);
    return o;
  },
  drag(id, pt, s) {
    const sn = s.sn || .5, r = v => +(Math.round(v / sn) * sn).toFixed(6);
    const x = clamp(r((pt.x - RX0) / RSX), 0, 10), y = clamp(r((RY0 - pt.y) / RSY), 0, 15);
    return s.only === 'y' ? { y } : { x, y };
  },
  key(id, key, s) {
    const sn = s.sn || .5, m = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[key]; if (!m) return null;
    return s.only === 'y' ? { y: clamp(s.y + m[1] * sn, 0, 15) } : { x: clamp(s.x + m[0] * sn, 0, 10), y: clamp(s.y + m[1] * sn, 0, 15) };
  },
};
const batches = [['one more batch', s => ({ x: Math.min(10, s.x + 2), y: Math.min(15, s.y + 3) })], ['one batch less', s => ({ x: Math.max(2, s.x - 2), y: Math.max(3, s.y - 3) })]];
const ratiosLesson = {
  id: 'ratios', part: 1, title: 'Ratios', mins: 10, level: 'Beginner', engine: ratioEngine,
  blurb: 'A recipe is a ratio. Make more of it, and the amounts grow together along a straight line.',
  learn: ['A ratio compares two amounts', 'Scale both parts by the same number', 'Same ratio means a straight line through zero', 'The unit rate is the amount for exactly 1'],
  base: { x: 2, y: 3, nx: 'rice', ny: 'water', k: 1.5, sn: .5 },
  stats: s => [[s.nx.toUpperCase(), fmt(s.x)], [s.ny.toUpperCase(), fmt(s.y)], ['RATIO', `${fmt(s.x)} : ${fmt(s.y)}`], [`${s.ny} PER 1 ${s.nx}`.toUpperCase(), s.x ? fmt(s.y / s.x) : '—']],
  steps: [
    { t: 'A recipe is a ratio', tag: 'IDEA', set: { x: 2, y: 3, group: true, lock: true }, actions: batches,
      body: `<p>A recipe says: 2 cups of rice go with 3 cups of water. That is one batch.</p><p>We write it as the <b>ratio</b> 2 : 3 and read "two to three". A ratio compares two amounts by how many of one go with how many of the other.</p><p>Press the button to cook more batches.</p>`,
      key: 'A ratio 2 : 3 means: for every 2 of the first, 3 of the second.' },
    { t: 'A bigger pot', tag: 'PREDICT', set: { x: 2, y: 3, group: true, lock: true }, actions: batches,
      body: `<p>You cook a big pot with the same recipe. It needs 9 cups of water.</p><p>How much rice does it need?</p>`,
      predict: { options: ['8', '6', '4.5'], answer: 1, reveal: { x: 6, y: 9 },
        why: 'Each batch has 3 cups of water. 9 cups is 3 batches, and 3 batches have 3 × 2 = 6 cups of rice. Adding the same 6 to both parts would give 8 : 9, which is a different recipe.' } },
    { t: 'Scale both parts', tag: 'IDEA', set: { x: 6, y: 9, group: true, lock: true }, actions: batches,
      body: `<p>Three batches: 6 cups of rice and 9 cups of water. That is 6 : 9.</p><p>You multiplied both parts of 2 : 3 by 3. The taste does not change, so it is the same ratio.</p><p>Multiply or divide both parts by the same number and the ratio stays. Add the same number to both parts and it changes.</p>`,
      key: 'To scale a ratio, multiply or divide both parts by the same number.', changed: ['Three batches in a row', 'The last readout, water per 1 rice, stays 1.5'] },
    { t: 'Same ratio, straight line', tag: 'IDEA', set: { x: 4, y: 6, line: true, dots: true },
      body: `<p>Now each recipe is a point. Across is cups of rice, up is cups of water. The point (2, 3) is one batch. The point (4, 6) is two.</p><p>All the points with the ratio 2 : 3 fall on one straight line, and the line goes through (0, 0): no rice needs no water.</p><p>Drag the purple point along the line, then off it.</p>`,
      key: 'Points with the same ratio lie on a straight line through zero.', changed: ['A graph on the right', 'Green line: every recipe with the ratio 2 : 3', 'Green dots: 1 to 5 batches'] },
    { t: 'Back onto the line', tag: 'TRY IT', set: { x: 4, y: 5, line: true, dots: true }, goal: s => s.x > 0 && Math.abs(s.y * 2 - s.x * 3) < 1e-9, sol: { y: 6 }, goalText: 'Move the point so it sits on the green line.',
      body: `<p>The point shows 4 cups of rice and 5 cups of water. That is not the recipe. Move it until the ratio is right again.</p>` },
    { t: '5 rice and 8 water', tag: 'PREDICT', set: { x: 5, y: 8, line: false, lock: true },
      body: `<p>A cook uses 5 cups of rice and 8 cups of water. Is that the same ratio as 2 : 3?</p>`,
      predict: { options: ['Yes, it is close enough', 'No, the point is off the line', 'Yes, because both numbers are bigger'], answer: 1, reveal: { line: true, dots: true },
        why: '5 cups of rice would need 5 × 1.5 = 7.5 cups of water, not 8. The point sits a little above the line. Close is not the same ratio.' } },
    { t: 'The unit rate', tag: 'IDEA', set: { x: 1, y: 1.5, line: true, dots: true },
      body: `<p>The line passes through (1, 1.5). So 1 cup of rice goes with 1.5 cups of water.</p><p>The amount for exactly 1 is the <b>unit rate</b>. You find it by dividing: 3 ÷ 2 = 1.5.</p><p>Multiply the unit rate by any amount of rice to get the water for it.</p>`,
      key: 'Unit rate = second part ÷ first part. It tells how many of the second go with 1 of the first.' },
    { t: '7 cups of rice', tag: 'TRY IT', set: { x: 7, y: 4, line: true, dots: true, only: 'y' }, goal: s => s.x === 7 && Math.abs(s.y - 10.5) < 1e-9, sol: { y: 10.5 }, goalText: 'Move the point up to the right amount of water for 7 cups of rice.',
      body: `<p>You have 7 cups of rice. Use the unit rate to find the water, then move the point there. The rice stays at 7.</p>` },
    { t: 'Ratios inside AI work', tag: 'IDEA', set: { x: 8, y: 2, nx: 'training', ny: 'testing', k: .25, line: true, lock: true },
      body: `<p>People often split their examples into two piles: one to teach a model and one to test it. A common split is 80 to 20, a ratio of 80 : 20.</p><p>Here each cup stands for 10 examples: 8 cups to teach and 2 to test. 80 : 20 is the same ratio as 4 : 1, so the point sits on the line "1 test for every 4 to teach".</p>`,
      key: 'Data is often split in a fixed ratio, such as 80 : 20.' },
    { t: 'Check yourself', tag: 'CHECK', set: { x: 2, y: 3, line: true, dots: true },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const a = R(2, 4), b = a + R(1, 3), k = R(2, 5), u = [1.5, 2, 2.5, 3, 4][R(0, 4)], x = R(2, 5) * 2, c = a + R(1, 3), k2 = R(2, 6);
        return [{ q: `A recipe uses ${a} cups of rice and ${b} cups of water. How many cups of water go with ${a * k} cups of rice?`, a: b * k },
          { q: `${x} cups of rice go with ${x * u} cups of water. How many cups of water go with 1 cup of rice?`, a: u },
          { q: `The ratio of red beads to blue beads is ${a} : ${c}. There are ${c * k2} blue beads. How many red beads are there?`, a: a * k2 }]; } },
  ],
};

/* =====================================================================
   4. POWERS AND ROOTS  (custom: tile squares, cubes and bars)
   ===================================================================== */
const vtxt = v => v >= 1 ? String(v) : `1/${Math.round(1 / v)}`;
const SQC = 36, SQX = 50, SQY = 400;
function squares(s) {
  const k = s.k; let o = '';
  for (let i = 0; i <= 9; i++) o += `<line x1="${SQX + i * SQC}" y1="${SQY - 9 * SQC}" x2="${SQX + i * SQC}" y2="${SQY}" class="g0"/><line x1="${SQX}" y1="${SQY - i * SQC}" x2="${SQX + 9 * SQC}" y2="${SQY - i * SQC}" class="g0"/>`;
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) o += `<rect x="${SQX + i * SQC}" y="${SQY - (j + 1) * SQC}" width="${SQC}" height="${SQC}" fill="${FILL.g}" stroke="${INK}" stroke-width="1.5"/>`;
  o += `<rect x="${SQX}" y="${SQY - k * SQC}" width="${k * SQC}" height="${k * SQC}" fill="none" stroke="${INK}" stroke-width="3"/>`;
  if (s.view === 'sq') {
    o += T(600, 110, `${k} × ${k} = ${k * k}`, { size: 38, w: 800 }) + T(600, 165, `${pw(k, 2)} = ${k * k}`, { size: 32 }) + T(600, 215, `side ${k}, area ${k * k} tiles`, { size: 18 });
  } else {
    const a = k * k, v = a < s.A ? 'too small' : a > s.A ? 'too big' : 'exactly right';
    o += T(600, 100, `target area: ${s.A} tiles`, { size: 26 }) + T(600, 150, `your square: ${k} × ${k} = ${a}`, { size: 26 }) + T(600, 205, v, { size: 28, w: 800 });
    if (s.show) o += T(600, 285, `√${s.A} = ${k}`, { size: 44, w: 800 }) + T(600, 335, `${pw(k, 2)} = ${s.A}`, { size: 28 });
  }
  return o + handle('k', SQX + k * SQC, SQY - k * SQC, FILL.g, 'side of the square', `${k}`);
}
function cubeView(s) {
  const k = s.k, C2 = 40, X0 = 60, Y0 = 380; let o = '';
  for (let l = k - 1; l >= 0; l--) for (let i = 0; i < k; i++) for (let j = 0; j < k; j++)
    o += `<rect x="${X0 + l * 18 + i * C2}" y="${Y0 - l * 18 - (j + 1) * C2}" width="${C2}" height="${C2}" fill="${l % 2 ? '#a4cf86' : FILL.g}" stroke="${INK}" stroke-width="1.5"/>`;
  o += T(600, 110, `${k} × ${k} × ${k} = ${k ** 3}`, { size: 34, w: 800 }) + T(600, 165, `${pw(k, 3)} = ${k ** 3}`, { size: 32 }) + T(600, 215, `${k} layers of ${k * k} tiles`, { size: 18 });
  return o + handle('k', X0 + k * C2, Y0 - k * C2, FILL.g, 'side of the cube', `${k}`);
}
function powBars(s) {
  const neg = s.view === 'neg', exps = [];
  if (neg) for (let e = 3; e >= s.e; e--) exps.push(e); else for (let e = 0; e <= s.n; e++) exps.push(e);
  const slots = neg ? 7 : 11, W = 690 / slots, bw = Math.min(70, W * .64), Y0 = 350, H = 240;
  let o = `<line x1="40" y1="${Y0}" x2="760" y2="${Y0}" stroke="${INK}" stroke-width="2.5"/>` + T(400, 40, neg ? 'each step to the right divides by 2' : 'each step to the right multiplies by 2', { size: 18 });
  exps.forEach((e, idx) => {
    const val = 2 ** e, cx = 55 + W * (neg ? 3 - e : e) + W / 2, h = Math.max(3, val / s.maxv * H);
    o += box(cx - bw / 2, Y0 - h, bw, h, FILL.g, { rx: 3 }) + T(cx, Y0 - h - 10, vtxt(val), { size: 18 }) + T(cx, Y0 + 28, pw(2, e), { size: 18 });
    if (idx) o += T(cx - W / 2, Y0 + 62, neg ? '÷ 2' : '× 2', { size: 16 });
  });
  return o;
}
const powEngine = {
  vb: '0 0 800 440',
  render: s => s.view === 'sq' || s.view === 'root' ? squares(s) : s.view === 'cube' ? cubeView(s) : powBars(s),
  drag(id, pt, s) {
    const c = s.view === 'cube' ? [40, 60, 380, 1, 4] : [SQC, SQX, SQY, 1, 9];
    return { k: clamp(Math.round(((pt.x - c[1]) / c[0] + (c[2] - pt.y) / c[0]) / 2), c[3], c[4]) };
  },
  key(id, key, s) { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[key]; return d ? { k: clamp(s.k + d, 1, s.view === 'cube' ? 4 : 9) } : null; },
};
const powersLesson = {
  id: 'powers-roots', part: 1, title: 'Powers and Roots', mins: 10, level: 'Beginner', engine: powEngine,
  blurb: 'Build squares and cubes out of tiles. A root asks the square question backwards.',
  learn: ['A square number is a real square of tiles', 'A power means "multiply by itself this many times"', 'A square root is the side of a square with a given area', 'A negative power divides'],
  base: { view: 'sq', k: 3, A: 49, n: 5, e: 0, maxv: 1024 },
  stats: s => ({
    sq: [['SIDE', s.k], ['TILES IN THE SQUARE', s.k * s.k], ['AS A POWER', `${s.k}<sup>2</sup> = ${s.k * s.k}`]],
    root: [['TARGET AREA', s.A], ['YOUR TILES', s.k * s.k], ['YOUR SIDE', s.k]],
    cube: [['SIDE', s.k], ['TILES IN THE CUBE', s.k ** 3], ['AS A POWER', `${s.k}<sup>3</sup> = ${s.k ** 3}`]],
    dbl: [['POWER OF 2', s.n], ['VALUE', 2 ** s.n], ['DOUBLINGS FROM 1', s.n]],
    neg: [['POWER OF 2', fmt(s.e)], ['VALUE', s.e >= 0 ? 2 ** s.e : `1/${2 ** -s.e}`], ['AS A DECIMAL', fmt(2 ** s.e)]],
  })[s.view],
  steps: [
    { t: 'A square number is a square', tag: 'IDEA', set: { view: 'sq', k: 3 },
      body: `<p>Take 3 rows of 3 tiles. They make a square, and there are 3 × 3 = 9 tiles.</p><p>Multiplying a number by itself is called <b>squaring</b>. We write 3<sup>2</sup> and read "three squared". The small raised 2 says "use the number twice".</p><p>Drag the corner to grow the square.</p>`,
      key: 'n squared is n × n: the number of tiles in a square with side n.' },
    { t: 'Build 25', tag: 'TRY IT', set: { view: 'sq', k: 2 }, goal: s => s.k === 5, sol: { k: 5 }, goalText: 'Make a square of exactly 25 tiles.',
      body: `<p>Which side length gives 25 tiles? Drag the corner and read the tile count.</p>` },
    { t: 'Cubes', tag: 'IDEA', set: { view: 'cube', k: 2 },
      body: `<p>Stack squares into layers and you get a cube. A cube with side 2 has 2 layers of 2 × 2 tiles: 2 × 2 × 2 = 8.</p><p>We write 2<sup>3</sup> and read "two cubed". The raised number is the <b>power</b>. It says how many copies of the number you multiply: 2<sup>3</sup> is three 2s multiplied.</p><p>Drag the corner to change the side.</p>`,
      key: 'a to the power n means n copies of a multiplied together. 2³ = 2 × 2 × 2 = 8.' },
    { t: '2 to the power 10', tag: 'PREDICT', set: { view: 'dbl', n: 5 },
      body: `<p>Start at 1, which is no 2s multiplied yet. Then 2, 4, 8, 16, 32. Each bar is one more 2 multiplied in.</p><p>What is 2<sup>10</sup>, ten 2s multiplied?</p>`,
      predict: { options: ['20', '100', '1024'], answer: 2, reveal: { n: 10 },
        why: 'Each step multiplies by 2, so the bars double: 1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024. 2<sup>10</sup> is not 2 × 10. It is ten 2s multiplied.' } },
    { t: 'Powers of 2 double', tag: 'IDEA', set: { view: 'dbl', n: 6 }, controls: [['n', 'power of 2', 0, 10, 1]],
      body: `<p>Every step to the right multiplies by 2. Powers start slowly and then grow very fast: ten steps reach more than a thousand.</p><p>Joining two stacks adds the powers: 2<sup>3</sup> × 2<sup>2</sup> = 2<sup>5</sup>, because three 2s and then two more 2s make five 2s.</p><p>Move the slider and watch the last bar.</p>`,
      key: 'Powers grow by repeated multiplying. When you multiply powers of one number, the raised numbers add.' },
    { t: 'The square with area 49', tag: 'TRY IT', set: { view: 'root', A: 49, k: 3 }, goal: s => s.k === 7, sol: { k: 7 }, goalText: 'Make your square exactly 49 tiles.',
      body: `<p>The target is a square with 49 tiles. Drag the corner until your tiles match it. Which side does it need?</p>` },
    { t: 'The square root', tag: 'IDEA', set: { view: 'root', A: 49, k: 7, show: true },
      body: `<p>You found the side of a square with area 49: it is 7. That side is the <b>square root</b> of 49. We write √49 = 7 and read "square root of 49". It undoes squaring.</p><p>The root has a second way to be written: the power ½. So 49<sup>½</sup> = 7.</p><p>Why ½? Two half steps make one whole step. Raised numbers add, so 49<sup>½</sup> × 49<sup>½</sup> = 49<sup>1</sup> = 49. Only 7 × 7 gives 49.</p>`,
      key: 'The square root of a is the side of a square with area a. It is also a to the power ½.', changed: ['The lines "√49 = 7" and "7² = 49"'] },
    { t: '2 to the power −1', tag: 'PREDICT', set: { view: 'neg', e: 0, maxv: 8 },
      body: `<p>Read the bars from the left. 2<sup>3</sup> = 8, 2<sup>2</sup> = 4, 2<sup>1</sup> = 2 and 2<sup>0</sup> = 1. Each step to the right divides by 2.</p><p>Keep going one more step. What is 2<sup>−1</sup>?</p>`,
      predict: { options: ['−2', 'one half', '0'], answer: 1, reveal: { e: -1 },
        why: 'The pattern is: divide by 2 at each step. After 1 comes 1 ÷ 2, which is one half. A negative power means divide, where a positive power means multiply.' } },
    { t: 'Negative powers divide', tag: 'IDEA', set: { view: 'neg', e: -3, maxv: 8 }, controls: [['e', 'power of 2', -3, 3, 1]],
      body: `<p>Slide the power down. Each step divides by 2 once more: 1, then 1/2, 1/4, 1/8. The value gets small but never reaches zero.</p><p>So 2<sup>−3</sup> = 1 ÷ 2<sup>3</sup> = 1/8.</p><p>AI work uses these every day. A model's step size, the learning rate, is often written 10<sup>−5</sup>, which is 0.00001. Sizes like 2<sup>8</sup> = 256 are everywhere too.</p>`,
      key: 'A negative power divides: a to the power −n is 1 ÷ (a to the power n).' },
    { t: 'Check yourself', tag: 'CHECK', set: { view: 'sq', k: 4 },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const a = R(3, 12), b = R(3, 12), n = R(4, 9);
        return [{ q: `${a}<sup>2</sup> =`, a: a * a }, { q: `√${b * b} =`, a: b }, { q: `2<sup>${n}</sup> =`, a: 2 ** n }]; } },
  ],
};

/* =====================================================================
   5. ORDER OF OPERATIONS  (custom: boxes that collapse)
   ===================================================================== */
const isNumTok = t => /^−?\d/.test(t);
const num = t => +String(t).replace('−', '-');
const fmtNum = r => { const v = +Math.abs(r).toFixed(6); return (r < 0 ? '−' : '') + v; };
const applyOp = (a, op, b) => op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : op === '÷' ? a / b : a ** b;
function nextStep(t) {
  let lo = 0, hi = t.length, inside = false;
  const c = t.indexOf(')');
  if (c >= 0) { const open = t.lastIndexOf('(', c); lo = open + 1; hi = c; inside = true; if (hi - lo === 1) return { from: open, to: c, repl: [t[lo]], rule: 'brackets' }; }
  const seg = t.slice(lo, hi); let rule = 'powers', k = seg.indexOf('^');
  if (k < 0) { k = seg.findIndex(x => x === '×' || x === '÷'); rule = '× and ÷'; }
  if (k < 0) { k = seg.findIndex(x => x === '+' || x === '−'); rule = '+ and −'; }
  if (k < 0) return null;
  const i = lo + k;
  return { from: i - 1, to: i + 1, repl: [fmtNum(applyOp(num(t[i - 1]), t[i], num(t[i + 1])))], rule: inside ? 'brackets' : rule };
}
const applyStep = (t, n) => [...t.slice(0, n.from), ...n.repl, ...t.slice(n.to + 1)];
const runAll = t => { const out = [t]; for (let g = 0; g < 40; g++) { const n = nextStep(out.at(-1)); if (!n) break; out.push(applyStep(out.at(-1), n)); } return out; };
const evalTokens = t => num(runAll(t).at(-1)[0]);
const withBr = (b, a, c) => a < c ? [...b.slice(0, a), '(', ...b.slice(a, c), ')', ...b.slice(c)] : b;
const tw = t => /^[()]$/.test(t) ? 22 : isNumTok(t) ? Math.max(40, 18 + 15 * t.length) : 36;
function layout(t, gap) {
  const ws = t.map(tw), tot = ws.reduce((a, b) => a + b, 0) + gap * (t.length - 1); let x = 400 - tot / 2;
  return t.map((tok, i) => { const o = { tok, l: x, w: ws[i] }; x += ws[i] + gap; return o; });
}
function tokenRow(L, y, mark, dim) {
  return `<g opacity="${dim ? .6 : 1}">` + L.map((e, i) => {
    const cx = e.l + e.w / 2;
    if (/^[()]$/.test(e.tok)) return T(cx, y + 31, e.tok, { size: 36, w: 600 });
    return box(e.l, y, e.w, 40, i === mark ? FILL.g : isNumTok(e.tok) ? FILL.b : FILL.y) + T(cx, y + 28, e.tok, { size: 22 });
  }).join('') + '</g>';
}
const slotX = (L, k) => k === 0 ? L[0].l - 11 : k === L.length ? L.at(-1).l + L.at(-1).w + 11 : (L[k - 1].l + L[k - 1].w + L[k].l) / 2;
const orderEngine = {
  vb: '0 0 800 440',
  render(s) {
    let o = '';
    if (s.place) {
      const L = layout(s.base, 22), n = L.length, a = s.a, b = s.b, sa = slotX(L, a), sb = slotX(L, b);
      if (a < b) o += `<rect x="${sa}" y="54" width="${sb - sa}" height="72" rx="10" fill="#fdf0d8"/>`;
      o += tokenRow(L, 70, -1, false);
      if (a < b) o += `<path d="M${sa + 8} 54Q${sa - 10} 90 ${sa + 8} 126" fill="none" stroke="${C.o}" stroke-width="5"/><path d="M${sb - 8} 54Q${sb + 10} 90 ${sb - 8} 126" fill="none" stroke="${C.o}" stroke-width="5"/>`;
      o += `<line x1="${sa}" y1="130" x2="${sa}" y2="180" stroke="${MUT}" stroke-width="1.5" stroke-dasharray="4 4"/><line x1="${sb}" y1="130" x2="${sb}" y2="230" stroke="${MUT}" stroke-width="1.5" stroke-dasharray="4 4"/>`
        + T(sa - 22, 186, 'open', { size: 15, a: 'end' }) + T(sb - 22, 236, 'close', { size: 15, a: 'end' })
        + handle('a', sa, 180, FILL.o, 'where the opening bracket goes', `slot ${a}`) + handle('b', sb, 230, FILL.o, 'where the closing bracket goes', `slot ${b}`);
      const toks = withBr(s.base, a, b);
      return o + T(400, 330, `= ${fmtNum(evalTokens(toks))}`, { size: 54, w: 800 }) + T(400, 385, toks.join(' '), { size: 22 });
    }
    s.lines.forEach((t, r) => {
      const y = 34 + r * 56, last = r === s.lines.length - 1, L = layout(t, 6);
      if (last && s.hint) { const n = nextStep(t); if (n) { const A = L[n.from], B = L[n.to]; o += `<rect x="${A.l - 7}" y="${y - 7}" width="${B.l + B.w - A.l + 14}" height="54" rx="12" fill="#fdf0d8" stroke="${C.o}" stroke-width="3"/>`; } }
      o += tokenRow(L, y, last && r > 0 ? s.mark : -1, !last) + T(22, y + 28, r ? `step ${r}` : 'start', { size: 14, a: 'start' });
    });
    return o;
  },
  drag(id, pt, s) {
    const L = layout(s.base, 22); let best = 0;
    for (let k = 0; k <= L.length; k++) if (Math.abs(slotX(L, k) - pt.x) < Math.abs(slotX(L, best) - pt.x)) best = k;
    return { [id]: best };
  },
  key(id, key, s) { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[key]; return d ? { [id]: clamp(s[id] + d, 0, s.base.length) } : null; },
};
const step1 = s => { const t = s.lines.at(-1), n = nextStep(t); return n ? { lines: [...s.lines, applyStep(t, n)], mark: n.from, hint: true } : {}; };
const stepActs = [['do the next step', step1], ['start again', s => ({ lines: [s.lines[0]], mark: -1 })]];
const tk = str => str.split(' ');
const orderLesson = {
  id: 'order-of-operations', part: 1, title: 'Order of Operations', mins: 10, level: 'Beginner', engine: orderEngine,
  blurb: 'One line of sums, many things to do. A fixed order tells you which to do first.',
  learn: ['Each step turns two boxes and a sign into one box', 'Multiply and divide before add and take away', 'Brackets go first', 'Powers come before multiply and divide'],
  base: { lines: [tk('3 + 4 − 2')], hint: true, mark: -1 },
  stats: s => s.place ? (() => { const t = withBr(s.base, s.a, s.b); return [['EXPRESSION', t.join(' ')], ['ANSWER', fmtNum(evalTokens(t))]]; })()
    : (() => { const t = s.lines.at(-1), n = nextStep(t); return [['STEP', s.lines.length - 1], ['NEXT UP', n ? (s.hint ? n.rule : '—') : 'done'], ['RESULT', t.length === 1 ? t[0] : '—']]; })(),
  steps: [
    { t: 'Boxes collapse', tag: 'IDEA', set: { lines: [tk('3 + 4 − 2')], hint: true, mark: -1 }, actions: stepActs,
      body: `<p>A line of boxes is a sum to do. Each step takes two numbers and the sign between them, and turns them into one box.</p><p>Press the button. The orange frame shows what happens next. The new box is green.</p><p>Here the signs are + and −. At the same level you go from left to right.</p>`,
      key: 'Each step collapses two numbers and one sign into one number, until one box is left.' },
    { t: 'Which answer is right?', tag: 'PREDICT', set: { lines: [tk('2 + 3 × 4')], hint: false, mark: -1 },
      body: `<p>Two friends read 2 + 3 × 4. One goes from left to right. The other does the × first.</p><p>Which answer does mathematics use?</p>`,
      predict: { options: ['20', '14', '9'], answer: 1, reveal: { lines: runAll(tk('2 + 3 × 4')), hint: true, mark: 0 },
        why: 'Mathematics has one rule: × and ÷ go before + and −. So 3 × 4 = 12 first, and then 2 + 12 = 14. Think of 2 loose pens and 3 boxes of 4 pens: that is 14 pens.' } },
    { t: '× and ÷ go first', tag: 'IDEA', set: { lines: [tk('5 + 2 × 6 − 8 ÷ 4')], hint: true, mark: -1 }, actions: stepActs,
      body: `<p>Press the button and watch the frame jump over the + to find the ×.</p><p>Multiplication and division bind tighter. They go first. Then + and −, from left to right.</p>`,
      key: 'First × and ÷. Then + and −. At the same level, go from left to right.', changed: ['A longer line', 'The frame always picks × or ÷ before + or −'] },
    { t: 'Make it 20', tag: 'TRY IT', set: { place: true, base: tk('2 + 3 × 4'), a: 2, b: 5 }, goal: s => evalTokens(withBr(s.base, s.a, s.b)) === 20, sol: { a: 0, b: 3 }, goalText: 'Move the brackets so the answer is 20.',
      body: `<p>A pair of brackets says "do this part first". Drag the two orange knobs to move the brackets.</p><p>Right now they wrap 3 × 4, so the answer is 14. Where must they go to make 20?</p>` },
    { t: 'Brackets go first', tag: 'IDEA', set: { lines: [tk('( 2 + 3 ) × 4')], hint: true, mark: -1 }, actions: stepActs,
      body: `<p>Brackets are the strongest sign. What is inside is done first, and then the pair is dropped.</p><p>Press the button. (2 + 3) × 4 gives 20, while 2 + 3 × 4 gives 14. The same numbers in a different order give a different answer.</p>`,
      key: 'Brackets first. They override the other rules.' },
    { t: 'A raised number', tag: 'PREDICT', set: { lines: [tk('3 × 2 ^ 2')], hint: false, mark: -1 },
      body: `<p>A raised number is a power. In boxes we write it as ^, so 2 ^ 2 means 2<sup>2</sup>.</p><p>What is 3 × 2 ^ 2?</p>`,
      predict: { options: ['36', '12', '18'], answer: 1, reveal: { lines: runAll(tk('3 × 2 ^ 2')), hint: true, mark: 0 },
        why: 'A power is done before × and ÷. So 2<sup>2</sup> = 4 first, and then 3 × 4 = 12. Doing 3 × 2 first would give 6, and 6<sup>2</sup> = 36, which is wrong.' } },
    { t: 'The whole order', tag: 'IDEA', set: { lines: [tk('( 4 − 1 ) ^ 2 + 12 ÷ 3 × 2')], hint: true, mark: -1 }, actions: stepActs,
      body: `<p>Press the button until one box is left. Watch the order the frame follows.</p><p>Brackets, then powers, then × and ÷ from left to right, then + and − from left to right.</p>`,
      key: 'Brackets, powers, × and ÷, then + and −.' },
    { t: 'Place the brackets', tag: 'TRY IT', set: { place: true, base: tk('10 − 4 ÷ 2 + 1'), a: 2, b: 5 }, goal: s => evalTokens(withBr(s.base, s.a, s.b)) === 4, sol: { a: 0, b: 3 }, goalText: 'Move the brackets so the answer is 4.',
      body: `<p>Put one pair of brackets in 10 − 4 ÷ 2 + 1 so that the answer is 4.</p><p>Move the knobs and read the answer under the boxes.</p>` },
    { t: 'The order inside a model', tag: 'IDEA', set: { lines: [tk('3 × 4 + 2')], hint: true, mark: -1 }, actions: stepActs,
      body: `<p>The most common line in a neural network is w × x + b: multiply the input x by a number w, then add a number b. The × goes first, as you saw here.</p><p>Here w = 3, x = 4 and b = 2.</p>`,
      key: 'Many layers of a model compute w × x + b. The × goes first because of the order of operations.' },
    { t: 'Check yourself', tag: 'CHECK', set: { lines: [tk('2 + 3 × 4')], hint: true, mark: -1 }, actions: stepActs,
      body: `<p>Three fresh questions. Use the boxes if you want. Two right and the lesson is done.</p>`,
      quiz: () => { const a = R(2, 9), b = R(2, 6), c = R(2, 6), d = R(2, 5), e = R(2, 5), f = R(1, 9);
        return [{ q: `${a} + ${b} × ${c} =`, a: evalTokens([a, '+', b, '×', c].map(String)) },
          { q: `(${a} + ${b}) × ${c} =`, a: evalTokens(['(', a, '+', b, ')', '×', c].map(String)) },
          { q: `${d} × ${e}<sup>2</sup> − ${f} =`, a: evalTokens([d, '×', e, '^', 2, '−', f].map(String)) }]; } },
  ],
};

/* =====================================================================
   6. LOGIC  (custom: switches, a lamp, a truth table and a Venn picture)
   ===================================================================== */
const TV = (op, p, q) => ({ id: p === 1, not: p === 0, and: p === 1 && q === 1, or: p === 1 || q === 1, imp: p === 0 || q === 1, conv: q === 0 || p === 1 })[op];
const STMT = { id: 'it rains', not: 'it does not rain', and: 'it rains and the road is wet', or: 'it rains or the road is wet', imp: 'if it rains, the road is wet', conv: 'if the road is wet, it rains' };
const lockOf = (s, id) => (s.lock || []).includes(id);
const logicEngine = {
  vb: '0 0 800 440',
  render(s) {
    const lit = !s.hide && TV(s.op, s.p, s.q), f = (pp, qq) => !s.hide && TV(s.op, pp, qq) ? FILL.y : PAPER;
    let o = `<clipPath id="cq"><circle cx="590" cy="220" r="105"/></clipPath>`;
    const sw = (id, y, label, col, on) => T(30, y - 22, label, { size: 15, a: 'start' }) + box(78, y - 14, 134, 28, on ? col : '#e8dfd0', { rx: 14, sw: 2.5 })
      + (lockOf(s, id) ? `<circle cx="${on ? 200 : 90}" cy="${y}" r="12" fill="${col}" stroke="${INK}" stroke-width="2.5"/>` : handle(id, on ? 200 : 90, y, col, `switch ${id.toUpperCase()}, on means true`, on ? 'on' : 'off'))
      + T(90, y + 32, 'off', { size: 14, w: 600 }) + T(200, y + 32, 'on', { size: 14, w: 600 });
    o += sw('p', 62, 'P: it rains', FILL.g, s.p === 1);
    if (!s.single) o += sw('q', 150, 'Q: the road is wet', FILL.o, s.q === 1);
    o += `<circle cx="70" cy="228" r="22" fill="${lit ? FILL.y : '#e8dfd0'}" stroke="${INK}" stroke-width="2.5"/>` + T(108, 236, s.hide ? '?' : lit ? 'TRUE' : 'FALSE', { size: 24, w: 800, a: 'start' });
    if (s.table) {
      const rows = s.single ? [[1, 0], [0, 0]] : [[1, 1], [1, 0], [0, 1], [0, 0]], X = [60, 140, 228];
      o += T(X[0], 290, 'P', { size: 15 }) + (s.single ? '' : T(X[1], 290, 'Q', { size: 15 })) + T(X[2], 290, 'statement', { size: 15 });
      rows.forEach(([pp, qq], k) => {
        const y = 300 + k * 27, cur = pp === s.p && (s.single || qq === s.q);
        if (cur) o += `<rect x="24" y="${y}" width="270" height="25" rx="6" fill="#fdf0d8" stroke="${C.o}" stroke-width="2"/>`;
        o += T(X[0], y + 19, pp ? 'true' : 'false', { size: 14, w: 600 }) + (s.single ? '' : T(X[1], y + 19, qq ? 'true' : 'false', { size: 14, w: 600 })) + T(X[2], y + 19, TV(s.op, pp, qq) ? 'true' : 'false', { size: 14 });
      });
    }
    // Venn picture
    o += box(300, 40, 470, 360, f(0, 0), { rx: 10, sw: 2.5 }) + T(312, 66, 'all days', { size: 15, a: 'start', w: 600 });
    o += `<circle cx="480" cy="220" r="105" fill="${f(1, 0)}"/>`;
    if (!s.single) o += `<circle cx="590" cy="220" r="105" fill="${f(0, 1)}"/><g clip-path="url(#cq)"><circle cx="480" cy="220" r="105" fill="${f(1, 1)}"/></g>`;
    o += `<circle cx="480" cy="220" r="105" fill="none" stroke="${C.g}" stroke-width="4"/>` + T(s.single ? 480 : 430, 104, 'P: it rains', { size: 15 });
    if (!s.single) o += `<circle cx="590" cy="220" r="105" fill="none" stroke="${C.o}" stroke-width="4"/>` + T(640, 104, 'Q: wet road', { size: 15 });
    const dx = s.single ? (s.p ? 480 : 350) : s.p && s.q ? 535 : s.p ? 430 : s.q ? 640 : 350, dy = s.single ? (s.p ? 220 : 350) : (s.p || s.q) ? 220 : 350;
    return o + `<circle cx="${dx}" cy="${dy}" r="14" fill="${INK}" stroke="${PAPER}" stroke-width="3"/>` + T(535, 424, 'black dot: what the switches say now', { size: 14, w: 600 });
  },
  drag(id, pt) { return { [id]: pt.x > 145 ? 1 : 0 }; },
  key(id, key, s) { const m = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: 0, ArrowDown: 0 }[key]; return key === ' ' || key === 'Enter' ? { [id]: 1 - s[id] } : m != null ? { [id]: m } : null; },
};
const tf = v => v ? 'true' : 'false';
const logicLesson = {
  id: 'logic', part: 3, title: 'Logic', mins: 10, level: 'Beginner', engine: logicEngine,
  blurb: 'Statements are true or false. Switches show how "and", "or", "not" and "if ... then" combine them.',
  learn: ['A statement is true or false', 'not flips it, and needs both, or needs one', '"If P then Q" is false in only one case', 'The reverse statement is a different question'],
  base: { op: 'id', p: 1, q: 0 },
  stats: s => [['P: IT RAINS', tf(s.p)], ['Q: THE ROAD IS WET', s.single ? '—' : tf(s.q)], ['STATEMENT', STMT[s.op]], ['THE STATEMENT IS', s.hide ? '?' : tf(TV(s.op, s.p, s.q))]],
  steps: [
    { t: 'True or false', tag: 'IDEA', set: { op: 'id', single: true, p: 1 },
      body: `<p>Logic starts with a <b>statement</b>: a sentence that is either true or false. Call this one P: "it rains".</p><p>The switch says whether P is true. The green circle holds every day when it rains. The black dot shows today.</p><p>Move the switch. Yellow means the statement is true.</p>`,
      key: 'A statement is true or false. It cannot be both, and it cannot be neither.' },
    { t: 'Not', tag: 'TRY IT', set: { op: 'not', single: true, p: 1 }, goal: s => s.p === 0, sol: { p: 0 }, goalText: 'Make the statement "it does not rain" true.',
      body: `<p>Put <b>not</b> in front of a statement and it flips: true becomes false, and false becomes true.</p><p>The statement is now "it does not rain". Move the switch until the lamp lights.</p>` },
    { t: 'And', tag: 'TRY IT', set: { op: 'and', p: 1, q: 0 }, goal: s => s.p === 1 && s.q === 1, sol: { q: 1 }, goalText: 'Light the lamp for "it rains and the road is wet".',
      body: `<p>Now there are two statements. P is "it rains". Q is "the road is wet".</p><p>The statement "P <b>and</b> Q" says both are true. Set the switches to make it true.</p>` },
    { t: 'And, or: four cases', tag: 'IDEA', set: { op: 'and', p: 1, q: 1, table: true }, actions: [['show AND', () => ({ op: 'and' })], ['show OR', () => ({ op: 'or' })]],
      body: `<p>Two switches give four cases. The table lists them, and the orange row is the one set now.</p><p>AND is true only in the first row, when both are true. <b>OR</b> is true when at least one is true. In logic, "or" also allows both.</p>`,
      key: 'P and Q: both are true. P or Q: at least one is true.', changed: ['A table of all four cases', 'Two buttons to switch between AND and OR'] },
    { t: 'If it rains, the road is wet', tag: 'PREDICT', set: { op: 'imp', p: 1, q: 1, hide: true },
      body: `<p>Now a statement of the form "if P then Q": "if it rains, the road is wet". It is like a promise.</p><p>In which case is the promise <b>false</b>?</p>`,
      predict: { options: ['It rains and the road is dry', 'It does not rain and the road is wet', 'It does not rain and the road is dry'], answer: 0, reveal: { hide: false, table: true, p: 1, q: 0 },
        why: 'The promise says what happens when it rains. It is broken only if it rains and the road stays dry. If it does not rain, the promise says nothing, so nobody can break it, even if the road is wet from a hose.' } },
    { t: '"If ... then" in full', tag: 'IDEA', set: { op: 'imp', p: 0, q: 1, table: true },
      body: `<p>"If P then Q" is false in exactly one case: P true and Q false. In all the other three cases it is true.</p><p>When P is false, the statement is true, because the promise was not broken. Move both switches and check each row.</p>`,
      key: '"If P then Q" is false only when P is true and Q is false.' },
    { t: 'The reverse', tag: 'PREDICT', set: { op: 'imp', p: 0, q: 1 },
      body: `<p>The road is wet and it is not raining. The statement "if it rains, the road is wet" is true here.</p><p>Is the reverse statement, "if the road is wet, it rains", also true here?</p>`,
      predict: { options: ['Yes, a wet road means rain', 'No, the road can be wet for another reason', 'Yes, because the first one is true'], answer: 1, reveal: { op: 'conv', table: true },
        why: 'The reverse says a wet road always comes from rain. But a hose or a spilled bucket can wet a road. Here the reverse is false while the first statement is true. A statement and its reverse are different questions.' } },
    { t: 'Break the reverse', tag: 'TRY IT', set: { op: 'conv', p: 1, q: 1 }, goal: s => !TV('conv', s.p, s.q), sol: { p: 0 }, goalText: 'Make "if the road is wet, it rains" false.',
      body: `<p>The statement is now "if the road is wet, it rains". Set the switches so that it is false. Remember: an "if ... then" is false only when the "if" part is true and the "then" part is false.</p>` },
    { t: 'Logic in AI work', tag: 'IDEA', set: { op: 'and', p: 1, q: 1, table: true },
      body: `<p>Programs around a model use and, or and not all the time. A data filter might keep a text only if it is in English and has more than 50 words.</p><p>The reverse mistake is common too. "If a model is correct, it passes my tests" does not mean "if it passes my tests, it is correct".</p>`,
      key: 'Filters are built from and, or and not. "If A then B" is not the same as "if B then A".' },
    { t: 'Check yourself', tag: 'CHECK', set: { op: 'imp', p: 1, q: 1, table: true },
      body: `<p>Three fresh questions. Use the switches if you want. Two right and the lesson is done.</p>`,
      quiz: () => { const forms = [['and', 'P and Q'], ['or', 'P or Q'], ['imp', 'if P then Q'], ['conv', 'if Q then P'], ['not', 'not P']];
        return [0, 1, 2].map(() => { const [op, txt] = forms[R(0, 4)], p = R(0, 1), q = R(0, 1);
          return { q: `P is ${tf(p)} and Q is ${tf(q)}. Type 1 if "${txt}" is true, and 0 if it is false.`, a: TV(op, p, q) ? 1 : 0 }; }); } },
  ],
};

/* =====================================================================
   7. THE SYMBOLS  (custom: sets as dots inside two circles)
   ===================================================================== */
const DOTS = [[150, 220], [230, 300], [290, 170], [330, 260], [410, 190], [450, 300], [520, 230], [590, 170], [650, 280]];
const inA = i => Math.hypot(DOTS[i - 1][0] - 260, DOTS[i - 1][1] - 215) <= 125;
const inB = (s, i) => Math.hypot(DOTS[i - 1][0] - s.bx, DOTS[i - 1][1] - 215) <= 85;
const NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const setA = () => NUMS.filter(inA), setB = s => NUMS.filter(i => inB(s, i));
const setStr = a => a.length ? `{ ${a.join(', ')} }` : '{ }';
const subsetAB = s => setB(s).every(inA);
const claimText = (c, s) => typeof c.t === 'function' ? c.t(s) : c.t;
const setsEngine = {
  vb: '0 0 800 440',
  render(s) {
    let o = `<circle cx="260" cy="215" r="125" fill="${FILL.g}" fill-opacity=".45" stroke="${C.g}" stroke-width="4"/>` + T(140, 104, 'A', { size: 26, w: 800 });
    if (!s.hideB) o += `<circle cx="${s.bx}" cy="215" r="85" fill="${FILL.o}" fill-opacity=".5" stroke="${C.o}" stroke-width="4"/>` + T(s.bx + 36, 124, 'B', { size: 26, w: 800 });
    NUMS.forEach(i => {
      const a = inA(i), b = !s.hideB && inB(s, i), [x, y] = DOTS[i - 1];
      o += `<circle cx="${x}" cy="${y}" r="15" fill="${s.plain ? PAPER : a && b ? FILL.p : a ? FILL.g : b ? FILL.o : PAPER}" stroke="${INK}" stroke-width="2"/>` + T(x, y + 5, i, { size: 15 });
      if (s.ring && i > s.th) o += `<circle cx="${x}" cy="${y}" r="21" fill="none" stroke="${C.r}" stroke-width="3" stroke-dasharray="4 3"/>`;
    });
    (s.claims || []).forEach((c, k) => { o += T(40, 380 + k * 24, `${claimText(c, s)}   →   ${tf(c.f(s))}`, { size: 16, a: 'start', halo: true }); });
    if (!s.hideB) o += T(770, 424, 'green: only A   orange: only B   purple: both', { size: 14, a: 'end', w: 600 }) + handle('bx', s.bx, 130, FILL.o, 'move set B sideways', `centre ${s.bx}`);
    if (s.ring) o += T(770, 40, 'red ring: the number is bigger than ' + s.th, { size: 14, a: 'end', w: 600 });
    return o;
  },
  drag(id, pt) { return { bx: clamp(Math.round(pt.x / 20) * 20, 180, 640) }; },
  key(id, key, s) { const d = { ArrowRight: 20, ArrowUp: 20, ArrowLeft: -20, ArrowDown: -20 }[key]; return d ? { bx: clamp(s.bx + d, 180, 640) } : null; },
};
const memA = s => s.plain ? '?' : setStr(setA());
const symbolsLesson = {
  id: 'symbols', part: 3, title: 'The Symbols', mins: 10, level: 'Beginner', engine: setsEngine,
  blurb: 'Math writes ideas in short signs. Learn to read six of them aloud, with a picture each time.',
  learn: ['A set is a collection, and ∈ says "is in"', '∩ and ∪ mean "in both" and "in either"', '⊂ means "is inside"', '∀ means "for every", ∃ means "there is at least one"'],
  base: { bx: 560, th: 2 },
  stats: s => s.hideB ? [['SET A', memA(s)], ['MEMBERS IN A', s.plain ? '?' : setA().length]]
    : [['SET A', memA(s)], ['SET B', s.plain ? '?' : setStr(setB(s))], ['A ∩ B', s.plain ? '?' : setStr(setA().filter(i => inB(s, i)))], ['A ∪ B', s.plain ? '?' : setStr(NUMS.filter(i => inA(i) || inB(s, i)))]],
  steps: [
    { t: 'A set is a collection', tag: 'IDEA', set: { hideB: true },
      body: `<p>A <b>set</b> is a collection of things. Each thing inside is a member. Here the things are numbered dots, and the set called A is the dots inside the green circle.</p><p>We list a set between curly brackets: A = { 1, 2, 3, 4 }. Read it "A is the set with members 1, 2, 3 and 4". The order does not matter.</p>`,
      key: 'A set is a collection of members.' },
    { t: '∈ means "is in"', tag: 'IDEA', set: { hideB: true, claims: [{ t: '4 ∈ A', f: () => inA(4) }, { t: '7 ∈ A', f: () => inA(7) }, { t: '7 ∉ A', f: () => !inA(7) }] },
      body: `<p>The sign <b>∈</b> says "is a member of". Read 4 ∈ A as "4 is in A". It is true, because dot 4 is inside the circle.</p><p>With a slash, ∉ says "is not in". Read 7 ∉ A as "7 is not in A".</p>`,
      key: 'x ∈ A reads "x is in A". x ∉ A reads "x is not in A".' },
    { t: 'Move B', tag: 'TRY IT', set: { bx: 600, claims: [{ t: '5 ∈ B', f: s => inB(s, 5) }, { t: '3 ∈ B', f: s => inB(s, 3) }] }, goal: s => inB(s, 5) && !inB(s, 3), sol: { bx: 420 }, goalText: 'Move B so that 5 is in B and 3 is not.',
      body: `<p>A second set, B, appears in orange. Drag its knob sideways. The dots inside it are its members.</p><p>Make 5 ∈ B true while 3 ∈ B is false.</p>` },
    { t: '∩ and ∪', tag: 'IDEA', set: { bx: 360 },
      body: `<p>Slide B over A. Dots in both circles turn purple.</p><p>The <b>intersection</b> A ∩ B is the set of members in both. Read it "A intersect B". The <b>union</b> A ∪ B is the set of members in A, in B, or in both. Read it "A union B".</p>`,
      key: 'A ∩ B: in both sets. A ∪ B: in at least one.', changed: ['Two new readouts: A ∩ B and A ∪ B', 'Purple dots are in both circles'] },
    { t: 'Slide B away', tag: 'PREDICT', set: { bx: 380 },
      body: `<p>Now B overlaps A, with one dot in both. You drag B far to the right, until the circles no longer touch.</p><p>What is A ∩ B then?</p>`,
      predict: { options: ['{ 4 }', 'A set with no members', 'All the dots'], answer: 1, reveal: { bx: 620 },
        why: 'No dot can be in both circles when they do not touch. The intersection has no members. It is called the <b>empty set</b> and is written { }. It is still a set, like an empty bag is still a bag.' } },
    { t: '⊂ means "is inside"', tag: 'IDEA', set: { bx: 320, claims: [{ t: 'B ⊂ A', f: subsetAB }] },
      body: `<p>When every member of B is also a member of A, B is a <b>subset</b> of A. We write B ⊂ A and read "B is a subset of A".</p><p>Here B = { 3, 4 } and both are in A. Slide B sideways and watch the statement stop being true.</p>`,
      key: 'B ⊂ A: every member of B is also in A.' },
    { t: 'Make B ⊂ A', tag: 'TRY IT', set: { bx: 500, claims: [{ t: 'B ⊂ A', f: subsetAB }] }, goal: s => subsetAB(s) && setB(s).length > 0, sol: { bx: 320 }, goalText: 'Move B until every dot in B is also in A. B must hold at least one dot.',
      body: `<p>At the moment B holds dot 7, which is not in A. Move B until B ⊂ A is true again.</p>` },
    { t: 'Every, or at least one', tag: 'PREDICT', set: { hideB: true, th: 2 },
      body: `<p>Look at set A and the numbers on its dots.</p><p>First statement: <b>every</b> member of A is bigger than 2. Second statement: <b>at least one</b> member of A is bigger than 2.</p><p>Which statements are true?</p>`,
      predict: { options: ['Both are true', 'Only the second is true', 'Only the first is true'], answer: 1,
        reveal: { ring: true, claims: [{ t: 'every member of A is bigger than 2', f: () => setA().every(i => i > 2) }, { t: 'some member of A is bigger than 2', f: () => setA().some(i => i > 2) }] },
        why: 'A = { 1, 2, 3, 4 }. The members 1 and 2 are not bigger than 2, so "every" fails. The members 3 and 4 are bigger than 2, so "at least one" holds.' } },
    { t: '∀ and ∃', tag: 'IDEA', set: { hideB: true, th: 2, ring: true, claims: [{ t: s => `∀ x ∈ A, x > ${s.th}`, f: s => setA().every(i => i > s.th) }, { t: s => `∃ x ∈ A, x > ${s.th}`, f: s => setA().some(i => i > s.th) }] }, controls: [['th', 'the number x must beat', 0, 9, 1]],
      body: `<p><b>∀</b> means "for every". <b>∃</b> means "there is at least one". They shorten the two statements you have seen.</p><p>∀ x ∈ A, x > 2 reads "for every x in A, x is bigger than 2". ∃ x ∈ A, x > 2 reads "there is an x in A with x bigger than 2". Move the slider: red rings mark the dots that beat the number.</p><p>Papers about AI use these signs all the time, for example "for every example x in the data D". Now you can read them aloud.</p>`,
      key: '∀ means for every: all members must pass. ∃ means there is at least one: one member is enough.' },
    { t: 'Check yourself', tag: 'CHECK', set: { bx: 360 },
      body: `<p>Three fresh questions. The sets are written out in each question. Two right and the lesson is done.</p>`,
      quiz: () => { const pick = () => { const a = [...NUMS]; for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, 4).sort((x, y) => x - y); };
        const A = pick(), B = pick(), t = R(0, 6);
        return [{ q: `A = ${setStr(A)} and B = ${setStr(B)}. How many members does A ∩ B have?`, a: A.filter(x => B.includes(x)).length },
          { q: `A = ${setStr(A)} and B = ${setStr(B)}. How many members does A ∪ B have?`, a: new Set([...A, ...B]).size },
          { q: `A = ${setStr(A)}. Type 1 if "∀ x ∈ A, x > ${t}" is true, and 0 if it is false.`, a: A.every(x => x > t) ? 1 : 0 }]; } },
  ],
};

/* =====================================================================
   8. FUNCTIONS  (custom: a machine on the left, a graph on the right)
   ===================================================================== */
const FN = {
  dbl: { n: '× 2', tx: '2x', f: x => 2 * x, inv: y => [y / 2], undo: '÷ 2' },
  add3: { n: '+ 3', tx: 'x + 3', f: x => x + 3, inv: y => [y - 3], undo: '− 3' },
  sq: { n: 'square', tx: 'x²', f: x => x * x, inv: y => y < 0 ? [] : y === 0 ? [0] : [Math.sqrt(y), -Math.sqrt(y)], undo: 'square root' },
};
const hOf = s => x => s.g ? FN[s.g].f(FN[s.f].f(x)) : FN[s.f].f(x);
const listTxt = a => a.length ? a.map(fmt).join(' or ') : 'none';
function fplot(s) {
  const [xa, xb] = s.xr, [ya, yb] = s.yr, PL = 470, PT = 30, PW = 300, PH = 320, PB = PT + PH, h = hOf(s), d = s.dmax;
  const X = v => PL + (v - xa) / (xb - xa) * PW, Y = v => PB - (v - ya) / (yb - ya) * PH, ys = s.ys || Math.ceil((yb - ya) / 8);
  let o = `<clipPath id="fc"><rect x="${PL}" y="${PT}" width="${PW}" height="${PH}"/></clipPath>` + box(PL, PT, PW, PH, PAPER, { rx: 0, sw: 1.5 });
  for (let v = Math.ceil(xa); v <= xb; v += xb - xa > 10 ? 2 : 1) o += `<line x1="${X(v)}" y1="${PT}" x2="${X(v)}" y2="${PB}" class="g0"/>` + T(X(v), PB + 22, fmt(v), { size: 14 });
  for (let v = Math.ceil(ya / ys) * ys; v <= yb; v += ys) o += `<line x1="${PL}" y1="${Y(v)}" x2="${PL + PW}" y2="${Y(v)}" class="g0"/>` + T(PL - 8, Y(v) + 5, fmt(v), { size: 14, a: 'end' });
  o += '<g clip-path="url(#fc)">' + `<line x1="${PL}" y1="${Y(0)}" x2="${PL + PW}" y2="${Y(0)}" stroke="${INK}" stroke-width="2"/><line x1="${X(0)}" y1="${PT}" x2="${X(0)}" y2="${PB}" stroke="${INK}" stroke-width="2"/>`;
  const path = (fn, a, b) => { let p = ''; for (let k = 0; k <= 120; k++) { const x = a + (b - a) * k / 120; p += `${k ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(fn(x)).toFixed(1)}`; } return p; };
  if (s.view === 'two') { if (!s.hide) o += `<path d="${path(x => Math.sqrt(Math.max(0, x)), 0, xb)}" fill="none" stroke="${C.p}" stroke-width="3.5"/><path d="${path(x => -Math.sqrt(Math.max(0, x)), 0, xb)}" fill="none" stroke="${C.p}" stroke-width="3.5"/>`; }
  else {
    if (d < xb) o += `<path d="${path(h, xa, xb)}" fill="none" stroke="${MUT}" stroke-width="2" stroke-dasharray="5 5" opacity=".6"/>`;
    o += `<path d="${path(h, Math.max(xa, -d), Math.min(xb, d))}" fill="none" stroke="${C.p}" stroke-width="3.5"/>`;
  }
  if (s.vline && !s.hide) o += `<line x1="${X(s.x)}" y1="${Y(0)}" x2="${X(s.x)}" y2="${Y(h(s.x))}" stroke="${C.g}" stroke-width="2.5" stroke-dasharray="6 5"/>`;
  if (s.view === 'inv' && !s.hide) {
    const y = h(s.x);
    o += `<line x1="${PL}" y1="${Y(y)}" x2="${PL + PW}" y2="${Y(y)}" stroke="${C.b}" stroke-width="2.5" stroke-dasharray="6 5"/>`;
    FN[s.f].inv(y).forEach(x => { o += `<circle cx="${X(x)}" cy="${Y(y)}" r="7" fill="${FILL.g}" stroke="${INK}" stroke-width="2"/><line x1="${X(x)}" y1="${Y(y)}" x2="${X(x)}" y2="${Y(0)}" stroke="${C.g}" stroke-width="2" stroke-dasharray="4 4"/>`; });
  }
  if (s.view === 'two' && !s.hide && s.x >= 0) [1, -1].forEach(sg => { o += `<circle cx="${X(s.x)}" cy="${Y(sg * Math.sqrt(s.x))}" r="7" fill="${FILL.b}" stroke="${INK}" stroke-width="2"/>`; });
  o += '</g>';
  if (s.bands) {
    const ds = []; for (let k = 0; k <= 200; k++) ds.push(h(-d + 2 * d * k / 200)); const lo = Math.min(...ds), hi = Math.max(...ds);
    o += box(X(-d), PB - 9, Math.max(2, X(d) - X(-d)), 9, FILL.g, { rx: 2, sw: 1.5 }) + box(PL, Y(hi), 9, Math.max(2, Y(lo) - Y(hi)), FILL.b, { rx: 2, sw: 1.5 })
      + T(PL + 150, PB + 50, `domain (inputs): ${fmt(-d)} to ${fmt(d)}`, { size: 15 }) + T(PL + 150, PB + 74, `range (outputs): ${fmt(lo)} to ${fmt(hi)}`, { size: 15 });
  }
  if (!s.hide) o += handle('x', X(s.x), s.view === 'two' ? Y(0) : Y(h(s.x)), FILL.g, 'input of the machine', `x = ${fmt(s.x)}`);
  return o;
}
function machine(s) {
  const h = hOf(s), arrow = (a, b) => `<line x1="${a}" y1="185" x2="${b}" y2="185" stroke="${INK}" stroke-width="3" marker-end="url(#ah-ink)"/>`;
  let o = arrowDefs([['ink', INK]]);
  if (s.view === 'compose') {
    const m = FN[s.f].f(s.x), out = h(s.x);
    o += box(10, 157, 60, 56, FILL.g) + T(40, 192, fmt(s.x), { size: 22 }) + T(40, 146, 'input', { size: 14 }) + arrow(70, 90)
      + box(90, 140, 70, 90, FILL.y) + T(125, 192, FN[s.f].n, { size: 20 }) + T(125, 128, 'machine f', { size: 14 }) + arrow(160, 180)
      + box(180, 157, 60, 56, PAPER) + T(210, 192, fmt(m), { size: 22 }) + T(210, 146, 'after f', { size: 14 }) + arrow(240, 260)
      + box(260, 140, 70, 90, FILL.y) + T(295, 192, FN[s.g].n, { size: 20 }) + T(295, 128, 'machine g', { size: 14 }) + arrow(330, 350)
      + box(350, 157, 60, 56, FILL.b) + T(380, 192, fmt(out), { size: 22 }) + T(380, 146, 'output', { size: 14 })
      + T(210, 285, `g(f(${fmt(s.x)})) = ${fmt(out)}`, { size: 24 }) + T(210, 322, `f(x) = ${FN[s.f].tx}`, { size: 18 }) + T(210, 348, `g(x) = ${FN[s.g].tx}`, { size: 18 });
  } else if (s.view === 'two') {
    const sols = s.x < 0 ? [] : s.x === 0 ? [0] : [Math.sqrt(s.x), -Math.sqrt(s.x)];
    o += box(20, 150, 90, 70, FILL.g) + T(65, 193, fmt(s.x), { size: 26 }) + T(65, 138, 'input x', { size: 14 }) + arrow(110, 150)
      + box(150, 120, 130, 130, FILL.y) + T(215, 182, 'a number that', { size: 16 }) + T(215, 204, 'squares to x', { size: 16 }) + T(215, 108, 'the rule', { size: 14 });
    if (s.hide) o += `<line x1="280" y1="185" x2="320" y2="185" stroke="${INK}" stroke-width="3" marker-end="url(#ah-ink)"/>` + box(320, 150, 80, 70, PAPER, { dash: true }) + T(360, 193, '?', { size: 30 });
    else if (!sols.length) o += `<line x1="280" y1="185" x2="320" y2="185" stroke="${INK}" stroke-width="3" marker-end="url(#ah-ink)"/>` + box(320, 150, 80, 70, PAPER, { dash: true }) + T(360, 192, 'none', { size: 18 });
    else sols.forEach((v, k) => { const y = sols.length === 1 ? 150 : 108 + k * 90; o += `<line x1="280" y1="185" x2="320" y2="${y + 35}" stroke="${INK}" stroke-width="3" marker-end="url(#ah-ink)"/>` + box(320, y, 80, 70, FILL.b) + T(360, y + 43, fmt(v), { size: 26 }); });
    o += T(210, 300, s.hide ? 'how many outputs?' : `input ${fmt(s.x)}: ${sols.length} output${sols.length === 1 ? '' : 's'}`, { size: 22 });
  } else if (s.view === 'inv') {
    const y = h(s.x), sols = FN[s.f].inv(y);
    o += box(20, 150, 90, 70, FILL.b) + T(65, 193, fmt(y), { size: 26 }) + T(65, 138, 'output y', { size: 14 }) + arrow(110, 150)
      + box(150, 130, 130, 110, FILL.y) + T(215, 182, 'undo', { size: 20 }) + T(215, 208, FN[s.f].undo, { size: 17 }) + T(215, 118, 'undo machine', { size: 14 });
    if (s.hide) o += arrow(280, 320) + box(320, 150, 80, 70, PAPER, { dash: true }) + T(360, 193, '?', { size: 30 });
    else if (!sols.length) o += arrow(280, 320) + box(320, 150, 80, 70, PAPER, { dash: true }) + T(360, 192, 'none', { size: 18 });
    else sols.forEach((v, k) => { const yy = sols.length === 1 ? 150 : 108 + k * 90; o += `<line x1="280" y1="185" x2="320" y2="${yy + 35}" stroke="${INK}" stroke-width="3" marker-end="url(#ah-ink)"/>` + box(320, yy, 80, 70, FILL.g) + T(360, yy + 43, fmt(v), { size: 26 }); });
    o += T(210, 300, s.hide ? 'what comes back?' : `${fmt(y)} came from ${listTxt(sols)}`, { size: 22 });
  } else {
    const out = h(s.x);
    o += box(20, 150, 90, 70, FILL.g) + T(65, 193, fmt(s.x), { size: 26 }) + T(65, 138, 'input x', { size: 14 }) + arrow(110, 150)
      + box(150, 130, 130, 110, FILL.y) + T(215, 192, FN[s.f].n, { size: 28 }) + T(215, 118, 'machine f', { size: 14 }) + arrow(280, 320)
      + box(320, 150, 80, 70, FILL.b) + T(360, 193, fmt(out), { size: 26 }) + T(360, 138, 'output', { size: 14 })
      + T(210, 295, `f(${fmt(s.x)}) = ${fmt(out)}`, { size: 28 }) + T(210, 330, `f(x) = ${FN[s.f].tx}`, { size: 20 });
  }
  return o;
}
const funcEngine = {
  vb: '0 0 800 440',
  render: s => machine(s) + fplot(s),
  drag(id, pt, s) {
    const [xa, xb] = s.xr, v = xa + (pt.x - 470) / 300 * (xb - xa), lim = s.view === 'two' ? [xa, xb] : [-s.dmax, s.dmax];
    return { x: clamp(Math.round(v), lim[0], lim[1]) };
  },
  key(id, key, s) { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[key], lim = s.view === 'two' ? s.xr : [-s.dmax, s.dmax]; return d ? { x: clamp(s.x + d, lim[0], lim[1]) } : null; },
};
const functionsLesson = {
  id: 'functions', part: 3, title: 'Functions', mins: 10, level: 'Beginner', engine: funcEngine,
  blurb: 'A function is a machine: one input in, one output out. Learn to chain machines and to run them backwards.',
  learn: ['A function gives exactly one output for each input', 'Domain is the allowed inputs, range is the outputs', 'Two machines in a row make a composition', 'An inverse machine undoes a function'],
  base: { f: 'dbl', g: null, x: 2, dmax: 4, xr: [-4, 4], yr: [-9, 9], view: 'fn' },
  fix: s => { s.x = s.view === 'two' ? clamp(s.x, s.xr[0], s.xr[1]) : clamp(s.x, -s.dmax, s.dmax); },
  stats: s => {
    const h = hOf(s), y = s.view === 'two' ? null : h(s.x);
    if (s.view === 'compose') return [['INPUT x', fmt(s.x)], ['AFTER f', fmt(FN[s.f].f(s.x))], ['OUTPUT g(f(x))', fmt(y)]];
    if (s.view === 'two') return [['INPUT x', fmt(s.x)], ['OUTPUTS', s.hide ? '?' : listTxt(s.x < 0 ? [] : s.x === 0 ? [0] : [Math.sqrt(s.x), -Math.sqrt(s.x)])]];
    if (s.view === 'inv') return [['OUTPUT y', fmt(y)], ['THE UNDO MACHINE GIVES', s.hide ? '?' : listTxt(FN[s.f].inv(y))]];
    return [['INPUT x', fmt(s.x)], ['RULE', `f(x) = ${FN[s.f].tx}`], ['OUTPUT f(x)', fmt(y)]];
  },
  steps: [
    { t: 'A machine', tag: 'IDEA', set: {},
      body: `<p>A <b>function</b> is a machine. You put a number in, the machine follows a rule, and a number comes out.</p><p>This machine has the rule "× 2". Put in 2 and 4 comes out. We write f(2) = 4 and read "f of 2 is 4". The letter f is the name of the machine.</p><p>Drag the green knob on the graph to change the input.</p>`,
      key: 'A function turns each input into an output by one fixed rule.' },
    { t: 'Make it give 6', tag: 'TRY IT', set: { x: 2 }, goal: s => s.x === 3, sol: { x: 3 }, goalText: 'Find the input that makes the output 6.',
      body: `<p>Watch the blue output box while you drag the green knob.</p>` },
    { t: 'Is this a machine?', tag: 'PREDICT', set: { view: 'two', x: 4, xr: [-2, 9], yr: [-4, 4], hide: true },
      body: `<p>Here is a rule: "give back a number that squares to the input". Put in 4. Two numbers work: 2, because 2 × 2 = 4, and −2, because −2 × −2 = 4.</p><p>Is this rule a function?</p>`,
      predict: { options: ['Yes, any rule is a function', 'No, one input gives two outputs', 'Yes, because 4 is a square number'], answer: 1, reveal: { hide: false },
        why: 'A function must give exactly one output for each input. This rule gives two for the input 4, so it is not a function. On the graph, above x = 4 there are two points.' } },
    { t: 'One output for each input', tag: 'IDEA', set: { f: 'sq', x: -2, vline: true, yr: [-2, 16] },
      body: `<p>A function gives exactly one output for each input. The dashed line shows it: above each input there is one point on the curve, never two.</p><p>Two different inputs may share an output. Both 2 and −2 give 4 here. That is allowed. One input with two outputs is not.</p>`,
      key: 'One input, one output. Several inputs may share an output.' },
    { t: 'Domain and range', tag: 'IDEA', set: { f: 'sq', x: 1, dmax: 3, bands: true, yr: [-2, 16] }, controls: [['dmax', 'inputs go from −d to d, d =', 0, 4, 1]],
      body: `<p>The <b>domain</b> is the set of inputs the machine accepts. The <b>range</b> is the set of outputs it can give.</p><p>This machine squares. The green bar shows the domain, here −3 to 3. The blue bar shows the range, here 0 to 9.</p><p>Change the slider. The range follows the domain.</p>`,
      key: 'Domain: the inputs allowed. Range: the outputs you get.', changed: ['A green bar on the bottom edge: the domain', 'A blue bar on the left edge: the range'] },
    { t: 'Make the range 0 to 4', tag: 'TRY IT', set: { f: 'sq', x: 1, dmax: 4, bands: true, yr: [-2, 16] }, controls: [['dmax', 'inputs go from −d to d, d =', 0, 4, 1]], goal: s => s.dmax === 2, sol: { dmax: 2 }, goalText: 'Set the domain so the range runs from 0 to 4.',
      body: `<p>Change the domain until the machine gives outputs from 0 up to 4, and no more.</p>` },
    { t: 'Two machines in a row', tag: 'IDEA', set: { view: 'compose', f: 'dbl', g: 'add3', x: 2, yr: [-8, 16] }, actions: [['swap the machines', s => ({ f: s.g, g: s.f })]],
      body: `<p>Feed the output of one machine into another. This is a <b>composition</b>. The first machine doubles, the second adds 3. Put in 2: you get 4, then 7.</p><p>Press the button to swap the machines. Now 2 gives 5, then 10. The order matters.</p><p>A model works this way: each layer is a function, and the output of one layer is the input of the next. The whole model is many functions in a row.</p>`,
      key: 'g(f(x)): do f first, then g. A different order usually gives a different answer.' },
    { t: 'Can you undo x²?', tag: 'PREDICT', set: { view: 'inv', f: 'sq', x: 2, hide: true, yr: [-2, 16] },
      body: `<p>An undo machine runs a function backwards: you give it the output, and it gives back the input.</p><p>The machine squares, and the output is 4. Can one undo machine give back the input for every output?</p>`,
      predict: { options: ['Yes, the input is always 2', 'No, 4 came from 2 or from −2', 'Yes, because squaring is a rule'], answer: 1, reveal: { hide: false },
        why: 'The output 4 could come from 2 or from −2. The undo machine would need to give two answers, so squaring cannot be undone for all numbers. If you only allow inputs that are 0 or more, there is one answer, and that undo machine is the square root.' } },
    { t: 'Undo machines', tag: 'IDEA', set: { view: 'inv', f: 'dbl', x: 3, yr: [-9, 9] }, actions: [['undo × 2', () => ({ f: 'dbl', yr: [-9, 9] })], ['undo x²', () => ({ f: 'sq', yr: [-2, 16] })]],
      body: `<p>The undo machine is called the <b>inverse</b> of f. For "× 2" the undo is "÷ 2": 6 goes in, 3 comes out. Each output has exactly one input, so the inverse is a function.</p><p>For x² the undo gives two answers for most outputs. Press the second button, then drag the knob.</p>`,
      key: 'An inverse undoes a function. It is itself a function only when each output comes from exactly one input.' },
    { t: 'Check yourself', tag: 'CHECK', set: { f: 'dbl', x: 2 },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const a = R(2, 5), b = R(1, 9), k = R(1, 6), a2 = R(1, 5), b2 = R(2, 4), m = R(2, 5), c = R(1, 9), x0 = R(1, 9);
        return [{ q: `f(x) = ${a}x + ${b}. What is f(${k})?`, a: a * k + b }, { q: `f(x) = x + ${a2} and g(x) = ${b2}x. What is g(f(${k}))?`, a: b2 * (k + a2) },
          { q: `f(x) = ${m}x + ${c}. The output is ${m * x0 + c}. What input gave it?`, a: x0 }]; } },
  ],
};

/* =====================================================================
   9. WHAT A PROOF IS  (custom: L-shaped layers of dots, and a claim checker)
   ===================================================================== */
const isPrime = v => { if (v < 2) return false; for (let d = 2; d * d <= v; d++) if (v % d === 0) return false; return true; };
const factor = v => { for (let d = 2; d * d <= v; d++) if (v % d === 0) return d; return v; };
const polyV = (n, c) => n * n + n + c;
const PS = 36, PX = 60, PY = 400;
function oddView(s) {
  const n = s.n; let o = '';
  for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) {
    const layer = Math.max(i, j), fill = layer < n ? FILL.b : s.parts && i === n && j === n ? FILL.y : FILL.g;
    o += `<circle cx="${PX + (i - .5) * PS}" cy="${PY - (j - .5) * PS}" r="13" fill="${fill}" stroke="${INK}" stroke-width="1.8"/>`;
  }
  const terms = []; for (let k = 1; k <= n; k++) terms.push(2 * k - 1);
  const lines = []; for (let k = 0; k < terms.length; k += 5) lines.push((k ? '+ ' : '') + terms.slice(k, k + 5).join(' + '));
  lines[lines.length - 1] += ` = ${n * n}`;
  lines.forEach((l, k) => { o += T(605, 80 + k * 30, l, { size: 20 }); });
  let y = 80 + lines.length * 30 + 20;
  if (s.sq) { o += T(605, y, `${n} × ${n} = ${n * n}`, { size: 28, w: 800 }); y += 40; }
  if (s.parts && n > 1) {
    o += T(PX + n * PS + 14, PY - n * PS / 2 + 5, `${n - 1}`, { size: 16, a: 'start' }) + T(PX + (n - 1) * PS / 2, PY - n * PS - 8, `${n - 1}`, { size: 16 }) + T(PX + n * PS + 14, PY - (n - .5) * PS + 5, '+ 1', { size: 16, a: 'start' })
      + T(605, y, `newest layer: ${n - 1} + ${n - 1} + 1 = ${2 * n - 1}`, { size: 18 });
  }
  const sw = (c, t, yy) => `<rect x="450" y="${yy - 14}" width="18" height="18" rx="4" fill="${c}" stroke="${INK}" stroke-width="1.5"/>` + T(476, yy, t, { size: 15, a: 'start' });
  o += sw(FILL.b, 'earlier layers', 350) + sw(FILL.g, s.parts ? 'newest layer: two arms' : 'newest layer', 376) + (s.parts ? sw(FILL.y, 'newest layer: the corner', 402) : '');
  return o + handle('n', PX + n * PS, PY - n * PS, FILL.g, 'number of odd numbers added', `${n}`);
}
function claimView(s) {
  const c = s.c, m = s.m; let o = '';
  for (let n = 0; n <= 45; n++) {
    const x = 52 + (n % 12) * 58, y = 22 + Math.floor(n / 12) * 60;
    if (n > m) { o += box(x, y, 54, 56, 'none', { rx: 6, sw: 1 }); continue; }
    const ok = isPrime(polyV(n, c));
    o += box(x, y, 54, 56, ok ? FILL.g : FILL.r, { rx: 6, sw: ok ? 1.5 : 3 }) + T(x + 27, y + 22, n, { size: 15 }) + T(x + 27, y + 46, ok ? '✓' : '✗', { size: 20, w: 800 });
  }
  const v = polyV(m, c), p = isPrime(v), fct = factor(v);
  return o + T(400, 308, `Claim: n² + n + ${c} is prime for every n.  A ✓ means prime, a red ✗ means not prime.`, { size: 16 })
    + T(400, 346, `n = ${m}:  ${m}² + ${m} + ${c} = ${v}`, { size: 24 }) + T(400, 384, p ? `${v} is prime` : `${v} = ${fct} × ${v / fct}, so it is not prime`, { size: 24, w: 800 });
}
const proofEngine = {
  vb: '0 0 800 440',
  render: s => s.view === 'claim' ? claimView(s) : oddView(s),
  drag(id, pt) { return { n: clamp(Math.round(((pt.x - PX) / PS + (PY - pt.y) / PS) / 2), 1, 9) }; },
  key(id, key, s) { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[key]; return d ? { n: clamp(s.n + d, 1, 9) } : null; },
};
const oddActs = [['add the next odd number', s => ({ n: Math.min(9, s.n + 1) })], ['take the last one away', s => ({ n: Math.max(1, s.n - 1) })]];
const mSlide = hi => [['m', 'check up to n =', 0, hi, 1]];
const proofLesson = {
  id: 'proof', part: 3, title: 'What a Proof Is', mins: 10, level: 'Beginner', engine: proofEngine,
  blurb: 'Examples can suggest a pattern. A counterexample can kill a claim. Only a proof shows why it always holds.',
  learn: ['A sum of odd numbers can be drawn as a square', 'Checking examples does not prove a claim', 'One counterexample disproves a claim', 'A proof shows why a claim holds in every case'],
  base: { view: 'odd', n: 3, c: 41, m: 39 },
  stats: s => {
    if (s.view === 'claim') { let cnt = 0, first = null; for (let n = 0; n <= s.m; n++) { if (isPrime(polyV(n, s.c))) cnt++; else if (first == null) first = n; } return [['CHECKED UP TO n =', s.m], ['PRIMES FOUND', cnt], ['FIRST FAILURE AT n =', first == null ? 'none yet' : first]]; }
    return [['ODD NUMBERS ADDED', s.n], ['THE LAST ONE', 2 * s.n - 1], ['THE SUM', s.n * s.n], ...(s.sq ? [['n × n', `${s.n} × ${s.n} = ${s.n * s.n}`]] : [])];
  },
  steps: [
    { t: 'Add up odd numbers', tag: 'IDEA', set: { view: 'odd', n: 3 }, actions: oddActs,
      body: `<p>The odd numbers are 1, 3, 5, 7 and so on. Add the first three: 1 + 3 + 5 = 9.</p><p>Each layer of dots is one odd number: 1 dot, then 3 dots, then 5 dots. Press the button to add the next odd number and watch the sum.</p>`,
      key: 'A sum can be drawn as dots, with one layer for each number added.', changed: ['Dots in layers: earlier layers blue, the newest layer green'] },
    { t: 'The next sum', tag: 'PREDICT', set: { view: 'odd', n: 5 }, actions: oddActs,
      body: `<p>The sums so far are 1, 4, 9, 16, 25. They come from adding the first 1, 2, 3, 4 and 5 odd numbers.</p><p>What is the sum of the first 6 odd numbers?</p>`,
      predict: { options: ['30', '36', '41'], answer: 1, reveal: { n: 6 },
        why: 'The sums are 1, 4, 9, 16, 25, 36. They are the square numbers, and the dots make a real square each time.' } },
    { t: 'A pattern, then a claim', tag: 'IDEA', set: { view: 'odd', n: 6, sq: true }, actions: oddActs,
      body: `<p>Look at the dots. The first n odd numbers always seem to make a square with n rows and n columns. So the sum is n × n, which is n<sup>2</sup>.</p><p>That is a <b>claim</b>: "the sum of the first n odd numbers is n<sup>2</sup>". So far it is only a pattern seen in a few cases.</p>`,
      key: 'A pattern seen in a few cases is a claim, not yet a fact.' },
    { t: 'Check n = 8', tag: 'TRY IT', set: { view: 'odd', n: 3, sq: true }, actions: oddActs, goal: s => s.n === 8, sol: { n: 8 }, goalText: 'Set n to 8 and read the sum.',
      body: `<p>Test the claim yourself. Build the sum of the first 8 odd numbers and read the total.</p>` },
    { t: 'A famous claim', tag: 'PREDICT', set: { view: 'claim', c: 41, m: 39 },
      body: `<p>A claim: for every whole number n, the number n<sup>2</sup> + n + 41 is prime. A <b>prime</b> is a number bigger than 1 whose only factors are 1 and itself.</p><p>The checks passed for every n from 0 to 39. Will n = 40 pass too?</p>`,
      predict: { options: ['Yes, 40 passes mean it always works', 'No, n = 40 breaks the claim', 'It is impossible to say'], answer: 1, reveal: { m: 40 },
        why: 'n = 40 gives 1600 + 40 + 41 = 1681, and 1681 = 41 × 41. That is not prime. Forty passes did not make the claim true.' } },
    { t: 'One counterexample is enough', tag: 'IDEA', set: { view: 'claim', c: 41, m: 40 }, controls: mSlide(45),
      body: `<p>A case that breaks a claim is a <b>counterexample</b>. One is enough: the claim is false, however many cases passed.</p><p>The other direction does not work. Many passes never make a claim true. Slide the check up and down to see the 40 passes and the failure.</p>`,
      key: 'Examples never prove a claim for every case. One counterexample disproves it.' },
    { t: 'Find the first failure', tag: 'TRY IT', set: { view: 'claim', c: 17, m: 10 }, controls: mSlide(30), goal: s => s.m >= 16, sol: { m: 16 }, goalText: 'Slide until a red ✗ appears.',
      body: `<p>Try another claim: n<sup>2</sup> + n + 17 is prime for every n. Slide the check upward until a red ✗ appears.</p>` },
    { t: 'A proof shows why', tag: 'IDEA', set: { view: 'odd', n: 4, parts: true, sq: true }, actions: oddActs,
      body: `<p>A <b>proof</b> is an argument that shows why a claim must hold in every case, not only in the cases you tried.</p><p>Look at the newest layer. It is two arms of n − 1 dots plus one corner dot: (n − 1) + (n − 1) + 1 = 2n − 1. That is exactly the next odd number.</p><p>So adding the next odd number always grows a square into the next bigger square. This reason does not depend on n, so the claim is true for every n.</p>`,
      key: 'A proof gives a reason that works for every case, not a list of cases that worked.', changed: ['The newest layer is split into two arms and a corner'] },
    { t: 'Tests are not proofs', tag: 'IDEA', set: { view: 'odd', n: 7, sq: true }, actions: oddActs,
      body: `<p>A model is checked with test examples, like the checks for n = 0 to 39. A high score means it worked on those examples. It does not prove that it works on every input.</p><p>Proofs do exist for parts of the math inside AI, for example why a training step lowers the error under stated conditions. Most of what is known about large models comes from tests.</p>`,
      key: 'Tests show a model works on the cases tried. A proof says it works on every case.' },
    { t: 'Check yourself', tag: 'CHECK', set: { view: 'odd', n: 5, sq: true }, actions: oddActs,
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => { const n = R(4, 12), k = R(5, 30), c = R(3, 12);
        return [{ q: `What is the sum of the first ${n} odd numbers?`, a: n * n }, { q: `What is the ${k}th odd number?`, a: 2 * k - 1 },
          { q: `A claim says n<sup>2</sup> + n + ${c} is prime for every n. What is its value for n = ${c - 1}?`, a: polyV(c - 1, c) }]; } },
  ],
};

export default [decimalsLesson, percentagesLesson, ratiosLesson, powersLesson, orderLesson, logicLesson, symbolsLesson, functionsLesson, proofLesson];
