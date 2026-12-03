/* Public owner site: home, town pages, estimator, fee explainer, enquiry flow */
(function () {
  const EV = window.EV, t = EV.t, esc = EV.esc;
  EV.est = { town: 'ferragudo', bedrooms: 4, pool: true, sea: false, occAdj: 0 };
  EV.form = { step: 0, data: { town: 'ferragudo', bedrooms: 4, pool: true, sea: false, licence: 'yes', currentManager: false, start: '3m', platforms: [] }, done: null };

  function estimatorBlock() {
    const o = EV.est;
    const opts = Object.keys(EV.TOWNS).map((k) => `<option value="${k}" ${o.town === k ? 'selected' : ''}>${EV.TOWNS[k].name}</option>`).join('');
    return `<div class="card est" id="estimator">
      <div class="est-in">
        <label>${t('f_town')}<select data-in="est" name="town">${opts}</select></label>
        <label>${t('f_bed')}: <b id="bedv">${o.bedrooms}</b><input type="range" min="2" max="8" value="${o.bedrooms}" data-in="est" name="bedrooms"></label>
        <label class="chk"><input type="checkbox" data-in="est" name="pool" ${o.pool ? 'checked' : ''}> ${t('f_pool')}</label>
        <label class="chk"><input type="checkbox" data-in="est" name="sea" ${o.sea ? 'checked' : ''}> ${t('f_sea')}</label>
        <label>${t('f_occ')}: <b id="occv">${o.occAdj > 0 ? '+' : ''}${o.occAdj}%</b><input type="range" min="-15" max="15" value="${o.occAdj}" data-in="est" name="occAdj"></label>
      </div>
      <div class="est-out" id="estout">${estimatorOut()}</div>
    </div>`;
  }
  function estimatorOut() {
    const e = EV.estimate(EV.est);
    return `<div class="kpis">
        <div class="kpi"><span>${t('r_gross')}</span><b>${EV.eur(e.gross)}</b></div>
        <div class="kpi big"><span>${t('r_net')}</span><b>${EV.eur(e.net)}</b><small>${t('r_range')}: ${EV.eur(e.low)} to ${EV.eur(e.high)}</small></div>
        <div class="kpi"><span>${t('r_occ')}</span><b>${e.occ.toFixed(0)}%</b><small>${e.nights.toFixed(0)} ${t('r_nights').toLowerCase()}</small></div>
      </div>
      ${EV.bars(e.months.map((m) => Math.round(m.gross)), EV.MONTHS, { fmt: EV.eur, label: 'Gross income by month' })}
      <p class="muted sm">${t('r_note')}</p>`;
  }
  EV.inputs.est = (el) => {
    const o = EV.est, n = el.name;
    if (el.type === 'checkbox') o[n] = el.checked;
    else if (n === 'town') o.town = el.value;
    else o[n] = Number(el.value);
    document.getElementById('bedv').textContent = o.bedrooms;
    document.getElementById('occv').textContent = (o.occAdj > 0 ? '+' : '') + o.occAdj + '%';
    document.getElementById('estout').innerHTML = estimatorOut();
  };

  function feeBlock() {
    const c = EV.state.settings.commission, cl = EV.state.settings.cleaning;
    const g = 10000, plat = g * 0.08, comm = g * (c / 100), clean = Math.round((g / 1800) * cl), net = g - plat - comm - clean;
    const row = (l, v, cls) => `<div class="wf ${cls || ''}"><span>${l}</span><b>${v}</b><i style="width:${Math.max(3, (Math.abs(v) / g) * 100)}%"></i></div>`;
    return `<div class="card"><h3>${t('fee_ex')}</h3>
      ${row(t('w_gross'), g, 'pos')}${row(t('w_plat'), plat, 'neg')}${row(t('w_comm') + ' (' + c + '%)', comm, 'neg')}${row(t('w_clean'), clean, 'neg')}${row(t('w_net'), net, 'net')}
      <p class="muted sm"><span class="tag">placeholder</span> ${t('fee_tbc')}</p></div>`.replace(/<b>(-?\d+(?:\.\d+)?)<\/b>/g, (m, v) => `<b>${EV.eur(Number(v))}</b>`);
  }

  function faqBlock() {
    const items = EV.FAQ.map((f, i) => `<details ${i === 0 ? 'open' : ''}><summary>${esc(f.q[EV.lang()])}</summary><p>${esc(f.a[EV.lang()])}</p></details>`).join('');
    const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: EV.FAQ.map((f) => ({ '@type': 'Question', name: f.q.en, acceptedAnswer: { '@type': 'Answer', text: f.a.en } })) };
    return `<div class="faq">${items}</div><script type="application/ld+json">${JSON.stringify(ld)}</script>`;
  }

  function formBlock() {
    const f = EV.form, d = f.data;
    if (f.done) {
      const l = f.done;
      const msg = encodeURIComponent((EV.lang() === 'nl' ? 'Hallo Job, ik heb zojuist een aanvraag gedaan voor ' : 'Hello Job, I just sent an enquiry about ') + (l.bedrooms + ' bed villa in ' + EV.TOWNS[l.town].name));
      return `<div class="card done"><h3>${t('done_h')}</h3><p>${t('done_p')}</p>
        <a class="btn" target="_blank" rel="noopener" href="https://wa.me/${EV.CONTACT.wa}?text=${msg}">${t('done_wa')}</a>
        <p class="muted sm">Demo: this enquiry is now in the <a href="#/console/pipeline">Manager console</a>, scored <b>${l.score}</b> (${EV.heat(l.score)}).</p></div>`;
    }
    const step = f.step;
    const dots = [t('s_you'), t('s_villa'), t('s_plan')].map((s, i) => `<li class="${i === step ? 'on' : i < step ? 'ok' : ''}">${s}</li>`).join('');
    let body = '';
    if (step === 0) body = `
      <label>${t('f_name')}<input data-in="fd" name="name" value="${esc(d.name || '')}" required></label>
      <label>${t('f_email')}<input type="email" data-in="fd" name="email" value="${esc(d.email || '')}" required></label>
      <label>${t('f_phone')}<input data-in="fd" name="phone" value="${esc(d.phone || '')}"></label>`;
    if (step === 1) body = `
      <label>${t('f_town')}<select data-in="fd" name="town">${Object.keys(EV.TOWNS).map((k) => `<option value="${k}" ${d.town === k ? 'selected' : ''}>${EV.TOWNS[k].name}</option>`).join('')}<option value="other" ${d.town === 'other' ? 'selected' : ''}>Other</option></select></label>
      <label>${t('f_bed')}: <b id="fbv">${d.bedrooms}</b><input type="range" min="1" max="10" value="${d.bedrooms}" data-in="fd" name="bedrooms"></label>
      <label class="chk"><input type="checkbox" data-in="fd" name="pool" ${d.pool ? 'checked' : ''}> ${t('f_pool')}</label>
      <label class="chk"><input type="checkbox" data-in="fd" name="sea" ${d.sea ? 'checked' : ''}> ${t('f_sea')}</label>
      <label>${t('f_lic')}<select data-in="fd" name="licence"><option value="yes" ${d.licence === 'yes' ? 'selected' : ''}>${t('lic_yes')}</option><option value="progress" ${d.licence === 'progress' ? 'selected' : ''}>${t('lic_prog')}</option><option value="no" ${d.licence === 'no' ? 'selected' : ''}>${t('lic_no')}</option></select></label>`;
    if (step === 2) body = `
      <label class="chk"><input type="checkbox" data-in="fd" name="currentManager" ${d.currentManager ? 'checked' : ''}> ${t('f_mgr')}</label>
      <fieldset><legend>${t('f_plat')}</legend>${['Airbnb', 'Booking.com', 'Vrbo', 'Own website'].map((p) => `<label class="chk inl"><input type="checkbox" data-in="fplat" value="${p}" ${d.platforms.includes(p) ? 'checked' : ''}> ${p}</label>`).join('')}</fieldset>
      <label>${t('f_start')}<select data-in="fd" name="start"><option value="asap" ${d.start === 'asap' ? 'selected' : ''}>${t('st_asap')}</option><option value="3m" ${d.start === '3m' ? 'selected' : ''}>${t('st_3m')}</option><option value="6m" ${d.start === '6m' ? 'selected' : ''}>${t('st_6m')}</option></select></label>
      <label>${t('f_msg')}<textarea rows="3" data-in="fd" name="message">${esc(d.message || '')}</textarea></label>`;
    return `<form class="card form" data-submit="formNext" id="enquiry"><ol class="steps">${dots}</ol>${body}
      <div class="row">${step > 0 ? `<button type="button" class="btn ghost" data-act="formBack">${t('back')}</button>` : '<span></span>'}<button class="btn">${step < 2 ? t('next') : t('send')}</button></div></form>`;
  }
  EV.inputs.fd = (el) => {
    const d = EV.form.data;
    d[el.name] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? Number(el.value) : el.value;
    if (el.name === 'bedrooms') document.getElementById('fbv').textContent = d.bedrooms;
  };
  EV.inputs.fplat = (el) => {
    const p = EV.form.data.platforms;
    const i = p.indexOf(el.value);
    if (el.checked && i < 0) p.push(el.value);
    if (!el.checked && i >= 0) p.splice(i, 1);
  };
  EV.actions.formBack = () => { EV.form.step--; document.getElementById('enquiry').outerHTML = formBlock(); };
  EV.actions.formNext = () => {
    const f = EV.form;
    if (f.step < 2) { f.step++; document.getElementById('enquiry').outerHTML = formBlock(); document.getElementById('enquiry').scrollIntoView({ block: 'center' }); return; }
    const d = f.data;
    const lead = Object.assign({ id: EV.uid('l'), lang: EV.lang(), source: 'Website', status: 'new', notes: [], createdAt: Date.now() }, d);
    lead.bedrooms = Number(lead.bedrooms);
    lead.score = EV.score(lead);
    const e = EV.estimate({ town: EV.TOWNS[lead.town] ? lead.town : 'budens', bedrooms: lead.bedrooms, pool: lead.pool, sea: lead.sea });
    lead.est = { gross: e.gross, net: e.net };
    lead.log = [{ t: Date.now(), text: 'Enquiry received via website (' + EV.lang().toUpperCase() + ')' }, { t: Date.now(), text: 'Auto-reply drafted, lead scored ' + lead.score }];
    EV.state.leads.unshift(lead);
    EV.save();
    f.done = lead;
    document.getElementById('enquiry').outerHTML = formBlock();
    EV.toast('Enquiry added to the Manager console');
  };
  EV.actions.estToForm = () => {
    Object.assign(EV.form.data, { town: EV.est.town, bedrooms: EV.est.bedrooms, pool: EV.est.pool, sea: EV.est.sea });
    EV.form.step = 0; EV.form.done = null;
    document.getElementById('enquiry').outerHTML = formBlock();
    document.getElementById('enquiry').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  EV.actions.scroll = (el) => { const x = document.getElementById(el.dataset.to); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  function townCards() {
    return Object.keys(EV.TOWNS).map((k) => {
      const tw = EV.TOWNS[k];
      const e = EV.estimate({ town: k, bedrooms: 4, pool: true, sea: false });
      return `<a class="card town" href="#/owners/${k}"><h3>${tw.name}</h3><p>${esc(tw.blurb[EV.lang()])}</p><div class="muted sm">4-bed with pool, indicative net</div><b class="big">${EV.eur(e.net)}</b><span class="lnk">${t('towns_cta')} →</span></a>`;
    }).join('');
  }

  function home() {
    const steps = [1, 2, 3].map((i) => `<div class="step"><span class="n">${i}</span><h3>${t('step' + i)}</h3><p>${t('step' + i + 'd')}</p></div>`).join('');
    return `
    <section class="hero"><div class="wrap hero-g">
      <div><span class="eyebrow">Ferragudo · Budens · Lagoa</span><h1>${t('hero_h')}</h1><p class="lead">${t('hero_p')}</p>
        <div class="row l"><button class="btn" data-act="scroll" data-to="estimator">${t('cta_est')}</button><button class="btn ghost" data-act="scroll" data-to="enquiry">${t('cta_talk')}</button></div></div>
      <div class="trust">
        <div><b>${t('trust1')}</b><span>${t('trust1d')}</span></div>
        <div><b>${t('trust2')}</b><span>${t('trust2d')}</span></div>
        <div><b>${t('trust3')}</b><span>${t('trust3d')}</span></div></div>
    </div></section>
    <section class="wrap sec"><h2>${t('how_h')}</h2><div class="steps3">${steps}</div></section>
    <section class="wrap sec"><h2>${t('est_h')}</h2><p class="muted">${t('est_p')}</p>${estimatorBlock()}
      <div class="row l"><button class="btn" data-act="estToForm">${t('cta_talk')} →</button></div></section>
    <section class="wrap sec two"><div><h2>${t('fee_h')}</h2><p class="muted">${t('fee_p')}</p></div>${feeBlock()}</section>
    <section class="wrap sec"><h2>${t('towns_h')}</h2><div class="g3">${townCards()}</div></section>
    <section class="wrap sec two"><div><h2>${t('portal_h')}</h2><p class="muted">${t('portal_p')}</p>
      <div class="row l"><a class="btn" href="#/portal">${t('portal_cta')}</a><a class="btn ghost" href="#/statement/o1/2026-08">${t('stmt_cta')}</a></div></div>
      <div class="card mock"><div class="mh"><i></i><i></i><i></i></div><div class="kpis"><div class="kpi"><span>2026 gross</span><b>${EV.eur(ownerTotals('o1').gross)}</b></div><div class="kpi"><span>Occupancy</span><b>${ownerTotals('o1').occ.toFixed(0)}%</b></div></div>
      ${EV.bars(ownerTotals('o1').monthly, EV.MONTHS, { h: 130, fmt: EV.eur, label: 'sample' })}<p class="muted sm">Sample data</p></div></section>
    <section class="wrap sec"><h2>${t('faq_h')}</h2>${faqBlock()}</section>
    <section class="wrap sec narrow"><h2>${t('form_h')}</h2><p class="muted">${t('form_p')}</p>${formBlock()}</section>`;
  }

  function town(p) {
    const k = p.town, tw = EV.TOWNS[k];
    if (!tw) return '<section class="wrap sec"><h1>Not found</h1></section>';
    EV.est.town = k;
    const sample = [2, 4, 6].map((b) => { const e = EV.estimate({ town: k, bedrooms: b, pool: true, sea: false }); return `<tr><td>${b} bedrooms</td><td>${EV.eur(e.gross)}</td><td>${EV.eur(e.net)}</td><td>${e.occ.toFixed(0)}%</td></tr>`; }).join('');
    return `<section class="hero small"><div class="wrap"><a href="#/" class="lnk">← ${t('nav_owner')}</a><span class="eyebrow">${t('towns_cta')}</span><h1>Renting out a villa in ${tw.name}</h1><p class="lead">${esc(tw.blurb[EV.lang()])}</p></div></section>
    <section class="wrap sec"><h2>What a ${tw.name} villa could earn</h2><p class="muted">${t('est_p')}</p>${estimatorBlock()}
    <table class="tbl"><thead><tr><th>With private pool</th><th>Gross / year</th><th>Net to owner</th><th>Occupancy</th></tr></thead><tbody>${sample}</tbody></table></section>
    <section class="wrap sec two"><div><h2>${t('fee_h')}</h2></div>${feeBlock()}</section>
    <section class="wrap sec"><h2>${t('faq_h')}</h2>${faqBlock()}</section>
    <section class="wrap sec narrow"><h2>${t('form_h')}</h2>${(EV.form.data.town = k, '')}${formBlock()}</section>`;
  }

  function ownerTotals(id) {
    const monthly = new Array(12).fill(0);
    let nights = 0, gross = 0;
    EV.state.bookings.filter((b) => b.ownerId === id && b.ci.startsWith('2026')).forEach((b) => { monthly[Number(b.ci.slice(5, 7)) - 1] += b.total; gross += b.total; nights += b.nights; });
    return { monthly, gross, nights, occ: (nights / 365) * 100 };
  }
  EV.ownerTotals = ownerTotals;

  EV.route('/', home);
  EV.route('/owners/:town', town);
})();
