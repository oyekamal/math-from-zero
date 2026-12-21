// Gate: node check.mjs [file-letter]. Fails on any broken lesson. No browser needed.
import { engines } from './engines.js';
import { parts } from './lessons.js';
const only = process.argv[2];
const files = only ? [only] : ['core', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const ids = new Map(parts.flatMap(p => p[2].map(([id]) => [id, p[0]])));
let bad = 0, n = 0; const err = (...m) => { bad++; console.log('FAIL', ...m); };
for (const f of files) {
  const ls = (await import(`./lessons/${f}.js`)).default;
  for (const L of ls) {
    n++; const at = k => `${f}.js ${L.id} step ${k + 1}`;
    if (!ids.has(L.id)) err(L.id, 'id not in parts'); else if (ids.get(L.id) !== L.part) err(L.id, 'wrong part number');
    for (const k of ['title', 'mins', 'level', 'blurb', 'learn', 'base', 'stats', 'steps']) if (L[k] == null) err(L.id, 'missing', k);
    const eng = typeof L.engine === 'string' ? engines[L.engine] : L.engine;
    if (!eng?.render || !eng.vb) { err(L.id, 'bad engine'); continue; }
    if (L.steps.length < 6 || L.steps.length > 12) err(L.id, 'needs 6-12 steps, has', L.steps.length);
    const tags = L.steps.map(s => s.tag);
    for (const t of ['IDEA', 'TRY IT', 'PREDICT']) if (!tags.includes(t)) err(L.id, 'no step tagged', t);
    if (tags.at(-1) !== 'CHECK' || !L.steps.at(-1).quiz) err(L.id, 'last step must be CHECK with quiz');
    L.steps.forEach((st, k) => {
      try {
        if (!st.t || !st.body) err(at(k), 'missing t/body');
        if (st.t.length > 34) err(at(k), 'title over 34 chars');
        const mk = extra => { const s = { ...L.base, ...st.set, ...extra }; L.fix?.(s); return s; };
        const draw = s => { const o = eng.render(s) + JSON.stringify(L.stats(s)); if (/NaN|undefined|Infinity|\[object/.test(o)) err(at(k), 'render/stats contains NaN/undefined'); };
        draw(mk());
        if (st.goal) {
          if (st.tag !== 'TRY IT' || !st.goalText || !st.sol) err(at(k), 'goal needs tag TRY IT, goalText and sol');
          if (st.goal(mk())) err(at(k), 'goal already met at start');
          if (st.sol && !st.goal(mk(st.sol))) err(at(k), 'sol does not meet goal'); else if (st.sol) draw(mk(st.sol));
        }
        if (st.predict) {
          const p = st.predict;
          if (p.options?.length !== 3 || !(p.answer >= 0 && p.answer < 3) || !p.why || !p.reveal) err(at(k), 'predict needs 3 options, answer, reveal, why');
          else draw(mk(p.reveal));
        }
        for (const [key, , lo, hi] of st.controls || []) { if (mk()[key] == null) err(at(k), 'control key not in state:', key); draw(mk({ [key]: lo })); draw(mk({ [key]: hi })); }
        for (const [, fn] of st.actions || []) { let s = mk(); for (let r = 0; r < 30; r++) { Object.assign(s, fn(s)); L.fix?.(s); } draw(s); }
        for (const h of (mk().handles || [])) if (mk()[h.id + 'x'] == null) err(at(k), 'handle has no start position:', h.id);
        if (st.quiz) for (let r = 0; r < 40; r++) {
          const q = st.quiz();
          if (q.length !== 3) err(at(k), 'quiz needs 3 questions');
          for (const x of q) if (!x.q || !Number.isFinite(x.a) || /NaN|undefined/.test(x.q)) { err(at(k), 'bad quiz item', x.q, x.a); r = 99; break; }
        }
      } catch (e) { err(at(k), 'threw:', e.message); }
    });
  }
}
console.log(bad ? `${bad} failures` : `OK: ${n} lessons pass`);
process.exit(bad ? 1 : 0);
