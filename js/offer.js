/* "What's included" page: scope, status, disclaimers */
(function () {
  const EV = window.EV;
  const live = [
    ['Income estimator', 'Owners enter town, bedrooms, pool and view and see gross income, net to owner and a likely range by month.', 'Owner website', '#/'],
    ['Fee explainer', 'A visual breakdown of where a booking goes (platform fees, commission, cleaning, payout). Driven by one commission setting.', 'Owner website', '#/'],
    ['Owner guides per town', 'A page for Ferragudo, Budens and Lagoa speaking to owners, with the estimator, fees, FAQ and form built in.', 'Owner website', '#/owners/ferragudo'],
    ['Owner FAQ with search markup', 'Answers to the questions owners ask, marked up so search engines and AI assistants can quote them.', 'Owner website', '#/'],
    ['Smart enquiry form', 'Three short steps capturing town, bedrooms, licence status, current platforms and start date, instead of Name / Email / Message.', 'Owner website', '#/'],
    ['English and Dutch', 'Every owner-facing page switches language. Replies to Dutch leads are drafted in Dutch.', 'Owner website', '#/'],
    ['Lead scoring and pipeline', 'Each enquiry is scored hot, warm or cold and lands in a drag-and-drop pipeline from New to Signed.', 'Manager console', '#/console/pipeline'],
    ['Reply drafts', 'Ready first-reply, documents and follow-up messages with the owner\'s estimate filled in. Copy, WhatsApp or email in one click.', 'Manager console', '#/console/pipeline'],
    ['Dashboard', 'New leads, hot leads, pipeline value, sources, towns and the managed portfolio at a glance.', 'Manager console', '#/console/dashboard'],
    ['Statement generator', 'Monthly owner statements built from bookings: platform fees, commission, cleaning, costs, net payout. Printable as PDF.', 'Manager console', '#/console/statements'],
    ['Requests inbox', 'Owner maintenance requests arrive here; status changes show in the owner\'s portal.', 'Manager console', '#/console/requests'],
    ['Settings', 'One place for commission, cleaning fee and estimator calibration. Everything updates together.', 'Manager console', '#/console/settings'],
    ['Owner portal', 'Overview, calendar (owners block their own stays), bookings with CSV export, statements, documents and maintenance requests.', 'Owner portal', '#/portal']
  ];
  const road = [
    ['Email notifications', 'New enquiry alerts to Job and an automatic acknowledgement to the owner.'],
    ['Real owner login', 'Email and one-time code sign-in, so each owner only sees their own villa.'],
    ['Secure document storage', 'Management agreement, licence and insurance stored and shared safely.'],
    ['Calendar sync', 'Two-way sync with Airbnb, Booking.com and Vrbo so availability is never double booked.'],
    ['Direct booking engine', 'Live availability and payments on excellentvillas.com for guests.'],
    ['Connect to the current WordPress site', 'Run as a subdomain (for example owners.excellentvillas.com) or embed the estimator and form in the existing owner page.'],
    ['Real figures', 'Replace sample data and placeholder rates with Excellent Villas\' actual commission, costs and booking history.']
  ];
  const disc = [
    'Private demo prepared by Codzo for Excellent Villas. It is not a live service.',
    'All owners, villas, guests, bookings, leads and statements are fictional sample data. Any resemblance to real people or properties is coincidental.',
    'The 20% commission, the cleaning fee, the 8% blended platform fee, and the seasonality and occupancy figures are placeholders chosen by Codzo. They are not Excellent Villas\' rates.',
    'Income figures are illustrative estimates, not a guarantee, forecast or financial advice. Real results depend on the villa, season, pricing, licensing and market conditions.',
    'In this demo nothing is sent: no emails, no messages, no payments. Enquiries, notes and settings live only in your own browser (local storage) and disappear if you clear it or press Reset demo data.',
    'There is no real sign-in. The owner portal lets you pick a sample owner so you can see the experience.',
    'Dutch text is a draft and needs review by a native speaker before any public use.',
    'Contact details, town names and the Google review summary come from the public excellentvillas.com website. Excellent Villas, Airbnb, Booking.com, Vrbo and Google are the property of their respective owners, and there is no affiliation or endorsement implied.',
    'Photography, logos and wording from the live site have not been copied. Final design and copy would be agreed with Excellent Villas.'
  ];
  const chips = { 'Owner website': 'site', 'Manager console': 'mgr', 'Owner portal': 'own' };

  EV.route('/offer', () => `
    <section class="hero small"><div class="wrap"><span class="eyebrow">What is included</span><h1>An owner-lead system, not just a page</h1>
      <p class="lead">Owners find Excellent Villas, see what they could earn, enquire, and later check their numbers. Job gets a pipeline, replies and statements. Everything below is clickable in this demo.</p></div></section>
    <section class="wrap sec"><h2>Working in this demo</h2><div class="g3 offer">${live.map((x) => `<a class="card ofr" href="${x[3]}"><span class="pill ${chips[x[2]]}">${x[2]}</span><h3>${x[0]}</h3><p>${x[1]}</p><span class="lnk">Try it →</span></a>`).join('')}</div></section>
    <section class="wrap sec"><h2>How it fits together</h2><div class="card flow"><div><b>1</b><span>Owner reads the guide for their town and uses the estimator</span></div><div><b>2</b><span>Smart form sends the enquiry with all the details</span></div><div><b>3</b><span>Lead is scored and appears in Job's pipeline with draft replies</span></div><div><b>4</b><span>Signed lead becomes an owner with portal access</span></div><div><b>5</b><span>Bookings feed the calendar, monthly statements and requests</span></div></div></section>
    <section class="wrap sec"><h2>Next phase (not built in this demo)</h2><div class="card">${road.map((r) => `<div class="li"><b>${r[0]}</b><span>${r[1]}</span><span class="pill">Phase 2</span></div>`).join('')}</div></section>
    <section class="wrap sec"><h2>Important notes and disclaimers</h2><div class="card disc"><ol>${disc.map((d) => `<li>${d}</li>`).join('')}</ol></div></section>`);
})();
