// Part 8: Probability. Randomness only comes from action buttons; render is always a pure function of state.
import { fmt, clamp, handle, C, bars, plot } from '../engines.js';

const R = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const fr = (n, d) => `<span class="fr"><b>${n}</b><i>${d}</i></span>`;
const sum = a => a.reduce((x, y) => x + y, 0);
const r2 = x => Math.round(x * 100) / 100;
const zeros = n => Array(n).fill(0);
const INK = '#1d1b18';
const NONE = '–';

/* ---------- shared bar engine: bars + a "view" function + extra drawing + probability-preserving drag ---------- */
const V = s => (s.view ? { ...s, ...s.view(s) } : s);
const normSet = (id, s, v) => {
  const k = +id.slice(1), sn = s.snap || .05, mx = V(s).max || 1, x = clamp(Math.round(v / sn) * sn, 0, mx);
  const rest = s.vals.reduce((a, b, j) => (j === k ? a : a + b), 0), n = s.vals.length;
  return { vals: s.vals.map((b, j) => (j === k ? x : rest > 1e-9 ? b * (1 - x) / rest : (1 - x) / (n - 1))) };
};
const BX = {
  vb: '0 0 800 400',
  render(s) { const v = V(s); return bars.render(v) + (s.extra ? s.extra(s, v) : ''); },
  drag(id, pt, s) { return normSet(id, s, (330 - pt.y) / 270 * (V(s).max || 1)); },
  key(id, key, s) {
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[key];
    return d ? normSet(id, s, s.vals[+id.slice(1)] + d * (s.snap || .05)) : null;
  },
};
const meanOf = (vals, v0) => vals.reduce((a, p, k) => a + p * (v0 + k), 0);
const varOf = (vals, v0) => { const m = meanOf(vals, v0); return vals.reduce((a, p, k) => a + p * (v0 + k - m) ** 2, 0); };
const bx = (vals, v0) => 60 + 680 / vals.length * (v0 - 1 + .5); // x of the bar whose value is v0
const pivot = (vals, v0, label) => {
  const n = vals.length, m = meanOf(vals, v0), x = 60 + 680 / n * (m - v0 + .5);
  return `<polygon points="${x},366 ${x - 13},390 ${x + 13},390" fill="#f6e2a0" stroke="${INK}" stroke-width="2.5"/>
    <text x="${x + 22}" y="386" class="lbl" style="text-anchor:start">${label} ${fmt(m)}</text>`;
};
const FACES = ['1', '2', '3', '4', '5', '6'];
const FAIR = Array(6).fill(1 / 6);
const rollDie = w => { const u = Math.random(); let a = 0; for (let k = 0; k < w.length; k++) { a += w[k]; if (u < a) return k; } return w.length - 1; };
const rollN = (s, times) => {
  const n = [...s.n]; let last = s.last;
  for (let i = 0; i < times; i++) { const k = rollDie(s.vals); n[k]++; last = k + 1; }
  return { n, last };
};
const BIG = [1667, 1667, 1667, 1667, 1666, 1666];
const renorm = s => { if (s.vals && Math.abs(sum(s.vals) - 1) > 1e-6) { const t = sum(s.vals); s.vals = s.vals.map(x => x / t); } };

/* ================================================================== 1. CHANCE */
const cView = s => {
  if (s.mode === 'prob') return { vals: s.vals, max: .6, snap: .05, lock: !!s.lock, labels: FACES, cols: s.cols };
  const t = sum(s.n), share = s.mode === 'share', mx = Math.max(...s.n);
  return { vals: share ? s.n.map(c => (t ? c / t : 0)) : s.n, max: share ? .6 : Math.max(4, 4 * Math.ceil(mx / 4)), lock: true, labels: FACES,
    vals2: s.outline ? FAIR : undefined, cols: s.cols };
};
const cExtra = (s, v) => {
  let o = '';
  if (s.mode !== 'prob' && sum(s.n) === 0) o += `<text x="400" y="190" class="lbl big">No rolls yet. Press a button below.</text>`;
  if (s.show === 'not') o += `<text x="400" y="24" class="lbl big">The 5 blue bars add up to ${fmt(1 - v.vals[5])}</text>`;
  if (s.show === 'or') o += `<text x="400" y="24" class="lbl big">The 2 orange bars add up to ${fmt(v.vals[0] + v.vals[1])}</text>`;
  return o;
};
const cStats = s => {
  const t = sum(s.n), p = s.vals;
  if (s.st === 'roll') return [['ROLLS', t], ['LAST ROLL', s.last ?? NONE], ['TIMES A 6 CAME UP', s.n[5]]];
  if (s.st === 'share') return [['ROLLS', t], ['SHARE OF 6', t ? fmt(s.n[5] / t) : NONE], ['ALL SIX SHARES ADD TO', t ? fmt(sum(s.n.map(c => c / t))) : NONE]];
  if (s.st === 'p6') return [['P(6)', fmt(p[5])]];
  if (s.st === 'not') return [['P(6)', fmt(p[5])], ['P(NOT 6)', fmt(1 - p[5])]];
  if (s.st === 'or') return [['P(1)', fmt(p[0])], ['P(2)', fmt(p[1])], ['P(1 OR 2)', fmt(p[0] + p[1])]];
  return [['P(6)', fmt(p[5])], ['ALL SIX ADD TO', fmt(sum(p))]];
};
const chance = {
  id: 'chance', part: 8, title: 'Chance', mins: 10, level: 'Core', engine: BX,
  blurb: 'Roll a die again and again. The counts turn into shares, and a share that settles is a probability.',
  learn: ['A probability is the share an outcome gets in the long run', 'It is a number from 0 to 1', 'All outcomes together add up to 1', 'P(not A) = 1 − P(A)', 'P(A or B) = P(A) + P(B) when they cannot both happen'],
  base: { mode: 'count', vals: FAIR, n: zeros(6), last: null, st: 'roll', view: cView, extra: cExtra, cols: undefined, outline: false, lock: false, show: null },
  fix: renorm,
  stats: cStats,
  steps: [
    { t: 'Roll a die', tag: 'IDEA', set: { mode: 'count', st: 'roll' },
      actions: [['roll once', s => rollN(s, 1)], ['roll 100 times', s => rollN(s, 100)]],
      body: `<p>A die can land on 1, 2, 3, 4, 5 or 6. Before a roll you cannot know which.</p><p>The buttons roll the die for you. Each bar counts how many times its face came up.</p><p>Press "roll once" a few times. Then press "roll 100 times".</p>`,
      key: 'One roll is unpredictable. Many rolls show a pattern.', changed: ['One bar for each face', 'A bar counts the rolls that landed on that face'] },
    { t: 'Counts become shares', tag: 'IDEA', set: { mode: 'share', st: 'share' },
      actions: [['roll once', s => rollN(s, 1)], ['roll 100 times', s => rollN(s, 100)]],
      body: `<p>A count depends on how long you roll. A <b>share</b> does not. Share = how many times a face came up ÷ how many rolls.</p><p>After 10 rolls, 3 sixes is a share of 3 ÷ 10 = 0.3. Now every bar shows a share, a number from 0 to 1.</p><p>Roll a few hundred times. Watch the bars move.</p>`,
      key: 'Share = times it happened ÷ number of tries.', changed: ['Bar heights are now shares', 'The six shares always add up to 1'] },
    { t: 'Where do the shares settle?', tag: 'PREDICT', set: { mode: 'share', st: 'share', n: [2, 0, 3, 1, 4, 2] },
      body: `<p>The die is fair: no face is favoured. Here are 12 rolls. The shares are uneven.</p><p>Roll the same die 10000 times. Where do the shares end up?</p>`,
      predict: { options: ['They stay as uneven as they are now', 'All six end up close to 0.17', 'The face that leads now keeps growing'], answer: 1,
        reveal: { n: BIG, outline: true },
        why: 'With few rolls, luck rules. With many rolls, each face of a fair die comes up about 1 time in 6, and 1 ÷ 6 = 0.17. The more rolls, the closer every share gets.' } },
    { t: 'Probability', tag: 'IDEA', set: { mode: 'share', st: 'share', n: BIG, outline: true },
      actions: [['roll 100 times', s => rollN(s, 100)]],
      body: `<p>The number a share settles on is the <b>probability</b> of that face. For a fair die, the probability of a 6 is ${fr(1, 6)}, about 0.17. We write P(6) and read it "the probability of 6".</p><p>A probability is always from 0 (it never happens) to 1 (it always happens). The dashed outline marks 1 ÷ 6.</p>`,
      key: 'Probability = the share an outcome gets in the long run. It is a number from 0 to 1.', changed: ['Dashed outline at 1 ÷ 6 = 0.17'] },
    { t: 'A loaded die', tag: 'TRY IT', set: { mode: 'prob', st: 'prob', cols: ['b', 'b', 'b', 'b', 'b', 'o'] },
      goal: s => Math.abs(s.vals[5] - .5) < 1e-6, goalText: 'Drag the bars so that 6 comes up half the time: P(6) = 0.5.',
      sol: { vals: [.1, .1, .1, .1, .1, .5] },
      body: `<p>Now you choose the probabilities. Each bar is the probability of one face. Drag the top of a bar.</p><p>When one bar rises, the others shrink so that the total stays 1.</p>`,
      changed: ['Bars are now probabilities, not counts you rolled', 'The top of each bar can be dragged'] },
    { t: 'All outcomes add up to 1', tag: 'IDEA', set: { mode: 'prob', st: 'prob' },
      body: `<p>On every roll, one face must come up. So the six probabilities always add up to 1.</p><p>Drag a bar up and the others come down. The total at the top stays 1.</p>`,
      key: 'All the outcomes together add up to 1.' },
    { t: 'The chance of not a six', tag: 'PREDICT', set: { mode: 'prob', st: 'p6', lock: true, cols: ['b', 'b', 'b', 'b', 'b', 'o'] },
      body: `<p>On a fair die, P(6) = ${fr(1, 6)} (the orange bar). What is the probability of "not 6"?</p><p>"Not 6" means any of the other five faces.</p>`,
      predict: { options: ['1 ÷ 6, about 0.17', '5 ÷ 6, about 0.83', '1 + 1 ÷ 6, about 1.17'], answer: 1,
        reveal: { st: 'not', show: 'not' },
        why: 'The five other faces together have probability 5 × 1 ÷ 6 = 5 ÷ 6. The shortcut: all outcomes add up to 1, so P(not 6) = 1 − P(6) = 1 − 1 ÷ 6 = 5 ÷ 6. A probability can never be more than 1.' } },
    { t: 'Or means add', tag: 'IDEA', set: { mode: 'prob', st: 'or', show: 'or', cols: ['o', 'o', 'b', 'b', 'b', 'b'] },
      body: `<p>What is the chance of a 1 or a 2? One roll cannot show both, so you add: P(1 or 2) = ${fr(1, 6)} + ${fr(1, 6)} = ${fr(1, 3)}, about 0.33.</p><p>Two rules to keep. P(not A) = 1 − P(A). And P(A or B) = P(A) + P(B), but only when A and B cannot both happen.</p><p>In an AI model, the last layer of a language model gives one probability for each word it knows. They add up to 1. The chance of "one of these three words" is the sum of their three probabilities.</p>`,
      key: 'P(not A) = 1 − P(A). P(A or B) = P(A) + P(B) when A and B cannot both happen.', changed: ['Orange bars: the faces 1 and 2'] },
    { t: 'Make 1 or 2 half', tag: 'TRY IT', set: { mode: 'prob', st: 'or', show: 'or', cols: ['o', 'o', 'b', 'b', 'b', 'b'] },
      goal: s => Math.abs(s.vals[0] + s.vals[1] - .5) < .03, goalText: 'Drag bars until P(1 or 2) is about 0.5.',
      sol: { vals: [.25, .25, .125, .125, .125, .125] },
      body: `<p>Read the number P(1 or 2) at the top while you drag. The orange bars must add up to about one half.</p>` },
    { t: 'Check yourself', tag: 'CHECK', set: { mode: 'prob', st: 'or', show: 'or', cols: ['o', 'o', 'b', 'b', 'b', 'b'] },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => {
        const p = [.15, .2, .35, .4, .6, .65, .7][R(0, 6)], R1 = R(1, 4), B1 = R(1, 4), x = [.1, .2, .3, .4][R(0, 3)], y = [.1, .15, .25, .3][R(0, 3)];
        return [{ q: `The chance of rain is ${p}. The chance of no rain is`, a: r2(1 - p) },
          { q: `A bag has 10 marbles: ${R1} red, ${B1} blue, and the rest green. You pick one at random. P(red or blue) =`, a: r2((R1 + B1) / 10) },
          { q: `Three outcomes a, b, c cover everything. P(a) = ${x} and P(b) = ${y}. P(c) =`, a: r2(1 - x - y) }];
      } },
  ],
};

