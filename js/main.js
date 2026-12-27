(() => {
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  const press = (buttons, active) => buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === active)));

  // Menu on phones
  const menu = $('.menu'), nav = $('#nav');
  const small = matchMedia('(max-width: 760px)');
  const showMenu = () => { menu.hidden = !small.matches; };
  const setMenu = (open) => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); };
  showMenu();
  small.addEventListener('change', () => { setMenu(false); showMenu(); });
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
  });

  // Current section in the nav
  const links = $$('#nav a');
  const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => a.hash === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }), { rootMargin: '-40% 0px -59%' });
  $$('main > section').forEach((s) => spy.observe(s));

  // Scroll reveals. Only content below the first screen is ever hidden.
  if (!still) {
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8%' });
    $$('main > section:not(.hero) > *').forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('reveal'); seen.observe(el); }
    });
  }
  document.addEventListener('visibilitychange', () => document.body.classList.toggle('asleep', document.hidden));

  // Provider failover
  const fo = $('#failover'), foBtn = $('#fo-btn'), foMsg = $('#fo-msg');
  let foTimer;
  foBtn.addEventListener('click', () => {
    clearTimeout(foTimer);
    if (fo.dataset.state === 'up') {
      fo.dataset.state = 'failing';
      foBtn.textContent = 'Bring the primary back';
      foMsg.textContent = 'The primary provider has stopped responding.';
      foTimer = setTimeout(() => {
        fo.dataset.state = 'down';
        foMsg.textContent = 'Requests now go to the backup provider, so the service keeps running.';
      }, 1100);
    } else {
      fo.dataset.state = 'up';
      foBtn.textContent = 'Take down the primary';
      foMsg.textContent = 'Requests are going to the primary provider.';
    }
  });

  // Results explorer. Figures come from the invoice-extraction-llm README.
  const RESULTS = {
    test: {
      base: [8, '0.77', 'With only two examples in the prompt, the base model almost never gets a whole invoice right.'],
      sft: [748, '0.93', 'On layouts the model had never seen, fine-tuning took the count from 8 to 748.'],
      dpo: [748, '0.93', 'DPO tied with SFT here. Its gain on the development set did not carry over.'],
    },
    dev: {
      base: [0, '0.74', 'The baseline got no invoice fully right on the development set.'],
      sft: [824, '0.98', 'SFT scored higher here than on the test set, where it got 748.'],
      dpo: [850, '0.99', 'DPO gained 26 invoices over SFT here. That gain did not carry over to the test set.'],
    },
  };
  const pick = { set: 'test', model: 'sft' };
  let field = null; // made when the explorer comes into view, to keep page load light
  function showResult() {
    const [n, f1, note] = RESULTS[pick.set][pick.model];
    $('#ex-n').textContent = n;
    $('#ex-f1').textContent = f1;
    $('#ex-note').textContent = note;
    if (field) field.light(n);
  }
  for (const key of ['set', 'model']) {
    const buttons = $$(`#explorer [data-${key}]`);
    buttons.forEach((b) => b.addEventListener('click', () => { pick[key] = b.dataset[key]; press(buttons, b); showResult(); }));
  }
  if (window.Galaxy) {
    const watch = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { field = Galaxy.scoreField($('#stars'), still); showResult(); watch.disconnect(); }
    }, { threshold: 0.3 });
    watch.observe($('#stars'));
  }

  // Noisy text to JSON
  const play = $('#ex-play'), marks = $$('#noisy [data-f]'), outs = $$('#json [data-o]');
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  play.addEventListener('click', async () => {
    play.disabled = true;
    outs.forEach((o) => o.classList.add('wait'));
    for (const [i, out] of outs.entries()) {
      marks.forEach((m) => m.classList.toggle('on', m.dataset.f === String(i)));
      await wait(still ? 250 : 450);
      outs.forEach((o) => o.classList.toggle('now', o === out));
      out.classList.remove('wait');
      await wait(still ? 250 : 450);
    }
    marks.forEach((m) => m.classList.remove('on'));
    outs.forEach((o) => o.classList.remove('now'));
    play.textContent = 'Play again';
    play.disabled = false;
    play.focus({ preventScroll: true });
  });

  // Skills filter
  const filters = $$('.filters button');
  filters.forEach((b) => b.addEventListener('click', () => {
    press(filters, b);
    $$('.skills > div').forEach((g) => { g.hidden = b.dataset.filter !== 'all' && g.dataset.group !== b.dataset.filter; });
  }));

  if (window.Galaxy) {
    const start = () => setTimeout(() => Galaxy.sky($('#sky'), still), 150);
    document.readyState === 'complete' ? start() : addEventListener('load', start);
  }
})();
