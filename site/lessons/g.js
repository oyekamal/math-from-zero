// Lessons g: statistics (part 9), information (part 11), computing with numbers (part 12).
// Randomness lives only in action buttons and in quiz(). Starting data and reveals use a seeded generator.
import { fmt, clamp, handle, arrowDefs, C, plot, bars } from '../engines.js';

const R = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const P = (...a) => a.map(x => `<p>${x}</p>`).join('');
const INK = '#1d1b18', MUT = '#6f675c';
const FILL = { g: '#b9dba0', o: '#f3c88d', b: '#a9c6ee', p: '#cfc0ee', r: '#f2aaa2', y: '#f6e2a0' };
const lcg = seed => () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const gaussFrom = rnd => () => { let u = 0; while (u === 0) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); };
const rg = gaussFrom(Math.random);          // only called inside actions
const sum = a => a.reduce((x, y) => x + y, 0);
const mean = a => sum(a) / a.length;
const f3 = n => Math.round(n * 1000) / 1000;
const fmtN = n => String(+n.toFixed(4));
const bitsStr = x => { const t = fmt(x); return `${t} ${t === '1' ? 'bit' : 'bits'}`; };
const log2 = Math.log2;
const ent = p => -sum(p.map(x => (x > 0 ? x * log2(x) : 0)));
const crossEnt = (p, q) => -sum(p.map((x, i) => (x > 0 ? x * log2(q[i]) : 0)));
const klDiv = (p, q) => sum(p.map((x, i) => (x > 0 ? (q[i] > 0 ? x * log2(x / q[i]) : Infinity) : 0)));
const showKL = v => (Number.isFinite(v) ? bitsStr(v) : '∞');
const normP = (v, floor = 0) => { const w = v.map(x => Math.max(x, floor)), t = sum(w); return t > 0 ? w.map(x => x / t) : w.map(() => 1 / w.length); };

/* ================================================================ 1. maximum likelihood */
const FL = ['H', 'H', 'T', 'H', 'H', 'H', 'T', 'H', 'T', 'H'];   // 7 heads, 3 tails
const lik = (p, k) => p ** k * (1 - p) ** (10 - k);
const llk = (p, k) => k * Math.log(p) + (10 - k) * Math.log(1 - p);
const mlDraw = s => {
  const d = { curves: [], dots: [], segs: [] };
  if (s.view === 'lik') {
    d.curves.push({ f: x => lik(x, s.k) * 1000, c: 'b', w: 4 });
    FL.forEach((f, i) => d.dots.push([.05 + .1 * i, 2.72, f === 'H' ? 'g' : 'o', f]));
    if (s.best) { const b = s.k / 10, h = lik(b, s.k) * 1000; d.segs.push([b, 0, b, h, 'ink', { dash: true }]); d.dots.push([b, h, 'r', 'best p = ' + fmt(b)]); }
  } else if (s.view === 'log') {
    d.curves.push({ f: x => llk(x, s.k), c: 'b', w: 4 });
    if (s.best) { const b = s.k / 10, h = llk(b, s.k); d.segs.push([b, -20, b, h, 'ink', { dash: true }]); d.dots.push([b, h, 'r', 'best p = ' + fmt(b)]); }
  }
  return d;
};
const flipsSvg = () => {
  let o = '';
  FL.forEach((f, i) => { const x = 110 + i * 64.5;
    o += `<circle cx="${x}" cy="180" r="27" fill="${f === 'H' ? FILL.g : FILL.o}" stroke="${INK}" stroke-width="2.5"/><text x="${x}" y="188" class="val">${f}</text>`; });
  return o + `<text x="400" y="266" class="lbl big">7 heads (green H) and 3 tails (orange T)</text>
    <text x="400" y="304" class="tick">Chance of heads = p. We do not know p.</text>`;
};
const mlEngine = {
  vb: plot.vb,
  render: s => (s.view === 'flips' ? flipsSvg() : plot.render(s)),
  drag: (id, pt, s) => plot.drag(id, pt, s),
  key: (id, k, s) => plot.key(id, k, s),
};
const mlH = [{ id: 'p', c: 'o', name: 'chance of heads p', snap: .05,
  on: (x, s) => (s.view === 'log' ? llk(x, s.k) : lik(x, s.k) * 1000), label: s => (s.best ? '' : 'p = ' + fmt(s.px)) }];
const LIKV = { view: 'lik', handles: mlH, x: [0, 1], y: [0, 3], px: .5 };
const LOGV = { view: 'log', handles: mlH, x: [.1, .9], y: [-20, -4], px: .5 };

const maxLikelihood = {
  id: 'maximum-likelihood', part: 9, title: 'Maximum Likelihood', mins: 10, level: 'Core', engine: mlEngine,
  blurb: 'You saw some data. Which setting of the world makes that data least surprising?',
  learn: ['Likelihood: how probable the data is for each setting', 'The best setting is the peak of that curve', 'Logs turn a product into a sum and keep the peak', 'Training a model is this search'],
  base: { view: 'flips', k: 7, px: .5, x: [0, 1], y: [0, 3], snap: .05, handles: [], best: false, draw: mlDraw },
  stats: s => (s.view === 'flips' ? [['HEADS', s.k], ['TAILS', 10 - s.k], ['FLIPS', 10]]
    : s.view === 'lik' ? [['p', fmt(s.px)], ['LIKELIHOOD × 1000', fmt(lik(s.px, s.k) * 1000)], ...(s.best ? [['BEST p', fmt(s.k / 10)]] : [])]
    : [['p', fmt(s.px)], ['LOG-LIKELIHOOD', fmt(llk(s.px, s.k))], ['HEADS OF 10', s.k], ...(s.best ? [['BEST p', fmt(s.k / 10)]] : [])]),
  steps: [
    { t: 'Ten flips of one coin', tag: 'IDEA',
      body: P('You flip a coin 10 times. It lands heads 7 times and tails 3 times.', 'You do not know if the coin is fair. Say the chance of heads is a number <b>p</b>, anywhere from 0 to 1.', 'Which p is the best guess?'),
      key: 'Maximum likelihood picks the p under which the data you saw was most likely to happen.' },
    { t: 'Your first guess', tag: 'PREDICT', body: P('Decide before the picture shows you. Which p fits 7 heads in 10 flips best?'),
      predict: { options: ['p = 0.5, because most coins are fair', 'p = 0.7', 'p = 1, because heads won'], answer: 1, reveal: { ...LIKV, px: .7 },
        why: 'The data has 7 heads in 10 flips, so p = 0.7 fits it best. The curve now on the screen scores every p. The next steps show how it is made.' } },
    { t: 'How likely is this data?', tag: 'IDEA', set: { ...LIKV },
      body: P('Pick one p, say 0.5. If that p is true, each head has chance 0.5 and each tail has chance 0.5. For these exact 10 flips, multiply ten chances: 0.5<sup>10</sup>, about 0.001.',
        'That number is the <b>likelihood</b> of the data for p = 0.5. For any p it is p<sup>7</sup> × (1 − p)<sup>3</sup>: seven heads, three tails.', 'The blue curve shows the likelihood for every p. Its height is scaled by 1000 so it is easy to read. Drag the dot.'),
      key: 'Likelihood = the chance of the data you saw, as a function of the setting p.', changed: ['A curve: likelihood for each p', 'Your 10 flips along the top'] },
    { t: 'Find the best p', tag: 'TRY IT', set: { ...LIKV, px: .3 }, goal: s => Math.abs(s.px - .7) < 1e-6, sol: { px: .7 }, goalText: 'Drag the dot to the top of the curve.',
      body: P('Slide along the curve. Watch the likelihood number at the top. Stop where it is largest.') },
    { t: 'The peak is 7 out of 10', tag: 'IDEA', set: { ...LIKV, px: .7, best: true },
      body: P('The curve peaks at p = 0.7. That is 7 heads out of 10 flips: the best p is the share of heads you saw.', `Choosing it is called <b>maximum likelihood</b>. At the peak the likelihood is ${fmt(lik(.7, 7) * 1000)} on this scale, which is ${fmtN(lik(.7, 7))}. Even the best p gives this exact order of flips only about 2 chances in 1000, because many orders are possible.`),
      key: 'The maximum of the likelihood curve is the maximum likelihood estimate.' },
    { t: 'Take the log', tag: 'PREDICT', set: { ...LIKV, px: .7 },
      body: P('Real data has thousands of flips. A product of thousands of small numbers is tiny and awkward.', 'So we take the <b>log</b> (the natural log, written ln). The log of a product is the sum of the logs. Also, a bigger input never gives a smaller ln.', 'Where does the peak of the log curve sit?'),
      predict: { options: ['At a smaller p than 0.7', 'At the same p, 0.7', 'At a bigger p than 0.7'], answer: 1, reveal: { ...LOGV, px: .7, best: true },
        why: 'ln keeps the order: if one p is better than another before the log, it is still better after. So the best p does not move. Only the heights change.' } },
    { t: 'A sum with the same peak', tag: 'IDEA', set: { ...LOGV, px: .7, best: true },
      body: P(`ln of p<sup>7</sup> × (1 − p)<sup>3</sup> is 7 × ln p + 3 × ln(1 − p). A sum, not a product. At p = 0.7 it equals ${fmt(llk(.7, 7))}.`, 'This is the <b>log-likelihood</b>. Its values are negative because ln of a number below 1 is negative. The peak is still at p = 0.7.'),
      key: 'Maximise the log-likelihood and you have maximised the likelihood. Sums are easier than products.', changed: ['Curve is now the log-likelihood', 'Same peak position'] },
    { t: 'Move the peak', tag: 'TRY IT', set: { ...LOGV, px: .5, best: true }, controls: [['k', 'heads out of 10', 2, 8]],
      goal: s => s.k === 4, sol: { k: 4 }, goalText: 'Change the data so the best p is 0.4.',
      body: P('Change how many heads you saw. The red dot marks the best p for that data.', 'Make the best p equal to 0.4.') },
    { t: 'Where this is inside a model', tag: 'IDEA', set: { ...LOGV, px: .7, best: true },
      body: P('A model has numbers inside it, called weights. Training asks: which weights make the training data most likely? It raises the log-likelihood.', 'This is the same as lowering a loss called cross-entropy, which comes later in this course.', 'The coin has one number, p. A language model has billions. The idea is the same.'),
      key: 'Training = finding the settings under which the data is most likely.' },
    { t: 'Check yourself', tag: 'CHECK', set: { ...LOGV, px: .7, best: true },
      body: P('Three fresh questions. Two right and the lesson is done.'),
      quiz: () => { const n = [10, 20, 25, 50][R(0, 3)], h = R(2, n - 2), n2 = 40, h2 = R(5, 35), p = [.2, .4, .5, .6, .8][R(0, 4)], x = -R(1, 4), y = -R(1, 4);
        return [{ q: `A coin lands heads ${h} times in ${n} flips. Best p (maximum likelihood)?`, a: +(h / n).toFixed(2) },
          { q: `A coin has chance p = ${p} of heads. Chance of heads then tails (in that order)?`, a: +(p * (1 - p)).toFixed(2) },
          { q: `Two chances have ln a = ${x} and ln b = ${y}. What is ln(a × b)?`, a: x + y }]; } },
  ],
};