/* ================================================================== 2. CONDITIONAL PROBABILITY */
const PPL = {
  vb: '0 0 800 440',
  render(s) {
    const { r, u1, u2 } = s, X0 = 40, Y0 = 30, U = 36, f = s.focus;
    const dome = (cx, cy) => `<path d="M${cx - 10} ${cy + 3}A10 10 0 0 1 ${cx + 10} ${cy + 3}Z" fill="#cfc0ee" stroke="${INK}" stroke-width="1.8"/><path d="M${cx} ${cy + 3}v9" stroke="${INK}" stroke-width="2" fill="none"/>`;
    const isOn = (rain, umb) => !f || (f === 'rain' && rain) || (f === 'dry' && !rain) || (f === 'umb' && umb) || (f === 'both' && rain && umb);
    let o = '';
    for (let k = 0; k < 100; k++) {
      const rain = k < r, umb = rain ? k < u1 : k - r < u2;
      const on = isOn(rain, umb);
      const x = X0 + (k % 10) * U, y = Y0 + Math.floor(k / 10) * U;
      o += `<g opacity="${on ? 1 : .2}"><rect x="${x}" y="${y}" width="${U - 3}" height="${U - 3}" rx="4" fill="${rain ? '#a9c6ee' : '#f6e2a0'}" stroke="${INK}" stroke-width="1.2"/>${umb ? dome(x + (U - 3) / 2, y + 13) : ''}</g>`;
    }
    const cell = (cx, y, n, fill, hi) => `<rect x="${cx - 62}" y="${y}" width="124" height="66" rx="6" fill="${fill}" stroke="${INK}" stroke-width="2" opacity="${hi ? 1 : .35}"/><text x="${cx}" y="${y + 43}" class="val" style="font-size:24px">${n}</text>`;
    o += `<text x="592" y="60" class="lbl big">rainy days</text><text x="592" y="82" class="lbl">${r} in all</text>
      <text x="722" y="60" class="lbl big">dry days</text><text x="722" y="82" class="lbl">${100 - r} in all</text>
      <text x="520" y="136" class="lbl" style="text-anchor:end">umbrella</text><text x="520" y="202" class="lbl" style="text-anchor:end">no umbrella</text>
      ${cell(592, 98, u1, '#a9c6ee', isOn(true, true))}${cell(722, 98, u2, '#f6e2a0', isOn(false, true))}
      ${cell(592, 168, r - u1, '#a9c6ee', isOn(true, false))}${cell(722, 168, 100 - r - u2, '#f6e2a0', isOn(false, false))}`;
    (s.readout ? s.readout(s) : []).forEach((line, i) => { o += `<text x="592" y="${290 + i * 28}" class="lbl big">${line}</text>`; });
    o += `<rect x="440" y="344" width="20" height="20" rx="3" fill="#a9c6ee" stroke="${INK}" stroke-width="1.5"/><text x="472" y="360" class="lbl" style="text-anchor:start">a day with rain</text>
      <rect x="440" y="372" width="20" height="20" rx="3" fill="#f6e2a0" stroke="${INK}" stroke-width="1.5"/><text x="472" y="388" class="lbl" style="text-anchor:start">a dry day</text>
      ${dome(450, 408)}<text x="472" y="416" class="lbl" style="text-anchor:start">you carried an umbrella</text>`;
    return o;
  },
  drag() { return null; },
  key() { return null; },
};
const sh = (a, b) => (b ? a / b : null);
const pf = x => (x == null ? NONE : fmt(x));
const cRead = s => {
  const { r, u1, u2 } = s;
  if (s.focus === 'rain') return r ? [`${u1} umbrellas ÷ ${r} rainy days`, `= ${fmt(u1 / r)}`] : ['No rainy days'];
  if (s.focus === 'dry') return r < 100 ? [`${u2} umbrellas ÷ ${100 - r} dry days`, `= ${fmt(u2 / (100 - r))}`] : ['No dry days'];
  if (s.focus === 'both') return [`${u1} days have rain and an umbrella`, `${u1} ÷ 100 = ${fmt(u1 / 100)}`];
  return [];
};
const cdStat = {
  rain: s => ['P(RAIN)', fmt(s.r / 100)],
  umb: s => ['P(UMBRELLA)', fmt((s.u1 + s.u2) / 100)],
  ur: s => ['P(UMBRELLA GIVEN RAIN)', pf(sh(s.u1, s.r))],
  ud: s => ['P(UMBRELLA GIVEN DRY)', pf(sh(s.u2, 100 - s.r))],
  both: s => ['P(RAIN AND UMBRELLA)', fmt(s.u1 / 100)],
};
const CTRL = [['r', 'rainy days', 0, 100, 1], ['u1', 'umbrella, on rainy days', 0, 100, 1], ['u2', 'umbrella, on dry days', 0, 100, 1]];
const conditional = {
  id: 'conditional', part: 8, title: 'Conditional Probability', mins: 10, level: 'Core', engine: PPL,
  blurb: '"Given" means: shrink your world to one group, then count again.',
  learn: ['Probability as a share of 100 days', 'P(A given B): look only inside group B', 'Independent: the share does not change', 'P(A and B) = P(B) × P(A given B)'],
  base: { r: 40, u1: 30, u2: 15, focus: null, st: ['rain', 'umb'], readout: cRead },
  fix: s => { s.r = clamp(s.r, 0, 100); s.u1 = clamp(s.u1, 0, s.r); s.u2 = clamp(s.u2, 0, 100 - s.r); },
  stats: s => s.st.map(k => cdStat[k](s)),
  steps: [
    { t: '100 days', tag: 'IDEA', set: { st: ['rain', 'umb'] }, controls: CTRL,
      body: `<p>Each square is one day. A blue square is a day with rain. A yellow square is a dry day. A small umbrella means you carried one.</p><p>A probability is a share of the 100 days. 40 days have rain, so P(rain) = 40 ÷ 100 = 0.4. 45 days have an umbrella (30 on rainy days and 15 on dry days), so P(umbrella) = 0.45.</p><p>Move the sliders and watch the squares and the table.</p>`,
      key: 'With 100 equal cases, a probability is a count read as a share.', changed: ['100 squares, one for each day', 'A table of counts on the right'] },
    { t: 'Only the rainy days', tag: 'PREDICT', set: { st: ['umb'] },
      body: `<p>Over all 100 days, P(umbrella) = 0.45. Now someone tells you it rains today. You look only at the 40 rainy days. 30 of them have an umbrella.</p><p>How likely is an umbrella today?</p>`,
      predict: { options: ['0.30', '0.45', '0.75'], answer: 2, reveal: { focus: 'rain', st: ['umb', 'ur'] },
        why: 'Knowing it rains shrinks your world to the 40 rainy days. Inside that world, 30 of 40 have an umbrella, and 30 ÷ 40 = 0.75. Dividing by 100 would count days you have already ruled out.' } },
    { t: 'Given means look inside', tag: 'IDEA', set: { focus: 'rain', st: ['rain', 'umb', 'ur'] }, controls: CTRL,
      body: `<p>This is <b>conditional probability</b>. P(umbrella given rain) means: look only at the rainy days, then find the share that has an umbrella.</p><p>Read P(A given B) as "the probability of A, given B". The rule: count of (A and B) ÷ count of B.</p>`,
      key: 'P(A given B) = the share of A inside group B only.', changed: ['Dry days fade out', 'The sum under the table uses only rainy days'] },
    { t: 'Make it a coin flip', tag: 'TRY IT', set: { focus: 'rain', st: ['rain', 'ur'] }, controls: CTRL,
      goal: s => s.r >= 10 && Math.abs(s.u1 / s.r - .5) < 1e-9, goalText: 'Make P(umbrella given rain) equal 0.5.', sol: { u1: 20 },
      body: `<p>Use the sliders. You can change the number of rainy days or the number of umbrellas among them.</p>` },
    { t: 'Does rain change umbrellas?', tag: 'PREDICT', set: { r: 40, u1: 20, u2: 0, focus: 'dry', st: ['ur'] },
      body: `<p>Now 20 of the 40 rainy days have an umbrella, so P(umbrella given rain) = 0.5.</p><p>Suppose rain makes no difference to carrying an umbrella. Then half of the 60 dry days must have one too. How many dry days have an umbrella?</p>`,
      predict: { options: ['20 days: the same count', '30 days: the same share', '10 days: fewer, because it is dry'], answer: 1, reveal: { u2: 30, st: ['ur', 'ud'] },
        why: 'If rain makes no difference, the share stays at one half. Half of 60 dry days is 30. The count changes because the group is bigger. The share does not change.' } },
    { t: 'Independent', tag: 'IDEA', set: { r: 40, u1: 20, u2: 30, focus: null, st: ['umb', 'ur', 'ud'] }, controls: CTRL,
      body: `<p>Two things are <b>independent</b> when knowing one does not change the chance of the other. Here P(umbrella given rain) = P(umbrella given dry) = P(umbrella) = 0.5.</p><p>Move a slider so the shares differ. Rain now tells you something about umbrellas. They are no longer independent.</p>`,
      key: 'Independent: P(A given B) = P(A). The share does not change.', changed: ['Both shares match the overall share'] },
    { t: 'And means multiply', tag: 'IDEA', set: { r: 40, u1: 20, u2: 30, focus: 'both', st: ['rain', 'ur', 'both'] }, controls: CTRL,
      body: `<p>How many days have rain and an umbrella? First, 0.4 of the days have rain. Inside those days, 0.5 have an umbrella. So P(rain and umbrella) = 0.4 × 0.5 = 0.2, which is 20 days out of 100.</p><p>The rule: P(A and B) = P(B) × P(A given B). When A and B are independent, this becomes P(A) × P(B).</p>`,
      key: 'P(A and B) = P(B) × P(A given B).', changed: ['Only the days with rain and an umbrella stay bright'] },
    { t: 'Both at once', tag: 'TRY IT', set: { r: 40, u1: 20, u2: 30, focus: 'both', st: ['rain', 'ur', 'both'] }, controls: CTRL,
      goal: s => Math.abs(s.u1 / 100 - .3) < 1e-9, goalText: 'Make P(rain and umbrella) equal 0.3.', sol: { u1: 30 },
      body: `<p>Check the sum yourself: P(rain) × P(umbrella given rain). Then use the sliders.</p>` },
    { t: 'Next word, given the words so far', tag: 'IDEA', set: { r: 40, u1: 20, u2: 30, focus: 'rain', st: ['rain', 'ur'] },
      body: `<p>A language model writes one word at a time. At each step it gives P(next word given the words so far). That is a conditional probability.</p><p>The chance of a whole sentence is the product of these, one for each word. It is the rule "and means multiply", used again and again.</p>`,
      key: 'A model scores a sentence by multiplying P(next word given the words before).' },
    { t: 'Check yourself', tag: 'CHECK', set: { r: 40, u1: 20, u2: 30, focus: null, st: ['rain', 'umb'] },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => {
        const Rn = [10, 20, 25, 50][R(0, 3)], U = R(1, Rn - 1), p = [.2, .3, .4, .5, .6][R(0, 4)], q = [.2, .3, .4, .5, .6][R(0, 4)];
        const a = [.2, .4, .5, .6, .8][R(0, 4)], b = [.25, .5, .75][R(0, 2)];
        return [{ q: `Of ${Rn} rainy days, ${U} have an umbrella. P(umbrella given rain) =`, a: r2(U / Rn) },
          { q: `A and B are independent. P(A) = ${p} and P(B) = ${q}. P(A and B) =`, a: r2(p * q) },
          { q: `P(rain) = ${a} and P(umbrella given rain) = ${b}. Out of 100 days, how many have rain and an umbrella?`, a: r2(100 * a * b) }];
      } },
  ],
};

