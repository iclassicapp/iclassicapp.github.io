/* iClassic in the browser: the same menus, wheel and screen as the app,
   playing its Demo Library. */
(() => {
  'use strict';
  const iC = window.iC, { library, sound } = iC;
  const $ = (s, el = document) => el.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------- looks */
  const rgb = (r, g, b) => `rgb(${Math.round(r * 255)} ${Math.round(g * 255)} ${Math.round(b * 255)})`;
  const grey = (w) => rgb(w, w, w);
  const BODIES = {
    silver: { a: grey(0.97), b: grey(0.86), tier: '' },
    black: { a: grey(0.2), b: grey(0.06), tier: '', dark: 1, light: 1 },
    red: { a: rgb(0.86, 0.12, 0.16), b: rgb(0.6, 0.04, 0.08), tier: 'Supporter', light: 1 },
    blue: { a: rgb(0.3, 0.6, 0.95), b: rgb(0.12, 0.36, 0.75), tier: 'Supporter', light: 1 },
    pink: { a: rgb(0.98, 0.62, 0.75), b: rgb(0.88, 0.4, 0.58), tier: 'Supporter' },
    mint: { a: rgb(0.66, 0.92, 0.8), b: rgb(0.36, 0.74, 0.6), tier: 'Supporter' },
    gold: { a: rgb(0.96, 0.86, 0.66), b: rgb(0.8, 0.66, 0.42), tier: 'Supporter' },
    graphite: { a: rgb(0.3, 0.32, 0.36), b: rgb(0.14, 0.15, 0.18), tier: 'Supporter', dark: 1, light: 1 },
    lilac: { a: rgb(0.8, 0.73, 0.96), b: rgb(0.6, 0.5, 0.84), tier: 'Supporter' },
    orange: { a: rgb(1, 0.64, 0.27), b: rgb(0.9, 0.4, 0.1), tier: 'Pro' },
    forest: { a: rgb(0.2, 0.4, 0.29), b: rgb(0.07, 0.2, 0.13), tier: 'Pro', dark: 1, light: 1 },
    steel: { a: rgb(0.86, 0.88, 0.9), b: rgb(0.6, 0.63, 0.67), tier: 'Legend', finish: 'brushed', sheen: 'rgb(255 255 255 / .34)' },
    copper: { a: rgb(0.78, 0.5, 0.34), b: rgb(0.46, 0.25, 0.15), tier: 'Legend', dark: 1, light: 1, finish: 'brushed', sheen: 'rgb(255 217 179 / .3)' },
  };
  const SCREENS = { classic: '', night: 'Supporter', mono: 'Supporter', amber: 'Supporter', green: 'Pro', glow: 'Legend' };
  const name = (key) => key[0].toUpperCase() + key.slice(1);
  const comesWith = (tier) => (tier ? `iClassic+ ${tier === 'Pro' ? 'Pro Supporter' : tier}` : 'Free');

  /* ------------------------------------------------------------- icons */
  const icon = (box, body) => `<svg class="i" viewBox="0 0 ${box}" aria-hidden="true">${body}</svg>`;
  const ICONS = {
    chevron: icon('14 24', '<path d="M3.2 3.2 11 12l-7.8 8.8" fill="none" stroke="currentColor" stroke-width="3.9" stroke-linecap="round" stroke-linejoin="round"/>'),
    chevronLeft: icon('14 24', '<path d="M10.8 3.2 3 12l7.8 8.8" fill="none" stroke="currentColor" stroke-width="3.9" stroke-linecap="round" stroke-linejoin="round"/>'),
    check: icon('24 24', '<path d="m4 13 5.5 6.5L20 5" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'),
    lock: icon('20 24', '<path d="M5.5 11V7.5a4.5 4.5 0 0 1 9 0V11" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="2" y="10" width="16" height="12" rx="2.6" fill="currentColor"/>'),
    play: icon('20 24', '<path d="M3 3.6v16.8c0 1 1.1 1.7 2 1.1l13-8.3c.9-.5.900-1.8 0-2.4L5 2.5c-.9-.6-2 .1-2 1.1z" fill="currentColor"/>'),
    pause: icon('20 24', '<rect x="3" y="3" width="5" height="18" rx="1.2" fill="currentColor"/><rect x="12" y="3" width="5" height="18" rx="1.2" fill="currentColor"/>'),
    playpause: icon('38 24', '<path d="M2 4v16c0 1 1 1.5 1.8 1l12.4-8c.7-.5.700-1.5 0-2L3.8 3C3 2.5 2 3 2 4z" fill="currentColor"/><rect x="22" y="3" width="4.6" height="18" rx="1.1" fill="currentColor"/><rect x="31" y="3" width="4.6" height="18" rx="1.1" fill="currentColor"/>'),
    next: icon('40 24', '<path d="M2 4v16c0 1 1 1.5 1.8 1L16 13.2V20c0 1 1 1.5 1.8 1l12.4-8c.7-.5.700-1.5 0-2L17.8 3C17 2.5 16 3 16 4v6.8L3.8 3C3 2.5 2 3 2 4z" fill="currentColor"/><rect x="33" y="3" width="4" height="18" rx="1.1" fill="currentColor"/>'),
    shuffle: icon('26 24', '<path d="M2 6h4.5c2 0 3.2 1 4.3 2.6l4.4 6.8C16.3 17 17.5 18 19.5 18H23M2 18h4.5c1.7 0 2.9-.8 3.9-2M14.7 8.6C15.8 7 17 6 19 6h4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="m20 2 4.5 4L20 10zM20 14l4.5 4-4.5 4z" fill="currentColor"/>'),
    repeat: icon('26 24', '<path d="M3 11V9.5C3 7.3 4.7 6 7 6h13M23 13v1.5c0 2.2-1.7 3.5-4 3.5H6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="m17.5 2 4.8 4-4.8 4zM8.5 14l-4.8 4 4.8 4z" fill="currentColor"/>'),
    quiet: icon('16 24', '<path d="M2 9v6c0 .6.400 1 1 1h3l5.3 4.5c.7.600 1.7.100 1.7-.8V4.3c0-.9-1-1.4-1.7-.8L6 8H3c-.6 0-1 .4-1 1z" fill="currentColor"/>'),
    loud: icon('32 24', '<path d="M2 9v6c0 .6.400 1 1 1h3l5.3 4.5c.7.600 1.7.100 1.7-.8V4.3c0-.9-1-1.4-1.7-.8L6 8H3c-.6 0-1 .4-1 1z" fill="currentColor"/><path d="M17 9c1.3 1.8 1.3 4.2 0 6M20.7 6.2c2.7 3.5 2.7 8.1 0 11.6M24.5 3.5c4 5 4 12 0 17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'),
    glass: icon('24 24', '<circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="m15 15 6 6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'),
    spark: icon('24 24', '<path d="M10 3c.9 5 3 7.1 8 8-5 .9-7.1 3-8 8-.9-5-3-7.1-8-8 5-.9 7.1-3 8-8zM19 2c.4 2 1.2 2.8 3 3-1.8.300-2.6 1.1-3 3-.4-1.9-1.2-2.7-3-3 1.8-.2 2.6-1 3-3zM19 16c.3 1.7 1 2.4 2.5 2.5-1.5.300-2.2 1-2.5 2.5-.3-1.5-1-2.2-2.5-2.5 1.5-.1 2.2-.8 2.5-2.5z" fill="currentColor"/>'),
  };
  const battery = '<span class="cell" aria-hidden="true"><i></i></span>';

  /* ------------------------------------------------------------- state */
  const settings = { body: 'silver', screen: 'classic', artwork: true, clicker: true, sort: { songs: 'title' } };
  const music = { queue: [], index: 0, playing: false, at: 0, volume: 0.6, shuffle: false, repeat: 'Off', place: false };
  const used = [];                     // playlists, latest first
  const recent = [];                   // opened from Search
  let levels = [{ route: 'main', sel: 0, top: 0 }];
  let mode = 'volume', volumeUntil = 0, menu = null, tried = null, note = null, game = null;
  let query = '', key = 3, onResults = false, topPresses = 0, topPressed = 0;
  const KEYS = ['Done', '⌫', '␣', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'];
  const REPEATS = ['Off', 'All', 'One'];

  const level = () => levels[levels.length - 1];
  const current = () => music.queue[music.index];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const time = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

  /* ---------------------------------------------------------- the menus */
  const LISTS = ['playlists', 'playlist', 'artists', 'artist', 'album', 'songs'];
  const TITLES = {
    main: 'iClassic', music: 'Music', playlists: 'Playlists', artists: 'Artists', songs: 'Songs', search: 'Search',
    settings: 'Settings', sources: 'Music Sources', nowPlaying: 'Now Playing', sort: 'Sort By', plus: 'iClassic+',
    about: 'About', body: 'Body', screen: 'Screen', howTo: 'How to Use', game: 'Vinyl Bounce',
  };
  const title = (l) => l.data?.name ?? l.data?.title ?? (l.route === 'artist' ? l.data : TITLES[l.route]);
  const rowsFor = (l) => (l.route === 'search' ? 4 : l.route === 'plus' ? 4 : LISTS.includes(l.route) && settings.artwork ? 5 : 7);

  const SORTS = {
    songs: [['recent', 'Recently Added'], ['title', 'Title'], ['artist', 'Artist'], ['album', 'Album']],
    playlist: [['recent', 'Playlist Order'], ['title', 'Title'], ['artist', 'Artist'], ['album', 'Album']],
    playlists: [['recent', 'Recent'], ['name', 'Name']],
  };
  const sortOf = (list) => settings.sort[list] ?? 'recent';
  function sorted(items, by) {
    if (by === 'recent') return items;
    return [...items].sort((a, b) => a[by].localeCompare(b[by]) || (a.title ?? '').localeCompare(b.title ?? ''));
  }
  const sortRow = (list) => ({ title: 'Sort By', detail: SORTS[list].find(([k]) => k === sortOf(list))[1], chevron: 1, sort: 1, go: ['sort', list] });

  const songRows = (tracks) => tracks.map((t, i) => ({ title: t.title, sub: t.artist, art: t.album, play: [tracks, i] }));
  const albumRow = (a) => ({ title: a.title, sub: a.artist, art: a.title, chevron: 1, go: ['album', a] });
  const artistRow = (a, sub) => ({ title: a, sub, face: a, chevron: 1, go: ['artist', a] });

  function found() {
    const q = query.trim().toLowerCase();
    const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (!q) return recent.length ? [...recent, { title: 'Clear Recent Searches', run: () => { recent.length = 0; onResults = false; Object.assign(level(), { sel: 0, top: 0 }); } }] : [];
    const hit = (s) => plain(s).includes(plain(q));
    return [
      ...library.artists.filter(hit).map((a) => artistRow(a, 'Artist')),
      ...library.albums.filter((a) => hit(a.title)).map(albumRow),
      ...songRows(library.songs.filter((t) => hit(t.title) || hit(t.artist))),
    ];
  }

  function look(kind, k, tier, now) {
    return { title: name(k), icon: k === now ? 'check' : tier ? 'lock' : null, detail: k !== now && (tier === 'Pro' || tier === 'Legend') ? tier : null, wear: [kind, k] };
  }

  function entries(l = level()) {
    switch (l.route) {
      case 'main': return [
        { title: 'Music', chevron: 1, go: ['music'] },
        { title: 'Settings', chevron: 1, go: ['settings'] },
        ...(current() ? [{ title: 'Now Playing', chevron: 1, go: ['nowPlaying'] }] : []),
        { title: 'Shuffle Songs', run: shuffleAll },
      ];
      case 'music': return ['search', 'playlists', 'artists', 'songs'].map((r) => ({ title: TITLES[r], chevron: 1, go: [r] }));
      case 'playlists': {
        const by = sortOf('playlists'), all = library.playlists;
        const list = by === 'name' ? sorted(all, 'name') : [...used, ...all.filter((p) => !used.includes(p))];
        return [sortRow('playlists'), ...list.map((p) => ({ title: p.name, sub: `${p.tracks.length} songs`, art: p.name, chevron: 1, go: ['playlist', p] }))];
      }
      case 'playlist': return [sortRow('playlist'), ...songRows(sorted(l.data.tracks, sortOf('playlist')))];
      case 'artists': return library.artists.map((a) => artistRow(a));
      case 'artist': {
        const all = library.songs.filter((t) => t.artist === l.data);
        return [{ title: 'All Songs', detail: String(all.length), face: l.data, play: [all, 0] }, ...library.albums.filter((a) => a.artist === l.data).map(albumRow)];
      }
      case 'album': return songRows(l.data.tracks);
      case 'songs': return [sortRow('songs'), ...songRows(sorted(library.songs, sortOf('songs')))];
      case 'sort': return SORTS[l.data].map(([k, label]) => ({
        title: label, icon: k === sortOf(l.data) ? 'check' : null,
        run: () => { Object.assign(levels[levels.length - 2], { sel: 1, top: 0 }); settings.sort[l.data] = k; back(); },
      }));
      case 'search': return found();
      case 'settings': return [
        { title: 'iClassic+', chevron: 1, go: ['plus'] },
        { title: 'Music Sources', detail: 'Demo Library', chevron: 1, go: ['sources'] },
        { title: 'Body', detail: name(settings.body), chevron: 1, go: ['body'] },
        { title: 'Screen', detail: name(settings.screen), chevron: 1, go: ['screen'] },
        { title: 'Artwork', detail: settings.artwork ? 'On' : 'Off', run: () => { settings.artwork = !settings.artwork; } },
        { title: 'Clicker', detail: settings.clicker ? 'On' : 'Off', run: () => { settings.clicker = !settings.clicker; } },
        { title: 'How to Use', chevron: 1, go: ['howTo'] },
        { title: 'About', chevron: 1, go: ['about'] },
      ];
      case 'sources': return [
        ...['Spotify', 'Apple Music', 'Local Files'].map((s) => ({ title: s, run: () => say(`${s} plays in the app. This is the demo.`) })),
        { title: 'Demo Library', icon: 'check', run: () => say('This one is playing here') },
      ];
      case 'body': return Object.keys(BODIES).map((k) => look('body', k, BODIES[k].tier, tried?.body ?? settings.body));
      case 'screen': return Object.keys(SCREENS).map((k) => look('screen', k, SCREENS[k], tried?.screen ?? settings.screen));
      case 'plus': return [['Supporter', '9 colours · 4 screens'], ['Pro Supporter', '11 colours · 5 screens'], ['Legend', '13 colours · 6 screens']].map(([t, what]) => ({
        title: t, what: `${t}: ${what}`, detail: 'Pay once', run: () => say('iClassic+ is in the app, under Settings'),
      }));
      case 'about': return [
        { title: 'Source', detail: 'Demo Library' }, { title: 'Songs', detail: String(library.songs.length) },
        { title: 'Playlists', detail: String(library.playlists.length) }, { title: 'Artists', detail: String(library.artists.length) },
        { title: 'Version', detail: 'Web demo' },
      ];
      case 'howTo': return GUIDE.map(() => ({ title: '' }));
      default: return [];
    }
  }

  const GUIDE = [
    ['ring', 'Scroll', 'Slide your finger around the wheel to move up and down.'],
    ['centre', 'Select', 'Press the centre button to open or play.'],
    ['menu', 'Back', 'Press MENU to go back.'],
    ['play', 'Play / Pause', 'Press the bottom of the wheel to play or pause.'],
    ['skip', 'Skip', 'Press the right side for the next song, the left side to restart it, twice for the one before. Hold either to move through the song.'],
    ['centre', 'Song Options', 'Hold the centre button on a song to add it to the queue or go to its artist.'],
    ['centre', 'Now Playing', 'On Now Playing, press the centre to switch between volume, scrubbing, shuffle and repeat.'],
  ];

  /* ------------------------------------------------------------ playing */
  let startedAt = 0;
  const position = () => (music.playing ? Math.min(music.at + (performance.now() - startedAt) / 1000, current()?.duration ?? 0) : music.at);

  function sing() {
    startedAt = performance.now();
    if (music.playing && current()) sound.play(current(), music.at); else sound.rest();
  }
  function moveTo(at) { music.at = at; sing(); }
  function start(tracks, i, place = true) {
    Object.assign(music, { queue: [...tracks], index: i, playing: true, place });
    moveTo(0);
  }
  function shuffled(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function shuffleAll() { start(shuffled(library.songs), 0); push('nowPlaying'); }
  function toggle() {
    if (!current()) return;
    music.at = position();
    music.playing = !music.playing;
    sing(); paint();
  }
  function skip() {
    if (!current()) return;
    if (music.index + 1 < music.queue.length) music.index += 1; else { music.index = 0; music.playing = false; }
    moveTo(0); paint();
  }
  function previous() {
    if (!current()) return;
    if (position() <= 3 && music.index > 0) music.index -= 1;
    moveTo(0); paint();
  }
  let seekTimer;
  function scrub(by) {
    const t = current();
    if (!t) return;
    music.at = Math.min(Math.max(0, position() + by), t.duration - 1);
    startedAt = performance.now();
    clearTimeout(seekTimer);
    seekTimer = setTimeout(sing, 260);             // the band jumps once the wheel rests
  }
  function setVolume(x) { music.volume = Math.min(1, Math.max(0, x)); sound.volume(music.volume); volumeUntil = performance.now() + 1500; }

  setInterval(() => {
    if (document.hidden) return;
    const t = current();
    if (t && music.playing && position() >= t.duration) {
      if (music.repeat === 'One') moveTo(0);
      else if (music.repeat === 'All' && music.index + 1 >= music.queue.length) { music.index = 0; moveTo(0); } else skip();
      paint();
    }
    if (level().route === 'nowPlaying' && t) progress();
  }, 250);

  /* ----------------------------------------------------------- drawing */
  const ui = {};
  function row(e, i, sel, h, l) {
    const art = settings.artwork && LISTS.concat('search').includes(l.route);
    let pic = '';
    if (art && e.art) pic = `<img class="art" src="${library.cover(e.art, true)}" alt="">`;
    else if (art && e.face) {
      const u = library.hue(e.face);
      pic = `<span class="art face" style="background:linear-gradient(135deg,${library.hsb(u, 0.55, 0.95)},${library.hsb(u + 0.12, 0.8, 0.45)})"></span>`;
    }
    return `<div class="row${sel ? ' on' : ''}${e.sort ? ' sort' : ''}" style="height:${h}cqh">${pic}<span class="text"><b>${esc(e.title)}</b>${pic && e.sub ? `<small>${esc(e.sub)}</small>` : ''}</span>`
      + `${e.detail ? `<span class="detail">${esc(e.detail)}</span>` : ''}${e.icon ? `<span class="mark${e.icon === 'check' ? ' check' : ''}">${ICONS[e.icon]}</span>` : ''}${e.chevron ? `<span class="mark go">${ICONS.chevron}</span>` : ''}</div>`;
  }
  /** Rows of a list; `room` is how much of the screen's height it has. */
  function list(l, rows, room, showSel = true) {
    const all = entries(l);
    if (!all.length) return `<div class="empty">${l.route === 'search' && !query ? '' : 'No items'}</div>`;
    const h = room / rows, more = all.length > rows;
    const shown = all.slice(l.top, l.top + rows).map((e, i) => row(e, l.top + i, showSel && l.top + i === l.sel, h, l)).join('');
    const thumb = Math.max(rows / all.length, 0.05) * 100, y = (100 - thumb) * (l.top / Math.max(1, all.length - rows));
    return `<div class="rows${more ? ' more' : ''}">${shown}${more ? `<span class="scroll"><i style="height:${thumb}%;top:${y}%"></i></span>` : ''}</div>`;
  }

  function dial(part) {
    const lit = (p) => (part === p ? ' lit' : '');
    return `<div class="dial"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="99" class="d-ring"/>${part === 'ring' ? '<path d="M35 38A90 90 0 0 1 181 60" class="d-arc"/><path d="m187 45 2 27-24-12z" class="d-tip"/>' : ''}<circle cx="100" cy="100" r="38" class="d-hub${lit('centre')}"/></svg>`
      + `<span class="d-m${lit('menu')}">MENU</span><span class="d-p${lit('play')}">${ICONS.playpause}</span><span class="d-l${lit('skip')}">${ICONS.next}</span><span class="d-r${lit('skip')}">${ICONS.next}</span></div>`;
  }

  function content(l) {
    switch (l.route) {
      case 'main': return `<div class="half">${list(l, 7, 89)}</div><div class="half cover"><img src="${library.cover(current()?.album ?? library.albums[0].title)}" alt=""></div>`;
      case 'search': return `<div class="results">${list(l, 4, 58.74, onResults)}</div><div class="finder"><p>${ICONS.glass}<b>${esc(query)}</b>${onResults ? '' : '<i class="cursor"></i>'}${!query && recent.length ? '<span>Recent Searches</span>' : ''}</p>${letters()}</div>`;
      case 'plus': return `<div class="plus"><span class="spark">${ICONS.spark}</span><b>More colours, more screens.</b><span>Pay what you want, once. It keeps iClassic free for everyone.</span><strong>${esc(entries(l)[l.sel]?.what ?? '')}</strong></div><div class="tiers">${list(l, 4, 51.6)}</div>`;
      case 'howTo': {
        const [part, head, text] = GUIDE[l.sel];
        return `<div class="guide"><div class="page">${dial(part)}<div><b>${head}</b><p>${text}</p></div></div><div class="dots">${GUIDE.map((_, i) => `<i class="${i === l.sel ? 'on' : ''}"></i>`).join('')}</div></div>`;
      }
      case 'nowPlaying': return playing();
      case 'game': return '<canvas class="field"></canvas><div class="over"></div>';
      default: return list(l, rowsFor(l), 89);
    }
  }

  function letters() {
    const span = 4, low = Math.max(0, Math.min(key - span, KEYS.length - 1 - span * 2));
    return `<div class="keys${onResults ? ' off' : ''}">${KEYS.slice(low, low + span * 2 + 1).map((k, i) => `<span class="${k === 'Done' ? 'word' : ''}${low + i === key && !onResults ? ' on' : ''}">${k}</span>`).join('')}</div>`;
  }

  function playing() {
    const t = current();
    if (!t) return '<div class="empty">Nothing playing</div>';
    const art = library.cover(t.album);
    return `<div class="now"><p class="count"><span>${music.place ? `${music.index + 1} of ${music.queue.length}` : ''}</span>${music.shuffle ? ICONS.shuffle : ''}${music.repeat !== 'Off' ? `<span class="rep">${ICONS.repeat}${music.repeat === 'One' ? '<i>1</i>' : ''}</span>` : ''}</p>`
      + `<div class="song"><div class="sleeve"><img src="${art}" alt=""><span><img src="${art}" alt=""></span></div><div class="names"><b>${esc(t.title)}</b><span>${esc(t.artist)}</span><small>${esc(t.album)}</small></div></div><div class="foot"></div></div>`;
  }
  let footKind = '';
  function progress(force) {
    const foot = $('.foot', ui.pane), t = current();
    if (!foot || !t) return;
    const kind = mode === 'volume' ? (performance.now() < volumeUntil ? 'loud' : 'time') : mode;
    if (kind !== footKind || force || !foot.firstChild) {
      footKind = kind;
      const option = (ic, label, value, on) => `<div class="option"><span class="${on ? 'live' : ''}">${ICONS[ic]}</span><b>${label}</b><em>${ICONS.chevronLeft}${value}${ICONS.chevron}</em></div>`;
      foot.innerHTML = kind === 'shuffle' ? option('shuffle', 'Shuffle', music.shuffle ? 'On' : 'Off', music.shuffle)
        : kind === 'repeat' ? option('repeat', 'Repeat', music.repeat, music.repeat !== 'Off')
          : kind === 'loud' ? `<div class="volume">${ICONS.quiet}<span class="track"><i></i></span>${ICONS.loud}</div>`
            : `<span class="track"><i></i>${kind === 'scrub' ? '<u></u>' : ''}</span><p><span></span><span></span></p>`;
    }
    const bar = $('.track', foot);
    if (!bar) return;
    const at = position();
    bar.style.setProperty('--x', kind === 'loud' ? music.volume : at / t.duration);
    if (kind !== 'loud') { const [a, b] = foot.querySelectorAll('p span'); a.textContent = time(at); b.textContent = `-${time(Math.max(0, t.duration - at))}`; }
  }

  function overlays() {
    ui.hold.hidden = !menu;
    if (menu) {
      ui.hold.innerHTML = `<div class="sheet"><p>${esc(menu.title)}</p>${menu.items.map((e, i) => row(e, i, i === menu.sel, 11, { route: 'menu' })).join('')}</div>`;
    }
    const text = ui.message;
    ui.banner.textContent = text ?? '';
    ui.banner.classList.toggle('up', Boolean(text));
    ui.note.classList.toggle('up', Boolean(note) && !text);
    if (note) ui.note.innerHTML = `<b>${note[0]}</b><span>${note[1]}</span>`;
  }

  function paint() {
    const l = level();
    ui.title.textContent = title(l);
    ui.state.innerHTML = current() ? (music.playing ? ICONS.play : ICONS.pause) : '';
    if (l.route !== 'game' || !$('.field', ui.pane)) {
      ui.pane.className = 'pane'; ui.pane.dataset.route = l.route;
      ui.pane.innerHTML = content(l);
      if (l.route === 'nowPlaying') progress(true);
    }
    overlays();
    speak();
    document.dispatchEvent(new CustomEvent('iclassic', { detail: { song: current(), playing: music.playing } }));
  }

  let spoken = '';
  function speak() {
    const l = level(), e = entries()[l.sel];
    const text = menu ? menu.items[menu.sel].title
      : l.route === 'nowPlaying' && current() ? `Now Playing: ${current().title}, ${current().artist}${music.playing ? '' : ', paused'}`
        : l.route === 'howTo' ? GUIDE[l.sel].slice(1).join('. ')
          : l.route === 'search' && !onResults ? `${KEYS[key]}. ${query}` : e ? `${title(l)}: ${e.title}${e.detail ? `, ${e.detail}` : ''}` : title(l);
    if (text !== spoken) { spoken = text; ui.live.textContent = text; }
  }

  /** A new screen slides in over the old one, as in the app. */
  function slide(forward) {
    const old = ui.pane;
    ui.pane = document.createElement('div');
    ui.stage.insertBefore(ui.pane, ui.hold);
    paint();
    if (calm.matches || !old.animate) { old.remove(); return; }
    const how = { duration: 220, easing: 'ease-in-out' }, side = forward ? 100 : -100;
    ui.pane.animate([{ transform: `translateX(${side}%)` }, { transform: 'none' }], how);
    old.animate([{ transform: 'none' }, { transform: `translateX(${-side}%)` }], { ...how, fill: 'forwards' });
    setTimeout(() => old.remove(), 215);
  }

  let sayTimer;
  function say(text, sec = 3.5) {
    ui.message = text;
    clearTimeout(sayTimer);
    if (text) sayTimer = setTimeout(() => { ui.message = null; overlays(); }, sec * 1000);
    overlays();
  }

  /* -------------------------------------------------------- navigation */
  function push(route, data) {
    const l = { route, data, sel: 0, top: 0 };
    mode = 'volume'; menu = null;
    if (route === 'search') { query = ''; key = 3; onResults = false; }
    if (route === 'body' || route === 'screen') tried = tried ?? { body: settings.body, screen: settings.screen };
    const rows = entries(l);
    if (rows[0]?.sort) l.sel = 1;
    if (route === 'body' || route === 'screen') l.sel = Math.max(0, rows.findIndex((e) => e.wear[1] === settings[route]));
    if (route === 'sort') l.sel = Math.max(0, rows.findIndex((e) => e.icon));
    l.top = Math.max(0, l.sel - rowsFor(l) + 1);
    levels.push(l);
    if (route === 'game') game = new iC.VinylBounce();
    slide(true);
    if (route === 'game') play60();
  }
  function back() {
    const l = level();
    if (tried && (l.route === 'body' || l.route === 'screen')) { wear('body', tried.body); wear('screen', tried.screen); tried = null; }
    if (l.route === 'nowPlaying' && mode !== 'volume') { mode = 'volume'; volumeUntil = 0; paint(); return; }
    if (l.route === 'search' && onResults) { onResults = false; paint(); return; }
    if (levels.length < 2) return;
    if (l.route === 'game') game = null;
    mode = 'volume'; menu = null;
    levels.pop();
    slide(false);
  }

  function perform(e) {
    if (!e) return;
    if (level().route === 'search' && (e.go || e.play)) {
      const row = e.play ? { ...e, play: [[e.play[0][e.play[1]]], 0] } : e;
      const same = recent.findIndex((r) => r.title === e.title && r.sub === e.sub);
      if (same >= 0) recent.splice(same, 1);
      recent.unshift(row);
      recent.splice(8);
    }
    if (e.go) { push(...e.go); return; }
    if (e.play) {
      const l = level();
      if (l.route === 'playlist') { const i = used.indexOf(l.data); if (i >= 0) used.splice(i, 1); used.unshift(l.data); }
      start(...e.play, l.route !== 'search');
      push('nowPlaying');
      return;
    }
    if (e.wear) {
      const [kind, k] = e.wear, tier = kind === 'body' ? BODIES[k].tier : SCREENS[k];
      wear(kind, k);
      tried = null;                                  // on this page every look may be kept
      back();
      if (tier) say(`${name(k)} comes with ${comesWith(tier)}`);
      return;
    }
    if (e.run) { e.run(); paint(); }
  }

  function wear(kind, k) {
    if (kind === 'body') {
      settings.body = k;
      const b = BODIES[k], root = document.documentElement;
      root.style.setProperty('--b1', b.a); root.style.setProperty('--b2', b.b);
      root.style.setProperty('--sheen', b.sheen ?? 'transparent');
      root.dataset.wheel = b.dark ? 'dark' : 'light';
      root.dataset.ink = b.light ? 'light' : 'dark';
      root.dataset.finish = b.finish ?? 'plain';
      // On computers the page is a shade away from the body, and Safari's bar follows the page.
      const beside = matchMedia('(min-width: 900px) and (min-height: 521px) and (min-aspect-ratio: 1/1)').matches;
      $('meta[name=theme-color]')?.setAttribute('content', !beside ? b.a : b.light ? `color-mix(in oklab, ${b.b} 70%, #000)` : `color-mix(in oklab, ${b.a} 52%, #fff)`);
    } else {
      settings.screen = k;
      document.documentElement.dataset.screen = k;
    }
    document.dispatchEvent(new CustomEvent('look', { detail: { ...settings } }));
  }

  /* ----------------------------------------------- what the wheel does */
  const tick = () => { if (settings.clicker) sound.click('tick'); if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(4); };
  const thud = () => { if (settings.clicker) sound.click('press'); };

  /** Turns the wheel by some steps. False when there was nowhere to go. */
  function rotate(steps) {
    if (menu) {
      const to = Math.max(0, Math.min(menu.items.length - 1, menu.sel + steps));
      if (to === menu.sel) return false;
      menu.sel = to; tick(); overlays(); speak();
      return true;
    }
    const l = level();
    if (l.route === 'game') { game.move(steps); return true; }
    if (l.route === 'nowPlaying') {
      if (!current()) return false;
      let moved = true;
      if (mode === 'volume') { const was = music.volume; setVolume(was + steps * 0.03); moved = was !== music.volume; }
      if (mode === 'scrub') scrub(steps * 2);
      if (mode === 'shuffle') {
        const on = steps > 0;
        moved = on !== music.shuffle;
        if (moved && on) music.queue = [...music.queue.slice(0, music.index + 1), ...shuffled(music.queue.slice(music.index + 1))];
        music.shuffle = on;
      }
      if (mode === 'repeat') {
        const i = REPEATS.indexOf(music.repeat), to = Math.max(0, Math.min(2, i + steps));
        moved = to !== i; music.repeat = REPEATS[to];
      }
      if (!moved) return false;
      tick();
      if (mode === 'volume' || mode === 'scrub') progress(); else paint();
      return true;
    }
    if (l.route === 'search' && !onResults) {
      const to = Math.max(0, Math.min(KEYS.length - 1, key + steps));
      if (to === key) return false;
      key = to; tick(); paint();
      return true;
    }
    const count = entries().length, to = Math.max(0, Math.min(count - 1, l.sel + steps)), rows = l.route === 'howTo' ? count : rowsFor(l);
    if (!count || to === l.sel) return false;
    l.sel = to;
    if (to < l.top) l.top = to;
    if (to >= l.top + rows) l.top = to - rows + 1;
    tick();
    const e = entries()[to];
    if (e.wear) wear(...e.wear);
    paint();
    return true;
  }

  function press() {
    thud();
    if (menu) { const e = menu.items[menu.sel]; menu = null; overlays(); perform(e); return; }
    const l = level();
    if (l.route === 'game') { game.press(); return; }
    if (l.route === 'nowPlaying') {
      mode = { volume: 'scrub', scrub: 'shuffle', shuffle: 'repeat', repeat: 'volume' }[mode];
      volumeUntil = 0; progress(true);
      return;
    }
    if (l.route === 'search' && !onResults) { type(KEYS[key]); return; }
    perform(entries()[l.sel]);
  }

  function type(k) {
    if (k === 'Done') { if (found().length) { onResults = true; Object.assign(level(), { sel: 0, top: 0 }); } } else {
      if (k === '⌫') query = query.slice(0, -1); else if (query.length < 24) query += k === '␣' ? ' ' : k.toLowerCase();
      Object.assign(level(), { sel: 0, top: 0 });
    }
    paint();
  }

  /** The centre held down on a song. False when there is nothing to open. */
  function hold() {
    if (menu) return false;
    const l = level(), e = entries()[l.sel];
    const t = l.route === 'nowPlaying' ? current() : l.route === 'search' && !onResults ? null : e?.play && e.title !== 'All Songs' ? e.play[0][e.play[1]] : null;
    if (!t) return false;
    thud();
    menu = {
      title: t.title, sel: 0,
      items: [
        { title: 'Add to Queue', run: () => { if (current()) music.queue.splice(music.index + 1, 0, t); else { start([t], 0, false); music.playing = false; sing(); } say('Added to Queue'); } },
        { title: 'Go to Artist', detail: t.artist, go: ['artist', t.artist] },
        { title: 'Cancel', run: () => {} },
      ],
    };
    overlays(); speak();
    return true;
  }
  function skipHeld(forward) {
    const t = current();
    if (menu || !t) return false;
    const at = position(), to = forward ? Math.max(at, Math.min(at + 10, t.duration - 3)) : Math.max(0, at - 10);
    if (to !== at) { scrub(to - at); tick(); progress(); }
    return true;
  }

  function button(which) {
    thud();
    if (menu) { if (which === 'menu') { menu = null; overlays(); } return; }
    if (which === 'menu') { if (levels.length === 1) surprise(); else back(); }
    if (which === 'play') toggle();
    if (which === 'next') skip();
    if (which === 'previous') previous();
  }

  /** MENU on the main menu does nothing. Almost. */
  function surprise() {
    const now = performance.now();
    topPresses = now - topPressed < 1500 ? topPresses + 1 : 1;
    topPressed = now;
    if (topPresses === 5) say('Nothing up here…');
    if (topPresses === 8) say('…or is there?');
    if (topPresses === 10) { topPresses = 0; say(null); push('game'); }
  }

  /** The game runs only while it is on the screen. */
  function play60() {
    const canvas = $('canvas', ui.pane), over = $('.over', ui.pane), mine = game;
    let last = performance.now();
    const frame = (now) => {
      if (game !== mine) return;
      const bounced = mine.step((now - last) / 1000);
      last = now;
      if (bounced) tick();
      mine.draw(canvas, over);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* --------------------------------------------------- finger and mouse */
  function setUpWheel() {
    const wheel = ui.wheel, hub = $('.hub', wheel), finger = $('.finger', wheel);
    let touch = null;
    const polar = (e) => {
      const r = wheel.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      return { r: Math.hypot(x, y), angle: (Math.atan2(y, x) * 180) / Math.PI, hub: r.width * 0.19, edge: r.width / 2 };
    };
    const zone = (a) => (a >= -135 && a < -45 ? 'menu' : a >= -45 && a < 45 ? 'next' : a >= 45 && a < 135 ? 'play' : 'previous');
    const done = () => { if (!touch) return; clearTimeout(touch.timer); clearInterval(touch.repeat); hub.classList.remove('down'); touch = null; };

    wheel.addEventListener('pointerdown', (e) => {
      if (e.button > 0 || touch) return;
      const p = polar(e);
      if (p.r > p.edge + 4) return;
      e.preventDefault();
      sound.wake(); endGuide(); ui.player.focus({ preventScroll: true });
      try { wheel.setPointerCapture(e.pointerId); } catch { /* a made-up event */ }
      touch = { id: e.pointerId, centre: p.r < p.hub, start: p.angle, last: p.angle, sum: 0, travel: 0, turned: false, held: false };
      const mine = touch;
      if (mine.centre) {
        hub.classList.add('down');
        mine.timer = setTimeout(() => { mine.held = hold(); }, 550);
      } else {
        const side = zone(p.angle);
        if (side === 'next' || side === 'previous') {
          mine.timer = setTimeout(() => {
            if (mine.turned || mine.travel >= 25) return;
            const go = () => { if (skipHeld(side === 'next')) mine.held = true; else clearInterval(mine.repeat); };
            go(); mine.repeat = setInterval(go, 500);
          }, 550);
        }
      }
    });
    wheel.addEventListener('pointermove', (e) => {
      if (!touch || e.pointerId !== touch.id) return;
      const p = polar(e);
      if (touch.centre) { if (p.r > p.hub + 10) clearTimeout(touch.timer); return; }
      if (touch.held) return;
      if (p.r <= p.hub * 0.8) { touch.last = null; return; }
      if (touch.last !== null) {
        let d = p.angle - touch.last;
        if (d > 180) d -= 360;
        if (d < -180) d += 360;
        touch.sum += d; touch.travel += Math.abs(d);
        while (Math.abs(touch.sum) >= 15) { const s = Math.sign(touch.sum); rotate(s); touch.sum -= 15 * s; touch.turned = true; }
      }
      touch.last = p.angle;
    });
    wheel.addEventListener('pointerup', (e) => {
      if (!touch || e.pointerId !== touch.id) return;
      sound.wake();
      const t = touch, p = polar(e);
      done();
      if (t.held) return;
      if (t.centre) { if (p.r < p.hub + 10) press(); } else if (!t.turned && t.travel < 25) button(zone(t.start));
    });
    wheel.addEventListener('pointercancel', done);
    wheel.addEventListener('lostpointercapture', done);
    wheel.addEventListener('contextmenu', (e) => e.preventDefault());

    /* A mouse or trackpad scrolling over the wheel turns it too, and lets the
       page go on once there is nothing further to turn to. */
    let sum = 0, lastScroll = 0, mineNow = false, angle = -90, hide;
    const ghost = (steps) => {
      angle += steps * 15;
      finger.style.setProperty('--angle', `${angle}deg`);
      finger.classList.add('show', 'ghost'); finger.classList.remove('centre');
      clearTimeout(hide); hide = setTimeout(() => finger.classList.remove('show'), 420);
    };
    wheel.addEventListener('wheel', (e) => {
      if (e.ctrlKey) return;
      const fresh = e.timeStamp - lastScroll > 260;
      lastScroll = e.timeStamp;
      const d = Math.max(-60, Math.min(60, e.deltaMode ? e.deltaY * 20 : e.deltaY));
      if (fresh) { sum = 0; mineNow = canTurn(Math.sign(d)); }
      if (!mineNow) return;
      e.preventDefault();
      endGuide();
      sum += d;
      while (Math.abs(sum) >= 40) { const s = Math.sign(sum); if (rotate(s)) ghost(s); sum -= 40 * s; }
    }, { passive: false });

    /* Keys work while the player has the focus, or the mouse is over it. */
    const root = document.documentElement;
    document.addEventListener('pointerdown', () => { delete root.dataset.keys; }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') root.dataset.keys = '';       // the outline is for people who use the keyboard
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const at = document.activeElement;
      if (!(ui.player.contains(at) || (ui.player.matches(':hover') && (at === document.body || !at)))) return;
      if (at && at !== ui.player && ui.player.contains(at) && (e.key === 'Enter' || e.key === ' ')) return;
      const typing = level().route === 'search' && !onResults && !menu;
      if (typing && /^[a-z0-9 ]$/i.test(e.key)) { sound.wake(); tick(); type(e.key === ' ' ? '␣' : e.key.toUpperCase()); e.preventDefault(); return; }
      const act = {
        ArrowDown: () => { if (rotate(1)) ghost(1); }, ArrowUp: () => { if (rotate(-1)) ghost(-1); },
        ArrowRight: () => (typing ? rotate(1) && ghost(1) : button('next')), ArrowLeft: () => (typing ? rotate(-1) && ghost(-1) : button('previous')),
        Enter: () => { if (typing) type('Done'); else press(); }, ' ': () => button('play'),
        Escape: () => button('menu'), Backspace: () => (typing && query ? type('⌫') : button('menu')),
      }[e.key];
      if (!act || (e.repeat && !e.key.startsWith('Arrow'))) return;
      e.preventDefault();
      sound.wake(); endGuide(); act();
    });

    /* The same five buttons for VoiceOver and other screen readers. */
    wheel.querySelectorAll('button').forEach((b) => b.addEventListener('click', (e) => {
      if (e.detail > 0) return;                    // a real finger was already handled above
      sound.wake(); endGuide();
      if (b.dataset.do === 'centre') press(); else if (b.dataset.do === 'up') rotate(-1); else if (b.dataset.do === 'down') rotate(1); else button(b.dataset.do);
    }));
  }

  function canTurn(s) {
    const l = level();
    if (menu) return menu.sel + s >= 0 && menu.sel + s < menu.items.length;
    if (l.route === 'game') return true;
    if (l.route === 'nowPlaying') return current() && (mode !== 'volume' || (s > 0 ? music.volume < 1 : music.volume > 0));
    if (l.route === 'search' && !onResults) return key + s >= 0 && key + s < KEYS.length;
    return l.sel + s >= 0 && l.sel + s < entries().length;
  }

  /* ----------------------------------- the blue dot that shows the way */
  let guiding = 0, guided = false;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function endGuide() {
    guided = true;
    guiding += 1;
    ui.finger.classList.remove('show', 'down');
    if (note) { note = null; overlays(); }
  }
  async function guide() {
    if (guided) return;
    guided = true;
    const me = ++guiding, on = () => me === guiding && !document.hidden, f = ui.finger, l = level();
    if (!calm.matches) {
      note = ['Watch the blue dot', 'It’s showing you the way. Your turn next.'];
      overlays();
      f.classList.remove('ghost', 'centre');
      f.style.setProperty('--angle', '-90deg');
      f.classList.add('show');
      await wait(1500);
      let a = -90;
      for (const s of [1, 1, -1, -1]) {
        if (!on()) break;
        a += s * 90;
        f.style.setProperty('--angle', `${a}deg`);
        await wait(320);
        if (!on()) break;
        l.sel = Math.max(0, Math.min(entries().length - 1, l.sel + s)); paint();
        await wait(420);
      }
      if (me !== guiding) return;
      f.classList.remove('show');
      l.sel = 0; paint();
    }
    note = ['Your turn', 'Turn the wheel, then press the centre button'];
    overlays();
  }

  /* -------------------------------------------------------------- begin */
  function begin() {
    ui.player = $('#player');
    ui.lcd = $('#lcd');
    ui.wheel = $('#wheel');
    ui.finger = $('.finger', ui.wheel);
    ui.live = $('#live');
    ui.lcd.innerHTML = `<div class="glass"><div class="bar"><span class="state"></span><b></b>${battery}</div><div class="stage"><div class="pane"></div><div class="hold" hidden></div><div class="banner"></div><div class="note"></div></div></div>`;
    for (const k of ['state', 'stage', 'pane', 'hold', 'banner', 'note']) ui[k] = $(`.${k}`, ui.lcd);
    ui.title = $('.bar b', ui.lcd);
    ui.wheel.insertAdjacentHTML('afterbegin', `<span class="l-play">${ICONS.playpause}</span><span class="l-prev">${ICONS.next}</span><span class="l-next">${ICONS.next}</span>`);
    const night = matchMedia('(prefers-color-scheme: dark)').matches;
    wear('body', night ? 'black' : 'silver');
    wear('screen', 'classic');
    paint();
    setUpWheel();

    // The screen itself does not answer to fingers: that is the point.
    ui.lcd.addEventListener('click', () => {
      sound.wake();
      if (level().route !== 'game') say('Not the screen. The wheel.', 2.2);
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      if (music.playing) toggle();
      sound.rest(true);
      game?.pause();
    });
    new IntersectionObserver((seen, watcher) => {
      if (!seen.some((s) => s.isIntersecting)) return;
      watcher.disconnect();
      setTimeout(guide, 1200);
    }, { threshold: 0.6 }).observe(ui.wheel);
  }

  iC.player = {
    BODIES, SCREENS, name, comesWith, ICONS, battery, toggle: () => { sound.wake(); toggle(); },
    look: () => ({ body: settings.body, screen: settings.screen }),
    wear: (kind, k) => { tried = null; sound.wake(); endGuide(); thud(); wear(kind, k); paint(); },
    state: () => ({ levels, music, settings, mode, menu, query, at: position() }),
  };
  begin();
})();
