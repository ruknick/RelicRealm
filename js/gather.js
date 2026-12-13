// Gathering boards (Forest, Iron Hills): match for resources, dig up buried finds,
// break obstacles with the right weapon, chase a runaway, discover a raid target.
window.Gather = (() => {
  // ---------- tuning knobs ----------
  const SIZE = 7;
  const MOVES = 20;
  // Backpack size grows with your level (Data.backpackSize).
  const STAR_CHANCE = 0.03;          // wild tile (4-matches also make one)
  const GOLD_CHANCE = 0.04;          // coin tile
  const BURIED = 3;                  // hidden finds per board
  const DISCOVER_AFTER = 2, DISCOVER_CHANCE = 0.05;   // tracks / rune stone
  const EVENT_AFTER = 3, EVENT_CHANCE = 0.10;         // thief / runaway cart
  const points = len => (len >= 5 ? 3 : len === 4 ? 2 : 1);   // +1 on chain reactions

  const P = {
    stump:   { kind: 'stump',   label: '', mat: 'wood',     hp: 2, art: 'stump', toolOnly: 'axe' },
    thorn:   { kind: 'thorn',   label: '', mat: 'plant',    hp: 1, art: 'thorn', toolOnly: 'axe' },
    locked:  { kind: 'locked',  label: '', mat: 'iron',     hp: 1, lock: true, keyOnly: true, art: 'locked' },
    boulder: { kind: 'boulder', label: '', mat: 'stone',    hp: 3, art: 'boulder', toolOnly: 'pick' },
    vein:    { kind: 'vein',    label: '', mat: 'stone',    hp: 3, art: 'vein', toolOnly: 'pick' },
    thief:   { kind: 'thief',   label: '', mat: 'creature', hp: 1, art: 'thief' },
    cart:    { kind: 'cart',    label: '', mat: 'wood',     hp: 1, art: 'cart' },
    coral:   { kind: 'coral',   label: '', mat: 'stone',    hp: 2, art: 'coral', toolOnly: 'pick' },
    kelp:    { kind: 'kelp',    label: '', mat: 'plant',    hp: 1, art: 'kelp', toolOnly: 'axe' },
    haybale: { kind: 'haybale', label: '', mat: 'plant',    hp: 2, art: 'haybale', toolOnly: 'axe' },
    molehill:{ kind: 'molehill',label: '', mat: 'stone',    hp: 1, art: 'molehill', toolOnly: 'pick' },
    pig:     { kind: 'pig',     label: '', mat: 'creature', hp: 1, art: 'pig' },
    crab:    { kind: 'crab',    label: '', mat: 'creature', hp: 1, art: 'crab', kin: 'sea' },
    monster: { kind: 'monster', label: '', mat: 'creature', hp: 1 },
    tracks:  { kind: 'tracks',  label: '', mat: 'other',    hp: 1, art: 'tracks' },
    fairticket: { kind: 'fairticket', label: '', mat: 'other', hp: 1, art: 'fairticket' },
    rune:    { kind: 'rune',    label: '', mat: 'other',    hp: 1, art: 'rune' },
    ram:     { kind: 'pig',     label: '', mat: 'creature', hp: 1, art: 'sheep' },
  };


  const LANDS = {
    forest: {
      name: 'Forest', icon: '🌲', music: 'forest',
      weights: { wood: 18, stone: 18, hide: 18, berries: 16, leaves: 30 },
      gives: { wood: 'wood', stone: 'stone', hide: 'hide', berries: 'food', gold: 'gold' },
      bag: ['wood', 'stone', 'hide', 'food', 'gold'],
      obstacles: n => [...Array.from({ length: n }, (_, i) => (i % 2 ? 'thorn' : 'stump')), ...(Math.random() < 0.4 ? ['locked'] : [])],
      grow: () => (Math.random() < 0.6 ? 'thorn' : 'stump'),
      growMsg: { thorn: '🌿 A thornbush sprouts up!', stump: '🌳 A tree falls — a new stump!' },
      event: { piece: 'thief', msg: '🏃 A goblin thief grabbed a sack and is running! Catch it →', loot: ['wood', 'stone', 'hide', 'food'] },
      discover: { piece: 'tracks', enemy: 'goblin', spot: '🐾 Fresh goblin tracks! Match next to them to follow.' },
      monster: { name: 'goblin raider', art: 'goblin', icon: `<span class="ico">${Art.piece('goblin')}</span>` },
      finds: 'forest',
      hint: 'Match 3+ to gather. Wield a wood-axe for stumps & thornbushes. Oak & rarer woods sparkle among the logs.',
    },
    mine: {
      name: 'Iron Hills', icon: '⛏️', music: 'mine',
      weights: { stone: 18, ore: 17, coal: 17, gravel: 26, bones: 22 },
      gives: { stone: 'stone', ore: 'iron', coal: 'coal', gold: 'gold' },
      bag: ['stone', 'iron', 'coal', 'gold'],
      obstacles: n => [...Array.from({ length: n }, (_, i) => (i % 2 ? 'vein' : 'boulder')), ...(Math.random() < 0.5 ? ['locked'] : [])],
      grow: () => (Math.random() < 0.7 ? 'boulder' : 'vein'),
      growMsg: { boulder: '🪨 Rocks tumble from the ceiling!', vein: '✨ A new ore vein glints in the wall!' },
      event: { piece: 'cart', msg: '⛏️ A runaway ore cart! Stop it before it rolls off →', loot: ['iron', 'coal', 'stone'] },
      discover: { piece: 'rune', enemy: 'dwarf', spot: 'ᚱ A cracked rune stone… match next to it to read it.' },
      monster: { name: 'cave goblin', art: 'gbrute', icon: '👹' },
      finds: 'mine',
      hint: 'Match ore for iron and coal. Wield a pick for boulders & veins. Silver glints in the ore, gems in the stone.',
    },
  };
  LANDS.ocean = {
    name: 'Sunlit Coast', icon: '🌊', music: 'ocean',
    weights: { water: 18, fish: 17, driftwood: 15, sand: 28, seaweed: 22 },
    gives: { water: 'water', fish: 'herring', driftwood: 'wood', gold: 'gold' },
    bag: ['water', 'herring', 'wood', 'gold'],
    obstacles: n => [...Array.from({ length: n }, (_, i) => (i % 2 ? 'kelp' : 'coral')), ...(Math.random() < 0.4 ? ['locked'] : [])],
    grow: () => (Math.random() < 0.5 ? 'coral' : 'kelp'),
    growMsg: { coral: '🪸 Coral grows over the rocks!', kelp: '🌿 A tangle of kelp washes ashore!' },
    event: { piece: 'crab', msg: '🦀 A giant crab snatched some loot! Only a weapon can stop it →', loot: ['water', 'herring', 'gold'] },
    discover: null,
    monster: { name: 'shore crab', art: 'crab', icon: '🦀', kin: 'sea', hpMul: 1.2 },
    finds: 'ocean',
    hint: 'Water quenches iron; fish feed your raids. Pick coral and cut kelp for oysters. Pearls shimmer among the fish.',
  };
  // ---------- across the sea (reached by boat from the Sunlit Coast) ----------
  LANDS.isle = {
    name: 'Cyclops Isle', icon: '🏝️', music: 'ocean',
    weights: { bamboo: 19, obsidian: 16, coconut: 19, fish: 12, frond: 18, blacksand: 16 },
    gives: { bamboo: 'wood', obsidian: 'stone', coconut: 'food', fish: 'herring', gold: 'gold' },
    bag: ['wood', 'stone', 'food', 'herring', 'wool', 'gold'],
    obstacles: n => [...Array.from({ length: n }, (_, i) => (i % 2 ? 'thorn' : 'boulder')), ...(Math.random() < 0.4 ? ['locked'] : [])],
    grow: () => (Math.random() < 0.6 ? 'boulder' : 'thorn'),
    growMsg: { boulder: '🌋 A rumble from the volcano: rocks tumble down!', thorn: '🌴 Jungle creeps over the path!' },
    event: { piece: 'ram', msg: '🐑 A giant ram broke away from the flock! Catch it before it bolts →', loot: ['wool', 'wool', 'food'] },
    discover: null,
    monster: { name: 'giant sheep', art: 'sheep', icon: '🐑', harmless: true },
    finds: 'ocean',
    hint: 'Coconuts feed you, bamboo builds, obsidian is hard black stone. Catch the giant sheep for their wool: you need it for deep-water sails.',
  };
  LANDS.deep = {
    name: 'The Deep', icon: '🐚', music: 'ocean',
    weights: { water: 22, fish: 22, seaweed: 24, sand: 14, driftwood: 18 },
    gives: { water: 'water', fish: 'herring', driftwood: 'wood', gold: 'gold' },
    bag: ['water', 'herring', 'wood', 'gold'],
    obstacles: n => [...Array.from({ length: n }, (_, i) => (i % 2 ? 'kelp' : 'coral')), ...(Math.random() < 0.5 ? ['locked'] : [])],
    grow: () => (Math.random() < 0.5 ? 'coral' : 'kelp'),
    growMsg: { coral: '🪸 Coral grows in the dark!', kelp: '🌿 Kelp drifts across the seabed!' },
    event: { piece: 'crab', msg: '🦀 A deep crab grabbed some treasure! Only a weapon can stop it →', loot: ['herring', 'gold', 'water'] },
    discover: null,
    monster: { name: 'deep crab', art: 'crab', icon: '🦀', kin: 'sea', hpMul: 1.4 },
    finds: 'ocean',
    hint: 'Pearls and fine fish shine in the deep. Deep crabs hit hard: bring sea gear and food.',
  };
  const SCENE_OF = { isle: 'ocean', deep: 'ocean' };

  // ---------- each land's own blocker (arrives at land Lv 5) ----------
  const BLOCKERS = {
    forest: { kind: 'vine', name: 'creeping vines', hp: 1, spreads: true, rows: [1, 6],
      intro: '🌿 New: <b>Creeping vines!</b> They choke a tile and spread every few moves. Match beside them to tear them out.' },
    mine: { kind: 'crystal', name: 'crystal clusters', hp: 2, spreads: false, rows: [1, 6], give: 'silver',
      intro: '💎 New: <b>Crystal clusters!</b> They take two matches beside them to shatter — and hide a little silver.' },
    farm: { kind: 'thistle', name: 'thistles', hp: 1, spreads: true, rows: [1, 6],
      intro: '🌱 New: <b>Thistles!</b> They choke the field and spread every few moves. Match beside them to pull them up.' },
    isle: { kind: 'lavarock', name: 'lava rocks', hp: 2, spreads: false, rows: [1, 6], give: 'stone',
      intro: '🌋 New: <b>Lava rocks!</b> Still glowing from the volcano. Two matches beside them crack them open.' },
    deep: { kind: 'barnacle', name: 'barnacle rocks', hp: 1, spreads: true, rows: [3, 6], give: 'pearl',
      intro: '🐚 New: <b>Barnacles!</b> They crust the seabed and spread. Match beside them to scrape them off — some hide pearls.' },
    ocean: { kind: 'barnacle', name: 'barnacle rocks', hp: 1, spreads: true, rows: [4, 6], give: 'pearl',
      intro: '🐚 New: <b>Barnacles!</b> They crust over the shore rows and spread with the tide. Match beside them to scrape them off.' },
  };
  const BLOCKER_LV = 5;
  const blockerCount = L => (L < BLOCKER_LV ? 0 : Math.min(4, 2 + Math.floor((L - BLOCKER_LV) / 10)));
  const spreadEvery = L => Math.max(4, 7 - Math.floor(L / 10));
  // The board must stay playable: obstacles, blockers and monsters together never fill more than ~a quarter of it.
  const CLUTTER_MAX = 12;
  const clutter = () => board.pieces.length;

  // ---------- trip goals: two per trip, 1-3 stars ----------
  const GOAL_RES = { isle: ['wood', 'food', 'herring'], deep: ['herring', 'water'], farm: ['wheat', 'food'], forest: ['wood', 'hide', 'food'], mine: ['iron', 'coal', 'stone'], ocean: ['herring', 'water', 'wood'] };
  const BREAK = { isle: ['boulder', 'thorn'], deep: ['coral', 'kelp'], farm: ['haybale', 'molehill'], forest: ['stump', 'thorn'], mine: ['boulder', 'vein'], ocean: ['coral', 'kelp'] };
  const BREAK_NAME = { isle: 'rocks or jungle', deep: 'coral or kelp', farm: 'hay bales or molehills', forest: 'stumps or thornbushes', mine: 'boulders or veins', ocean: 'coral or kelp' };
  const STAR_RARE = { isle: 'wool', deep: 'pearl', farm: 'egg', forest: 'oak', mine: 'silver', ocean: 'pearl' };
  function makeGoals(L) {
    const res = pick(GOAL_RES[land.key]);
    const goals = [{ type: 'collect', key: res, need: Math.min(16, 6 + Math.floor(L / 4)), have: 0,
      text: n => `Gather ${n} ${label(res)}` }];
    const second = [
      { type: 'break', need: Math.min(4, 2 + Math.floor(L / 8)), have: 0, text: n => `Break ${n} ${BREAK_NAME[land.key]}` },
      { type: 'slay', need: Math.min(4, 1 + Math.floor(L / 8)), have: 0, text: n => `${land.monster.harmless ? 'Catch' : 'Defeat'} ${n} ${land.monster.name}${n > 1 ? 's' : ''}` },
    ];
    if (L >= BLOCKER_LV) second.push({ type: 'blocker', need: Math.min(8, 3 + Math.floor(L / 6)), have: 0, text: n => `Clear ${n} ${BLOCKERS[land.key].name}` });
    goals.push(pick(second));
    return goals;
  }
  function goalProgress(type, key, n = 1) {
    if (!run || !run.goals) return;
    run.goals.forEach(gl => {
      if (gl.type !== type || (gl.key && gl.key !== key) || gl.have >= gl.need) return;
      gl.have = Math.min(gl.need, gl.have + n);
      if (gl.have >= gl.need) {
        gl.doneAt = run.moves;
        board.toast(`🎯 Goal complete: ${gl.text(gl.need)}!`, 'win', 2000);
        Sound.sfx('rare');
      }
    });
    hudGoals();
  }
  const starsNow = () => {
    const done = run.goals.filter(x => x.have >= x.need);
    return done.length === 2 ? (done.every(x => x.doneAt >= 5) && !run.extraUsed ? 3 : 2) : done.length;
  };
  function hudGoals() {
    const el = document.getElementById('g-goals');
    if (!el || !run) return;
    if (run.siege) { siegeHud(); return; }
    el.innerHTML = '🎯 ' + run.goals.map(x => `<span class="gl${x.have >= x.need ? ' done' : ''}">${x.text(x.need)} <b>${x.have}/${x.need}</b></span>`).join('')
      + `<span class="gl-stars">${'★'.repeat(starsNow())}${'☆'.repeat(3 - starsNow())}</span>`
      + (run.intercept ? `<span class="gl quest${run.vanKills >= run.vanNeed ? ' done' : ''}">⚔️ Beat the war party's vanguard <b>${Math.min(run.vanKills, run.vanNeed)}/${run.vanNeed}</b></span>` : '')
      + (run.rescue ? `<span class="gl quest${run.rescue.done ? ' done' : ''}">🧑‍🌾 Free ${run.rescue.name}${run.rescue.done ? ' ✓' : run.rescue.failed ? ' — next time' : ` <b>${Math.max(0, run.rescue.moves - run.movesMade)} moves left</b>`}</span>` : '')
      + (run.quest ? `<span class="gl quest${run.quest.done ? ' done' : ''}">📜 ${run.quest.step.text.replace(/ \([^)]*\)$/, '')}${questCount()}</span>` : '');
  }
  // ---------- quest steps on this board ----------
  const questCount = () => {
    const Q = run.quest, s = Q.step;
    if (Q.done) return ' ✓';
    if (s.type === 'clear') return ` <b>${run.qCount}/${s.n}</b>`;
    if (s.type === 'survive') return ` <b>${Math.min(run.movesMade, s.moves)}/${s.moves}</b>`;
    if (s.type === 'rescue') return ` <b>${Math.max(0, s.moves - run.movesMade)} moves left</b>`;
    if (s.type === 'find' && s.count) return ` <b>${Quests.progress(Q.q)}</b>`;
    return '';
  };
  function questSetup() {
    const Q = run.quest, s = Q.step;
    run.qCount = 0;
    const mid = board.tileCells(r => r >= 2 && r <= 5).filter(([r, c]) => !board.buried.has(`${r},${c}`) && c >= 1 && c <= 5);
    if (s.type === 'find' && mid.length) {
      const [r, c] = pick(mid), k = `${r},${c}`;
      board.buried.set(k, 'quest');
      board.shown.add(k);
      Q.msg = `📜 ${s.item[0].toUpperCase() + s.item.slice(1)} is buried here — clear the glinting tile to dig it up!`;
    } else if (s.type === 'hunt') {
      const f = s.foe, p = spawnMonster(false);
      if (p) {
        const hp = Math.round(p.hp * f.hpMul);
        Object.assign(p, { name: f.name, art: f.art, questFoe: true, hp, maxHp: hp, armor: (p.armor || 1) + (f.cronies ? 1 : 0), weapon: f.weapon || p.weapon });
        monLabel(p);
      }
      for (let i = 0; i < (f.cronies || 0); i++) spawnMonster(false);
      Q.msg = `${f.icon} <b>${f.name}</b> is on this board! Take it down with your weapon.`;
    } else if (s.type === 'rescue' && mid.length) {
      const [r, c] = mid.sort((a, b) => Math.abs(a[0] - 3.5) + Math.abs(a[1] - 3) - Math.abs(b[0] - 3.5) - Math.abs(b[1] - 3))[0];
      board.addPiece({ kind: 'captive', label: s.who, mat: 'other', hp: 3, art: 'prisoner', name: s.who }, r, c, 1);
      spawnMonster(false);
      Q.msg = `🧒 ${s.who} is stranded on the rocks! Match beside him 3 times to free him — within ${s.moves} moves.`;
    } else if (s.type === 'clear') {
      const spots = blockerSpots().sort(() => Math.random() - 0.5);
      for (let i = board.piecesOf(BLOCKERS[land.key].kind).length; i < s.n + 1 && spots.length; i++) addBlocker(...spots.pop());
      Q.msg = `📜 Clear ${s.n} ${BLOCKERS[land.key].name} this trip!`;
    } else if (s.type === 'survive') {
      run.mon.max += 2; run.mon.every = Math.max(2, run.mon.every - 1);
      spawnMonster(false);
      if (run.lv.growEvery) run.lv = { ...run.lv, growEvery: Math.max(2, run.lv.growEvery - 1) };
      Q.msg = `📜 You carry the oath-stone. Survive ${s.moves} moves without collapsing — the deep hills fight back.`;
    }
  }
  function questDone(cell) {
    const Q = run.quest;
    if (!Q || Q.done) return;
    Q.done = true;
    Quests.advance(Q.qid);
    run.finds.push(`📜 ${Q.q.title}: step done!`);
    if (cell) board.celebrate(cell, { icon: '📜', title: 'Quest step done!', sub: `${Q.q.title} — tell ${Lore.CAST[Q.q.who].name} back home.`, rare: true });
    else board.toast(`📜 Quest step done: ${Q.q.title}!`, 'win', 2400);
    Sound.sfx('rare');
    hudGoals();
  }

  function addBlocker(r, c, appear = false) {
    const B = BLOCKERS[land.key];
    return board.addPiece({ kind: B.kind, label: '', mat: 'other', hp: B.hp, art: B.kind }, r, c, 1, appear);
  }
  function blockerSpots() {
    const [lo, hi] = BLOCKERS[land.key].rows;
    return board.tileCells(r => r >= lo && r <= hi);
  }
  // A "clear the blockers" goal must always be finishable: while it's unfinished and fewer are left on
  // the board than you still need, a fresh one pushes up every couple of moves.
  async function topUpBlockers() {
    const B = BLOCKERS[land.key], gl = run.goals.find(g => g.type === 'blocker' && g.have < g.need);
    if (!gl) return;
    const left = gl.need - gl.have, onBoard = board.piecesOf(B.kind).length;
    if (onBoard >= Math.min(left, 3) || ++run.sinceTopUp < 2 || clutter() >= CLUTTER_MAX + 2) return;
    run.sinceTopUp = 0;
    const spots = blockerSpots();
    if (!spots.length) return;
    const [r, c] = pick(spots);
    addBlocker(r, c, true);
    board.render();
    board.toast({ isle: '🌋 Obsidian cracks up through the ground!', deep: '🐚 Barnacles crust a rock!', forest: '🌿 Fresh vines creep in!', farm: '🌱 A new thistle sprouts!', ocean: '🐚 The tide drops a barnacle rock!', mine: '💎 A crystal cluster pushes up through the rock!' }[land.key], 'alert', 1400);
    await board.wait(250);
  }
  async function spreadBlockers() {
    const B = BLOCKERS[land.key];
    if (!B.spreads || run.landLv < BLOCKER_LV || ++run.sinceSpread < spreadEvery(run.landLv)) return;
    run.sinceSpread = 0;
    const have = board.piecesOf(B.kind);
    if (!have.length || have.length >= 6 || clutter() >= CLUTTER_MAX) return;
    const [lo, hi] = B.rows;
    const from = pick(have);
    const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dr, dc]) => [from.r + dr, from.c + dc])
      .filter(([r, c]) => r >= lo && r <= hi && c >= 0 && c < SIZE && board.isTile(board.grid[r][c]));
    if (!opts.length) return;
    const [r, c] = pick(opts);
    addBlocker(r, c, true);
    board.render();
    board.toast({ deep: '🐚 The barnacles spread across the seabed!', forest: '🌿 The vines creep further!', farm: '🌱 The thistles spread!', ocean: '🐚 The tide spreads the barnacles!' }[land.key], 'alert', 1400);
    await board.wait(300);
  }

  // The Golden Fields: a peaceful farm. Resources only — no boss, no raid.
  LANDS.farm = {
    name: 'Golden Fields', icon: '🌾', music: 'home',
    weights: { wheat: 22, apple: 18, hay: 32, clover: 28 },
    gives: { wheat: 'wheat', apple: 'food', gold: 'gold' },
    bag: ['wheat', 'food', 'meat', 'gold'],
    obstacles: n => [...Array.from({ length: n }, (_, i) => (i % 2 ? 'molehill' : 'haybale')), ...(Math.random() < 0.35 ? ['locked'] : [])],
    grow: () => (Math.random() < 0.5 ? 'haybale' : 'molehill'),
    growMsg: { haybale: '🌾 Another hay bale gets stacked in the field!', molehill: '🕳️ A mole pops up!' },
    event: { piece: 'pig', msg: '🐖 A pig broke out of its pen! Catch it before it bolts →', loot: ['meat', 'meat', 'food'] },
    discover: null,
    monster: { name: 'chicken', art: 'chicken', icon: '🐔', harmless: true },
    finds: 'farm',
    hint: 'Wheat bakes bread; apples and chickens feed you. Chop hay bales with a wood-axe, dig molehills with a pick. Eggs hide in the hay.',
  };

  // Defending Ashford in person: your camp's defenses and Storehouse on the board, raiders marching up from below.
  LANDS.siege = {
    name: 'Ashford', icon: '🏘️', music: 'forest', siege: true,
    weights: { wood: 22, stone: 22, hide: 14, berries: 14, leaves: 28 },
    gives: { wood: 'wood', stone: 'stone', gold: 'gold' },
    bag: ['wood', 'stone', 'gold'],
    obstacles: () => [], grow: () => null, growMsg: {}, event: null, discover: null,
    monster: { name: 'raider', art: 'goblin', icon: '⚔️' }, finds: 'forest',
    hint: 'Swing at raiders before they reach your walls. Match beside a damaged wall or the Storehouse to repair it. Towers shoot on their own.',
  };
  const SIEGE_MOVES = 20;
  const DEF_ART = { fence: 'fence', palisade: 'palisade', wall: 'swall', tower: 'tower', gate: 'gate', trap: 'trap', runestone: 'rocks', bulwark: 'swall' };
  const pieceAt = (r, c) => board.pieces.find(p => p.r === r && c >= p.c && c < p.c + (p.w || 1));
  function siegeSetup(o) {
    const S = run.siege = { ...o, killed: 0, spawned: 0, smashed: [], sinceSpawn: 0 };
    const plan = Data.monsterPlan(4 + 8 * (o.tier - 1));
    S.hp = Math.round(plan.hp * (o.enemy === 'dwarf' ? 1.4 : 1.2)); S.armor = o.tier; S.weapon = o.tier;
    S.art = o.enemy === 'dwarf' ? 'guard' : o.tier >= 3 ? 'gbrute' : 'goblin';
    S.name = o.enemy === 'dwarf' ? 'dwarf raider' : 'goblin raider';
    S.dmg = 1 + (o.tier >= 3 ? 1 : 0);
    // The Storehouse keep across the top, then every defense from Your Camp (camp rows 0-3 → board rows 0-3).
    const K = Camp.keepNow();
    S.keep = board.addPiece({ kind: 'keep', label: '', mat: 'creature', hp: K.hp, art: 'pkeep', ward: true }, 0, 2, 3);
    Object.entries(Camp.layout().cells).forEach(([k, kind]) => {
      const [r, c] = k.split(',').map(Number), d = Camp.DEF[kind];
      if (!d || r > 3 || pieceAt(r, c)) return;
      board.addPiece({ kind: 'def', defKind: kind, label: kind === 'bulwark' ? '🛡️' : kind === 'runestone' ? '🪨' : '', mat: 'creature', hp: d.hp, art: DEF_ART[kind], ward: true, tower: !!d.tower, trap: !!d.trap, key: k }, r, c, 1);
    });
    for (let i = 0; i < 2; i++) siegeSpawn(false);
  }
  function siegeSpawn(appear = true) {
    const S = run.siege;
    if (S.spawned >= S.size) return null;
    const spots = board.tileCells(r => r === SIZE - 1);
    if (!spots.length) return null;
    const [r, c] = pick(spots);
    S.spawned++;
    return board.addPiece({ ...P.monster, hp: S.hp, armor: S.armor, weapon: S.weapon, art: S.art, name: S.name, label: '', raider: true }, r, c, 1, appear);
  }
  const raidersLeft = () => run.siege.size - run.siege.killed;
  function siegeKill(p, cell) {
    const S = run.siege;
    S.killed++;
    addToBackpack('gold', 1 + Math.floor(Math.random() * 2), cell);
    board.gainEnergy(2); board.float(cell, '+2 ⚡', 'gain');
    xp(Data.XP.monster);
    if (raidersLeft() > 0) board.toast(`⚔️ Raider down! ${raidersLeft()} left.`, 'win', 1200);
  }
  async function siegeAct() {
    const S = run.siege, raiders = () => board.piecesOf('monster').filter(m => !m.gone);
    // Towers fire at the nearest raider within 3 steps.
    for (const t of board.pieces.filter(x => x.tower && !x.gone)) {
      const near = raiders().map(m => [m, Math.abs(m.r - t.r) + Math.abs(m.c - t.c)]).filter(([, d]) => d <= 3).sort((a, b) => a[1] - b[1])[0];
      if (!near) continue;
      board.float([near[0].r, near[0].c], '🏹 −1', 'loss');
      const cell = [near[0].r, near[0].c];
      if (board.hurt(near[0], 1)) siegeKill(near[0], cell);
      await board.wait(120);
    }
    // Raiders march up; anything in their way gets hit.
    for (const m of raiders().sort((a, b) => a.r - b.r)) {
      if (m.gone) continue;
      const tryCells = [[m.r - 1, m.c], [m.r, m.c + (m.c < 3 ? 1 : -1)], [m.r, m.c + (m.c < 3 ? -1 : 1)]];
      let acted = false;
      for (const [r, c] of tryCells) {
        if (r < 0 || c < 0 || c >= SIZE) continue;
        const t = board.grid[r][c];
        if (board.isTile(t)) { if (r === m.r - 1 || !pieceAt(m.r - 1, m.c)?.ward) { board.movePiece(m, r, c); acted = true; break; } continue; }
        const x = pieceAt(r, c);
        if (!x || !x.ward) continue;   // another raider: try to step round it
        if (x.trap) { board.removePiece(x, 'broken'); S.smashed.push(x.key); board.float([m.r, m.c], '🕳️ trap!', 'gain'); if (board.hurt(m, 4)) siegeKill(m, [m.r, m.c]); acted = true; break; }
        if (Math.random() < 0.75) {
          x.hp -= S.dmg; board.float([r, c], `💥 −${S.dmg}`, 'loss');
          if (x.hp <= 0) {
            if (x === S.keep) { x.hp = 0; board.render(); return 'fell'; }
            board.removePiece(x, 'broken'); S.smashed.push(x.key);
            board.toast(`💥 They smashed a ${Camp.DEF[x.defKind].name.toLowerCase()}!`, 'alert', 1400);
          }
          Sound.sfx('slash');
        }
        acted = true; break;
      }
      if (!acted) continue;
    }
    if (++S.sinceSpawn >= 2) { S.sinceSpawn = 0; siegeSpawn(); if (Math.random() < 0.4) siegeSpawn(); }
    board.renderPieces();
    return null;
  }
  function siegeHud() {
    const S = run.siege, el = document.getElementById('g-goals');
    el.innerHTML = `🏰 <span class="gl">Storehouse <b>${Math.max(0, S.keep.hp)}/${S.keep.maxHp}</b></span><span class="gl">⚔️ Raiders left <b>${raidersLeft()}/${S.size}</b></span><span class="gl">Hold for <b>${run.moves}</b> more moves</span>`;
    document.getElementById('g-finds').textContent = S.story ? '📜 A story siege' : `${S.enemy === 'dwarf' ? '⚒️ Dwarves' : '🔥 Goblins'} at the walls`;
  }
  function finishSiege(held, why) {
    if (run.ended) return;
    run.ended = true;
    board.stop();
    land.bag.forEach(t => { App.state.stockpile[t] += run.backpack[t]; });
    App.save();
    const S = run.siege;
    Camp.siegeOver({ held, played: true, enemy: S.enemy, tier: S.tier, size: S.size, killed: S.killed, smashed: S.smashed, why, banked: run.backpack, xp: run.xp, story: S.story });
  }

  const TOOL_BONUS = { wood: 'hatchet', hide: 'knife' };

  let board = null;
  let run = null;
  let land = LANDS.forest;

  const label = t => Data.RESOURCES[t].label;
  const bagTotal = () => land.bag.reduce((s, t) => s + run.backpack[t], 0);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const has = k => App.state.inventory[k] > 0;
  const midOf = p => [p.r, p.c + Math.floor(p.w / 2)];

  const SCALES = ['stump', 'thorn', 'boulder', 'vein', 'coral', 'kelp', 'haybale', 'molehill'];
  function addObstacle(kind, r, c, appear = false) {
    const spec = { ...P[kind] };
    if (SCALES.includes(kind)) spec.hp += run.lv.hpBonus;
    // Tougher stumps and richer veins appear as the land levels up (they need better tools).
    const L = run.landLv, roll2 = Math.random();
    if (kind === 'stump') {
      const t = L >= 12 && roll2 < 0.25 ? 3 : L >= 10 && roll2 < 0.5 ? 2 : L >= 6 && roll2 < 0.15 ? 2 : 1;
      // Ironwood stumps are tough but an iron wood-axe can fell them (no steel needed to get started on steel).
      Object.assign(spec, { hard: Math.min(t, 2), wood: ['wood', 'oak', 'ironwood'][t - 1], art: ['stump', 'stumpoak', 'stumpiron'][t - 1] });
    }
    if (kind === 'vein') {
      const t = L >= 25 && roll2 < 0.25 ? 3 : L >= 10 && roll2 < 0.45 ? 2 : L >= 6 && roll2 < 0.1 ? 2 : 1;
      Object.assign(spec, { hard: t, ore: ['iron', 'silver', 'starsilver'][t - 1], art: ['vein', 'veinsilver', 'veinstar'][t - 1] });
    }
    if (kind === 'locked') {
      // Higher land levels bring gold and crystal chests.
      const L = run.landLv, roll = Math.random();
      spec.lockTier = L >= 20 && roll < 0.3 ? 3 : L >= 10 && roll < 0.55 ? 2 : 1;
      spec.art = ['locked', 'lockedgold', 'lockedcrystal'][spec.lockTier - 1];
    }
    return board.addPiece(spec, r, c, 1, appear);
  }
  function xp(n, why) {
    const lv = App.addXP(n);
    run.xp += n;
    hudLevel();
    if (lv) board.renderHealth(true);   // the level-up card (shown by App) also restores your health
  }
  function hudLevel() {
    const st = App.state, L = App.level;
    const a = Data.xpForLevel(L), b = Data.xpForLevel(L + 1);
    document.getElementById('g-level').innerHTML = `⭐ ${L} <span class="xpbar"><i style="width:${Math.round((st.xp - a) / (b - a) * 100)}%"></i></span> · ${land.icon} Lv ${run.landLv}`;
  }

  const needsKey = () => board.piecesOf('locked').length > 0 && App.state.inventory.key < 1;

  function randType() {
    const roll = Math.random();
    if (roll < STAR_CHANCE) return 'star';
    if (roll < STAR_CHANCE + GOLD_CHANCE) return 'gold';
    const W = land.weights;
    const total = Object.values(W).reduce((a, b) => a + b, 0);
    let x = Math.random() * total, type = Object.keys(W)[0];
    for (const [t, w] of Object.entries(W)) if ((x -= w) < 0) { type = t; break; }
    // Rarer woods / ores sprinkle in, more often as the land levels up.
    if (run) {
      let y = Math.random() * 100 / (App.state.inventory.horseshoe ? 1.15 : 1);   // Golden Horseshoe: rares 15% more often
      for (const [rare, fam] of Object.entries(Data.FAMILY)) {
        if (fam !== type || (Data.RARE_LAND[rare] && Data.RARE_LAND[rare] !== land.key)) continue;
        if ((y -= Data.RARE[rare](run.landLv)) < 0) return rare;
      }
    }
    return type;
  }

  // ---------- backpack ----------
  function addToBackpack(type, n, cell, delay = 0) {
    goalProgress('collect', type, n);
    if (!(type in run.backpack)) { run.extra[type] = (run.extra[type] || 0) + n; App.state.stockpile[type] += n; App.save(); board.float(cell, `+${n} ${label(type)}`, 'gain', delay); return; }
    const add = Math.min(n, run.cap - used());
    if (add > 0) {
      run.backpack[type] += add;
      board.float(cell, `+${add} ${label(type)}`, type === 'gold' ? 'gold' : 'gain', delay);
    }
    if (add < n) {
      run.overflow += n - add;
      if (add === 0) board.float(cell, 'Full!', 'loss', delay);
    }
    if (used() >= run.cap * 0.7) tip('pack');
    if (used() >= run.cap && !run.fullWarned) {
      run.fullWarned = true;
      board.toast('Backpack full! Head home when you\'re ready.', 'win', 2600);
    }
    hud();
  }

  // ---------- finds ----------
  function applyFind(id, cell, delay = 0) {
    if (id === 'quest') {
      const Q = run.quest, r = Quests.found(Q.qid);
      Q.done = true;   // one quest find per trip
      if (Q.step.count && Quests.boardStep(land.key)?.qid === Q.qid) Q.partial = r.sub.match(/\((\d+\/\d+)\)/)?.[1];
      run.finds.push(`📜 ${r.title.replace(/!$/, '')}`);
      board.celebrate(cell, { icon: r.art ? Art.any(r.art) : r.icon, title: r.title, sub: `📜 ${r.sub}`, rare: true });
      xp(Data.XP.find); Sound.sfx('rare'); hudGoals();
      return;
    }
    const info = Data.FIND_INFO[id];
    const st = App.state;
    let detail = '';
    switch (id) {
      case 'cache': for (let i = 0; i < 3; i++) addToBackpack(pick(['wood', 'stone', 'hide']), 1, cell, delay + i * 200); break;
      case 'basket': addToBackpack(land.key === 'ocean' ? 'herring' : 'food', 3, cell, delay); break;
      case 'sack': addToBackpack('wheat', 4, cell, delay); break;
      case 'eggs': addToBackpack('egg', 3, cell, delay); break;
      case 'orepocket': addToBackpack('iron', 3, cell, delay); break;
      case 'coalseam': addToBackpack('coal', 3, cell, delay); break;
      case 'nugget': addToBackpack('gold', 3, cell, delay); break;
      case 'pearl': addToBackpack('pearl', 1, cell, delay); addToBackpack('gold', 2, cell, delay + 200); discoverMaterial('pearl', cell); break;
      case 'barrel': addToBackpack('water', 3, cell, delay); break;
      case 'lostclub': App.addGear('baxe1'); break;
      case 'sling': App.addGear('bow1'); break;
      case 'key': st.inventory.key++; break;
      case 'chart': detail = App.grantChart(); break;
      case 'page': { const n = Lore.findPage(); detail = n ? `Page ${n} of the Old King's diary — read it when you get home.` : ''; break; }
      case 'runescrap':
      case 'scrap': {
        const enemy = id === 'runescrap' ? 'dwarf' : 'goblin';
        st.scraps[enemy]++;
        detail = `${st.scraps[enemy]}/3 to a hidden ${enemy === 'dwarf' ? 'dwarf cache' : 'goblin stash'}`;
        if (st.scraps[enemy] >= 3) {   // a full map leads to their loot, not a new keep (keeps come every 5 land levels)
          st.scraps[enemy] -= 3;
          const spoil = App.rollSpoil(enemy);
          App.grantSpoil(spoil);
          addToBackpack('gold', 10, cell, delay + 200);
          detail = `map complete — you dig up their stash: 10 gold + ${App.spoilName(spoil)}!`;
        }
        break;
      }
      default: break;
    }
    App.save();
    run.finds.push(`${info.icon} ${info.name}`);
    if (id === 'key' && board.piecesOf('locked').some(c => c.lockTier === 1)) detail = 'Now tap 🗝️ Old key, then the locked chest!';
    board.celebrate(cell, { icon: info.art ? Art.any(info.art) : info.icon, title: `${info.name}!`, sub: detail || info.desc, rare: id === 'shard' || id === 'chart' });
    xp(Data.XP.find);
    board.renderWeapons();
    board.renderPieces();
  }

  // Backpack slots in use: what you've gathered plus the food you packed at camp.
  const used = () => bagTotal() + App.pouchTotal();

  // ---------- HUD ----------
  function hud() {
    document.getElementById('g-moves').textContent = run.moves;
    document.querySelector('#screen-gather .moves').classList.toggle('low', run.moves <= 5);
    document.getElementById('bp-total').textContent = used();
    document.getElementById('bp-drawer').classList.toggle('full', used() >= run.cap);
    document.getElementById('bp-fill').style.width = Math.min(100, used() / run.cap * 100) + '%';
    if (packOpen) renderPack();
    document.getElementById('g-exit').classList.toggle('glow', run.fullWarned);
    const keyHere = [...board.buried.values()].includes('key');
    const chest = board.piecesOf('locked')[0];
    const canOpen = chest && ['key', 'goldkey', 'crystalkey'].some(k => App.state.inventory[k] > 0 && Data.WEAPONS[k].unlock >= chest.lockTier);
    document.getElementById('g-finds').textContent = `🔍 ${board.buried.size} buried` +
      (chest ? (canOpen ? ' · 🔑 can open!' : chest.lockTier > 1 ? ` · 🔒 ${Data.CHEST_TIERS[chest.lockTier]} key` : keyHere ? ' · 🔒 key buried' : '') : '');
    const ev = run.eventPiece && !run.eventPiece.gone;
    document.getElementById('gather-hint').textContent = board.armedHint() ||
      (ev ? ({ forest: 'Catch the thief: only a weapon can stop it!', mine: 'Stop the cart: match next to it or hit it!', ocean: 'Stop the crab: only a weapon can!', deep: 'Stop the crab: only a weapon can!', isle: 'Catch the ram before it bolts!', farm: 'Catch the pig before it bolts!' }[land.key])
        : land.discover && board.piecesOf(land.discover.piece).length ? land.discover.spot : land.hint);
  }

  function buildBackpack() {
    document.getElementById('bp-cap').textContent = `/${Data.backpackSize(App.level)}`;
    setPack(packOpen);
    document.getElementById('bp-btn').onclick = () => { setPack(!packOpen); };
  }
  // The backpack drawer under the board: open or closed (remembered on this device).
  let packOpen = (() => { try { return localStorage.getItem('rr-pack-open') !== '0'; } catch (e) { return true; } })();
  function setPack(open) {
    packOpen = open;
    try { localStorage.setItem('rr-pack-open', open ? '1' : '0'); } catch (e) { /* ignore */ }
    document.getElementById('bp-drawer').classList.toggle('open', open);
    document.getElementById('bp-chev').textContent = open ? '▾' : '▴';
    if (open && run) renderPack();
  }

  // The backpack, opened over the board.
  const TILE_OF = { wool: 'wool', wheat: 'wheat', meat: 'meat', herring: 'fish', wood: 'wood', stone: 'stone', hide: 'hide', food: 'berries', gold: 'gold', iron: 'ore', coal: 'coal', water: 'water' };
  // Everything you've picked up this trip, one stack per kind.
  function renderPack() {
    const stack = (t, n, extra) => `<div class="bp-stack${extra ? ' sent' : ''}" title="${label(t)}"><span class="gem art g-${TILE_OF[t] || t}">${Art.tile(TILE_OF[t] || t)}</span><b>${n}</b><small>${label(t)}</small></div>`;
    const bag = land.bag.filter(t => run.backpack[t] > 0).map(t => stack(t, run.backpack[t]));
    const extra = Object.entries(run.extra || {}).filter(([, n]) => n > 0).map(([t, n]) => stack(t, n, true));
    const food = App.pouchList().map(k => `<div class="bp-stack packed" title="${App.foodName(k)}">${Data.ITEMS[k] ? `<span class="wicon">${Data.ITEMS[k].art ? Art.piece(Data.ITEMS[k].art) : Data.ITEMS[k].icon}</span>` : `<span class="gem art g-${TILE_OF[k] || k}">${Art.tile(TILE_OF[k] || k)}</span>`}<b>${App.pouch()[k]}</b><small>${App.foodName(k)}</small></div>`);
    document.getElementById('bp-pop').innerHTML = (bag.length || extra.length || food.length)
      ? `<div class="bp-stacks">${food.join('')}${bag.join('')}${extra.join('')}</div>${run.overflow ? `<p class="bp-note">${run.overflow} more didn't fit.</p>` : ''}`
      : '<p class="bp-note">Empty — make matches to fill it.</p>';
  }

  // First time you collect a rare material: a big reveal explaining what it's for.
  function discoverMaterial(type, cell) {
    const st = App.state;
    if (st.seen[type]) return;
    st.seen[type] = true;
    App.save();
    board.celebrate(cell, { icon: Art.tile(type), title: `${Data.RESOURCES[type].label} discovered!`, sub: Data.RARE_INFO[type].use, rare: true, kicker: '✦ New material ✦' });
  }

  // ---------- roaming monsters ----------
  // A new enemy keep waits to be found at every 5th land level (Lv 5, 10, 15 …), one at a time.
  const keepWaiting = (enemy, L) => Math.floor(L / 5) > App.state.enemyWins[enemy] + App.state.marked[enemy];
  const DWARF = { name: 'dwarf guard', art: 'guard', icon: '⚒️', hpMul: 1.35 };
  function spawnMonster(appear = true) {
    const spots = board.tileCells(r => r >= 1);
    if (!spots.length) return null;
    const [r, c] = pick(spots), plan = run.mon;
    // Deeper in the Iron Hills, dwarf guards patrol alongside the cave goblins.
    const M = land.key === 'mine' && run.landLv >= 8 && Math.random() < 0.5 ? DWARF : land.monster;
    const carries = run.keyCarrier && !board.piecesOf('monster').some(x => x.carriesKey);
    if (carries) run.keyCarrier = false;
    const hp = M.harmless ? 3 + Math.floor(run.landLv / 6) : Math.round(plan.hp * (M.hpMul || 1));
    const p = board.addPiece({ ...P.monster, hp, armor: M.harmless ? 1 : plan.armor, weapon: plan.weapon, art: M.art, kin: M.kin, name: M.name, age: 1, carriesKey: carries }, r, c, 1, appear);
    monLabel(p);
    if (carries && appear) setTimeout(() => board.toast(`🗝️ That ${M.name} has the chest key! Take it down.`, 'alert', 2600), 1500);
    if (appear) {
      board.render();
      if (!M.harmless) tip('monster');
      if (!run.told.monster) {
        run.told.monster = true;
        board.toast(`${M.icon} A ${M.name} appears! It blocks the board and will pick your pack — tap it to swing (costs ⚡).`, 'alert', 3200);
      } else board.toast(`${M.icon} Another ${M.name}!`, 'alert', 1400);
    }
    return p;
  }
  // What each land's monsters carry: scrap iron (goblins), gems & rune scraps (cave goblins), shells & pearls (crabs).
  function monsterDrops(p, cell) {
    const M = land.monster, got = [];
    App.bountyEvent(`kill:${land.key}`);
    const name = M.name[0].toUpperCase() + M.name.slice(1);
    const gain = (t, n, d) => { addToBackpack(t, n, cell, d); got.push(`${n} ${label(t)}`); };
    if (land.key === 'farm') { gain('meat', 1 + Math.floor(Math.random() * 2), 0); if (Math.random() < 0.3) gain('egg', 1, 200); }
    else if (land.key === 'isle') { gain('wool', 1 + Math.floor(Math.random() * 2), 0); if (Math.random() < 0.25) gain('food', 2, 200); }
    else if (land.key === 'deep') { gain('herring', 1 + Math.floor(Math.random() * 2), 0); if (Math.random() < 0.3) gain('finefish', 1, 200); if (Math.random() < 0.15) gain('pearl', 1, 300); }
    else if (land.key === 'ocean') { gain('herring', 1 + Math.floor(Math.random() * 2), 0); if (Math.random() < 0.12) gain('pearl', 1, 200); }
    else gain('iron', 1 + Math.floor(Math.random() * 2) + (p.armor >= 2 ? 1 : 0), 0);   // looted metal: it smelts like ore
    if (land.key === 'mine' && Math.random() < 0.2) {
      const gem = Data.rollFrom([['emerald', 6], ['sapphire', 3], ['ruby', run.landLv >= 12 ? 2 : 0]]);
      gain(gem, 1, 250); discoverMaterial(gem, cell);
    }
    board.toast(`${M.icon} ${name} ${M.harmless ? 'caught' : 'defeated'}! ${M.harmless ? 'You get' : 'It dropped'} ${got.join(' & ')}.`, 'win');
    if (p.carriesKey) applyFind('key', cell, 300);
    else if ((land.key === 'forest' || land.key === 'mine') && Math.random() < (land.key === 'forest' ? 0.25 : 0.15)) applyFind(land.key === 'mine' ? 'runescrap' : 'scrap', cell, 300);
  }

  // Out of health: you stagger home, dropping half of what you carried.
  function collapse() {
    if (run.ended) return;
    if (Town.has('chapel')) { finish('collapse'); return; }   // the chapel's blessing: you keep what you carried
    land.bag.forEach(t => { run.lost = (run.lost || 0) + Math.ceil(run.backpack[t] / 2); run.backpack[t] = Math.floor(run.backpack[t] / 2); });
    finish('collapse');
  }

  // Each monster wears a countdown: ⚔️2 = it strikes you in 2 moves.
  function monLabel(m) {
    if (land.monster.harmless) { m.label = m.carriesKey ? '🗝️' : ''; m.cls = ''; return; }
    const left = run.mon.attackEvery - (m.age % run.mon.attackEvery);
    m.label = `${m.carriesKey ? '🗝️' : ''}⚔️${left}`;
    m.cls = left === 1 ? 'readying' : '';
  }

  async function monstersAct() {
    const mons = board.piecesOf('monster');
    let stole = 0;
    for (const m of mons) {
      m.age++;
      // Wander to a neighbouring tile now and then.
      if (Math.random() < 0.5) {
        const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dr, dc]) => [m.r + dr, m.c + dc])
          .filter(([r, c]) => r >= 1 && r < SIZE && c >= 0 && c < SIZE && board.isTile(board.grid[r][c]));
        if (opts.length) { const [r, c] = pick(opts); board.movePiece(m, r, c); }
      }
      // Chickens don't fight back — they wander off after a while.
      if (land.monster.harmless) {
        if (m.age >= 9 && !m.carriesKey) { board.removePiece(m, 'fog-out'); board.float([m.r, m.c], 'flapped off!', 'loss'); }
        continue;
      }
      // Every few moves, each one swings at you.
      if (m.age % run.mon.attackEvery === 0) {
        const hit = App.hurtPlayer(m.weapon || 1, run.mon.extra || 0);
        board.float([m.r, m.c], hit.asleep ? '💤' : hit.dmg ? `⚔️ −${hit.dmg} ❤️` : '🛡️ blocked', hit.dmg ? 'loss' : 'gain');
        stole += hit.dmg;
        if (!run.told.armorNote && hit.note) { run.told.armorNote = true; setTimeout(() => board.toast(`🛡️ ${hit.note[0].toUpperCase() + hit.note.slice(1)}.`, '', 2000), 700); }
        if (hit.down) break;
      }
      monLabel(m);
    }
    if (stole && App.state.hp < App.maxHp * 0.6) tip('hurt');
    if (stole) {
      const wrap = document.getElementById('gather-wrap');
      wrap.classList.remove('ouch'); void wrap.offsetWidth; wrap.classList.add('ouch');
      board.toast(`💢 −${stole} ❤️ — ${App.state.hp}/${App.maxHp} left`, 'alert', 1600);
      board.renderHealth(true);
      Sound.sfx('slash');
      if (!run.told.attack) { run.told.attack = true; setTimeout(() => board.toast(`${land.monster.icon} Monsters strike when their ⚔️ countdown hits zero! Kill them first — or eat 🍖 to heal.`, 'alert', 3200), 1700); }
    }
    if (App.state.hp <= 0) { await board.wait(500); collapse(); return; }
    // More arrive as the land grows wilder.
    if (++run.sinceMon >= run.mon.every && mons.length < run.mon.max && clutter() < CLUTTER_MAX + 2) {
      run.sinceMon = 0;
      spawnMonster(true);
      Sound.sfx('drums');
      await board.wait(350);
    }
    if (mons.length) board.render();
  }

  // ---------- events ----------
  function spawnOn(kind, filter, msg, kindOfToast = 'alert') {
    const spots = board.tileCells(filter);
    if (!spots.length) return null;
    const [r, c] = pick(spots);
    const spec = { ...P[kind] };
    if (spec.mat === 'creature') Object.assign(spec, { hp: 5 + Math.floor(run.landLv / 3), armor: Data.landEra(run.landLv) });
    const p = board.addPiece(spec, r, c, 1, true);
    board.render();
    board.toast(msg, kindOfToast, 2600);
    return p;
  }

  async function discover() {
    const enemy = land.discover.enemy;
    const cfg = Battle.CONFIG[enemy];
    Sound.sfx('reveal');
    board.smoke();
    board.toast(cfg.foundBanner, 'alert', 2200);
    await board.wait(1400);
    const canRaid = App.state.hp > 0;
    const choice = await App.choose({
      title: `${cfg.icon} ${cfg.foundTitle}`,
      html: `<p>${cfg.foundText}</p>
             <p>${App.pouchLine()}</p>`,
      buttons: [
        { id: 'raid', label: '⚔️ Raid now', cls: 'danger', disabled: !canRaid },
        { id: 'mark', label: '📍 Mark it on the map' },
        { id: 'ignore', label: 'Keep gathering', cls: 'alt' },
      ],
    });
    if (choice === 'raid') {
      finish('raid');
    } else if (choice === 'mark') {
      App.state.marked[enemy]++;
      App.save();
      run.marked = true;
      board.toast('📍 Marked on your map. Raid it from home.', 'win');
    }
  }

  async function moveEvent() {
    const p = run.eventPiece;
    if (!p || p.gone) return;
    if (p.c + 1 >= SIZE) {
      board.removePiece(p, 'fog-out');
      board.toast({ forest: 'The thief got away with the sack!', mine: 'The cart rolled off down the tunnel…', ocean: 'The crab scuttled into the sea!', farm: 'The pig bolted into the hedgerow!' }[land.key], 'alert');
      run.eventPiece = null;
      Sound.sfx('nope');
      return;
    }
    if (!board.movePiece(p, p.r, p.c + 1)) {
      // Blocked — try to slip diagonally.
      const opts = [p.r - 1, p.r + 1].filter(r => r >= 0 && r < SIZE && board.isTile(board.grid[r][p.c + 1]));
      if (opts.length) board.movePiece(p, pick(opts), p.c + 1);
    }
    Sound.sfx('swap');
    await board.wait(250);
  }

  // ---------- board hooks ----------
  const hooks = {
    canPlay: () => !!run && !run.ended && run.moves > 0,
    onMove: () => { run.moves--; run.movesMade++; hud(); tipMove(); },
    onAte: () => hud(),
    onMatch(runs, step) {
      if (curTip === 'swap') nextTip();
      tip('energy');
      for (const ri of runs) {
        const res = land.gives[ri.type];
        if (!res) {   // filler tiles — but a rare one hidden among them (eggs in the hay) still counts
          ri.cells.forEach(([r, c]) => { const t = board.grid[r][c]; if (t && Data.FAMILY[t.type]) { addToBackpack(t.type, 1, [r, c], 150); discoverMaterial(t.type, [r, c]); } });
          continue;
        }
        if (res === 'gold') Sound.sfx('coin');
        let n = points(ri.cells.length) + (step > 1 ? 1 : 0);
        if (TOOL_BONUS[res] && has(TOOL_BONUS[res])) n += 1;
        addToBackpack(res, n, ri.cells[Math.floor(ri.cells.length / 2)]);
        xp(Data.XP.match);
        // Each rare wood / ore tile in the match gives one of that material.
        ri.cells.forEach(([r, c]) => {
          const t = board.grid[r][c];
          if (!t || !Data.FAMILY[t.type]) return;
          addToBackpack(t.type, 1, [r, c], 150);
          discoverMaterial(t.type, [r, c]);
        });
      }
    },
    onPieceHit(p, n, src, w) {
      if (p.ward) {   // your own walls & Storehouse: matching beside them repairs them
        if (src === 'match' && p.hp < p.maxHp && !p.trap) { p.hp = Math.min(p.maxHp, p.hp + 1); board.float([p.r, p.c + Math.floor((p.w || 1) / 2)], '🔨 +1', 'gain'); board.renderPieces(); if (land.siege) siegeHud(); }
        return;
      }
      const dmg = src === 'match' ? n * Data.matchDamage(p) : n;
      if (dmg <= 0) {
        const tip = p.toolOnly === 'axe' ? '🪓 Matches can\'t clear that — wield a wood-axe (🛠️ slot) and tap it.'
          : p.toolOnly === 'pick' ? '⛏️ Matches can\'t break rock — wield a pick (🛠️ slot) and tap it.'
          : p.mat === 'creature' ? `⚔️ Matches alone can't stop the ${p.kind} — wield a weapon strong enough for it.`
          : (p.lockTier || 1) > 1 ? `🔒 A ${Data.CHEST_TIERS[p.lockTier]} chest — bring a ${Data.CHEST_TIERS[p.lockTier]} key (upgrade keys in the Workshop).`
          : '🔒 Locked tight! Its key is buried somewhere on this board — dig it up.';
        if (!run.told[p.toolOnly || p.kind]) { run.told[p.toolOnly || p.kind] = true; board.toast(tip, '', 3000); }
        return;
      }
      const cell = midOf(p);
      if (p.kind === 'vein') {
        const mined = (Math.ceil(p.hp) - Math.ceil(Math.max(0, p.hp - dmg))) * ((Data.ITEMS[w]?.tier || 1) >= 2 ? 2 : 1);
        if (mined > 0) addToBackpack(p.ore || 'iron', mined, cell);
        if (p.ore && p.ore !== 'iron') discoverMaterial(p.ore, cell);
      }
      if (!board.hurt(p, dmg)) return;
      if (land.siege) { if (p.kind === 'monster') siegeKill(p, cell); siegeHud(); return; }
      if (p.vanguard) { run.vanKills = (run.vanKills || 0) + 1; board.toast(`⚔️ Vanguard raider down (${run.vanKills}/${run.vanNeed})!`, 'win', 1600); hudGoals(); }
      if (BREAK[land.key].includes(p.kind)) goalProgress('break');
      if (p.kind === 'monster') { goalProgress('slay'); if (land.key === 'forest') Story.countUp('goblins'); }
      if (p.questFoe && !board.piecesOf('monster').some(m => m.questFoe && m !== p && !m.gone)) questDone(cell);
      if (p.kind === 'captive' && p.villager) { run.rescue.done = true; Town.rescued(); run.finds.push(`🧑‍🌾 You freed ${p.name}!`); board.celebrate(cell, { icon: '🏘️', title: `${p.name} is free!`, sub: 'They\'re heading home to Ashford.', rare: true }); Sound.sfx('victory'); }
      else if (p.kind === 'captive') { board.toast(`🧒 ${p.name} is free!`, 'win', 2000); questDone(cell); }
      if (p.kind === BLOCKERS[land.key].kind) {
        if (run.quest && run.quest.step.type === 'clear' && !run.quest.done && ++run.qCount >= run.quest.step.n) questDone(cell);
        goalProgress('blocker');
        const B = BLOCKERS[land.key];
        if (B.give && Math.random() < (B.give === 'silver' ? 0.6 : 0.08)) addToBackpack(B.give, 1, cell);
      }
      xp(p.kind === 'monster' ? Data.XP.monster : p.kind === 'thief' || p.kind === 'cart' || p.kind === 'crab' ? Data.XP.chase : p.kind === 'tracks' || p.kind === 'rune' ? Data.XP.discover : Data.XP.obstacle);
      switch (p.kind) {
        case 'stump':
          {
            const big = (Data.ITEMS[w]?.tier || 1) >= 2, wood = p.wood || 'wood';
            addToBackpack(wood, big ? 5 : 3, cell);
            board.toast(`🪓 ${big ? 'Clean chop' : 'Stump chopped'}! +${big ? 5 : 3} ${Data.RESOURCES[wood].label}`);
            if (wood !== 'wood') discoverMaterial(wood, cell);
          }
          break;
        case 'fairticket':
          Fair.earn(1);
          run.finds.push('🎟️ A golden fair ticket — play it at the Harvest Fair!');
          board.toast('🎟️ Golden ticket! Play it at the 🎪 Harvest Fair.', 'win', 2400);
          Sound.sfx('rare');
          break;
        case 'thorn':
        case 'kelp': applyFind(Data.rollFrom(Data.FINDS[land.finds]), cell, 150); break;
        case 'coral':
          {
            board.toast('🪸 Coral cracked!');
          }
          if (Math.random() < 0.45) applyFind(Data.rollFrom(Data.FINDS[land.finds]), cell, 300);
          break;
        case 'haybale': addToBackpack('wheat', 3, cell); board.toast('🌾 Hay bale chopped! +3 wheat'); break;
        case 'molehill':
          addToBackpack('food', 1, cell);
          if (Math.random() < 0.45) applyFind(Data.rollFrom(Data.FINDS[land.finds]), cell, 300);
          break;
        case 'boulder':
          addToBackpack('stone', 2, cell);
          if (Math.random() < 0.35) applyFind(Data.rollFrom(Data.FINDS[land.finds]), cell, 300);
          break;
        case 'vein': board.toast('Vein mined out!'); break;
        case 'locked': {
          Story.flag('chest');
          const t = p.lockTier || 1;
          addToBackpack('gold', [6, 12, 20][t - 1], cell);
          board.toast(`🔓 The ${Data.CHEST_TIERS[t].toLowerCase()} chest creaks open!`, 'win');
          applyFind(Data.rollFrom([['nugget', 45], ['sling', 20], [land.discover ? 'scrap' : 'pearl', 20], ['lostclub', 15]]), cell);
          if (t >= 2) applyFind(t === 3 ? 'nugget' : Data.rollFrom([['nugget', 50], ['key', 50]]), cell);
          if (Math.random() < (t === 3 ? 0.35 : t === 2 ? 0.08 : 0)) applyFind('chart', cell);
          if (t === 3) {
            const k = App.rollSpoil(Math.random() < 0.5 ? 'goblin' : 'dwarf');
            board.celebrate(cell, { icon: '💠', title: App.grantSpoil(k), sub: 'From the crystal chest!', rare: true });
          }
          break;
        }
        case 'pig':
        case 'thief':
        case 'crab':
        case 'cart':
          for (let i = 0; i < 4; i++) addToBackpack(pick(land.event.loot), 1, cell, i * 180);
          board.toast({ thief: 'Caught the thief! You take the sack.', cart: 'Cart stopped! You grab the ore.', crab: 'Crab defeated! You take its haul.', pig: land.key === 'isle' ? 'Ram caught! You shear it for wool.' : 'Pig caught! Fresh meat for the larder.' }[p.kind], 'win');
          if (needsKey() && Math.random() < 0.6) applyFind('key', cell);
          else if (Math.random() < 0.35) applyFind(pick(['lostclub', 'sling', 'scrap']), cell);
          run.eventPiece = null;
          Sound.sfx('victory');
          break;
        case 'monster': {
          run.slain++;
          board.gainEnergy(2); board.float(cell, '+2 ⚡', 'gain');   // a win gets your blood up
          monsterDrops(p, cell);
          break;
        }
        case 'tracks':
        case 'rune': run.followed = true; break;
        default: break;
      }
      hud();
    },
    onFind(id, cell) { applyFind(id, cell); },
    onPieceTap(p) {
      const msg = {
        stump: `${Data.RESOURCES[p.wood || 'wood'].label} stump (${p.hp} HP, hardness ${p.hard || 1}). Needs a ${Data.TIER_LABEL[p.hard || 1]}+ wood-axe.`,
        thorn: `Thornbush (${p.hp} HP) — something's inside! Only an axe can cut it.`,
        locked: (p.lockTier || 1) > 1
          ? `${Data.CHEST_TIERS[p.lockTier]} chest — needs a ${Data.CHEST_TIERS[p.lockTier]} key or better. Upgrade keys in the Workshop.`
          : App.state.inventory.key > 0 ? 'Bronze chest — tap 🗝️ Old key, then tap the chest!' : 'Bronze chest. Its key is buried somewhere on this board — clear tiles to dig it up.',
        boulder: `Boulder (${p.hp} HP). Only a pickaxe can break it. Sometimes hides a find.`,
        vein: `${Data.RESOURCES[p.ore || 'iron'].label} vein (hardness ${p.hard || 1}). Needs a ${Data.TIER_LABEL[p.hard || 1]}+ pick. Every hit gives ore.`,
        thief: 'A goblin thief! Only a weapon can stop it — Club, Sling, Sword… before it escapes!',
        cart: 'A runaway cart full of ore! Stop it before it rolls off.',
        tracks: 'Goblin tracks — match next to them to follow.',
        fairticket: 'A golden fair ticket! Match right next to it to grab it.',
        rune: 'A cracked rune stone — match next to it to read it.',
        coral: `Coral (${p.hp} HP). Only a pick can break it — often hides an oyster or a find.`,
        kelp: `Kelp tangle (${p.hp} HP) — something's caught in it! Only an axe can cut it.`,
        haybale: `Hay bale (${p.hp} HP). Chop it with a wood-axe for wheat.`,
        molehill: 'A molehill. Dig it with a pick — moles bury all sorts of things.',
        thistle: 'Thistles — they spread every few moves. Match beside them to pull them up.',
        pig: 'A runaway pig! Catch it with a weapon before it bolts off the board.',
        vine: 'Creeping vines — they spread every few moves. Match beside them to tear them out.',
        crystal: `Crystal cluster (${p.hp} HP) — match beside it to chip it. It hides silver.`,
        lavarock: `Lava rock (${p.hp} HP), still warm from the volcano. Match beside it twice to crack it.`,
        barnacle: 'Barnacles crusting the shore — they spread with the tide. Match beside them to scrape them off.',
        captive: `${p.name} is stranded! Match right beside him to free him before the tide turns.`,
        crab: 'A giant crab with stolen loot! Only a weapon can stop it before it reaches the sea. Coral spears hit it extra hard.',
      }[p.kind];
      board.toast(msg || 'Match next to it.', '', 2800);
    },
    onArm: () => hud(),
    async afterAction(wasMove) {
      if (land.siege) {
        if (wasMove) {
          const r = await siegeAct();
          if (r === 'fell') { await board.wait(600); finishSiege(false); return; }
        }
        siegeHud(); hud();
        if (raidersLeft() <= 0) { await board.wait(500); finishSiege(true, 'all'); return; }
        if (run.moves <= 0) { await board.wait(500); finishSiege(true, 'gaveup'); return; }
        await board.ensurePlayable();
        return;
      }
      if (run.followed && !run.discovered) {
        run.discovered = true;
        await discover();
        if (run.ended) return;
      }
      if (wasMove) {
        await moveEvent();
        await monstersAct();
        if (run.ended) return;
        if (run.rescue && !run.rescue.done && !run.rescue.failed && run.movesMade >= run.rescue.moves) {
          board.piecesOf('captive').filter(x => x.villager).forEach(x => board.removePiece(x, 'fog-out'));
          run.rescue.failed = true;
          board.toast(`😢 They dragged ${run.rescue.name} deeper into the ${land.name}. Try again next trip.`, 'alert', 3200);
        }
        const Q = run.quest;
        if (Q && !Q.done && Q.step.type === 'survive' && run.movesMade >= Q.step.moves && App.state.hp > 0) questDone();
        if (Q && !Q.done && Q.step.type === 'rescue' && run.movesMade >= Q.step.moves) {
          board.piecesOf('captive').forEach(x => board.removePiece(x, 'fog-out'));
          Q.failed = true; run.quest = null; run.questFailed = true;
          board.toast(`🌊 The tide pulls ${Q.step.who} further out — Wren's boat picks him up, but you'll have to try again next trip.`, 'alert', 3400);
        }
        await spreadBlockers();
        await topUpBlockers();
        if (!run.eventSpawned && run.movesMade >= EVENT_AFTER && Math.random() < EVENT_CHANCE) {
          run.eventSpawned = true;
          run.eventPiece = spawnOn(land.event.piece, (r, c) => c === 0 && r >= 1, land.event.msg);
        }
        if (run.lv.growEvery && ++run.sinceGrow >= run.lv.growEvery) {
          run.sinceGrow = 0;
          const spots = board.tileCells(r => r >= 1);
          if (clutter() < CLUTTER_MAX && spots.length) {
            const kind = land.grow();
            const [r, c] = pick(spots);
            addObstacle(kind, r, c, true);
            board.render();
            board.toast(land.growMsg[kind], 'alert');
            Sound.sfx(kind === 'boulder' ? 'break' : 'reveal');
            await board.wait(450);
          }
        }
        // About one trip in three, a golden fair ticket blows onto the board.
        if (run.ticketAt && !run.ticketSpawned && run.movesMade >= run.ticketAt) {
          run.ticketSpawned = true;
          spawnOn('fairticket', (r, c) => r >= 1 && r <= 5, '🎟️ A golden fair ticket blew in! Match next to it to grab it.', 'win');
        }
        // Every 5 land levels a new enemy keep can be found: its tracks (or rune stone) turn up on the next trip.
        if (land.discover && !run.discoverSpawned && run.movesMade >= DISCOVER_AFTER && keepWaiting(land.discover.enemy, run.landLv)) {
          run.discoverSpawned = true;
          spawnOn(land.discover.piece, (r, c) => r >= 1 && r <= 4 && c >= 1 && c <= 5, land.discover.spot);
        }
        await board.ensurePlayable();
      }
      hud();
      if (run.moves <= 0 && !run.ended) {
        await board.wait(500);
        if (await offerMore()) hud();
        else finish('moves');
      }
    },
  };

  // ---------- one more go? ----------
  // Out of moves with a goal almost done: offer 5 more (the first each day is free).
  async function offerMore() {
    if (run.extraUsed || run.ended) return false;
    const left = run.goals.filter(g => g.have < g.need);
    if (!left.length || !left.every(g => g.need - g.have <= Math.max(2, Math.ceil(g.need * 0.3)))) return false;
    const today = new Date().toDateString(), free = App.state.freeMoves !== today;
    const cost = 10 + run.landLv, gold = App.state.stockpile.gold;
    if (!free && gold < cost) return false;
    run.extraUsed = true;
    const c = await App.choose({
      title: 'So close!',
      html: `<div class="trip-goals">${left.map(g => `<div>○ ${g.text(g.need)} <b>${g.have}/${g.need}</b> — just ${g.need - g.have} to go</div>`).join('')}</div>
        <p>Keep going with <b>5 more moves</b>?</p>${free ? '<p class="reward">Your first one today is free!</p>' : `<p class="hint">You have ${gold} gold.</p>`}`,
      buttons: [{ id: 'more', label: free ? '+5 moves — free' : `+5 moves — ${cost} gold` }, { id: 'home', label: 'Head home', cls: 'alt' }],
    });
    if (c !== 'more') return false;
    if (free) App.state.freeMoves = today; else App.state.stockpile.gold -= cost;
    run.moves += 5;
    App.save();
    Sound.sfx('coin');
    board.toast('+5 moves — finish it!', 'win', 1600);
    board.scheduleHint();
    return true;
  }

  // ---------- Maren's tips: the storybook tutorial on the board ----------
  // Each tip appears once, the first time it matters, in a speech bubble under the board.
  // New adventurers get them (state.tips = {}); older saves start with them off.
  const TIPS = {
    swap: 'Swap two touching tiles, child — line up three or more and they\'re yours. Try the glowing pair!',
    energy: 'Feel that spark? That\'s your <b>⚡ energy</b>. Matches charge it. When you have enough, tap a stump or a rock to swing your tool at it.',
    monster: 'A {monster}! It\'ll swing at you every couple of moves. Tap it to hit back with your weapon — or match right beside it.',
    hurt: 'You\'re hurt. Tap <b>🍖</b> to eat the food you packed — then keep going.',
    goals: 'See the goals up top? Meet them for stars and a reward. Finish with moves to spare for the third star.',
    pack: 'Your pack\'s nearly full! Tap <b>Head home</b> whenever you like — everything you carry goes straight to the bank.',
  };
  let curTip = null, tipQ = [], tipAt = 0;
  const URGENT = ['monster', 'hurt', 'pack'];
  function tip(key) {
    const t = App.state.tips;
    if (!run || run.ended || !t || t.off || t[key] || curTip === key || tipQ.includes(key)) return;
    // A monster, an injury or a full pack can't wait behind a gentler tip.
    if (URGENT.includes(key) && curTip && !URGENT.includes(curTip)) { tipQ.unshift(key, curTip); nextTip(); return; }   // the interrupted tip comes back next
    tipQ.push(key);
    if (!curTip) nextTip();
  }
  function nextTip() {
    const el = document.getElementById('coach');
    curTip = run && !run.ended ? tipQ.shift() || null : null;
    if (!curTip) { tipQ = []; el.classList.add('hidden'); return; }
    App.state.tips[curTip] = true;
    App.save();
    tipAt = run.movesMade;
    el.innerHTML = `<span class="coach-pic">${Lore.CAST.maren.pic()}</span><div class="coach-body"><b>Maren</b><p>${TIPS[curTip].replace('{monster}', land.monster.name)}</p>
      <div class="coach-btns"><button class="small" id="coach-ok">Got it</button><button class="link" id="coach-skip">Skip tips</button></div></div>`;
    el.classList.remove('hidden');
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    document.getElementById('coach-ok').onclick = () => nextTip();
    document.getElementById('coach-skip').onclick = () => { App.state.tips.off = true; App.save(); tipQ = []; nextTip(); };
    if (curTip === 'swap') board.scheduleHint(600);
  }
  // Tips move along on their own after a few moves, so they never pile up.
  function tipMove() {
    if (curTip && run.movesMade - tipAt >= 4) nextTip();
    if (run.movesMade === 5) tip('goals');
    if (run.movesMade === 2 && board.piecesOf('monster').some(m => !land.monster.harmless)) tip('monster');
  }

  // ---------- end of run ----------
  const tripReward = r => (r.stars ? `<p class="reward">Goal reward: ${[
    `${5 + Math.floor(r.landLv / 2)} gold`, r.stars >= 2 ? `${15 + r.landLv * 2} XP` : '', r.stars >= 3 ? `reward chest (10 gold + 2 ${Data.RESOURCES[STAR_RARE[land.key]].label})` : ''].filter(Boolean).join(' · ')}</p>` : '<p class="hint">No goals met this time.</p>');
  function finish(reason) {
    if (run.ended) return;
    run.ended = true;
    board.stop();
    tipQ = []; nextTip();
    land.bag.forEach(t => { App.state.stockpile[t] += run.backpack[t]; });
    App.save();
    if (reason === 'raid') { App.prepareRaid(land.discover.enemy, { fromField: true }); return; }
    const survivors = board.piecesOf('monster').filter(m => !m.vanguard).length;
    const interceptNote = run.intercept ? Camp.intercepted(run.vanKills >= run.vanNeed) : '';
    const warn = App.tripDone(land.key, { survivors, monster: land.monster });
    App.bountyEvent(`trip:${land.key}`);
    const rows = land.bag.map(t => `<tr><td>${label(t)}</td><td class="${run.backpack[t] ? 'pos' : ''}">+${run.backpack[t]}</td></tr>`).join('');
    const notes = [];
    if (run.marked) notes.push(`📍 You marked a ${App.ENEMY_NAME[land.discover.enemy]} on your map.`);
    else if (run.discoverSpawned && !run.discovered) notes.push('You left something unexplored…');
    if (board.buried.size) notes.push(`${board.buried.size} find${board.buried.size > 1 ? 's' : ''} stayed buried.`);
    if (run.overflow) notes.push(`${run.overflow} more didn't fit in your backpack.`);
    if (run.slain) notes.push(`${land.monster.icon} ${run.slain} ${land.monster.name}${run.slain > 1 ? 's' : ''} defeated.`);
    if (survivors && (land.key === 'forest' || land.key === 'mine')) notes.push(`${land.monster.icon} ${survivors} ${land.monster.name}${survivors > 1 ? 's' : ''} got away — they'll report back to their kin.`);
    if (run.quest) notes.unshift(run.quest.partial ? `📜 <b>${run.quest.q.title}</b>: ${run.quest.step.item} found (${run.quest.partial}) — more are out there.` : run.quest.done ? `📜 <b>${run.quest.q.title}</b>: step done! ${Lore.CAST[run.quest.q.who].name} will want to hear about it.` : `📜 <b>${run.quest.q.title}</b>: not done yet — ${run.quest.step.text}.`);
    else if (run.questFailed) notes.unshift('📜 The quest step slipped away this time — try again on your next trip.');
    if (interceptNote) notes.unshift(interceptNote);
    if (run.rescue && run.rescue.done) notes.unshift(`🏘️ <b>${run.rescue.name}</b> is safe and on the way home to Ashford.`);
    if (run.lost) notes.unshift(`💀 <b>You collapsed</b> and dropped ${run.lost} things on the way home.`);
    notes.push(`❤️ ${App.state.hp}/${App.maxHp} after resting at camp.`);
    if (warn) notes.unshift(warn);
    // Trip goals: stars and their rewards.
    const stars = reason === 'collapse' ? Math.min(1, starsNow()) : starsNow();
    const L = run.landLv, rew = [];
    if (stars >= 1) { App.state.stockpile.gold += 5 + Math.floor(L / 2); rew.push(`${5 + Math.floor(L / 2)} gold`); }
    if (stars >= 2) { const x = 15 + L * 2; App.addXP(x); run.xp += x; rew.push(`${x} XP`); }
    if (stars >= 3) { const rr = STAR_RARE[land.key], x2 = Quests.perk('fortune') ? 2 : 1; App.state.stockpile[rr] += 2 * x2; App.state.stockpile.gold += 10 * x2; rew.push(`${x2 > 1 ? 'two reward chests (Fortune\'s charm)' : 'a reward chest'}: ${10 * x2} gold + ${2 * x2} ${Data.RESOURCES[rr].label}`); }
    run.stars = stars;
    const best = App.state.bestStars = App.state.bestStars || {};
    best[land.key] = Math.max(best[land.key] || 0, stars);
    notes.unshift(`⭐ +${run.xp} XP · Level ${App.level}`);
    const rec = App.state.lands[land.key];
    rec.runs += stars >= 3 ? 2 : 1;   // a ★★★ trip tames the land twice as fast
    const newLv = Data.landLevel(rec.runs);
    Lore.landProgress(land.key, run.landLv, newLv);
    if (newLv > run.landLv) notes.unshift(`${land.icon} <b>The ${land.name} grows wilder — now Lv ${newLv}!</b> More obstacles, tougher chests, richer finds.`);
    if (land.discover && Math.floor(newLv / 5) > Math.floor(run.landLv / 5) && keepWaiting(land.discover.enemy, newLv))
      notes.unshift(`${land.discover.enemy === 'goblin' ? '🐾 <b>Goblins are on the move!</b> Their tracks will turn up on your next Forest trip — follow them to a new keep.' : 'ᚱ <b>Dwarf runes glow in the hills!</b> Find the rune stone on your next Iron Hills trip to locate a new stronghold.'}`);
    Object.values(Boss.CONFIG).filter(c => c.unlock && !c.deep && c.unlock.land === land.key && run.landLv < c.unlock.lv && newLv >= c.unlock.lv)
      .forEach(c => notes.unshift(`${c.icon} <b>${c.place} found!</b> Tap the ${land.name} on the map to face ${c.short}.`));
    if (newLv >= Data.LAND_MAX && Data.SHARDS.some(x => x.id === land.key) && App.grantShard(land.key)) { notes.unshift(`💎 <b>Relic shard!</b> You've mastered the ${land.name} — its shard reveals itself to you (${App.state.shards}/5).`); Sound.sfx('rare'); }
    App.save();
    App.choose({
      title: reason === 'collapse' ? 'You collapsed!' : reason === 'moves' ? 'Out of moves' : 'Back home safe',
      html: `<div class="trip-stars">${'<span>★</span>'.repeat(run.stars)}${'<span class="off">★</span>'.repeat(3 - run.stars)}</div>
             <div class="trip-goals">${run.goals.map(x => `<div class="${x.have >= x.need ? 'done' : ''}">${x.have >= x.need ? '✓' : '○'} ${x.text(x.need)} <b>${x.have}/${x.need}</b></div>`).join('')}
             <small>★ one goal · ★★ both · ★★★ both with 5+ moves to spare</small></div>
             ${tripReward(run)}
             <table class="sum-table"><thead><tr><th></th><th>Banked</th></tr></thead><tbody>${rows}</tbody></table>
             ${run.finds.length ? `<div class="sum-spoils"><b>Finds</b><br>${run.finds.join('<br>')}</div>` : ''}
             ${notes.length ? `<p class="sum-notes">${notes.join('<br>')}</p>` : ''}`,
      buttons: [{ id: 'again', label: `${land.icon} Gather again` }, { id: 'home', label: 'Home', cls: 'alt' }],
    }).then(c => (c === 'again' && App.state.hp > 0 ? App.go('gather', { land: land.key }) : LandMap.has(land.key) && !run.intercept ? App.go('landmap', { land: land.key }) : App.go('home')));
  }

  function startSiege(o) {
    land = LANDS.siege;
    document.getElementById('screen-gather').dataset.land = 'forest';
    document.getElementById('g-title').textContent = '🏘️ Defend Ashford';
    buildBackpack();
    board.reset();
    run = {
      lv: { buried: 0, growEvery: 0, startObstacles: 0 }, landLv: 5 * o.tier, cap: Data.backpackSize(App.level), xp: 0, sinceGrow: 0,
      moves: SIEGE_MOVES, movesMade: 0, backpack: Object.fromEntries(land.bag.map(t => [t, 0])), overflow: 0, fullWarned: false,
      finds: [], told: {}, ended: false, goals: [], mon: Data.monsterPlan(5 * o.tier), sinceMon: 0, slain: 0, extra: {},
    };
    board.fillEmpty();
    siegeSetup(o);
    board.setFrame('forest');
    Art.setScene('forest');
    board.renderWeapons(document.getElementById('gather-weapons'));
    board.render();
    board.scheduleHint();
    hud(); hudLevel(); siegeHud();
    curTip = null; tipQ = [];
    document.getElementById('coach').classList.add('hidden');
    const who = o.name || `${o.enemy === 'dwarf' ? 'Dwarf' : 'Goblin'} ${Data.TIER_NAMES[o.enemy][o.tier - 1]}`;
    Hero.setOut({ scene: o.enemy === 'dwarf' ? 'mine' : 'forest', title: `${App.state.profile ? App.state.profile.name : 'You'} defends Ashford`, goals: [`Hold the Storehouse for ${SIEGE_MOVES} moves`, `${o.size} ${who} are coming`, 'Match beside walls to repair them'] })
      .then(() => board.toast('⚔️ Swing at raiders before they reach your walls! Match beside damaged walls to repair them.', 'alert', 3400));
    Sound.music('forest');
  }

  // ---------- public ----------
  function init() {
    Object.entries(LANDS).forEach(([k, l]) => { l.key = k; });
    board = new Board({ rows: SIZE, cols: SIZE, wrap: document.getElementById('gather-wrap'), randType, hooks });
    document.getElementById('g-exit').onclick = () => {
      if (!run || run.ended || board.busy) return;
      if (land.siege) {
        App.choose({ title: 'Leave the walls?', html: '<p>If you leave now, the raiders will break into the Storehouse.</p>', buttons: [{ id: 'stay', label: '⚔️ Keep fighting' }, { id: 'go', label: 'Leave', cls: 'danger' }] })
          .then(c => { if (c === 'go') finishSiege(false, 'left'); });
        return;
      }
      finish('home');
    };
  }

  function start({ land: key = 'forest', siege = null, intercept = false } = {}) {
    land = LANDS[key];
    if (land.siege) return startSiege(siege);
    document.getElementById('screen-gather').dataset.land = SCENE_OF[key] || key;
    document.getElementById('g-title').textContent = `${land.icon} ${land.name}`;
    buildBackpack();
    board.reset();
    const landLv = Data.landLevel(App.state.lands[key].runs);
    const lv = Data.levelInfo(landLv);
    run = {
      lv, landLv, cap: Data.backpackSize(App.level), xp: 0, sinceGrow: 0,
      moves: MOVES, movesMade: 0, backpack: Object.fromEntries(land.bag.map(t => [t, 0])), overflow: 0, fullWarned: false,
      finds: [], told: {}, eventPiece: null, eventSpawned: false,
      discoverSpawned: false, followed: false, discovered: false, marked: false, ended: false,
      mon: Data.monsterPlan(landLv), sinceMon: 0, slain: 0, sinceSpread: 0, sinceTopUp: 0, extra: {},
      ticketAt: Math.random() < 0.34 ? 3 + Math.floor(Math.random() * 10) : 0, ticketSpawned: false,
    };
    run.goals = makeGoals(landLv);
    document.getElementById('coach').classList.add('hidden');
    // Obstacles first (rows 1-6), then tiles, then buried finds under random tiles.
    const used = new Set();
    for (const kind of land.obstacles(lv.startObstacles)) {
      let r, c;
      do { r = 1 + Math.floor(Math.random() * (SIZE - 1)); c = Math.floor(Math.random() * SIZE); } while (used.has(`${r},${c}`));
      used.add(`${r},${c}`);
      addObstacle(kind, r, c);
    }
    board.fillEmpty();
    for (let i = 0; i < run.mon.start; i++) spawnMonster(false);
    for (let i = 0, spots0 = blockerSpots().sort(() => Math.random() - 0.5); i < blockerCount(landLv) && i < spots0.length; i++) addBlocker(...spots0[i]);
    if (landLv >= BLOCKER_LV && !(App.state.seenBlockers || {})[key]) {
      App.state.seenBlockers = { ...(App.state.seenBlockers || {}), [key]: true };
      App.save();
      setTimeout(() => App.choose({ title: 'A new obstacle', html: `<p>${BLOCKERS[key].intro}</p>`, buttons: [{ id: 'ok', label: 'Got it' }] }), 900);
    }
    const spots = board.tileCells().sort(() => Math.random() - 0.5).slice(0, lv.buried);
    spots.forEach(([r, c]) => board.buried.set(`${r},${c}`, Data.rollFrom(Data.FINDS[land.finds])));
    // A bronze chest's Old key is on the same board: buried, or carried by one of the monsters.
    const chest = board.piecesOf('locked')[0];
    if (chest && chest.lockTier === 1 && ![...board.buried.values()].includes('key')) {
      if (Math.random() < 0.5) { const [r, c] = spots[0]; board.buried.set(`${r},${c}`, 'key'); }
      else {
        const m = board.piecesOf('monster')[0];
        if (m) { m.carriesKey = true; monLabel(m); } else run.keyCarrier = true;
      }
    }
    run.quest = Quests.boardStep(key);
    if (run.quest) questSetup();
    // Catching a war party's vanguard on the road: beat 3 of them to shrink and slow the attack on Ashford.
    const R = App.state.revenge;
    if (intercept && R && key === (R.enemy === 'dwarf' ? 'mine' : 'forest')) {
      run.intercept = true; run.vanNeed = 3; run.vanKills = 0;
      for (let i = 0; i < 3; i++) { const p = spawnMonster(false); if (p) { p.vanguard = true; p.hp = p.maxHp = Math.round(p.hp * 1.2); } }
      run.interceptMsg = '⚔️ The war party\'s vanguard is here! Beat 3 of them to slow the attack on Ashford.';
    }
    // A villager carried off in a siege: they're held here until you free them.
    const cap = (App.state.town || {}).captive;
    if (cap && !run.quest && key === (cap.enemy === 'dwarf' ? 'mine' : 'forest')) {
      const mid = board.tileCells(r => r >= 2 && r <= 5).filter(([, c]) => c >= 1 && c <= 5);
      if (mid.length) {
        const [r, c] = pick(mid);
        board.addPiece({ kind: 'captive', label: '', mat: 'other', hp: 3, art: 'prisoner', name: cap.name, villager: true }, r, c, 1);
        run.rescue = { name: cap.name, moves: 15 };
        run.interceptMsg = `🧑‍🌾 ${cap.name} is held captive here! Match beside the cage 3 times within 15 moves to free them.`;
      }
    }
    if (key === 'forest' && Quests.perk('scout')) { const k = [...board.buried.keys()].find(x => board.buried.get(x) !== 'quest'); if (k) board.shown.add(k); }
    if (key === 'ocean' && Quests.perk('knot')) board.energy += 1;
    board.setFrame(SCENE_OF[key] || key);
    Art.setScene(SCENE_OF[key] || key);
    board.showBuried = has('lamp') || Data.amuletPower() === 'eye';
    board.renderWeapons(document.getElementById('gather-weapons'));
    board.render();
    board.renderBuried();
    board.scheduleHint();
    hud();
    hudLevel();
    hudGoals();
    curTip = null; tipQ = [];
    Hero.setOut({ scene: SCENE_OF[key] || key, title: `${App.state.profile ? App.state.profile.name : 'You'} sets out for the ${land.name}`, goals: [...run.goals.map(g => g.text(g.need)), ...(run.quest ? [`📜 ${run.quest.step.text}`] : [])] }).then(() => { const m = run.interceptMsg || (run.quest && run.quest.msg); if (m) board.toast(m, 'win', 3400); tip('swap'); });
    if (!App.pouchTotal()) { const r0 = run; setTimeout(() => { if (run === r0 && !run.ended) board.toast('🍖 You packed no food — you can\'t heal on this trip. Pack some at Your Camp\'s Storehouse.', 'alert', 3200); }, 2700); }
    Sound.music(land.music);
    if (App.state.debug.discoverNow && land.discover) {
      run.discoverSpawned = true;
      spawnOn(land.discover.piece, (r, c) => r >= 1 && r <= 4 && c >= 1 && c <= 5, land.discover.spot);
    } else if (App.state.debug.eventNow) {
      run.eventSpawned = true;
      run.eventPiece = spawnOn(land.event.piece, (r, c) => c === 0 && r >= 1, land.event.msg);
    } else if (chest) {
      board.toast(chest.lockTier > 1 ? `✨ A ${Data.CHEST_TIERS[chest.lockTier]} chest! It needs a ${Data.CHEST_TIERS[chest.lockTier]} key…` : '🔒 A locked chest! Its key is buried somewhere here…', 'alert', 2800);
    } else {
      board.toast(`${land.icon} ${land.name}: ${lv.buried} finds are buried somewhere…`, '', 2400);
    }
  }

  return { init, start, LANDS, get board() { return board; }, get run() { return run; } };
})();
