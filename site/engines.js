// The three drawing engines. Each one: render(state) -> SVG string,
// drag(id, point, state) -> state patch, key(id, key, state) -> state patch.
// Handles carry data-drag="<id>"; app.js owns the pointer and keyboard events.

export const fmt = n => {
  const r = Math.round(n * 100) / 100;
  return (r < 0 ? '−' : '') + Math.abs(r);
};
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const INK = '#1d1b18', GREEN = '#7dbb5c', ORANGE = '#e8a64f', BLUE = '#6f9fe0', PURPLE = '#a58be0', MUT = '#6f675c';

export const handle = (id, x, y, fill, label, now) =>
  `<g data-drag="${id}" tabindex="0" role="slider" aria-label="${label}" aria-valuetext="${now}">
     <circle cx="${x}" cy="${y}" r="26" fill="transparent"/>
     <circle class="knob" cx="${x}" cy="${y}" r="12" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>
   </g>`;

export const arrowDefs = cols => `<defs>${cols.map(([id, c]) =>
  `<marker id="ah-${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('')}</defs>`;

/* ---------- number line ---------- */
export const numberLine = {
  vb: '0 0 800 380',
  render(s) {
    const { min, max } = s, X = v => 60 + (v - min) / (max - min) * 680, Y = 210;
    const step = s.tick || 1, n = Math.round((max - min) / step);
    let o = arrowDefs([['ink', INK], ['g', GREEN], ['o', ORANGE]]);
    o += `<line x1="36" y1="${Y}" x2="764" y2="${Y}" stroke="${INK}" stroke-width="2.5" marker-start="url(#ah-ink)" marker-end="url(#ah-ink)"/>`;
    for (let k = 0; k <= n; k++) {
      const v = +(min + k * step).toFixed(6), major = Number.isInteger(v), zero = v === 0;
      o += `<line x1="${X(v)}" y1="${Y - (major ? 11 : 6)}" x2="${X(v)}" y2="${Y + (major ? 11 : 6)}" stroke="${INK}" stroke-width="${zero ? 3 : 1.5}"/>`;
      if (major || n <= 12) o += `<text x="${X(v)}" y="${Y + 34}" class="tick${zero ? ' zero' : ''}">${fmt(v)}</text>`;
    }
    for (const sp of s.spans || []) {
      const a = X(sp.from), b = X(sp.to);
      o += `<path d="M${a} ${Y + 52}v10H${b}v-10" fill="none" stroke="${MUT}" stroke-width="1.5"/>
            <text x="${(a + b) / 2}" y="${Y + 84}" class="lbl">${sp.label}</text>`;
    }
    for (const h of s.hops || []) {
      const dir = Math.sign(h.to - h.from), col = dir > 0 ? GREEN : ORANGE, m = dir > 0 ? 'g' : 'o';
      const arc = (a, b, ht) => `<path d="M${X(a)} ${Y - 16}Q${(X(a) + X(b)) / 2} ${Y - 16 - ht} ${X(b)} ${Y - 16}" fill="none" stroke="${col}" stroke-width="3" marker-end="url(#ah-${m})"/>`;
      if (h.units) for (let v = h.from; v !== h.to; v += dir) o += arc(v, v + dir, 44);
      else o += arc(h.from, h.to, 90);
      o += `<text x="${(X(h.from) + X(h.to)) / 2}" y="${Y - (h.units ? 52 : 72)}" class="lbl big" fill="${col}">${dir > 0 ? '+' : '−'} ${fmt(Math.abs(h.to - h.from))}</text>`;
    }
    for (const mk of s.marks || [])
      o += `<circle cx="${X(mk.x)}" cy="${Y}" r="6" fill="${INK}"/><text x="${X(mk.x)}" y="${Y - 20}" class="lbl">${mk.label}</text>`;
    const pt = (id, col) => {
      if (s[id] == null) return '';
      const x = X(s[id]);
      return `<rect x="${x - 30}" y="${Y + 100}" width="60" height="32" rx="8" fill="${col}" stroke="${INK}" stroke-width="2"/>
              <text x="${x}" y="${Y + 122}" class="val">${fmt(s[id])}</text>
              <line x1="${x}" y1="${Y + 14}" x2="${x}" y2="${Y + 100}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 4"/>`
        + handle(id, x, Y, col, 'point on the number line', fmt(s[id]));
    };
    return o + pt('q', '#f3c88d') + pt('p', '#b9dba0');
  },
  drag(id, pt, s) {
    const snap = s.snap || 1, v = s.min + (pt.x - 60) / 680 * (s.max - s.min);
    return { [id]: +clamp(Math.round(v / snap) * snap, s.min, s.max).toFixed(6) };
  },
  key(id, key, s) {
    const snap = s.snap || 1, d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[key];
    return d ? { [id]: +clamp(s[id] + d * snap, s.min, s.max).toFixed(6) } : null;
  },
};

