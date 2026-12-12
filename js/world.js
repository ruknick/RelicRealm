// World map (home screen): tap a place and your warrior travels there.
window.World = (() => {
  // x / y are % positions on the 360x580 map. Only the lands themselves are marked; each land's
  // raid target and boss lair are reached from inside it.
  const SPOTS = [
    { id: 'lair',   x: 80, y: 25.5, icon: '🐉', name: 'Dragon\'s Lair', sub: 'Emberwyrm', boss: 'dragon' },
    { id: 'mine',   x: 24, y: 32.5, icon: '⛏️', name: 'Iron Hills', land: 'mine', raid: 'dwarf', lairs: ['golem', 'dwarfking'] },
    { id: 'forest', x: 22, y: 66, icon: '🌲', name: 'Whispering Wood', land: 'forest', raid: 'goblin', lairs: ['warchief', 'goblinking'] },
    { id: 'farm',   x: 55, y: 51, icon: '🌾', name: 'Golden Fields', land: 'farm' },
    { id: 'ocean',  x: 85, y: 60, icon: '🌊', name: 'Sunlit Coast', land: 'ocean', lairs: ['kingcrab'] },
    { id: 'camp',   x: 64, y: 77, icon: '🏰', name: 'Your Camp', sub: 'fortify', screen: 'fortify' },
    { id: 'craft',  x: 31, y: 89, icon: '⚒', art: 'smithhammer', name: 'Workshop', sub: 'craft', screen: 'craft' },
    { id: 'fair',   x: 54, y: 90, icon: '🎪', art: 'fairtent', name: 'Harvest Fair', sub: 'just for fun', screen: 'fair' },
    { id: 'kitchen', x: 12, y: 84.5, icon: '🍲', art: 'chowder', name: 'Kitchen', sub: 'cook', screen: 'craft', opts: { kitchen: true } },
    { id: 'beyond', x: 34, y: 9, icon: '❓', name: 'Beyond the Known Realm', sub: 'uncharted', locked: true },
  ];
  const RAID = { goblin: { icon: '🔥', name: 'Raid the goblin keep', how: 'its 🐾 tracks appear on your next trip after that' }, dwarf: { icon: '⚒️', name: 'Raid the dwarf stronghold', how: 'its ᚱ rune stone appears on your next trip after that' } };
  let travelling = false;
  const LAND_NAME = { farm: 'Golden Fields', forest: 'Forest', mine: 'Iron Hills', ocean: 'Sunlit Coast' };
  // Before a boss's lair is found, the map only has rumors.
  const RUMOR = {
    siren: { hint: 'a song on the wind…', title: 'A song on the wind', text: 'Fishers say a voice sings from the rocks at night, and crabs gather on the shore to listen. No one who rows out there comes back.' },
    warchief: { hint: 'war drums in the trees…', title: 'War drums in the trees', text: 'Deep in the forest, drums beat every night. The goblin scouts all seem to answer to someone big.' },
    kingcrab: { hint: 'the reef heaves…', title: 'The reef heaves', text: 'Fishers say something huge walks the reef at low tide, and every crab on the shore follows it.' },
    goblinking: { hint: 'a throne in the deep wood…', title: 'A throne in the deep wood', text: 'Every goblin you meet answers to Grak — and Grak answers to someone. Only the deepest wood hides his hall.' },
    dwarfking: { hint: 'a sealed door…', title: 'The last sealed door', text: 'The dwarves speak of their King only in whispers. His throne lies behind the last door in the deepest hill.' },
    golem: { hint: 'something moves in the deep…', title: 'Something moves in the deep', text: 'Miners whisper about a cave the dwarves walled up long ago — and about the grinding sound behind the wall.' },
  };

  function render() {
    const st = App.state;
    document.getElementById('world-map').innerHTML = Art.WORLD;

    const beckon = Story.nextSpot(), qmarks = Quests.marks();
    document.getElementById('world-spots').innerHTML = SPOTS.map(s => {
      let cls = 'spot', sub = s.sub || '';
      const marks = [];
      if (s.land) {
        sub = `Lv ${Data.landLevel(st.lands[s.land].runs)}`;
        if (s.raid && st.marked[s.raid] > 0) marks.push(`<span class="mk raid" title="raid ready">⚔️${st.marked[s.raid] > 1 ? st.marked[s.raid] : ''}</span>`);
        const md = s.raid && Camp.mood(s.raid);
        if (md && md.icon !== '⚔️') marks.push(`<span class="mk threat" title="${md.text}">${md.icon}</span>`);
        (s.lairs || []).filter(k => Boss.unlocked(k)).forEach(k => marks.push(`<span class="mk boss" title="boss lair">${Boss.CONFIG[k].icon}</span>`));
      }
      if (qmarks.has(s.id)) marks.push('<span class="mk quest" title="quest">❗</span>');
      if (s.boss) { const wins = (st.bossWins || {})[s.boss] || 0; cls += ' bossspot'; sub = wins ? `slain ×${wins}` : s.sub; }
      if (s.id === 'camp') sub = `fortify · Ashford ${Town.summary()}`;
      if (s.id === 'beyond') sub = st.chart >= Data.CHART_PIECES ? 'the chart is whole!' : `chart ${st.chart || 0}/${Data.CHART_PIECES}`;
      if (s.locked) cls += ' locked';
      if (s.id === beckon) cls += ' beckon';
      return `<button class="${cls}" data-id="${s.id}" style="left:${s.x}%;top:${s.y}%">
        <span class="sp-seal">${s.art ? Art.piece(s.art) : s.icon}</span><span class="sp-name">${s.name}</span><span class="sp-sub">${sub}${marks.length ? ' ' + marks.join('') : ''}</span></button>`;
    }).join('') + warParty();
    document.querySelectorAll('.spot').forEach(b => { b.onclick = () => travel(b.dataset.id); });
    const wp = document.getElementById('warparty');
    if (wp) wp.onclick = intercept;

    const at = SPOTS.find(s => s.id === (st.heroAt || 'camp')) || SPOTS.find(x => x.id === 'camp');
    const hero = document.getElementById('hero');
    hero.style.transition = 'none';
    hero.style.left = at.x + '%';
    hero.style.top = at.y + '%';
    void hero.offsetWidth;
    hero.style.transition = '';
    renderLevel();
    document.getElementById('quest-slot').innerHTML = Story.banner();
    const qb = document.getElementById('quest-banner');
    if (qb) qb.onclick = () => App.go('journal');
    document.getElementById('bounty-slot').innerHTML = Bounty.banner();
    const bb = document.getElementById('bounty-banner');
    if (bb) bb.onclick = () => Bounty.open();
  }

  // A war party on the road: it creeps toward Ashford with every trip you take.
  function warParty() {
    const R = App.state.revenge;
    if (!R || R.trips <= 0) return '';
    const from = SPOTS.find(s => s.id === (R.enemy === 'dwarf' ? 'mine' : 'forest')), to = SPOTS.find(s => s.id === 'camp');
    const f = R.trips >= 3 ? 0.2 : R.trips === 2 ? 0.4 : 0.72;
    return `<button class="warparty" id="warparty" style="left:${from.x + (to.x - from.x) * f}%;top:${from.y + (to.y - from.y) * f}%">⚔️<small>${R.trips} trip${R.trips > 1 ? 's' : ''}</small></button>`;
  }
  async function intercept() {
    const R = App.state.revenge, land = R.enemy === 'dwarf' ? 'mine' : 'forest';
    const size = Town.has('watch') || R.story ? `<b>${R.size}</b> raiders` : 'an unknown number of raiders (build the 🔭 Watchtower to count them)';
    const c = await App.choose({
      title: `⚔️ ${R.name || `A ${R.enemy} war party`}`,
      html: `<p>${size} are marching on Ashford. They arrive in <b>${R.trips} trip${R.trips > 1 ? 's' : ''}</b>.</p>
        <p>Get ready: build walls and towers at 🏰 Your Camp, pack food, repair your armor.</p>
        ${R.slowed ? '<p class="hint">You already broke their vanguard once. The rest won\'t be caught on the road again.</p>' : `<p>Or catch their <b>vanguard</b> on the road in the ${LAND_NAME[land]}: beat 3 of them and the war party shrinks by 3 and arrives a trip later.</p>`}`,
      buttons: [...(R.slowed ? [] : [{ id: 'go', label: '⚔️ Intercept them', cls: 'danger' }]), { id: 'camp', label: '🏰 Fortify' }, { id: 'back', label: 'Back', cls: 'alt' }],
    });
    if (c === 'go') { App.state.heroAt = land; App.save(); App.go('gather', { land, intercept: true }); }
    else if (c === 'camp') App.go('fortify');
  }

  function renderLevel() {
    const st = App.state, L = App.level, a = Data.xpForLevel(L), b = Data.xpForLevel(L + 1);
    document.getElementById('home-level').innerHTML =
      `${st.profile ? `<span class="hl-pic">${Hero.portrait()}</span>` : ''}<b>${st.profile ? `${st.profile.name} · ` : ''}⭐ ${L}</b><span class="xpbar"><i style="width:${Math.round((st.xp - a) / (b - a) * 100)}%"></i></span><small>${st.xp - a}/${b - a} XP</small>`;
    document.getElementById('next-up').innerHTML = nextUp();
  }
  // The very next thing you'll unlock: gear or a station by level, or a boss lair by trips.
  function nextUp() {
    const L = App.level, bits = [];
    for (let n = L + 1; n <= L + 25; n++) {
      const got = Object.values(Data.STATIONS).filter(s => s.lv === n).map(s => `<b>${s.name}</b>`)
        .concat(Data.RECIPES.filter(r => r.lv === n).map(r => `<b>${Data.recipeName(r)}</b>`));
      if (got.length) { bits.push(`Next at ⭐ ${n}: ${got.slice(0, 2).join(', ')}${got.length > 2 ? ` +${got.length - 2} more` : ''}`); break; }
    }
    const lairs = Object.values(Boss.CONFIG).filter(c => c.unlock && !Boss.unlocked(Object.keys(Boss.CONFIG).find(k => Boss.CONFIG[k] === c)))
      .filter(c => !c.deep).map(c => ({ c, trips: c.unlock.lv - 1 - App.state.lands[c.unlock.land].runs }))
      .filter(x => x.trips > 0).sort((a, b) => a.trips - b.trips);
    if (lairs[0]) bits.push(`${lairs[0].trips} more ${LAND_NAME[lairs[0].c.unlock.land]} trip${lairs[0].trips > 1 ? 's' : ''} to find ${lairs[0].c.place}`);
    return bits.length ? `🔓 ${bits.join(' · ')}` : '';
  }

  function travel(id) {
    if (travelling) return;
    const s = SPOTS.find(x => x.id === id);
    const st = App.state;
    if (s.locked && s.id === 'beyond') {
      App.choose({
        title: '❓ Beyond the Known Realm',
        html: `${Items.chartHtml()}<p class="story-text">No map goes further than this. Travellers speak of a drowned swamp where giants wade, of tunnels choked with webs, of frozen peaks and haunted barrows.</p>
          <p class="hint">${(App.state.chart || 0) >= Data.CHART_PIECES ? '✦ Your Wayfarer\'s Chart is whole — the way beyond is marked. The new lands arrive in a future update.' : 'Piece together the <b>Wayfarer\'s Chart</b> to find the way: its 7 fragments come from defeating bosses, crystal chests, and — very rarely — from digging.'}</p>`,
        buttons: [{ id: 'ok', label: 'Someday…' }],
      });
      return;
    }
    travelling = true;
    const hero = document.getElementById('hero');
    hero.style.left = s.x + '%';
    hero.style.top = s.y + '%';
    hero.classList.add('walking');
    Sound.sfx('whoosh');
    st.heroAt = id;
    App.save();
    setTimeout(async () => {
      hero.classList.remove('walking');
      await Story.visit(s.id);
      await Quests.visit(s.id);
      travelling = false;
      if (s.land && LandMap.has(s.land)) App.go('landmap', { land: s.land });
      else if (s.land) landMenu(s);
      else if (s.boss) Boss.prepare(s.boss);
      else if (s.screen) App.go(s.screen, s.opts);
    }, 750);
  }

  // Arriving at a land: gather, or (once found) raid its enemy or face its boss.
  async function landMenu(s) {
    const st = App.state, lv = Data.landLevel(st.lands[s.land].runs);
    const buttons = [{ id: 'gather', label: `${s.icon} Gather here (Lv ${lv})` }];
    const notes = [];
    if (s.raid) {
      const R = RAID[s.raid], rank = Data.TIER_NAMES[s.raid][Data.enemyTier(st.enemyWins[s.raid]) - 1];
      if (st.marked[s.raid] > 0) buttons.push({ id: 'raid', label: `${R.icon} ${R.name} · ${rank}${st.marked[s.raid] > 1 ? ` (${st.marked[s.raid]} found)` : ''}`, cls: 'danger' });
      else {
        const next = 5 * (st.enemyWins[s.raid] + st.marked[s.raid] + 1);
        notes.push(next <= 30 ? (lv >= next ? `${R.icon} <i>A ${s.raid === 'goblin' ? 'goblin keep' : 'dwarf stronghold'} is out there — ${s.raid === 'goblin' ? 'its 🐾 tracks' : 'its ᚱ rune stone'} will turn up on your next trip here.</i>` : `${R.icon} <i>The next ${s.raid === 'goblin' ? 'goblin keep' : 'dwarf stronghold'} turns up at ${LAND_NAME[s.land]} Lv ${next} — ${R.how}.</i>`) : `${R.icon} <i>You've taken every ${s.raid === 'goblin' ? 'goblin keep' : 'dwarf stronghold'}. Only their King remains.</i>`);
      }
    }
    (s.lairs || []).forEach(k => {
      const C = Boss.CONFIG[k];
      if (Boss.unlocked(k)) buttons.push({ id: 'boss:' + k, label: `${C.icon} ${C.place}${(st.bossWins || {})[k] ? ' · rematch' : ''}`, cls: (st.bossWins || {})[k] ? 'alt' : 'danger' });
      else notes.push(`${C.icon} <i>${RUMOR[k].text}</i> <small>(${LAND_NAME[s.land]} Lv ${C.unlock.lv})</small>`);
    });
    if (buttons.length === 1 && !st.seenLandMenu?.[s.land]) {
      st.seenLandMenu = { ...(st.seenLandMenu || {}), [s.land]: true };
      App.save();
    } else if (buttons.length === 1) { App.go('gather', { land: s.land }); return; }
    buttons.push({ id: 'back', label: 'Back to the map', cls: 'alt' });
    const c = await App.choose({ title: `${s.icon} ${s.name}`, html: notes.length ? `<div class="land-notes">${notes.map(n => `<p>${n}</p>`).join('')}</div>` : '<p class="hint">What will you do here?</p>', buttons });
    if (c === 'gather') App.go('gather', { land: s.land });
    else if (c === 'raid') App.prepareRaid(s.raid);
    else if (c.startsWith('boss:')) Boss.prepare(c.slice(5));
  }

  return { render };
})();
