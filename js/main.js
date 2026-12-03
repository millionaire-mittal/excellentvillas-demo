(function () {
  const EV = window.EV;
  EV.afterRender = (path) => {
    const sec = path.startsWith('/portal') ? 'portal' : path.startsWith('/console') ? 'console' : path.startsWith('/offer') ? 'offer' : path.startsWith('/statement') ? 'x' : 'owner';
    document.querySelectorAll('#top [data-sec]').forEach((a) => a.classList.toggle('on', a.dataset.sec === sec));
    document.querySelectorAll('#top [data-lang]').forEach((b) => b.classList.toggle('on', b.dataset.lang === EV.lang()));
    const nav = { owner: 'nav_owner', portal: 'nav_portal', console: 'nav_console' };
    document.querySelectorAll('#top [data-sec]').forEach((a) => { if (nav[a.dataset.sec]) a.textContent = EV.t(nav[a.dataset.sec]); });
  };
  EV.actions.lang = (el) => { EV.state.lang = el.dataset.lang; EV.save(); EV.render(); };
  EV.render();
})();
