/* Data, estimator model, sample data seed */
(function () {
  const EV = window.EV;

  EV.CONTACT = { phone: '+31 6 41440231', wa: '31641440231', email: 'info@excellentvillas.com' };

  EV.TOWNS = {
    ferragudo: {
      name: 'Ferragudo', mult: 1.08,
      blurb: {
        en: 'A fishing village at the mouth of the Arade river, with harbour views towards Portimão and a short walk to Praia Grande, Praia da Angrinha and Praia dos Caneiros.',
        nl: 'Een vissersdorp aan de monding van de Arade, met uitzicht op de haven van Portimão en op loopafstand van Praia Grande, Praia da Angrinha en Praia dos Caneiros.'
      }
    },
    budens: {
      name: 'Budens', mult: 1.0,
      blurb: {
        en: 'A quiet village in the western Algarve, west of Lagos, close to the wilder beaches of the Costa Vicentina.',
        nl: 'Een rustig dorp in de westelijke Algarve, ten westen van Lagos, vlak bij de wildere stranden van de Costa Vicentina.'
      }
    },
    lagoa: {
      name: 'Lagoa', mult: 0.97,
      blurb: {
        en: 'A central Algarve town between Carvoeiro, Ferragudo and Portimão, with easy access to beaches, golf and the motorway.',
        nl: 'Een stad in de centrale Algarve tussen Carvoeiro, Ferragudo en Portimão, met goede bereikbaarheid van stranden, golf en de snelweg.'
      }
    }
  };

  /* Illustrative seasonality (assumption, calibrate with real data). */
  EV.SEASON = {
    adr: [0.70, 0.70, 0.75, 0.90, 1.00, 1.10, 1.30, 1.45, 1.15, 0.90, 0.72, 0.80],
    occ: [20, 22, 30, 45, 58, 72, 88, 92, 75, 50, 25, 35]
  };
  /* Anchored on the nightly rates shown on excellentvillas.com (about 215 to 475 per night, 2 to 8 bedrooms). */
  EV.baseAdr = (bedrooms, town, pool, sea) => {
    const s = EV.state.settings;
    let a = (100 + 47 * bedrooms) * (EV.TOWNS[town] ? EV.TOWNS[town].mult : 1);
    if (pool) a *= 1.12;
    if (sea) a *= 1.08;
    return a * (1 + (s.adrCal || 0) / 100);
  };
  EV.estimate = (o) => {
    const s = EV.state.settings;
    const comm = o.commission != null ? o.commission : s.commission;
    const occAdj = o.occAdj || 0;
    const base = EV.baseAdr(o.bedrooms, o.town, o.pool, o.sea);
    const months = EV.SEASON.adr.map((m, i) => {
      const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][i];
      const occ = Math.max(5, Math.min(97, EV.SEASON.occ[i] + occAdj));
      const adr = base * m;
      const nights = (days * occ) / 100;
      return { adr, occ, nights, gross: adr * nights };
    });
    const gross = months.reduce((a, m) => a + m.gross, 0);
    const nights = months.reduce((a, m) => a + m.nights, 0);
    const platform = gross * 0.08; /* blended channel fee assumption */
    const commission = gross * (comm / 100);
    const cleaning = (nights / 6.5) * s.cleaning;
    const net = gross - platform - commission - cleaning;
    return { months, gross, nights, occ: (nights / 365) * 100, platform, commission, cleaning, net, comm, low: net * 0.85, high: net * 1.15 };
  };
  EV.score = (l) => {
    let n = 0;
    if (l.licence === 'yes') n += 20; else if (l.licence === 'progress') n += 10;
    if (l.bedrooms >= 4) n += 20; else if (l.bedrooms >= 3) n += 10;
    if (l.pool) n += 10;
    if (EV.TOWNS[l.town]) n += 20;
    if (l.start === 'asap') n += 20; else if (l.start === '3m') n += 12;
    if (!l.currentManager) n += 10;
    return Math.min(100, n);
  };
  EV.heat = (n) => (n >= 70 ? 'hot' : n >= 45 ? 'warm' : 'cold');

  /* ---------- i18n dictionary (Dutch needs a native check) ---------- */
  EV.I18N = {
    nav_owner: { en: 'For villa owners', nl: 'Voor villa-eigenaren' },
    nav_portal: { en: 'Owner portal', nl: 'Eigenarenportaal' },
    nav_console: { en: 'Manager console', nl: 'Beheerconsole' },
    hero_h: { en: 'Find out what your Algarve villa could earn', nl: 'Ontdek wat uw villa in de Algarve kan opbrengen' },
    hero_p: { en: 'Premium guests, one personal contact and a clear fee. Get an estimate in under a minute, then talk to us without obligation.', nl: 'Premium gasten, één persoonlijk aanspreekpunt en een duidelijk tarief. Ontvang in een minuut een schatting en praat vrijblijvend met ons.' },
    cta_est: { en: 'Estimate my income', nl: 'Bereken mijn inkomsten' },
    cta_talk: { en: 'Talk to us', nl: 'Neem contact op' },
    trust1: { en: 'No cure, no pay', nl: 'Geen resultaat, geen kosten' },
    trust1d: { en: 'Commission only on completed rentals', nl: 'Alleen commissie op afgeronde verhuur' },
    trust2: { en: 'One personal contact', nl: 'Eén persoonlijk aanspreekpunt' },
    trust2d: { en: 'You are involved in key decisions', nl: 'U beslist mee over belangrijke zaken' },
    trust3: { en: 'Rated Excellent on Google', nl: 'Uitstekend beoordeeld op Google' },
    trust3d: { en: 'Based on 8 Google reviews', nl: 'Gebaseerd op 8 Google-reviews' },
    how_h: { en: 'How it works', nl: 'Zo werkt het' },
    step1: { en: 'Introduction', nl: 'Kennismaking' },
    step1d: { en: 'We review location, facilities and style and discuss your wishes.', nl: 'We bekijken locatie, voorzieningen en stijl en bespreken uw wensen.' },
    step2: { en: 'Presentation & marketing', nl: 'Presentatie & marketing' },
    step2d: { en: 'Professional photography and descriptions if needed, then your villa joins the collection.', nl: 'Professionele foto\'s en teksten indien nodig, daarna sluit uw villa aan bij de collectie.' },
    step3: { en: 'Rental & management', nl: 'Verhuur & beheer' },
    step3d: { en: 'Bookings, guest service, cleaning and deposit handling.', nl: 'Boekingen, gastenservice, schoonmaak en afhandeling van borg.' },
    est_h: { en: 'Income estimator', nl: 'Inkomstenschatter' },
    est_p: { en: 'An indicative range based on your villa. Adjust occupancy to see best and worst cases.', nl: 'Een indicatieve bandbreedte voor uw villa. Pas de bezetting aan voor beste en slechtste scenario.' },
    f_town: { en: 'Town', nl: 'Plaats' },
    f_bed: { en: 'Bedrooms', nl: 'Slaapkamers' },
    f_pool: { en: 'Private pool', nl: 'Privézwembad' },
    f_sea: { en: 'Sea or harbour view', nl: 'Zee- of havenzicht' },
    f_occ: { en: 'Occupancy vs typical', nl: 'Bezetting t.o.v. gemiddeld' },
    r_gross: { en: 'Gross rental income', nl: 'Bruto huurinkomsten' },
    r_net: { en: 'Estimated net to you', nl: 'Geschat netto voor u' },
    r_occ: { en: 'Occupancy', nl: 'Bezetting' },
    r_nights: { en: 'Nights booked', nl: 'Geboekte nachten' },
    r_range: { en: 'Likely range', nl: 'Waarschijnlijke bandbreedte' },
    r_note: { en: 'Illustrative model, not a guarantee. Real figures depend on your villa, season and rates.', nl: 'Illustratief model, geen garantie. Werkelijke cijfers hangen af van uw villa, seizoen en tarieven.' },
    fee_h: { en: 'Fees, explained', nl: 'Tarieven, uitgelegd' },
    fee_p: { en: 'See exactly where a booking goes before you decide.', nl: 'Zie precies waar een boeking naartoe gaat voordat u beslist.' },
    fee_ex: { en: 'Example: €10,000 of bookings', nl: 'Voorbeeld: €10.000 aan boekingen' },
    w_gross: { en: 'Guest bookings', nl: 'Boekingen van gasten' },
    w_plat: { en: 'Platform fees (blended)', nl: 'Platformkosten (gemiddeld)' },
    w_comm: { en: 'Management commission', nl: 'Beheercommissie' },
    w_clean: { en: 'Cleaning & laundry', nl: 'Schoonmaak & wasserij' },
    w_net: { en: 'Paid out to you', nl: 'Uitbetaald aan u' },
    fee_tbc: { en: 'Demo placeholder rate. Excellent Villas sets the real figures.', nl: 'Voorbeeldtarief voor de demo. Excellent Villas bepaalt de echte bedragen.' },
    towns_h: { en: 'Where we rent', nl: 'Waar wij verhuren' },
    towns_cta: { en: 'Owner guide', nl: 'Gids voor eigenaren' },
    faq_h: { en: 'Questions owners ask', nl: 'Vragen van eigenaren' },
    portal_h: { en: 'Your numbers, any time', nl: 'Uw cijfers, altijd inzichtelijk' },
    portal_p: { en: 'Owners get a private portal with calendar, bookings, monthly statements and maintenance requests.', nl: 'Eigenaren krijgen een privéportaal met agenda, boekingen, maandafrekeningen en onderhoudsverzoeken.' },
    portal_cta: { en: 'Open the owner portal demo', nl: 'Open de demo van het portaal' },
    stmt_cta: { en: 'See a sample statement', nl: 'Bekijk een voorbeeldafrekening' },
    form_h: { en: 'Tell us about your villa', nl: 'Vertel ons over uw villa' },
    form_p: { en: 'Takes two minutes. We reply personally, usually within one working day.', nl: 'Kost twee minuten. We reageren persoonlijk, meestal binnen één werkdag.' },
    s_you: { en: 'About you', nl: 'Over u' },
    s_villa: { en: 'Your villa', nl: 'Uw villa' },
    s_plan: { en: 'Your plans', nl: 'Uw plannen' },
    f_name: { en: 'Your name', nl: 'Uw naam' },
    f_email: { en: 'Email', nl: 'E-mail' },
    f_phone: { en: 'Phone / WhatsApp', nl: 'Telefoon / WhatsApp' },
    f_lic: { en: 'Tourist licence (AL)', nl: 'Toeristenlicentie (AL)' },
    lic_yes: { en: 'Yes, I have one', nl: 'Ja, aanwezig' },
    lic_prog: { en: 'In progress', nl: 'In aanvraag' },
    lic_no: { en: 'Not yet', nl: 'Nog niet' },
    f_mgr: { en: 'Currently managed by someone else', nl: 'Wordt nu door iemand anders beheerd' },
    f_plat: { en: 'Where is it listed today?', nl: 'Waar staat de villa nu aangeboden?' },
    f_start: { en: 'When would you like to start?', nl: 'Wanneer wilt u starten?' },
    st_asap: { en: 'As soon as possible', nl: 'Zo snel mogelijk' },
    st_3m: { en: 'Within 3 months', nl: 'Binnen 3 maanden' },
    st_6m: { en: 'Later, just exploring', nl: 'Later, ik oriënteer me' },
    f_msg: { en: 'Anything else we should know?', nl: 'Is er nog iets dat we moeten weten?' },
    next: { en: 'Next', nl: 'Volgende' },
    back: { en: 'Back', nl: 'Terug' },
    send: { en: 'Send enquiry', nl: 'Verstuur aanvraag' },
    done_h: { en: 'Thank you, we have your enquiry', nl: 'Bedankt, we hebben uw aanvraag ontvangen' },
    done_p: { en: 'Job will reply personally. If you prefer, message us on WhatsApp right now.', nl: 'Job reageert persoonlijk. Liever direct contact? Stuur ons een WhatsApp-bericht.' },
    done_wa: { en: 'Open WhatsApp', nl: 'Open WhatsApp' }
  };

  EV.FAQ = [
    { q: { en: 'How much does management cost?', nl: 'Wat kost het beheer?' }, a: { en: 'Commission is charged only on completed rentals (no cure, no pay). The exact percentage is set by Excellent Villas and shown in the fee section above, together with what is and is not included.', nl: 'Commissie wordt alleen berekend over afgeronde verhuur (geen resultaat, geen kosten). Het exacte percentage bepaalt Excellent Villas en staat in het tarievenoverzicht hierboven, inclusief wat wel en niet is inbegrepen.' } },
    { q: { en: 'Do I need a tourist licence (AL)?', nl: 'Heb ik een toeristenlicentie (AL) nodig?' }, a: { en: 'Yes, short-term rental in Portugal requires an Alojamento Local licence. If you do not have one yet, tell us in the form and we will explain the next steps.', nl: 'Ja, kortetermijnverhuur in Portugal vereist een Alojamento Local-licentie. Heeft u die nog niet, geef dat aan in het formulier, dan leggen we de vervolgstappen uit.' } },
    { q: { en: 'Which guests will stay in my villa?', nl: 'Welke gasten verblijven in mijn villa?' }, a: { en: 'We focus on high-end travellers and screen out groups and young, party-oriented guests.', nl: 'We richten ons op de hogere doelgroep en weren groepen en jonge feestgangers.' } },
    { q: { en: 'Can I still use my villa myself?', nl: 'Kan ik zelf nog gebruik maken van mijn villa?' }, a: { en: 'Yes. Block your own dates in the owner portal calendar and they are removed from availability.', nl: 'Ja. Blokkeer uw eigen data in de agenda van het eigenarenportaal en ze verdwijnen uit de beschikbaarheid.' } },
    { q: { en: 'How and when do I get paid?', nl: 'Hoe en wanneer word ik uitbetaald?' }, a: { en: 'You receive a monthly statement showing every booking, fees and costs, with the net payout. Payout timing is agreed in your management agreement.', nl: 'U ontvangt maandelijks een afrekening met elke boeking, kosten en de netto uitbetaling. De uitbetalingstermijn legt u vast in de beheerovereenkomst.' } },
    { q: { en: 'What if I want to stop?', nl: 'Wat als ik wil stoppen?' }, a: { en: 'Notice period and exit terms are written into the agreement, so there are no surprises. Ask us for the standard terms.', nl: 'Opzegtermijn en uitstapvoorwaarden staan in de overeenkomst, zodat er geen verrassingen zijn. Vraag ons om de standaardvoorwaarden.' } }
  ];

  /* ---------- sample data ---------- */
  const GUESTS = ['Van der Berg', 'Smith', 'Müller', 'Dubois', 'Jansen', 'Wilson', 'Schmidt', 'Martin', 'De Boer', 'Taylor', 'Hoffmann', 'Bakker', 'Clarke', 'Visser', 'Brown'];
  const CHANNELS = [['Direct', 0], ['Airbnb', 3], ['Booking.com', 15], ['Vrbo', 5]];
  EV.CHANNEL_FEE = { Direct: 0, Airbnb: 3, 'Booking.com': 15, Vrbo: 5 };

  const OWNERS = [
    { id: 'o1', name: 'Marieke & Daan de Vries', villa: 'Villa Sol', town: 'ferragudo', bedrooms: 5, pool: true, sea: true, seed: 11, lang: 'nl', email: 'marieke@example.com' },
    { id: 'o2', name: 'Tom & Helen Carter', villa: 'Casa Maré', town: 'budens', bedrooms: 4, pool: true, sea: false, seed: 23, lang: 'en', email: 'tom@example.com' },
    { id: 'o3', name: 'Pieter Jansen', villa: 'Quinta Azul', town: 'lagoa', bedrooms: 6, pool: true, sea: false, seed: 37, lang: 'nl', email: 'pieter@example.com' }
  ];

  function genBookings(o) {
    const r = EV.rng(o.seed);
    const out = [];
    let d = new Date(2026, 0, 1);
    const end = new Date(2027, 5, 30);
    const today = EV.iso(new Date());
    const base = (100 + 47 * o.bedrooms) * EV.TOWNS[o.town].mult * (o.pool ? 1.12 : 1) * (o.sea ? 1.08 : 1);
    let n = 0;
    while (d <= end) {
      const m = d.getMonth();
      const occ = EV.SEASON.occ[m] / 100;
      const L = 6.5, g = 1.5;
      const p = Math.min(1, 1 / Math.max(1, L / occ - L - g));
      if (r() < p) {
        const nights = 3 + Math.floor(r() * 8);
        const ci = new Date(d);
        const co = EV.addDays(ci, nights);
        const adr = base * EV.SEASON.adr[m] * (0.92 + r() * 0.16);
        const cr = r(); const ch = cr < 0.3 ? 'Direct' : cr < 0.62 ? 'Airbnb' : cr < 0.88 ? 'Booking.com' : 'Vrbo';
        out.push({ id: o.id + '-b' + ++n, ownerId: o.id, ci: EV.iso(ci), co: EV.iso(co), nights, guest: GUESTS[Math.floor(r() * GUESTS.length)], guests: 2 + Math.floor(r() * (o.bedrooms * 2 - 1)), channel: ch, total: Math.round(adr * nights), status: EV.iso(co) < today ? 'completed' : 'confirmed' });
        d = EV.addDays(co, 1 + Math.floor(r() * 2));
      } else d = EV.addDays(d, 1);
    }
    return out;
  }

  EV.seed = () => {
    const now = Date.now();
    const day = 86400000;
    const L = (o) => Object.assign({ id: EV.uid('l'), lang: 'en', pool: true, sea: false, licence: 'yes', platforms: [], currentManager: false, start: '3m', message: '', source: 'Website', status: 'new', notes: [], log: [] }, o);
    const leads = [
      L({ name: 'Anna Visser', email: 'anna@example.com', phone: '+31 6 12345678', lang: 'nl', town: 'ferragudo', bedrooms: 5, sea: true, start: 'asap', platforms: ['Airbnb'], message: 'Wij zoeken beheer voor onze villa vanaf het voorjaar.', source: 'Google search', status: 'new', createdAt: now - 3 * 3600000 }),
      L({ name: 'James Whitfield', email: 'james@example.com', phone: '+44 7700 900123', town: 'budens', bedrooms: 4, start: 'asap', source: 'Instagram', status: 'new', createdAt: now - 1 * day }),
      L({ name: 'Sofie Peeters', email: 'sofie@example.com', phone: '+32 470 12 34 56', lang: 'nl', town: 'lagoa', bedrooms: 3, pool: false, licence: 'progress', start: '3m', source: 'Referral', status: 'contacted', createdAt: now - 4 * day }),
      L({ name: 'Klaus Weber', email: 'klaus@example.com', phone: '+49 151 2345678', town: 'ferragudo', bedrooms: 6, sea: true, start: 'asap', currentManager: true, platforms: ['Booking.com', 'Airbnb'], source: 'Google search', status: 'visit', createdAt: now - 8 * day }),
      L({ name: 'Emma Clarke', email: 'emma@example.com', phone: '+44 7700 900456', town: 'lagoa', bedrooms: 5, start: '3m', source: 'Website', status: 'proposal', createdAt: now - 12 * day }),
      L({ name: 'Rob & Susan Porter', email: 'rob@example.com', phone: '+44 7700 900789', town: 'budens', bedrooms: 4, start: 'asap', source: 'Referral', status: 'signed', createdAt: now - 20 * day }),
      L({ name: 'Mark Bakker', email: 'mark@example.com', phone: '+31 6 87654321', lang: 'nl', town: 'ferragudo', bedrooms: 2, pool: false, licence: 'no', start: '6m', source: 'Instagram', status: 'new', createdAt: now - 2 * day }),
      L({ name: 'Claire Dubois', email: 'claire@example.com', phone: '+33 6 12 34 56 78', town: 'lagoa', bedrooms: 4, start: '3m', source: 'Google search', status: 'contacted', createdAt: now - 6 * day }),
      L({ name: 'Henk de Groot', email: 'henk@example.com', phone: '+31 6 11223344', lang: 'nl', town: 'budens', bedrooms: 3, start: '6m', source: 'Website', status: 'lost', createdAt: now - 25 * day }),
      L({ name: 'Lucy Hammond', email: 'lucy@example.com', phone: '+44 7700 900321', town: 'ferragudo', bedrooms: 4, sea: true, start: 'asap', source: 'Website', status: 'contacted', createdAt: now - 5 * day })
    ];
    leads.forEach((l) => {
      l.score = EV.score(l);
      l.est = (() => { const e = EV.estimate_seed(l); return { gross: e.gross, net: e.net }; })();
      l.log = [{ t: l.createdAt, text: 'Enquiry received via ' + l.source }];
    });
    const bookings = [];
    OWNERS.forEach((o) => bookings.push(...genBookings(o)));
    return {
      lang: 'en',
      settings: { commission: 20, cleaning: 95, adrCal: 0, whatsapp: EV.CONTACT.wa, notify: EV.CONTACT.email },
      leads, owners: OWNERS.map((o) => Object.assign({}, o)), bookings, blocks: [], requests: [
        { id: 'r1', ownerId: 'o2', cat: 'Pool', urgency: 'normal', text: 'Pool pump makes a rattling noise.', status: 'progress', createdAt: now - 3 * day },
        { id: 'r2', ownerId: 'o1', cat: 'Garden', urgency: 'low', text: 'Please trim the olive trees before spring.', status: 'open', createdAt: now - 1 * day }
      ],
      portalOwner: null
    };
  };
  /* estimate for seed uses default settings before state exists */
  EV.estimate_seed = (l) => {
    const keep = EV.state;
    EV.state = { settings: { commission: 20, cleaning: 95, adrCal: 0 } };
    const e = EV.estimate({ town: l.town, bedrooms: l.bedrooms, pool: l.pool, sea: l.sea });
    EV.state = keep;
    return e;
  };

  /* ---------- statements ---------- */
  EV.statement = (ownerId, ym) => {
    const s = EV.state.settings;
    const bks = EV.state.bookings.filter((b) => b.ownerId === ownerId && b.ci.slice(0, 7) === ym);
    const gross = bks.reduce((a, b) => a + b.total, 0);
    const platform = bks.reduce((a, b) => a + (b.total * (EV.CHANNEL_FEE[b.channel] || 0)) / 100, 0);
    const commission = gross * (s.commission / 100);
    const cleaning = bks.length * s.cleaning;
    const r = EV.rng(ownerId.charCodeAt(1) * 100 + Number(ym.slice(5)) + Number(ym.slice(2, 4)));
    const exp = [];
    if (bks.length) { exp.push(['Pool service', 85]); exp.push(['Garden care', 60]); if (r() > 0.6) exp.push(['Minor repair (sample)', Math.round(40 + r() * 140)]); }
    const expenses = exp.reduce((a, e) => a + e[1], 0);
    return { bks, gross, platform, commission, cleaning, exp, expenses, net: gross - platform - commission - cleaning - expenses };
  };

  EV.state = EV.load() || EV.seed();
  EV.save();
})();
