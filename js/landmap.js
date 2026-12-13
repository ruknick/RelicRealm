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
      sky: ['#1c1724', '#3b3340', '#6e6052', '#a8916c'], road: '#9a8466', roadEdge: '#4a3a28', base: '#b49a72',
      start: { art: 'rocks', label: 'Ashford road' },
      notes: { 1: '🟠 Iron country', 5: '💎 Crystal clusters start here', 8: '⚒️ Dwarf guards patrol from here', 11: '⚪ Silver veins thicken', 14: '🔴 Rubies glint in the stone', 20: '🟡 Gold seams in the old halls', 26: '🔵 Starsilver: the mythic ore', 35: '💎 The Hills\' relic shard' },
      bosses: { golem: 12, dwarfking: 35 },
    },
    ocean: {
      name: 'Sunlit Coast', icon: '🌊', decor: 'ocean',
      sky: ['#d6c08a', '#e0cb94', '#e9d6a2', '#efdcaa'], road: '#c9a46a', roadEdge: '#8a6a3a', base: '#efdcaa',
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
      sky: ['#4a3a32', '#4f7a3a', '#5f9a3e', '#2c2a30'], road: '#c9a46a', roadEdge: '#5a3a1e', base: '#2f97b8',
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
  const f1 = n => n.toFixed(1);
  const tr = (x, y, s = 1, flip = false) => `translate(${f1(x)} ${f1(y)}) scale(${(flip ? -s : s).toFixed(2)} ${s.toFixed(2)})`;
  const shadow = r => `<ellipse cx="0" cy="2" rx="${r}" ry="3.5" fill="#000" opacity=".22"/>`;
  const lvAt = y => 1 + (H - BOTTOM - y) / GAP;                        // land level at a height on the map
  // The ores of the Iron Hills, shallow to deep: iron, then silver, then gold, then mythic starsilver.
  const ORES = [
    { c: '#b8653a', l: '#f0ad82', k: '#3a1a0c' },    // iron
    { c: '#c3ced8', l: '#ffffff', k: '#38424e' },    // silver
    { c: '#e2b23a', l: '#fff3a8', k: '#5a3a08' },    // gold
    { c: '#6fdcff', l: '#effcff', k: '#163a5c', glow: true },   // starsilver
  ];
  function oreAt(lv, r) {   // mostly this depth's ore, more of the next as you go, a sprinkle of the one after
    const x = Math.max(0, Math.min(2.999, (lv - 1) / 34 * 3)), base = Math.floor(x), f = Math.max(0, (x - base - 0.35) / 0.65);
    const after = f > 0.6 ? 0.1 : 0, q = r();
    return ORES[Math.min(3, q < after ? base + 2 : q < after + f * (1 - after) ? base + 1 : base)];
  }
  const D = {
    pine: (x, y, s, d) => `<g transform="${tr(x, y, s)}">${shadow(13)}<rect x="-2" y="-8" width="4" height="10" fill="#5a3a1e"/><path d="M0 -46L14 -18H7L17 -6H-17L-7 -18H-14Z" fill="${shade('#4f8a33', '#1d3f1c', d)}" stroke="#14230f" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 -46L5 -30M-6 -14L2 -20" stroke="${shade('#3e7428', '#14301a', d)}" stroke-width="2" fill="none"/></g>`,
    oak: (x, y, s, d) => { const g = shade('#6aa83f', '#24461f', d); return `<g transform="${tr(x, y, s)}">${shadow(14)}<rect x="-2.5" y="-12" width="5" height="14" fill="#5a3a1e"/><circle cx="-8" cy="-20" r="10" fill="${g}" stroke="#14230f" stroke-width="1.6"/><circle cx="8" cy="-21" r="10" fill="${g}" stroke="#14230f" stroke-width="1.6"/><circle cx="0" cy="-31" r="11" fill="${g}" stroke="#14230f" stroke-width="1.6"/><circle cx="-3" cy="-33" r="4" fill="${shade('#8cc455', '#2f5a26', d)}"/></g>`; },
    bush: (x, y, s, d) => `<g transform="${tr(x, y, s)}">${shadow(10)}<circle cx="-5" cy="-6" r="7" fill="${shade('#5a9a38', '#1f4220', d)}" stroke="#14230f" stroke-width="1.3"/><circle cx="5" cy="-7" r="7" fill="${shade('#5a9a38', '#1f4220', d)}" stroke="#14230f" stroke-width="1.3"/><circle cx="-3" cy="-8" r="1.6" fill="#7d55b0"/><circle cx="4" cy="-4" r="1.6" fill="#7d55b0"/></g>`,
    log: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s, flip)}">${shadow(14)}<rect x="-14" y="-7" width="26" height="8" rx="4" fill="#6b4423" stroke="#2b1b0d" stroke-width="1.3"/><ellipse cx="12" cy="-3" rx="3" ry="4" fill="#d9b07a" stroke="#2b1b0d" stroke-width="1"/><path d="M-6 -7q2-4 5 0" stroke="#5e8f2a" stroke-width="1.6" fill="none"/></g>`,
    flowers: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})">${[[-6, 0, '#f4d03f'], [0, -3, '#fff'], [6, 1, '#e8743b'], [3, 4, '#f4d03f']].map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="2.2" fill="${c}" stroke="#7a5a10" stroke-width=".5"/>`).join('')}</g>`,
    firefly: (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.8" fill="#fff6a0" opacity=".85"><animate attributeName="opacity" values=".2;1;.2" dur="${(2 + (x % 3)).toFixed(1)}s" repeatCount="indefinite"/></circle>`,
    fern: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})" stroke="#3f7a2a" stroke-width="2" fill="none" stroke-linecap="round"><path d="M0 0q-8-6-12-14M0 0q8-6 12-14M0 0v-16"/></g>`,
    mush: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})"><rect x="-1.5" y="-6" width="3" height="6" fill="#efe3c8"/><path d="M-6 -6q6-8 12 0z" fill="#c0392b" stroke="#2b1b0d" stroke-width="1"/><circle cx="-2" cy="-8" r="1" fill="#fff"/></g>`,
    rock: (x, y, s, d, r, flip, tone = ['#9a9184', '#4b4552']) => `<g transform="${tr(x, y, s, flip)}">${shadow(15)}<path d="M-16 0L-12 -14L-2 -20L10 -16L16 -4L12 0Z" fill="${shade(tone[0], tone[1], d)}" stroke="#221a14" stroke-width="1.6" stroke-linejoin="round"/><path d="M-2 -20L0 -8L12 0M0 -8L-12 -14" stroke="${shade('#7a7266', '#36313d', d)}" stroke-width="1.4" fill="none"/></g>`,
    ore: (x, y, s, d, r, flip, o) => `<g transform="${tr(x, y, s, flip)}">${o.glow ? `<circle cx="0" cy="-10" r="16" fill="${o.c}" opacity=".22"/>` : ''}<ellipse cx="0" cy="1" rx="13" ry="3" fill="#000" opacity=".25"/><path d="M-10 0L-8 -14L-3 -2ZM-3 0L1 -24L6 0ZM4 0L10 -16L12 0Z" fill="${o.c}" stroke="${o.k}" stroke-width="1.3" stroke-linejoin="round"/><path d="M1 -24L1 -3M-8 -14L-6 -4M10 -16L9 -3" stroke="${o.l}" stroke-width="1.1" opacity=".9"/></g>`,
    orerock: (x, y, s, d, r, flip, o) => `<g transform="${tr(x, y, s, flip)}">${shadow(15)}<path d="M-16 0L-12 -14L-2 -20L10 -16L16 -4L12 0Z" fill="${shade('#857b6f', '#3d3843', d)}" stroke="#221a14" stroke-width="1.6" stroke-linejoin="round"/>${[[-6, -10], [4, -13], [7, -5], [-2, -5]].map(([a, b]) => `<path d="M${a} ${b}l2.5 -3l2.5 3l-2.5 3z" fill="${o.c}" stroke="${o.k}" stroke-width=".7"/>`).join('')}</g>`,
    timber: (x, y, s) => `<g transform="${tr(x, y, s)}" stroke="#3a2614" stroke-width="2.4" stroke-linecap="round"><path d="M-12 0V-26M12 0V-26M-14 -26H14" fill="none"/><circle cx="0" cy="-20" r="2.5" fill="#ffcf5a" stroke="none"/><circle cx="0" cy="-20" r="7" fill="#ffcf5a" opacity=".18" stroke="none"/></g>`,
    rails: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s, flip)}" stroke="#3a2614" stroke-linecap="round"><path d="M-16 -2H16M-16 3H16" stroke="#5a5a62" stroke-width="1.6"/>${[-12, -4, 4, 12].map(a => `<path d="M${a} -4V5" stroke-width="2"/>`).join('')}<rect x="-8" y="-12" width="14" height="8" rx="1" fill="#6b5a4a" stroke="#221a14" stroke-width="1.2"/></g>`,
    coal: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})"><path d="M-8 0l3-5 4 1 3-4 4 3 2 5z" fill="#1e1c20" stroke="#000" stroke-width=".8"/></g>`,
    palm: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s, flip)}">${shadow(12)}<path d="M0 0Q4 -18 0 -36" stroke="#7a5a30" stroke-width="4" fill="none"/><path d="M-1 -6l3 -1M0 -14l3 -1M0 -22l3 -1M0 -30l3 -1" stroke="#5a3a1e" stroke-width="1"/><g fill="#3f8a33" stroke="#14301a" stroke-width="1.2"><path d="M0 -36Q-16 -40 -22 -28Q-12 -36 0 -34Z"/><path d="M0 -36Q16 -40 22 -28Q12 -36 0 -34Z"/><path d="M0 -36Q-8 -50 -18 -48Q-6 -44 0 -36Z"/><path d="M0 -36Q8 -50 18 -48Q6 -44 0 -36Z"/></g><circle cx="-2" cy="-33" r="2.4" fill="#6b4a22"/><circle cx="2.4" cy="-33" r="2.4" fill="#6b4a22"/></g>`,
    crab: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s * 0.8, flip)}"><ellipse cx="0" cy="2" rx="9" ry="2.5" fill="#000" opacity=".2"/><path d="M-9 -1l-4 3M-9 -3l-4 0M9 -1l4 3M9 -3l4 0" stroke="#8e2a1a" stroke-width="1.4"/><ellipse cx="0" cy="-3" rx="8" ry="5" fill="#d9472b" stroke="#5a1408" stroke-width="1.2"/><path d="M-6 -6q-6 -6 -9 -2q3 0 4 2M6 -6q6 -6 9 -2q-3 0 -4 2" fill="#d9472b" stroke="#5a1408" stroke-width="1.1"/><circle cx="-2" cy="-8" r="1.3" fill="#111"/><circle cx="2" cy="-8" r="1.3" fill="#111"/></g>`,
    shell: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})"><path d="M-5 0q5-10 10 0z" fill="#f1d7c6" stroke="#8a5a40" stroke-width="1"/></g>`,
    star: (x, y) => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 -6L1.8 -1.8L6 -1.5L2.6 1.4L3.8 6L0 3.4L-3.8 6L-2.6 1.4L-6 -1.5L-1.8 -1.8Z" fill="#e8743b" stroke="#7a2e10" stroke-width=".8"/>`,
    dune: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})" stroke="#7a9a3a" stroke-width="1.5" fill="none" stroke-linecap="round"><path d="M0 0q-3-8-6-10M0 0q0-9 1-12M0 0q3-7 7-9"/></g>`,
    hut: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s, flip)}">${shadow(18)}<rect x="-14" y="-16" width="28" height="16" fill="#c9a46a" stroke="#4a3018" stroke-width="1.4"/><path d="M-18 -15L0 -30L18 -15Z" fill="#9a6a3a" stroke="#4a3018" stroke-width="1.4"/><rect x="-4" y="-10" width="8" height="10" fill="#5a3a1e"/><path d="M20 -2V-18M30 -2V-18M20 -14H30M20 -9H30" stroke="#6b4a22" stroke-width="1.2"/><path d="M21 -14q4 4 8 0M21 -9q4 4 8 0" stroke="#8a7a5a" stroke-width=".8" fill="none"/></g>`,
    wave: (x, y, s) => `<path transform="${tr(x, y, s)}" d="M-14 0q7 -6 14 0t14 0" stroke="#e8f6f8" stroke-width="2" fill="none" opacity=".75" stroke-linecap="round"/>`,
    boat: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s, flip)}"><path d="M-14 -4h28l-5 7h-18z" fill="#8a5a2a" stroke="#2b1b0d" stroke-width="1.3"/><path d="M0 -4V-22" stroke="#3a2614" stroke-width="1.4"/><path d="M1 -21q9 7 7 16H1z" fill="#f0e6cc" stroke="#2b1b0d" stroke-width="1"/><path d="M-18 4q18 4 36 0" stroke="#e8f6f8" stroke-width="1.4" fill="none" opacity=".7"/></g>`,
    buoy: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})"><path d="M-4 0q4-10 8 0z" fill="#d9472b" stroke="#5a1408"/><path d="M-3 -3h6" stroke="#fff" stroke-width="1.5"/></g>`,
    searock: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s, flip)}"><path d="M-14 2L-10 -10L0 -15L10 -8L14 2Z" fill="#6e6a66" stroke="#2a2622" stroke-width="1.4"/><path d="M-18 3q8 -4 18 0t18 0" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/></g>`,
    gull: (x, y) => `<path transform="translate(${f1(x)} ${f1(y)})" d="M-6 0q3-4 6 0q3-4 6 0" stroke="#fff" stroke-width="1.4" fill="none"/>`,
    leapfish: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s, flip)}"><path d="M-6 0Q0 -8 6 -4L9 -8V0Z" fill="#9fd8e6" stroke="#2a5a6a" stroke-width=".8"/><path d="M-8 4q8 -3 16 0" stroke="#fff" stroke-width="1" fill="none" opacity=".7"/></g>`,
    wheat: (x, y, s) => `<g transform="${tr(x, y, s)}" stroke="#b8902a" stroke-width="1.6" stroke-linecap="round">${[-10, -5, 0, 5, 10].map(dx => `<path d="M${dx} 0V-14"/><ellipse cx="${dx}" cy="-16" rx="1.8" ry="4" fill="#e3c24a"/>`).join('')}</g>`,
    hay: (x, y, s) => `<g transform="${tr(x, y, s)}">${shadow(13)}<path d="M-13 0Q-14 -18 0 -20Q14 -18 13 0Z" fill="#e0bb55" stroke="#6b4a1a" stroke-width="1.6"/><path d="M-8 -4Q-7 -14 0 -15M2 -3Q4 -12 8 -13" stroke="#b08a2a" stroke-width="1.2" fill="none"/></g>`,
    barn: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s, flip)}">${shadow(20)}<path d="M-18 0V-18L0 -30L18 -18V0Z" fill="#b0402a" stroke="#3a1208" stroke-width="1.8" stroke-linejoin="round"/><path d="M-6 0V-12H6V0" fill="#5a2010"/><path d="M-20 -17L0 -32L20 -17" stroke="#e8e0cc" stroke-width="2" fill="none"/><path d="M-6 -12L6 0M6 -12L-6 0" stroke="#e8e0cc" stroke-width="1"/></g>`,
    apple: (x, y, s) => `<g transform="${tr(x, y, s)}">${shadow(13)}<rect x="-2.5" y="-12" width="5" height="14" fill="#5a3a1e"/><circle cx="0" cy="-24" r="14" fill="#6aa83f" stroke="#14230f" stroke-width="1.6"/><circle cx="-6" cy="-26" r="2.2" fill="#c0392b"/><circle cx="5" cy="-20" r="2.2" fill="#c0392b"/><circle cx="3" cy="-31" r="2.2" fill="#c0392b"/></g>`,
    scarecrow: (x, y, s) => `<g transform="${tr(x, y, s)}"><path d="M0 0V-26M-12 -18H12" stroke="#6b4423" stroke-width="2.2"/><path d="M-7 -20h14l-2 10h-10z" fill="#4a6a9a" stroke="#1e2a3a" stroke-width="1"/><circle cx="0" cy="-26" r="5" fill="#e3c24a" stroke="#6b4a1a" stroke-width="1"/><path d="M-7 -29h14l-3 -5h-8z" fill="#6b4423"/></g>`,
    chicken: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s * 0.6, flip)}"><ellipse cx="0" cy="-6" rx="7" ry="6" fill="#fbf6e6" stroke="#5a4a3a" stroke-width="1"/><circle cx="6" cy="-12" r="3.5" fill="#fbf6e6" stroke="#5a4a3a" stroke-width="1"/><path d="M9 -12l3 1-3 1z" fill="#e8a020"/><path d="M5 -16l1-2 1 2" fill="#d9472b"/><path d="M-2 0v3M2 0v3" stroke="#e8a020" stroke-width="1"/></g>`,
    windmill: (x, y, s) => `<g transform="${tr(x, y, s)}">${shadow(16)}<path d="M-10 0L-6 -34H6L10 0Z" fill="#e8dcc0" stroke="#4a3018" stroke-width="1.6"/><path d="M-7 -34L0 -42L7 -34Z" fill="#9a6a3a" stroke="#4a3018" stroke-width="1.4"/><g transform="translate(0 -32)"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="12s" repeatCount="indefinite"/>${[0, 90, 180, 270].map(a => `<path transform="rotate(${a})" d="M0 0L-3 -24H3Z" fill="#f4ecd8" stroke="#4a3018" stroke-width="1"/>`).join('')}</g><circle r="2.5" fill="#4a3018"/></g><rect x="-3" y="-10" width="6" height="10" fill="#5a3a1e"/></g>`,
    pond: (x, y, s) => `<g transform="${tr(x, y, s)}"><ellipse cx="0" cy="0" rx="20" ry="9" fill="#5fa8c9" stroke="#2a5a6a" stroke-width="1.4"/><ellipse cx="-6" cy="-2" rx="6" ry="2" fill="#bfe6f2" opacity=".7"/><path d="M14 -4q2-8 4-10M16 -3q4-6 6-6" stroke="#4f8a33" stroke-width="1.4" fill="none"/></g>`,
    banana: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s, flip)}">${shadow(12)}<path d="M0 0V-22" stroke="#6b8a3a" stroke-width="4"/><g fill="#4f9a3a" stroke="#14301a" stroke-width="1.1"><path d="M0 -22Q-20 -30 -24 -14Q-12 -22 0 -20Z"/><path d="M0 -22Q20 -30 24 -14Q12 -22 0 -20Z"/><path d="M0 -22Q-6 -40 4 -42Q2 -30 0 -22Z"/></g><path d="M2 -20q4 2 3 7q-3 -2 -3 -7z" fill="#f4d03f" stroke="#7a5a10" stroke-width=".8"/></g>`,
    sheep: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s * 0.55, flip)}">${Art.piece('sheep').replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/^/, '<g transform="translate(-32 -56)">') + '</g>'}</g>`,
    wall: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s, flip)}">${[-14, -5, 4, 13].map((a, i) => `<ellipse cx="${a}" cy="${-4 - (i % 2)}" rx="5" ry="4" fill="#8a8478" stroke="#2a2622" stroke-width="1"/>`).join('')}</g>`,
    lava: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s, flip)}">${shadow(13)}<path d="M-14 0L-9 -12L2 -16L12 -8L14 0Z" fill="#2a2228" stroke="#0e0a0c" stroke-width="1.6"/><path d="M-4 -12L0 -4L6 -9" stroke="#ff7a2a" stroke-width="1.6" fill="none"/></g>`,
    vent: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})"><ellipse rx="7" ry="3" fill="#ff7a2a" opacity=".8"/><path d="M0 -2q-4 -8 0 -14q4 -6 0 -12" stroke="#aaa" stroke-width="3" fill="none" opacity=".35"/></g>`,
    kelp: (x, y, s) => `<path transform="${tr(x, y, s)}" d="M0 0Q-6 -12 0 -22T0 -44" stroke="#2f7a4a" stroke-width="3.2" fill="none" stroke-linecap="round"><animateTransform attributeName="transform" type="skewX" values="-4;4;-4" dur="5s" additive="sum" repeatCount="indefinite"/></path>`,
    coral: (x, y, s) => `<g transform="${tr(x, y, s)}"><path d="M0 0V-14M0 -8L-6 -16M0 -10L6 -18" stroke="#e8735a" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="-8" cy="-2" r="4" fill="#c94f8a" opacity=".9"/></g>`,
    bubble: (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${(2 + (x * 7) % 3).toFixed(1)}" fill="none" stroke="#bfefff" stroke-width="1" opacity=".55"/>`,
    fish: (x, y, s, d, r, flip) => `<path transform="${tr(x, y, s, flip)}" d="M-8 0Q0 -6 8 0Q0 6 -8 0ZM8 0L13 -4V4Z" fill="#7fc6d8" opacity=".55"/>`,
    jelly: (x, y, s) => `<g transform="${tr(x, y, s)}" opacity=".8"><path d="M-8 0q8 -14 16 0z" fill="#c9a8ee" opacity=".7"/><path d="M-5 0q-1 6 1 10M0 0q1 6 -1 11M5 0q1 6 -1 10" stroke="#e8d8ff" stroke-width="1" fill="none"/><circle r="10" cy="-3" fill="#c9a8ee" opacity=".15"/></g>`,
    angler: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s, flip)}"><path d="M-10 0Q0 -9 10 0Q0 9 -10 0Z" fill="#1d2a3a" stroke="#000" stroke-width="1"/><path d="M6 -4q6 -10 12 -8" stroke="#3a4a5a" stroke-width="1" fill="none"/><circle cx="18" cy="-12" r="2.4" fill="#fff6a0"/><circle cx="18" cy="-12" r="7" fill="#fff6a0" opacity=".25"/><path d="M8 1l-4 2 3 1z" fill="#ddd"/></g>`,
    column: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s, flip)}"><rect x="-6" y="-30" width="12" height="30" fill="#7a8a96" stroke="#1d2a3a" stroke-width="1.2"/><rect x="-9" y="-34" width="18" height="5" fill="#8a9aa6" stroke="#1d2a3a" stroke-width="1.2"/><path d="M-2 -28V-4M2 -28V-4" stroke="#5a6a76" stroke-width="1"/><path d="M-9 -34l4 -4h4" stroke="#1d2a3a" stroke-width="1" fill="none"/></g>`,
    wreck: (x, y, s, d, r, flip) => `<g transform="${tr(x, y, s, flip)}"><path d="M-26 0Q-24 -14 -10 -16H22L26 0Z" fill="#4a3a2a" stroke="#120a06" stroke-width="1.6"/><path d="M-18 -12V-44M-18 -40L4 -30" stroke="#3a2a1a" stroke-width="2.4"/><path d="M-16 -40q10 2 16 10" stroke="#8a7a5a" stroke-width="1" fill="none"/>${[-14, -4, 6, 16].map(a => `<path d="M${a} -14V0" stroke="#2a1a0a" stroke-width="1"/>`).join('')}</g>`,
    chest: (x, y, s) => `<g transform="${tr(x, y, s)}"><rect x="-8" y="-8" width="16" height="9" fill="#8a5a2a" stroke="#2b1b0d" stroke-width="1.2"/><path d="M-8 -8q8 -8 16 0" fill="#a06a32" stroke="#2b1b0d" stroke-width="1.2"/><circle cy="-4" r="1.6" fill="#e2b23a"/><circle cy="-10" r="8" fill="#e2b23a" opacity=".2"/></g>`,
    ray: (x, y, s) => `<path transform="${tr(x, y, s)}" d="M-6 0L6 0L28 140L-28 140Z" fill="#bfefff" opacity=".07"/>`,
  };

  // Scatter sprites along the map, clear of the path. pick(rand, depth, x, y) returns a sprite, or nothing.
  function scatter(seed, pick, { gap = 24, per = 2, extra = 2, clear = 56 } = {}) {
    const rnd = seeded(seed), out = [];
    for (let y = H - 30; y > 40; y -= gap) {
      const d = 1 - y / H, n = per + Math.floor(rnd() * 2 + d * extra);
      for (let k = 0; k < n; k++) {
        const x = rnd() * W, yy = y + rnd() * 18;
        if (Math.abs(x - pathXAt(yy)) < clear + d * 6) continue;
        const s = pick(rnd, d, x, yy);
        if (s) out.push([yy, s]);
      }
    }
    return out;
  }
  const sortY = list => list.sort((a, b) => a[0] - b[0]).map(t => t[1]).join('');
  const sz = (r, d) => 0.7 + r() * 0.45 + d * 0.35;
  // The shoreline on the Coast and the beach of the Isle: the sea always lies to the right of the path.
  const shoreX = y => pathXAt(y) + 44 + 10 * Math.sin(y / 37);
  function seaPath() {
    let d = `M${W} 0`;
    for (let y = 0; y <= H; y += 12) d += ` L${f1(Math.min(W + 4, shoreX(y)))} ${y}`;
    return `${d} L${W} ${H} Z`;
  }
  const shoreLine = () => { let d = ''; for (let y = 0; y <= H; y += 12) d += `${y ? ' L' : 'M'}${f1(shoreX(y))} ${y}`; return d; };

  const PAINT = {
    forest(T) {
      return { over: sortY(scatter(20, (r, d, x, y) => {
        const q = r(), s = sz(r, d);
        if (d < 0.2 && q < 0.22) return D.flowers(x, y);
        if (q < 0.1) return d > 0.5 ? D.firefly(x, y - 20) : D.fern(x, y);
        if (q < 0.18) return D.bush(x, y, s * 0.9, d);
        if (q < 0.23) return D.log(x, y, s, d, r, r() < 0.5);
        if (q < 0.27) return D.mush(x, y);
        return r() < 0.3 + d * 0.55 ? D.pine(x, y, s, d) : D.oak(x, y, s, d);
      })) };
    },
    mine(T) {
      return { over: sortY(scatter(31, (r, d, x, y) => {
        const q = r(), s = sz(r, d), lv = lvAt(y), o = oreAt(lv, r);
        if (d < 0.12 && q < 0.35) return D.pine(x, y, s, 0.3);
        if (q < 0.30) return D.ore(x, y, s * 0.9, d, r, r() < 0.5, o);
        if (q < 0.42) return D.orerock(x, y, s, d, r, r() < 0.5, o);
        if (q < 0.5) return D.timber(x, y, s);
        if (q < 0.56) return D.rails(x, y, s, d, r, r() < 0.5);
        if (q < 0.62) return D.coal(x, y);
        return D.rock(x, y, s, d, r, r() < 0.5);
      }, { per: 2, extra: 2 })) };
    },
    ocean(T) {
      const under = `<path d="${seaPath()}" fill="url(#lmsea)"/>
        <path d="${shoreLine()}" fill="none" stroke="#d2b98a" stroke-width="16" opacity=".8" transform="translate(-9 0)"/>
        <path d="${shoreLine()}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="14 8" opacity=".8"><animate attributeName="stroke-dashoffset" values="0;22" dur="3s" repeatCount="indefinite"/></path>`;
      const land = scatter(41, (r, d, x, y) => {
        if (x > shoreX(y) - 12) return null;                                 // nothing on land past the shore
        const q = r(), s = sz(r, d);
        if (x < 40 && q < 0.5) return D.dune(x, y);
        if (q < 0.34) return D.palm(x, y, s, d, r, r() < 0.5);
        if (q < 0.5) return D.crab(x, y, 1, d, r, r() < 0.5);
        if (q < 0.6) return D.shell(x, y);
        if (q < 0.68) return D.star(x, y);
        if (q < 0.73 && d < 0.6) return D.hut(x, y, 0.9, d, r, r() < 0.5);
        if (q < 0.8) return D.rock(x, y, s * 0.7, d, r, r() < 0.5, ['#b8a888', '#7a6e5e']);
        return D.dune(x, y);
      }, { clear: 34 });
      const sea = scatter(43, (r, d, x, y) => {
        if (x < shoreX(y) + 14) return null;
        const q = r(), s = sz(r, d);
        if (q < 0.45) return D.wave(x, y, s);
        if (q < 0.55) return D.searock(x, y, s, d, r, r() < 0.5);
        if (q < 0.62) return D.boat(x, y, 0.9, d, r, r() < 0.5);
        if (q < 0.7) return D.buoy(x, y);
        if (q < 0.78) return D.leapfish(x, y, 1, d, r, r() < 0.5);
        return D.gull(x, y - 30);
      }, { clear: 0, per: 2, extra: 1 });
      return { under, over: sortY([...land, ...sea]), defs: '<linearGradient id="lmsea" x1="0" x2="1"><stop offset="0" stop-color="#6fd0d0"/><stop offset=".35" stop-color="#2f97b8"/><stop offset="1" stop-color="#165a85"/></linearGradient>' };
    },
    farm(T) {
      // A patchwork of fields: wheat, green crops and ploughed earth, with hedges between them.
      const rnd = seeded(51), plots = [];
      const KIND = [['#e8c858', '#c9a23a'], ['#8cc455', '#5a9a38'], ['#a87a4a', '#7a5a30'], ['#b9d97a', '#9ac45a']];
      for (let y = H - 40; y > 20; y -= 64) {
        [[-1, 0], [1, W]].forEach(([side, edge]) => {
          const px = pathXAt(y + 30), x0 = side < 0 ? 0 : px + 40, x1 = side < 0 ? px - 40 : W;
          if (x1 - x0 < 40) return;
          const k = KIND[Math.floor(rnd() * KIND.length)];
          plots.push(`<rect x="${f1(x0 + 4)}" y="${f1(y)}" width="${f1(x1 - x0 - 8)}" height="56" rx="6" fill="${k[0]}" stroke="#5a7a2a" stroke-width="3" opacity=".85"/>`
            + Array.from({ length: 6 }, (_, i) => `<path d="M${f1(x0 + 10)} ${f1(y + 8 + i * 8)}H${f1(x1 - 10)}" stroke="${k[1]}" stroke-width="1.6" opacity=".7"/>`).join(''));
        });
      }
      const over = scatter(53, (r, d, x, y) => {
        const q = r(), s = sz(r, d);
        if (q < 0.18) return D.wheat(x, y, s);
        if (q < 0.28) return D.hay(x, y, s);
        if (q < 0.36) return D.apple(x, y, s);
        if (q < 0.42) return D.chicken(x, y, 1, d, r, r() < 0.5);
        if (q < 0.46) return D.scarecrow(x, y, s);
        if (q < 0.5 && d > 0.15) return D.barn(x, y, s, d, r, r() < 0.5);
        if (q < 0.53) return D.pond(x, y, 0.9);
        return null;
      }, { per: 1, extra: 1, clear: 50 });
      over.push([stopY(15) + 10, D.windmill(stopX(15) > 180 ? stopX(15) - 90 : stopX(15) + 90, stopY(15) + 10, 1.3)]);
      over.push([stopY(10) + 10, D.barn(stopX(10) > 180 ? stopX(10) - 85 : stopX(10) + 85, stopY(10) + 10, 1.3)]);
      return { under: plots.join(''), over: sortY(over) };
    },
    isle(T) {
      // Black sand and surf at the bottom, then jungle, the Cyclops's sheep meadows, and the volcano at the top.
      const under = `<path d="M0 ${H - 60}Q${W / 2} ${H - 90} ${W} ${H - 60}V${H}H0Z" fill="#2f97b8"/><path d="M0 ${H - 60}Q${W / 2} ${H - 90} ${W} ${H - 60}" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="12 8" opacity=".8"/>
        <path d="M30 150L150 18Q180 4 210 18L330 150Z" fill="#3a2a26" stroke="#120a08" stroke-width="2"/><path d="M150 18Q180 4 210 18L200 40Q180 30 160 40Z" fill="#ff6a1a"/><path d="M165 40q-6 40 -20 70M195 40q8 30 24 60" stroke="#ff7a2a" stroke-width="4" fill="none" opacity=".85"/>
        <path d="M170 6q-12 -20 4 -30q16 -10 4 -30" stroke="#888" stroke-width="10" fill="none" opacity=".25" stroke-linecap="round"/>`;
      const over = scatter(61, (r, d, x, y) => {
        const q = r(), s = sz(r, d);
        if (y < 170) return q < 0.5 ? D.lava(x, y, s, d, r, r() < 0.5) : q < 0.65 ? D.vent(x, y) : null;
        if (d < 0.25) return q < 0.35 ? D.palm(x, y, s, d, r, r() < 0.5) : q < 0.5 ? D.crab(x, y, 1, d, r, r() < 0.5) : q < 0.62 ? D.shell(x, y) : null;
        if (d < 0.55) return q < 0.35 ? D.palm(x, y, s, d, r, r() < 0.5) : q < 0.65 ? D.banana(x, y, s, d, r, r() < 0.5) : q < 0.75 ? D.fern(x, y) : null;
        return q < 0.3 ? D.sheep(x, y, s, d, r, r() < 0.5) : q < 0.42 ? D.wall(x, y, s, d, r, r() < 0.5) : q < 0.55 ? D.lava(x, y, s * 0.8, d, r, r() < 0.5) : q < 0.68 ? D.banana(x, y, s, d, r, r() < 0.5) : null;
      }, { per: 2, extra: 1, clear: 50 });
      return { under, over: sortY(over) };
    },
    deep(T) {
      const under = Array.from({ length: 6 }, (_, i) => D.ray(40 + i * 56, H - 300, 1.4)).join('');
      const over = scatter(71, (r, d, x, y) => {
        const q = r(), s = sz(r, d);
        if (d > 0.72) return q < 0.3 ? D.column(x, y, s, d, r, r() < 0.5) : q < 0.45 ? D.jelly(x, y - 30, s) : q < 0.6 ? D.angler(x, y - 20, s, d, r, r() < 0.5) : q < 0.68 ? D.chest(x, y, 1) : q < 0.8 ? D.bubble(x, y) : null;
        if (q < 0.3) return D.kelp(x, y, s);
        if (q < 0.45) return D.coral(x, y, s);
        if (q < 0.58) return D.fish(x, y - 20, s, d, r, r() < 0.5);
        if (q < 0.66) return d > 0.4 ? D.jelly(x, y - 30, s) : D.rock(x, y, s * 0.7, d, r, r() < 0.5, ['#5a6a76', '#1d2a3a']);
        if (q < 0.8) return D.bubble(x, y);
        return null;
      }, { per: 2, extra: 1 });
      over.push([stopY(6), D.wreck(stopX(6) > 180 ? stopX(6) - 92 : stopX(6) + 92, stopY(6) + 10, 1.2, 0.4, null, stopX(6) > 180)]);
      return { under, over: sortY(over) };
    },
  };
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
    const d = road(), P = PAINT[T.decor](T);
    return `<svg class="lm-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><linearGradient id="lmsky" x1="0" y1="0" x2="0" y2="1">${T.sky.map((c, i) => `<stop offset="${i / (T.sky.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>${P.defs || ''}
        <radialGradient id="lmglow" cx="50%" cy="0%" r="60%"><stop offset="0" stop-color="#fff6c0" stop-opacity="${T.decor === 'deep' ? 0 : 0.18}"/><stop offset="1" stop-color="#fff6c0" stop-opacity="0"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#lmsky)"/><rect width="${W}" height="${H}" fill="url(#lmglow)"/>${P.under || ''}
      <path d="${d}" fill="none" stroke="${T.roadEdge}" stroke-width="26" stroke-linecap="round" opacity="${T.current ? 0.5 : 0.9}"/>
      <path d="${d}" fill="none" stroke="${T.road}" stroke-width="20" stroke-linecap="round" opacity="${T.current ? 0.45 : 1}"/>
      <path d="${d}" fill="none" stroke="${T.current ? '#d8fbff' : '#e8cf9a'}" stroke-width="2" stroke-dasharray="2 14" stroke-linecap="round" opacity=".7"/>
      ${P.over || ''}</svg>`;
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
