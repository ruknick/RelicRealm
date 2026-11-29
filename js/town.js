// Rebuilding Ashford: gold finally has a job. Each building costs gold (and a few materials), brings a
// villager home, and leaves a lasting perk. The Market stall sells the rare materials you're short of.
window.Town = (() => {
  const st = () => App.state;
  const T = () => (st().town ||= { built: {}, market: { day: '', bought: {} } });
  const has = id => !!(st() && st().town && st().town.built && st().town.built[id]);

  const BUILDINGS = [
    { id: 'inn', icon: '🍺', name: 'The Wayfarer Inn', lv: 3, cost: { gold: 60, wood: 20 }, perk: '+3 max health — a proper bed between trips',
      back: 'Maren moves her kitchen into the inn\'s hearth. "Finally, a chair with a back."' },
    { id: 'bakery', icon: '🍞', name: 'The Bakery', lv: 6, cost: { gold: 90, stone: 15, wheat: 10 }, perk: 'Every meal you cook makes one extra',
      back: 'Old Hob the baker comes back from his sister\'s in the hills. By dawn the whole village smells of bread.' },
    { id: 'market', icon: '🏪', name: 'The Market', lv: 8, cost: { gold: 120, wood: 20 }, perk: 'A trader\'s stall: buy rare materials with gold',
      back: 'A trader called Sela sets up under a striped awning. "Oak, pearls, ironwood — if it\'s rare, I can get it. For a price."' },
    { id: 'smithy', icon: '⚒️', name: 'The Smithy Roof', lv: 12, cost: { gold: 160, ironbar: 8 }, perk: 'Armor wears out a quarter slower',
      back: 'With a roof over the forge, Bram can temper properly. "Rain on hot iron," he says darkly. "Never again."' },
    { id: 'chapel', icon: '🕯️', name: 'The Chapel', lv: 16, cost: { gold: 220, stone: 30 }, perk: 'If you collapse on a trip, you keep everything you carried',
      back: 'Sister Anwen rings the chapel\'s little bell. Villagers leave candles for the ones they lost.' },
    { id: 'walls', icon: '🧱', name: 'The Town Walls', lv: 22, cost: { gold: 320, stone: 40, steel: 6 }, perk: '+4 defense points at Your Camp',
      back: 'Thrain sends six dwarves to help with the stonework. They complain about everything and build beautifully.' },
  ];
  const MARKET = [
    ['oak', 8, 1], ['leather', 8, 1], ['egg', 4, 1], ['mushroom', 6, 1], ['honey', 10, 6], ['finefish', 8, 6],
    ['silver', 18, 8], ['pearl', 25, 8], ['ironwood', 30, 12], ['starsilver', 80, 25],
  ];   // [material, gold each, from level]
  const PER_DAY = 5;
  const today = () => new Date().toISOString().slice(0, 10);
  const label = k => (k === 'gold' ? 'gold' : Data.RESOURCES[k].label);
  const costHtml = c => Object.entries(c).map(([k, n]) => `<span class="cost ${st().stockpile[k] >= n ? '' : 'short'}">${k === 'gold' ? '🪙' : ''}${n} ${label(k)}<small>/${st().stockpile[k]}</small></span>`).join('');
  const canAfford = c => Object.entries(c).every(([k, n]) => st().stockpile[k] >= n);

  async function build(id) {
    const b = BUILDINGS.find(x => x.id === id);
    if (has(id) || App.level < b.lv || !canAfford(b.cost)) return;
    Object.entries(b.cost).forEach(([k, n]) => { st().stockpile[k] -= n; });
    T().built[id] = true;
    App.save();
    Sound.sfx('crafted');
    await App.choose({ title: `${b.icon} ${b.name} rebuilt!`, html: `<p class="story-text">${b.back}</p><p class="reward">${b.perk}</p>`, buttons: [{ id: 'ok', label: 'Wonderful' }] });
    render();
  }
  function buy(k) {
    const m = T().market;
    if (m.day !== today()) { m.day = today(); m.bought = {}; }
    const row = MARKET.find(x => x[0] === k);
    if (!row || (m.bought[k] || 0) >= PER_DAY || st().stockpile.gold < row[1]) return;
    st().stockpile.gold -= row[1];
    st().stockpile[k] += 1;
    m.bought[k] = (m.bought[k] || 0) + 1;
    App.save();
    Sound.sfx('coin');
    render();
  }

  function render() {
    const el = document.getElementById('fort-town');
    if (!el || !st()) return;
    const L = App.level, built = BUILDINGS.filter(b => has(b.id)).length;
    const m = T().market;
    if (m.day !== today()) { m.day = today(); m.bought = {}; }
    const rows = BUILDINGS.map(b => {
      const done = has(b.id), lock = L < b.lv, ok = !done && !lock && canAfford(b.cost);
      return `<div class="town-b${done ? ' built' : ''}${lock ? ' locked' : ''}">
        <span class="tb-icon">${b.icon}</span>
        <div class="tb-body"><b>${b.name}</b><small>${b.perk}</small>${done ? '<small class="tb-done">✓ rebuilt</small>' : lock ? `<small>🔒 Level ${b.lv}</small>` : `<div class="r-cost">${costHtml(b.cost)}</div>`}</div>
        ${done || lock ? '' : `<button class="small" data-build="${b.id}" ${ok ? '' : 'disabled'}>Rebuild</button>`}</div>`;
    }).join('');
    const stall = has('market') ? `<div class="pack-h"><b>🏪 Sela's stall</b><small>${PER_DAY} of each per day · 🪙 ${st().stockpile.gold}</small></div>
      <div class="market">${MARKET.filter(r => L >= r[2]).map(([k, price]) => { const left = PER_DAY - (m.bought[k] || 0); return `<button class="mkt" data-buy="${k}" ${left > 0 && st().stockpile.gold >= price ? '' : 'disabled'}>
        <span class="gem art g-${k}">${Art.tile(k)}</span><b>${Data.RESOURCES[k].label}</b><small>🪙 ${price} · ${left} left</small></button>`; }).join('')}</div>` : '';
    el.innerHTML = `<h3 class="store-h">🏘️ Rebuild Ashford <small>${built}/${BUILDINGS.length} rebuilt · spend your gold here</small></h3>${rows}${stall}`;
    el.querySelectorAll('[data-build]').forEach(b => { b.onclick = () => build(b.dataset.build); });
    el.querySelectorAll('[data-buy]').forEach(b => { b.onclick = () => buy(b.dataset.buy); });
  }
  const summary = () => `${BUILDINGS.filter(b => has(b.id)).length}/${BUILDINGS.length}`;

  return { BUILDINGS, has, render, summary };
})();
