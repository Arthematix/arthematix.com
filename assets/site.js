// Moves between pages without reloading. Every page is still a normal page with
// its own address, so links, the back button and browsers without scripts work.
// Nothing here stores or sends anything about the visitor.
(() => {
  const root = document.documentElement;
  const app = document.getElementById('app');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 820px)');
  const EASE = 'cubic-bezier(.7, 0, .15, 1)';
  const MOVE = 1200;
  let here = location.pathname;
  let turn = 0;
  let cleanup = () => {};

  const jump = y => scrollTo({ top: y, behavior: 'instant' });
  const after = ms => new Promise(done => setTimeout(done, ms));

  /* Home: the page scrolls through empty steps, and the fixed stage shows the one in view. */
  function home(first) {
    const stage = app.querySelector('.stage');
    if (!stage) return () => {};
    const steps = [...app.querySelectorAll('.steps i')];
    const parts = [...stage.querySelectorAll('[data-step]')];
    const links = [...stage.querySelectorAll('[data-go]')];
    const products = stage.querySelector('.products');
    const tabs = [...app.querySelectorAll('.side nav a')];

    const show = now => {
      stage.dataset.now = now;
      products.inert = now === 0;
      for (const el of parts) {
        const at = +el.dataset.step;
        el.classList.toggle('on', at === now);
        el.classList.toggle('past', at < now);
        el.inert = at !== now;
      }
      for (const a of links) {
        if (+a.dataset.go === now) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }
      const tab = now === steps.length - 1 ? '#mission' : now ? '#products' : null;
      for (const a of tabs) {
        if (a.hash && a.hash === tab) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }
    };

    // Start on the right step straight away, so a moving image has somewhere to land.
    const start = Math.min(steps.length - 1, Math.max(0, Math.round(scrollY / steps[0].offsetHeight)));
    stage.classList.add('still');
    show(start);
    stage.getBoundingClientRect();
    if (first || start === 0) stage.classList.remove('still');
    else after(MOVE).then(() => stage.classList.remove('still'));

    const watch = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) show(steps.indexOf(e.target));
    }, { rootMargin: '-50% 0px -50% 0px' });
    steps.forEach(s => watch.observe(s));
    return () => watch.disconnect();
  }

  function rise() {
    const items = app.querySelectorAll('.rise');
    const watch = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); watch.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(i => watch.observe(i));
    return () => watch.disconnect();
  }

  function setUp(first) {
    const a = home(first), b = rise();
    cleanup = () => { a(); b(); };
  }

  /* Pages are fetched once and kept for this visit. */
  const pages = new Map();
  const load = path => {
    if (!pages.has(path)) {
      const page = fetch(path).then(r => { if (!r.ok) throw r; return r.text(); });
      page.catch(() => pages.delete(path));
      pages.set(path, page);
    }
    return pages.get(path);
  };

  const seen = el => {
    const r = el.getBoundingClientRect();
    return r.width && r.bottom > 0 && r.top < innerHeight ? r : null;
  };

  // A normal page load. On Back and Forward the address has already changed.
  const leaveFor = (url, push) => push ? location.assign(url.href) : location.reload();

  // Keep our place on this page for when someone comes back to it.
  const remember = () => history.replaceState({ ...history.state, y: scrollY, step: +(app.querySelector('.stage')?.dataset.now ?? 0) }, '');

  async function go(url, { push = true, at = null } = {}) {
    const mine = ++turn;
    let html;
    try {
      html = await load(url.pathname);
    } catch {
      leaveFor(url, push);
      return;
    }
    if (mine !== turn) return;

    const next = new DOMParser().parseFromString(html, 'text/html');
    const fresh = next.getElementById('app');
    // The site was updated while this tab was open: load the page in full to get the new files.
    const files = d => [...d.querySelectorAll('link[rel=stylesheet], script[src]')].map(e => e.getAttribute('href') || e.getAttribute('src')).join();
    if (files(next) !== files(document)) {
      leaveFor(url, push);
      return;
    }
    const motion = !calm.matches && !document.hidden;
    if (push) remember();

    // Home opens at one of its sections. Which one?
    const step = at?.step ?? Math.max(0, [...fresh.querySelectorAll('.steps i')].findIndex(i => i.id === url.hash.slice(1)));
    const twin = key => {
      const el = fresh.querySelector(`[data-morph="${key}"]`), part = el?.closest('[data-step]');
      return !part || +part.dataset.step === step ? el : null;
    };

    // Which pieces carry over from this page to the next one?
    const was = new Map();
    for (const el of app.querySelectorAll('[data-morph]')) {
      const key = el.dataset.morph, r = seen(el);
      if (r && motion && twin(key) && !el.closest('[data-step]:not(.on)') && !el.closest('[inert]')) was.set(key, { el, r });
    }
    // Let everything else go.
    const kept = [...was.values()].map(w => w.el);
    // On phones the links in the bottom bar are the same on every page, so they stay put.
    if (phone.matches) kept.push(...app.querySelectorAll('.side nav, .bar nav'));
    const leave = [];
    (function walk(node) {
      for (const el of node.children) {
        if (kept.includes(el)) continue;
        if (kept.some(k => el.contains(k))) walk(el);
        else leave.push(el);
      }
    })(app);
    const time = motion ? 320 : 120;
    leave.forEach(el => el.animate({ opacity: 0 }, { duration: time, easing: 'ease', fill: 'forwards' }));
    await after(time);
    if (mine !== turn) return;
    // The page may have moved while the text faded.
    for (const w of was.values()) w.r = w.el.getBoundingClientRect();

    cleanup();
    if (push) history.pushState({ depth: (history.state?.depth || 0) + 1 }, '', url);
    here = url.pathname;
    document.title = next.title;
    const canonical = document.querySelector('link[rel=canonical]'), target = next.querySelector('link[rel=canonical]');
    if (canonical && target) canonical.href = target.href;

    // Reuse the picture that is already on screen, so it never blinks.
    for (const [key, w] of was) {
      const spot = fresh.querySelector(`[data-morph="${key}"]`), picture = w.el.querySelector('img');
      if (picture) spot.querySelector('img').replaceWith(picture);
    }
    root.className = next.documentElement.className + ' js' + (was.size ? ' moving' : '');
    app.replaceChildren(...fresh.childNodes);

    const spot = url.hash && document.getElementById(url.hash.slice(1));
    jump(at?.y ?? (spot ? spot.getBoundingClientRect().top + scrollY : 0));
    setUp(false);

    const moves = [];
    for (const el of app.querySelectorAll('[data-morph]')) {
      const w = was.get(el.dataset.morph);
      if (!w) {
        if (motion && !root.classList.contains('is-home')) el.animate({ opacity: [0, 1], transform: ['translateY(32px)', 'none'] }, { duration: 1000, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' });
        continue;
      }
      const to = el.getBoundingClientRect();
      moves.push(el.animate({
        transformOrigin: ['0 0', '0 0'],
        transform: [`translate(${w.r.left - to.left}px, ${w.r.top - to.top}px) scale(${w.r.width / to.width}, ${w.r.height / to.height})`, 'none'],
      }, { duration: MOVE, easing: EASE, fill: 'backwards' }));
    }
    document.getElementById('main').focus({ preventScroll: true });
    await Promise.allSettled(moves.map(m => m.finished));
    if (mine === turn) root.classList.remove('moving');
  }

  const ours = a => a && a.origin === location.origin && !a.target && !a.hasAttribute('download') && !/\.\w+$/.test(a.pathname);

  function within(url) {
    const spot = url.hash ? document.getElementById(url.hash.slice(1)) : null;
    const top = spot ? spot.getBoundingClientRect().top + scrollY : 0;
    scrollTo({ top, behavior: calm.matches ? 'instant' : 'smooth' });
  }

  addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a');
    if (!ours(a) || a.classList.contains('skip')) return;
    e.preventDefault();
    // Back goes to the page they came from. Its own link is only for people who landed here directly.
    if (a.hasAttribute('data-back') && history.state?.depth) {
      history.back();
      return;
    }
    const url = new URL(a.href);
    if (url.pathname === here) within(url);
    else go(url);
  });

  for (const type of ['pointerover', 'focusin']) addEventListener(type, e => {
    const a = e.target.closest?.('a');
    if (ours(a) && a.pathname !== here) load(a.pathname).catch(() => {});
  });

  addEventListener('popstate', e => {
    const url = new URL(location.href);
    if (url.pathname === here) within(url);
    else go(url, { push: false, at: e.state });
  });

  history.scrollRestoration = 'manual';
  if (history.state?.depth == null) {
    const fromHere = history.length > 1 && document.referrer.startsWith(location.origin + '/');
    history.replaceState({ ...history.state, depth: fromHere ? 1 : 0 }, '');
  }
  const spot = location.hash && document.getElementById(location.hash.slice(1));
  if (history.state?.y != null) jump(history.state.y);
  else if (spot) jump(spot.getBoundingClientRect().top + scrollY);
  setUp(true);
  addEventListener('pagehide', remember);
  (window.requestIdleCallback || setTimeout)(() => { if (here === '/') load('/youvia/').catch(() => {}); else load('/').catch(() => {}); });
})();
