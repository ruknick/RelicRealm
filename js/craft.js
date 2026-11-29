// Workshop: keys, smelting, weapons & tools by tier, defenses, kit, dragon prep, and a repair bench.
window.Craft = (() => {
  let forging = false;
  const st = () => App.state;
  const locked = r => !!r.needs && !st().unlocks[r.needs];
  const has = (k, n) => (Data.ITEMS[k] && Data.ITEMS[k].gear ? App.gearCount(k) : st().inventory[k]) >= n;
  const stationOk = r => !r.station || r.station === 'kitchen' || !!st().stations[r.station];
  // How many times a smelting recipe could run with what's in the Storehouse.
  const maxTimes = r => Math.min(...Object.entries(r.cost).map(([k, n]) => Math.floor(st().stockpile[k] / n)));
  const levelOk = r => !r.lv || App.level >= r.lv;
  const canAfford = r => stationOk(r) && levelOk(r) && !locked(r) && Object.entries(r.cost).every(([k, n]) => st().stockpile[k] >= n)
    && Object.entries(r.items || {}).every(([k, n]) => has(k, n)) && (!r.shards || st().shards >= r.shards);
  const info = r => (r.makes ? { name: r.name, icon: r.icon, desc: r.desc } : Data.ITEMS[r.id]);
  const isKit = r => r.tier === 'kit';
  const ownedKit = r => (isKit(r) || r.id === 'crown') && st().inventory[r.id] > 0;
  const stationName = id => `<span class="si">${Art.stationArt(id)}</span> ${Data.STATIONS[id].name}`;
  const tierOf = r => (Data.ITEMS[r.id] && Data.ITEMS[r.id].tier) || (r.id === 'steel' || r.id === 'bulwark' ? 3 : r.id === 'gate' ? 2 : 1);
  const iconOf = it => (it.art ? Art.piece(it.art) : it.icon);

  function costHtml(cost, items = {}) {
    const sp = st().stockpile;
    return Object.entries(cost).map(([k, n]) =>
      `<span class="cost ${sp[k] >= n ? '' : 'short'}" title="${Data.RESOURCES[k].label}: need ${n}, have ${sp[k]}"><span class="gem art g-${tileFor(k)} cost-gem">${Art.tile(tileFor(k))}</span>${n} ${Data.RESOURCES[k].label}<small class="have">${sp[k]}</small></span>`).join('')
      + Object.entries(items).map(([k, n]) =>
      `<span class="cost ${has(k, n) ? '' : 'short'}"><span class="wicon">${iconOf(Data.ITEMS[k])}</span>${n} ${Data.ITEMS[k].name}</span>`).join('');
  }
  const TILE = { herring: 'fish', wood: 'wood', stone: 'stone', hide: 'hide', food: 'berries', gold: 'gold', iron: 'ore', coal: 'coal', water: 'water', oak: 'oak', ironwood: 'ironwood', elderwood: 'elderwood', silver: 'silver', starsilver: 'starsilver', steel: 'steel', starbar: 'starbar', dragonscale: 'dragonscale', goldbar: 'goldbar', ironbar: 'ironbar', silverbar: 'silverbar', leather: 'leather', finefish: 'salmon', pearl: 'pearl', egg: 'egg', honey: 'honey', mushroom: 'mushroom', emerald: 'emerald', sapphire: 'sapphire', ruby: 'ruby' };
  const tileFor = k => TILE[k] || k;

  function card(r) {
    const it = info(r);
    const owned = r.makes ? st().stockpile[Object.keys(r.makes)[0]] : it.gear ? App.gearCount(r.id) : st().inventory[r.id];
    const ready = canAfford(r) && !ownedKit(r);
    const pic = r.makes ? Art.tile(tileFor(Object.keys(r.makes)[0])) : iconOf(it);
    const badge = isKit(r) ? (owned ? '✓' : '') : owned ? `×${owned}` : '';
    const lock = !stationOk(r) ? `🔒 Needs the ${stationName(r.station)}`
      : !levelOk(r) ? `🔒 Unlocks at Level ${r.lv}`
      : locked(r) ? '🔒 Needs the Palisade blueprint' : '';
    const costs = lock ? `<span class="wk-lock">${lock}</span>` : costHtml(r.cost, r.items)
      + (r.shards ? `<span class="cost ${st().shards >= r.shards ? '' : 'short'}">💎 ${r.shards}<small>/${st().shards}</small></span>` : '');
    const all = r.makes && ready && maxTimes(r) >= 2 ? `<button class="craft-btn craft-all" data-id="${r.id}" data-n="${maxTimes(r)}">×${maxTimes(r)}</button>` : '';
    return `<div class="recipe compact wk${ready ? ' ready' : ''}${lock ? ' locked' : ''}" data-id="${r.id}">
      <div class="r-icon">${pic}${badge ? `<span class="wk-badge">${badge}</span>` : ''}</div>
      <div class="r-body">
        <div class="r-name">${it.name} <span class="lv-tag${levelOk(r) ? '' : ' no'}">Lv ${r.lv}</span></div>
        <div class="r-effect">${it.desc}</div>
        <div class="r-cost">${costs}</div>
      </div>
      <div class="r-btns"><button class="craft-btn" data-id="${r.id}" ${ready ? '' : 'disabled'}>${ownedKit(r) ? 'Owned' : r.makes ? 'Make' : 'Craft'}</button>${all}</div>
    </div>`;
  }

  // ---------- repair bench ----------
  function repairCost(id) {
    const r = Data.RECIPES.find(x => x.id === id);
    if (!r) return { gold: 4, iron: 2 };       // spoils
    const div = Quests.perk('halfRepair') ? 4 : 2;   // Bram's apprentice halves the cost again
    return Object.fromEntries(Object.entries(r.cost).map(([k, n]) => [k, Math.max(1, Math.ceil(n / div))]));
  }
  function repairList() {
    const out = [];
    Data.SLOTS.forEach(slot => { const g = st().equip[slot]; if (g && g.dur < Data.ITEMS[g.id].dur) out.push({ g, where: slot }); });
    st().gear.forEach((g, i) => { if (g.dur < Data.ITEMS[g.id].dur) out.push({ g, where: i }); });
    return out;
  }
  function repairCard({ g, where }, idx) {
    const it = Data.ITEMS[g.id], cost = repairCost(g.id);
    const ok = Object.entries(cost).every(([k, n]) => st().stockpile[k] >= n);
    return `<div class="recipe ${ok ? 'ready' : ''}">
      <div class="r-icon">${iconOf(it)}</div>
      <div class="r-body"><div class="r-name">${it.name} <span class="r-owned">${typeof where === 'string' ? 'equipped' : 'in pack'}</span></div>
        <div class="r-effect"><span class="dur big${g.dur / it.dur <= 0.25 ? ' low' : ''}"><i style="width:${Math.round(g.dur / it.dur * 100)}%"></i></span> ${g.dur}/${it.dur} hits left</div>
        <div class="r-cost">${costHtml(cost)}</div></div>
      <button class="craft-btn repair-btn" data-r="${idx}" ${ok ? '' : 'disabled'}>Repair</button></div>`;
  }

  // ---------- layout: stations strip, tabs, tier groups ----------
  let tab = 'weapon';
  const open = {};   // tier groups the player expanded
  const R = () => Data.RECIPES;
  const gearOf = cls => R().filter(r => Data.ITEMS[r.id] && Data.ITEMS[r.id].gear === cls);
  const TABS = [
    { id: 'weapon', art: 'gear:sword:2', icon: '⚔️', label: 'Weapons', sub: 'monsters only · wield one at a time', list: () => gearOf('weapon') },
    { id: 'tool', art: 'gear:pick:2', icon: '🛠️', label: 'Tools', sub: 'obstacles & defenses only', list: () => gearOf('tool') },
    { id: 'armor', art: 'gear:body:2', icon: '🛡️', label: 'Armor', sub: 'wear it in 🧍 Warrior', list: () => gearOf('armor') },
    { id: 'smelt', tile: 'ironbar', icon: '🔥', label: 'Smelt', sub: 'ore → bars · hide → leather', list: () => R().filter(r => r.tier === 'smelt') },
    { id: 'def', art: 'swall', icon: '🏰', label: 'Defenses', sub: 'place them in 🏰 Fortify', list: () => R().filter(r => r.defense) },
    { id: 'other', art: 'gear:amulet:1', icon: '✨', label: 'Other', sub: 'amulets · keys · kit · the Crown · dragon prep', list: () => R().filter(r => ['amulet', 'keys', 'kit', 'crown', 'prep'].includes(r.tier)) },
  ];
  const readyCount = list => list.filter(r => canAfford(r) && !ownedKit(r)).length;

  function stationsStrip() {
    return `<div class="st-strip">${Data.STATION_ORDER.map(id => {
      const S = Data.STATIONS[id], built = !!st().stations[id];
      const state = built ? '✓ built' : stationReady(id) ? 'Build!' : `Lv ${S.lv}`;
      return `<button class="st-chip${built ? ' built' : stationReady(id) ? ' ready' : ''}" data-st="${id}"><span class="sc-icon">${Art.stationArt(id)}</span><span class="sc-name">${S.short || S.name}</span><small>${state}</small></button>`;
    }).join('')}</div>`;
  }
  async function stationInfo(id) {
    const S = Data.STATIONS[id], built = !!st().stations[id];
    const req = [`<span class="cost ${App.level >= S.lv ? '' : 'short'}">⭐ Level ${S.lv}</span>`];
    if (S.needs) req.push(`<span class="cost ${st().enemyWins.dwarf > 0 ? '' : 'short'}">⚒️ Beat the dwarves once</span>`);
    const c = await App.choose({
      title: S.name,
      html: `<div class="st-big">${Art.stationArt(id)}</div><p>${S.desc}</p>${built ? '<p class="reward">✓ Built</p>' : `<div class="r-cost" style="justify-content:center">${req.join('')}${costHtml(S.cost)}</div>`}`,
      buttons: built ? [{ id: 'ok', label: 'Close', cls: 'alt' }] : [{ id: 'build', label: 'Build', disabled: !stationReady(id) }, { id: 'ok', label: 'Close', cls: 'alt' }],
    });
    if (c === 'build') build(id);
  }

  // Gear tabs group by tier; tiers whose station isn't built fold away into one line.
  function tierGroups(list, cls) {
    return [1, 2, 3, 4].map(t => {
      const rs = list.filter(r => Data.ITEMS[r.id].tier === t && !Data.ITEMS[r.id].sea && !Data.ITEMS[r.id].gem).sort((a, b) => (a.lv || 0) - (b.lv || 0));
      if (!rs.length) return '';
      const label = (cls === 'armor' ? Data.ARMOR_LABEL : Data.TIER_LABEL)[t];
      const locked = rs.every(r => !stationOk(r));
      const key = `${cls}:${t}`;
      if (locked && !open[key]) {
        const sid = rs[0].station, S = Data.STATIONS[sid];
        return `<button class="tier-fold" data-fold="${key}">🔒 <b>${label}</b> — needs the <span class="si">${Art.stationArt(sid)}</span> ${S.name} (Lv ${S.lv}) <small>· ${rs.length} recipe${rs.length > 1 ? 's' : ''} ▸</small></button>`;
      }
      return `<div class="tier-h t${t}">${label}${locked ? ` <button class="link fold-link" data-fold="${key}">hide ▴</button>` : ''}</div>${rs.map(card).join('')}`;
    }).join('') + (() => {
      const special = list.filter(r => Data.ITEMS[r.id].sea || Data.ITEMS[r.id].gem);
      return special.length ? `<div class="tier-h">🌊 Sea gear</div>${special.map(card).join('')}` : '';
    })();
  }

  // ---------- the Kitchen: its own place on the map ----------
  let mode = 'workshop';
  const RAW_NAME = k => Data.RESOURCES[k].label;
  function renderKitchen() {
    const meals = R().filter(r => r.tier === 'food' && (!r.secret || Quests.perk(r.secret))).sort((a, b) => a.lv - b.lv);
    const potions = R().filter(r => r.tier === 'potion').sort((a, b) => a.lv - b.lv);
    document.getElementById('craft-list').innerHTML =
      `${Lore.remark('maren')}<p class="tab-sub">Meals and potions go to your bank — pack them at 🏰 Your Camp before a trip. Each one takes a backpack slot.</p>
       <div class="tier-h">🍲 Cook <small>· meals heal far more than raw food</small></div>${meals.map(card).join('')}
       <div class="tier-h">⚗️ Cauldron <small>· potions, drunk from the board tray</small></div>${potions.map(card).join('')}`;
    const root = document.getElementById('craft-list');
    root.querySelectorAll('.recipe.compact').forEach(el => { el.onclick = e => { if (!e.target.closest('button')) el.classList.toggle('open'); }; });
    root.querySelectorAll('.craft-btn').forEach(b => { b.onclick = () => craft(b.dataset.id, 1); });
  }

  function render(opts) {
    if (opts) mode = opts.kitchen ? 'kitchen' : 'workshop';
    document.getElementById('craft-title-text').textContent = mode === 'kitchen' ? 'Kitchen' : 'Workshop';
    document.getElementById('craft-title-art').innerHTML = Art.piece(mode === 'kitchen' ? 'chowder' : 'smithhammer');
    if (mode === 'kitchen') { renderKitchen(); return; }
    const reps = repairList();
    const tabs = [...TABS];
    if (reps.length) tabs.push({ id: 'repair', art: 'smithhammer', icon: '🔧', label: 'Repair', sub: 'mend battered armor for half its materials' });
    if (!tabs.some(t => t.id === tab)) tab = 'weapon';
    const T = tabs.find(t => t.id === tab);
    let body;
    if (tab === 'repair') body = reps.map(repairCard).join('');
    else if (['weapon', 'tool', 'armor'].includes(tab)) body = tierGroups(T.list(), tab);
    else {
      // Recipes you can use now first; the rest fold into one line per station.
      const list = T.list().slice().sort((a, b) => (a.lv || 0) - (b.lv || 0)), now = list.filter(stationOk);
      const later = Data.STATION_ORDER.map(sid => [sid, list.filter(r => !stationOk(r) && r.station === sid)]).filter(([, l]) => l.length);
      body = now.map(card).join('') + later.map(([sid, l]) => {
        const S = Data.STATIONS[sid], key = `${tab}:${sid}`;
        return open[key] ? `<div class="tier-h"><span class="si">${Art.stationArt(sid)}</span> ${S.name} <button class="link fold-link" data-fold="${key}">hide ▴</button></div>${l.map(card).join('')}`
          : `<button class="tier-fold" data-fold="${key}">🔒 Needs the <span class="si">${Art.stationArt(sid)}</span> <b>${S.name}</b> (Lv ${S.lv}) <small>· ${l.length} recipe${l.length > 1 ? 's' : ''} ▸</small></button>`;
      }).join('') || '<p class="hint">Nothing here yet.</p>';
    }
    document.getElementById('craft-list').innerHTML = Lore.remark('bram') + stationsStrip()
      + `<div class="ctabs">${tabs.map(t => { const n = t.id === 'repair' ? reps.length : readyCount(t.list()); return `<button class="ctab${t.id === tab ? ' on' : ''}" data-tab="${t.id}"><span class="ti">${t.tile ? Art.tile(t.tile) : Art.piece(t.art)}</span><span class="tl">${t.label}</span>${n ? `<b>${n}</b>` : ''}</button>`; }).join('')}</div>`
      + `<p class="tab-sub">${T.sub}</p>` + body;
    const root = document.getElementById('craft-list');
    root.querySelectorAll('.ctab').forEach(b => { b.onclick = () => { tab = b.dataset.tab; render(); }; });
    root.querySelectorAll('.st-chip').forEach(b => { b.onclick = () => stationInfo(b.dataset.st); });
    root.querySelectorAll('[data-fold]').forEach(b => { b.onclick = () => { open[b.dataset.fold] = !open[b.dataset.fold]; render(); }; });
    root.querySelectorAll('.recipe.compact').forEach(el => { el.onclick = e => { if (!e.target.closest('button')) el.classList.toggle('open'); }; });
    root.querySelectorAll('.craft-btn:not(.repair-btn):not(.build-btn)').forEach(b => { b.onclick = () => craft(b.dataset.id, +(b.dataset.n || 1)); });
    root.querySelectorAll('.repair-btn').forEach(b => { b.onclick = () => repair(reps[+b.dataset.r]); });
  }

  function repair({ g }) {
    const cost = repairCost(g.id);
    if (!Object.entries(cost).every(([k, n]) => st().stockpile[k] >= n)) return;
    Object.entries(cost).forEach(([k, n]) => { st().stockpile[k] -= n; });
    g.dur = Data.ITEMS[g.id].dur;
    App.save();
    Sound.sfx('clank');
    render();
  }

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  async function craft(id, times = 1) {
    const r = Data.RECIPES.find(x => x.id === id);
    if (forging || !canAfford(r) || ownedKit(r)) return;
    times = r.makes ? Math.max(1, Math.min(times, maxTimes(r))) : 1;
    forging = true;
    const it = info(r);
    const tier = tierOf(r);
    const forge = document.getElementById('forge');
    const stage = forge.querySelector('.forge-stage');
    const anvil = forge.querySelector('.anvil');
    const hammer = forge.querySelector('.hammer');
    const item = forge.querySelector('.forge-item');
    const text = forge.querySelector('.forge-text');
    item.innerHTML = r.makes ? Art.tile(tileFor(Object.keys(r.makes)[0])) : iconOf(it);
    item.className = 'forge-item';
    text.textContent = '';
    text.className = 'forge-text';
    stage.querySelectorAll('.spark').forEach(e => e.remove());
    forge.querySelectorAll('.fly-chip').forEach(e => e.remove());
    forge.classList.remove('hidden', 'done');
    // The Kitchen bakes and brews; the Workshop hammers.
    const mode = r.tier === 'food' ? 'cook' : r.tier === 'potion' ? 'brew' : '';
    forge.classList.toggle('hot', tier >= 2 && !mode);
    forge.classList.toggle('cook', mode === 'cook');
    forge.classList.toggle('brew', mode === 'brew');
    const pot = forge.querySelector(mode === 'brew' ? '.cauldron' : '.oven');
    if (!mode) anvil.innerHTML = Art.stationArt(tier >= 4 ? 'staranvil' : tier >= 3 ? 'dforge' : 'forge');
    const cardEl = document.querySelector(`.recipe[data-id="${id}"]`);
    void forge.offsetWidth;
    forge.classList.add('show');
    Sound.sfx('whoosh');

    // 1) Materials fly onto the anvil (from the stockpile bar, or from the recipe card).
    const target = (mode ? pot : anvil).getBoundingClientRect();
    const tx = target.left + target.width / 2, ty = target.top + (mode === 'cook' ? target.height * 0.62 : mode === 'brew' ? target.height * 0.3 : target.height * 0.36);
    const chips = [];
    let i = 0;
    for (const [k, n0] of Object.entries(r.cost)) {
      const n = n0 * times;
      st().stockpile[k] -= n;
      const src = document.querySelector(`.res[data-res="${k}"]`) || cardEl;
      const from = src ? src.getBoundingClientRect() : { left: tx, top: ty + 200 };
      for (let j = 0; j < Math.min(n, 6); j++, i++) {
        const c = document.createElement('div');
        c.className = `fly-chip gem art g-${tileFor(k)}`;
        c.innerHTML = Art.tile(tileFor(k));
        c.style.left = (from.left + 8) + 'px';
        c.style.top = (from.top + 10) + 'px';
        forge.appendChild(c);
        chips.push(c);
        const dx = tx - from.left - 8 + (Math.random() * 40 - 20), dy = ty - from.top - 10 + (Math.random() * 8 - 4);
        setTimeout(() => { c.style.transform = `translate(${dx}px, ${dy}px) scale(1.3)`; Sound.sfx('tick'); }, 60 * i);
      }
    }
    if (r.shards) st().shards -= r.shards;
    Object.entries(r.items || {}).forEach(([k, n]) => {
      if (Data.ITEMS[k].gear) for (let x = 0; x < n; x++) { const idx = st().gear.findIndex(g => g.id === k); if (idx >= 0) st().gear.splice(idx, 1); }
      else st().inventory[k] -= n;
    });
    App.save();
    await sleep(60 * i + 450);

    // 2) Into the oven / the cauldron: it puffs and bubbles a few times.
    if (mode) {
      for (let s = 0; s < 3; s++) {
        pot.classList.remove('puff'); void pot.getBoundingClientRect(); pot.classList.add('puff');
        Sound.sfx(mode === 'cook' ? 'whoosh' : 'reveal');
        steam(stage, pot, mode);
        chips.forEach(c => { c.style.opacity = String(Math.max(0, 0.7 - s * 0.3)); });
        await sleep(420);
      }
    }
    // 2) Hammer strikes — more for better metal.
    const strikes = mode ? 0 : 2 + tier;
    for (let s = 0; s < strikes; s++) {
      hammer.classList.remove('strike'); void hammer.offsetWidth; hammer.classList.add('strike');
      await sleep(210);
      Sound.sfx('clank');
      anvil.classList.remove('jolt'); void anvil.offsetWidth; anvil.classList.add('jolt');
      sparks(stage, anvil, 8 + tier * 5);
      chips.forEach(c => { c.style.opacity = String(Math.max(0, 0.7 - s * 0.3)); });
      await sleep(240);
    }
    chips.forEach(c => c.remove());

    // 3) The result appears.
    let label;
    if (r.makes) { Object.entries(r.makes).forEach(([k, n]) => { st().stockpile[k] += n * times; App.bountyEvent(`smelt:${k}`, n * times); }); label = `+${Object.entries(r.makes).map(([k, n]) => `${n * times} ${Data.RESOURCES[k].label}`).join(', ')}!`; }
    else if (it.gear) { App.addGear(id); label = `${it.name} forged!`; }
    else { st().inventory[id] = (st().inventory[id] || 0) + (r.tier === 'food' && Town.has('bakery') ? 2 : 1); label = `${it.name} ${r.tier === 'potion' ? 'brewed' : r.tier === 'food' ? 'cooked' : isKit(r) ? 'made' : 'crafted'}!`; }
    // First weapon / tool? Wield it straight away.
    if (it.gear) {
      const slot = Data.slotOf(id);
      const cur = st().equip[slot];
      if (!cur || (slot !== 'amulet' && Data.ITEMS[cur.id].tier < it.tier)) App.equip(slot, st().gear.length - 1);
    }
    Story.flag('crafted');
    if (r.tier === 'food') Story.flag('cooked');
    Quests.event('make', id);
    App.save();
    forge.classList.add('done');
    item.classList.add('pop');
    const newLv = App.addXP(tier >= 2 ? Data.XP.craft2 : Data.XP.craft);
    text.textContent = label + (newLv ? ` ⭐ Level ${newLv}!` : '');
    text.classList.add('show');
    Sound.sfx('crafted');
    await sleep(1300);
    forge.classList.remove('show');
    await sleep(250);
    forge.classList.add('hidden');
    forging = false;
    render();
    const fresh = document.querySelector(`.recipe[data-id="${id}"]`);
    if (fresh) fresh.classList.add('flash');
  }

  // ---------- crafting stations ----------
  const stationReady = id => {
    const S = Data.STATIONS[id];
    return App.level >= S.lv && (!S.needs || st().enemyWins.dwarf > 0) && Object.entries(S.cost).every(([k, n]) => st().stockpile[k] >= n);
  };
  function build(id) {
    if (!stationReady(id) || st().stations[id]) return;
    Object.entries(Data.STATIONS[id].cost).forEach(([k, n]) => { st().stockpile[k] -= n; });
    st().stations[id] = true;
    App.save();
    Sound.sfx('crafted');
    const S = Data.STATIONS[id];
    App.choose({ title: `${S.name} built!`, html: `<div class="st-big">${Art.stationArt(id)}</div><p>${id === 'dforge' ? 'Thrain Ironbeard shows you how the dwarves fold iron and charcoal into steel. "Don\'t waste it, surface-dweller."' : S.desc}</p>`, buttons: [{ id: 'ok', label: 'To work' }] })
      .then(() => render());
  }

  // Puffs of steam from the oven, or bubbles popping off the cauldron.
  function steam(stage, pot, mode) {
    const a = pot.getBoundingClientRect(), s = stage.getBoundingClientRect();
    for (let n = 0; n < 6; n++) {
      const sp = document.createElement('div');
      sp.className = mode === 'brew' ? 'bubble' : 'steam';
      sp.style.left = (a.left - s.left + a.width * (mode === 'brew' ? 0.3 + Math.random() * 0.4 : 0.7 + Math.random() * 0.12)) + 'px';
      sp.style.top = (a.top - s.top + (mode === 'brew' ? a.height * 0.3 : a.height * 0.08)) + 'px';
      sp.style.setProperty('--dx', (Math.random() * 30 - 15) + 'px');
      sp.style.animationDelay = (n * 0.06) + 's';
      stage.appendChild(sp);
      setTimeout(() => sp.remove(), 1200);
    }
  }

  function sparks(stage, anvil, count) {
    const a = anvil.getBoundingClientRect(), s = stage.getBoundingClientRect();
    const x = a.left - s.left + a.width / 2, y = a.top - s.top;
    for (let n = 0; n < count; n++) {
      const sp = document.createElement('div');
      sp.className = 'spark';
      sp.style.left = x + 'px';
      sp.style.top = y + 'px';
      const ang = -Math.PI * (0.1 + Math.random() * 0.8);
      const dist = 40 + Math.random() * 70;
      sp.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      sp.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
      stage.appendChild(sp);
      setTimeout(() => sp.remove(), 600);
    }
  }

  return { render };
})();