/* ================================================================ 2. sampling */
const POPW = [1, 2, 4, 6, 8, 9, 7, 5, 3, 2], POPT = sum(POPW);
const POPM = sum(POPW.map((w, i) => w * (i + 1))) / POPT;
const POPSD = Math.sqrt(sum(POPW.map((w, i) => w * (i + 1 - POPM) ** 2)) / POPT);
const drawPop = (n, rnd = Math.random) => Array.from({ length: n }, () => { let r = rnd() * POPT, i = 0; while (r >= POPW[i]) { r -= POPW[i]; i++; } return i + 1; });
const smeans = (n, count, seed) => { const r = lcg(seed); return Array.from({ length: count }, () => mean(drawPop(n, r))); };
const bandsOf = s => [...(s.strip ? [{ n: s.n, c: 'o', m: s.hist }] : []), ...(s.fixed || [])];
const spreadOf = m => (m.length > 1 ? Math.max(...m) - Math.min(...m) : null);
const samplingEngine = {
  vb: '0 0 800 440',
  render(s) {
    const X = v => 60 + (v - .5) * 68, Y0 = 200;
    let o = `<line x1="50" y1="${Y0}" x2="750" y2="${Y0}" stroke="${INK}" stroke-width="2.5"/>`;
    for (let v = 1; v <= 10; v++) o += `<line x1="${X(v)}" y1="${Y0 - 6}" x2="${X(v)}" y2="${Y0 + 6}" stroke="${INK}" stroke-width="1.5"/><text x="${X(v)}" y="${Y0 + 24}" class="tick">${v}</text>`;
    if (s.pop) POPW.forEach((w, i) => { const h = w / POPT * 750;
      o += `<rect x="${X(i + 1) - 28}" y="${Y0 - h}" width="56" height="${h}" fill="${FILL.p}" fill-opacity=".8" stroke="${INK}" stroke-width="1.5"/>`; });
    else o += `<text x="400" y="110" class="lbl big">The crowd is hidden. You only see your sample.</text>`;
    const cnt = Array(11).fill(0);
    for (const v of s.sample) { const j = cnt[v]++; if (j < 20) o += `<circle cx="${X(v)}" cy="${Y0 - 6 - j * 7.5}" r="3.4" fill="#4c8a3a" stroke="${INK}" stroke-width="1"/>`; }
    if (s.sample.length) { const m = mean(s.sample);
      o += `<path d="M${X(m)} 232l-9 15h18z" fill="${FILL.g}" stroke="${INK}" stroke-width="2"/><text x="${X(m)}" y="268" class="lbl">sample mean ${fmt(m)}</text>`; }
    const bs = bandsOf(s), base = bs.length === 1 ? [410] : [340, 410], cap = bs.length === 1 ? 12 : 8;
    bs.forEach((b, bi) => {
      const yb = base[bi], bin = {};
      o += `<line x1="50" y1="${yb}" x2="750" y2="${yb}" stroke="${MUT}" stroke-width="1.5"/><text x="56" y="${yb - 8}" class="lbl" style="text-anchor:start">means of samples of ${b.n}</text>`;
      for (const m of b.m) { const key = Math.round(m * 10), j = bin[key] = (bin[key] || 0) + 1;
        if (j <= cap) o += `<circle cx="${X(key / 10)}" cy="${yb - 4 - (j - 1) * 8}" r="3.4" fill="${b.c === 'o' ? '#c77f1c' : '#3f78cf'}" stroke="${INK}" stroke-width="1"/>`; }
    });
    const bot = bs.length ? 410 : 0;
    if (bot) for (let v = 1; v <= 10; v++) o += `<text x="${X(v)}" y="432" class="tick sm">${v}</text>`;
    if (s.showMean) o += `<line x1="${X(POPM)}" y1="44" x2="${X(POPM)}" y2="${bot || 232}" stroke="${C.r}" stroke-width="2.5" stroke-dasharray="7 5"/><text x="${X(POPM)}" y="34" class="lbl" fill="${C.r}">true mean ${fmt(POPM)}</text>`;
    return o;
  },
  drag: () => null, key: () => null,
};
const sDraw = s => { const smp = drawPop(s.n); return { sample: smp, hist: [...s.hist, mean(smp)].slice(-40) }; };
const sDraw10 = s => { let h = [...s.hist], smp = s.sample; for (let i = 0; i < 10; i++) { smp = drawPop(s.n); h.push(mean(smp)); } return { sample: smp, hist: h.slice(-40) }; };
const B80 = [{ n: 80, c: 'b', m: smeans(80, 40, 13) }], B20 = { n: 20, c: 'o', m: smeans(20, 40, 12) };
const sampling = {
  id: 'sampling', part: 9, title: 'Sampling', mins: 10, level: 'Core', engine: samplingEngine,
  blurb: 'You cannot ask everyone. A few people picked at random tell you about the crowd, with some luck in it.',
  learn: ['A sample is a few picked at random from many', 'The sample mean jumps around the true mean', 'Bigger samples jump less', 'Four times the people halves the jump'],
  base: { n: 5, hn: 5, sample: drawPop(5, lcg(3)), hist: [], pop: false, showMean: false, strip: false, fixed: null, cmp: false, showJump: false },
  fix: s => { if (s.hn !== s.n) { s.hist = []; s.sample = []; s.hn = s.n; } },
  stats: s => {
    if (s.cmp) return [...bandsOf(s).map(b => { const sp = spreadOf(b.m); return [`SPREAD, n = ${b.n}`, sp == null ? '—' : fmt(sp)]; }),
      ...(s.showJump ? bandsOf(s).map(b => [`JUMP σ ÷ √n, n = ${b.n}`, fmt(POPSD / Math.sqrt(b.n))]) : [])].slice(0, 4);
    const sp = spreadOf(s.hist);
    return [['SAMPLE SIZE n', s.n], ['LAST SAMPLE MEAN', s.sample.length ? fmt(mean(s.sample)) : '—'], ['TRUE MEAN', s.showMean ? fmt(POPM) : 'hidden'],
      ...(s.showJump ? [['TYPICAL JUMP σ ÷ √n', fmt(POPSD / Math.sqrt(s.n))]] : s.strip ? [['SPREAD OF THE MEANS', sp == null ? '—' : fmt(sp)]] : [])];
  },
  steps: [
    { t: 'A crowd you cannot see', tag: 'IDEA', actions: [['Draw a sample of 5', sDraw]],
      body: P('Say 10,000 people each rated a film from 1 to 10. You cannot ask them all. You ask a few, picked at random. That is a <b>sample</b>.', 'Press the button. The green dots are the ratings of 5 people. The green triangle is the <b>mean</b> of the sample, the average rating.'),
      key: 'A sample is a small random piece of a big group. Its mean is a guess for the whole group.' },
    { t: 'Every sample is different', tag: 'IDEA', set: { strip: true }, actions: [['Draw a sample', sDraw], ['Draw 10 samples', sDraw10]],
      body: P('Draw again. The dots change, and so does the mean.', 'Each orange dot in the bottom strip is the mean of one sample of 5 people. They are all different. Which one is closest to the truth? You cannot tell yet, because the crowd is hidden.'),
      changed: ['Orange dots: one per sample mean'] },
    { t: 'Peek at the crowd', tag: 'IDEA', set: { strip: true, pop: true, showMean: true, hist: smeans(5, 30, 11) }, actions: [['Draw a sample', sDraw], ['Draw 10 samples', sDraw10]],
      body: P(`Now the whole crowd is shown in purple. Its true mean is ${fmt(POPM)}, the red dashed line.`, 'The sample means scatter around the true mean. Some are above it and some are below. Few land exactly on it. Draw more and watch.'),
      key: 'A sample mean is close to the true mean on average, but any single one is off by some amount.', changed: ['Purple: the whole crowd', 'Red line: the true mean'] },
    { t: 'Predict: bigger samples', tag: 'PREDICT', set: { strip: true, pop: true, showMean: true, hist: smeans(5, 30, 11), cmp: true },
      body: P('These orange dots are the means of 30 samples of 5 people. Now you draw 30 samples of 80 people each.', 'How will the new dots be spread, compared with the orange ones?'),
      predict: { options: ['Wider, because more people means more noise', 'About the same, because the crowd has not changed', 'Narrower, closer to the red line'], answer: 2, reveal: { fixed: B80 },
        why: 'A mean of 80 people lets the high ratings and the low ratings cancel more. The big-sample means bunch up near the true mean.' } },
    { t: 'Tighten the dots', tag: 'TRY IT', set: { strip: true, pop: true, showMean: true, n: 5, hn: 5, sample: [] }, controls: [['n', 'sample size n', 1, 100]], actions: [['Draw 10 samples', sDraw10]],
      goal: s => s.hist.length >= 10 && spreadOf(s.hist) < 1.2, sol: { n: 100, hn: 100, hist: smeans(100, 10, 7) }, goalText: 'Choose n, then draw at least 10 samples so that the dots spread less than 1.2.',
      body: P('Pick a sample size with the slider. Then press the button. The spread of the dots (highest mean minus lowest mean) is shown at the top.', 'Changing n clears the dots, so choose first.') },
    { t: 'Predict: halving the jump', tag: 'PREDICT', set: { cmp: true, pop: true, showMean: true, fixed: [B20] },
      body: P('These dots are the means of 40 samples of 20 people.', 'You want the dots to spread half as wide. How many people must each sample hold?'),
      predict: { options: ['Twice as many: 40', 'Four times as many: 80', 'Ten times as many: 200'], answer: 1, reveal: { fixed: [B20, { n: 80, c: 'b', m: smeans(80, 40, 13) }] },
        why: 'The spread shrinks like 1 ÷ √n. Four times the people gives √4 = 2 times less spread. Halving the spread costs four times the work.' } },
    { t: 'Four times the people', tag: 'IDEA', set: { cmp: true, pop: true, showMean: true, showJump: true, fixed: [B20, { n: 80, c: 'b', m: smeans(80, 40, 13) }] },
      body: P(`The crowd of ratings has a spread of σ = ${fmt(POPSD)} (its standard deviation). A sample mean typically misses the true mean by <b>σ ÷ √n</b>. This is called the <b>standard error</b>.`,
        `For n = 20 it is ${fmt(POPSD / Math.sqrt(20))}. For n = 80 it is ${fmt(POPSD / Math.sqrt(80))}, half as much. The dots follow: the blue ones are about half as wide.`),
      key: 'Standard error = σ ÷ √n. To halve the error you need four times the data.' },
    { t: 'Make the jump small', tag: 'TRY IT', set: { showJump: true, pop: true, showMean: true, n: 5, hn: 5, sample: [] }, controls: [['n', 'sample size n', 1, 100]],
      goal: s => POPSD / Math.sqrt(s.n) < .25, sol: { n: 100 }, goalText: 'Make the typical jump smaller than 0.25.',
      body: P('Use the slider. Watch the typical jump at the top fall as n grows.', 'Notice how slowly it falls: going from 50 to 100 helps much less than going from 5 to 10.') },
    { t: 'Where this is inside a model', tag: 'IDEA', set: { showJump: true, pop: true, showMean: true, n: 30, hn: 30, sample: [] }, controls: [['n', 'sample size n', 1, 100]],
      body: P('Training uses small random batches of data. The average loss on a batch is a sample mean: a noisy guess of the loss on all the data. A bigger batch gives a less noisy guess, by the √n rule.', 'A test score is a sample mean too. A score measured on 100 questions is far less certain than one measured on 10,000.', 'No sample size fixes a sample that is not random. It must be picked by chance.'),
      key: 'Batch averages and test scores are sample means. Their noise falls as 1 ÷ √n.' },
    { t: 'Check yourself', tag: 'CHECK', set: { showJump: true, pop: true, showMean: true },
      body: P('Three fresh questions. Two right and the lesson is done.'),
      quiz: () => { const r = R(2, 10), se = R(1, 5), n = r * r, sd = se * r, k = R(2, 4), s2 = k * R(1, 4);
        return [{ q: `A crowd has spread σ = ${sd}. A sample has n = ${n} people. Standard error σ ÷ √n =`, a: se },
          { q: `A sample has standard error ${s2}. With ${k * k} times the people, the standard error becomes`, a: s2 / k },
          { q: `Sample means have standard error ${se * 2} at n = 10. At n = 40 (four times the people) it is`, a: se }]; } },
  ],
};

