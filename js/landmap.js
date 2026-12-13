// Inside a land: a winding path of stops (one per land level) through that land's own scenery.
// Your hero stands on your current level and walks forward after every trip. Keeps, boss lairs,
// tale signposts and the places where the land changes are marked along the way.
window.LandMap = (() => {
  const GAP = 74, TOP = 170, BOTTOM = 150, W = 360;
  let N = 35, H = TOP + 34 * GAP + BOTTOM;
  const st = () => App.state;
  const stopY = i => H - BOTTOM - (i - 1) * GAP;                       // i = 1..N, bottom to top
  const stopX = i => 180 + 92 * Math.sin((i - 1) * 0.62) * (i === 1 ? 0.3 : 1);
  const pathXAt = y => { const i = 1 + (H - BOTTOM - y) / GAP; return 180 + 92 * Math.sin((i - 1) * 0.62); };
  const seeded = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // ---------- each land's look and landmarks ----------
  const THEMES = {
    forest: {
      name: 'Whispering Wood', icon: '🌲', enemy: 'goblin', keepArt: 'gkeep', decor: 'forest',
      sky: ['#1b3319', '#2f5626', '#5f8f3e', '#a9c97a'], road: '#c9a36a', roadEdge: '#7a5a30', base: '#a9c97a',
      start: { art: 'fence', label: 'Ashford' },
      notes: { 5: '🌿 Creeping vines start here', 8: '🪵 Ironwood grows past here', 15: '👣 Pip\'s trail', 20: '🍂 Pip\'s family hides near here', 25: '✨ Elderwood, deep in', 35: '💎 The Forest\'s relic shard' },
      bosses: { warchief: 6, goblinking: 35 },
    },
    mine: {
      name: 'Iron Hills', icon: '⛏️', enemy: 'dwarf', keepArt: 'hall', decor: 'mine',
      sky: ['#1c1724', '#3b3340', '#6e6052', '#b49a72'], road: '#9a8466', roadEdge: '#4a3a28', base: '#b49a72',
      start: { art: 'rocks', label: 'Ashford road' },
      notes: { 5: '💎 Crystal clusters start here', 8: '⚒️ Dwarf guards patrol from here', 12: '🔴 Rubies glint in the stone', 20: '🏛️ The old dwarf halls', 25: '✨ Starsilver in the deep ore', 35: '💎 The Hills\' relic shard' },
      bosses: { golem: 12, dwarfking: 35 },
    },
    ocean: {
      name: 'Sunlit Coast', icon: '🌊', decor: 'ocean',
      sky: ['#14405f', '#2f7fa3', '#7cc3cf', '#e8d7a6'], road: '#e2c98f', roadEdge: '#a07a4a', base: '#e8d7a6',
      start: { art: 'shells', label: 'Ashford lane' },
      notes: { 5: '🐚 Barnacles crust the shore', 12: '🐟 Fine fish run deeper out', 20: '🪸 The outer reef', 35: '💎 The Coast\'s relic shard' },
      bosses: { kingcrab: 8 }, yard: 10,
    },
    farm: {
      name: 'Golden Fields', icon: '🌾', decor: 'farm',
      sky: ['#6f9a3c', '#9cc45a', '#d3d77a', '#ecdf92'], road: '#c9a36a', roadEdge: '#8a6a3a', base: '#ecdf92',
      start: { art: 'fence', label: 'Ashford lane' },
      notes: { 5: '🌱 Thistles spread from here', 10: '🏚️ The old Hale farm', 15: '⚙️ The mill', 25: '🍎 The far orchards', 35: '🌾 The golden heart of the Fields' },
      bosses: {},
    },
    isle: {
      name: 'Cyclops Isle', icon: '🏝️', decor: 'isle', stops: 15,
      sky: ['#3a2622', '#5a4a3a', '#4f8a3a', '#e6d39a'], road: '#d8be86', roadEdge: '#8a6a3a', base: '#e6d39a',
      start: { art: 'shells', label: '⛵ Your boat' },
      notes: { 3: '🐑 Giant sheep graze here', 6: '🌋 The volcano\'s black rock', 15: '🔭 The Cyclops\'s lookout' },
      bosses: { cyclops: 10 },
    },
    deep: {
      name: 'The Deep', icon: '🐚', decor: 'deep', stops: 15,
      sky: ['#01060f', '#041a36', '#0b3d6b', '#2b7fa8'], road: '#5fb6cf', roadEdge: '#164a6a', base: '#2b7fa8', current: true,
      start: { art: 'shells', label: '⛵ Your boat, anchored' },
      notes: { 3: '🪸 The reef wall', 6: '🌑 The light fades here', 15: '🏛️ The drowned treasury' },
      bosses: { siren: 10 },
    },
  };
  const has = land => !!THEMES[land];

  // ---------- scenery ----------
  const shade = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); };
  const tr = (x, y, s) => `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})`;
  const shadow = r => `<ellipse cx="0" cy="2" rx="${r}" ry="3.5" fill="#000" opacity=".22"/>`;
  const D = {
    pine: (x, y, s, d) => `<g transform="${tr(x, y, s)}">${shadow(13)}<rect x="-2" y="-8" width="4" height="10" fill="#5a3a1e"/><path d="M0 -46L14 -18H7L17 -6H-17L-7 -18H-14Z" fill="${shade('#4f8a33', '#1d3f1c', d)}" stroke="#14230f" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 -46L5 -30M-6 -14L2 -20" stroke="${shade('#3e7428', '#14301a', d)}" stroke-width="2" fill="none"/></g>`,
    oak: (x, y, s, d) => { const g = shade('#6aa83f', '#24461f', d); return `<g transform="${tr(x, y, s)}">${shadow(14)}<rect x="-2.5" y="-12" width="5" height="14" fill="#5a3a1e"/><circle cx="-8" cy="-20" r="10" fill="${g}" stroke="#14230f" stroke-width="1.6"/><circle cx="8" cy="-21" r="10" fill="${g}" stroke="#14230f" stroke-width="1.6"/><circle cx="0" cy="-31" r="11" fill="${g}" stroke="#14230f" stroke-width="1.6"/><circle cx="-3" cy="-33" r="4" fill="${shade('#8cc455', '#2f5a26', d)}"/></g>`; },
    apple: (x, y, s) => `<g transform="${tr(x, y, s)}">${shadow(13)}<rect x="-2.5" y="-12" width="5" height="14" fill="#5a3a1e"/><circle cx="0" cy="-24" r="14" fill="#6aa83f" stroke="#14230f" stroke-width="1.6"/><circle cx="-6" cy="-26" r="2.2" fill="#c0392b"/><circle cx="5" cy="-20" r="2.2" fill="#c0392b"/><circle cx="3" cy="-31" r="2.2" fill="#c0392b"/></g>`,
    fern: (x, y) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" stroke="#3f7a2a" stroke-width="2" fill="none" stroke-linecap="round"><path d="M0 0q-8-6-12-14M0 0q8-6 12-14M0 0v-16"/></g>`,
    mush: (x, y) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect x="-1.5" y="-6" width="3" height="6" fill="#efe3c8"/><path d="M-6 -6q6-8 12 0z" fill="#c0392b" stroke="#2b1b0d" stroke-width="1"/><circle cx="-2" cy="-8" r="1" fill="#fff"/></g>`,
    rock: (x, y, s, d) => `<g transform="${tr(x, y, s)}">${shadow(15)}<path d="M-16 0L-12 -14L-2 -20L10 -16L16 -4L12 0Z" fill="${shade('#9a9184', '#4b4552', d)}" stroke="#221a14" stroke-width="1.6" stroke-linejoin="round"/><path d="M-2 -20L0 -8L12 0M0 -8L-12 -14" stroke="${shade('#7a7266', '#36313d', d)}" stroke-width="1.4" fill="none"/></g>`,
    crystal: (x, y, s) => `<g transform="${tr(x, y, s)}"><path d="M-8 0L-6 -16L-2 -4ZM-2 0L2 -24L6 0ZM4 0L10 -14L10 0Z" fill="#9b7fe0" stroke="#2a1840" stroke-width="1.2" stroke-linejoin="round"/><path d="M2 -24L2 -2" stroke="#e6dbff" stroke-width="1" opacity=".8"/></g>`,
    timber: (x, y, s) => `<g transform="${tr(x, y, s)}" stroke="#3a2614" stroke-width="2.4" stroke-linecap="round"><path d="M-12 0V-26M12 0V-26M-14 -26H14" fill="none"/><circle cx="0" cy="-20" r="2.5" fill="#ffcf5a" stroke="none"/></g>`,
    palm: (x, y, s) => `<g transform="${tr(x, y, s)}">${shadow(12)}<path d="M0 0Q4 -18 0 -36" stroke="#7a5a30" stroke-width="4" fill="none"/><g fill="#3f8a33" stroke="#14301a" stroke-width="1.2"><path d="M0 -36Q-16 -40 -22 -28Q-12 -36 0 -34Z"/><path d="M0 -36Q16 -40 22 -28Q12 -36 0 -34Z"/><path d="M0 -36Q-8 -50 -18 -48Q-6 -44 0 -36Z"/><path d="M0 -36Q8 -50 18 -48Q6 -44 0 -36Z"/></g><circle cx="-2" cy="-33" r="2.2" fill="#6b4a22"/><circle cx="2" cy="-33" r="2.2" fill="#6b4a22"/></g>`,
    shell: (x, y) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M-5 0q5-10 10 0z" fill="#f1d7c6" stroke="#8a5a40" stroke-width="1"/></g>`,
    star: (x, y) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="M0 -6L1.8 -1.8L6 -1.5L2.6 1.4L3.8 6L0 3.4L-3.8 6L-2.6 1.4L-6 -1.5L-1.8 -1.8Z" fill="#e8743b" stroke="#7a2e10" stroke-width=".8"/>`,
    wave: (x, y, s) => `<path transform="${tr(x, y, s)}" d="M-14 0q7 -6 14 0t14 0" stroke="#e8f6f8" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/>`,
    reef: (x, y, s) => `<g transform="${tr(x, y, s)}"><path d="M0 0V-14M0 -8L-6 -16M0 -10L6 -18" stroke="#e8735a" stroke-width="3" stroke-linecap="round" fill="none"/></g>`,
    wheat: (x, y, s) => `<g transform="${tr(x, y, s)}" stroke="#b8902a" stroke-width="1.6" stroke-linecap="round">${[-10, -5, 0, 5, 10].map(dx => `<path d="M${dx} 0V-14"/><ellipse cx="${dx}" cy="-16" rx="1.8" ry="4" fill="#e3c24a"/>`).join('')}</g>`,
    hay: (x, y, s) => `<g transform="${tr(x, y, s)}">${shadow(13)}<path d="M-13 0Q-14 -18 0 -20Q14 -18 13 0Z" fill="#e0bb55" stroke="#6b4a1a" stroke-width="1.6"/><path d="M-8 -4Q-7 -14 0 -15M2 -3Q4 -12 8 -13" stroke="#b08a2a" stroke-width="1.2" fill="none"/></g>`,
    fence: (x, y, s) => `<g transform="${tr(x, y, s)}" stroke="#6b4423" stroke-width="2.4" stroke-linecap="round"><path d="M-16 0V-14M0 0V-14M16 0V-14M-18 -10H18M-18 -4H18" fill="none"/></g>`,
    barn: (x, y, s) => `<g transform="${tr(x, y, s)}">${shadow(20)}<path d="M-18 0V-18L0 -30L18 -18V0Z" fill="#b0402a" stroke="#3a1208" stroke-width="1.8" stroke-linejoin="round"/><path d="M-6 0V-12H6V0" fill="#5a2010"/><path d="M-20 -17L0 -32L20 -17" stroke="#e8e0cc" stroke-width="2" fill="none"/></g>`,
    lava: (x, y, s) => `<g transform="${tr(x, y, s)}">${shadow(13)}<path d="M-14 0L-9 -12L2 -16L12 -8L14 0Z" fill="#2a2228" stroke="#0e0a0c" stroke-width="1.6"/><path d="M-4 -12L0 -4L6 -9" stroke="#ff7a2a" stroke-width="1.6" fill="none"/></g>`,
    kelp: (x, y, s) => `<path transform="${tr(x, y, s)}" d="M0 0Q-6 -12 0 -22T0 -44" stroke="#2f7a4a" stroke-width="3.2" fill="none" stroke-linecap="round"/>`,
    bubble: (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2 + (x * 7) % 3).toFixed(1)}" fill="none" stroke="#bfefff" stroke-width="1" opacity=".55"/>`,
    fish: (x, y, s) => `<path transform="${tr(x, y, s)}" d="M-8 0Q0 -6 8 0Q0 6 -8 0ZM8 0L13 -4V4Z" fill="#7fc6d8" opacity=".45"/>`,
  };
  // What grows where: each land picks its scenery by depth (0 = the edge you walk in from, 1 = the far end).
  const SCENE = {
    forest: (r, d) => r() < 0.35 + d * 0.5 ? 'pine' : 'oak',
    mine: (r, d) => d < 0.2 ? (r() < 0.5 ? 'pine' : 'rock') : r() < 0.12 + d * 0.25 ? 'crystal' : r() < 0.15 ? 'timber' : 'rock',
    ocean: (r, d) => d < 0.45 ? (r() < 0.45 ? 'palm' : r() < 0.5 ? 'rock' : 'shell') : d < 0.6 ? (r() < 0.5 ? 'rock' : 'wave') : (r() < 0.55 ? 'wave' : 'reef'),
    farm: (r, d) => { const q = r(); return q < 0.4 ? 'wheat' : q < 0.55 ? 'hay' : q < 0.7 ? 'fence' : q < 0.8 && d > 0.2 ? 'barn' : 'apple'; },
    isle: (r, d) => d < 0.35 ? (r() < 0.6 ? 'palm' : 'shell') : d < 0.7 ? (r() < 0.6 ? 'palm' : 'oak') : (r() < 0.7 ? 'lava' : 'rock'),
    deep: (r) => { const q = r(); return q < 0.4 ? 'kelp' : q < 0.6 ? 'reef' : q < 0.8 ? 'fish' : 'rock'; },
  };
  const SMALL = { forest: ['fern', 'mush'], mine: ['crystal'], ocean: ['shell', 'star'], farm: ['wheat'], isle: ['shell', 'star'], deep: ['bubble', 'bubble'] };
  function scenery(T) {
    const rnd = seeded(7 + T.name.length * 13), out = [];
    for (let y = H - 30; y > 40; y -= 24) {
      const d = 1 - y / H, n = 2 + Math.floor(rnd() * 2 + d * 2);
      for (let k = 0; k < n; k++) {
        const x = rnd() * W;
        if (Math.abs(x - pathXAt(y)) < 56 + d * 6) continue;
        const kind = SCENE[T.decor](rnd, d), s = 0.7 + rnd() * 0.5 + d * 0.4, yy = y + rnd() * 18;
        out.push([yy, D[kind](x, yy, s, d)]);
      }
      if (rnd() < 0.55) { const x = rnd() * W, sm = SMALL[T.decor]; if (Math.abs(x - pathXAt(y)) > 30) out.push([y, D[sm[Math.floor(rnd() * sm.length)]](x, y, 1, d)]); }
    }
    return out.sort((a, b) => a[0] - b[0]).map(t => t[1]).join('');
  }
  function road() {
    const pts = Array.from({ length: N }, (_, k) => [stopX(k + 1), stopY(k + 1)]);
    pts.unshift([stopX(1), H - 10]); pts.push([stopX(N), 40]);
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 2] || pts[i - 1], p1 = pts[i - 1], p2 = pts[i], p3 = pts[i + 1] || p2;
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }
  function svg(T) {
    const d = road();
    // The Coast: the sea laps in from the right as the path heads out along the shore.
    const sea = T.decor === 'ocean' ? `<path d="M${W} 0V${H * 0.62}Q300 ${H * 0.55} 250 ${H * 0.45}T200 0Z" fill="#2f7fa3" opacity=".35"/>` : '';
    return `<svg class="lm-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><linearGradient id="lmsky" x1="0" y1="0" x2="0" y2="1">${T.sky.map((c, i) => `<stop offset="${i / (T.sky.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>
        <radialGradient id="lmglow" cx="50%" cy="0%" r="60%"><stop offset="0" stop-color="#fff6c0" stop-opacity="${T.decor === 'deep' ? 0 : 0.18}"/><stop offset="1" stop-color="#fff6c0" stop-opacity="0"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#lmsky)"/><rect width="${W}" height="${H}" fill="url(#lmglow)"/>${sea}
      <path d="${d}" fill="none" stroke="${T.roadEdge}" stroke-width="26" stroke-linecap="round" opacity="${T.current ? 0.5 : 0.9}"/>
      <path d="${d}" fill="none" stroke="${T.road}" stroke-width="20" stroke-linecap="round" opacity="${T.current ? 0.45 : 1}"/>
      <path d="${d}" fill="none" stroke="${T.current ? '#d8fbff' : '#e8cf9a'}" stroke-width="2" stroke-dasharray="2 14" stroke-linecap="round" opacity=".7"/>
      ${scenery(T)}</svg>`;
  }

  // ---------- what's at each stop ----------
  const landLv = land => Math.min(N, Data.landLevel(st().lands[land].runs));
  function keepState(enemy, n) {   // the n-th keep (at level 5n)
    const wins = st().enemyWins[enemy], marked = st().marked[enemy] || 0;
    if (n <= wins) return 'taken';
    if (n <= wins + marked) return 'ready';
    return 'later';
  }
  function marks(land, T) {
    const seen = (st().story.tales || {})[land] || 0, out = {};
    const add = (lv, m) => (out[lv] ||= []).push(m);
    if (Lore.LAND_TALES[land]) for (let lv = 5; lv <= N; lv += 5) add(lv, { kind: 'tale', side: -1, passed: lv <= seen });
    if (T.enemy) for (let lv = 5; lv <= 30; lv += 5) add(lv, { kind: 'keep', side: 1, n: lv / 5, state: keepState(T.enemy, lv / 5) });
    Object.entries(T.bosses).forEach(([k, lv]) => add(lv, { kind: 'boss', boss: k, side: lv === N ? 0 : -1 }));
    if (T.yard) add(T.yard, { kind: 'yard', side: 1 });
    Object.entries(T.notes).forEach(([lv, text]) => add(+lv, { kind: 'note', text }));
    return out;
  }
  function markHtml(m, i, T) {
    const x = stopX(i), y = stopY(i);
    const sideX = s => Math.min(316, Math.max(44, x + s * 82));
    const at = (px, py) => `left:${px / W * 100}%;top:${py / H * 100}%`;
    if (m.kind === 'keep') {
      const lbl = m.state === 'taken' ? '✓ taken' : m.state === 'ready' ? '⚔️ raid!' : `${T.enemy === 'dwarf' ? 'stronghold' : 'keep'} ${m.n}`;
      return `<button class="lm-mark keep ${m.state}" data-keep="${m.n}" style="${at(sideX(m.side), y - 6)}"><span class="lm-art wide">${Art.piece(T.keepArt)}</span><small>${lbl}</small></button>`;
    }
    if (m.kind === 'tale') return `<button class="lm-mark tale${m.passed ? ' read' : ''}" data-tale="${i}" style="${at(sideX(m.side), y + 4)}"><span class="lm-sign">📜</span></button>`;
    if (m.kind === 'yard') {
      const v = Voyage.state(), lbl = v.built ? '⛵ Your ship' : `⛵ Boatyard ${v.parts}/${Voyage.PARTS.length}`;
      return `<button class="lm-mark yard${v.built ? ' done' : ''}" data-yard="1" style="${at(sideX(m.side), y)}"><span class="lm-art">${Voyage.shipArt(v.parts)}</span><small>${lbl}</small></button>`;
    }
    if (m.kind === 'boss') {
      const C = Boss.CONFIG[m.boss], beaten = ((st().bossWins || {})[m.boss] || 0) > 0, open = Boss.unlocked(m.boss);
      const px = m.side === 0 ? x : sideX(m.side), py = m.side === 0 ? y - 70 : y;
      return `<button class="lm-mark boss${beaten ? ' beaten' : open ? ' open' : ''}" data-boss="${m.boss}" style="${at(px, py)}"><span class="lm-boss">${Art.piece(m.boss) || C.icon}</span><small>${beaten ? '✓ ' : ''}${C.place}</small></button>`;
    }
    return `<div class="lm-note" style="${at(Math.min(290, Math.max(70, x)), y + 27)}">${m.text}</div>`;
  }

  // ---------- the screen ----------
  let land = null, walking = false;
  function open({ land: key } = {}) {
    land = key;
    const T = THEMES[key];
    N = T.stops || 35; H = TOP + (N - 1) * GAP + BOTTOM;
    const L = landLv(key), out = marks(key, T), S = st();
    S.mapSeen ||= {};
    const from = Math.min(L, S.mapSeen[key] || L);
    document.getElementById('lm-title').textContent = `${T.icon} ${T.name}`;
    document.getElementById('lm-map').style.background = T.base;
    const qHere = Quests.marks().has(key), cap = (S.town || {}).captive, capHere = cap && (cap.enemy === 'dwarf' ? 'mine' : 'forest') === key;
    const stops = Array.from({ length: N }, (_, k) => {
      const i = k + 1, cls = i < L ? 'past' : i === L ? 'here' : 'future';
      return `<button class="lm-stop ${cls}${(out[i] || []).some(m => m.kind === 'boss') ? ' bossstop' : ''}" data-stop="${i}" style="left:${stopX(i) / W * 100}%;top:${stopY(i) / H * 100}%">${i}</button>`;
    }).join('');
    const extra = Object.entries(out).map(([lv, ms]) => ms.map(m => markHtml(m, +lv, T)).join('')).join('');
    const start = `<div class="lm-start" style="left:${stopX(1) / W * 100}%;top:${(H - 40) / H * 100}%"><span class="lm-art">${Art.piece(T.start.art) || Art.any(T.start.art)}</span><small>⬇ ${T.start.label}</small></div>`;
    const badge = (cls, text, dy) => `<span class="lm-badge ${cls}" style="left:${stopX(L) / W * 100}%;top:${(stopY(L) + dy) / H * 100}%">${text}</span>`;
    document.getElementById('lm-map').innerHTML = `<div class="lm-inner" style="aspect-ratio:${W}/${H}">${svg(T)}${start}${stops}${extra}
      ${qHere ? badge('quest', '❗ quest', 30) : ''}${capHere ? badge('cage', `🧑‍🌾 ${cap.name}`, 48) : ''}
      <div class="lm-hero" id="lm-hero" style="left:${stopX(from) / W * 100}%;top:${stopY(from) / H * 100}%"><span class="lm-pic">${Hero.portrait()}</span><i>▼</i></div></div>`;
    bar(key, T, L);
    const on = (sel, f) => document.querySelectorAll(`#lm-map ${sel}`).forEach(b => { b.onclick = () => f(b); });
    on('[data-stop]', b => tapStop(+b.dataset.stop, L));
    on('[data-tale]', b => tapTale(+b.dataset.tale));
    on('[data-keep]', b => tapKeep(+b.dataset.keep, T));
    on('[data-boss]', b => tapBoss(b.dataset.boss));
    on('[data-yard]', () => Voyage.yard());
    setTimeout(() => { scrollTo(from, false); if (from < L) walk(from, L); }, 30);
    S.mapSeen[key] = L;
    App.save();
  }
  function scrollTo(i, smooth = true) {
    const inner = document.querySelector('#lm-map .lm-inner');
    if (!inner) return;
    const y = inner.getBoundingClientRect().top + window.scrollY + inner.offsetHeight * (stopY(i) / H);
    window.scrollTo({ top: Math.max(0, y - window.innerHeight * 0.5), behavior: smooth ? 'smooth' : 'auto' });
  }
  // After a trip: your hero walks forward stop by stop.
  async function walk(from, to) {
    walking = true;
    const hero = document.getElementById('lm-hero');
    await new Promise(r => setTimeout(r, 450));
    for (let i = from + 1; i <= to; i++) {
      hero.style.left = stopX(i) / W * 100 + '%'; hero.style.top = stopY(i) / H * 100 + '%';
      hero.classList.add('walking'); Sound.sfx('tick');
      scrollTo(i);
      await new Promise(r => setTimeout(r, 520));
      document.querySelector(`#lm-map [data-stop="${i}"]`)?.classList.add('arrive');
    }
    hero.classList.remove('walking');
    walking = false;
    const note = THEMES[land].notes[to];
    if (note) toast(`You reached Lv ${to}: ${note}`);
  }
  function bar(key, T, L) {
    const S = st(), row = [];
    if (T.enemy && S.marked[T.enemy] > 0) row.push(`<button class="small danger" id="lm-raid">${T.enemy === 'dwarf' ? '⚒️ Raid a stronghold' : '🔥 Raid a keep'}${S.marked[T.enemy] > 1 ? ` (${S.marked[T.enemy]})` : ''}</button>`);
    Object.keys(T.bosses).filter(k => Boss.unlocked(k)).forEach(k => row.push(`<button class="small${(S.bossWins || {})[k] ? ' alt' : ' danger'}" data-bossbtn="${k}">${Boss.CONFIG[k].icon} ${Boss.CONFIG[k].short}${(S.bossWins || {})[k] ? ' · rematch' : ''}</button>`));
    if (key === 'ocean' && Voyage.state().yardOpen) row.push(`<button class="small" id="lm-yard">${Voyage.state().built ? '⛵ Set sail' : `⛵ Boatyard ${Voyage.state().parts}/${Voyage.PARTS.length}`}</button>`);
    if (T.stops) row.push('<button class="small alt" id="lm-home">⛵ Sail home</button>');
    const levelMax = L >= N && T.stops;
    document.getElementById('lm-bar').innerHTML = `<div class="lm-bar-row">${row.join('')}</div><button class="big" id="lm-gather">${T.icon} ${levelMax ? 'Explore' : 'Gather'} here · Lv ${L}</button>`;
    document.getElementById('lm-gather').onclick = () => { if (!walking) App.go('gather', { land: key }); };
    const bind = (id, f) => { const b = document.getElementById(id); if (b) b.onclick = f; };
    bind('lm-raid', () => App.prepareRaid(T.enemy));
    bind('lm-yard', () => (Voyage.state().built ? Voyage.sail() : Voyage.yard()));
    bind('lm-home', () => { st().heroAt = 'ocean'; App.save(); App.go('home'); });
    document.querySelectorAll('[data-bossbtn]').forEach(b => { b.onclick = () => Boss.prepare(b.dataset.bossbtn); });
  }
  function toast(msg) {
    const t = document.getElementById('lm-toast');
    t.textContent = msg; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  }
  function tapStop(i, L) {
    if (walking) return;
    if (i === L) App.go('gather', { land });
    else if (i < L) toast(`Lv ${i}: you've already made it past here.`);
    else toast(`Lv ${i}: ${i - L} more trip${i - L > 1 ? 's' : ''} to go (a ★★★ trip counts twice).`);
  }
  function tapTale(lv) {
    const seen = (st().story.tales || {})[land] || 0;
    if (lv > seen) { toast(`A story waits here, at Lv ${lv}.`); return; }
    const T = Lore.LAND_TALES[land], b = Lore.taleBeat(land, lv);
    Lore.say({ who: b.who, title: `${T.title} · Lv ${lv}`, lines: b.lines });
  }
  function tapKeep(n, T) {
    const s = keepState(T.enemy, n);
    if (s === 'ready') App.prepareRaid(T.enemy);
    else if (s === 'taken') toast(`${T.enemy === 'dwarf' ? 'Stronghold' : 'Keep'} ${n}: you took this one.`);
    else toast(`${T.enemy === 'dwarf' ? 'Stronghold' : 'Keep'} ${n}: its trail turns up once you reach Lv ${n * 5}.`);
  }
  function tapBoss(k) {
    const C = Boss.CONFIG[k];
    if (Boss.unlocked(k)) Boss.prepare(k);
    else toast(`${C.place}: reach ${THEMES[land].name} Lv ${C.unlock.lv} to find it.`);
  }

  return { has, open, THEMES };
})();
