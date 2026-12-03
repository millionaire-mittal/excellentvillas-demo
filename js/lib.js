/* Excellent Villas Owner Hub: core helpers, store, i18n, router */
(function () {
  const EV = (window.EV = window.EV || {});

  EV.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf0 = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const nf2 = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  EV.eur = (n) => nf0.format(Math.round(n || 0));
  EV.eur2 = (n) => nf2.format(n || 0);
  EV.pad = (n) => String(n).padStart(2, '0');
  EV.iso = (d) => d.getFullYear() + '-' + EV.pad(d.getMonth() + 1) + '-' + EV.pad(d.getDate());
  EV.parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  EV.addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  EV.MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  EV.MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  EV.fmtDate = (s) => { const d = EV.parse(s); return d.getDate() + ' ' + EV.MONTHS[d.getMonth()] + ' ' + d.getFullYear(); };
  EV.ago = (ts) => {
    const m = Math.floor((Date.now() - ts) / 60000);
    if (m < 60) return Math.max(1, m) + ' min ago';
    if (m < 1440) return Math.floor(m / 60) + ' h ago';
    return Math.floor(m / 1440) + ' d ago';
  };
  EV.uid = (p) => p + Math.random().toString(36).slice(2, 8);
  EV.rng = (seed) => () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  /* ---------- store (localStorage with in-memory fallback) ---------- */
  const KEY = 'ev_owner_hub_v1';
  let mem = null;
  EV.load = () => {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    return mem;
  };
  EV.save = () => {
    mem = EV.state;
    try { localStorage.setItem(KEY, JSON.stringify(EV.state)); } catch (e) {}
  };
  EV.reset = () => { try { localStorage.removeItem(KEY); } catch (e) {} mem = null; EV.state = EV.seed(); EV.save(); };

  /* ---------- toast ---------- */
  EV.toast = (msg) => {
    const box = document.getElementById('toasts');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.classList.add('out'), 2600);
    setTimeout(() => el.remove(), 3100);
  };

  /* ---------- i18n ---------- */
  EV.lang = () => (EV.state && EV.state.lang) || 'en';
  EV.t = (k) => {
    const d = EV.I18N[k];
    if (!d) return k;
    return d[EV.lang()] || d.en;
  };

  /* ---------- charts (inline SVG) ---------- */
  EV.bars = (vals, labels, opts) => {
    opts = opts || {};
    const W = opts.w || 560, H = opts.h || 180, pad = 24, max = Math.max(1, ...vals);
    const bw = (W - pad * 2) / vals.length;
    const color = opts.color || 'var(--teal)';
    let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${EV.esc(opts.label || 'chart')}">`;
    for (let g = 0; g <= 3; g++) {
      const y = 12 + ((H - 40) * g) / 3;
      s += `<line x1="${pad}" x2="${W - pad}" y1="${y}" y2="${y}" class="grid"/>`;
    }
    vals.forEach((v, i) => {
      const h = ((H - 40) * v) / max;
      const x = pad + i * bw + bw * 0.14;
      s += `<rect x="${x}" y="${H - 28 - h}" width="${bw * 0.72}" height="${Math.max(0, h)}" rx="3" fill="${color}"><title>${EV.esc(labels[i])}: ${opts.fmt ? opts.fmt(v) : v}</title></rect>`;
      s += `<text x="${x + bw * 0.36}" y="${H - 10}" text-anchor="middle" class="axis">${EV.esc(labels[i])}</text>`;
    });
    return s + '</svg>';
  };
  EV.hbars = (rows, fmt) => {
    const max = Math.max(1, ...rows.map((r) => r[1]));
    return '<div class="hbars">' + rows.map((r) => `<div class="hb"><span>${EV.esc(r[0])}</span><div class="track"><i style="width:${(r[1] / max) * 100}%"></i></div><b>${fmt ? fmt(r[1]) : r[1]}</b></div>`).join('') + '</div>';
  };

  /* ---------- delegated actions ---------- */
  EV.actions = {};
  EV.inputs = {};
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const fn = EV.actions[el.dataset.act];
    if (fn) { if (el.tagName === 'A' && !el.getAttribute('href')) e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('input', (e) => {
    const el = e.target.closest('[data-in]');
    if (el && EV.inputs[el.dataset.in]) EV.inputs[el.dataset.in](el, e);
  });
  document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-in]');
    if (el && EV.inputs[el.dataset.in]) EV.inputs[el.dataset.in](el, e);
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-submit]');
    if (f) { e.preventDefault(); EV.actions[f.dataset.submit](f, e); }
  });

  /* ---------- router ---------- */
  EV.routes = [];
  EV.route = (pattern, fn) => {
    const keys = [];
    const re = new RegExp('^' + pattern.replace(/:[a-z]+/g, (m) => { keys.push(m.slice(1)); return '([^/]+)'; }) + '/?$');
    EV.routes.push({ re, keys, fn });
  };
  EV.go = (path) => { if (location.hash === '#' + path) EV.render(); else location.hash = path; };
  EV.render = () => {
    const path = location.hash.replace(/^#/, '') || '/';
    for (const r of EV.routes) {
      const m = path.match(r.re);
      if (m) {
        const params = {};
        r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
        EV.params = params;
        EV.path = path;
        const app = document.getElementById('app');
        app.innerHTML = r.fn(params);
        EV.afterRender && EV.afterRender(path);
        return;
      }
    }
    document.getElementById('app').innerHTML = '<section class="wrap"><h1>Page not found</h1><p><a href="#/">Back to start</a></p></section>';
  };
  window.addEventListener('hashchange', () => { EV.render(); window.scrollTo(0, 0); });
})();