/* ================================================================ 3. confidence intervals */
const MU = 50, SIG = 10;
const erf = x => { const t = 1 / (1 + .3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
const conf = z => erf(z / Math.SQRT2);
const seedG = (count, seed) => { const g = gaussFrom(lcg(seed)); return Array.from({ length: count }, g); };
const ciCovers = (s, i) => Math.abs(s.g[i]) * (SIG / Math.sqrt(s.n)) <= s.z * (SIG / Math.sqrt(s.n));
const ciCount = s => s.g.filter((_, i) => ciCovers(s, i)).length;
const ciEngine = {
  vb: '0 0 800 440',
  render(s) {
    const se = SIG / Math.sqrt(s.n), half = s.z * se, X = v => 50 + (v - 36) / 28 * 700, top = 46, bot = 378;
    const sp = Math.min(18, (bot - top) / Math.max(1, s.g.length));
    let o = `<clipPath id="cc"><rect x="50" y="30" width="700" height="${bot - 24}"/></clipPath><rect x="50" y="30" width="700" height="${bot - 24}" fill="#fbf6ee" stroke="#dccfbc" stroke-width="1.5"/>`;
    for (let v = 36; v <= 64; v += 4) o += `<line x1="${X(v)}" y1="30" x2="${X(v)}" y2="${bot + 6}" class="g0"/><text x="${X(v)}" y="${bot + 28}" class="tick sm">${v}</text>`;
    o += '<g clip-path="url(#cc)">';
    s.g.forEach((g, i) => {
      const m = MU + se * g, y = top + sp * (i + .5), cv = ciCovers(s, i), col = s.truth ? (cv ? '#4c8a3a' : C.r) : '#3f78cf';
      o += `<line x1="${X(m - half)}" y1="${y}" x2="${X(m + half)}" y2="${y}" stroke="${col}" stroke-width="${sp >= 10 ? 4 : 2.5}" stroke-linecap="round"/><circle cx="${X(m)}" cy="${y}" r="${sp >= 10 ? 5 : 2.6}" fill="${col}"/>`;
      if (s.g.length === 1) o += `<text x="${X(m)}" y="${y - 16}" class="lbl">${fmt(m - half)} to ${fmt(m + half)}</text><text x="${X(m)}" y="${y + 30}" class="tick">sample mean ${fmt(m)}</text>`;
    });
    o += '</g>';
    if (s.truth) o += `<line x1="${X(MU)}" y1="32" x2="${X(MU)}" y2="${bot + 6}" stroke="${INK}" stroke-width="2.5" stroke-dasharray="7 5"/><text x="${X(MU)}" y="22" class="lbl">true mean ${MU}</text>`;
    return o;
  },
  drag: () => null, key: () => null,
};
const CIACT = [['Draw 20 more', s => ({ g: [...s.g, ...Array.from({ length: 20 }, rg)].slice(-100) })], ['Start over', () => ({ g: [] })]];
const G100 = seedG(100, 1), G50 = seedG(50, 105);
const confInt = {
  id: 'confidence-intervals', part: 9, title: 'Confidence Intervals', mins: 10, level: 'Core', engine: ciEngine,
  blurb: 'A mean alone is a guess. A range around it says how far off the guess might be.',
  learn: ['An interval is the sample mean plus and minus a margin', '95% describes the method, not one range', 'Wider means safer, narrower means sharper', 'More data narrows the range at the same confidence'],
  base: { g: [.6], z: 1.96, n: 25, truth: false },
  stats: s => [['INTERVALS', s.g.length], ['COVER THE TRUTH', s.truth ? `${ciCount(s)} of ${s.g.length}` : '?'], ['MARGIN ±', fmt(s.z * SIG / Math.sqrt(s.n))], ['CONFIDENCE', fmt(conf(s.z) * 100) + '%']],
  steps: [
    { t: 'One sample, one range', tag: 'IDEA',
      body: P('You want the true average of something, say the height of adults in a city. You measure 25 people and get a mean of 51.2. That is a guess, and it is a little off.', 'People vary with a spread of 10, so the standard error of a mean of 25 is 10 ÷ √25 = 2. A range <b>1.96 × 2 = 3.92</b> either side gives the blue line.', 'This is a <b>95% confidence interval</b>: 47.28 to 55.12.'),
      key: 'Interval = sample mean ± z × standard error. For 95%, z = 1.96.', changed: ['Blue line: the interval', 'Blue dot: the sample mean'] },
    { t: 'How often does it catch the truth?', tag: 'PREDICT',
      body: P('Now repeat the whole study 100 times, each with a fresh 25 people. Each study makes its own 95% interval.', 'How many of the 100 intervals will miss the true mean?'),
      predict: { options: ['None. A 95% interval always catches it', 'About 5 of the 100', 'About 95 of the 100'], answer: 1, reveal: { g: G100, truth: true },
        why: `In this picture ${G100.filter(g => Math.abs(g) > 1.96).length} of the 100 intervals miss (red). The method is built to miss about 5 times in 100, so it catches the truth about 95 times.` } },
    { t: 'About 95 of 100', tag: 'IDEA', set: { g: seedG(20, 31), truth: true }, actions: CIACT,
      body: P('Green intervals hold the true mean. Red ones miss it. Press the button to draw more studies and watch the count at the top.', 'The share that is green settles near 95%. It is not exactly 95 each time, because the studies are random.'),
      key: '95% is how often the method works, over many repeats.' },
    { t: 'Catch every one', tag: 'TRY IT', set: { g: G50, truth: true }, controls: [['z', 'width in standard errors', .5, 3.5, .01]],
      goal: s => ciCount(s) === s.g.length, sol: { z: 2.5 }, goalText: 'Widen the intervals until none are red.',
      body: P('The slider sets how wide each interval is, in standard errors. At 1.96 a few miss.', 'Widen them until all 50 are green. Look at the confidence at the top as it rises.') },
    { t: 'Predict: what 95% means', tag: 'PREDICT',
      body: P('A report says: "The 95% interval is 47.28 to 55.12." Which sentence is correct?'),
      predict: { options: ['There is a 95% chance the true mean lies between 47.28 and 55.12', 'Over many repeats of the study, about 95% of such intervals would contain the true mean', '95% of all people have a value between 47.28 and 55.12'], answer: 1, reveal: { g: G100, truth: true },
        why: 'The 95% belongs to the method. For the one interval you hold, the true mean is inside it or it is not, and you cannot see which. The first sentence is the common mistake. The third mixes up the mean with single people, who vary far more than the mean does.' } },
    { t: 'Safer or sharper', tag: 'IDEA', set: { g: seedG(40, 41), truth: true }, controls: [['z', 'width in standard errors', .5, 3.5, .01], ['n', 'people per study', 9, 100]],
      body: P('Wider intervals catch the truth more often. At z = 1 it is about 68%. At z = 2.58 it is about 99%. But a very wide range is less useful.', 'The other slider is the number of people in each study. More people make every interval narrower. The share of green stays the same.'),
      key: 'Wider = safer. More data = narrower at the same safety.', changed: ['Slider for people per study'] },
    { t: 'Narrow and still 95%', tag: 'TRY IT', set: { g: seedG(40, 41), truth: true }, controls: [['z', 'width in standard errors', .5, 3.5, .01], ['n', 'people per study', 9, 100]],
      goal: s => s.z >= 1.95 && s.z * SIG / Math.sqrt(s.n) < 2.5, sol: { n: 100 }, goalText: 'Keep z at 1.96 or more, and make the margin ± smaller than 2.5.',
      body: P('You may not buy a narrow range by lowering the confidence. Use the people slider instead.') },
    { t: 'Where this is inside a model', tag: 'IDEA', set: { g: seedG(40, 41), truth: true },
      body: P('A model scores 82% on 500 test questions. That is one sample. Its standard error is √(0.82 × 0.18 ÷ 500) = 1.7 points, so the 95% interval is about 82% ± 3.4 points.', 'If two models differ by 1 point on those questions, their ranges overlap. The test cannot show which one is better.'),
      key: 'A benchmark score is a sample mean. Report it with an interval.' },
    { t: 'Check yourself', tag: 'CHECK', set: { g: G100, truth: true },
      body: P('Three fresh questions. Two right and the lesson is done.'),
      quiz: () => { const r = R(2, 10), se = R(1, 5), sd = se * r, n = r * r, se2 = R(2, 9), tot = [100, 200, 400, 500][R(0, 3)];
        return [{ q: `People vary with spread ${sd}. A study has n = ${n}. Standard error =`, a: se },
          { q: `Standard error is ${se2}. The margin for z = 2 is ± z × SE =`, a: 2 * se2 },
          { q: `${tot} studies each make a 95% interval. About how many intervals contain the true mean?`, a: tot * .95 }]; } },
  ],
};

/* ================================================================ 4. bias and variance */
const NP = 12, XS = Array.from({ length: NP }, (_, i) => (i + .5) / NP), tfun = x => .5 + .4 * Math.sin(2 * Math.PI * x), NSD = .15;
const cheb = (t, m) => { const T = [1, t]; for (let k = 2; k < m; k++) T[k] = 2 * t * T[k - 1] - T[k - 2]; return T.slice(0, m); };
const solveLS = (A, b) => { const n = b.length; A = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]];
    for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c]; } }
  const x = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let t = A[i][n]; for (let c = i + 1; c < n; c++) t -= A[i][c] * x[c]; x[i] = t / A[i][i]; } return x; };
const ysOf = noise => XS.map((x, i) => tfun(x) + NSD * noise[i]);
const fitPoly = (noise, deg) => { const ys = ysOf(noise), m = deg + 1, A = Array.from({ length: m }, () => Array(m).fill(0)), b = Array(m).fill(0);
  XS.forEach((x, k) => { const T = cheb(2 * x - 1, m); for (let i = 0; i < m; i++) { b[i] += ys[k] * T[i]; for (let j = 0; j < m; j++) A[i][j] += T[i] * T[j]; } });
  return solveLS(A, b); };
const evalPoly = (c, x) => { const T = cheb(2 * x - 1, c.length); return sum(c.map((v, i) => v * T[i])); };
const trainErr = s => { const c = fitPoly(s.noise, s.deg), ys = ysOf(s.noise); return Math.sqrt(sum(XS.map((x, i) => (evalPoly(c, x) - ys[i]) ** 2)) / NP); };
const truthErr = s => { const c = fitPoly(s.noise, s.deg); let t = 0; for (let k = 0; k <= 100; k++) t += (evalPoly(c, k / 100) - tfun(k / 100)) ** 2; return Math.sqrt(t / 101); };
const bvDraw = s => {
  const d = { curves: [{ f: tfun, c: 'ink', dash: true, w: 3 }], dots: ysOf(s.noise).map((y, i) => [XS[i], y, 'o']) };
  if (s.showFit) {
    for (const nz of s.hist) { const c = fitPoly(nz, s.deg); d.curves.push({ f: x => evalPoly(c, x), c: 'mut', w: 2 }); }
    const c = fitPoly(s.noise, s.deg); d.curves.push({ f: x => evalPoly(c, x), c: 'b', w: 4.5 });
  }
  return d;
};
const NZ0 = seedG(12, 5), HIST9 = [21, 22, 23, 24, 25].map(k => seedG(12, k));
const BVACT = [['New noisy sample', s => ({ hist: [...s.hist, s.noise].slice(-5), noise: Array.from({ length: 12 }, rg) })], ['Clear old fits', () => ({ hist: [] })]];
const biasVariance = {
  id: 'bias-variance', part: 9, title: 'Bias and Variance', mins: 10, level: 'Core', engine: plot,
  blurb: 'A model that is too simple misses the pattern. A model that is too flexible learns the noise.',
  learn: ['Data is the true pattern plus noise', 'Too simple: it misses the shape (bias)', 'Too flexible: it changes with every sample (variance)', 'Perfect on the dots does not mean good on new data'],
  base: { x: [0, 1], y: [-.3, 1.3], snap: .05, handles: [], deg: 3, noise: NZ0, hist: [], showFit: false, draw: bvDraw },
  stats: s => (s.showFit ? [['DEGREE', s.deg], ['MISS ON THE DOTS', f3(trainErr(s))], ['MISS VS THE TRUTH', f3(truthErr(s))]] : [['DOTS', NP], ['NOISE SIZE', NSD]]),
  steps: [
    { t: 'Noisy dots from a hidden curve', tag: 'IDEA',
      body: P('The dashed line is the true pattern. You never see it. You only see 12 orange dots: the true value plus random noise, like measurement error or luck.', 'The job is to learn the pattern from the dots, so you can predict at new places.'),
      key: 'Data = pattern + noise. A model tries to learn the pattern and ignore the noise.' },
    { t: 'Fit a curve', tag: 'IDEA', set: { showFit: true, deg: 1 }, controls: [['deg', 'degree (how many bends allowed)', 1, 11]],
      body: P('A <b>polynomial</b> of degree 1 is a straight line. Degree 2 can bend once, degree 3 twice, and so on: degree d can bend up to d − 1 times.', 'For each degree the blue curve is the one of that kind that sits closest to the dots (it makes the total squared gap smallest). Two numbers at the top say how far it is from the dots, and how far from the hidden truth.'),
      key: 'More degree means more freedom to bend.', changed: ['Blue curve: the fit', 'Slider for the degree'] },
    { t: 'Predict: a straight line', tag: 'PREDICT', set: { showFit: false, deg: 1 },
      body: P('You fit a straight line (degree 1) to the dots. Suppose you could collect thousands more dots from the same pattern.', 'Would the line ever follow the wave?'),
      predict: { options: ['Yes, with enough dots the line follows the wave', 'No. A line cannot bend, so it misses the wave however much data you have', 'Yes, if the line is drawn thicker'], answer: 1, reveal: { showFit: true },
        why: 'Data cannot fix a model that is too simple. The line stays a line. The error that remains however much data you have is called bias.' } },
    { t: 'Too simple: bias', tag: 'IDEA', set: { showFit: true, deg: 1 }, actions: BVACT,
      body: P('Press "New noisy sample" a few times. The orange dots change, because the noise is new. The old fits stay as thin grey lines.', 'The line hardly moves, and it is wrong in the same way each time. That steady error is <b>bias</b>: the model is too simple for the pattern.'),
      key: 'Bias = error that stays when you collect new data, because the model cannot bend enough.', changed: ['Grey lines: fits from earlier samples'] },
    { t: 'Predict: degree 9', tag: 'PREDICT', set: { showFit: true, deg: 9, noise: NZ0 }, actions: BVACT,
      body: P('Now the degree is 9: it can bend 8 times. It follows these dots closely.', 'You draw a fresh set of 12 noisy dots from the same truth and fit again. What happens to the curve?'),
      predict: { options: ['Almost the same curve', 'A very different curve', 'A flat line'], answer: 1, reveal: { hist: HIST9 },
        why: 'A flexible curve bends toward whatever noise it is given. New noise gives new bends. The grey curves are the fits from five other samples: they disagree with each other.' } },
    { t: 'Too flexible: variance', tag: 'IDEA', set: { showFit: true, deg: 9, hist: HIST9 }, actions: BVACT,
      body: P('Look at the two numbers at the top. The curve misses the dots by little, but it misses the true pattern by a lot more.', 'The curve changes a great deal from sample to sample. That is <b>variance</b>: the model has learned the noise as if it were the pattern.'),
      key: 'Variance = how much the fit changes from one sample of data to the next.' },
    { t: 'Chase every dot', tag: 'TRY IT', set: { showFit: true, deg: 3 }, controls: [['deg', 'degree', 1, 11]],
      goal: s => trainErr(s) < .01, sol: { deg: 11 }, goalText: 'Make the curve pass through every dot (miss on the dots below 0.01).',
      body: P('Raise the degree until the curve touches all 12 dots.', 'Then look at the miss against the true pattern.') },
    { t: 'Find the balance', tag: 'TRY IT', set: { showFit: true, deg: 9 }, controls: [['deg', 'degree', 1, 11]], actions: BVACT,
      goal: s => truthErr(s) < .09, sol: { deg: 3 }, goalText: 'Choose a degree so the miss against the truth is below 0.09.',
      body: P('Neither too simple nor too flexible. Try each degree, and press "New noisy sample" to see if your choice is steady.') },
    { t: 'Where this is inside a model', tag: 'IDEA', set: { showFit: true, deg: 4, hist: [] }, actions: BVACT,
      body: P('Expected error on new data splits into three parts: bias squared, variance, and the noise that nothing can remove. Making a model more flexible lowers bias and raises variance.', 'A model with billions of weights can learn its training data by heart. So we test on data it never saw. Very large models trained on huge data can behave in less simple ways, but test error is still what counts.'),
      key: 'Error on new data = bias² + variance + noise. Judge a model on data it has not seen.' },
    { t: 'Check yourself', tag: 'CHECK', set: { showFit: true, deg: 4 },
      body: P('Three fresh questions. Two right and the lesson is done.'),
      quiz: () => { const n = R(4, 12), b = R(1, 6), v = R(1, 6), z = R(1, 5), e1 = R(1, 4), e2 = R(5, 12);
        return [{ q: `A polynomial of degree d can pass through d + 1 points. For ${n} points, the smallest degree that can pass through all of them is`, a: n - 1 },
          { q: `Bias² = ${b}, variance = ${v}, noise = ${z}. Expected squared error =`, a: b + v + z },
          { q: `A model misses its training data by ${e1} and new data by ${e2}. The gap between them is`, a: e2 - e1 }]; } },
  ],
};