/* ================================================================== 3. BAYES */
const bz = s => {
  const ill = s.ill, tp = Math.round(ill * s.acc / 100), fp = Math.round((1000 - ill) * (100 - s.acc) / 100);
  return { ill, tp, fn: ill - tp, fp, tn: 1000 - ill - fp };
};
const BAYES = {
  vb: '0 0 800 440',
  render(s) {
    const b = bz(s), seq = s.stage === 0 ? [['i', b.ill], ['w', 1000 - b.ill]] : [['tp', b.tp], ['fn', b.fn], ['fp', b.fp], ['tn', b.tn]];
    const sty = { i: ['#f2aaa2', '#8a8174', 1.2], w: ['#d9e6f7', '#8a8174', 1.2], tp: ['#f2aaa2', INK, 2.4], fn: ['#f2aaa2', '#8a8174', 1.2], fp: ['#d9e6f7', INK, 2.4], tn: ['#d9e6f7', '#8a8174', 1.2] };
    let o = '', k = 0;
    for (const [kind, cnt] of seq) for (let j = 0; j < cnt; j++, k++) {
      const [fill, st, w] = sty[kind], dim = s.focus === 'pos' && kind !== 'tp' && kind !== 'fp';
      o += `<circle cx="${57 + (k % 50) * 14}" cy="${36 + Math.floor(k / 50) * 14}" r="5.3" fill="${fill}" stroke="${st}" stroke-width="${w}" opacity="${dim ? .12 : 1}"/>`;
    }
    const lines = s.stage === 0 ? [`${b.ill} of 1000 people are ill`, `P(ill) = ${b.ill} ÷ 1000 = ${fmt(b.ill / 1000)}`]
      : s.focus === 'pos' ? [`${b.tp + b.fp} people test positive. ${b.tp} of them are ill.`, `${b.tp} ÷ ${b.tp + b.fp} = ${fmt(b.tp / (b.tp + b.fp || 1))}`]
        : [`Positive test: ${b.tp} ill people and ${b.fp} well people`, `${b.tp + b.fp} people in all`];
    lines.forEach((l, i) => { o += `<text x="400" y="${348 + i * 28}" class="lbl big">${l}</text>`; });
    o += `<circle cx="110" cy="418" r="6" fill="#f2aaa2" stroke="#8a8174" stroke-width="1.2"/><text x="124" y="423" class="lbl" style="text-anchor:start">ill</text>
      <circle cx="170" cy="418" r="6" fill="#d9e6f7" stroke="#8a8174" stroke-width="1.2"/><text x="184" y="423" class="lbl" style="text-anchor:start">well</text>`;
    if (s.stage === 1) o += `<circle cx="250" cy="418" r="6" fill="#fbf6ee" stroke="${INK}" stroke-width="2.4"/><text x="264" y="423" class="lbl" style="text-anchor:start">dark outline: tested positive</text>`;
    return o;
  },
  drag() { return null; }, key() { return null; },
};
const post = s => { const b = bz(s); return b.tp + b.fp ? b.tp / (b.tp + b.fp) : 0; };
const bayesStats = {
  base: s => [['PEOPLE', 1000], ['ILL', s.ill], ['P(ILL)', fmt(s.ill / 10) + '%']],
  base2: s => [['ILL IN 1000', s.ill], ['TEST IS RIGHT', s.acc + '%']],
  test: s => { const b = bz(s); return [['ILL, TEST POSITIVE', b.tp], ['WELL, TEST POSITIVE', b.fp], ['ALL POSITIVE', b.tp + b.fp]]; },
  post: s => { const b = bz(s); return [['ILL IN 1000', s.ill], ['TEST IS RIGHT', s.acc + '%'], ['ALL POSITIVE', b.tp + b.fp], ['P(ILL GIVEN POSITIVE)', fmt(post(s) * 100) + '%']]; },
};
const ILLC = ['ill', 'ill people out of 1000', 1, 300, 1], ACCC = ['acc', 'test is right (%)', 50, 100, 1];
const bayes = {
  id: 'bayes', part: 8, title: 'Bayes', mins: 10, level: 'Core', engine: BAYES,
  blurb: 'A test that is 90% right can still be wrong most of the time. Count the people to see why.',
  learn: ['Start from how rare something is', 'Count who tests positive, ill and well', 'P(A given B) is not P(B given A)', 'Bayes\' rule updates a belief with evidence'],
  base: { ill: 10, acc: 90, stage: 1, focus: null, st: 'base' },
  stats: s => bayesStats[s.st](s),
  steps: [
    { t: 'A rare illness', tag: 'IDEA', set: { stage: 0, st: 'base' }, controls: [ILLC],
      body: `<p>Picture 1000 people. Each dot is one person. 10 of them have a rare illness (red). That is 10 out of 1000, so P(ill) = 0.01, or 1%.</p><p>Move the slider to see the picture with a more common illness.</p>`,
      key: 'Before any test, P(ill) is how common the illness is.', changed: ['1000 dots, one for each person', 'Red dots are ill'] },
    { t: 'A test that is 90% right', tag: 'IDEA', set: { stage: 1, st: 'test' }, controls: [ACCC],
      body: `<p>The test is right 90% of the time. Of the 10 ill people, 9 test positive. Of the 990 well people, 1 in 10 gets a false alarm, so 99 test positive too.</p><p>A dark outline marks a positive test.</p>`,
      changed: ['Dots are sorted: ill and positive, ill and negative, well and positive, well and negative'] },
    { t: 'You test positive', tag: 'PREDICT', set: { stage: 1, st: 'base2' },
      body: `<p>You take the test. It is positive. How likely is it that you are ill?</p><p>Remember: 10 in 1000 are ill, and the test is right 90% of the time.</p>`,
      predict: { options: ['About 90 in 100', 'About 50 in 100', 'About 8 in 100'], answer: 2, reveal: { focus: 'pos', st: 'post' },
        why: 'Count the people with a positive test: 9 ill and 99 well, 108 in all. Only 9 of the 108 are ill, which is about 8 in 100. The illness is so rare that false alarms from the many well people outnumber the true positives.' } },
    { t: 'Bayes\' rule', tag: 'IDEA', set: { stage: 1, focus: 'pos', st: 'post' },
      body: `<p>You looked only at people with a positive test, the same "given" move as before. 9 of 108 are ill.</p><p><b>Bayes\' rule</b> says P(ill given positive) = P(positive given ill) × P(ill) ÷ P(positive). With numbers: 0.9 × 0.01 ÷ 0.108 = 0.083.</p><p>P(ill) was 0.01 before the test. A positive result moves it to 0.083.</p>`,
      key: 'P(A given B) = P(B given A) × P(A) ÷ P(B). Start from how common A is, then update with the evidence B.' },
    { t: 'Make the illness more common', tag: 'TRY IT', set: { stage: 1, focus: 'pos', st: 'post' }, controls: [ILLC],
      goal: s => post(s) >= .5, goalText: 'Make a positive test at least 50% likely to mean ill. Use the "ill people" slider.', sol: { ill: 100 },
      body: `<p>The test stays 90% right. Change only how many of the 1000 people are ill. Read P(ill given positive) at the top.</p>` },
    { t: 'A better test', tag: 'PREDICT', set: { stage: 0, ill: 10, acc: 99, st: 'base2' },
      body: `<p>Now the test is right 99% of the time. Still only 10 in 1000 are ill.</p><p>You test positive. How likely is it that you are ill?</p>`,
      predict: { options: ['About 99 in 100', 'About 50 in 100', 'About 9 in 100'], answer: 1, reveal: { stage: 1, focus: 'pos', st: 'post' },
        why: '10 ill people test positive. 1% of the 990 well people, about 10, test positive as well. So 10 of the 20 positives are ill: one half. Even a 99% test is a coin flip for an illness this rare.' } },
    { t: 'Both sliders', tag: 'TRY IT', set: { stage: 1, focus: 'pos', st: 'post' }, controls: [ILLC, ACCC],
      goal: s => post(s) >= .9, goalText: 'Make a positive test right at least 9 times in 10: P(ill given positive) of 90% or more.', sol: { ill: 100, acc: 99 },
      body: `<p>You can change how common the illness is and how accurate the test is. Find a pair that works.</p>` },
    { t: 'Where models use this', tag: 'IDEA', set: { stage: 1, focus: 'pos', st: 'post' },
      body: `<p>Bayes\' rule turns "how likely is this evidence if X is true" into "how likely is X given this evidence". Classic spam filters are built straight from it: how often a word appears in spam becomes how likely a message is spam.</p><p>It is also a warning for any detector that fires on rare cases. Its score means little until you know how rare the thing is.</p>` },
    { t: 'Check yourself', tag: 'CHECK', set: { stage: 1, focus: 'pos', st: 'post' },
      body: `<p>Three fresh questions. Use the picture if you like. Two right and the lesson is done.</p>`,
      quiz: () => {
        const ill = [10, 20, 50, 100, 200][R(0, 4)], acc = [80, 90][R(0, 1)], b = bz({ ill, acc });
        const lead = `Out of 1000 people, ${ill} are ill. The test is right ${acc}% of the time.`;
        return [{ q: `${lead} How many ill people test positive?`, a: b.tp },
          { q: `${lead} How many well people test positive?`, a: b.fp },
          { q: `${lead} Of all people who test positive, what percent are ill? Round to a whole number.`, a: Math.round(100 * b.tp / (b.tp + b.fp)) }];
      } },
  ],
};

