/* Owner portal + printable statements */
(function () {
  const EV = window.EV, esc = EV.esc;
  EV.cal = { y: 2026, m: new Date().getMonth(), pick: null };
  const owner = () => EV.state.owners.find((o) => o.id === EV.state.portalOwner);
  const tabs = [['overview', 'Overview'], ['calendar', 'Calendar'], ['bookings', 'Bookings'], ['statements', 'Statements'], ['documents', 'Documents'], ['maintenance', 'Maintenance']];

  function login() {
    const cards = EV.state.owners.map((o) => `<button class="card pick" data-act="portalLogin" data-id="${o.id}"><b>${esc(o.name)}</b><span>${esc(o.villa)}, ${EV.TOWNS[o.town] ? EV.TOWNS[o.town].name : esc(o.town)} · ${o.bedrooms} bedrooms</span><i>Sign in as this owner →</i></button>`).join('');
    return `<section class="wrap sec narrow"><span class="eyebrow">Owner portal</span><h1>Welcome back</h1><p class="muted">Demo: choose a sample owner. In production owners sign in with email and a one-time code.</p><div class="stack">${cards}</div></section>`;
  }
  EV.actions.portalLogin = (el) => { EV.state.portalOwner = el.dataset.id; EV.save(); EV.go('/portal/overview'); };
  EV.actions.portalOut = () => { EV.state.portalOwner = null; EV.save(); EV.go('/portal'); };

  function shell(tab, inner) {
    const o = owner();
    return `<section class="wrap sec"><div class="portal-h"><div><span class="eyebrow">${esc(o.villa)} · ${EV.TOWNS[o.town] ? EV.TOWNS[o.town].name : ''}</span><h1>Hello ${esc(o.name.split(' ')[0])}</h1></div><button class="btn ghost" data-act="portalOut">Sign out</button></div>
    <nav class="tabs">${tabs.map((t) => `<a href="#/portal/${t[0]}" class="${t[0] === tab ? 'on' : ''}">${t[1]}</a>`).join('')}</nav>${inner}</section>`;
  }

  function mine() { return EV.state.bookings.filter((b) => b.ownerId === EV.state.portalOwner).sort((a, b) => a.ci.localeCompare(b.ci)); }

  function overview() {
    const o = owner(), tot = EV.ownerTotals(o.id), today = EV.iso(new Date());
    const bks = mine();
    const next = bks.filter((b) => b.ci >= today).slice(0, 4);
    const ym = '2026-' + EV.pad(11);
    const sNov = EV.statement(o.id, ym);
    const ytdNet = Array.from({ length: 11 }, (_, i) => EV.statement(o.id, '2026-' + EV.pad(i + 1)).net).reduce((a, b) => a + b, 0);
    const openReq = EV.state.requests.filter((r) => r.ownerId === o.id && r.status !== 'done').length;
    return shell('overview', `<div class="kpis four">
      <div class="kpi"><span>2026 gross (booked)</span><b>${EV.eur(tot.gross)}</b></div>
      <div class="kpi"><span>Net paid out, Jan to Nov</span><b>${EV.eur(ytdNet)}</b></div>
      <div class="kpi"><span>Occupancy 2026</span><b>${tot.occ.toFixed(0)}%</b></div>
      <div class="kpi"><span>Open maintenance</span><b>${openReq}</b></div></div>
      <div class="two"><div class="card"><h3>Gross income by month, 2026</h3>${EV.bars(tot.monthly, EV.MONTHS, { fmt: EV.eur, label: 'monthly income' })}</div>
      <div class="card"><h3>Upcoming stays</h3>${next.length ? next.map((b) => `<div class="li"><b>${esc(b.guest)}</b><span>${EV.fmtDate(b.ci)} to ${EV.fmtDate(b.co)} · ${b.nights} nights · ${esc(b.channel)}</span></div>`).join('') : '<p class="muted">No upcoming stays yet.</p>'}
      <a class="lnk" href="#/portal/calendar">Open calendar →</a></div></div>
      <p class="muted sm">Sample data. Statement for November: net ${EV.eur(sNov.net)}.</p>`);
  }

  function calendar() {
    const o = owner(), { y, m } = EV.cal, first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate();
    const lead = (first.getDay() + 6) % 7;
    const bks = mine(), blocks = EV.state.blocks.filter((b) => b.ownerId === o.id);
    const cell = (d) => {
      const iso = EV.iso(new Date(y, m, d));
      const bk = bks.find((b) => iso >= b.ci && iso < b.co);
      const bl = blocks.find((b) => iso >= b.from && iso <= b.to);
      const sel = EV.cal.pick && EV.cal.pick === iso;
      const cls = bk ? 'bk' : bl ? 'bl' : sel ? 'sel' : '';
      const tip = bk ? bk.guest + ' (' + bk.channel + ')' : bl ? 'Owner stay' : 'Free';
      return `<button class="day ${cls}" data-act="calPick" data-d="${iso}" title="${esc(tip)}"><i>${d}</i>${bk ? '<small>' + esc(bk.guest) + '</small>' : bl ? '<small>Owner</small>' : ''}</button>`;
    };
    let cells = '';
    for (let i = 0; i < lead; i++) cells += '<span class="day empty"></span>';
    for (let d = 1; d <= days; d++) cells += cell(d);
    const blist = blocks.map((b) => `<div class="li"><b>Owner stay</b><span>${EV.fmtDate(b.from)} to ${EV.fmtDate(b.to)}</span><button class="btn xs ghost" data-act="unblock" data-id="${b.id}">Remove</button></div>`).join('');
    return shell('calendar', `<div class="card"><div class="cal-h"><button class="btn xs ghost" data-act="calNav" data-n="-1">←</button><h3>${EV.MONTHS_LONG[m]} ${y}</h3><button class="btn xs ghost" data-act="calNav" data-n="1">→</button></div>
      <div class="cal"><b>Mon</b><b>Tue</b><b>Wed</b><b>Thu</b><b>Fri</b><b>Sat</b><b>Sun</b>${cells}</div>
      <p class="muted sm"><span class="dot bk"></span> Guest booking <span class="dot bl"></span> Your own stay <span class="dot sel"></span> Selected. Click a start day, then an end day to block your own stay.</p></div>
      ${blist ? `<div class="card"><h3>Your blocked dates</h3>${blist}</div>` : ''}`);
  }
  EV.actions.calNav = (el) => { let { y, m } = EV.cal; m += Number(el.dataset.n); if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } EV.cal.y = y; EV.cal.m = m; EV.render(); };
  EV.actions.calPick = (el) => {
    const d = el.dataset.d, o = owner();
    if (el.classList.contains('bk')) { EV.toast('Already booked by a guest'); return; }
    if (!EV.cal.pick) { EV.cal.pick = d; EV.render(); return; }
    let a = EV.cal.pick, b = d;
    if (b < a) [a, b] = [b, a];
    const clash = mine().some((x) => x.ci <= b && x.co > a);
    EV.cal.pick = null;
    if (clash) { EV.toast('Those dates overlap a guest booking'); EV.render(); return; }
    EV.state.blocks.push({ id: EV.uid('k'), ownerId: o.id, from: a, to: b });
    EV.save(); EV.toast('Dates blocked, availability updated'); EV.render();
  };
  EV.actions.unblock = (el) => { EV.state.blocks = EV.state.blocks.filter((b) => b.id !== el.dataset.id); EV.save(); EV.render(); };

  function bookings() {
    const rows = mine().map((b) => `<tr><td>${EV.fmtDate(b.ci)}</td><td>${EV.fmtDate(b.co)}</td><td>${b.nights}</td><td>${esc(b.guest)} (${b.guests})</td><td>${esc(b.channel)}</td><td>${EV.eur(b.total)}</td><td><span class="pill ${b.status}">${b.status}</span></td></tr>`).join('');
    return shell('bookings', `<div class="row l"><button class="btn ghost xs" data-act="csv">Export CSV</button></div><div class="card scroll"><table class="tbl"><thead><tr><th>Arrive</th><th>Depart</th><th>Nights</th><th>Guest (party)</th><th>Channel</th><th>Total</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>`);
  }
  EV.actions.csv = () => {
    const rows = [['arrive', 'depart', 'nights', 'guest', 'channel', 'total_eur', 'status']].concat(mine().map((b) => [b.ci, b.co, b.nights, b.guest, b.channel, b.total, b.status]));
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bookings.csv'; a.click();
  };

  function statements() {
    const o = owner();
    const rows = Array.from({ length: 11 }, (_, i) => { const ym = '2026-' + EV.pad(11 - i); const s = EV.statement(o.id, ym); return `<tr><td>${EV.MONTHS_LONG[10 - i]} 2026</td><td>${s.bks.length}</td><td>${EV.eur(s.gross)}</td><td><b>${EV.eur(s.net)}</b></td><td><a class="lnk" href="#/statement/${o.id}/${ym}">View / print →</a></td></tr>`; }).join('');
    return shell('statements', `<div class="card scroll"><table class="tbl"><thead><tr><th>Month</th><th>Bookings</th><th>Gross</th><th>Net payout</th><th></th></tr></thead><tbody>${rows}</tbody></table></div><p class="muted sm">Sample data. Costs use the commission and cleaning fee set in the Manager console.</p>`);
  }

  function documents() {
    const docs = [['Management agreement', 'Signed, PDF'], ['Alojamento Local licence', 'Copy on file'], ['Insurance certificate', 'Renewal reminder set'], ['Energy certificate', 'Valid'], ['House manual for guests', 'Editable']];
    return shell('documents', `<div class="card">${docs.map((d) => `<div class="li"><b>${d[0]}</b><span>${d[1]}</span><button class="btn xs ghost" data-act="toastDemo">Open</button></div>`).join('')}</div><p class="muted sm">Demo: files are placeholders. In production they live in secure storage.</p>`);
  }
  EV.actions.toastDemo = () => EV.toast('Demo document, nothing to download');

  function maintenance() {
    const o = owner();
    const list = EV.state.requests.filter((r) => r.ownerId === o.id).sort((a, b) => b.createdAt - a.createdAt).map((r) => `<div class="li"><b>${esc(r.cat)}</b><span>${esc(r.text)} · ${EV.ago(r.createdAt)}</span><span class="pill ${r.status}">${r.status}</span></div>`).join('') || '<p class="muted">No requests yet.</p>';
    return shell('maintenance', `<div class="two"><form class="card form" data-submit="reqSend"><h3>New request</h3>
      <label>Category<select name="cat"><option>Pool</option><option>Garden</option><option>Cleaning</option><option>Repair</option><option>Other</option></select></label>
      <label>Urgency<select name="urgency"><option value="low">Low</option><option value="normal" selected>Normal</option><option value="urgent">Urgent</option></select></label>
      <label>What is needed?<textarea name="text" rows="3" required></textarea></label><div class="row"><span></span><button class="btn">Send to manager</button></div></form>
      <div class="card"><h3>Your requests</h3>${list}</div></div>`);
  }
  EV.actions.reqSend = (f) => {
    const fd = new FormData(f);
    EV.state.requests.unshift({ id: EV.uid('r'), ownerId: EV.state.portalOwner, cat: fd.get('cat'), urgency: fd.get('urgency'), text: fd.get('text'), status: 'open', createdAt: Date.now() });
    EV.save(); EV.toast('Request sent, visible in the Manager console'); EV.render();
  };

  EV.route('/portal', () => (EV.state.portalOwner && owner() ? (EV.go('/portal/overview'), '') : login()));
  EV.route('/portal/:tab', (p) => {
    if (!EV.state.portalOwner || !owner()) return login();
    const fn = { overview, calendar, bookings, statements, documents, maintenance }[p.tab];
    return fn ? fn() : login();
  });

  /* ---------- statement page ---------- */
  EV.route('/statement/:id/:ym', (p) => {
    const o = EV.state.owners.find((x) => x.id === p.id);
    if (!o) return '<section class="wrap sec"><h1>Not found</h1></section>';
    const s = EV.statement(p.id, p.ym), [y, m] = p.ym.split('-').map(Number);
    const rows = s.bks.map((b) => `<tr><td>${EV.fmtDate(b.ci)} to ${EV.fmtDate(b.co)}</td><td>${esc(b.guest)}</td><td>${esc(b.channel)}</td><td class="r">${EV.eur2(b.total)}</td><td class="r">-${EV.eur2((b.total * (EV.CHANNEL_FEE[b.channel] || 0)) / 100)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">No bookings this month.</td></tr>';
    const exp = s.exp.map((e) => `<tr><td colspan="4">${esc(e[0])}</td><td class="r">-${EV.eur2(e[1])}</td></tr>`).join('');
    return `<section class="wrap sec narrow"><div class="row noprint"><a class="lnk" href="javascript:history.back()">← Back</a><button class="btn xs" onclick="window.print()">Print / save as PDF</button></div>
    <article class="card stmt"><header><div><h1>Owner statement</h1><p class="muted">${EV.MONTHS_LONG[m - 1]} ${y}</p></div><div class="r"><b>Excellent Villas</b><br>${EV.CONTACT.email}<br>${EV.CONTACT.phone}</div></header>
    <p><b>${esc(o.name)}</b><br>${esc(o.villa)}, ${EV.TOWNS[o.town] ? EV.TOWNS[o.town].name : ''}</p>
    <table class="tbl"><thead><tr><th>Stay</th><th>Guest</th><th>Channel</th><th class="r">Booking</th><th class="r">Platform fee</th></tr></thead><tbody>${rows}</tbody></table>
    <table class="tbl sum"><tbody>
      <tr><td>Gross rental income</td><td class="r">${EV.eur2(s.gross)}</td></tr>
      <tr><td>Platform fees</td><td class="r">-${EV.eur2(s.platform)}</td></tr>
      <tr><td>Management commission (${EV.state.settings.commission}%)</td><td class="r">-${EV.eur2(s.commission)}</td></tr>
      <tr><td>Cleaning & laundry (${s.bks.length} stays)</td><td class="r">-${EV.eur2(s.cleaning)}</td></tr>
      ${s.exp.map((e) => `<tr><td>${esc(e[0])}</td><td class="r">-${EV.eur2(e[1])}</td></tr>`).join('')}
      <tr class="tot"><td>Net payout to owner</td><td class="r">${EV.eur2(s.net)}</td></tr></tbody></table>
    <p class="muted sm">Sample statement with fictional data and placeholder rates.</p></article></section>`.replace(exp, exp);
  });
})();