/* ================================================================ 5. entropy */
const NAMES = ['sun', 'cloud', 'rain', 'storm'];
const probEngine = {
  vb: bars.vb,
  render: s => bars.render({ ...s, labels: s.names.map((n, k) => (s.showS ? `${n} · ${s.vals[k] > 0 ? bitsStr(-log2(s.vals[k])) : '∞'}` : n)) }),
  drag: (id, pt, s) => bars.drag(id, pt, s),
  key: (id, k, s) => bars.key(id, k, s),
};
const BASEP = { max: 1, snap: .05, names: NAMES, showS: false, cols: ['g', 'g', 'g', 'g'] };
const Hs = s => ent(s.vals);
const entropy = {
  id: 'entropy', part: 11, title: 'Entropy', mins: 10, level: 'Core', engine: probEngine,
  blurb: 'How surprised do you expect to be? Entropy counts that surprise in bits.',
  learn: ['Rare events are more surprising: −log₂(p) bits', 'Entropy is the average surprise', 'Highest when all outcomes are equally likely', 'Zero when the outcome is certain'],
  base: { ...BASEP, vals: [.5, .25, .15, .1] },
  fix: s => { s.vals = normP(s.vals); },
  stats: s => [['ENTROPY', bitsStr(Hs(s))], ['MOST LIKELY', fmt(Math.max(...s.vals))], ['HIGHEST POSSIBLE', '2 bits']],
  steps: [
    { t: 'Surprise', tag: 'IDEA', set: { showS: true },
      body: P('Tomorrow is sun, cloud, rain or storm. The green bars are the chances. Each label shows how surprised you would be if that happened.', '<b>Surprise</b> = −log₂(p) <b>bits</b>. Read it "minus log base 2 of p". We use log base 2 here, so the unit is the bit. A chance of 0.5 gives 1 bit. A chance of 0.25 gives 2 bits. Each time the chance halves, the surprise grows by 1 bit.'),
      key: 'Surprise of an event = −log₂(p) bits. Rare means surprising.', changed: ['Labels show the surprise in bits'] },
    { t: 'Predict: a rare event', tag: 'PREDICT', set: { showS: true, vals: [.25, .25, .25, .25] },
      body: P('Each event has chance 0.25, which is 2 bits.', 'Now "sun" gets chance 0.1, 1 in 10. How surprising is sun?'),
      predict: { options: ['10 bits, because it is 1 in 10', 'About 3.3 bits', 'About 1 bit'], answer: 1, reveal: { vals: [.1, .3, .3, .3] },
        why: 'Surprise is −log₂(0.1) = 3.32 bits. It is more than 2 bits because 0.1 is below 0.25, but far less than 10, because the log grows slowly.' } },
    { t: 'Average surprise', tag: 'IDEA', set: { showS: true },
      body: P(`Before the weather arrives, how surprised do you expect to be? Weigh each surprise by how often it happens: 0.5 × ${fmt(-log2(.5))} + 0.25 × ${fmt(-log2(.25))} + 0.15 × ${fmt(-log2(.15))} + 0.1 × ${fmt(-log2(.1))} = ${fmt(ent([.5, .25, .15, .1]))}.`,
        'That average is the <b>entropy</b>, written H. Drag a bar to see it change. The other bars rescale so all chances still add up to 1.'),
      key: 'Entropy H = the average surprise = the sum of p × (−log₂ p).', changed: ['Entropy at the top'] },
    { t: 'Predict: all equal', tag: 'PREDICT', set: { showS: true, vals: [.7, .1, .1, .1] },
      body: P('Here sun is very likely. You now make all four outcomes equally likely, 0.25 each.', 'What happens to the entropy?'),
      predict: { options: ['It goes down, because equal bars are dull', 'It goes up, because nothing is more likely than anything else', 'It stays the same, because the chances still add to 1'], answer: 1, reveal: { vals: [.25, .25, .25, .25] },
        why: 'With equal chances you cannot guess the outcome at all. You expect the most surprise. For 4 outcomes the most is 2 bits.' } },
    { t: 'Highest entropy', tag: 'TRY IT', set: { showS: true, vals: [.4, .3, .2, .1] }, goal: s => Hs(s) > 1.95, sol: { vals: [.25, .25, .25, .25] }, goalText: 'Make the entropy higher than 1.95 bits.',
      body: P('Drag the bars so the forecast is as unpredictable as it can be.') },
    { t: 'Zero entropy', tag: 'TRY IT', set: { showS: true, vals: [.4, .3, .2, .1] }, goal: s => Hs(s) < .05, sol: { vals: [1, 0, 0, 0] }, goalText: 'Make one outcome certain so the entropy falls below 0.05 bits.',
      body: P('Now the opposite. Push the other bars to the floor.', 'When one outcome has chance 1, it carries 0 bits of surprise and nothing else can happen.') },
    { t: 'Bits to write it down', tag: 'IDEA', set: { showS: true, vals: [.5, .25, .15, .1] },
      body: P('Entropy has a second meaning. Suppose you must write down each day\'s weather as a string of 0s and 1s. Short codes for likely events and long codes for rare ones is the best plan.', `Entropy is the least number of bits per day any plan needs, on average. Here that is ${fmt(Hs({ vals: [.5, .25, .15, .1] }))} bits. The best plan comes within 1 bit of it.`),
      key: 'Entropy = the fewest bits per event, on average, needed to record the outcome.' },
    { t: 'Where this is inside a model', tag: 'IDEA', set: { showS: true, names: ['Paris', 'Lyon', 'Nice', 'Rome'], vals: [.9, .05, .03, .02] },
      body: P('A language model gives a chance to every possible next word. After "The capital of France is" one word dominates, so the entropy is low. These bars show that.', `Entropy here is ${fmt(ent([.9, .05, .03, .02]))} bits. After "I felt" many words are likely, and the entropy is high. Entropy tells you how unsure the model is.`),
      key: 'Low entropy = the model is sure of the next word. High entropy = it is unsure.' },
    { t: 'Check yourself', tag: 'CHECK', set: { showS: true },
      body: P('Three fresh questions (log base 2, so bits). Two right and the lesson is done.'),
      quiz: () => { const k = R(1, 5), j = R(1, 5), c = [[[.5, .5], 1], [[.5, .25, .25], 1.5], [[.25, .25, .25, .25], 2], [[1], 0]][R(0, 3)];
        return [{ q: `An event has chance 1 ÷ ${2 ** k}. Its surprise in bits is`, a: k },
          { q: `A fair die has ${2 ** j} equal sides. Its entropy in bits is`, a: j },
          { q: `Chances ${c[0].join(', ')}. Entropy in bits =`, a: +ent(c[0]).toFixed(2) }]; } },
  ],
};

/* ================================================================ 6. cross-entropy */
const ceEngine = {
  vb: bars.vb,
  render: s => bars.render({ ...s, labels: s.names }),
  drag: (id, pt, s) => bars.drag(id, pt, s),
  key: (id, k, s) => bars.key(id, k, s),
};
const TRUTH = [.5, .3, .1, .1], ONEHOT = [0, 0, 1, 0], UNI = [.25, .25, .25, .25];
const ceBase = { ...BASEP, cols: ['g', 'g', 'g', 'g'], vals: UNI, vals2: TRUTH, hide: false, one: false };
const rightIdx = s => s.vals2.indexOf(Math.max(...s.vals2));
const crossEntropy = {
  id: 'cross-entropy', part: 11, title: 'Cross-entropy', mins: 10, level: 'Core', engine: ceEngine,
  blurb: 'What you believe versus what is true. Cross-entropy is how surprised you are by reality.',
  learn: ['Believing the wrong chances costs extra surprise', 'Cross-entropy = average surprise under your beliefs', 'With one right answer it is −log₂ of the chance you gave it', 'This is the loss most models train on'],
  base: ceBase,
  fix: s => { s.vals = normP(s.vals, .01); },
  stats: s => [['CROSS-ENTROPY', s.hide ? '?' : bitsStr(crossEnt(s.vals2, s.vals))], ['ENTROPY OF THE TRUTH', bitsStr(ent(s.vals2))],
    ...(s.one ? [['CHANCE FOR THE RIGHT ANSWER', fmt(s.vals[rightIdx(s)])]] : [])],
  steps: [
    { t: 'Belief and truth', tag: 'IDEA', set: { hide: true },
      body: P('The purple dashed outline is the truth: how often each kind of weather really happens. The green bars are what you believe. Here you believe all four are equally likely.', 'Each day, the weather that happens surprises you by −log₂ of the chance you gave it. Your average surprise is <b>cross-entropy</b>: for each outcome, how often it happens (the truth) × how surprised you are (your belief), added up.'),
      key: 'Cross-entropy = Σ truth × (−log₂ belief). Average surprise when you believe the wrong thing.', changed: ['Purple outline: the truth', 'Green bars: your belief'] },
    { t: 'Predict: cost of a wrong belief', tag: 'PREDICT', set: { hide: true },
      body: P(`If you believed the truth, your average surprise would be the entropy of the truth: ${fmt(ent(TRUTH))} bits (shown at the top).`, 'You believe the flat guess instead. How does your average surprise compare?'),
      predict: { options: ['Lower: a flat guess is more careful', 'Higher: a wrong belief costs extra', 'The same'], answer: 1, reveal: { hide: false },
        why: `It is 2 bits, more than ${fmt(ent(TRUTH))}. Believing the truth gives the smallest average surprise. Any other belief gives more.` } },
    { t: 'Believe the truth', tag: 'TRY IT', set: { hide: false }, goal: s => crossEnt(s.vals2, s.vals) < ent(s.vals2) + .03, sol: { vals: TRUTH }, goalText: 'Drag the green bars to match the purple outline.',
      body: P('Make your belief match the truth. Watch the cross-entropy fall to the entropy of the truth.', 'It cannot go lower than that.') },
    { t: 'One right answer', tag: 'IDEA', set: { vals2: ONEHOT, one: true },
      body: P('Often the truth is one answer only. Today it rained, so the truth puts all of its chance on "rain".', 'Then every term in the sum is zero except one, and cross-entropy is <b>−log₂ of the chance you gave the right answer</b>. Here that chance is 0.25, so the loss is 2 bits.'),
      key: 'One right answer: loss = −log₂(chance given to it).', changed: ['Truth is now a single tall outline'] },
    { t: 'Predict: the loss at 0.5', tag: 'PREDICT', set: { vals2: ONEHOT, one: true, hide: true, vals: [.2, .2, .5, .1] },
      body: P('The model gives the right answer, rain, a chance of 0.5.', 'How many bits is the loss?'),
      predict: { options: ['0.5 bits', '1 bit', '2 bits'], answer: 1, reveal: { hide: false },
        why: '−log₂(0.5) = 1 bit. If the model gave rain 1, the loss would be 0.' } },
    { t: 'Make the loss small', tag: 'TRY IT', set: { vals2: ONEHOT, one: true }, goal: s => crossEnt(s.vals2, s.vals) < .2, sol: { vals: [.02, .02, .94, .02] }, goalText: 'Make the loss smaller than 0.2 bits.',
      body: P('Give the right answer more chance. The bars can never go below 0.01: a belief of exactly 0 would make the loss infinite if that thing happened.') },
    { t: 'Predict: sure and wrong', tag: 'PREDICT', set: { vals2: ONEHOT, one: true, hide: true, vals: [.55, .3, .01, .14] },
      body: P('Now the model gave the right answer, rain, only 0.01. It was sure of something else.', 'How big is the loss?'),
      predict: { options: ['0.01 bits', '1 bit', 'About 6.6 bits'], answer: 2, reveal: { hide: false },
        why: '−log₂(0.01) = 6.64 bits. Being very sure and wrong is expensive: the loss rises fast as the chance for the right answer goes toward zero.' } },
    { t: 'Where this is inside a model', tag: 'IDEA', set: { vals2: ONEHOT, one: true, names: ['it', 'is', 'raining', 'now'], vals: [.1, .1, .7, .1] },
      body: P('A language model reads text. At each place the truth is the real next word: one right answer. The loss is −log of the chance the model gave that word, averaged over all places. This is the cross-entropy loss, and training lowers it.', 'Libraries use the natural log, not log base 2. That only changes the unit, from bits to "nats". The best model is the same.'),
      key: 'Cross-entropy loss = average of −log(chance given to the right word).' },
    { t: 'Check yourself', tag: 'CHECK', set: { vals2: ONEHOT, one: true },
      body: P('Three fresh questions (log base 2, so bits). Two right and the lesson is done.'),
      quiz: () => { const k = R(1, 5), c = [[.5, .25, .25, 1], [.5, .3, .2, 1], [.25, .5, .25, 2], [.125, .5, .375, 3]][R(0, 3)], x = R(1, 6), y = R(1, 6);
        return [{ q: `The right word gets chance 1 ÷ ${2 ** k}. The loss in bits is`, a: k },
          { q: `A model gives the right word chance ${c[0]} and the other two words ${c[1]} and ${c[2]}. The loss in bits is`, a: c[3] },
          { q: `The loss on two words is ${x * 2} bits and ${y * 2} bits. The average loss is`, a: x + y }]; } },
  ],
};

