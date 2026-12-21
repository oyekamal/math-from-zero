import { engines } from './engines.js';
import { lessons, parts } from './lessons.js';

const $ = s => document.querySelector(s);
const store = JSON.parse(localStorage.getItem('mfz1') || '{"done":{}}');
const save = () => localStorage.setItem('mfz1', JSON.stringify(store));
const byId = id => lessons.find(l => l.id === id);
const COLORS = ['#f3c88d', '#b9dba0', '#cfc0ee', '#f2aaa2', '#a9c6ee', '#b9dba0', '#a9c6ee', '#cfc0ee', '#f3c88d', '#f2aaa2', '#b9dba0', '#a9c6ee', '#cfc0ee'];

let L, i, state, ui, drag = null;
const step = () => L.steps[i];
const eng = () => typeof L.engine === 'string' ? engines[L.engine] : L.engine;
const canNext = () => {
  const s = step();
  return (!s.goal || ui.met || ui.skip) && (!s.predict || ui.picked != null) && (!s.quiz || ui.checked);
};

function route() {
  const [, id, n] = location.hash.split('/');
  L = byId(id) || lessons[0];
  i = Math.min(L.steps.length - 1, Math.max(0, (+n || 1) - 1));
  state = { ...L.base, ...step().set };
  L.fix?.(state);
  ui = { picked: null, met: false, skip: false, checked: false, quiz: step().quiz ? step().quiz() : null, answers: [] };
  document.body.classList.remove('menu');
  drawSide(); drawHead(); drawControls(); drawStage(); drawPanel();
  const sc = $('#scroll'); sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2;
  document.title = `${L.title} · Math From Zero`;
}
const go = n => { location.hash = `#/${L.id}/${n + 1}`; };

function setState(patch) {
  if (!patch) return;
  Object.assign(state, patch);
  L.fix?.(state);
  drawStage();
  for (const inp of document.querySelectorAll('#controls input')) if (document.activeElement !== inp && state[inp.dataset.k] != null) { inp.value = state[inp.dataset.k]; inp.nextElementSibling.textContent = state[inp.dataset.k]; }
  if (step().goal && !ui.met && step().goal(state)) { ui.met = true; drawPanel(); }
}

/* ---------- sidebar ---------- */
function drawSide() {
  const done = lessons.filter(l => store.done[l.id]).length;
  $('#side').innerHTML = `<div class="side-h"><b>Course</b><span>${lessons.length} of ${parts.reduce((n, p) => n + p[2].length, 0)} lessons live</span></div>` +
    parts.map(([num, name, items]) => {
      const live = items.map(x => x[0]).filter(byId);
      return `<details ${num === L.part ? 'open' : ''}><summary><i class="dot" style="background:${COLORS[num - 1]}"></i>
        <span>${String(num).padStart(2, '0')}. ${name}</span><em>${live.filter(x => store.done[x]).length}/${items.length}</em></summary><ul>` +
        items.map(([x, t]) => byId(x)
          ? `<li><a href="#/${x}/1" class="${x === L.id ? 'on' : ''}">${store.done[x] ? '✓ ' : ''}${byId(x).title}</a></li>`
          : `<li class="soon">${t}<small>soon</small></li>`).join('') + '</ul></details>';
    }).join('') + `<div class="prog"><b>PROGRESS</b><span>${done} / ${lessons.length}</span></div>`;
}

/* ---------- lesson header + timeline ---------- */
function drawHead() {
  const part = parts.find(p => p[0] === L.part);
  $('#crumb').textContent = `${String(part[0]).padStart(2, '0')}. ${part[1]}  /  ${L.title}`;
  $('#title').textContent = L.title;
  $('#blurb').textContent = L.blurb;
  $('#chips').innerHTML = `<span class="chip o">${L.mins} min</span><span class="chip g">${L.level}</span><span class="chip p">${L.steps.length} steps</span>`;
  $('#tl-count').textContent = `Step ${i + 1} of ${L.steps.length}`;
  $('#tl').innerHTML = L.steps.map((s, k) =>
    `<a href="#/${L.id}/${k + 1}" class="${k < i ? 'past' : k === i ? 'now' : ''}" aria-label="Step ${k + 1}: ${s.t}"><b>${k + 1}</b><span>${s.t}</span></a>`).join('');
  $('#learn').innerHTML = L.learn.map(x => `<li class="${store.done[L.id] ? 'ok' : ''}">${x}</li>`).join('');
}

/* ---------- stage ---------- */
function drawStage() {
  const svg = $('#svg');
  svg.setAttribute('viewBox', eng().vb);
  const focused = document.activeElement?.dataset?.drag;
  svg.innerHTML = eng().render(state);
  if (focused) svg.querySelector(`[data-drag="${focused}"]`)?.focus();
  $('#stats').innerHTML = L.stats(state).map(([l, v]) => `<div class="stat"><small>${l}</small><b>${v}</b></div>`).join('');
}
function drawControls() {
  $('#controls').innerHTML = (step().controls || []).map(([k, label, min, max, st]) =>
    `<label>${label} <input type="range" data-k="${k}" min="${min}" max="${max}" step="${st || 1}" value="${state[k]}"><output>${state[k]}</output></label>`).join('')
    + (step().actions || []).map(([label], k) => `<button class="btn" data-act="${k}">${label}</button>`).join('');
}
$('#controls').addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (b) setState(step().actions[+b.dataset.act][1](state));
});
$('#controls').addEventListener('input', e => {
  e.target.nextElementSibling.textContent = e.target.value;
  setState({ [e.target.dataset.k]: +e.target.value });
});
const svg = $('#svg');
svg.addEventListener('pointerdown', e => {
  const g = e.target.closest('[data-drag]');
  if (!g) return;
  drag = g.dataset.drag; svg.setPointerCapture(e.pointerId); g.focus(); e.preventDefault();
});
svg.addEventListener('pointermove', e => {
  if (!drag) return;
  const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  setState(eng().drag(drag, pt, state));
});
const endDrag = () => { drag = null; };
svg.addEventListener('pointerup', endDrag);
svg.addEventListener('pointercancel', endDrag);
svg.addEventListener('keydown', e => {
  const g = e.target.closest('[data-drag]');
  const patch = g && eng().key?.(g.dataset.drag, e.key, state);
  if (patch) { e.preventDefault(); e.stopPropagation(); setState(patch); }
});

