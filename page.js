/* The page around the player: colours, the long screen and its title bar. */
(() => {
  'use strict';
  const { player } = window.iC;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* --- Which one is yours? --- */
  const chosen = $('.chosen');
  const chip = (kind, key, tier) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = { body: 'shell', screen: 'face-chip', click: 'click-chip' }[kind];
    b.dataset.key = key;
    b.setAttribute('aria-label', `${player.name(key)}, ${player.comesWith(tier)}`);
    if (kind === 'body') {
      const look = player.BODIES[key];
      b.style.setProperty('--b1', look.a); b.style.setProperty('--b2', look.b);
      b.dataset.wheel = look.dark ? 'dark' : 'light';
      b.innerHTML = '<i></i><u></u>';
    } else if (kind === 'click') b.innerHTML = `${player.ICONS.loud}${player.name(key)}`;
    else {
      b.dataset.screen = key;
      b.innerHTML = '<span></span><i>Music</i><i>Settings</i><i>Shuffle</i>';
    }
    b.addEventListener('click', () => { player.wear(kind, key); tell(kind); });
    return b;
  };
  $('#bodies').append(...Object.entries(player.BODIES).map(([k, b]) => chip('body', k, b.tier)));
  $('#screens').append(...Object.entries(player.SCREENS).map(([k, tier]) => chip('screen', k, tier)));
  $('#clicks').append(...Object.entries(player.CLICKS).map(([k, tier]) => chip('click', k, tier)));

  let last = 'body';
  function tell(kind = last) {
    last = kind;
    const now = player.look();
    const key = now[kind], tier = { body: player.BODIES[key]?.tier, screen: player.SCREENS[key], click: player.CLICKS[key] }[kind];
    $('b', chosen).textContent = player.name(key);
    $('span', chosen).textContent = tier ? `Comes with ${player.comesWith(tier)}` : 'Free';
    for (const [k, id] of [['body', '#bodies'], ['screen', '#screens'], ['click', '#clicks']]) {
      for (const b of $$('button', $(id))) b.setAttribute('aria-pressed', String(b.dataset.key === now[k]));
    }
  }
  document.addEventListener('look', () => tell());
  tell();

  /* --- The long screen: the row in the middle of the window is the selected one --- */
  const rows = $$('.list > li');
  const select = (row) => rows.forEach((r) => r.classList.toggle('on', r === row));
  if ('IntersectionObserver' in window) {
    const middle = new IntersectionObserver((seen) => seen.forEach((s) => { if (s.isIntersecting) select(s.target); }), { rootMargin: '-46% 0px -53% 0px' });
    rows.forEach((r) => middle.observe(r));
  }
  rows.forEach((r) => r.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') select(r); }));

  /* Its title bar names the part you are reading. */
  const parts = $$('[data-title]'), barTitle = $('#bar b');
  const nameBar = () => {
    const now = parts.filter((p) => p.getBoundingClientRect().top < innerHeight * 0.4).pop() ?? parts[0];
    if (barTitle.textContent !== now.dataset.title) barTitle.textContent = now.dataset.title;
  };

  /* --- A song goes on while you read: its button is in the bar --- */
  const state = $('#bar .state');
  state.addEventListener('click', player.toggle);
  document.addEventListener('iclassic', (e) => {
    state.hidden = !e.detail.song;
    state.innerHTML = e.detail.playing ? player.ICONS.play : player.ICONS.pause;
    state.setAttribute('aria-label', e.detail.playing ? 'Pause the song' : 'Play the song');
  });

  /* --- Metal bodies catch the light: it follows the pointer, or the scroll --- */
  const root = document.documentElement.style;
  let due = false, x = 0.5;
  const shine = () => { due = false; nameBar(); root.setProperty('--light', `${(x * 60 + (scrollY / innerHeight) * 40).toFixed(1)}%`); };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(shine); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { x = e.clientX / innerWidth; ask(); } }, { passive: true });

  /* In another app's browser (Instagram) the window grows and shrinks as the bars come
     and go. On phones the player keeps the size it had at the first touch, until the
     phone is turned. */
  if (matchMedia('(pointer: coarse)').matches) {
    const page = document.documentElement;
    let wide = page.clientWidth, touched = false;
    const measure = () => {
      const ruler = document.createElement('div');
      ruler.style.cssText = 'position:absolute;visibility:hidden;width:0;height:100vh;height:100svh';
      document.body.append(ruler);
      root.setProperty('--tall', `${ruler.offsetHeight}px`);
      ruler.remove();
    };
    measure();
    addEventListener('touchstart', () => { touched = true; }, { once: true, passive: true, capture: true });
    addEventListener('resize', () => {
      const turned = Math.abs(page.clientWidth - wide) > 40;
      if (touched && !turned) return;
      wide = page.clientWidth;
      measure();
      if (turned) setTimeout(measure, 400);                  // turning takes a moment
    });
  }

  /* Fine lines of brushed metal, drawn once. */
  const c = document.createElement('canvas');
  c.width = 1; c.height = 900;
  const g = c.getContext('2d');
  for (let i = 0; i < c.height; i++) {
    const a = Math.random() > 0.93 ? 0.03 + Math.random() * 0.03 : 0.006 + Math.random() * 0.02;
    g.fillStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '0,0,0'},${a})`;
    g.fillRect(0, i, 1, 1);
  }
  root.setProperty('--brush', `url(${c.toDataURL()})`);

  /* Until the app is out the App Store buttons lead nowhere. */
  if (document.documentElement.dataset.store !== 'live') $$('[data-get]').forEach((a) => { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); });
})();
