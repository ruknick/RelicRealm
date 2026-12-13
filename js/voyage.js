// Wren's ship: built in parts at the old boatyard on the Sunlit Coast, then sailed to Cyclops Isle,
// and (with deep-water sails and the Cyclops's sea chart) out to the Deep, where the Siren Queen waits.
window.Voyage = (() => {
  const st = () => App.state;
  const V = () => (st().voyage ||= { parts: [], deepsail: false, chart: false, met: false });
  const PARTS = [
    { id: 'keel', name: 'Keel', icon: '🪵', cost: { oak: 6, ironwood: 2 }, line: 'An oak keel, with ironwood where the waves hit hardest. "Grandad always said a boat is only as good as its spine."' },
    { id: 'hull', name: 'Hull', icon: '🛶', cost: { wood: 30, ironbar: 6 }, line: 'Plank by plank, iron nail by iron nail. By evening she looks like a boat, if you squint.' },
    { id: 'rigging', name: 'Rigging', icon: '🪢', cost: { leather: 6, hide: 6 }, line: 'Wren splices rope faster than you can watch. "Don\'t tell anyone I\'m enjoying this."' },
    { id: 'sail', name: 'Sail', icon: '⛵', cost: { hide: 12, leather: 3 }, line: 'The sail goes up, patched and brown and beautiful. She catches the wind and pulls at her rope like a dog that wants a walk.' },
  ];
  const DEEP_SAIL = { cost: { wool: 10, leather: 4 }, line: 'Giant\'s wool, woven tight: a sail that holds in the deep-water gales.' };
  const state = () => {
    const v = V(), s = st();
    return { ...v, parts: v.parts.length, built: v.parts.length >= PARTS.length,
      yardOpen: Data.landLevel(s.lands.ocean.runs) >= 10 && ((s.bossWins || {}).kingcrab || 0) > 0 };
  };
  const name = k => Data.RESOURCES[k].label;
  const costHtml = c => Object.entries(c).map(([k, n]) => `<span class="cost ${st().stockpile[k] >= n ? '' : 'short'}">${n} ${name(k)}<small>/${st().stockpile[k]}</small></span>`).join('');
  const canPay = c => Object.entries(c).every(([k, n]) => st().stockpile[k] >= n);
  const pay = c => Object.entries(c).forEach(([k, n]) => { st().stockpile[k] -= n; });

  // A little ship that fills in as you build it: keel, hull, mast & rigging, sail.
  function shipArt(n = state().parts) {
    return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M4 50q28 8 56 0" stroke="#2f7fa3" stroke-width="3" fill="none" opacity=".7"/>
      ${n >= 1 ? '<path d="M14 46h36" stroke="#5a3a1e" stroke-width="4" stroke-linecap="round"/>' : '<path d="M14 46h36" stroke="#5a3a1e" stroke-width="2" stroke-dasharray="3 3"/>'}
      ${n >= 2 ? '<path d="M8 36h48l-8 12H16z" fill="#8a5a2a" stroke="#2b1b0d" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 41h40" stroke="#5a3a1e" stroke-width="1.2"/>' : ''}
      ${n >= 3 ? '<path d="M32 36V8M32 10L50 34M32 10L16 34" stroke="#3a2614" stroke-width="2" fill="none"/>' : ''}
      ${n >= 4 ? '<path d="M33 10q16 10 14 24H33z" fill="#e8dcc0" stroke="#2b1b0d" stroke-width="1.6"/><path d="M32 6l6 2-6 2z" fill="#c0392b"/>' : ''}</svg>`;
  }

  async function yard() {
    const v = V(), s = state();
    if (!s.yardOpen) { App.choose({ title: '⛵ The old boatyard', html: '<p>The old boatyard is buried in sand and gulls. Beat the King Crab and reach Sunlit Coast Lv 10 to clear it out.</p>', buttons: [{ id: 'ok', label: 'OK' }] }); return; }
    if (!v.met) {
      v.met = true; App.save();
      await Lore.say({ who: 'wren', title: '⛵ The old boatyard', lines: ['Wren drags a tarpaulin off a skeleton of ribs and rotten planks. "Grandad\'s boatyard. He built half the fishing fleet, once."',
        '"I\'ve always wanted to see what\'s past the reef. And the silver ship that emptied Ashford sailed <i>somewhere</i>." She grins. "Help me build her?"'] });
    }
    for (;;) {
      const now = state(), next = PARTS[now.parts];
      const rows = PARTS.map((p, i) => `<div class="town-b${i < now.parts ? ' built' : ''}"><span class="tb-icon">${p.icon}</span><div class="tb-body"><b>${p.name}</b>${i < now.parts ? '<small class="tb-done">✓ built</small>' : `<div class="r-cost">${costHtml(p.cost)}</div>`}</div></div>`).join('')
        + (now.built ? `<div class="town-b${v.deepsail ? ' built' : ''}"><span class="tb-icon">🧶</span><div class="tb-body"><b>Deep-water sails</b><small>Woven from giant's wool from Cyclops Isle. Needed to sail out to the Deep.</small>${v.deepsail ? '<small class="tb-done">✓ rigged</small>' : `<div class="r-cost">${costHtml(DEEP_SAIL.cost)}</div>`}</div></div>` : '');
      const btns = [];
      if (next) btns.push({ id: 'build', label: `🔨 Build the ${next.name.toLowerCase()}`, disabled: !canPay(next.cost) });
      else if (!v.deepsail) btns.push({ id: 'deep', label: '🧶 Rig deep-water sails', disabled: !canPay(DEEP_SAIL.cost) });
      if (now.built) btns.push({ id: 'sail', label: '⛵ Set sail' });
      btns.push({ id: 'close', label: 'Close', cls: 'alt' });
      const c = await App.choose({ title: `⛵ Wren's ship ${now.built ? '' : `· ${now.parts}/${PARTS.length}`}`, html: `<div class="ship-big">${shipArt(now.parts)}</div>${rows}`, buttons: btns });
      if (c === 'build' && next && canPay(next.cost)) {
        pay(next.cost); v.parts.push(next.id); App.save(); Sound.sfx('crafted');
        await Lore.say({ who: 'wren', title: `⛵ ${next.name} done!`, lines: [next.line, ...(state().built ? ['<b>She floats!</b> Wren names her the <i>Second Chance</i>. "Where first, captain? Grandad says there\'s an island out past the reef where something big keeps sheep."'] : [])] });
        continue;
      }
      if (c === 'deep' && canPay(DEEP_SAIL.cost)) {
        pay(DEEP_SAIL.cost); v.deepsail = true; App.save(); Sound.sfx('crafted');
        await Lore.say({ who: 'wren', title: '🧶 Deep-water sails', lines: [DEEP_SAIL.line, v.chart ? '"With the Cyclops\'s chart, we can find the Siren\'s grotto. If you\'re mad enough."' : '"Now all we need is someone who knows the way out there."'] });
        continue;
      }
      if (c === 'sail') { sail(); return; }
      return;
    }
  }

  // Where the Second Chance can go.
  async function sail() {
    const v = V(), deepOk = v.deepsail && v.chart;
    const c = await App.choose({
      title: '⛵ Set sail',
      html: `<div class="ship-big">${shipArt(4)}</div>
        <div class="town-b"><span class="tb-icon">🏝️</span><div class="tb-body"><b>Cyclops Isle</b><small>A volcanic island. Giant sheep, and a giant who keeps them.</small></div></div>
        <div class="town-b${deepOk ? '' : ' locked'}"><span class="tb-icon">🐚</span><div class="tb-body"><b>The Deep</b><small>${deepOk ? 'Out past the edge of the reef, where the Siren Queen sings.' : `Needs ${v.chart ? '' : 'the Cyclops\'s sea chart'}${!v.chart && !v.deepsail ? ' and ' : ''}${v.deepsail ? '' : 'deep-water sails (giant\'s wool)'}.`}</small></div></div>`,
      buttons: [{ id: 'isle', label: '🏝️ Cyclops Isle' }, { id: 'deep', label: '🐚 The Deep', disabled: !deepOk }, { id: 'stay', label: 'Stay ashore', cls: 'alt' }],
    });
    if (c === 'isle' || c === 'deep') {
      st().heroAt = 'ocean'; App.save();
      Sound.sfx('whoosh');
      if (c === 'isle' && !v.landedIsle) { v.landedIsle = true; App.save(); await Lore.say({ who: 'wren', title: '🏝️ Cyclops Isle', lines: ['The <i>Second Chance</i> noses onto black sand under a smoking volcano. Sheep the size of carts watch you from the jungle.', 'Somewhere up the slope, something big is singing to them. Badly.'] }); }
      if (c === 'deep' && !v.landedDeep) { v.landedDeep = true; App.save(); await Lore.say({ who: 'wren', title: '🐚 The Deep', lines: ['Past the reef the water turns black. Wren drops anchor over the drowned city the Cyclops marked on his chart.', '"Grandad\'s diving helmet," she says, handing it over. "It leaks a bit. Don\'t breathe in."'] }); }
      App.go('landmap', { land: c });
    }
  }

  // After the Cyclops and the Siren fall.
  async function afterBoss(kind, first) {
    const v = V();
    if (kind === 'cyclops' && first) {
      v.chart = true; App.save();
      await Lore.say({ who: 'cyclops', title: '🏝️ The Cyclops', lines: ['The giant sits down so hard the island shakes. "Not here to steal sheep?" He squints his one eye at you. "Everyone steal sheep."',
        '"Man with silver ship stole sheep. Long time ago. Paid with shiny coins that turned to lead." He spits.', '"You beat Bor fair. Bor give you sea chart. Shows way to deep water, where sea-witch sings. And this — Bor\'s eye-stone. Sees what\'s buried."'] });
    }
    if (kind === 'siren' && first) {
      v.siren = true; App.save();
      await Lore.say({ who: 'siren', title: '🐚 Nerissa, the Siren Queen', lines: ['The Siren lowers her trident. "Enough. You fight like the old king did."',
        '"The steward with the silver sail came here. He paid me in Ashford gold to sink any ship that followed him." She smiles thinly. "I sank a great many."',
        '"He sailed west, past the edge of every map, to the drowned swamps where the giants wade. Take this piece of his chart. Make him pay for my reef."'] });
    }
  }

  return { PARTS, state, shipArt, yard, sail, afterBoss };
})();