/* ---------- step panel ---------- */
function drawPanel() {
  const s = step(), last = i === L.steps.length - 1;
  let h = `<div class="p-top"><small>STEP ${i + 1} / ${L.steps.length}</small><span class="tag t-${s.tag[0]}">${s.tag}</span></div><h2>${s.t}</h2>${s.body}`;
  if (s.predict) {
    const p = s.predict;
    h += `<div class="opts">${p.options.map((o, k) => `<button data-pick="${k}" ${ui.picked != null ? 'disabled' : ''}
      class="${ui.picked == null ? '' : k === p.answer ? 'right' : k === ui.picked ? 'wrong' : ''}">${o}</button>`).join('')}</div>`;
    if (ui.picked != null) h += `<div class="why"><b>${ui.picked === p.answer ? 'Yes.' : 'Not quite.'}</b> ${p.why}</div>`;
  }
  if (s.goal) h += `<div class="goal ${ui.met ? 'met' : ''}"><b>${ui.met ? '✓ Done' : 'YOUR TURN'}</b>${s.goalText}</div>`;
  if (s.quiz) {
    h += `<form id="quiz">${ui.quiz.map((q, k) => {
      const a = ui.answers[k], ok = ui.checked && Math.abs(a - q.a) < 0.011;
      return `<label class="${ui.checked ? (ok ? 'right' : 'wrong') : ''}"><span>${q.q}</span>
        <input inputmode="decimal" name="q${k}" autocomplete="off" value="${ui.checked && !isNaN(a) ? a : ''}" ${ui.checked ? 'disabled' : ''} aria-label="answer ${k + 1}">
        ${ui.checked ? `<em>${ok ? '✓' : '✗ answer: ' + (+q.a.toFixed(2))}</em>` : ''}</label>`;
    }).join('')}
      ${ui.checked ? `<div class="why"><b>${ui.score} of 3.</b> ${ui.score >= 2 ? 'Lesson done.' : 'Go back over the steps, then try a new set.'}</div><button type="button" id="again" class="btn">New questions</button>`
        : '<button class="btn">Check answers</button>'}</form>`;
  }
  if (s.key) h += `<div class="key"><small>KEY IDEA</small>${s.key}</div>`;
  if (s.changed) h += `<small class="ch-h">WHAT CHANGED</small><ul class="ch">${s.changed.map(c => `<li>${c}</li>`).join('')}</ul>`;
  $('#panel').innerHTML = h;
  const nextL = lessons[lessons.indexOf(L) + 1];
  $('#nav').innerHTML = `<button class="btn" id="back" ${i ? '' : 'disabled'}>← Back</button>
    <button class="btn go" id="next" ${canNext() && (!last || nextL) ? '' : 'disabled'}>${last ? (nextL ? `Next lesson: ${nextL.title}` : 'More lessons soon') : `Next: ${L.steps[i + 1].t}`} →</button>
    ${s.goal && !ui.met && !ui.skip ? '<button class="skip" id="skip">skip this one</button>' : ''}`;
}
$('#panel').addEventListener('click', e => {
  const b = e.target.closest('[data-pick]');
  if (b) { ui.picked = +b.dataset.pick; setState(step().predict.reveal); drawPanel(); }
  if (e.target.id === 'again') { ui.quiz = step().quiz(); ui.checked = false; ui.answers = []; drawPanel(); }
});
$('#panel').addEventListener('submit', e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  ui.answers = ui.quiz.map((_, k) => parseFloat(String(fd.get('q' + k)).replace('−', '-').replace(',', '.')));
  ui.score = ui.quiz.filter((q, k) => Math.abs(ui.answers[k] - q.a) < 0.011).length;
  ui.checked = true;
  if (ui.score >= 2) { store.done[L.id] = true; save(); drawSide(); drawHead(); }
  drawPanel();
});
$('#nav').addEventListener('click', e => {
  const last = i === L.steps.length - 1;
  if (e.target.id === 'back') go(i - 1);
  if (e.target.id === 'skip') { ui.skip = true; drawPanel(); }
  if (e.target.id === 'next') last ? (location.hash = `#/${lessons[lessons.indexOf(L) + 1].id}/1`) : go(i + 1);
});
document.addEventListener('keydown', e => {
  if (e.target.closest('input, [data-drag]')) return;
  if (e.key === 'ArrowRight' && canNext() && i < L.steps.length - 1) go(i + 1);
  if (e.key === 'ArrowLeft' && i) go(i - 1);
});
$('#menu').addEventListener('click', () => document.body.classList.toggle('menu'));
addEventListener('hashchange', route);
route();
