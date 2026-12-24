/* The app's own Demo Library: made-up artists, albums, songs and covers. */
(() => {
  'use strict';
  const iC = (window.iC = window.iC || {});

  const catalog = [
    ['Neon Harbor', ['Afterglow City', 'Night Shift']],
    ['Velvet Static', ['Low Fidelity', 'Signal & Noise']],
    ['Northbound Lights', ['Polar Summer']],
    ['Mira Solé', ['Salt Water', 'Glass Houses']],
    ['Glass Avenue', ['Second Floor']],
    ['Copper Moon', ['Dust Roads', 'Western Radio']],
    ['The Paper Planes Club', ['Weekend Forever']],
  ];
  const adjectives = ['Golden', 'Quiet', 'Electric', 'Paper', 'Silver', 'Midnight',
    'Wild', 'Hollow', 'Velvet', 'Northern', 'Faded', 'Crystal'];
  const nouns = ['Hearts', 'Rivers', 'Signals', 'Summer', 'Satellites', 'Echoes',
    'Roads', 'Skies', 'Letters', 'Waves', 'Lights', 'Gardens'];

  const albums = [];
  let seed = 0;
  catalog.forEach(([artist, titles], artistIndex) => {
    for (const title of titles) {
      const album = { title, artist, tracks: [] };
      const count = 6 + (seed % 5);
      for (let n = 0; n < count; n++) {
        seed += 1;
        album.tracks.push({
          seed, artist, artistIndex, album: title,
          title: `${adjectives[(seed * 7) % 12]} ${nouns[(seed * 5 + Math.floor(seed / 12)) % 12]}`,
          duration: 150 + ((seed * 37) % 150),
        });
      }
      albums.push(album);
    }
  });
  const songs = albums.flatMap((a) => a.tracks);
  const artists = catalog.map(([name]) => name).sort((a, b) => a.localeCompare(b));
  const playlists = [
    { name: 'Favorites', tracks: songs.filter((_, i) => i % 5 === 0) },
    { name: 'Road Trip', tracks: songs.filter((_, i) => i % 3 === 1) },
    { name: 'Late Night', tracks: songs.filter((_, i) => i % 4 === 2) },
    { name: 'Recently Added', tracks: songs.slice(-12) },
  ];

  /* Covers, drawn once and kept. Same shapes and colours as in the app. */
  function hue(text) {
    let h = 5381;
    for (const b of new TextEncoder().encode(text)) h = (Math.imul(h, 33) + b) >>> 0;
    return (h % 1000) / 1000;
  }
  function hsb(h, s, b, a = 1) {
    h = ((h % 1) + 1) % 1;
    const f = (n) => {
      const k = (n + h * 6) % 6;
      return Math.round((b - b * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255);
    };
    return `rgba(${f(5)},${f(3)},${f(1)},${a})`;
  }

  function draw(title, side) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = side;
    const g = canvas.getContext('2d');
    const base = hue(title);
    let n = 7;
    for (const ch of title) n = (Math.imul(n, 31) + ch.codePointAt(0)) >>> 0;
    const color = (dh, s, b, a) => hsb(base + dh, s, b, a);

    const back = g.createLinearGradient(0, 0, side, side);
    back.addColorStop(0, color(0, 0.55, 0.95));
    back.addColorStop(1, color(0.08, 0.75, 0.35));
    g.fillStyle = back;
    g.fillRect(0, 0, side, side);

    if (n % 4 === 0) {            // sun over horizon lines
      g.fillStyle = color(0.5, 0.35, 1, 0.9);
      g.beginPath(); g.arc(side / 2, side * 0.44, side * 0.28, 0, 7); g.fill();
      g.fillStyle = color(0.08, 0.75, 0.3);
      for (let i = 0; i < 7; i++) g.fillRect(0, side * (0.5 + i * 0.06), side, side * 0.012 * (i + 1));
    } else if (n % 4 === 1) {     // diagonal bands
      g.save();
      g.translate(side / 2, side / 2);
      g.rotate(-Math.PI / 5);
      for (let i = -6; i <= 6; i++) {
        g.fillStyle = color(i * 0.03, 0.6, i % 2 === 0 ? 0.98 : 0.55, 0.55);
        g.fillRect(-side, i * side * 0.11, side * 2, side * 0.055);
      }
      g.restore();
    } else if (n % 4 === 2) {     // rings
      g.lineWidth = side * 0.035;
      for (let i = 0; i < 7; i++) {
        g.strokeStyle = color(i * 0.04, 0.4, 1, 0.65 - i * 0.07);
        g.beginPath(); g.arc(side * 0.62, side * 0.4, side * (0.08 + i * 0.07), 0, 7); g.stroke();
      }
    } else {                      // tiles
      const t = side / 5;
      for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) {
        if ((x * 7 + y * 3 + (n % 5)) % 3 !== 0) continue;
        g.fillStyle = color((x + y) * 0.025, 0.5, 1, 0.6);
        g.fillRect((x + 0.12) * t, (y + 0.12) * t, t * 0.76, t * 0.76);
      }
    }
    g.font = `800 ${side * 0.055}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    g.fillStyle = 'rgba(255,255,255,.92)';
    g.textBaseline = 'alphabetic';
    let x = side * 0.07;
    for (const ch of title.toUpperCase()) {
      g.fillText(ch, x, side * 0.892);
      x += g.measureText(ch).width + side * 0.006;
    }
    return canvas.toDataURL('image/jpeg', 0.9);
  }

  const kept = new Map();
  function cover(title, small) {
    const key = (small ? 's' : 'f') + title;
    if (!kept.has(key)) kept.set(key, draw(title, small ? 144 : 640));
    return kept.get(key);
  }

  iC.library = { albums, songs, artists, playlists, cover, hue, hsb };
})();
