// Inside a land: a winding path of 35 stops (one per land level) through that land's own scenery.
// Your hero stands on your current level and walks forward after every trip. Keeps, boss lairs,
// tale signposts and the places where the land changes are marked along the way.
window.LandMap = (() => {
  const STOPS = 35, GAP = 74, TOP = 170, BOTTOM = 150, W = 360;
  const H = TOP + (STOPS - 1) * GAP + BOTTOM;
  const st = () => App.state;
  const stopY = i => H - BOTTOM - (i - 1) * GAP;                       // i = 1..35, bottom to top
  const stopX = i => 180 + 92 * Math.sin((i - 1) * 0.62) * (i === 1 ? 0.3 : 1);
  const pathXAt = y => { const i = 1 + (H - BOTTOM - y) / GAP; return 180 + 92 * Math.sin((i - 1) * 0.62); };
  const seeded = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // ---------- each land's look and landmarks ----------
  const THEMES = {
    forest: {
      name: 'Whispering Wood', icon: '🌲', enemy: 'goblin',
      sky: ['#1b3319', '#2f5626', '#5f8f3e', '#a9c97a'],
      road: '#c9a36a', roadEdge: '#7a5a30',
      start: { art: 'fence', label: 'Ashford' },
      notes: { 5: '🌿 Creeping vines start here', 8: '🪵 Ironwood grows past here', 15: '👣 Pip\'s trail', 20: '🍂 Pip\'s family hides near here', 25: '✨ Elderwood, deep in', 35: '💎 The Forest\'s relic shard' },
      bosses: { warchief: 6, goblinking: 35 },
    },
  };
  const has = land => !!THEMES[land];

  // ---------- scenery ----------
  function trees(T) {
    const rnd = seeded(7 + T.name.length), out = [];
    for (let y = H - 30; y > 40; y -= 24) {
      const depth = 1 - y / H;                                         // 0 at the edge of the wood, 1 at its heart
      const n = 2 + Math.floor(rnd() * 2 + depth * 2);
      for (let k = 0; k < n; k++) {
        const x = rnd() * W, px = pathXAt(y);
        if (Math.abs(x - px) < 56 + depth * 6) continue;
        const s = 0.7 + rnd() * 0.5 + depth * 0.5, yy = y + rnd() * 18;
        out.push([yy, rnd() < 0.35 + depth * 0.5 ? pine(x, yy, s, depth) : oak(x, yy, s, depth)]);
      }
      if (rnd() < 0.5) { const x = rnd() * W; if (Math.abs(x - pathXAt(y)) > 30) out.push([y, rnd() < 0.5 ? fern(x, y) : mush(x, y)]); }
    }
    return out.sort((a, b) => a[0] - b[0]).map(t => t[1]).join('');
  }
  const shade = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  function pine(x, y, s, d) {
    const g = shade('#4f8a33', '#1d3f1c', d), g2 = shade('#3e7428', '#14301a', d);
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})"><ellipse cx="0" cy="2" rx="13" ry="3.5" fill="#000" opacity=".22"/>
      <rect x="-2" y="-8" width="4" height="10" fill="#5a3a1e"/><path d="M0 -46L14 -18H7L17 -6H-17L-7 -18H-14Z" fill="${g}" stroke="#14230f" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M0 -46L5 -30M-6 -14L2 -20" stroke="${g2}" stroke-width="2" fill="none"/></g>`;
  }
  function oak(x, y, s, d) {
    const g = shade('#6aa83f', '#24461f', d), g2 = shade('#8cc455', '#2f5a26', d);
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})"><ellipse cx="0" cy="2" rx="14" ry="3.5" fill="#000" opacity=".22"/>
      <rect x="-2.5" y="-12" width="5" height="14" fill="#5a3a1e"/><circle cx="-8" cy="-20" r="10" fill="${g}" stroke="#14230f" stroke-width="1.6"/>
      <circle cx="8" cy="-21" r="10" fill="${g}" stroke="#14230f" stroke-width="1.6"/><circle cx="0" cy="-31" r="11" fill="${g}" stroke="#14230f" stroke-width="1.6"/>
      <circle cx="-3" cy="-33" r="4" fill="${g2}"/></g>`;
  }
  const fern = (x, y) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" stroke="#3f7a2a" stroke-width="2" fill="none" stroke-linecap="round"><path d="M0 0q-8-6-12-14M0 0q8-6 12-14M0 0v-16"/></g>`;
  const mush = (x, y) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect x="-1.5" y="-6" width="3" height="6" fill="#efe3c8"/><path d="M-6 -6q6-8 12 0z" fill="#c0392b" stroke="#2b1b0d" stroke-width="1"/><circle cx="-2" cy="-8" r="1" fill="#fff"/></g>`;
  function road() {
    const pts = Array.from({ length: STOPS }, (_, k) => [stopX(k + 1), stopY(k + 1)]);
    pts.unshift([stopX(1), H - 10]); pts.push([stopX(STOPS), 40]);
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 2] || pts[i - 1], p1 = pts[i - 1], p2 = pts[i], p3 = pts[i + 1] || p2;
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }
  function svg(T) {
    const d = road();
    return `<svg class="lm-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><linearGradient id="lmsky" x1="0" y1="0" x2="0" y2="1">${T.sky.map((c, i) => `<stop offset="${i / (T.sky.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>
        <radialGradient id="lmglow" cx="50%" cy="0%" r="60%"><stop offset="0" stop-color="#fff6c0" stop-opacity=".18"/><stop offset="1" stop-color="#fff6c0" stop-opacity="0"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#lmsky)"/><rect width="${W}" height="${H}" fill="url(#lmglow)"/>
      <path d="${d}" fill="none" stroke="${T.roadEdge}" stroke-width="26" stroke-linecap="round" opacity=".9"/>
      <path d="${d}" fill="none" stroke="${T.road}" stroke-width="20" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#e8cf9a" stroke-width="2" stroke-dasharray="2 14" stroke-linecap="round" opacity=".7"/>
      ${trees(T)}</svg>`;
  }

  // ---------- what's at each stop ----------
  const landLv = land => Data.landLevel(st().lands[land].runs);
  function keepState(enemy, n) {   // the n-th keep (at level 5n)
    const wins = st().enemyWins[enemy], marked = st().marked[enemy] || 0;
    if (n <= wins) return 'taken';
    if (n <= wins + marked) return 'ready';
    return 'later';
  }
  function marks(land, T) {
    const L = landLv(land), seen = (st().story.tales || {})[land] || 0, out = {};
    const add = (lv, m) => (out[lv] ||= []).push(m);
    for (let lv = 5; lv <= 35; lv += 5) {
      add(lv, { kind: 'tale', side: -1, passed: lv <= seen });
      if (lv <= 30 && T.enemy) add(lv, { kind: 'keep', side: 1, n: lv / 5, state: keepState(T.enemy, lv / 5) });
    }
    Object.entries(T.bosses).forEach(([k, lv]) => add(lv, { kind: 'boss', boss: k, side: lv === 35 ? 0 : -1 }));
    Object.entries(T.notes).forEach(([lv, text]) => add(+lv, { kind: 'note', text }));
    return { out, L };
  }
  function markHtml(m, i) {
    const x = stopX(i), y = stopY(i);
    const sideX = s => Math.min(316, Math.max(44, x + s * 82));
    if (m.kind === 'keep') {
      const lbl = m.state === 'taken' ? '✓ taken' : m.state === 'ready' ? '⚔️ raid!' : `keep ${m.n}`;
      return `<button class="lm-mark keep ${m.state}" data-keep="${m.n}" style="left:${sideX(m.side) / W * 100}%;top:${(y - 6) / H * 100}%"><span class="lm-art wide">${Art.piece('gkeep')}</span><small>${lbl}</small></button>`;
    }
    if (m.kind === 'tale') return `<button class="lm-mark tale${m.passed ? ' read' : ''}" data-tale="${i}" style="left:${sideX(m.side) / W * 100}%;top:${(y + 4) / H * 100}%"><span class="lm-sign">📜</span></button>`;
    if (m.kind === 'boss') {
      const C = Boss.CONFIG[m.boss], beaten = ((st().bossWins || {})[m.boss] || 0) > 0, open = Boss.unlocked(m.boss);
      const px = m.side === 0 ? x : sideX(m.side), py = m.side === 0 ? y - 70 : y;
      return `<button class="lm-mark boss${beaten ? ' beaten' : open ? ' open' : ''}" data-boss="${m.boss}" style="left:${px / W * 100}%;top:${py / H * 100}%"><span class="lm-boss">${Art.piece(m.boss) || C.icon}</span><small>${beaten ? '✓ ' : ''}${C.place}</small></button>`;
    }
    return `<div class="lm-note" style="left:${Math.min(290, Math.max(70, x)) / W * 100}%;top:${(y + 27) / H * 100}%">${m.text}</div>`;
  }

  // ---------- the screen ----------
  let land = null, walking = false;
  function open({ land: key } = {}) {
    land = key;
    const T = THEMES[key], { out, L } = marks(key, T);
    const S = st();
    S.mapSeen ||= {};
    const from = Math.min(L, S.mapSeen[key] || L);
    document.getElementById('lm-title').textContent = `${T.icon} ${T.name}`;
    const qHere = Quests.marks().has(key), cap = (S.town || {}).captive, capHere = cap && (cap.enemy === 'dwarf' ? 'mine' : 'forest') === key;
    const stops = Array.from({ length: STOPS }, (_, k) => {
      const i = k + 1, cls = i < L ? 'past' : i === L ? 'here' : 'future';
      return `<button class="lm-stop ${cls}${(out[i] || []).some(m => m.kind === 'boss') ? ' bossstop' : ''}" data-stop="${i}" style="left:${stopX(i) / W * 100}%;top:${stopY(i) / H * 100}%">${i}</button>`;
    }).join('');
    const extra = Object.entries(out).map(([lv, ms]) => ms.map(m => markHtml(m, +lv)).join('')).join('');
    const start = `<div class="lm-start" style="left:${stopX(1) / W * 100}%;top:${(H - 40) / H * 100}%"><span class="lm-art">${Art.piece(T.start.art)}</span><small>⬇ ${T.start.label}</small></div>`;
    const badges = `${qHere ? `<span class="lm-badge quest" style="left:${stopX(L) / W * 100}%;top:${(stopY(L) + 30) / H * 100}%">❗ quest</span>` : ''}${capHere ? `<span class="lm-badge cage" style="left:${stopX(L) / W * 100}%;top:${(stopY(L) + 30) / H * 100}%">🧑‍🌾 ${cap.name}</span>` : ''}`;
    document.getElementById('lm-map').innerHTML = `<div class="lm-inner" style="aspect-ratio:${W}/${H}">${svg(T)}${start}${stops}${extra}${badges}
      <div class="lm-hero" id="lm-hero" style="left:${stopX(from) / W * 100}%;top:${stopY(from) / H * 100}%"><span class="lm-pic">${Hero.portrait()}</span><i>▼</i></div></div>`;
    bar(key, T, L);
    document.querySelectorAll('#lm-map [data-stop]').forEach(b => { b.onclick = () => tapStop(+b.dataset.stop, L); });
    document.querySelectorAll('#lm-map [data-tale]').forEach(b => { b.onclick = () => tapTale(+b.dataset.tale); });
    document.querySelectorAll('#lm-map [data-keep]').forEach(b => { b.onclick = () => tapKeep(+b.dataset.keep, T); });
    document.querySelectorAll('#lm-map [data-boss]').forEach(b => { b.onclick = () => tapBoss(b.dataset.boss); });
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
    const S = st(), btns = [`<button class="big" id="lm-gather">${T.icon} Gather here · Lv ${L}</button>`];
    if (T.enemy && S.marked[T.enemy] > 0) btns.push(`<button class="small danger" id="lm-raid">🔥 Raid a keep${S.marked[T.enemy] > 1 ? ` (${S.marked[T.enemy]})` : ''}</button>`);
    Object.keys(T.bosses).filter(k => Boss.unlocked(k)).forEach(k => btns.push(`<button class="small${(S.bossWins || {})[k] ? ' alt' : ' danger'}" data-bossbtn="${k}">${Boss.CONFIG[k].icon} ${Boss.CONFIG[k].short}${(S.bossWins || {})[k] ? ' · rematch' : ''}</button>`));
    document.getElementById('lm-bar').innerHTML = `<div class="lm-bar-row">${btns.slice(1).join('')}</div>${btns[0]}`;
    document.getElementById('lm-gather').onclick = () => { if (!walking) App.go('gather', { land: key }); };
    const rd = document.getElementById('lm-raid');
    if (rd) rd.onclick = () => App.prepareRaid(T.enemy);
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
    else if (s === 'taken') toast(`Keep ${n}: you took this one.`);
    else toast(`Keep ${n}: its tracks turn up once you reach Lv ${n * 5}.`);
  }
  function tapBoss(k) {
    const C = Boss.CONFIG[k];
    if (Boss.unlocked(k)) Boss.prepare(k);
    else toast(`${C.place}: reach ${THEMES[land].name} Lv ${C.unlock.lv} to find it.`);
  }

  return { has, open, THEMES };
})();