/* ================================================================ 7. KL divergence */
const KP = [.6, .3, .05, .05];
const klBase = { ...BASEP, vals: UNI, vals2: KP, both: false };
const klLabel = s => (s.both ? [['KL: OUTLINE ‖ BARS', showKL(klDiv(s.vals2, s.vals))], ['KL: BARS ‖ OUTLINE', showKL(klDiv(s.vals, s.vals2))]]
  : [['EXTRA SURPRISE (KL)', showKL(klDiv(s.vals2, s.vals))]]);
const klDivergence = {
  id: 'kl-divergence', part: 11, title: 'KL Divergence', mins: 10, level: 'Core', engine: ceEngine,
  blurb: 'The price of believing the wrong thing: extra surprise on top of the unavoidable kind.',
  learn: ['KL = cross-entropy − entropy', 'It is zero only when belief equals truth', 'It is never negative', 'It is not symmetric: A to B differs from B to A'],
  base: klBase,
  fix: s => { s.vals = normP(s.vals, .01); },
  stats: s => (s.both ? klLabel(s) : [['CROSS-ENTROPY', bitsStr(crossEnt(s.vals2, s.vals))], ['ENTROPY OF THE TRUTH', bitsStr(ent(s.vals2))], ...klLabel(s)]),
  steps: [
    { t: 'The extra surprise', tag: 'IDEA',
      body: P('Same picture as before. The purple outline is the truth. The green bars are your belief, flat for now.', `Even if you knew the truth you would still be surprised, by the entropy: ${fmt(ent(KP))} bits. Your wrong belief adds more. Cross-entropy is ${fmt(crossEnt(KP, UNI))} bits.`,
        `The difference, ${fmt(crossEnt(KP, UNI))} − ${fmt(ent(KP))} = ${fmt(klDiv(KP, UNI))} bits, is the <b>KL divergence</b>. Read it "K-L divergence". It is the extra surprise caused by the wrong belief.`),
      key: 'KL = cross-entropy − entropy = the extra surprise from believing the wrong thing.', changed: ['KL at the top'] },
    { t: 'Predict: belief equals truth', tag: 'PREDICT',
      body: P('You now drag the green bars until they match the purple outline exactly.', 'What is the KL divergence then?'),
      predict: { options: ['0 bits', '1 bit', 'The same as the entropy'], answer: 0, reveal: { vals: KP },
        why: 'When belief equals truth, cross-entropy equals entropy, so the extra is 0. No wrong belief, no extra cost.' } },
    { t: 'Close the gap', tag: 'TRY IT', goal: s => klDiv(s.vals2, s.vals) < .05, sol: { vals: KP }, goalText: 'Make the KL smaller than 0.05 bits.',
      body: P('Reshape the green bars toward the purple outline. Watch the KL fall.') },
    { t: 'Never below zero', tag: 'IDEA', actions: [['Random belief', () => ({ vals: normP(Array.from({ length: 4 }, () => Math.random() + .05)) })]],
      body: P('Press the button many times. Each press gives a random belief.', 'The KL is never negative. No belief can beat the truth, because the truth gives the least average surprise.'),
      key: 'KL ≥ 0, and KL = 0 only when the belief equals the truth.' },
    { t: 'Predict: swap the roles', tag: 'PREDICT',
      body: P('Swap the roles: treat the old belief (flat) as the truth, and the old truth as the belief.', 'Is the KL still the same number?'),
      predict: { options: ['Yes, same two sets of chances, same gap', 'No, it is a different number', 'It becomes negative'], answer: 1, reveal: { vals: KP, vals2: UNI },
        why: `The KL from the truth to the belief was ${fmt(klDiv(KP, UNI))}. Swapped it is ${fmt(klDiv(UNI, KP))}. KL is not a distance: the order matters.` } },
    { t: 'Not symmetric', tag: 'IDEA', set: { both: true }, actions: [['Swap truth and belief', s => ({ vals: s.vals2, vals2: s.vals })]],
      body: P('Press the button to swap the two sets of bars. The two numbers at the top swap too.', 'KL is a measure of how a belief differs from a truth. It is not a distance. Going from A to B costs a different amount than from B to A.'),
      key: 'KL(p ‖ q) is not equal to KL(q ‖ p). Always say which one is the truth.' },
    { t: 'Be confidently wrong', tag: 'TRY IT', goal: s => klDiv(s.vals2, s.vals) > 2, sol: { vals: [.01, .01, .49, .49] }, goalText: 'Make the KL bigger than 2 bits.',
      body: P('Drag the green bars to make your belief badly wrong. Give almost no chance to what is most likely.') },
    { t: 'Where this is inside a model', tag: 'IDEA', set: { vals2: ONEHOT },
      body: P('When the truth is one right word, its entropy is 0, so KL equals cross-entropy. Training with cross-entropy loss is training to push the KL to the data down.', 'KL is also used to keep a tuned model close to its original, and to make a small model copy a large one.'),
      key: 'Training a model on data = reducing a KL divergence to the data.' },
    { t: 'Check yourself', tag: 'CHECK',
      body: P('Three fresh questions (log base 2, so bits). Two right and the lesson is done.'),
      quiz: () => { const ce = R(3, 9), h = R(1, 2), k = R(1, 5), e = R(2, 6), kl = R(1, 3);
        return [{ q: `Cross-entropy is ${ce} bits and entropy is ${h} bits. KL =`, a: ce - h },
          { q: `Cross-entropy is ${e + kl} bits and KL is ${kl} bits. The entropy of the truth is`, a: e },
          { q: `The truth is one right word. The model gives it chance 1 ÷ ${2 ** k}. KL in bits =`, a: k }]; } },
  ],
};