/* ================================================================== 4. RANDOM VARIABLES */
const W2 = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1], PM = W2.map(w => w / 36), SUMS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
const tailP = k => PM.reduce((a, p, j) => (j + 2 >= k ? a + p : a), 0);
const Tpdf = x => (x >= 0 && x <= 10 ? .006 * x * (10 - x) : 0);
const Tcdf = x => (x <= 0 ? 0 : x >= 10 ? 1 : .03 * x * x - .002 * x ** 3);
const rvView = s => {
  if (s.kind === 'pmf') return { vals: PM, max: .2, lock: true, labels: SUMS, cols: PM.map((_, j) => (s.st === 'tail' ? (j + 2 >= s.k ? 'o' : 'b') : s.hl7 && j === 5 ? 'o' : 'b')) };
  return { vals: s.n, max: Math.max(4, 4 * Math.ceil(Math.max(...s.n) / 4)), lock: true, labels: SUMS, cols: PM.map(() => 'b') };
};
const rvExtra = s => (s.mode !== 'plot' && s.kind === 'count' && sum(s.n) === 0 ? `<text x="400" y="190" class="lbl big">No rolls yet. Press a button below.</text>` : '');
const roll2 = (s, times) => { const n = [...s.n]; let last = s.last; for (let i = 0; i < times; i++) { last = R(1, 6) + R(1, 6); n[last - 2]++; } return { n, last }; };
const RV = {
  vb: '0 0 800 440',
  render(s) { return s.mode === 'plot' ? plot.render(s) : BX.render(s); },
  drag(id, pt, s) { return s.mode === 'plot' ? plot.drag(id, pt, s) : null; },
  key(id, key, s) { return s.mode === 'plot' ? plot.key(id, key, s) : null; },
};
const waitDraw = s => {
  const lo = Math.min(s.ax, s.bx), hi = Math.max(s.ax, s.bx);
  return { curves: [{ f: Tpdf, c: 'b', w: 3.5 }], fills: [{ f: Tpdf, from: lo, to: hi, c: 'o' }] };
};
const cdfDraw = s => {
  const F = Tcdf(s.tx);
  return { curves: [{ f: Tcdf, c: 'b', w: 3.5 }], segs: [[s.tx, 0, s.tx, F, 'mut', { dash: true }], [-1, F, s.tx, F, 'mut', { dash: true }]] };
};
const modeOf = n => { const m = Math.max(...n); return m ? SUMS[n.indexOf(m)] : NONE; };
const rvStats = s => {
  if (s.mode === 'plot') {
    if (s.st === 'cdf') return [['t', fmt(s.tx)], ['F(t) = P(T ≤ t)', fmt(Tcdf(s.tx))]];
    const lo = Math.min(s.ax, s.bx), hi = Math.max(s.ax, s.bx);
    return [['LEFT DOT', fmt(lo)], ['RIGHT DOT', fmt(hi)], ['AREA = PROBABILITY', fmt(Tcdf(hi) - Tcdf(lo))]];
  }
  const t = sum(s.n);
  if (s.st === 'count') return [['ROLLS', t], ['LAST SUM', s.last ?? NONE], ['MOST COMMON SUM', t ? modeOf(s.n) : NONE]];
  if (s.st === 'tail') return [['k', s.k], ['P(X ≥ k)', fmt(tailP(s.k))]];
  return [['P(X = 7)', fmt(PM[5])], ['ALL BARS ADD TO', fmt(sum(PM))]];
};
const WAIT = { mode: 'plot', x: [-1, 11], y: [0, .2], snap: .25, st: 'area', draw: waitDraw,
  handles: [{ id: 'a', c: 'g', on: Tpdf, name: 'left edge of the area', snap: .25 }, { id: 'b', c: 'o', on: Tpdf, name: 'right edge of the area', snap: .25 }] };
const randomVariables = {
  id: 'random-variables', part: 8, title: 'Random Variables', mins: 10, level: 'Core', engine: RV,
  blurb: 'A number that depends on chance has a shape: the way probability is shared out between its values.',
  learn: ['A random variable is a number that depends on chance', 'Its distribution: bars for a list of values (PMF)', 'For values on a line, probability is area under a curve (PDF)', 'The CDF is the running total'],
  base: { mode: 'bars', kind: 'count', n: zeros(11), last: null, st: 'count', k: 7, hl7: false, view: rvView, extra: rvExtra, ax: 3, bx: 6, tx: 6 },
  stats: rvStats,
  steps: [
    { t: 'A number from chance', tag: 'IDEA', set: { mode: 'bars', kind: 'count', st: 'count' },
      actions: [['roll two dice', s => roll2(s, 1)], ['roll 100 times', s => roll2(s, 100)]],
      body: `<p>Roll two dice and add them. The sum is a number from 2 to 12. You cannot know it before the roll. Its value depends on chance.</p><p>A number that depends on chance is a <b>random variable</b>. We name it with a capital letter. Here X is the sum.</p><p>Roll a few times. Each bar counts one sum.</p>`,
      key: 'A random variable is a number whose value depends on chance.', changed: ['One bar for each possible sum, 2 to 12'] },
    { t: 'Which sum wins?', tag: 'PREDICT', set: { mode: 'bars', kind: 'count', st: 'count', n: [1, 1, 2, 1, 3, 4, 3, 2, 1, 1, 1] },
      body: `<p>Here are 20 rolls of two dice. After a very long time, which sum will be the most common?</p>`,
      predict: { options: ['All sums come up equally often', 'The sum 7', 'The sum 12, because it is the biggest'], answer: 1, reveal: { kind: 'pmf', st: 'pmf', hl7: true },
        why: 'Two dice can land in 36 ways. Only one way makes 12 (6 and 6). Six ways make 7: 1+6, 2+5, 3+4, 4+3, 5+2, 6+1. A sum with more ways is more likely.' } },
    { t: 'The distribution', tag: 'IDEA', set: { mode: 'bars', kind: 'pmf', st: 'pmf', hl7: true },
      body: `<p>The list of every possible value, with its probability, is the <b>distribution</b> of the variable.</p><p>Drawn as bars, it is a <b>probability mass function</b>, or PMF. It works when you can list the values. For the sum of two dice, P(X = 7) = 6 ÷ 36 = 0.17. All the bars add up to 1.</p>`,
      key: 'A distribution says how the total probability 1 is shared out between the values.', changed: ['Bars are exact probabilities, not rolls'] },
    { t: 'The chance of a big sum', tag: 'TRY IT', set: { mode: 'bars', kind: 'pmf', st: 'tail', k: 7, hl7: false }, controls: [['k', 'from the value k', 2, 12, 1]],
      goal: s => tailP(s.k) < .1, goalText: 'Move the slider until P(X ≥ k) is below 0.1.', sol: { k: 11 },
      body: `<p>P(X ≥ k) means the probability that X is k or more. Read ≥ as "is at least". Add up the orange bars.</p>` },
    { t: 'Values on a line: the PDF', tag: 'IDEA', set: { ...WAIT, ax: 3, bx: 6 },
      body: `<p>A bus wait can be 4 minutes, 4.1, 4.13 and so on. You cannot draw one bar for each value. So a curve is used. Here T is the wait, between 0 and 10 minutes, and middle waits are the most likely.</p><p>The curve is the <b>probability density function</b>, or PDF. The probability of a range is the <b>area</b> under the curve over that range. The total area is 1.</p><p>Drag the two dots. The orange area is the chance that the wait lies between them.</p>`,
      key: 'For values on a line, probability = area under the density curve.', changed: ['A curve instead of bars', 'Orange area between the two dots'] },
    { t: 'Exactly 5 minutes?', tag: 'PREDICT', set: { ...WAIT, ax: 4.5, bx: 5.5 },
      body: `<p>The orange strip is the chance that the wait is between 4.5 and 5.5 minutes. Squeeze it narrower and narrower, until it is the single exact time 5.</p><p>What is the probability that the wait is exactly 5 minutes?</p>`,
      predict: { options: ['0.15, the height of the curve at 5', '0', '0.5'], answer: 1, reveal: { ax: 5, bx: 5 },
        why: 'A strip with no width has no area, so its probability is 0. The height of the curve is a density: it says how much probability sits near a value. Only an area is a probability.' } },
    { t: 'Half of the area', tag: 'TRY IT', set: { ...WAIT, ax: 3, bx: 6 },
      goal: s => Math.abs(Tcdf(Math.max(s.ax, s.bx)) - Tcdf(Math.min(s.ax, s.bx)) - .5) < .03, goalText: 'Drag the dots so the orange area is about 0.5.', sol: { ax: 2.5, bx: 6 },
      body: `<p>Read the area at the top. Move one dot or both.</p>` },
    { t: 'The running total: CDF', tag: 'IDEA', set: { mode: 'plot', x: [-1, 11], y: [0, 1.1], snap: .25, st: 'cdf', draw: cdfDraw, tx: 6, handles: [{ id: 't', c: 'o', on: Tcdf, name: 'the value t', snap: .25 }] },
      body: `<p>The <b>cumulative distribution function</b>, or CDF, is the running total of probability. F(t) = P(T ≤ t) is the chance that the wait is t minutes or less. Read P(T ≤ t) as "the probability that T is at most t".</p><p>Here F(6) = 0.65. The curve climbs fastest where the PDF is tallest. A range probability is a difference: P(3 ≤ T ≤ 6) = F(6) − F(3) = 0.65 − 0.22 = 0.43, the same area as before.</p><p>For the dice, add the bars up to 7: P(X ≤ 7) = 21 ÷ 36 = 0.58.</p>`,
      key: 'CDF F(t) = P(value ≤ t): the running total. It climbs from 0 to 1.', changed: ['A new curve: the running total of the area'] },
    { t: 'Where models use this', tag: 'IDEA', set: { mode: 'bars', kind: 'pmf', st: 'pmf', hl7: false },
      body: `<p>A language model gives one probability to each possible next word. That is a PMF over a list of words.</p><p>Quantities that can be any number on a line, such as random noise, are described by a PDF. The most used one is the bell curve, in two lessons.</p>` },
    { t: 'Check yourself', tag: 'CHECK', set: { mode: 'bars', kind: 'pmf', st: 'pmf', hl7: false },
      body: `<p>Three fresh questions. Use the bars if you like. Two right and the lesson is done.</p>`,
      quiz: () => {
        const S = R(3, 11), K = R(3, 6), w = R(1, 5), ways = x => 6 - Math.abs(x - 7), cum = x => { let c = 0; for (let v = 2; v <= x; v++) c += ways(v); return c; };
        return [{ q: `You roll two dice. In how many of the 36 ways is the sum ${S}?`, a: ways(S) },
          { q: `In how many of the 36 ways is the sum ${K} or less?`, a: cum(K) },
          { q: `A wait T is spread evenly over 0 to 10 minutes: the density is a flat 0.1. What is the probability that T is between 2 and ${2 + w}?`, a: r2(.1 * w) }];
      } },
  ],
};