/* ---------- fraction bars ---------- */
export const fractionBar = {
  vb: '0 0 800 380',
  render(s) {
    const X0 = 80, W = 640, locked = s.lock || [];
    const bar = (nk, dk, y, fill, knob) => {
      const n = s[nk], d = s[dk];
      if (!d) return '';
      let o = '';
      for (let k = 0; k < d; k++)
        o += `<rect x="${X0 + k * W / d}" y="${y}" width="${W / d}" height="64" fill="${k < n ? fill : '#fbf6ee'}" stroke="${INK}" stroke-width="2"/>`;
      o += `<text x="${X0 - 14}" y="${y + 28}" class="frac" text-anchor="end">${n}</text>
            <line x1="${X0 - 40}" y1="${y + 34}" x2="${X0 - 12}" y2="${y + 34}" stroke="${INK}" stroke-width="2"/>
            <text x="${X0 - 14}" y="${y + 56}" class="frac" text-anchor="end">${d}</text>`;
      if (!locked.includes(nk)) o += handle(nk, X0 + n * W / d, y + 64, knob, 'how many pieces are taken', `${n} of ${d}`);
      return o;
    };
    let o = bar('n', 'd', 50, '#b9dba0', '#7dbb5c') + bar('n2', 'd2', 150, '#cfc0ee', '#a58be0');
    if (s.line) {
      const Y = 310;
      o += `<line x1="${X0}" y1="${Y}" x2="${X0 + W}" y2="${Y}" stroke="${INK}" stroke-width="2.5"/>`;
      for (let k = 0; k <= s.d; k++) {
        const x = X0 + k * W / s.d, end = k === 0 || k === s.d;
        o += `<line x1="${x}" y1="${Y - (end ? 11 : 6)}" x2="${x}" y2="${Y + (end ? 11 : 6)}" stroke="${INK}" stroke-width="${end ? 2.5 : 1.5}"/>
              <text x="${x}" y="${Y + 32}" class="tick">${end ? k / s.d : (s.d <= 10 ? `${k}/${s.d}` : '')}</text>`;
      }
      const dot = (n, d, col, y) => d ? `<line x1="${X0 + n * W / d}" y1="${y}" x2="${X0 + n * W / d}" y2="${Y}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 4"/>
        <circle cx="${X0 + n * W / d}" cy="${Y}" r="8" fill="${col}" stroke="${INK}" stroke-width="2"/>` : '';
      o += dot(s.n, s.d, GREEN, 114) + dot(s.n2, s.d2, PURPLE, 214);
    }
    return o;
  },
  drag(id, pt, s) {
    const d = id === 'n' ? s.d : s.d2;
    return { [id]: clamp(Math.round((pt.x - 80) / 640 * d), 0, d) };
  },
  key(id, key, s) {
    const d = id === 'n' ? s.d : s.d2, k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[key];
    return k ? { [id]: clamp(s[id] + k, 0, d) } : null;
  },
};