/* ================================================================ 8. softmax */
const SW = ['dog', 'cat', 'car', 'moon'];
const smx = (z, T) => { const m = Math.max(...z), e = z.map(v => Math.exp((v - m) / T)), t = sum(e); return e.map(v => v / t); };
const softEngine = {
  vb: '0 0 800 440',
  render(s) {
    const Zy = v => 215 - v * 28, cx = k => 105 + k * 70, rx = k => 490 + k * 80, p = smx(s.z, s.T), ex = s.z.map(v => Math.exp(v / s.T)), mx = Math.max(...ex);
    let o = `<text x="225" y="40" class="lbl big">raw scores</text><text x="615" y="40" class="lbl big">${s.stage === 'exp' ? (s.T === 1 ? 'e ^ score' : 'e ^ (score ÷ T)') : 'chances (add up to 1)'}</text>`;
    for (let v = -4; v <= 4; v += 2) o += `<line x1="50" y1="${Zy(v)}" x2="400" y2="${Zy(v)}" class="g0"/><text x="44" y="${Zy(v) + 5}" class="tick sm" style="text-anchor:end">${fmt(v)}</text>`;
    o += `<line x1="50" y1="${Zy(0)}" x2="400" y2="${Zy(0)}" stroke="${INK}" stroke-width="2"/><line x1="450" y1="355" x2="760" y2="355" stroke="${INK}" stroke-width="2.5"/>`;
    s.z.forEach((v, k) => {
      const y = Zy(v), top = Math.min(y, Zy(0)), h = Math.abs(y - Zy(0));
      o += `<rect x="${cx(k) - 22}" y="${top}" width="44" height="${h}" fill="${FILL.g}" stroke="${INK}" stroke-width="2"/>`
        + `<text x="${cx(k)}" y="${v >= 0 ? y - 22 : y + 34}" class="val">${fmt(v)}</text><text x="${cx(k)}" y="388" class="tick">${SW[k]}</text>`
        + handle('z' + k, cx(k), y, FILL.g, `score of ${SW[k]}`, fmt(v));
      const val = s.stage === 'exp' ? ex[k] : p[k], bh = (s.stage === 'exp' ? ex[k] / mx : p[k]) * 250;
      o += `<rect x="${rx(k) - 25}" y="${355 - bh}" width="50" height="${bh}" fill="${s.stage === 'exp' ? FILL.o : FILL.b}" stroke="${INK}" stroke-width="2"/>`
        + `<text x="${rx(k)}" y="${355 - bh - 10}" class="val">${fmt(val)}</text><text x="${rx(k)}" y="388" class="tick">${SW[k]}</text>`;
    });
    if (s.stage === 'exp') o += `<text x="615" y="420" class="lbl">sum of the four = ${fmt(sum(ex))}</text>`;
    return o;
  },
  drag(id, pt, s) { const z = [...s.z]; z[+id.slice(1)] = clamp(Math.round((215 - pt.y) / 28 * 2) / 2, -5, 5); return { z }; },
  key(id, key, s) { const d = { ArrowUp: .5, ArrowRight: .5, ArrowDown: -.5, ArrowLeft: -.5 }[key]; if (!d) return null; const z = [...s.z]; z[+id.slice(1)] = clamp(z[+id.slice(1)] + d, -5, 5); return { z }; },
};
const Z0 = [2, 1, 0, -1];
const softmax = {
  id: 'softmax', part: 11, title: 'Softmax', mins: 10, level: 'Core', engine: softEngine,
  blurb: 'Any list of scores, even negative ones, becomes a list of chances that add up to 1.',
  learn: ['Raw scores become positive with e to the score', 'Divide by the total so they add to 1', 'Adding the same number to every score changes nothing', 'Temperature makes the chances sharp or flat'],
  base: { z: Z0, T: 1, stage: 'p' },
  stats: s => { const p = smx(s.z, s.T); return [['TOP CHANCE', fmt(Math.max(...p))], ['TEMPERATURE T', s.T], [s.stage === 'exp' ? 'SUM OF THE e ^ VALUES' : 'SUM OF THE CHANCES', s.stage === 'exp' ? fmt(sum(s.z.map(v => Math.exp(v / s.T)))) : fmt(sum(p))]]; },
  steps: [
    { t: 'Scores in, chances out', tag: 'IDEA',
      body: P('A model reads "I took my ___ for a walk" and gives every candidate word a <b>score</b>. A score can be any number, even a negative one. Green bars show the scores.', 'We need chances instead: never negative, and adding up to 1. The blue bars show the chances that <b>softmax</b> makes from the scores. Drag a green knob and watch the blue bars.'),
      key: 'Softmax turns any list of scores into a list of chances that add up to 1.' },
    { t: 'Make dog the favourite', tag: 'TRY IT', set: { z: [0, 0, 0, 0] }, goal: s => smx(s.z, s.T)[0] > .6, sol: { z: [2, 0, 0, 0] }, goalText: 'Drag the score of "dog" until its chance is above 0.6.',
      body: P('All scores are 0, so all four chances are equal. Raise one score. The other chances shrink to make room.') },
    { t: 'Step one: e to the score', tag: 'IDEA', set: { z: Z0, stage: 'exp' },
      body: P('Softmax has two steps. Step one: for each score z, compute e<sup>z</sup>. This is always positive, even when z is negative. Orange bars show these. A higher score gives a much higher bar: one more point multiplies it by 2.72.',
        `Step two: divide each by their sum, ${fmt(sum(Z0.map(v => Math.exp(v))))}. You get ${smx(Z0, 1).map(fmt).join(', ')}. Read the rule as "e to the z-i, over the sum of e to the z-j".`),
      key: 'softmax(z)ᵢ = e^(zᵢ) ÷ Σⱼ e^(zⱼ)', changed: ['Orange bars: e to the score'] },
    { t: 'Predict: add 3 to every score', tag: 'PREDICT', set: { z: Z0 },
      body: P('Now you add 3 to every score. Dog goes from 2 to 5, and so on.', 'What happens to the chances?'),
      predict: { options: ['Dog gets a bigger chance, because its score is bigger', 'Nothing changes. Only the gaps between scores matter', 'All chances become equal'], answer: 1, reveal: { z: Z0.map(v => v + 3) },
        why: 'e to the (z + 3) is e<sup>3</sup> times e<sup>z</sup>. Every bar is multiplied by the same number, and the division by the sum cancels it. The blue bars do not move.' } },
    { t: 'Predict: temperature', tag: 'PREDICT', set: { z: Z0 },
      body: P('Before taking e to the score, divide every score by a number <b>T</b>, the <b>temperature</b>. T = 1 changes nothing.', 'Now T becomes small, 0.2. What happens to the chances?'),
      predict: { options: ['They become flat: all near 0.25', 'They become sharp: the top one near 1', 'They do not change'], answer: 1, reveal: { T: .2 },
        why: 'Dividing by 0.2 multiplies every score by 5. The gaps between scores grow, and e to the score then favours the top one very strongly.' } },
    { t: 'The temperature slider', tag: 'IDEA', set: { z: Z0 }, controls: [['T', 'temperature T', .2, 5, .1]],
      body: P('Low T: sharp. The top word takes almost all the chance. High T: flat. Every word gets close to an equal share.', 'As T grows without limit, the chances approach 0.25 each. As T goes toward 0, the top word approaches chance 1.'),
      key: 'Low temperature: sharp and decisive. High temperature: flat and varied.', changed: ['Slider for temperature T'] },
    { t: 'Flatten the chances', tag: 'TRY IT', set: { z: Z0 }, controls: [['T', 'temperature T', .2, 5, .1]], goal: s => Math.max(...smx(s.z, s.T)) < .4, sol: { T: 3 }, goalText: 'Make the top chance smaller than 0.4.',
      body: P('Use the slider. Do not touch the scores.') },
    { t: 'Where this is inside a model', tag: 'IDEA', set: { z: Z0 },
      body: P('The last layer of a language model gives one score per word in its vocabulary, often tens of thousands. Softmax turns them into chances. The model then picks the next word using those chances.', 'Chat settings often have a "temperature". Low means the model nearly always picks its top word. High means it varies more. The same softmax also feeds the cross-entropy loss you met earlier.'),
      key: 'Softmax is the last step of a language model: scores in, next-word chances out.' },
    { t: 'Check yourself', tag: 'CHECK', set: { z: Z0 },
      body: P('Three fresh questions. Two right and the lesson is done.'),
      quiz: () => { const n = [2, 4, 5, 10][R(0, 3)], k = R(2, 9), e = [[6, 3, 1], [5, 3, 2], [7, 2, 1], [4, 4, 2]][R(0, 3)];
        return [{ q: `${n} words all have the same score. The chance of one word (as a decimal) is`, a: +(1 / n).toFixed(2) },
          { q: `Scores are 1, 2 and 3. You add ${k} to every score. By how much does the chance of the first word change?`, a: 0 },
          { q: `The e to the score values are ${e.join(', ')}. The chance of the first word is`, a: e[0] / 10 }]; } },
  ],
};

/* ================================================================ 9. floating point */
const FEMIN = -2, FEMAX = 3;
const toyNums = m => { const a = [0]; for (let e = FEMIN; e <= FEMAX; e++) for (let j = 0; j < 2 ** m; j++) a.push(2 ** e * (1 + j / 2 ** m)); return a; };
const toyMax = m => 2 ** FEMAX * (2 - 2 ** -m);
const toyLimit = m => toyMax(m) + 2 ** FEMAX / 2 ** m / 2;
const toyStore = (x, m) => { if (x >= toyLimit(m)) return Infinity; let b = 0; for (const v of toyNums(m)) if (Math.abs(v - x) < Math.abs(b - x)) b = v; return b; };
const toyErr = s => { const st = toyStore(s.x, s.m); return Number.isFinite(st) ? Math.abs(s.x - st) : null; };
const fpEngine = {
  vb: '0 0 800 440',
  render(s) {
    if (s.view === 'sum') {
      const lo = (0.3).toPrecision(17), hi = (0.1 + 0.2).toPrecision(17);
      return `<line x1="60" y1="210" x2="740" y2="210" stroke="${INK}" stroke-width="2.5"/>
        <line x1="250" y1="190" x2="250" y2="230" stroke="${INK}" stroke-width="3"/><line x1="550" y1="190" x2="550" y2="230" stroke="${INK}" stroke-width="3"/>
        <circle cx="310" cy="210" r="8" fill="${C.r}" stroke="${INK}" stroke-width="2"/>
        <text x="310" y="180" class="lbl">the true 0.3</text>
        <text x="250" y="262" class="lbl">${lo}</text><text x="250" y="288" class="tick">0.3 is stored as this</text>
        <text x="550" y="262" class="lbl">${hi}</text><text x="550" y="288" class="tick">0.1 + 0.2 lands on this</text>
        <text x="400" y="110" class="lbl big">Zoomed in 10,000,000,000,000,000 times</text><text x="400" y="140" class="tick">Two neighbours among the 64-bit numbers. Nothing lies between them.</text>
        <text x="400" y="350" class="tick">The two stored numbers differ by 5.6 × 10<tspan dy="-6" font-size="11">−17</tspan></text>`;
    }
    if (s.view === 'formats') {
      const rows = [['float64', 8, '52 fraction bits, 11 exponent bits', 'largest 1.8 × 10^308'], ['float32', 4, '23 fraction bits, 8 exponent bits', 'largest 3.4 × 10^38'],
        ['float16', 2, '10 fraction bits, 5 exponent bits', 'largest 65504'], ['bfloat16', 2, '7 fraction bits, 8 exponent bits', 'largest 3.4 × 10^38']];
      let o = '<text x="400" y="30" class="lbl big">Bar length = memory per number (bytes)</text>';
      rows.forEach(([n, by, a, b], i) => { const y = 52 + i * 92;
        o += `<text x="40" y="${y + 24}" class="lbl big" style="text-anchor:start">${n}</text><rect x="170" y="${y}" width="${by * 60}" height="38" fill="${i < 2 ? FILL.g : FILL.o}" stroke="${INK}" stroke-width="2.5"/>
          <text x="${170 + by * 60 + 12}" y="${y + 26}" class="val" style="text-anchor:start">${by} bytes</text>
          <text x="170" y="${y + 62}" class="tick" style="text-anchor:start">${a}. ${b}</text>`; });
      return o;
    }
    const m = s.m, X = v => 60 + v / 18 * 680, mx = toyMax(m), lim = toyLimit(m), Y = 190;
    let o = '';
    for (let e = FEMIN; e <= FEMAX; e++) o += `<rect x="${X(2 ** e)}" y="150" width="${X(2 ** (e + 1)) - X(2 ** e)}" height="80" fill="${(e - FEMIN) % 2 ? FILL.o : FILL.g}" fill-opacity=".5"/>`;
    if (lim < 18) o += `<rect x="${X(lim)}" y="150" width="${X(18) - X(lim)}" height="80" fill="${FILL.r}" fill-opacity=".7"/><text x="${(X(lim) + X(18)) / 2}" y="222" class="lbl">too big: inf</text>`;
    o += `<line x1="50" y1="${Y}" x2="750" y2="${Y}" stroke="${INK}" stroke-width="2.5"/>`;
    for (const v of toyNums(m)) o += `<line x1="${X(v)}" y1="${Y - 16}" x2="${X(v)}" y2="${Y + 16}" stroke="${INK}" stroke-width="1.3"/>`;
    for (let v = 0; v <= 18; v += 2) o += `<text x="${X(v)}" y="248" class="tick sm">${v}</text>`;
    for (let e = 0; e <= FEMAX; e++) o += `<text x="${(X(2 ** e) + X(2 ** (e + 1))) / 2}" y="300" class="lbl">${fmtN(2 ** e / 2 ** m)}</text>`;
    o += `<text x="400" y="334" class="tick">Number under each coloured band: the gap between neighbours in that band</text>
      <text x="${X(mx)}" y="132" class="lbl">largest: ${fmtN(mx)}</text><line x1="${X(mx)}" y1="138" x2="${X(mx)}" y2="${Y - 18}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 4"/>`;
    if (s.probe) {
      const st = toyStore(s.x, m), sx = Number.isFinite(st) ? X(st) : X(17.6);
      o += `<circle cx="${sx}" cy="${Y}" r="10" fill="none" stroke="#4c8a3a" stroke-width="3.5"/><text x="${sx}" y="270" class="lbl" fill="#4c8a3a">${Number.isFinite(st) ? 'stored: ' + fmtN(st) : 'stored: inf'}</text>`
        + handle('x', X(s.x), Y, FILL.o, 'number you type', fmtN(s.x));
    }
    return o;
  },
  drag(id, pt) { return { x: clamp(Math.round((pt.x - 60) / 680 * 18 / .05) * .05, 0, 18) }; },
  key(id, key, s) { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[key]; return d ? { x: +clamp(s.x + d * .05, 0, 18).toFixed(2) } : null; },
};
const floatingPoint = {
  id: 'floating-point', part: 12, title: 'Floating Point', mins: 10, level: 'Core', engine: fpEngine,
  blurb: 'A computer has only so many bits, so only some numbers exist. The rest get rounded.',
  learn: ['Few bits means few representable numbers', 'The gaps grow as numbers grow', '0.1 + 0.2 is not exactly 0.3', 'Too big becomes inf', 'Why models pick 32-bit or 16-bit numbers'],
  base: { view: 'toy', m: 3, x: 5, probe: false },
  stats: s => (s.view === 'sum' ? [['0.1 IS STORED AS', (0.1).toPrecision(17)], ['0.2 IS STORED AS', (0.2).toPrecision(17)], ['THEIR SUM IS', (0.1 + 0.2).toPrecision(17)]]
    : s.view === 'formats' ? [['float32 BYTES', 4], ['float16 BYTES', 2], ['float32 LARGEST', '3.4e38']]
    : s.probe ? [['YOU TYPE', fmtN(s.x)], ['STORED AS', Number.isFinite(toyStore(s.x, s.m)) ? fmtN(toyStore(s.x, s.m)) : 'inf'], ['ROUNDING ERROR', toyErr(s) == null ? '—' : fmtN(toyErr(s))]]
    : [['FRACTION BITS', s.m], ['NUMBERS ABOVE 0', toyNums(s.m).length - 1], ['LARGEST', fmtN(toyMax(s.m))]]),
  steps: [
    { t: 'A few numbers only', tag: 'IDEA', controls: [['m', 'fraction bits', 1, 5]],
      body: P('A computer stores each number in a fixed number of bits. So only some numbers exist. This is a toy version. A real float stores a power of 2 and a few bits of fraction: the number is (1 + fraction) × 2<sup>power</sup>.', 'Each black tick is a number the toy can store. Between ticks, nothing exists. Move the slider to give it more bits. Only positive numbers are drawn; a sign bit mirrors them below zero.'),
      key: 'A float can hold only some numbers. All others are rounded to a neighbour.', changed: ['Black ticks: every number the toy can store'] },
    { t: 'Find a badly stored number', tag: 'TRY IT', set: { probe: true, m: 3, x: 5 }, goal: s => (toyErr(s) ?? 0) >= .4, sol: { x: 8.5 }, goalText: 'Drag the dot to a number that is rounded by 0.4 or more.',
      body: P('Drag the orange dot. The green ring shows which stored number it becomes. The rounding error is at the top.') },
    { t: 'Gaps grow with size', tag: 'IDEA', set: { probe: false }, controls: [['m', 'fraction bits', 1, 5]],
      body: P('Look at the coloured bands. Each band runs from one power of 2 to the next: 1 to 2, 2 to 4, 4 to 8, 8 to 16. Every band holds the same count of numbers. So each band is twice as wide as the one before, and the gaps double.', 'Near 1 the gap is small. Near 10 it is big. In each band the gap is about the same share of the number, so the relative error stays about the same. More fraction bits give smaller gaps.'),
      key: 'Float gaps double each time the numbers double. Relative error stays about the same.', changed: ['Numbers under the bands: the gaps'] },
    { t: 'Predict: 0.1 + 0.2', tag: 'PREDICT', set: { probe: false },
      body: P('In most programming languages you type 0.1 + 0.2 and ask for the result, written with all its digits.', 'What do you get?'),
      predict: { options: ['Exactly 0.3', '0.30000000000000004, a tiny bit too big', '0.29999999999999993, a tiny bit too small'], answer: 1, reveal: { view: 'sum' },
        why: 'The sum comes out as 0.30000000000000004. The picture shows why. It is the 64-bit version of the same rounding you saw in the toy.' } },
    { t: 'Why 0.1 is not exact', tag: 'IDEA', set: { view: 'sum' },
      body: P('A float stores numbers in binary. In binary, 0.1 repeats forever, like 1 ÷ 3 in decimal (0.333...). So 0.1 and 0.2 are stored as nearby numbers, each a little off.', 'The sum of the two stored numbers lands on a different neighbour from the one that 0.3 is rounded to. These two neighbours are the only 64-bit numbers here. The true 0.3 (red dot) lies between them.'),
      key: 'Never test two computed decimals with ==. Test that they are close.' },
    { t: 'Predict: too big', tag: 'PREDICT', set: { probe: true, m: 3, x: 12 },
      body: P('The toy float tops out at 15. You now type 17, above the largest number.', 'What does the machine store?'),
      predict: { options: ['It stops with an error', 'inf, silently', 'It wraps around to a small number'], answer: 1, reveal: { x: 17 },
        why: 'Floats do not wrap. A result above the largest number becomes inf (infinity), and the program carries on. Later maths with inf can produce nonsense without any warning.' } },
    { t: 'Overflow it', tag: 'TRY IT', set: { probe: true, m: 3, x: 5 }, goal: s => toyStore(s.x, s.m) === Infinity, sol: { x: 17 }, goalText: 'Drag the dot so the stored value becomes inf.',
      body: P('Drag the dot into the red zone. The toy cannot hold it.') },
    { t: 'Why 32-bit or 16-bit', tag: 'IDEA', set: { view: 'formats' },
      body: P('Real floats come in a few sizes. More fraction bits give smaller gaps. More exponent bits give a larger range.', 'A model with 7 billion weights needs 28 GB at 4 bytes each, and 14 GB at 2 bytes. Smaller floats save memory and run faster. The cost is a smaller range: float16 tops out at 65504, so e<sup>12</sup> is already too big for it.'),
      key: 'Models use 32-bit or 16-bit floats to save memory and time, and must watch for overflow and rounding.' },
    { t: 'Check yourself', tag: 'CHECK', set: { view: 'formats' },
      body: P('Three fresh questions. Two right and the lesson is done.'),
      quiz: () => { const a = R(2, 9), b = R(2, 9), m = R(2, 4), e = m + R(0, 2);
        return [{ q: `A model has ${a} billion weights stored as 32-bit floats (4 bytes each). How many GB (1 billion bytes)?`, a: a * 4 },
          { q: `The same ${b} billion weights as 16-bit floats (2 bytes each). How many GB?`, a: b * 2 },
          { q: `A toy float has ${m} fraction bits. Between ${2 ** e} and ${2 ** (e + 1)}, the gap between neighbours is ${2 ** e} ÷ ${2 ** m} =`, a: 2 ** e / 2 ** m }]; } },
  ],
};