/* ================================================================== 5. EXPECTATION */
const GL = ['−1', '0', '1', '2', '3'];
const eView = s => {
  if (s.mode === 'rolls') { const t = sum(s.n); return { vals: s.n.map(c => (t ? c / t : 0)), max: .6, lock: true, labels: FACES }; }
  if (s.game) return { vals: s.vals, max: .8, lock: true, labels: GL, cols: ['r', 'b', 'b', 'b', 'g'] };
  return { vals: s.vals, max: .6, snap: .05, lock: !!s.lock, labels: FACES };
};
const eExtra = (s, v) => {
  let o = '';
  if (s.mode === 'rolls' && sum(s.n) === 0) o += `<text x="400" y="190" class="lbl big">No rolls yet. Press a button below.</text>`;
  if (s.pivot) o += pivot(v.vals, s.v0, 'E =');
  return o;
};
const eAvg = s => { const t = sum(s.n); return t ? s.n.reduce((a, c, k) => a + c * (k + 1), 0) / t : null; };
const eStats = s => {
  if (s.st === 'avg') { const t = sum(s.n); return [['ROLLS', t], ['AVERAGE OF ALL ROLLS', pf(eAvg(s))], ['LAST ROLL', s.last ?? NONE]]; }
  if (s.st === 'game') return [['P(WIN 3 RUPEES)', fmt(s.vals[4])], ['P(LOSE 1 RUPEE)', fmt(s.vals[0])]];
  if (s.st === 'game2') return [['P(WIN 3 RUPEES)', fmt(s.vals[4])], ['P(LOSE 1 RUPEE)', fmt(s.vals[0])], ['AVERAGE RESULT, E', fmt(meanOf(s.vals, s.v0))]];
  return [['EXPECTATION E', fmt(meanOf(s.vals, s.v0))], ['ALL BARS ADD TO', fmt(sum(s.vals))]];
};
const expectation = {
  id: 'expectation', part: 8, title: 'Expectation', mins: 10, level: 'Core', engine: BX,
  blurb: 'The long-run average is each value times its probability, added up. It is where the bars balance.',
  learn: ['The average of many rolls settles on one number', 'Expectation = value × probability, added over all values', 'It is the balance point of the bars', 'A fair game has expectation 0'],
  base: { mode: 'prob', vals: FAIR, n: zeros(6), last: null, v0: 1, game: false, pivot: false, lock: false, st: 'e', view: eView, extra: eExtra },
  fix: renorm,
  stats: eStats,
  steps: [
    { t: 'The long-run average', tag: 'IDEA', set: { mode: 'rolls', st: 'avg' },
      actions: [['roll once', s => rollN(s, 1)], ['roll 100 times', s => rollN(s, 100)]],
      body: `<p>Roll a die many times and keep the average of all the rolls so far. At first the average jumps around. Later it settles.</p><p>Press "roll 100 times" again and again. Watch the average at the top.</p>`,
      key: 'The average of many random results settles on one number.', changed: ['Bars are the shares of each face', 'The average of all rolls is at the top'] },
    { t: 'Where does it settle?', tag: 'PREDICT', set: { mode: 'rolls', st: 'avg', n: [4, 3, 5, 2, 3, 3], last: 3 },
      body: `<p>These are 20 rolls of a fair die. Their average is 3.3. If you roll 10000 times, where will the average settle?</p>`,
      predict: { options: ['3', '3.5', '4'], answer: 1, reveal: { n: BIG },
        why: 'Every face is equally likely, so the average sits halfway between 1 and 6: (1 + 6) ÷ 2 = 3.5. No single roll gives 3.5, but the average of many rolls does.' } },
    { t: 'Value times probability', tag: 'IDEA', set: { mode: 'prob', lock: true, st: 'e' },
      body: `<p>You do not have to roll. Use the probabilities. Each value counts as much as its probability says. The <b>expectation</b> is value × probability, added over all values.</p><p>E[X] = 1 × ${fr(1, 6)} + 2 × ${fr(1, 6)} + 3 × ${fr(1, 6)} + 4 × ${fr(1, 6)} + 5 × ${fr(1, 6)} + 6 × ${fr(1, 6)} = 21 ÷ 6 = 3.5.</p><p>Read E[X] as "the expectation of X". It is also called the mean.</p>`,
      key: 'E[X] = add up (value × probability).' },
    { t: 'The balance point', tag: 'IDEA', set: { mode: 'prob', st: 'e', pivot: true },
      body: `<p>Think of each bar as a weight on a seesaw. The expectation is the point where the seesaw balances. The yellow triangle marks it.</p><p>Drag a bar. The other bars change so the total stays 1, and the triangle moves toward the heavy side.</p>`,
      key: 'The expectation is the balance point of the distribution.', changed: ['Yellow triangle at the expectation', 'The bars can be dragged'] },
    { t: 'Tilt it to the right', tag: 'TRY IT', set: { mode: 'prob', st: 'e', pivot: true },
      goal: s => meanOf(s.vals, s.v0) >= 4.5, goalText: 'Drag bars until the expectation is 4.5 or more.', sol: { vals: [.05, .05, .1, .1, .3, .4] },
      body: `<p>Put more probability on the big numbers. Watch the triangle and the number at the top.</p>` },
    { t: 'Pull it down to 2', tag: 'TRY IT', set: { mode: 'prob', st: 'e', pivot: true },
      goal: s => Math.abs(meanOf(s.vals, s.v0) - 2) < .15, goalText: 'Move the triangle to 2. Anything from 1.85 to 2.15 counts.', sol: { vals: [.45, .3, .1, .05, .05, .05] },
      body: `<p>Now put the weight on the small numbers.</p>` },
    { t: 'Is this game fair?', tag: 'PREDICT', set: { mode: 'prob', game: true, v0: -1, vals: [.75, 0, 0, 0, .25], st: 'game', lock: true },
      body: `<p>A game costs nothing to enter. With probability 0.25 you win 3 rupees (green bar). With probability 0.75 you lose 1 rupee (red bar).</p><p>Play it many times. What happens to your money?</p>`,
      predict: { options: ['You lose money over time', 'Nothing: the average result is 0', 'You win money over time'], answer: 1, reveal: { st: 'game2', pivot: true },
        why: 'E = 3 × 0.25 + (−1) × 0.75 = 0.75 − 0.75 = 0. Over many plays you neither gain nor lose. A game with expectation 0 is called fair.' } },
    { t: 'Where models use this', tag: 'IDEA', set: { mode: 'prob', st: 'e', pivot: true },
      body: `<p>Training a model means making its <b>expected loss</b> small: the average mistake over all the data it might see. A batch of examples gives an estimate of that average.</p><p>The loss number in a training log is usually this kind of average over a batch.</p>` },
    { t: 'Check yourself', tag: 'CHECK', set: { mode: 'prob', st: 'e', pivot: true },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => {
        const p1 = [.1, .2, .3][R(0, 2)], p2 = [.2, .3, .4][R(0, 2)], p3 = r2(1 - p1 - p2), W = R(2, 5) * 10, q = [.1, .2, .25, .5][R(0, 3)], B = R(1, 4) * 10, Wf = [4, 8, 12, 20][R(0, 3)];
        return [{ q: `A spinner gives 1 with chance ${p1}, 2 with chance ${p2} and 3 with chance ${p3}. Its expectation is`, a: r2(p1 + 2 * p2 + 3 * p3) },
          { q: `You win ${W} rupees with chance ${q}. Otherwise you lose ${B} rupees. The expectation, in rupees, is`, a: r2(W * q - B * (1 - q)) },
          { q: `A game gives ${Wf} rupees with chance 0.2 and loses L rupees with chance 0.8. For a fair game, L =`, a: r2(Wf * .2 / .8) }];
      } },
  ],
};

