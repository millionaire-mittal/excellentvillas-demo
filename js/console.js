/* Manager console: dashboard, pipeline, owners, statements, requests, settings */
(function () {
  const EV = window.EV, esc = EV.esc;
  const STAGES = [['new', 'New'], ['contacted', 'Contacted'], ['visit', 'Visit / call'], ['proposal', 'Proposal'], ['signed', 'Signed'], ['lost', 'Lost']];
  const tabs = [['dashboard', 'Dashboard'], ['pipeline', 'Pipeline'], ['owners', 'Owners'], ['statements', 'Statements'], ['requests', 'Requests'], ['settings', 'Settings']];
  EV.cons = { open: null, ym: '2026-10', filter: 'all' };

  function shell(tab, inner) {
    const newCount = EV.state.leads.filter((l) => l.status === 'new').length;
    const reqCount = EV.state.requests.filter((r) => r.status === 'open').length;
    const badge = (t) => (t === 'pipeline' && newCount ? `<em>${newCount}</em>` : t === 'requests' && reqCount ? `<em>${reqCount}</em>` : '');
    return `<section class="wrap sec"><div class="portal-h"><div><span class="eyebrow">Manager console</span><h1>Owner leads and portfolio</h1></div></div>
    <nav class="tabs">${tabs.map((t) => `<a href="#/console/${t[0]}" class="${t[0] === tab ? 'on' : ''}">${t[1]}${badge(t[0])}</a>`).join('')}</nav>${inner}</section>${EV.cons.open ? drawer() : ''}`;
  }

  /* ---------- dashboard ---------- */
  function dashboard() {
    const L = EV.state.leads, week = 7 * 86400000, now = Date.now();
    const open = L.filter((l) => !['signed', 'lost'].includes(l.status));
    const hot = open.filter((l) => EV.heat(l.score) === 'hot').length;
    const pipeNet = open.reduce((a, l) => a + (l.est ? l.est.gross : 0), 0);
    const signed = L.filter((l) => l.status === 'signed').length;
    const newWeek = L.filter((l) => now - l.createdAt < week).length;
    const weeks = Array.from({ length: 8 }, (_, i) => L.filter((l) => { const a = now - l.createdAt; return a >= (7 - i) * week && a < (8 - i) * week; }).length);
    const src = {}, tw = {};
    L.forEach((l) => { src[l.source] = (src[l.source] || 0) + 1; const n = EV.TOWNS[l.town] ? EV.TOWNS[l.town].name : 'Other'; tw[n] = (tw[n] || 0) + 1; });
    const funnel = STAGES.slice(0, 5).map((s) => [s[1], L.filter((l) => l.status === s[0]).length]);
    const owners = EV.state.owners.map((o) => ({ o, t: EV.ownerTotals(o.id) }));
    const managedGross = owners.reduce((a, x) => a + x.t.gross, 0);
    const comm = managedGross * (EV.state.settings.commission / 100);
    const todo = open.filter((l) => l.status === 'new').slice(0, 4);
    return shell('dashboard', `<div class="kpis four">
      <div class="kpi"><span>New leads, 7 days</span><b>${newWeek}</b></div>
      <div class="kpi"><span>Hot leads open</span><b>${hot}</b></div>
      <div class="kpi"><span>Open pipeline, est. gross/yr</span><b>${EV.eur(pipeNet)}</b></div>
      <div class="kpi"><span>Signed owners (pipeline)</span><b>${signed}</b></div></div>
    <div class="two"><div class="card"><h3>New enquiries per week</h3>${EV.bars(weeks, ['-7w', '-6w', '-5w', '-4w', '-3w', '-2w', '-1w', 'now'], { h: 170, label: 'weekly' })}</div>
      <div class="card"><h3>Pipeline funnel</h3>${EV.hbars(funnel)}</div></div>
    <div class="two"><div class="card"><h3>Lead sources</h3>${EV.hbars(Object.entries(src))}</div><div class="card"><h3>Leads by town</h3>${EV.hbars(Object.entries(tw))}</div></div>
    <div class="two"><div class="card"><h3>Reply today</h3>${todo.length ? todo.map((l) => `<div class="li"><b>${esc(l.name)}</b><span>${EV.TOWNS[l.town] ? EV.TOWNS[l.town].name : ''} · ${l.bedrooms} bed · ${EV.ago(l.createdAt)}</span><span class="pill ${EV.heat(l.score)}">${EV.heat(l.score)} ${l.score}</span><button class="btn xs" data-act="openLead" data-id="${l.id}">Open</button></div>`).join('') : '<p class="muted">Inbox zero.</p>'}</div>
      <div class="card"><h3>Managed portfolio (sample)</h3><div class="kpis"><div class="kpi"><span>Gross, 2026 booked</span><b>${EV.eur(managedGross)}</b></div><div class="kpi"><span>Your commission at ${EV.state.settings.commission}%</span><b>${EV.eur(comm)}</b></div></div></div></div>`);
  }

  /* ---------- pipeline ---------- */
  function card(l) {
    const h = EV.heat(l.score);
    return `<div class="lcard" draggable="true" data-id="${l.id}" data-act="openLead"><div class="lh"><b>${esc(l.name)}</b><span class="pill ${h}">${l.score}</span></div>
      <span>${EV.TOWNS[l.town] ? EV.TOWNS[l.town].name : 'Other'} · ${l.bedrooms} bed${l.pool ? ' · pool' : ''}</span><span class="muted">${l.est ? EV.eur(l.est.net) + ' net/yr est.' : ''} · ${EV.ago(l.createdAt)}</span></div>`;
  }
  function pipeline() {
    const f = EV.cons.filter;
    const L = EV.state.leads.filter((l) => f === 'all' || EV.heat(l.score) === f);
    const cols = STAGES.map((s) => { const items = L.filter((l) => l.status === s[0]); return `<div class="col" data-stage="${s[0]}"><h4>${s[1]} <i>${items.length}</i></h4>${items.map(card).join('')}</div>`; }).join('');
    const chips = ['all', 'hot', 'warm', 'cold'].map((c) => `<button class="chip ${f === c ? 'on' : ''}" data-act="filt" data-f="${c}">${c}</button>`).join('');
    return shell('pipeline', `<div class="row l"><div class="chips">${chips}</div><span class="muted sm">Drag cards between columns, or open a lead.</span><button class="btn xs" data-act="addLead">+ Add lead</button></div><div class="board">${cols}</div>`);
  }
  EV.actions.filt = (el) => { EV.cons.filter = el.dataset.f; EV.render(); };
  EV.actions.addLead = () => {
    const n = prompt('Lead name?'); if (!n) return;
    const l = { id: EV.uid('l'), name: n, email: '', phone: '', lang: 'en', town: 'ferragudo', bedrooms: 4, pool: true, sea: false, licence: 'yes', platforms: [], currentManager: false, start: '3m', message: '', source: 'Manual', status: 'new', notes: [], createdAt: Date.now() };
    l.score = EV.score(l); const e = EV.estimate(l); l.est = { gross: e.gross, net: e.net }; l.log = [{ t: Date.now(), text: 'Added manually' }];
    EV.state.leads.unshift(l); EV.save(); EV.render();
  };
  document.addEventListener('dragstart', (e) => { const c = e.target.closest && e.target.closest(".lcard"); if (c) e.dataTransfer.setData('text/plain', c.dataset.id); });
  document.addEventListener('dragover', (e) => { if (e.target.closest && e.target.closest('.col')) e.preventDefault(); });
  document.addEventListener('drop', (e) => {
    const col = e.target.closest && e.target.closest('.col'); if (!col) return;
    e.preventDefault(); setStage(e.dataTransfer.getData('text/plain'), col.dataset.stage);
  });
  function setStage(id, st) {
    const l = EV.state.leads.find((x) => x.id === id); if (!l || l.status === st) return;
    l.status = st; l.log.push({ t: Date.now(), text: 'Moved to ' + STAGES.find((s) => s[0] === st)[1] });
    if (st === 'signed' && !EV.state.owners.find((o) => o.leadId === l.id)) {
      EV.state.owners.push({ id: EV.uid('o'), leadId: l.id, name: l.name, villa: 'New villa', town: EV.TOWNS[l.town] ? l.town : 'budens', bedrooms: l.bedrooms, pool: l.pool, sea: l.sea, lang: l.lang, email: l.email, seed: 5 });
      l.log.push({ t: Date.now(), text: 'Owner account created in the portal' }); EV.toast('Signed: owner account created');
    }
    EV.save(); EV.render();
  }

  /* ---------- lead drawer ---------- */
  function templates(l) {
    const nl = l.lang === 'nl', first = l.name.split(' ')[0], tw = EV.TOWNS[l.town] ? EV.TOWNS[l.town].name : 'de Algarve';
    const e = EV.estimate(l);
    const range = EV.eur(e.low) + ' - ' + EV.eur(e.high);
    return nl ? {
      'First reply': `Hallo ${first},\n\nBedankt voor uw aanvraag voor uw villa in ${tw}. Op basis van wat u invulde schatten wij uw netto jaarinkomsten indicatief op ${range}. Dat is een model, geen garantie; graag bespreek ik de details persoonlijk.\n\nSchikt een kort telefoontje deze week?\n\nMet vriendelijke groet,\nJob Hendriks\nExcellent Villas`,
      'Documents': `Hallo ${first},\n\nOm een voorstel te maken zou ik graag ontvangen: een paar foto's, uw AL-licentienummer en de huidige verhuurlinks (indien van toepassing).\n\nMet vriendelijke groet,\nJob Hendriks\nExcellent Villas`,
      'Follow-up': `Hallo ${first},\n\nIk wilde even kort checken of u nog vragen heeft over ons gesprek. Ik denk graag verder mee.\n\nMet vriendelijke groet,\nJob Hendriks\nExcellent Villas`
    } : {
      'First reply': `Hi ${first},\n\nThanks for your enquiry about your villa in ${tw}. Based on what you entered, we estimate your net annual income at roughly ${range}. That is a model, not a guarantee, and I would like to go through the details with you personally.\n\nWould a short call this week suit you?\n\nKind regards,\nJob Hendriks\nExcellent Villas`,
      'Documents': `Hi ${first},\n\nTo prepare a proposal I would like to receive a few photos, your AL licence number and any current rental listing links.\n\nKind regards,\nJob Hendriks\nExcellent Villas`,
      'Follow-up': `Hi ${first},\n\nJust checking whether you have any questions after our conversation. Happy to think along.\n\nKind regards,\nJob Hendriks\nExcellent Villas`
    };
  }
  function drawer() {
    const l = EV.state.leads.find((x) => x.id === EV.cons.open); if (!l) return '';
    const e = EV.estimate(l), tpl = templates(l), h = EV.heat(l.score);
    const phone = (l.phone || '').replace(/\D/g, '');
    const sel = STAGES.map((s) => `<option value="${s[0]}" ${l.status === s[0] ? 'selected' : ''}>${s[1]}</option>`).join('');
    const tp = Object.keys(tpl).map((k) => `<div class="tpl"><div class="row"><b>${k}</b><span><button class="btn xs ghost" data-act="copyTpl" data-k="${k}">Copy</button>
      ${phone ? `<a class="btn xs ghost" target="_blank" rel="noopener" href="https://wa.me/${phone}?text=${encodeURIComponent(tpl[k])}">WhatsApp</a>` : ''}
      ${l.email ? `<a class="btn xs ghost" href="mailto:${esc(l.email)}?subject=${encodeURIComponent('Your villa with Excellent Villas')}&body=${encodeURIComponent(tpl[k])}">Email</a>` : ''}</span></div><pre>${esc(tpl[k])}</pre></div>`).join('');
    const timeline = l.log.slice().reverse().map((x) => `<div class="li"><span>${EV.ago(x.t)}</span><b>${esc(x.text)}</b></div>`).join('');
    const notes = (l.notes || []).slice().reverse().map((n) => `<div class="note">${esc(n.text)}<small>${EV.ago(n.t)}</small></div>`).join('');
    return `<div class="overlay" data-act="closeLead"><aside class="drawer"><div class="row"><div><span class="pill ${h}">${h} ${l.score}</span><h2>${esc(l.name)}</h2></div><button class="btn xs ghost" data-act="closeLead">Close</button></div>
      <label>Stage<select data-in="stage">${sel}</select></label>
      <div class="facts"><span>${esc(l.email || 'no email')}</span><span>${esc(l.phone || 'no phone')}</span><span>${EV.TOWNS[l.town] ? EV.TOWNS[l.town].name : 'Other'} · ${l.bedrooms} bed${l.pool ? ' · pool' : ''}${l.sea ? ' · view' : ''}</span>
        <span>Licence: ${l.licence}</span><span>Start: ${l.start}</span><span>Manager today: ${l.currentManager ? 'yes' : 'no'}</span><span>Listed: ${(l.platforms || []).join(', ') || 'none'}</span><span>Language: ${l.lang.toUpperCase()} · Source: ${esc(l.source)}</span></div>
      ${l.message ? `<blockquote>${esc(l.message)}</blockquote>` : ''}
      <div class="kpis"><div class="kpi"><span>Est. gross</span><b>${EV.eur(e.gross)}</b></div><div class="kpi"><span>Est. net to owner</span><b>${EV.eur(e.net)}</b></div><div class="kpi"><span>Your commission</span><b>${EV.eur(e.commission)}</b></div></div>
      <h3>Reply drafts (${l.lang === 'nl' ? 'Dutch' : 'English'})</h3>${tp}
      <h3>Notes</h3><form class="row" data-submit="addNote"><input name="n" placeholder="Add a note…" required><button class="btn xs">Add</button></form>${notes}
      <h3>Activity</h3>${timeline}</aside></div>`;
  }
  EV.actions.openLead = (el, ev) => { EV.cons.open = el.dataset.id; EV.render(); };
  EV.actions.closeLead = (el, ev) => { if (el.classList.contains('overlay') && ev.target !== el) return; EV.cons.open = null; EV.render(); };
  EV.actions.copyTpl = (el) => {
    const l = EV.state.leads.find((x) => x.id === EV.cons.open);
    const txt = templates(l)[el.dataset.k];
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => EV.toast('Copied'), () => EV.toast('Select the text to copy'));
  };
  EV.actions.addNote = (f) => {
    const l = EV.state.leads.find((x) => x.id === EV.cons.open); const v = new FormData(f).get('n');
    l.notes.push({ t: Date.now(), text: v }); l.log.push({ t: Date.now(), text: 'Note added' }); EV.save(); EV.render();
  };
  EV.inputs.stage = (el) => setStage(EV.cons.open, el.value);

  /* ---------- owners ---------- */
  function owners() {
    const rows = EV.state.owners.map((o) => { const t = EV.ownerTotals(o.id); return `<tr><td><b>${esc(o.name)}</b></td><td>${esc(o.villa)}</td><td>${EV.TOWNS[o.town] ? EV.TOWNS[o.town].name : ''}</td><td>${o.bedrooms}</td><td>${EV.eur(t.gross)}</td><td>${t.occ.toFixed(0)}%</td><td><button class="btn xs ghost" data-act="asOwner" data-id="${o.id}">Open portal</button></td></tr>`; }).join('');
    return shell('owners', `<div class="card scroll"><table class="tbl"><thead><tr><th>Owner</th><th>Villa</th><th>Town</th><th>Bed</th><th>Gross 2026</th><th>Occupancy</th><th></th></tr></thead><tbody>${rows}</tbody></table></div><p class="muted sm">Owners appear here automatically when a lead is moved to Signed.</p>`);
  }
  EV.actions.asOwner = (el) => { EV.state.portalOwner = el.dataset.id; EV.save(); EV.go('/portal/overview'); };

  /* ---------- statements ---------- */
  function statements() {
    const ym = EV.cons.ym;
    const opts = Array.from({ length: 11 }, (_, i) => { const v = '2026-' + EV.pad(i + 1); return `<option value="${v}" ${v === ym ? 'selected' : ''}>${EV.MONTHS_LONG[i]} 2026</option>`; }).join('');
    let tg = 0, tc = 0, tn = 0;
    const rows = EV.state.owners.map((o) => { const s = EV.statement(o.id, ym); tg += s.gross; tc += s.commission; tn += s.net; return `<tr><td><b>${esc(o.name)}</b><br><span class="muted sm">${esc(o.villa)}</span></td><td>${s.bks.length}</td><td>${EV.eur2(s.gross)}</td><td>${EV.eur2(s.commission)}</td><td><b>${EV.eur2(s.net)}</b></td><td><a class="btn xs ghost" href="#/statement/${o.id}/${ym}">Open</a></td></tr>`; }).join('');
    return shell('statements', `<div class="row l"><label class="inl">Month <select data-in="ym">${opts}</select></label></div><div class="card scroll"><table class="tbl"><thead><tr><th>Owner</th><th>Stays</th><th>Gross</th><th>Your commission</th><th>Owner payout</th><th></th></tr></thead><tbody>${rows}<tr class="tot"><td>Total</td><td></td><td>${EV.eur2(tg)}</td><td>${EV.eur2(tc)}</td><td>${EV.eur2(tn)}</td><td></td></tr></tbody></table></div><p class="muted sm">Statements are generated from bookings, so owners and manager always see the same numbers.</p>`);
  }
  EV.inputs.ym = (el) => { EV.cons.ym = el.value; EV.render(); };

  /* ---------- requests ---------- */
  function requests() {
    const rows = EV.state.requests.slice().sort((a, b) => b.createdAt - a.createdAt).map((r) => { const o = EV.state.owners.find((x) => x.id === r.ownerId); return `<div class="li"><b>${esc(r.cat)}</b><span>${esc(o ? o.villa : '')}: ${esc(r.text)} · ${EV.ago(r.createdAt)}</span><span class="pill ${r.urgency === 'urgent' ? 'hot' : ''}">${r.urgency}</span>
      <select data-in="reqst" data-id="${r.id}"><option value="open" ${r.status === 'open' ? 'selected' : ''}>Open</option><option value="progress" ${r.status === 'progress' ? 'selected' : ''}>In progress</option><option value="done" ${r.status === 'done' ? 'selected' : ''}>Done</option></select></div>`; }).join('');
    return shell('requests', `<div class="card"><h3>Owner maintenance requests</h3>${rows || '<p class="muted">None.</p>'}</div>`);
  }
  EV.inputs.reqst = (el) => { const r = EV.state.requests.find((x) => x.id === el.dataset.id); r.status = el.value; EV.save(); EV.toast('Status updated, owner sees it in the portal'); };

  /* ---------- settings ---------- */
  function settings() {
    const s = EV.state.settings;
    return shell('settings', `<div class="two"><div class="card form"><h3>Rates used everywhere</h3>
      <label>Management commission: <b id="sc">${s.commission}%</b><input type="range" min="10" max="40" value="${s.commission}" data-in="set" name="commission"></label>
      <label>Cleaning & laundry per stay (€)<input type="number" value="${s.cleaning}" data-in="set" name="cleaning"></label>
      <label>Estimator calibration: <b id="sa">${s.adrCal > 0 ? '+' : ''}${s.adrCal}%</b> on nightly rate<input type="range" min="-20" max="20" value="${s.adrCal}" data-in="set" name="adrCal"></label>
      <p class="muted sm">These drive the public estimator, fee explainer, lead estimates and owner statements. The commission is a placeholder until you set yours.</p></div>
      <div class="card"><h3>Demo data</h3><p class="muted">Everything is stored in this browser only. Reset to start the demo again.</p><button class="btn ghost" data-act="resetDemo">Reset demo data</button>
      <h3>Roadmap items</h3><ul class="tick"><li>Email notifications for new enquiries</li><li>Direct booking engine with live availability</li><li>Calendar sync with Airbnb and Booking.com</li><li>Real owner login and secure documents</li></ul></div></div>`);
  }
  EV.inputs.set = (el) => {
    const s = EV.state.settings; s[el.name] = Number(el.value); EV.save();
    if (el.name === 'commission') document.getElementById('sc').textContent = s.commission + '%';
    if (el.name === 'adrCal') document.getElementById('sa').textContent = (s.adrCal > 0 ? '+' : '') + s.adrCal + '%';
  };
  EV.actions.resetDemo = () => { EV.reset(); EV.toast('Demo data reset'); EV.go('/console/dashboard'); };

  EV.route('/console', () => (EV.go('/console/dashboard'), ''));
  EV.route('/console/:tab', (p) => ({ dashboard, pipeline, owners, statements, requests, settings }[p.tab] || dashboard)());
})();