/* ================================================================ 10. log-sum-exp */
const e32 = v => (v > 88.72 ? Infinity : v < -103.3 ? 0 : Math.exp(v));      // simulate a 32-bit float
const fv = v => (v === Infinity ? 'inf' : v === 0 ? '0' : (v >= 1e5 || v < 1e-3) ? v.toExponential(1).replace('e+', ' × 10^').replace('e-', ' × 10^−') : fmt(v));
const lseOf = s => { const z = [s.B, s.B + 1, s.B + 2], es = z.map(v => e32(v - s.c)), t = sum(es), p = es.map(v => v / t); return { z, es, t, p, bad: p.some(v => !Number.isFinite(v)) }; };
const prodOf = s => { const N = s.N, mach = N <= 44 ? `10^−${N}` : N === 45 ? '1.4 × 10^−45' : '0'; return { N, mach, logs: -Math.log(10) * N }; };
const lseEngine = {
  vb: '0 0 800 440',
  render(s) {
    if (s.view === 'prod') {
      const { N, mach, logs } = prodOf(s), X = e => 60 + (-e) / 110 * 680;
      return `<text x="400" y="26" class="lbl big">Multiply 0.1 by itself ${N} times</text>
        <line x1="60" y1="100" x2="740" y2="100" stroke="${INK}" stroke-width="2.5"/><rect x="${X(0)}" y="82" width="${Math.max(2, X(-N) - X(0))}" height="36" fill="${FILL.o}" stroke="${INK}" stroke-width="2"/>
        <line x1="${X(-45)}" y1="66" x2="${X(-45)}" y2="134" stroke="${C.r}" stroke-width="3" stroke-dasharray="6 4"/>
        <text x="${X(-45)}" y="58" class="lbl" fill="${C.r}">smallest 32-bit number, 1.4 × 10^−45</text>
        <text x="60" y="150" class="tick" style="text-anchor:start">1 (power 0)</text><text x="740" y="150" class="tick" style="text-anchor:end">power −110</text>
        <text x="400" y="190" class="lbl big">True value: 10^−${N}</text><text x="400" y="222" class="lbl big" fill="${N >= 46 ? C.r : INK}">Machine says: ${mach}</text>
        <text x="400" y="290" class="lbl big">Add the logs instead: ${N} × ln 0.1 = ${fmt(logs)}</text>
        <line x1="60" y1="330" x2="740" y2="330" stroke="${INK}" stroke-width="2.5"/><rect x="${60 + 680 * (1 - Math.min(1, -logs / 260))}" y="312" width="${680 * Math.min(1, -logs / 260)}" height="36" fill="${FILL.g}" stroke="${INK}" stroke-width="2"/>
        <text x="60" y="372" class="tick" style="text-anchor:start">0</text><text x="740" y="372" class="tick" style="text-anchor:end">−260</text><text x="400" y="400" class="tick">A number like ${fmt(logs)} is far from any limit</text>`;
    }
    const r = lseOf(s);
    let o = `<text x="70" y="34" class="lbl">word</text><text x="190" y="34" class="lbl">score</text><text x="330" y="34" class="lbl">score − ${s.c}</text><text x="490" y="34" class="lbl">e ^ (score − ${s.c})</text><text x="680" y="34" class="lbl">chance</text>`;
    r.z.forEach((v, k) => { const y = 100 + k * 90, big = r.es[k] === Infinity;
      o += `<text x="70" y="${y + 6}" class="val">${SW[k]}</text><text x="190" y="${y + 6}" class="val">${v}</text><text x="330" y="${y + 6}" class="val">${v - s.c}</text>
        <rect x="420" y="${y - 22}" width="140" height="44" rx="8" fill="${big ? FILL.r : FILL.o}" stroke="${INK}" stroke-width="2"/><text x="490" y="${y + 6}" class="val">${fv(r.es[k])}</text>`;
      if (r.bad) o += `<rect x="630" y="${y - 22}" width="100" height="44" rx="8" fill="${FILL.r}" stroke="${INK}" stroke-width="2"/><text x="680" y="${y + 6}" class="val">n/a</text>`;
      else o += `<rect x="630" y="${y - 22}" width="${Math.max(2, 100 * r.p[k])}" height="44" fill="${FILL.b}" stroke="${INK}" stroke-width="2"/><text x="680" y="${y - 30}" class="val">${fmt(r.p[k])}</text>`; });
    o += `<text x="400" y="320" class="lbl big">sum of the three e ^ values: ${fv(r.t)}</text>`;
    o += r.bad ? `<text x="400" y="360" class="lbl big" fill="${C.r}">${r.t === Infinity ? 'inf ÷ inf has no answer: the result is not a number' : '0 ÷ 0 has no answer: the result is not a number'}</text>` : `<text x="400" y="360" class="lbl big" fill="#4c8a3a">The chances add up to ${fmt(sum(r.p))}</text>`;
    if (s.lse) o += `<text x="400" y="400" class="lbl">log-sum-exp of the scores = ${fmt(Math.max(...r.z) + Math.log(sum(r.z.map(v => Math.exp(v - Math.max(...r.z))))))}</text>`;
    return o;
  },
  drag: () => null, key: () => null,
};
const logSumExp = {
  id: 'log-sum-exp', part: 12, title: 'Log-sum-exp', mins: 10, level: 'Core', engine: lseEngine,
  blurb: 'Computers break on very big and very small numbers. A shift and a log keep them safe.',
  learn: ['e to a big score overflows to inf', 'Subtracting the biggest score changes nothing', 'Many small probabilities multiply to 0', 'Adding logs avoids that'],
  base: { view: 'soft', B: 0, c: 0, N: 10, lse: false },
  stats: s => (s.view === 'prod' ? [['WORDS N', s.N], ['MACHINE SAYS', prodOf(s).mach], ['SUM OF LOGS', fmt(prodOf(s).logs)]]
    : [['SCORES', `${s.B}, ${s.B + 1}, ${s.B + 2}`], ['LARGEST e ^ VALUE', fv(Math.max(...lseOf(s).es))], ['32-BIT LIMIT', '3.4 × 10^38']]),
  steps: [
    { t: 'e to the score grows fast', tag: 'IDEA', controls: [['B', 'size of the scores', 0, 100]],
      body: P('Softmax needs e<sup>score</sup> for each score. The three scores here are B, B + 1 and B + 2. Slide B up.', 'The e ^ values explode. A 32-bit float tops out near 3.4 × 10<sup>38</sup> (last lesson). Around score 89, e<sup>score</sup> is too big and becomes inf.'),
      key: 'e to a score above about 88.7 overflows a 32-bit float.', changed: ['e ^ values, red when they overflow'] },
    { t: 'Predict: scores near 1000', tag: 'PREDICT', set: { B: 0 },
      body: P('Real model scores can be large. Take scores 1000, 1001 and 1002 and run softmax the plain way: e to each, then divide by the sum.', 'What comes out?'),
      predict: { options: ['The right answer, 0.09 0.24 0.67', 'NaN, not a number', 'All zeros'], answer: 1, reveal: { B: 1000 },
        why: 'e<sup>1000</sup> is beyond even a 64-bit float, so each value is inf, and inf ÷ inf has no answer. NaN then spreads through everything that uses it.' } },
    { t: 'Predict: subtract the biggest', tag: 'PREDICT', set: { B: 1000 },
      body: P('The fix: subtract the biggest score, 1002, from every score. They become −2, −1 and 0.', 'Does the answer change?'),
      predict: { options: ['Yes, the scores are different now', 'No, the chances are the same', 'The chances all become equal'], answer: 1, reveal: { c: 1002 },
        why: 'The chances are 0.09, 0.24 and 0.67, the same as for scores 0, 1 and 2. They depend only on the gaps between scores.' } },
    { t: 'Why the shift is safe', tag: 'IDEA', set: { B: 1000, c: 1002, lse: true },
      body: P('e<sup>(z − c)</sup> = e<sup>z</sup> ÷ e<sup>c</sup>. Every term in the top and in the sum gets divided by the same e<sup>c</sup>, so it cancels. Choose c as the biggest score: then the largest term is e<sup>0</sup> = 1, and nothing can overflow.',
        'The same trick computes <b>log-sum-exp</b>, the log of the sum of the e ^ values, without overflow: biggest score + log of the sum of e<sup>(z − biggest)</sup>. It is shown at the bottom.'),
      key: 'softmax(z) = softmax(z − max z). log-sum-exp(z) = max z + log Σ e^(z − max z).' },
    { t: 'Rescue the softmax', tag: 'TRY IT', set: { B: 1000, c: 0 }, controls: [['c', 'subtract from every score', 0, 1100]],
      goal: s => !lseOf(s).bad, sol: { c: 1002 }, goalText: 'Choose a number to subtract so the answer is no longer NaN.',
      body: P('The scores are 1000, 1001 and 1002. Move the slider until the chances appear.', 'If you subtract far too much, every e ^ value shrinks to 0. Find the safe range.') },
    { t: 'Predict: many small chances', tag: 'PREDICT', set: { view: 'prod', N: 5 },
      body: P('A model gives each word of a 100-word text a chance of 0.1. The chance of the whole text is the product: 0.1 × 0.1 × ... 100 times, which is 10<sup>−100</sup>.', 'The smallest positive 32-bit number is about 1.4 × 10<sup>−45</sup>. What does the machine hold?'),
      predict: { options: ['10^−100, as it should', '0', 'NaN'], answer: 1, reveal: { N: 100 },
        why: 'The true value is below the smallest number the machine can hold, so it rounds to 0. This is called underflow. A chance of exactly 0 then breaks later steps, such as a log.' } },
    { t: 'Add the logs instead', tag: 'IDEA', set: { view: 'prod', N: 100 }, controls: [['N', 'words N', 1, 100]],
      body: P('The log of a product is the sum of the logs. 100 × ln 0.1 = −230.26. That is a calm number.', 'So models never multiply many chances. They add logs. This is why the first lesson in this part used the log-likelihood.'),
      key: 'Products of many small chances underflow to 0. Sums of their logs do not.' },
    { t: 'Find the point of failure', tag: 'TRY IT', set: { view: 'prod', N: 5 }, controls: [['N', 'words N', 1, 100]], goal: s => prodOf(s).mach === '0', sol: { N: 46 }, goalText: 'Raise N until the machine says 0.',
      body: P('Slide N up. Watch the orange bar cross the red line. The sum of logs, in green, stays easy to hold.') },
    { t: 'Where this is inside a model', tag: 'IDEA', set: { B: 1000, c: 1002, lse: true },
      body: P('Every softmax in a model, and every loss built on it, is computed with the subtract-the-max trick. Libraries do it for you, often with a function named logsumexp.', 'Without it, a score of 90 would break a 32-bit model, and a score of 12 would break a 16-bit one.'),
      key: 'Stable softmax and log-sum-exp are why big models train without NaN.' },
    { t: 'Check yourself', tag: 'CHECK', set: { B: 1000, c: 1002, lse: true },
      body: P('Three fresh questions. Two right and the lesson is done.'),
      quiz: () => { const m = R(200, 900), d1 = R(1, 4), d2 = d1 + R(1, 4), lim = [[3.4e38, 'a 32-bit float'], [65504, 'a 16-bit float']][R(0, 1)], x = -R(1, 5), y = -R(1, 6);
        return [{ q: `Scores are ${m}, ${m - d1} and ${m - d2}. After subtracting the biggest, the third score is`, a: -d2 },
          { q: `You can hold numbers up to ${lim[0] === 65504 ? '65504' : '3.4 × 10^38'} in ${lim[1]}. The biggest whole number z with e^z still below that limit is`, a: Math.floor(Math.log(lim[0])) },
          { q: `Two chances have ln a = ${x} and ln b = ${y}. ln(a × b) =`, a: x + y }]; } },
  ],
};