/* ================================================================== 6. VARIANCE */
const NARROW = [0, 0, .25, .5, .25, 0, 0], WIDE = [.2, .05, .1, .3, .1, .05, .2], TWO = [.5, 0, 0, 0, 0, 0, .5];
const vView = s => ({ vals: s.vals, vals2: s.vals2, max: .6, snap: .05, lock: !!s.lock, labels: ['1', '2', '3', '4', '5', '6', '7'], cols: s.cols });
const vExtra = (s, v) => {
  const m = meanOf(v.vals, 1), sd = Math.sqrt(varOf(v.vals, 1)), X = x => 60 + 680 / 7 * (x - .5);
  let o = `<line x1="${X(m)}" y1="30" x2="${X(m)}" y2="330" stroke="#6f675c" stroke-opacity=".7" stroke-width="2" stroke-dasharray="6 5"/>`;
  if (s.band) o += `<line x1="${X(m - sd)}" y1="36" x2="${X(m + sd)}" y2="36" stroke="#4c8a3a" stroke-width="4"/>
    <line x1="${X(m - sd)}" y1="28" x2="${X(m - sd)}" y2="44" stroke="#4c8a3a" stroke-width="4"/><line x1="${X(m + sd)}" y1="28" x2="${X(m + sd)}" y2="44" stroke="#4c8a3a" stroke-width="4"/>
    <text x="${X(m)}" y="22" class="lbl">mean ${fmt(m)} ± ${fmt(sd)}</text>`;
  if (s.sq) for (let k = 0; k < 7; k++) o += `<text x="${X(k + 1)}" y="386" class="lbl">d² = ${fmt((k + 1 - m) ** 2)}</text>`;
  else o += pivot(v.vals, 1, 'mean');
  return o;
};
const vStats = s => {
  const m = meanOf(s.vals, 1), va = varOf(s.vals, 1);
  if (s.st === 'two') return [['MEAN, SOLID BARS', fmt(m)], ['MEAN, DASHED OUTLINE', fmt(meanOf(s.vals2, 1))]];
  if (s.st === 'mean') return [['MEAN', fmt(m)]];
  if (s.st === 'signed') return [['MEAN', fmt(m)], ['AVERAGE OF (VALUE − MEAN)', fmt(s.vals.reduce((a, p, k) => a + p * (k + 1 - m), 0))]];
  if (s.st === 'var') return [['MEAN', fmt(m)], ['VARIANCE', fmt(va)]];
  return [['MEAN', fmt(m)], ['VARIANCE', fmt(va)], ['STANDARD DEVIATION', fmt(Math.sqrt(va))]];
};
const variance = {
  id: 'variance', part: 8, title: 'Variance', mins: 11, level: 'Core', engine: BX,
  blurb: 'Two things can have the same average and very different spread. Variance measures the spread.',
  learn: ['Same mean, different spread', 'Variance = average squared distance from the mean', 'Standard deviation = √variance, in the original units', 'Why models rescale their numbers'],
  base: { vals: NARROW, vals2: undefined, v0: 1, band: false, sq: false, lock: false, cols: undefined, st: 'mean', view: vView, extra: vExtra },
  fix: renorm,
  stats: vStats,
  steps: [
    { t: 'Same mean, different spread', tag: 'IDEA', set: { vals: NARROW, vals2: WIDE, lock: true, st: 'two' },
      body: `<p>Two machines each give a number from 1 to 7. The solid bars are machine A. The dashed outline is machine B.</p><p>Both have the same mean, 4. The dashed line marks it. But A stays close to 4 and B is spread out. The mean alone cannot tell them apart.</p>`,
      key: 'The mean says where the middle is. It says nothing about the spread.', changed: ['Solid bars: A, bunched near the mean', 'Dashed outline: B, spread out'] },
    { t: 'Average distance?', tag: 'PREDICT', set: { vals: WIDE, lock: true, st: 'mean' },
      body: `<p>Spread means how far values sit from the mean. Try this: for every value, take its distance from the mean: value − mean. Some distances are negative. Then average these distances, weighting each by its probability.</p><p>What do you get for the bars here?</p>`,
      predict: { options: ['0', 'The typical distance, about 2', 'A number bigger than 2'], answer: 0, reveal: { st: 'signed' },
        why: 'Values above the mean have positive distances. Values below have negative distances. They cancel out exactly, every time. So this average is always 0 and tells you nothing about spread.' } },
    { t: 'Square the distances', tag: 'IDEA', set: { vals: WIDE, lock: true, sq: true, st: 'mean' },
      body: `<p>To stop the cancelling, square each distance. A square is never negative, so nothing cancels. Far values also count much more: a distance of 3 becomes 9.</p><p>The numbers under the bars are the squared distances. d² means distance × distance.</p>`,
      key: 'Squaring makes every distance positive and makes far values count more.', changed: ['d² under each bar'] },
    { t: 'Variance', tag: 'IDEA', set: { vals: WIDE, sq: true, st: 'var' },
      body: `<p><b>Variance</b> is the average of the squared distances, each weighted by its probability. We write Var(X).</p><p>For the starting bars: 0.2 × 9 + 0.05 × 4 + 0.1 × 1 + 0.3 × 0 + 0.1 × 1 + 0.05 × 4 + 0.2 × 9 = 4.2.</p><p>Drag the bars. Close to the mean gives a small variance. Far from the mean gives a large one.</p>`,
      key: 'Variance = average of (distance from the mean)², weighted by probability.', changed: ['The bars can be dragged'] },
    { t: 'Make the variance 2', tag: 'TRY IT', set: { vals: NARROW, sq: true, st: 'var' },
      goal: s => Math.abs(varOf(s.vals, 1) - 2) < .25, goalText: 'Spread the bars until the variance is close to 2.', sol: { vals: [0, .2, .2, .2, .2, .2, 0] },
      body: `<p>Start from bars that are bunched. Pull weight toward the ends and watch the variance.</p>` },
    { t: 'Back to normal units', tag: 'PREDICT', set: { vals: TWO, lock: true, sq: true, st: 'var' },
      body: `<p>Variance has a problem: its units are squared. If X is a time in minutes, the variance is in minutes × minutes. You cannot lay it next to the bars.</p><p>Here every value is 3 away from the mean, and the variance is 9. Which number describes the spread in the same units as X?</p>`,
      predict: { options: ['81', '3', '4.5'], answer: 1, reveal: { band: true, st: 'sd' },
        why: 'Squaring made the units wrong, so undo it with a square root: √9 = 3. Here every value is exactly 3 from the mean, so 3 is what you see in the picture.' } },
    { t: 'Standard deviation', tag: 'IDEA', set: { vals: WIDE, band: true, sq: false, st: 'sd' },
      body: `<p>The <b>standard deviation</b> is the square root of the variance. It is written σ, read "sigma". So Var(X) = σ².</p><p>The green bracket shows the mean ± one standard deviation. If X is in minutes, σ is in minutes too. Drag the bars and watch the bracket.</p>`,
      key: 'Standard deviation = √variance. It measures typical distance from the mean, in the original units.', changed: ['Green bracket: the mean ± one standard deviation'] },
    { t: 'Widen the bracket', tag: 'TRY IT', set: { vals: NARROW, band: true, st: 'sd' },
      goal: s => Math.sqrt(varOf(s.vals, 1)) >= 2.5, goalText: 'Make the standard deviation 2.5 or more.', sol: { vals: [.4, 0, 0, .2, 0, 0, .4] },
      body: `<p>Move weight out to the far bars.</p>` },
    { t: 'Where models use this', tag: 'IDEA', set: { vals: WIDE, band: true, st: 'sd' },
      body: `<p>A model needs numbers with a steady spread. Weights start as random numbers with a chosen standard deviation: too big and signals blow up, too small and they fade away.</p><p>A normalisation layer rescales a layer's numbers to mean 0 and standard deviation 1 so the next layer sees steady input.</p>` },
    { t: 'Check yourself', tag: 'CHECK', set: { vals: WIDE, band: true, st: 'sd' },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => {
        const d = R(1, 6), k = R(2, 9), a = R(3, 8), q = [.1, .15, .2, .25, .3][R(0, 4)];
        return [{ q: `A number is ${a - d} or ${a + d}, each with chance 0.5. Its variance is`, a: d * d },
          { q: `A variance is ${k * k}. The standard deviation is`, a: k },
          { q: `A number is ${a - 1} with chance ${q}, ${a} with chance ${r2(1 - 2 * q)}, and ${a + 1} with chance ${q}. Its variance is`, a: r2(2 * q) }];
      } },
  ],
};