/* ---------- grid moved by a matrix: i-hat = (a, c), j-hat = (b, d) ---------- */
const OX = 400, OY = 250, U = 56;
export const gridMap = {
  vb: '0 0 800 460',
  render(s) {
    const T = (x, y) => [OX + (s.a * x + s.b * y) * U, OY - (s.c * x + s.d * y) * U];
    const P = pts => pts.map(p => T(...p).map(v => v.toFixed(1)).join(',')).join(' ');
    let o = arrowDefs([['g', '#4c8a3a'], ['o', '#c77f1c']]);
    for (let k = -8; k <= 8; k++)
      o += `<line x1="${OX + k * U}" y1="0" x2="${OX + k * U}" y2="460" class="g0"/><line x1="0" y1="${OY + k * U}" x2="800" y2="${OY + k * U}" class="g0"/>`;
    for (let k = -9; k <= 9; k++) {
      const [x1, y1] = T(k, -9), [x2, y2] = T(k, 9), [x3, y3] = T(-9, k), [x4, y4] = T(9, k);
      o += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="g1${k ? '' : ' ax'}"/><line x1="${x3}" y1="${y3}" x2="${x4}" y2="${y4}" class="g1${k ? '' : ' ax'}"/>`;
    }
    if (s.area) o += `<polygon points="${P([[0, 0], [1, 0], [1, 1], [0, 1]])}" fill="#f6e2a0" fill-opacity=".85" stroke="${INK}" stroke-width="1.5"/>`;
    if (s.shape) {
      const house = [[0, 0], [2, 0], [2, 1.5], [1, 2.5], [0, 1.5]];
      o += `<polygon points="${house.map(([x, y]) => `${OX + x * U},${OY - y * U}`).join(' ')}" fill="none" stroke="${MUT}" stroke-width="1.5" stroke-dasharray="5 5"/>
            <polygon points="${P(house)}" fill="#cfc0ee" fill-opacity=".75" stroke="${INK}" stroke-width="2"/>
            <polygon points="${P([[.75, 0], [1.25, 0], [1.25, .8], [.75, .8]])}" fill="#f9f3ea" stroke="${INK}" stroke-width="1.5"/>`;
    }
    if (s.pt) {
      const [x, y] = s.pt, [mx, my] = T(x, 0), [px, py] = T(x, y);
      o += `<path d="M${OX} ${OY}L${mx} ${my}" stroke="#4c8a3a" stroke-width="3" stroke-dasharray="7 5" fill="none"/>
            <path d="M${mx} ${my}L${px} ${py}" stroke="#c77f1c" stroke-width="3" stroke-dasharray="7 5" fill="none"/>
            <circle cx="${px}" cy="${py}" r="8" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>
            <text x="${px + 14}" y="${py - 12}" class="lbl" text-anchor="start">${x} green + ${y} orange</text>`;
    }
    const [ix, iy] = T(1, 0), [jx, jy] = T(0, 1);
    o += `<line x1="${OX}" y1="${OY}" x2="${ix}" y2="${iy}" stroke="#4c8a3a" stroke-width="5" marker-end="url(#ah-g)"/>
          <line x1="${OX}" y1="${OY}" x2="${jx}" y2="${jy}" stroke="#c77f1c" stroke-width="5" marker-end="url(#ah-o)"/>
          <circle cx="${OX}" cy="${OY}" r="5" fill="${INK}"/>`;
    const lock = s.lock || [];
    if (!lock.includes('i')) o += handle('i', ix, iy, '#b9dba0', 'tip of the green arrow', `${fmt(s.a)}, ${fmt(s.c)}`);
    if (!lock.includes('j')) o += handle('j', jx, jy, '#f3c88d', 'tip of the orange arrow', `${fmt(s.b)}, ${fmt(s.d)}`);
    return o;
  },
  drag(id, pt) {
    const x = clamp(Math.round((pt.x - OX) / U * 4) / 4, -4, 4), y = clamp(Math.round(-(pt.y - OY) / U * 4) / 4, -3, 3);
    return id === 'i' ? { a: x, c: y } : { b: x, d: y };
  },
  key(id, key, s) {
    const m = { ArrowRight: [.25, 0], ArrowLeft: [-.25, 0], ArrowUp: [0, .25], ArrowDown: [0, -.25] }[key];
    if (!m) return null;
    const [kx, ky] = id === 'i' ? ['a', 'c'] : ['b', 'd'];
    return { [kx]: clamp(s[kx] + m[0], -4, 4), [ky]: clamp(s[ky] + m[1], -3, 3) };
  },
};


/* ---------- plot: curves, vectors, areas on x-y axes ----------
   state: x:[min,max], y:[min,max] (or square:true for equal scale), snap,
   handles:[{id,c,on?,ax?,snap?,label?}]  position = s[id+'x'], s[id+'y'] (y = on(x,s) if `on` given)
   draw: s => ({ fills:[{f,from,to,c}], curves:[{f|p,t,c,dash,w}], polys:[[pts,c]],
                 segs:[[x1,y1,x2,y2,c,{dash,arrow,w}]], dots:[[x,y,c,label]], texts:[[x,y,str,c]] }) */
export const C = { g: '#4c8a3a', o: '#c77f1c', b: '#3f78cf', p: '#7a5cc9', r: '#c8483b', ink: INK, mut: MUT, y: '#d9b21f' };
const FILL = { g: '#b9dba0', o: '#f3c88d', b: '#a9c6ee', p: '#cfc0ee', r: '#f2aaa2', y: '#f6e2a0', ink: '#fbf6ee', mut: '#e3d5bf' };
const PX = 60, PY = 20, PW = 700, PH = 380;
const yr = s => { if (!s.square) return s.y; const h = (s.x[1] - s.x[0]) * PH / PW / 2, c = s.yc || 0; return [c - h, c + h]; };
const niceStep = span => { const raw = span / 10, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p; return (m > 5 ? 10 : m > 2 ? 5 : m > 1 ? 2 : 1) * p; };
export const plot = {
  vb: '0 0 800 440',
  render(s) {
    const [x0, x1] = s.x, [y0, y1] = yr(s);
    const X = v => PX + (v - x0) / (x1 - x0) * PW, Y = v => PY + PH - (v - y0) / (y1 - y0) * PH;
    const d = s.draw ? s.draw(s) : {};
    let o = arrowDefs(Object.entries(C)) + `<clipPath id="pc"><rect x="${PX}" y="${PY}" width="${PW}" height="${PH}"/></clipPath>
      <rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" fill="#fbf6ee" stroke="#dccfbc" stroke-width="1.5"/>`;
    const sx = niceStep(x1 - x0), sy = niceStep(y1 - y0);
    for (let v = Math.ceil(x0 / sx - 1e-9) * sx; v <= x1 + 1e-9; v += sx)
      o += `<line x1="${X(v)}" y1="${PY}" x2="${X(v)}" y2="${PY + PH}" class="g0"/><text x="${X(v)}" y="${PY + PH + 22}" class="tick sm">${fmt(v)}</text>`;
    for (let v = Math.ceil(y0 / sy - 1e-9) * sy; v <= y1 + 1e-9; v += sy)
      o += `<line x1="${PX}" y1="${Y(v)}" x2="${PX + PW}" y2="${Y(v)}" class="g0"/><text x="${PX - 10}" y="${Y(v) + 5}" class="tick sm" style="text-anchor:end">${fmt(v)}</text>`;
    o += '<g clip-path="url(#pc)">';
    if (y0 <= 0 && y1 >= 0) o += `<line x1="${PX}" y1="${Y(0)}" x2="${PX + PW}" y2="${Y(0)}" stroke="${INK}" stroke-width="2"/>`;
    if (x0 <= 0 && x1 >= 0) o += `<line x1="${X(0)}" y1="${PY}" x2="${X(0)}" y2="${PY + PH}" stroke="${INK}" stroke-width="2"/>`;
    const ok = v => Number.isFinite(v) && Math.abs(v) < 1e6;
    for (const f of d.fills || []) {
      let p = `M${X(f.from)} ${Y(0)}`;
      for (let k = 0; k <= 120; k++) { const x = f.from + (f.to - f.from) * k / 120, y = f.f(x, s); if (ok(y)) p += `L${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; }
      o += `<path d="${p}L${X(f.to)} ${Y(0)}Z" fill="${FILL[f.c || 'y']}" fill-opacity=".8"/>`;
    }
    for (const [pts, c] of d.polys || [])
      o += `<polygon points="${pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ')}" fill="${FILL[c || 'p']}" fill-opacity=".7" stroke="${INK}" stroke-width="1.5"/>`;
    for (const cv of d.curves || []) {
      let p = '', pen = false; const [t0, t1] = cv.t || [x0, x1];
      for (let k = 0; k <= 240; k++) {
        const t = t0 + (t1 - t0) * k / 240, [x, y] = cv.p ? cv.p(t, s) : [t, cv.f(t, s)];
        if (ok(x) && ok(y) && Y(y) > -2000 && Y(y) < 2500) { p += `${pen ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; pen = true; } else pen = false;
      }
      o += `<path d="${p}" fill="none" stroke="${C[cv.c || 'b']}" stroke-width="${cv.w || 3}" ${cv.dash ? 'stroke-dasharray="7 6"' : ''} stroke-linejoin="round"/>`;
    }
    for (const [a, b, c2, d2, c, opt = {}] of d.segs || [])
      o += `<line x1="${X(a)}" y1="${Y(b)}" x2="${X(c2)}" y2="${Y(d2)}" stroke="${C[c || 'ink']}" stroke-width="${opt.w || (opt.arrow ? 4 : 2)}" ${opt.dash ? 'stroke-dasharray="5 5"' : ''} ${opt.arrow ? `marker-end="url(#ah-${c || 'ink'})"` : ''}/>`;
    o += '</g>';
    for (const [x, y, c, label] of d.dots || [])
      o += `<circle cx="${X(x)}" cy="${Y(y)}" r="6" fill="${C[c || 'ink']}" stroke="${INK}" stroke-width="1.5"/>` + (label ? `<text x="${X(x)}" y="${Y(y) - 13}" class="lbl">${label}</text>` : '');
    for (const [x, y, str, c] of d.texts || []) o += `<text x="${X(x)}" y="${Y(y)}" class="lbl" fill="${C[c || 'ink']}">${str}</text>`;
    for (const h of s.handles || []) {
      const x = s[h.id + 'x'], y = h.on ? h.on(x, s) : s[h.id + 'y'];
      if (!ok(y)) continue;
      o += (h.label ? `<text x="${X(x)}" y="${Y(y) - 20}" class="lbl">${typeof h.label === 'function' ? h.label(s) : h.label}</text>` : '')
        + handle(h.id, X(x), Y(y), FILL[h.c || 'g'], h.name || 'draggable point', `${fmt(x)}, ${fmt(y)}`);
    }
    return o;
  },
  _move(id, s, x, y) {
    const h = (s.handles || []).find(h => h.id === id); if (!h) return null;
    const sn = h.snap ?? s.snap ?? .25, [y0, y1] = yr(s), ax = h.on ? 'x' : (h.ax || 'xy'), r = v => +(Math.round(v / sn) * sn).toFixed(6), p = {};
    if (ax.includes('x')) p[id + 'x'] = clamp(r(x), s.x[0], s.x[1]);
    if (ax.includes('y')) p[id + 'y'] = clamp(r(y), y0, y1);
    return p;
  },
  drag(id, pt, s) {
    const [y0, y1] = yr(s);
    return this._move(id, s, s.x[0] + (pt.x - PX) / PW * (s.x[1] - s.x[0]), y0 + (PY + PH - pt.y) / PH * (y1 - y0));
  },
  key(id, key, s) {
    const h = (s.handles || []).find(h => h.id === id), m = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[key];
    if (!h || !m) return null;
    const sn = h.snap ?? s.snap ?? .25, x = s[id + 'x'], y = h.on ? 0 : s[id + 'y'];
    return this._move(id, s, x + (h.on ? (m[0] || m[1]) : m[0]) * sn, y + m[1] * sn);
  },
};

/* ---------- bars: draggable bar chart ----------
   state: vals:[..], labels:[..], max, snap, lock:true?, vals2:[..] (outlined comparison bars), cols:['g','o',..] */
export const bars = {
  vb: '0 0 800 400',
  render(s) {
    const n = s.vals.length, max = s.max || 1, W = 680 / n, bw = Math.min(90, W * .62), Y0 = 330, H = 270;
    const hy = v => Y0 - clamp(v / max, 0, 1) * H;
    let o = `<line x1="50" y1="${Y0}" x2="750" y2="${Y0}" stroke="${INK}" stroke-width="2.5"/>`;
    for (let k = 0; k <= 4; k++) o += `<line x1="50" y1="${Y0 - H * k / 4}" x2="750" y2="${Y0 - H * k / 4}" class="g0"/><text x="42" y="${Y0 - H * k / 4 + 5}" class="tick sm" style="text-anchor:end">${fmt(max * k / 4)}</text>`;
    s.vals.forEach((v, k) => {
      const cx = 60 + W * (k + .5), c = (s.cols || [])[k] || 'g';
      o += `<rect x="${cx - bw / 2}" y="${hy(v)}" width="${bw}" height="${Y0 - hy(v)}" fill="${FILL[c]}" stroke="${INK}" stroke-width="2"/>`;
      if (s.vals2) o += `<rect x="${cx - bw / 2 - 6}" y="${hy(s.vals2[k])}" width="${bw + 12}" height="${Y0 - hy(s.vals2[k])}" fill="none" stroke="${C.p}" stroke-width="3" stroke-dasharray="6 5"/>`;
      o += `<text x="${cx}" y="${hy(v) - (s.lock ? 10 : 22)}" class="lbl">${fmt(v)}</text><text x="${cx}" y="${Y0 + 26}" class="tick">${(s.labels || [])[k] ?? k + 1}</text>`;
      if (!s.lock) o += handle('b' + k, cx, hy(v), FILL[c], `bar ${(s.labels || [])[k] ?? k + 1}`, fmt(v));
    });
    return o;
  },
  _set(id, s, v) { const sn = s.snap || .05, vals = [...s.vals]; vals[+id.slice(1)] = +clamp(Math.round(v / sn) * sn, 0, s.max || 1).toFixed(6); return { vals }; },
  drag(id, pt, s) { return this._set(id, s, (330 - pt.y) / 270 * (s.max || 1)); },
  key(id, key, s) {
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[key];
    return d ? this._set(id, s, s.vals[+id.slice(1)] + d * (s.snap || .05)) : null;
  },
};

export const engines = { numberLine, fractionBar, gridMap, plot, bars };