/* ================================================================ 11. computation graphs */
const CGN = { a: { x: 110, y: 100 }, b: { x: 110, y: 250 }, s: { x: 340, y: 175 }, c: { x: 340, y: 335 }, o: { x: 600, y: 250 } };
const cgVals = s => { const t = s.a + s.b; return { a: s.a, b: s.b, c: s.c, s: t, o: t * s.c }; };
const cgGrad = s => ({ o: 1, s: s.c, c: s.a + s.b, a: s.c, b: s.c });
const CGE = [['a', 's'], ['b', 's'], ['s', 'o'], ['c', 'o']];
const cgEngine = {
  vb: '0 0 800 440',
  render(s) {
    const v = cgVals(s), g = cgGrad(s), st = s.stage, local = { 'a>s': 1, 'b>s': 1, 's>o': s.c, 'c>o': v.s };
    let o = arrowDefs([['ink', INK], ['r', C.r]]);
    const unit = (A, B) => { const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy); return [dx / L, dy / L]; };
    for (const [f, t] of CGE) {
      const A = CGN[f], B = CGN[t], [ux, uy] = unit(A, B);
      o += `<line x1="${A.x + ux * 42}" y1="${A.y + uy * 42}" x2="${B.x - ux * 46}" y2="${B.y - uy * 46}" stroke="${INK}" stroke-width="3" marker-end="url(#ah-ink)"/>`;
      const showBack = (t === 'o' && st >= 4) || (t === 's' && st >= 5);
      if (showBack) { const nx = -uy * 16, ny = ux * 16, mx = (A.x + B.x) / 2 + nx, my = (A.y + B.y) / 2 + ny;
        o += `<line x1="${B.x - ux * 46 + nx}" y1="${B.y - uy * 46 + ny}" x2="${A.x + ux * 42 + nx}" y2="${A.y + uy * 42 + ny}" stroke="${C.r}" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#ah-r)"/>
          <text x="${mx + nx * .9}" y="${my + ny * .9 + 5}" class="lbl" fill="${C.r}">× ${local[f + '>' + t]}</text>`; }
    }
    const node = (k, name, fill, val, show) => { const { x, y } = CGN[k];
      return `<circle cx="${x}" cy="${y}" r="38" fill="${fill}" stroke="${INK}" stroke-width="2.5"/><text x="${x}" y="${y + 7}" class="val">${show ? val : '?'}</text><text x="${x}" y="${y - 48}" class="lbl">${name}</text>`; };
    o += node('a', 'a', FILL.g, v.a, true) + node('b', 'b', FILL.g, v.b, true) + node('c', 'c', FILL.g, v.c, true)
      + node('s', 's = a + b', FILL.o, v.s, st >= 1) + node('o', 'out = s × c', FILL.o, v.o, st >= 2);
    const pill = (k, label) => { const { x, y } = CGN[k]; return `<rect x="${x - 66}" y="${y + 46}" width="132" height="28" rx="8" fill="${FILL.r}" stroke="${INK}" stroke-width="2"/><text x="${x}" y="${y + 66}" class="lbl">${label} = ${g[k]}</text>`; };
    if (st >= 3) o += pill('o', '∂out/∂out');
    if (st >= 4) o += pill('s', '∂out/∂s') + pill('c', '∂out/∂c');
    if (st >= 5) o += pill('a', '∂out/∂a') + pill('b', '∂out/∂b');
    if (s.was != null) o += `<text x="${CGN.o.x}" y="${CGN.o.y - 70}" class="lbl">was ${s.was}</text>`;
    return o;
  },
  drag: () => null, key: () => null,
};
const CGSL = [['a', 'a', -6, 6], ['b', 'b', -6, 6], ['c', 'c', -6, 8]];
const CGACT = [['Forward one step', s => ({ stage: s.stage < 2 ? s.stage + 1 : s.stage })], ['Backward one step', s => ({ stage: s.stage < 3 ? 3 : Math.min(5, s.stage + 1) })], ['Start over', () => ({ stage: 0 })]];
const compGraphs = {
  id: 'computation-graphs', part: 12, title: 'Computation Graphs', mins: 10, level: 'Core', engine: cgEngine,
  blurb: 'Draw a calculation as boxes and arrows. Values flow forward. Nudge numbers flow backward.',
  learn: ['A calculation is a graph of small steps', 'Forward: values flow along the arrows', 'Backward: nudge numbers flow against them', 'Multiply along each arrow: the chain rule'],
  base: { a: 2, b: 3, c: 4, stage: 0, was: null },
  stats: s => { const v = cgVals(s), g = cgGrad(s); return [['a + b', v.s], ['OUTPUT', v.o], ...(s.stage >= 5 ? [['∂out/∂a and ∂out/∂b', g.a], ['∂out/∂c', g.c]] : [])]; },
  steps: [
    { t: 'A calculation as a graph', tag: 'IDEA', set: { stage: 0 }, actions: CGACT, controls: CGSL,
      body: P('Take the calculation (a + b) × c. Draw each number as a circle and each step as an arrow into a new circle. Green circles are the inputs. Orange circles are results.', 'First the sum s = a + b. Then out = s × c. Press "Forward one step" and watch the values appear.'),
      key: 'A calculation is a graph: inputs, steps, arrows. Every model is a very big one.', changed: ['Green: inputs a, b and c', 'Orange: s and out, not yet worked out'] },
    { t: 'Forward: make the output 30', tag: 'TRY IT', set: { stage: 2 }, controls: CGSL, goal: s => cgVals(s).o === 30, sol: { c: 6 }, goalText: 'Make the output equal 30.',
      body: P('Values flow forward along the arrows: a and b into s, then s and c into out. This is the <b>forward pass</b>.', 'Move the sliders until out is 30.') },
    { t: 'Predict: nudge a', tag: 'PREDICT', set: { stage: 2, a: 2, b: 3, c: 4 },
      body: P('Now a = 2, b = 3 and c = 4, so out = 20.', 'You raise a by 1, from 2 to 3. Roughly how much does out move?'),
      predict: { options: ['By 1, the size of the nudge', 'By 4, the value of c', 'By 5, the value of a + b'], answer: 1, reveal: { a: 3, stage: 5, was: 20 },
        why: 'out went from 20 to 24, which is 4 more. A change of 1 in a changes s by 1, and s is then multiplied by c = 4. The red tag on a says 4.' } },
    { t: 'Backward: nudge numbers', tag: 'IDEA', set: { stage: 3 }, actions: CGACT, controls: CGSL,
      body: P('The <b>nudge number</b> of a circle says: if I raise this number by a tiny step, how much does out move per unit step? You know it as the derivative ∂out/∂x, read "partial of out with respect to x".', 'Start at the end: out moves 1 for 1 nudge of itself. Then go backward. On each arrow, multiply by that arrow\'s local slope (the red × numbers). Press "Backward one step" twice.'),
      key: 'Backward pass: start with 1 at the output, and multiply by the local slope along each arrow, against its direction.', changed: ['Red tags: nudge numbers', 'Red dashed arrows: going backward'] },
    { t: 'Predict: who matters most', tag: 'PREDICT', set: { stage: 2, a: 1, b: 2, c: 6 },
      body: P('Now a = 1, b = 2, c = 6, so out = 18.', 'Which input has the most effect on out when nudged?'),
      predict: { options: ['c, because it is the biggest number', 'a and b equally, more than c', 'b, because b is bigger than a'], answer: 1, reveal: { stage: 5 },
        why: 'The nudge number of a is c = 6, and so is the one of b. For c it is a + b = 3. Size of a number does not decide its influence. The slope does.' } },
    { t: 'Why we multiply', tag: 'IDEA', set: { stage: 5 }, controls: CGSL,
      body: P('Take a. Nudge a by 1 and s moves by 1 (the arrow from a to s has slope 1). Nudge s by 1 and out moves by c (the arrow from s to out has slope c). So a nudge to a moves out by 1 × c.', 'Slopes along a chain multiply. This is the <b>chain rule</b> from calculus. Move the sliders and check that each red tag still follows the rule.'),
      key: 'Chain rule: the nudge number is the product of the local slopes along the path.' },
    { t: 'Switch off a and b', tag: 'TRY IT', set: { stage: 5, a: 2, b: 3, c: 4 }, controls: CGSL, goal: s => s.c === 0, sol: { c: 0 }, goalText: 'Make the nudge number of a and b equal to 0.',
      body: P('Which one input, when changed, makes a and b stop mattering? Think about the slope of the last arrow.') },
    { t: 'Where this is inside a model', tag: 'IDEA', set: { stage: 5 },
      body: P('A model computes its loss with a graph of millions of steps. The forward pass gives the loss. The backward pass gives the nudge number of the loss for every weight, in one sweep that costs about as much as the forward pass.', 'Libraries such as PyTorch build the graph as your code runs and do the backward pass for you. This is backpropagation, the next big step in this course. Training then moves each weight against its nudge number.'),
      key: 'Backpropagation = the backward pass of a computation graph.' },
    { t: 'Check yourself', tag: 'CHECK', set: { stage: 5 },
      body: P('Three fresh questions. Two right and the lesson is done.'),
      quiz: () => { const a = R(1, 5), b = R(1, 5), c = R(2, 6);
        return [{ q: `a = ${a}, b = ${b}, c = ${c}. out = (a + b) × c =`, a: (a + b) * c },
          { q: `Same numbers. Nudge number ∂out/∂a = c =`, a: c },
          { q: `Same numbers. Nudge number ∂out/∂c = a + b =`, a: a + b }]; } },
  ],
};

export default [maxLikelihood, sampling, confInt, biasVariance, entropy, crossEntropy, klDivergence, softmax, floatingPoint, logSumExp, compGraphs];