/* ================================================================== 7. THE NORMAL CURVE */
const npdf = (x, s) => Math.exp(-((x - s.mu) ** 2) / (2 * s.sd ** 2)) / (s.sd * Math.sqrt(2 * Math.PI));
const within = k => { const n = 400, h = 2 * k / n; let a = 0; for (let i = 0; i <= n; i++) { const x = -k + i * h; a += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); } return a * h / 3; };
const W1 = within(1), W2s = within(2);
const nDraw = s => {
  const d = { curves: [{ f: npdf, c: 'b', w: 3.5 }], fills: [], segs: [], texts: [], dots: [] };
  if (s.fill >= 2) d.fills.push({ f: npdf, from: s.mu - 2 * s.sd, to: s.mu + 2 * s.sd, c: 'o' });
  if (s.fill >= 1) d.fills.push({ f: npdf, from: s.mu - s.sd, to: s.mu + s.sd, c: 'g' });
  if (s.marks) {
    d.segs.push([s.mu, 0, s.mu, npdf(s.mu, s), 'ink', { w: 2 }], [s.mu - s.sd, 0, s.mu - s.sd, npdf(s.mu - s.sd, s), 'mut', { dash: true }], [s.mu + s.sd, 0, s.mu + s.sd, npdf(s.mu + s.sd, s), 'mut', { dash: true }]);
  }
  if (s.fill >= 1) d.texts.push([s.mu, .05, '68%', 'ink']);
  if (s.fill >= 2) d.texts.push([s.mu - 1.5 * s.sd, .02, '95% in all', 'ink']);
  const bins = {}, sp = Math.min(.05, 4 / Math.max(1, s.ws.length));
  for (const w of s.ws) { const b = Math.round(w / .25); bins[b] = (bins[b] || 0) + 1; d.dots.push([b * .25, .012 + (bins[b] - 1) * sp, 'o']); }
  return d;
};
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const draw20 = n => s => (s.ws.length >= 200 ? {} : { ws: [...s.ws, ...Array.from({ length: n }, gauss)] });
const nStats = s => {
  if (s.st === 'ws') { const n = s.ws.length, m = n ? sum(s.ws) / n : 0; return [['WEIGHTS DRAWN', n], ['THEIR AVERAGE', n ? fmt(m) : NONE], ['THEIR SPREAD', n > 1 ? fmt(Math.sqrt(sum(s.ws.map(w => (w - m) ** 2)) / n)) : NONE]]; }
  if (s.st === 'area') return [['MEAN', fmt(s.mu)], ['WITHIN 1 SD', fmt(W1 * 100) + '%'], ['WITHIN 2 SD', fmt(W2s * 100) + '%']];
  if (s.st === 'range') return [['MEAN', fmt(s.mu)], ['STANDARD DEVIATION', fmt(s.sd)], ['95% LIES BETWEEN', `${fmt(s.mu - 2 * s.sd)} and ${fmt(s.mu + 2 * s.sd)}`]];
  return [['MEAN', fmt(s.mu)], ['STANDARD DEVIATION', fmt(s.sd)], ['PEAK HEIGHT', fmt(1 / (s.sd * Math.sqrt(2 * Math.PI)))]];
};
const MU = ['mu', 'mean', -2, 2, .5], SD = ['sd', 'standard deviation', .75, 2, .25];
const normalCurve = {
  id: 'normal-curve', part: 8, title: 'The Normal Curve', mins: 8, level: 'Core', engine: 'plot',
  blurb: 'Many random things pile up in a bell. Two numbers describe it: where the middle is and how wide it is.',
  learn: ['A bell curve has a mean and a standard deviation', 'The area under the curve is always 1', 'About 68% lies within 1 standard deviation, 95% within 2', 'Model weights start as draws from this curve'],
  base: { x: [-6, 6], y: [0, .6], mu: 0, sd: 1, fill: 0, marks: true, st: 'basic', ws: [], draw: nDraw, snap: .25 },
  stats: nStats,
  steps: [
    { t: 'The bell curve', tag: 'IDEA', set: { st: 'basic' }, controls: [MU, SD],
      body: `<p>Heights, test scores and measurement errors tend to pile up in a bell around an average. The <b>normal curve</b> is that bell.</p><p>Two numbers set its shape. The <b>mean</b> is where the middle is. The <b>standard deviation</b> (SD) is how wide it is. Move both sliders.</p>`,
      key: 'Normal curve: the mean sets the centre, the standard deviation sets the width.', changed: ['Solid line at the mean', 'Dashed lines one SD to each side'] },
    { t: 'Narrow bell at 1', tag: 'TRY IT', set: { mu: 0, sd: 1, st: 'basic' }, controls: [MU, SD],
      goal: s => s.mu === 1 && s.sd === .75, goalText: 'Make a bell with mean 1 and standard deviation 0.75.', sol: { mu: 1, sd: .75 },
      body: `<p>Check the two numbers at the top.</p>` },
    { t: 'Wider means lower', tag: 'PREDICT', set: { mu: 0, sd: 1, st: 'basic' },
      body: `<p>The area under the whole curve is always 1: something must happen. The peak height now is 0.4.</p><p>You make the curve twice as wide: standard deviation 2. What happens to the peak?</p>`,
      predict: { options: ['It doubles', 'It halves', 'It stays the same'], answer: 1, reveal: { sd: 2 },
        why: 'The area must stay 1. A wider curve spreads the same area over more room, so it has to be lower. The peak height is about 0.4 ÷ SD, so doubling the SD halves the peak.' } },
    { t: 'Within one SD', tag: 'PREDICT', set: { mu: 0, sd: 1, st: 'basic' },
      body: `<p>The dashed lines are one standard deviation from the mean. What share of the whole area lies between them?</p>`,
      predict: { options: ['About 25%', 'About 68%', 'About 95%'], answer: 1, reveal: { fill: 1, st: 'area' },
        why: 'The bell is fat in the middle, so most of the area is near the mean. About 68% of the area, a little over two thirds, lies within one SD of the mean.' } },
    { t: 'The 68 and 95 rule', tag: 'IDEA', set: { fill: 2, st: 'area' }, controls: [MU, SD],
      body: `<p>About <b>68%</b> of the area lies within 1 SD of the mean (green). About <b>95%</b> lies within 2 SD (green and orange together).</p><p>Change the mean and the SD. The shares at the top stay the same, because the shape is the same.</p>`,
      key: 'Within 1 SD: about 68%. Within 2 SD: about 95%.', changed: ['Green: within 1 SD', 'Orange: from 1 to 2 SD'] },
    { t: 'Catch 95% between −1 and 3', tag: 'TRY IT', set: { mu: 0, sd: 1.5, fill: 2, st: 'range' }, controls: [MU, SD],
      goal: s => s.mu === 1 && s.sd === 1, goalText: 'Set the mean and SD so that 95% of the area lies between −1 and 3.', sol: { mu: 1, sd: 1 },
      body: `<p>95% lies within 2 SD of the mean. Read the two end points at the top.</p>` },
    { t: 'Where models use this', tag: 'IDEA', set: { mu: 0, sd: 1, fill: 0, st: 'ws', ws: [] },
      actions: [['draw 20 weights', draw20(20)], ['draw 100 weights', draw20(100)]],
      body: `<p>A new model starts with its weights set to random draws from a normal curve with mean 0 and a small SD. Training then moves them.</p><p>Press the buttons. Each orange dot is one weight. As more dots land, they pile into the bell.</p>`,
      key: 'Many models start every weight as a random draw from a bell curve centred on 0.', changed: ['Orange dots: random draws, stacked in a pile'] },
    { t: 'Check yourself', tag: 'CHECK', set: { mu: 0, sd: 1, fill: 2, st: 'area' },
      body: `<p>Three fresh questions. Use 68% and 95%. Two right and the lesson is done.</p>`,
      quiz: () => {
        const m = R(50, 90), s = R(2, 9), n = [100, 200, 500, 1000][R(0, 3)];
        return [{ q: `Scores have mean ${m} and standard deviation ${s}. About 68% of scores are between ${m - s} and`, a: m + s },
          { q: `Scores have mean ${m} and standard deviation ${s}. About 95% of scores are between ? and ${m + 2 * s}. What is the first number?`, a: m - 2 * s },
          { q: `Of ${n} bell-shaped scores, about how many lie within 1 standard deviation of the mean? Use 68%.`, a: Math.round(n * .68) }];
      } },
  ],
};

