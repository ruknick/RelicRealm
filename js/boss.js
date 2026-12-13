// Boss lairs: one per land (Goblin Warchief, Stone Golem, Siren Queen) and Emberwyrm in the Dragon's Lair.
// One huge foe at the top of the board, its minions below, and a board that fights back.
window.Boss = (() => {
  const ROWS = 8, COLS = 7, CAP = 45, STAR_CHANCE = 0.02;

  // Each boss: who it is, what the board looks like, and the cycle of things it does on its turn.
  const CONFIG = {
    warchief: {
      name: 'Grak the Goblin Warchief', short: 'Grak', place: 'Warchief\'s Clearing', icon: `<span class="ico">${Art.piece('goblin')}</span>`, foodCost: 3,
      unlock: { land: 'forest', lv: 6 }, frame: 'forest', scene: 'goblin', music: 'battle',
      types: ['wood', 'stone', 'hide', 'berries', 'leaves'], loot: { wood: 'wood', hide: 'hide', berries: 'food' },
      boss: { hp: 90, armor: 1, weapon: 1, art: 'warchief', h: 2, scale: 1.6 },
      minion: { name: 'goblin raider', hp: 9, armor: 1, weapon: 1, art: 'goblin' }, maxMinions: 3,
      every: 3, cycle: ['warcry', 'barricade', 'charge'],
      hazard: { kind: 'barricade', art: 'fence', mat: 'wood', tip: 'A goblin barricade. Match beside it to knock it down.' },
      side: { art: 'chest', give: { gold: 4, iron: 2 }, tip: 'The warband\'s loot. Match beside it to crack it open.' },
      startHazards: 2,
      intro: 'Drums pound in the clearing. Grak, the biggest goblin you have ever seen, raises a stolen Ashford axe.',
      prep: `Grak leads the forest goblins. He <b>bellows a war-cry</b> (more raiders), throws up <b>barricades</b>, and <b>charges</b> you.
        <br>⚔️ His hide is only wood-tough — a good wood-era fight.`,
      firstReward: { gold: 25, ironbar: 3, leather: 4, oak: 4 }, reward: { gold: 10, iron: 4, leather: 2 },
      firstItem: 'grakaxe', xp: [80, 35],
    },
    golem: {
      name: 'the Stone Golem', short: 'The Golem', place: 'Golem\'s Deep', icon: '🗿', foodCost: 4,
      unlock: { land: 'mine', lv: 12 }, frame: 'mine', scene: 'mine', music: 'mine',
      types: ['stone', 'ore', 'coal', 'gravel', 'bones'], loot: { ore: 'iron', coal: 'coal', stone: 'stone' },
      boss: { hp: 200, armor: 2, weapon: 2, art: 'golem', h: 2, scale: 1.6 },
      minion: { name: 'cave goblin', hp: 14, armor: 2, weapon: 2, art: 'gbrute' }, maxMinions: 3,
      every: 3, cycle: ['quake', 'slam', 'mend', 'quake', 'cave'],
      hazard: { kind: 'rockfall', art: 'boulder', mat: 'stone', tip: 'Fallen rock. Match beside it to clear it.' },
      side: { art: 'vein', give: { iron: 4, silver: 1 }, tip: 'An ore vein in the golem\'s cave. Match beside it to mine it.' },
      startHazards: 3,
      intro: 'Deep under the Iron Hills, the cave wall opens two glowing eyes. The dwarves sealed this thing away for a reason.',
      prep: `The Golem is <b>iron-hard</b> stone. Its <b>quakes</b> drop rocks on the board, its <b>slams</b> hit hard, and it <b>mends</b> itself from the cave walls.
        <br>⚔️ Bring iron weapons and armor. Cave goblins scurry around it.`,
      firstReward: { ironbar: 8, coal: 10, emerald: 2, sapphire: 1, starsilver: 2 }, reward: { ironbar: 4, coal: 5, emerald: 1 },
      firstItem: 'golemheart', xp: [160, 70],
    },
    siren: {
      name: 'Nerissa, the Siren Queen', short: 'Nerissa', place: 'Siren\'s Grotto', icon: '🧜‍♀️', foodCost: 4,
      sea: true,   // out in the Deep: reached by Wren's ship
      unlock: { land: 'deep', lv: 10 }, frame: 'ocean', scene: 'ocean', music: 'ocean',
      types: ['water', 'fish', 'seaweed', 'sand', 'driftwood'], loot: { water: 'water', fish: 'herring', driftwood: 'wood' },
      boss: { hp: 130, armor: 2, weapon: 2, kin: 'sea', art: 'siren', h: 2, scale: 1.08 },
      minion: { name: 'shore crab', hp: 12, armor: 2, weapon: 1, kin: 'sea', art: 'crab' }, maxMinions: 3,
      every: 3, cycle: ['song', 'crabs', 'tide'],
      hazard: { kind: 'tide', art: 'tide', mat: 'other', tip: 'Flood-water. Match beside it to clear it, or throw a 💧 Water flask.' },
      side: { art: 'clam', give: { pearl: 1 }, tip: 'A giant clam. Match beside it to pry out a pearl.' },
      startHazards: 0,
      intro: 'A song drifts across the water. In the grotto, the Siren Queen raises her trident — and the crabs come scuttling.',
      prep: `Nerissa commands the crabs and the tide. Her <b>song</b> drains your ⚡, the <b>tide</b> floods tiles, and she lashes out with her trident.
        <br>🌊 Coral spears and sea gear hit her harder · 💧 Water flasks clear flood-water.`,
      firstReward: { pearl: 8, finefish: 6, gold: 30 }, reward: { pearl: 4, finefish: 3 },
      firstItem: 'sirenpearl', xp: [120, 60],
    },
    cyclops: {
      name: 'Bor the Cyclops', short: 'Bor', place: 'The Cyclops\'s Fold', icon: '👁️', foodCost: 5, sea: true,
      unlock: { land: 'isle', lv: 10 }, frame: 'ocean', scene: 'ocean', music: 'mine',
      types: ['bamboo', 'obsidian', 'coconut', 'blacksand', 'frond'], loot: { bamboo: 'wood', obsidian: 'stone', coconut: 'food' },
      boss: { hp: 230, armor: 3, weapon: 3, art: 'cyclops', h: 2, scale: 1.5 },
      minion: { name: 'giant ram', hp: 16, armor: 2, weapon: 2, art: 'sheep' }, maxMinions: 3,
      every: 3, cycle: ['boulder', 'stampede', 'glare', 'boulder', 'slam'],
      hazard: { kind: 'rockfall', art: 'boulder', mat: 'stone', tip: 'A thrown boulder. Match beside it to clear it.' },
      side: { art: 'sheep', give: { wool: 3 }, tip: 'A frightened lamb. Match beside it to calm it: it leaves you wool.' },
      startHazards: 2,
      intro: 'The ground shakes. Over the ridge comes a giant with one great eye and a driftwood club, roaring about sheep thieves.',
      prep: `Bor the Cyclops <b>hurls boulders</b> onto the board, sends his <b>rams</b> charging, and his great eye <b>glares</b> the strength out of you.
        <br>⚔️ Steel weapons and a full belly. Matching beside his lambs gives wool.`,
      firstReward: { wool: 8, ironwood: 3, gold: 40 }, reward: { wool: 4, gold: 10 },
      firstItem: 'eyestone', xp: [180, 80],
    },
    kingcrab: {
      name: 'the King Crab', short: 'The King Crab', place: 'King Crab\'s Reef', icon: `<span class="ico">${Art.piece('crab')}</span>`, foodCost: 4,
      unlock: { land: 'ocean', lv: 8 }, frame: 'ocean', scene: 'ocean', music: 'ocean',
      types: ['water', 'fish', 'seaweed', 'sand', 'driftwood'], loot: { water: 'water', fish: 'herring', driftwood: 'wood' },
      boss: { hp: 140, armor: 2, weapon: 2, kin: 'sea', art: 'kingcrab', h: 2, scale: 1.2 },
      minion: { name: 'shore crab', hp: 12, armor: 2, weapon: 1, kin: 'sea', art: 'crab' }, maxMinions: 3,
      every: 3, cycle: ['pinch', 'crabs', 'harden', 'tide'],
      hazard: { kind: 'tide', art: 'tide', mat: 'other', tip: 'Flood-water. Match beside it to clear it, or throw a 💧 Water flask.' },
      side: { art: 'clam', give: { pearl: 1 }, tip: 'A giant clam. Match beside it to pry out a pearl.' },
      startHazards: 1,
      intro: 'The reef heaves. A crab the size of a cart rises out of the surf, a crown of barnacles on its shell.',
      prep: `The King Crab rules the shore. It <b>snaps</b> its great claw, calls <b>crabs</b> to its side, <b>hunkers</b> into its shell to heal, and drags the <b>tide</b> over the board.
        <br>🌊 Coral spears and sea gear hit it harder · 💧 Water flasks clear flood-water.`,
      firstReward: { pearl: 6, finefish: 6, gold: 30 }, reward: { pearl: 3, finefish: 3 },
      firstItem: 'kingclaw', xp: [120, 60],
    },
    goblinking: {
      name: 'the Goblin King', short: 'The Goblin King', place: 'The Goblin King\'s Hall', icon: `<span class="ico">${Art.piece('gbrute')}</span>`, foodCost: 6,
      unlock: { land: 'forest', lv: 35 }, frame: 'forest', scene: 'goblin', music: 'battle',
      types: ['wood', 'stone', 'hide', 'berries', 'leaves'], loot: { wood: 'wood', hide: 'hide', berries: 'food' },
      boss: { hp: 320, armor: 3, weapon: 3, art: 'goblinking', h: 2, scale: 1.25 },
      minion: { name: 'goblin guard', hp: 22, armor: 3, weapon: 3, art: 'gbrute' }, maxMinions: 3,
      every: 3, cycle: ['royalcry', 'barricade', 'charge', 'rally'],
      hazard: { kind: 'barricade', art: 'fence', mat: 'wood', tip: 'A goblin barricade. Match beside it to knock it down.' },
      side: { art: 'chest', give: { gold: 8, iron: 4 }, tip: 'The king\'s plunder. Match beside it to crack it open.' },
      startHazards: 3,
      intro: 'Deep in the oldest part of the wood, on a throne of stolen Ashford timber, sits the one every goblin answers to.',
      prep: `The Goblin King commands every goblin in the realm. He <b>calls his guard</b>, throws up <b>barricades</b>, <b>charges</b> you, and <b>rallies</b> to heal.
        <br>👑 Beat him and the goblins' relic shard is yours.`,
      firstReward: { gold: 120, goldbar: 2, ironwood: 8, oak: 10, leather: 8 }, reward: { gold: 40, ironwood: 3, leather: 3 },
      shard: 'goblin', xp: [300, 120],
    },
    dwarfking: {
      name: 'the Dwarf King', short: 'The Dwarf King', place: 'The Dwarf King\'s Throne', icon: `<span class="ico">${Art.piece('guard')}</span>`, foodCost: 6,
      unlock: { land: 'mine', lv: 35 }, frame: 'mine', scene: 'dwarf', music: 'dwarf',
      types: ['stone', 'ore', 'coal', 'gravel', 'bones'], loot: { ore: 'iron', coal: 'coal', stone: 'stone' },
      boss: { hp: 360, armor: 4, weapon: 3, art: 'dwarfking', h: 2, scale: 1.25 },
      minion: { name: 'dwarf guard', hp: 26, armor: 3, weapon: 3, art: 'guard' }, maxMinions: 3,
      every: 3, cycle: ['stomp', 'royalcry', 'quake', 'rally'],
      hazard: { kind: 'rockfall', art: 'boulder', mat: 'stone', tip: 'Fallen rock. Match beside it to clear it.' },
      side: { art: 'vein', give: { iron: 6, silver: 2, starsilver: 1 }, tip: 'A rich vein in the throne room. Match beside it to mine it.' },
      startHazards: 3,
      intro: 'Behind the last sealed door of the Iron Hills, the Dwarf King rises from a throne of black iron, hammer in hand.',
      prep: `The Dwarf King wears <b>mythic-hard</b> plate. He <b>brings down his hammer</b>, <b>calls his guard</b>, <b>shakes the hall</b>, and <b>rallies</b> to heal.
        <br>👑 Beat him and the dwarves' relic shard is yours.`,
      firstReward: { steel: 6, starsilver: 8, goldbar: 3, ruby: 2, sapphire: 2 }, reward: { steel: 2, starsilver: 3, silver: 3 },
      shard: 'dwarf', xp: [320, 130],
    },
    dragon: {
      name: 'Emberwyrm', short: 'Emberwyrm', place: 'Dragon\'s Lair', icon: '🐉', foodCost: 6,
      unlock: null, frame: 'mine', scene: 'dwarf', music: 'dwarf',
      types: ['gold', 'coal', 'bones', 'gravel', 'ruby'], loot: { gold: 'gold', coal: 'coal', ruby: 'ruby' },
      boss: { hp: 520, armor: 4, weapon: 4, art: 'dragon', h: 2, scale: 1.12 },
      minion: { name: 'dragon whelp', hp: 22, armor: 3, weapon: 3, art: 'whelp' }, maxMinions: 3,
      every: 4, cycle: ['breath', 'whelp', 'spread'],
      hazard: { kind: 'lava', art: 'lava', mat: 'other', tip: 'Lava! Match beside it to cool it, or throw a 💧 Water flask.' },
      side: { art: 'hoard', give: { gold: 6, goldbar: 1 }, tip: 'Part of the dragon\'s hoard. Match beside it to dig out the gold.' },
      startHazards: 3,
      intro: 'Heat pours from the cavern. On a mountain of stolen gold, Emberwyrm opens one burning eye…',
      prep: `Emberwyrm's scales are <b>mythic</b> (hardness 4): anything less than mythic gear does a fraction of its damage.
        Every few moves it <b>breathes fire</b> down a column (lava + a burn on you), hatches <b>whelps</b>, or lets the lava spread.
        <br>💧 <b>Water flasks</b> douse lava · 🛡️ an <b>Elderwood ward</b> halves the fire · 👑 the <b>Old King's Crown</b> dims its scales.`,
      firstReward: { gold: 150, goldbar: 5, starsilver: 12, elderwood: 6, dragonscale: 6 }, reward: { gold: 60, starsilver: 4, dragonscale: 2 },
      xp: [300, 120],
    },
  };
  // Can this boss be fought yet? (Its land must be grown enough.)
  const unlocked = kind => { const C = CONFIG[kind], u = C.unlock; return !C.deep && (!u || Data.landLevel(App.state.lands[u.land].runs) >= u.lv); };
  const SIREN_LV = CONFIG.siren.unlock.lv;

  let board = null, run = null, cfg = CONFIG.dragon;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const st = () => App.state;

  // ---------- HUD ----------
  function hud() {
    if (!run) return;
    document.getElementById('boss-moves').textContent = run.moves;
    const b = run.boss, pct = Math.max(0, b.hp / b.maxHp * 100);
    document.getElementById('boss-hp').style.width = pct + '%';
    document.getElementById('boss-hpn').textContent = `${Math.ceil(Math.max(0, b.hp))}/${b.maxHp}`;
    const left = Math.max(0, Math.min(run.every, run.every - run.since));
    document.getElementById('boss-turn').innerHTML = `${cfg.short} acts in <b>${'●'.repeat(left)}${'○'.repeat(run.every - left)}</b>`;
    const loot = Object.entries(run.bag).filter(([, n]) => n > 0).map(([k, n]) => `${n} ${Data.RESOURCES[k].label}`);
    document.getElementById('boss-loot').textContent = loot.length ? loot.join(', ') : 'nothing yet';
    document.getElementById('boss-hint').textContent = board.armedHint() || run.hint || '';
  }

  // ---------- pieces ----------
  const minionSpec = () => ({ kind: 'minion', mat: 'creature', label: '', ...cfg.minion });
  function hazard(r, c) {
    const H = cfg.hazard;
    return board.addPiece({ kind: H.kind, mat: H.mat, hp: 1, art: H.art, label: '' }, r, c, 1, true);
  }
  function addLoot(res, n, cell, delay = 0) {
    run.bag[res] = (run.bag[res] || 0) + n;
    board.float(cell, `+${n} ${Data.RESOURCES[res].label}`, res === 'gold' ? 'gold' : 'gain', delay);
  }
  function spawnMinion() {
    if (board.piecesOf('minion').length >= cfg.maxMinions) return false;
    const spots = board.tileCells(r => r >= 2);
    if (!spots.length) return false;
    const [r, c] = pick(spots);
    board.addPiece(minionSpec(), r, c, 1, true);
    return true;
  }
  function hazards(n, filter = r => r >= 2) {
    const spots = board.tileCells(filter).sort(() => Math.random() - 0.5).slice(0, n);
    spots.forEach(([r, c]) => hazard(r, c));
    return spots.length;
  }
  function strikeYou(extra = 0) {
    const hit = App.hurtPlayer(cfg.boss.weapon, extra);
    if (hit.dmg) ouch();
    return hit.dmg;
  }

  // ---------- the boss's turn: each action the bosses can take ----------
  const ACTIONS = {
    // Emberwyrm
    breath() {
      const c = Math.floor(Math.random() * COLS);
      board.lineFlash(false, c);
      Sound.sfx('blast');
      let n = 0;
      for (let r = 2; r < ROWS && n < 4; r++) if (board.isTile(board.grid[r][c]) && Math.random() < 0.75) { hazard(r, c); n++; }
      let dmg = strikeYou();
      if (st().inventory.elderward > 0 && dmg) dmg -= App.heal(Math.floor(dmg / 2));
      return `🔥 Emberwyrm breathes fire! −${dmg} ❤️${st().inventory.elderward > 0 ? ' (your Elderwood ward takes half)' : ''}`;
    },
    whelp() { return spawnMinion() ? '🥚 A dragon whelp crawls out of the hoard!' : ACTIONS.breath(); },
    spread() {
      let n = 0;
      board.piecesOf(cfg.hazard.kind).sort(() => Math.random() - 0.5).forEach(l => {
        if (n >= 3) return;
        const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dr, dc]) => [l.r + dr, l.c + dc])
          .filter(([r, c]) => r >= 2 && r < ROWS && c >= 0 && c < COLS && board.isTile(board.grid[r][c]));
        if (opts.length) { const [r, c] = pick(opts); hazard(r, c); n++; }
      });
      return n ? '🌋 The lava spreads!' : '🔥 Emberwyrm rumbles…';
    },
    // The Siren Queen
    song() {
      const lost = Math.min(board.energy, 3);
      board.energy -= lost;
      board.renderEnergy(true);
      Sound.sfx('reveal');
      return `🎶 Nerissa sings… your will slips away (−${lost} ⚡)`;
    },
    crabs() { const a = spawnMinion(), b = spawnMinion(); return a || b ? `🦀 Crabs scuttle to ${cfg.short === 'Nerissa' ? 'her' : 'its'} side!` : '🦀 The crabs clack their claws…'; },
    tide() { hazards(3, r => r >= ROWS - 3); return `🌊 The tide floods in and ${cfg.short} lashes out! −${strikeYou()} ❤️`; },
    // The King Crab
    boulder() { hazards(2); Sound.sfx('break'); return `🪨 ${cfg.short} hurls a boulder! −${strikeYou(1)} ❤️`; },
    stampede() { const a = spawnMinion(), b = Math.random() < 0.5 && spawnMinion(); return a || b ? `🐑 ${cfg.short} whistles — his rams come charging!` : `🐑 ${cfg.short} whistles for his rams…`; },
    glare() { const lost = Math.min(board.energy, 3); board.energy -= lost; board.renderEnergy(true); Sound.sfx('reveal'); return `👁️ ${cfg.short}'s great eye fixes on you… (−${lost} ⚡)`; },
    pinch() { return `🦀 ${cfg.short} snaps its great claw! −${strikeYou(2)} ❤️`; },
    harden() { const b = run.boss, heal = Math.min(12, b.maxHp - b.hp); b.hp += heal; board.renderPieces(); return heal ? `🐚 ${cfg.short} hunkers into its shell and heals (+${heal})!` : `🐚 ${cfg.short} clacks its shell…`; },
    // The Kings
    royalcry() { const a = spawnMinion(), b = spawnMinion(); Sound.sfx('drums'); return a || b ? `📯 ${cfg.short} calls the guard — ${cfg.minion.name}s rush in!` : `📯 ${cfg.short} roars — the hall shakes!`; },
    rally() { const b = run.boss, heal = Math.min(20, b.maxHp - b.hp); b.hp += heal; board.renderPieces(); return heal ? `👑 ${cfg.short} rallies (+${heal})!` : `👑 ${cfg.short} glares down at you…`; },
    stomp() { hazards(2); Sound.sfx('break'); return `⚒️ ${cfg.short} brings down his hammer! −${strikeYou(2)} ❤️`; },
    // Grak the Warchief
    warcry() { const a = spawnMinion(), b = Math.random() < 0.4 && spawnMinion(); Sound.sfx('drums'); return a || b ? '📯 Grak bellows a war-cry — raiders rush in!' : '📯 Grak bellows — his raiders roar back!'; },
    barricade() { hazards(3); return '🪵 Goblins throw up barricades across the clearing!'; },
    charge() { return `💢 ${cfg.short} charges you! −${strikeYou(1)} ❤️`; },
    // The Stone Golem
    quake() { hazards(3); const d = strikeYou(-2); Sound.sfx('break'); return `🪨 The ground quakes — rocks tumble down! −${d} ❤️`; },
    slam() { return `👊 ${cfg.short} slams its fist down! −${strikeYou(3)} ❤️`; },
    mend() {
      const b = run.boss, heal = Math.min(15, b.maxHp - b.hp);
      b.hp += heal;
      board.renderPieces();
      return heal ? `🗿 The Golem pulls stone from the walls and mends (+${heal})!` : '🗿 The Golem grinds its teeth…';
    },
    cave() { return spawnMinion() ? '👹 A cave goblin scrambles out of a crack!' : ACTIONS.slam(); },
  };

  async function bossTurn() {
    const act = cfg.cycle[run.turn++ % cfg.cycle.length];
    let msg = ACTIONS[act]();
    if (act === 'warcry' || act === 'crabs' || act === 'whelp' || act === 'cave') Sound.sfx('drums');
    // Its minions strike too (at most three reach you).
    const total = minionsStrike();
    if (total) msg += ` · ${cfg.minion.name}s hit you for ${total}`;
    board.renderHealth(true);
    board.render();
    run.hint = msg;
    board.toast(msg, 'alert', 2400);
    hud();
    await board.wait(900);
    await board.ensurePlayable();
  }
  // Every minion on the board swings at you (at most three reach you at once). Returns damage dealt.
  function minionsStrike() {
    let total = 0;
    for (const m of board.piecesOf('minion').slice(0, 3)) {
      const hit = App.hurtPlayer(m.weapon || 1);
      board.float([m.r, m.c], hit.asleep ? '💤' : hit.dmg ? `⚔️ −${hit.dmg} ❤️` : '🛡️ blocked', hit.dmg ? 'loss' : 'gain');
      total += hit.dmg;
    }
    if (total) ouch();
    board.renderHealth(true);
    return total;
  }
  function ouch() {
    const wrap = document.getElementById('boss-wrap');
    wrap.classList.remove('ouch'); void wrap.offsetWidth; wrap.classList.add('ouch');
  }

  // ---------- hooks ----------
  const hooks = {
    canPlay: () => !!run && !run.ended && !run.won && run.moves < CAP,
    onMove: () => { run.moves++; run.since++; hud(); },
    onMatch(runs, step) {
      for (const ri of runs) {
        const res = cfg.loot[ri.type];
        if (res) addLoot(res, ri.cells.length >= 4 ? 2 : 1, ri.cells[Math.floor(ri.cells.length / 2)]);
      }
      if (step >= 2 && !run.staggered) { run.staggered = true; run.since--; board.float([2, 3], '💥 It reels!', 'bonus'); }
    },
    onPieceHit(p, n, src) {
      const dmg = src === 'match' ? n * Data.matchDamage(p) : n;
      if (dmg <= 0) {
        if (p.mat === 'creature' && !run.told[p.kind]) { run.told[p.kind] = true; board.toast('⚔️ Matches alone can\'t hurt it — swing your weapon (tap it), or match right beside it with a weapon in hand.', '', 3000); }
        return;
      }
      if (board.hurt(p, dmg)) destroyed(p);
      hud();
    },
    onPieceTap(p) {
      const msg = p.kind === cfg.hazard.kind ? cfg.hazard.tip : p.kind === 'side' ? cfg.side.tip : 'Match next to it.';
      board.toast(msg, '', 2400);
    },
    onArm: () => hud(),
    async afterAction(wasMove) {
      run.staggered = false;
      if (run.won) { await board.wait(900); finish('win'); return; }
      if (run.ended) return;
      if (!wasMove) { run.moves++; run.since++; }
      // Between the boss's turns, its band gets a swing of its own.
      if ((cfg.lift || cfg.arm) && run.since === run.every - 1 && board.piecesOf('minion').length) {
        const t = minionsStrike();
        if (t) board.toast(`⚔️ The ${cfg.minion.name}s hit you for ${t}!`, 'alert', 1600);
        if (st().hp <= 0) { await board.wait(600); finish('lost'); return; }
      }
      if (run.since >= run.every) {
        run.since = 0;
        await bossTurn();
        if (st().hp <= 0) { await board.wait(600); finish('lost'); return; }
      }
      hud();
      if (run.moves >= CAP && !run.ended) { await board.wait(500); finish('cap'); }
    },
  };

  function destroyed(p) {
    const cell = [p.r, p.c + Math.floor(p.w / 2)];
    if (p === run.boss) {
      run.won = true;
      board.piecesOf('minion').forEach(m => board.removePiece(m));
      Sound.sfx('victory');
      board.toast(`${cfg.icon} ${cfg.name} is defeated!`, 'win', 3000);
      return;
    }
    if (p.kind === 'minion') { board.float(cell, `${cfg.minion.name} down!`, 'bonus'); App.bountyEvent?.(`kill:${run.kind}`); }
    if (p.kind === 'side') Object.entries(cfg.side.give).forEach(([k, n], i) => addLoot(k, n, cell, i * 250));
  }

  // ---------- start & finish ----------
  // Bosses match what you bring. Their hide and health rise to meet your weapon's tier, and their
  // band's weapons rise to meet your armor — so better gear always earns a real fight (and richer
  // loot) without punishing a half-finished armor set. Every rematch adds a little more health.
  const ERA_GEAR = { 2: 'iron', 3: 'steel', 4: 'starsilver' };
  function scaled(kind) {
    const base = CONFIG[kind], S = st(), wins = ((S.bossWins || {})[kind]) || 0;
    const wTier = S.equip.weapon ? Data.ITEMS[S.equip.weapon.id].tier : 1;
    const worn = ['helmet', 'body', 'legs', 'shield'].map(k => (S.equip[k] && S.equip[k].dur !== 0 ? Data.ITEMS[S.equip[k].id].tier : 0));   // broken pieces don't count
    const aTier = Math.ceil(worn.reduce((a, b) => a + b, 0) / worn.length);
    const lift = kind === 'dragon' ? 0 : Math.max(0, Math.min(4, wTier) - base.boss.armor);       // hide & health
    const arm = kind === 'dragon' ? 0 : Math.max(0, Math.min(4, aTier) - base.boss.weapon);      // their weapons
    const re = 1 + 0.1 * Math.min(wins, 5);
    const c = { ...base, lift, arm,
      boss: { ...base.boss, armor: base.boss.armor + lift, weapon: base.boss.weapon + arm, hp: Math.round(base.boss.hp * (1 + 0.35 * lift) * re) },
      minion: { ...base.minion, armor: base.minion.armor + lift, weapon: base.minion.weapon + arm, hp: Math.round(base.minion.hp * (1 + 0.4 * lift)) } };
    const mult = 1 + 0.5 * Math.max(lift, arm);
    c.firstReward = Object.fromEntries(Object.entries(base.firstReward).map(([k, n]) => [k, Math.round(n * mult)]));
    c.reward = Object.fromEntries(Object.entries(base.reward).map(([k, n]) => [k, Math.round(n * mult)]));
    c.xp = base.xp.map(x => Math.round(x * mult));
    const bits = [];
    if (lift) bits.push(`${ERA_GEAR[base.boss.armor + lift]}-hard hide to match your weapon`);
    if (arm) bits.push(`${ERA_GEAR[base.boss.weapon + arm]} blades to match your armor`);
    if (lift || arm) c.prep = base.prep.split('<br>')[0];   // drop the "only wood-tough" line once they've armed up
    c.gearNote = bits.length ? `${base.short}'s band has looted ${bits.join(' and ')} — a real fight, with richer loot.` : '';
    return c;
  }

  function prepare(kind) {
    const c = scaled(kind), s = st();
    App.reprep = () => prepare(kind);
    const canGo = s.hp > 0;
    const wins = (s.bossWins || {})[kind] || 0;
    const w = s.equip.weapon ? Data.ITEMS[s.equip.weapon.id] : null;
    const armor = c.boss.armor - (kind === 'dragon' && s.inventory.crown > 0 ? 1 : 0);
    const under = !w ? 'You have no weapon!' : w.tier < armor ? `Your ${w.name} is ${armor - w.tier} tier${armor - w.tier > 1 ? 's' : ''} below its hide — each blow does only a fraction.` : 'Your weapon can bite through its hide.';
    App.choose({
      title: `${c.icon} ${c.place}`,
      html: `<p class="story-text">${c.intro}</p>
        <p class="race-rules">${c.prep}</p>
        ${c.gearNote ? `<p class="warn-note">⚔️ ${c.gearNote}</p>` : ''}
        <p class="${!w || w.tier < armor ? 'warn-note' : 'hint'}">⚔️ ${under}</p>
        <p>❤️ <b>${s.hp}/${App.maxHp}</b> · <a href="#" id="prep-hero">Armor up / eat</a></p><p>${App.pouchLine()}</p>
        ${kind === 'dragon' ? `<p class="hint">${s.inventory.flask || 0} water flask${s.inventory.flask === 1 ? '' : 's'} · ${s.inventory.elderward ? 'Elderwood ward ✓' : 'no Elderwood ward'} · ${s.inventory.crown ? 'the Crown ✓' : 'no Crown'}</p>` : ''}
        ${c.firstItem && !wins ? `<p class="hint">🎁 First victory: <b>${Data.ITEMS[c.firstItem].name}</b></p>` : ''}
        ${wins ? `<p class="hint">Defeated ${wins} time${wins > 1 ? 's' : ''} — they return, and the rewards are smaller now.</p>` : ''}`,
      buttons: [
        { id: 'go', label: canGo ? `${c.icon} Enter` : 'Too hurt — eat first', cls: 'danger', disabled: !canGo },
        { id: 'later', label: 'Not yet', cls: 'alt' },
      ],
    }).then(ch => {
      if (ch !== 'go') { App.go('home'); return; }
      App.save();
      Lore.bossBefore(kind).then(() => App.go('boss', { kind }));
    });
  }

  function start({ kind = 'dragon' } = {}) {
    cfg = scaled(kind);
    document.getElementById('screen-boss').dataset.boss = kind;
    document.getElementById('boss-name').innerHTML = `${cfg.icon} ${cfg.name}`;
    board.reset();
    board.setFrame(cfg.frame);
    Art.setScene(cfg.scene);
    run = { kind, moves: 0, since: 0, every: cfg.every, turn: 0, ended: false, won: false, bag: {}, told: {}, hint: cfg.intro };
    const armor = cfg.boss.armor - (kind === 'dragon' && st().inventory.crown > 0 ? 1 : 0);
    run.boss = board.addPiece({ kind: 'boss', mat: 'creature', label: '', ...cfg.boss, armor }, 0, 2, 3);
    [0, 1, 5, 6].forEach(c => board.addPiece({ kind: 'side', mat: 'other', hp: 2, art: cfg.side.art, label: '' }, 0, c));
    board.fillEmpty();
    hazards(cfg.startHazards);
    spawnMinion();
    board.renderWeapons(document.getElementById('boss-weapons'));
    board.render();
    board.scheduleHint();
    hud();
    Sound.music(cfg.music);
    Hero.setOut({ scene: cfg.frame === 'ocean' ? 'ocean' : cfg.frame === 'mine' ? 'dwarf' : 'goblin', title: `${App.state.profile ? App.state.profile.name : 'You'} enters ${cfg.place}`, goals: [`Defeat ${cfg.name} before your ${CAP} moves run out`] });
    board.toast(cfg.intro, '', 3200);
  }

  function finish(reason) {
    if (run.ended) return;
    run.ended = true;
    board.stop();
    const s = st(), won = reason === 'win', kind = run.kind;
    s.bossWins = s.bossWins || {};
    const first = won && !s.bossWins[kind];
    const gained = [];
    if (won || reason === 'flee' || reason === 'cap') Object.entries(run.bag).forEach(([k, n]) => { s.stockpile[k] += n; gained.push(`+${n} ${Data.RESOURCES[k].label}`); });
    let xp = 0;
    if (won) {
      s.bossWins[kind] = (s.bossWins[kind] || 0) + 1;
      Object.entries(first ? cfg.firstReward : cfg.reward).forEach(([k, n]) => { s.stockpile[k] += n; gained.push(`+${n} ${Data.RESOURCES[k].label}`); });
      if (first && cfg.firstItem) { App.addGear(cfg.firstItem); gained.push(`✨ <b>${Data.ITEMS[cfg.firstItem].name}</b> — ${Data.ITEMS[cfg.firstItem].desc}`); }
      if (kind === 'dragon') { s.story.flags.dragonSlain = true; if (Lore.findPage(20)) gained.push('📜 <b>The Old King\'s journal</b> — its last page is in your Journal'); }
      if (cfg.shard && App.grantShard(cfg.shard)) { gained.push(`💎 <b>Relic shard!</b> The ${cfg.shard === 'goblin' ? 'goblins\'' : 'dwarves\''} shard is yours (${s.shards}/5).`); Sound.sfx('rare'); }
      if (first || Math.random() < 0.25) gained.push(`✦ <b>Wayfarer's Chart fragment</b> — ${App.grantChart()}`);
      App.bountyEvent?.(`boss:${kind}`);
      xp = cfg.xp[first ? 0 : 1];
    }
    if (s.hp <= 0) s.hp = 0;
    App.save();
    const newLv = xp ? App.addXP(xp) : 0;
    if (xp) gained.push(`⭐ +${xp} XP`);
    if (newLv) gained.push(`🎉 <b>Level ${newLv}!</b> ${App.levelPerks(newLv)}`);
    App.tripDone(kind, {});
    const Name = cfg.name[0].toUpperCase() + cfg.name.slice(1);
    const title = won ? `${cfg.icon} ${Name} is defeated!` : reason === 'flee' ? 'You fled' : reason === 'cap' ? 'You fell back' : '💀 You were overwhelmed';
    const line = won ? `You won in <b>${run.moves}</b> moves with ❤️ ${s.hp}/${App.maxHp} left.`
      : reason === 'lost' ? `${cfg.short} wore you down after ${run.moves} moves. Everything you grabbed was left behind.`
      : reason === 'cap' ? `You can't keep fighting — you fall back. ${cfg.short} had ${Math.ceil(run.boss.hp)}/${run.boss.maxHp} ❤️ left.`
      : `You escaped. ${cfg.short} had ${Math.ceil(run.boss.hp)}/${run.boss.maxHp} ❤️ left.`;
    App.choose({
      title,
      html: `${won && Lore.bossAfter(kind) ? `<p class="boss-quote">${Lore.bossAfter(kind)}</p>` : ''}<p>${line}</p>${gained.length ? `<div class="sum-spoils"><b>Brought home</b><br>${gained.join('<br>')}</div>` : ''}`,
      buttons: [{ id: 'home', label: 'Back to the map' }],
    }).then(async () => {
      if (first && kind === 'dragon') {
        await App.choose({
          title: '👑 Valdmoor is free',
          html: `<p class="story-text">The dragon's fire gutters out. In the silence, ${s.profile ? s.profile.name : 'you'} climbs the hoard and sets the Old King's Crown in the light — and for the first time since Ashford burned, the realm holds together.</p>
            <p class="story-text">But the scales you carry home are warm, and far beyond the edge of the map, something else is stirring…</p>
            <p class="hint">The end of the main story — for now. Beyond the Known Realm awaits.</p>`,
          buttons: [{ id: 'ok', label: 'Onward' }],
        });
      }
      if (won) await Voyage.afterBoss(kind, first);
      const land = cfg.unlock && cfg.unlock.land;
      App.go(land && LandMap.has(land) ? 'landmap' : 'home', land ? { land } : undefined);
    });
  }

  function init() {
    board = new Board({
      rows: ROWS, cols: COLS, wrap: document.getElementById('boss-wrap'),
      randType: () => (Math.random() < STAR_CHANCE ? 'star' : pick(cfg.types)), hooks,
    });
    document.getElementById('boss-exit').onclick = () => {
      if (!run || run.ended || board.busy) return;
      finish(run.won ? 'win' : 'flee');
    };
  }

  return { init, start, prepare, unlocked, CONFIG, SIREN_LV, get board() { return board; }, get run() { return run; } };
})();