/* ================================================================== 8. CENTRAL LIMIT THEOREM */
const SD1 = Math.sqrt(35 / 12);
const binOf = a => clamp(Math.round((a - 1) / .25), 0, 20);
const dist = n => { let p = [1]; for (let i = 0; i < n; i++) { const q = zeros(p.length + 5); p.forEach((x, k) => { for (let f = 0; f < 6; f++) q[k + f] += x / 6; }); p = q; } return p; };
const exactPatch = (n, total) => {
  const bins = zeros(21); dist(n).forEach((x, k) => { bins[binOf((n + k) / n)] += x * total; });
  const b = bins.map(Math.round), cnt = sum(b);
  return { n, nUsed: n, bins: b, cnt, sum: cnt * 3.5, sq: cnt * (12.25 + SD1 ** 2 / n) };
};
const clStats = s => {
  const m = s.cnt ? s.sum / s.cnt : 0, sd = s.cnt > 1 ? Math.sqrt(Math.max(0, s.sq / s.cnt - m * m)) : 0;
  if (s.mode === 'lln') { const L = s.path.length, a = L ? s.path[L - 1] : null; return [['ROLLS', L], ['AVERAGE SO FAR', pf(a)], ['DISTANCE FROM 3.5', a == null ? NONE : fmt(Math.abs(a - 3.5))]]; }
  if (s.st === 'spread') return [['DICE PER AVERAGE', s.n], ['AVERAGES TAKEN', s.cnt], ['SPREAD OF AVERAGES', s.cnt > 1 ? fmt(sd) : NONE], ['1.71 ÷ √n', fmt(SD1 / Math.sqrt(s.n))]];
  return [['DICE PER AVERAGE', s.n], ['AVERAGES TAKEN', s.cnt], ['MEAN OF AVERAGES', s.cnt ? fmt(m) : NONE]];
};
const CL = {
  vb: '0 0 800 400',
  render(s) {
    if (s.mode === 'lln') {
      const X = t => 60 + t / 1000 * 690, Y = v => 330 - (v - 1) / 5 * 300;
      let o = `<line x1="60" y1="330" x2="750" y2="330" stroke="${INK}" stroke-width="2.5"/>`;
      for (let v = 1; v <= 6; v++) o += `<line x1="60" y1="${Y(v)}" x2="750" y2="${Y(v)}" class="g0"/><text x="50" y="${Y(v) + 5}" class="tick sm" style="text-anchor:end">${v}</text>`;
      for (let t = 0; t <= 1000; t += 250) o += `<text x="${X(t)}" y="354" class="tick sm">${t}</text>`;
      o += `<text x="405" y="384" class="lbl">number of rolls</text>
        <line x1="60" y1="${Y(3.5)}" x2="750" y2="${Y(3.5)}" stroke="${C.o}" stroke-width="2.5" stroke-dasharray="7 6"/><text x="690" y="${Y(3.5) - 8}" class="lbl" fill="${C.o}">expectation 3.5</text>`;
      if (s.path.length) o += `<polyline points="${s.path.map((a, i) => `${X(i + 1).toFixed(1)},${Y(a).toFixed(1)}`).join(' ')}" fill="none" stroke="${C.b}" stroke-width="2.5" stroke-linejoin="round"/>`;
      else o += `<text x="405" y="150" class="lbl big">No rolls yet. Press a button below.</text>`;
      return o;
    }
    const X = v => 60 + (v - .5) / 6 * 690, Y0 = 330, H = 270, YM = .4;
    let o = `<line x1="50" y1="${Y0}" x2="750" y2="${Y0}" stroke="${INK}" stroke-width="2.5"/>`;
    for (let k = 0; k <= 4; k++) o += `<line x1="50" y1="${Y0 - H * k / 4}" x2="750" y2="${Y0 - H * k / 4}" class="g0"/><text x="42" y="${Y0 - H * k / 4 + 5}" class="tick sm" style="text-anchor:end">${fmt(YM * k / 4)}</text>`;
    for (let v = 1; v <= 6; v++) o += `<text x="${X(v)}" y="${Y0 + 26}" class="tick">${v}</text>`;
    for (let i = 0; i < 21; i++) {
      const sh = s.cnt ? s.bins[i] / s.cnt : 0;
      if (sh > 0) o += `<rect x="${X(1 + i * .25) - 12}" y="${Y0 - clamp(sh / YM, 0, 1) * H}" width="24" height="${clamp(sh / YM, 0, 1) * H}" fill="#a9c6ee" stroke="${INK}" stroke-width="1.5"/>`;
    }
    if (s.mark) o += `<line x1="${X(3.5)}" y1="50" x2="${X(3.5)}" y2="${Y0}" stroke="${C.o}" stroke-width="2.5" stroke-dasharray="7 6"/><text x="${X(3.5)}" y="16" class="lbl" fill="${C.o}">expectation 3.5</text>`;
    if (s.band) { const w = SD1 / Math.sqrt(s.n); o += `<line x1="${X(3.5 - w)}" y1="36" x2="${X(3.5 + w)}" y2="36" stroke="#4c8a3a" stroke-width="4"/><line x1="${X(3.5 - w)}" y1="28" x2="${X(3.5 - w)}" y2="44" stroke="#4c8a3a" stroke-width="4"/><line x1="${X(3.5 + w)}" y1="28" x2="${X(3.5 + w)}" y2="44" stroke="#4c8a3a" stroke-width="4"/><text x="${X(3.5 + w) + 12}" y="42" class="lbl" style="text-anchor:start">±${fmt(w)}</text>`; }
    if (!s.cnt) o += `<text x="405" y="190" class="lbl big">${s.msg || ''}</text>`;
    return o;
  },
  drag() { return null; }, key() { return null; },
};
const fixN = s => { if (s.nUsed !== s.n) { s.nUsed = s.n; s.bins = zeros(21); s.cnt = 0; s.sum = 0; s.sq = 0; } };
const take = s => {
  const same = s.nUsed === s.n, bins = same ? [...s.bins] : zeros(21); let cnt = same ? s.cnt : 0, sm = same ? s.sum : 0, sq = same ? s.sq : 0;
  for (let i = 0; i < 200; i++) { let t = 0; for (let j = 0; j < s.n; j++) t += R(1, 6); const a = t / s.n; bins[binOf(a)]++; cnt++; sm += a; sq += a * a; }
  return { bins, cnt, sum: sm, sq, nUsed: s.n };
};
const rollMore = k => s => {
  if (s.path.length >= 1000) return {};
  const path = [...s.path]; let sm = s.lsum;
  for (let i = 0; i < k && path.length < 1000; i++) { sm += R(1, 6); path.push(sm / (path.length + 1)); }
  return { path, lsum: sm };
};
const NC = ['n', 'dice in each average', 1, 30, 1], TAKE = ['take 200 averages', take];
const centralLimit = {
  id: 'central-limit', part: 8, title: 'Central Limit Theorem', mins: 10, level: 'Core', engine: CL,
  blurb: 'Average enough random numbers and a bell curve appears, even if each number alone is flat.',
  learn: ['One die is flat; an average of many dice is a bell', 'The spread of the average shrinks like 1 ÷ √n', 'The average settles on the expectation (law of large numbers)', 'Why batches of data give steadier training'],
  base: { mode: 'hist', n: 1, nUsed: 1, bins: zeros(21), cnt: 0, sum: 0, sq: 0, mark: false, band: false, st: 'basic', msg: '', path: [], lsum: 0 },
  fix: fixN,
  stats: clStats,
  steps: [
    { t: 'One die is flat', tag: 'IDEA', set: { n: 1, nUsed: 1, mark: false, st: 'basic', msg: 'Press "take 200 averages" below.' }, actions: [TAKE],
      body: `<p>Each press rolls one die 200 times. With one die, each "average" is the roll itself. The bars show how often each face came up.</p><p>The six bars are about equal. One die is flat: no face is favoured.</p>`,
      key: 'One fair die gives a flat distribution.', changed: ['Bars for the averages, from 1 to 6', 'Each bar is the share of averages that landed there'] },
    { t: 'Average of 10 dice', tag: 'PREDICT', set: { n: 10, nUsed: 10, st: 'basic', msg: 'Each average uses 10 dice. What shape do 4000 of them make?' },
      body: `<p>Now roll 10 dice and take their average. Do this 4000 times. Each average is a number from 1 to 6.</p><p>What shape do the 4000 averages make?</p>`,
      predict: { options: ['Still flat', 'A bell: the middle is the most common', 'Two humps, one at each end'], answer: 1, reveal: exactPatch(10, 4000),
        why: 'To average near 1, all 10 dice must come up low. That is very rare. Highs and lows usually cancel out, so averages near 3.5 are the most common. The result is a bell.' } },
    { t: 'The bell appears', tag: 'IDEA', set: { n: 5, nUsed: 5, mark: true, st: 'basic', msg: 'Press "take 200 averages" below.' }, controls: [NC], actions: [TAKE],
      body: `<p>Press the button a few times, then raise the slider. With more dice in each average, the bars form a smooth bell around 3.5.</p><p>This is the <b>Central Limit Theorem</b>: the average of many random numbers is close to a bell curve, whatever the numbers looked like alone.</p>`,
      key: 'Averages of many random numbers form a bell curve, even when each number alone is not bell-shaped.', changed: ['Dashed line at the expectation, 3.5'] },
    { t: 'Many dice, many averages', tag: 'TRY IT', set: { n: 10, nUsed: 10, mark: true, st: 'basic', msg: 'Set the slider, then press the button.' }, controls: [NC], actions: [TAKE],
      goal: s => s.n >= 20 && s.cnt >= 200, goalText: 'Set at least 20 dice in each average, then take at least 200 averages.', sol: exactPatch(25, 400),
      body: `<p>Changing the slider clears the bars, because the old averages used a different number of dice.</p>` },
    { t: 'How narrow does it get?', tag: 'PREDICT', set: { ...exactPatch(4, 4000), mark: true, st: 'spread' },
      body: `<p>These are 4000 averages of 4 dice. Their spread is about 0.85.</p><p>Now use 16 dice for each average: 4 times as many. How does the spread change?</p>`,
      predict: { options: ['It is half as wide', 'It is a quarter as wide', 'It stays the same'], answer: 0, reveal: exactPatch(16, 4000),
        why: 'The spread shrinks like 1 ÷ √n, not 1 ÷ n. Going from 4 dice to 16 multiplies n by 4, and √4 = 2, so the spread becomes half as wide: 0.85 becomes 0.43.' } },
    { t: 'Spread shrinks like 1 ÷ √n', tag: 'IDEA', set: { ...exactPatch(9, 4000), mark: true, band: true, st: 'spread' }, controls: [NC], actions: [TAKE],
      body: `<p>One die has a standard deviation of about 1.71. An average of n dice has a standard deviation of 1.71 ÷ √n.</p><p>For n = 4 that is 0.85. For n = 16 it is 0.43. For n = 100 it is 0.17. Each extra die helps less than the one before.</p><p>The green bracket is 3.5 ± that spread.</p>`,
      key: 'Spread of an average = (spread of one) ÷ √n.', changed: ['Green bracket: 3.5 ± 1.71 ÷ √n'] },
    { t: 'Narrower than 0.5', tag: 'TRY IT', set: { ...exactPatch(4, 4000), mark: true, band: true, st: 'spread' }, controls: [NC], actions: [TAKE],
      goal: s => SD1 / Math.sqrt(s.n) < .5, goalText: 'Use the slider to make 1.71 ÷ √n smaller than 0.5.', sol: { n: 16 },
      body: `<p>Read the last number at the top. You need enough dice in each average.</p>` },
    { t: 'The average settles', tag: 'IDEA', set: { mode: 'lln', path: [], lsum: 0 },
      actions: [['roll 10 times', rollMore(10)], ['roll 100 times', rollMore(100)]],
      body: `<p>Roll one die again and again. The blue line is the average of all rolls so far. At first it swings wide. Then it settles on the expectation, 3.5. This is the <b>law of large numbers</b>. After 1000 rolls it is usually within about 0.1 of 3.5.</p><p>In training, a batch of examples gives an average loss. A bigger batch gives an average closer to the true expectation, with error shrinking like 1 ÷ √n. This is why bigger batches give steadier steps, with less gain for each extra example.</p>`,
      key: 'The average of many trials settles on the expectation.', changed: ['A line chart of the running average'] },
    { t: 'Check yourself', tag: 'CHECK', set: { ...exactPatch(10, 4000), mark: true, st: 'spread' },
      body: `<p>Three fresh questions. Two right and the lesson is done.</p>`,
      quiz: () => {
        const sd = [6, 12, 18, 30][R(0, 3)], n = [4, 9, 16, 36][R(0, 3)], k = R(2, 5), a = R(1, 5), d = R(1, 4);
        return [{ q: `One measurement has standard deviation ${sd}. The average of ${n} measurements has standard deviation`, a: r2(sd / Math.sqrt(n)) },
          { q: `You want the spread of an average to be ${k} times smaller. You need how many times as many measurements?`, a: k * k },
          { q: `A spinner lands on ${a}, ${a + d} or ${a + 2 * d} with equal chance. The average of 1000 spins is close to`, a: a + d }];
      } },
  ],
};

export default [chance, conditional, bayes, randomVariables, expectation, variance, normalCurve, centralLimit];
