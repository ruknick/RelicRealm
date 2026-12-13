// Story: title screen, character creation, the opening tale, chapter quests (Journal) and place introductions.
window.Story = (() => {
  const GAME = { title: 'Tile Realm', sub: 'The Shattered Crown', realm: 'Valdmoor' };

  // ---------- characters ----------
  const ORIGINS = {
    woodcutter: { icon: '🪓', name: 'Woodcutter', line: 'Raised among the pines. Your hatchet never leaves your belt.',
      gift: 'Hatchet: +1 pine on every wood match', give: st => { st.inventory.hatchet = 1; } },
    hunter:     { icon: '🏹', name: 'Hunter', line: 'You tracked deer through the forest long before you tracked goblins.',
      gift: 'Pine short bow + Skinning knife: +1 hide on every hide match', give: st => { st.inventory.knife = 1; App.addGear('bow1'); } },
    miner:      { icon: '⛏️', name: 'Miner', line: 'Your family worked the old shafts. You can smell ore in the dark.',
      gift: 'Miner\'s lamp: buried finds glimmer', give: st => { st.inventory.lamp = 1; } },
    fisher:     { icon: '🎣', name: 'Fisher', line: 'You grew up on the Sunlit Coast, mending nets and reading the tides.',
      gift: '2 Bottled chowder + 6 water', give: st => { st.inventory.chowder += 2; st.stockpile.water += 6; } },
  };
  const SKIN = ['#f3cfb0', '#e0b089', '#c68b5e', '#8d5a3b', '#5e3a24'];
  const HAIR = ['#2a1a10', '#5a3a1e', '#a0642c', '#d8b25a', '#b03a1e', '#d9d9d9'];
  const STYLES = { short: 'Short', long: 'Long', tied: 'Tied up', bald: 'Bald' };
  const BEARDS = { none: 'None', short: 'Stubble', full: 'Full beard' };
  const BODIES = { hero: 'Hero', heroine: 'Heroine' };
  const defaultLook = () => ({ body: 'hero', skin: SKIN[1], hair: HAIR[1], style: 'short', beard: 'none' });

  // ---------- the opening tale ----------
  const INTRO = [
    { art: () => Lore.ART.crown(), title: 'The Old King\'s Crown', text: `Long ago, the realm of ${GAME.realm} was held together by the Old King's Crown: five relics of power set in gold. Forests grew tall, dwarf hammers rang in the hills, and pearls glittered along the coast.` },
    { art: () => Lore.ART.dragon(), title: 'Emberwyrm', text: 'Then the dragon came. Emberwyrm burned the king\'s hall to ash and shattered the Crown. Its five relic shards scattered across the land, and the dragon carried the king\'s gold back to its fire mountain.' },
    { art: () => Lore.ART.village(), title: 'The realm falls apart', text: 'Without the Crown, everything fell apart. Goblins crept out of the forest to raid and steal. The dwarves sealed their halls and trusted no one. In the chaos, your village of Ashford burned.' },
    { art: () => Lore.ART.hero(), title: '{name} of Ashford', text: 'Only you are left. You have a stone axe, a little courage, and the ashes of home. Build a camp. Gather. Forge. Find the five relic shards. When the Crown is whole again, climb the fire mountain and face Emberwyrm.' },
  ];

  // ---------- chapters ----------
  // Each chapter: who tells it, a few opening lines, goals checked against your save, a reward,
  // and a short ending that leaves a question open. Some end on a full-screen story panel.
  const st = () => App.state;
  const ownsTier = t => [...st().gear, ...Object.values(st().equip).filter(Boolean)].some(g => Data.ITEMS[g.id].tier >= t && !Data.ITEMS[g.id].spoil && Data.ITEMS[g.id].gear !== 'trinket');
  const landLv = k => Data.landLevel(st().lands[k].runs);
  const beat = k => ((st().bossWins || {})[k] || 0) > 0;
  const fl = k => !!(st().story && st().story.flags[k]);
  const count = k => (st().story && st().story.counts && st().story.counts[k]) || 0;
  const hasAmulet = () => [...st().gear, st().equip.amulet].filter(Boolean).some(g => Data.ITEMS[g.id].gear === 'trinket');
  const CHAPTERS = [
    { id: 'prologue', title: 'Prologue · From the Ashes', teller: 'maren',
      intro: ["The smoke has finally cleared over Ashford. Of a village of two hundred, a few dozen of you are left, sleeping under carts and in the old mill-shed.", "Old Maren, who ran the inn and has fed half the village since she was a girl, finds you at dawn. \"You're alive, {name}. Good. Then you can work.\"", "\"Wood first, for shelter. Walls second, because whoever did this may come back. Grief can wait until we have a roof.\""],
      goals: [
        { text: 'Gather in the 🌲 Whispering Wood', spot: 'forest', done: () => st().lands.forest.runs >= 1 },
        { text: 'Craft anything at the ⚒ Workshop', spot: 'craft', done: () => fl('crafted') },
        { text: 'Fortify 🏰 Your Camp', spot: 'camp', done: () => fl('fortify') },
      ],
      reward: { label: 'Leather cap + 20 XP', give: () => { App.addGear('helmet1'); App.addXP(20); } },
      outro: ["By nightfall there's a camp where there was only ash: a ring of stakes, a cookfire, a Workshop with a borrowed anvil.", "Maren hands you a bowl of thin soup. \"It's a start. Tomorrow we need real food. And then we need to ask who did this, and why.\""] },
    { id: 'bread', title: 'Chapter 1 · Bread and Water', teller: 'maren',
      intro: ["\"We're starving, child.\" The village stores burned with everything else.", "\"The old farms out in the Golden Fields still stand. The fire never reached them. Wheat, orchards, chickens gone wild.\"", "\"Bring me grain and water and I'll show you trail bread. Then pack some before you go out again. You can't fight on an empty stomach.\""],
      goals: [
        { text: 'Gather in the 🌾 Golden Fields', spot: 'farm', done: () => st().lands.farm.runs >= 1 },
        { text: 'Bake Trail bread in the 🍲 Kitchen', spot: 'kitchen', done: () => fl('cooked') },
        { text: 'Eat packed food on a trip (pack it at 🏰 Your Camp)', spot: 'camp', done: () => fl('ateTrip') },
      ],
      reward: { label: 'Leather gloves + 25 XP', give: () => { App.addGear('gloves1'); App.addXP(25); } },
      outro: ["The first loaves come out black on the bottom and perfect everywhere else.", "While you eat, Maren turns over a coin she took off a dead goblin: an Ashford penny, fresh from the royal mint.", "\"Goblins don't use money,\" she says slowly. \"They steal food and shiny things. So why was this one carrying a purse? <b>Somebody paid them.</b>\""] },
    { id: 'tracks', title: 'Chapter 2 · Tracks in the Mud', teller: 'maren',
      intro: ["Goblins creep round the camp every night now, testing the stakes.", "Maren wants to know where they come from. \"Drive them off. Open whatever they've hidden. And follow them. I want to know where they sleep.\""],
      goals: [
        { text: 'Defeat 3 goblin raiders in the Forest', spot: 'forest', done: () => count('goblins') >= 3 },
        { text: 'Open a locked chest (find its key on the board)', spot: 'forest', done: () => fl('chest') },
        { text: 'Reach Whispering Wood Lv 5', spot: 'forest', done: () => landLv('forest') >= 5 },
      ],
      reward: { label: '2 Old keys + 30 XP', give: () => { st().inventory.key += 2; App.addXP(30); } },
      outro: ["Deep in the Whispering Wood you find fresh tracks, and between them the grooves of something heavy being dragged.", "They lead to a goblin keep built from Ashford's own timber. You can still read the inn's painted sign on one of the planks."] },
    { id: 'bell', title: 'Chapter 3 · The Stolen Bell', teller: 'maren',
      intro: ["The keep squats in a clearing, walled with planks torn from Ashford's houses.", "\"Take it back,\" says Maren. \"And build us a proper stone wall at home. When goblins lose a keep, they come looking for revenge.\""],
      goals: [
        { text: 'Take the first goblin keep', spot: 'forest', done: () => st().enemyWins.goblin >= 1 },
        { text: 'Build a stone wall at the ⚒ Workshop', spot: 'craft', done: () => (st().inventory.wall || 0) > 0 || Object.values((st().camp || {}).cells || {}).includes('wall') },
      ],
      reward: { label: 'Wooden buckler + 40 XP', give: () => { App.addGear('shield1'); App.addXP(40); } },
      panel: 'bell',
      outro: ["Inside the keep, under a heap of stolen pots, lies Ashford's church bell.", "Maren runs her fingers round the rim. Scratched into the bronze, in a neat, careful hand: \"For services rendered. — M.\"", "\"That bell rang over my wedding,\" she says. \"And goblins can't write. <b>Someone hired them to burn us, {name}. Someone who signs his name M.</b>\""] },
    { id: 'grak', title: 'Chapter 4 · Grak\'s Drums', teller: 'bram',
      intro: ["Bram the smith hasn't said much since the fire. Today he finds you at the Workshop.", "\"Hear the drums in the wood every night? That's Grak, their warchief. He led them into Ashford.\"", "\"He's big, he's loud, and he swings an axe better than any goblin could make. Take him down and the raids will slow.\""],
      goals: [{ text: 'Defeat Grak in the Warchief\'s Clearing (Forest Lv 6)', spot: 'forest', done: () => beat('warchief') }],
      reward: { label: '6 Oak + 50 XP', give: () => { st().stockpile.oak += 6; App.addXP(50); } },
      siege: { enemy: 'goblin', size: 6, name: 'Grak\'s warband', story: 'Grak\'s warband wants revenge for their warchief. They\'ve painted their faces with ash from Ashford.' },
      outro: ["Grak falls. His axe is beautiful work, far too good for a goblin, with dwarf runes down the blade.", "Bram turns it in the firelight. \"Made in the Iron Hills. The dwarves don't trade with goblins. Never have.\"", "\"So somebody bought it from the dwarves and handed it to Grak. <b>Same somebody as the coin, I'd wager. Same M.</b>\""] },
    { id: 'ore', title: 'Chapter 5 · Fire and Ore', teller: 'bram',
      intro: ["\"If we're going up against whoever this is, wood won't do,\" says Bram. \"I need iron.\"", "\"The Iron Hills are full of ore, and full of dwarves who don't like visitors. Bring me ore and coal, and build a smelter so we can make bars.\""],
      goals: [
        { text: 'Gather in the ⛏️ Iron Hills', spot: 'mine', done: () => st().lands.mine.runs >= 1 },
        { text: 'Build the Smelter (Lv 8)', spot: 'craft', done: () => !!st().stations.smelter },
        { text: 'Have 5 iron bars', spot: 'craft', done: () => st().stockpile.ironbar >= 5 || !!st().stations.forge },
      ],
      reward: { label: '8 Coal + 50 XP', give: () => { st().stockpile.coal += 8; App.addXP(50); } },
      outro: ["In the hills, a dwarf captain called Thrain Ironbeard runs you off at axe-point. \"Thief!\" he shouts after you. \"Another surface thief!\"", "You've stolen nothing. But <b>somebody from the surface stole something from the dwarves</b>, and they haven't forgotten."] },
    { id: 'forge', title: 'Chapter 6 · The Forge', teller: 'bram',
      intro: ["\"Now a proper forge,\" says Bram, very nearly smiling. \"Iron. Not wood. Iron!\"", "\"Build it, then make something with it. I want to see your hands at work.\""],
      goals: [
        { text: 'Build the Forge (Lv 10)', spot: 'craft', done: () => !!st().stations.forge },
        { text: 'Forge any iron gear', spot: 'craft', done: () => ownsTier(2) },
      ],
      reward: { label: 'Iron gauntlets + 60 XP', give: () => { App.addGear('gloves2'); App.addXP(60); } },
      outro: ["The forge roars for the first time since the fire.", "Bram sorts a bag of coins from the goblin keep. On the back of every one, freshly stamped: a tiny silver seal, a ship with a sail.", "\"That's not the King's mark,\" he says. \"That's a private seal. <b>M. had his own coins struck to pay them.</b>\""] },
    { id: 'salt', title: 'Chapter 7 · Salt and Pearls', teller: 'wren',
      intro: ["A girl with red hair is mending nets on the Sunlit Coast. \"I'm Wren. You're the one rebuilding Ashford?\"", "\"The crabs have gone mad since the fire. They come up the beach in hundreds. Help me with them and I'll show you where the pearls hide.\"", "\"And my grandad wants to meet you. He was on the shore the night Ashford burned.\""],
      goals: [
        { text: 'Gather on the 🌊 Sunlit Coast', spot: 'ocean', done: () => st().lands.ocean.runs >= 1 },
        { text: 'Find a pearl', spot: 'ocean', done: () => !!st().seen.pearl || st().stockpile.pearl > 0 },
        { text: 'Craft 2 💧 Water flasks', spot: 'craft', done: () => st().inventory.flask >= 2 },
      ],
      reward: { label: '2 Sapphires + 60 XP', give: () => { st().stockpile.sapphire += 2; App.addXP(60); } },
      outro: ["Wren's grandfather watches you from his doorway for a long time.", "At last he says: \"There was a ship that night. Tall, with a silver sail. Men loading crates from the King's summer vault, by torchlight, while the village burned.\"", "\"<b>Ashford wasn't raided. It was emptied.</b> The fire was to hide the theft.\""] },
    { id: 'crab', title: 'Chapter 8 · The King of the Shore', teller: 'wren',
      intro: ["\"The King Crab has taken the harbour,\" says Wren. \"Biggest thing on the shore. No boat goes out while he sits on the reef.\"", "\"Drive him off, and Grandad can row us out to where the silver ship was moored.\""],
      goals: [{ text: 'Defeat the King Crab (Coast Lv 8)', spot: 'ocean', done: () => beat('kingcrab') }],
      reward: { label: '4 Pearls + 70 XP', give: () => { st().stockpile.pearl += 4; App.addXP(70); } },
      outro: ["Grandad rows you to the old mooring. Caught in the rocks: a broken crate stamped with the royal crest, and a torn tally sheet.", "At the bottom, in the same neat hand as the bell: \"Received in full. — M.\"", "\"Whoever M. is,\" says Wren, \"<b>he worked for the King.</b> You don't get into the summer vault otherwise.\""] },
    { id: 'stones', title: 'Chapter 9 · Stones of Power', teller: 'ysolde',
      intro: ["Madame Ysolde beckons you into her tent at the Harvest Fair.", "\"The Crown that held this realm together had gems set in it, darling: emerald, sapphire, ruby. When it broke, the gems scattered into the hills.\"", "\"Wear one in silver and it will guard you. You'll need guarding where you're going.\""],
      goals: [
        { text: 'Find a gem in the Iron Hills', spot: 'mine', done: () => ['emerald', 'sapphire', 'ruby'].some(k => st().seen[k] || st().stockpile[k] > 0) },
        { text: 'Smelt a silver bar', spot: 'craft', done: () => st().stockpile.silverbar > 0 || hasAmulet() },
        { text: 'Craft an amulet', spot: 'craft', done: () => hasAmulet() },
      ],
      reward: { label: '4 Silver + 80 XP', give: () => { st().stockpile.silver += 4; App.addXP(80); } },
      outro: ["Ysolde lays out her cards. The last one shows a ship with a silver sail.", "\"I knew a man who flew that sail,\" she says quietly. \"<b>He served the Old King. He kept the keys and the books</b>, and nobody ever saw him smile.\"", "\"I won't say his name in my own tent. Ask the dwarves. They lost more to him than anyone.\""] },
    { id: 'thrain', title: 'Chapter 10 · Thrain\'s Test', teller: 'thrain',
      intro: ["Thrain Ironbeard blocks the mountain road. \"Ye again. Ye want into our halls? Prove ye're no thief.\"", "\"Take one of our strongholds, fairly, and wear proper armor head to toe while ye do it. Then we'll talk.\""],
      goals: [
        { text: 'Take a dwarf stronghold', spot: 'mine', done: () => st().enemyWins.dwarf >= 1 },
        { text: 'Wear armor in every slot (helmet, body, gloves, legs, shield)', done: () => ['helmet', 'body', 'gloves', 'legs', 'shield'].every(k => st().equip[k]) },
      ],
      reward: { label: '6 Iron bars + 100 XP', give: () => { st().stockpile.ironbar += 6; App.addXP(100); } },
      outro: ["Thrain lowers his axe. \"Ye fight like a dwarf. Mostly.\"", "\"Ye asked what was stolen from us. Come to the Dwarven Forge, and I'll tell ye.\""] },
    { id: 'hammer', title: 'Chapter 11 · The Missing Hammer', teller: 'thrain',
      intro: ["\"Twenty years ago our great hammer was stolen from its vault,\" says Thrain. \"The only tool in the realm that can cut the Crown's gold. Without it, the Crown can never be re-forged.\"", "\"We blamed the goblins. The goblins blamed us. We've been at war ever since.\" He spits. \"Learn our steel. Then help me find who really took it.\""],
      goals: [
        { text: 'Build the Dwarven Forge (Lv 20)', spot: 'craft', done: () => !!st().stations.dforge },
        { text: 'Forge any steel gear', spot: 'craft', done: () => ownsTier(3) },
      ],
      reward: { label: 'Steel helm + 120 XP', give: () => { App.addGear('helmet3'); App.addXP(120); } },
      panel: 'oath',
      outro: ["Thrain watches your first steel cool. \"Good. Now ye're ready.\"", "\"The Golem has guarded the empty vault since the night the hammer went missing. <b>It saw the thief.</b> Stone remembers.\""] },
    { id: 'golem', title: 'Chapter 12 · The Golem\'s Vault', teller: 'thrain',
      intro: ["\"The Golem has stood in the hammer vault for twenty years,\" says Thrain. \"It lets no one pass. Not even me.\"", "\"Beat it, and maybe it'll show us what it saw.\""],
      goals: [{ text: 'Defeat the Golem (Iron Hills Lv 12)', spot: 'mine', done: () => beat('golem') }],
      reward: { label: '2 Emeralds + 140 XP', give: () => { st().stockpile.emerald += 2; App.addXP(140); } },
      outro: ["The Golem crumbles. On the wall behind it, scratched deep by its own stone fingers, is the thief: a thin man in fine robes, holding the great hammer.", "On his finger, a silver ring. On the ring, a ship with a sail.", "Thrain goes white. \"<b>That's the Old King's steward.</b> He came here with gifts the summer before the fire.\""] },
    { id: 'trail', title: 'Chapter 13 · The Steward\'s Trail', teller: 'maren',
      intro: ["Back in Ashford, Maren listens to everything without a word. Then she fetches a box of the Old King's letters she saved from the inn.", "\"The King's steward was called <b>Morvane</b>,\" she says. \"Clever. Tidy. Never smiled. He kept the King's keys and the King's books, and he paid the goblins and the dwarves to fight each other while he robbed the realm.\"", "\"The two kings will know where he went, but their halls are deep. Grow strong, and help our people. They remember things they don't know they know.\""],
      goals: [
        { text: 'Reach Whispering Wood Lv 25', spot: 'forest', done: () => landLv('forest') >= 25 },
        { text: 'Reach Iron Hills Lv 25', spot: 'mine', done: () => landLv('mine') >= 25 },
        { text: 'Help Ashford\'s people: finish 2 side quests', done: () => Object.keys((st().quests || {}).done || {}).length >= 2 },
      ],
      reward: { label: '120 gold + 150 XP', give: () => { st().stockpile.gold += 120; App.addXP(150); } },
      outro: ["Everything the villagers remember points the same way: Morvane took the King's treasures, the dwarves' hammer and the Crown's binding stone, and sailed away on his silver ship the night Ashford burned.", "\"The kings were his dogs,\" says Maren. \"Make them tell you where he went.\""] },
    { id: 'kings', title: 'Chapter 14 · Two Kings', teller: 'thrain',
      intro: ["\"Both kings took the steward's money,\" Thrain growls. \"I'd stake my beard on it.\"", "\"The Goblin King sits in the deepest wood; the Dwarf King behind the last door in the hills. Clear the way, climb to their halls, and make them talk.\""],
      goals: [
        { text: 'Defeat the Goblin King (Forest Lv 35)', spot: 'forest', done: () => beat('goblinking') },
        { text: 'Defeat the Dwarf King (Iron Hills Lv 35)', spot: 'mine', done: () => beat('dwarfking') },
      ],
      reward: { label: '2 Gold bars + 200 XP', give: () => { st().stockpile.goldbar += 2; App.addXP(200); } },
      siege: { enemy: 'dwarf', size: 12, name: 'The Dwarf King\'s loyalists', story: 'The Dwarf King\'s loyalists refuse to believe he was bought. They march on Ashford to silence the one who shamed him.' },
      panel: 'kings',
      outro: ["Each king kept the steward's letters, as proof in case he ever turned on them. Two letters, one silver seal, one signature: <b>Morvane.</b>", "The last letter says where he went: \"beyond the map, with the regalia, where no king will follow.\"", "But first, the Crown. While it lies broken, the dragon Emberwyrm is free to burn."] },
    { id: 'crown', title: 'Chapter 15 · The Old King\'s Crown', teller: 'maren',
      intro: ["\"Five shards, three bars of gold, and Bram's best work,\" says Maren. \"Let's make the Crown whole.\"", "\"With the Crown, we can bind the dragon again, or set it free. I've not decided which is kinder.\""],
      goals: [{ text: 'Forge the 👑 Old King\'s Crown (5 shards + 3 gold bars)', spot: 'craft', done: () => st().inventory.crown > 0 }],
      reward: { label: '3 Elderwood + 200 XP', give: () => { st().stockpile.elderwood += 3; App.addXP(200); } },
      siege: { enemy: 'dwarf', size: 14, name: 'Morvane\'s hired swords', story: 'Word of the re-forged Crown has reached Morvane. His hired swords come to take it, and to burn Ashford a second time.' },
      panel: 'crown',
      outro: ["The Crown glows in Bram's hands, but one socket stays empty.", "\"The binding stone,\" Maren says. \"Morvane took it. Whoever holds it holds the dragon's chain. <b>That's why Emberwyrm burned the King's hall: Morvane told it to.</b>\""] },
    { id: 'star', title: 'Chapter 16 · Starsilver', teller: 'bram',
      intro: ["\"Only starsilver bites dragon scale,\" says Bram. \"I'll need the Star Anvil, and you to bring me the metal.\"", "\"Emberwyrm isn't evil. It's chained, and it hates the chain. But it'll still burn you to the bone.\""],
      goals: [
        { text: 'Build the Star Anvil (Lv 35)', spot: 'craft', done: () => !!st().stations.staranvil },
        { text: 'Forge any mythic gear', spot: 'craft', done: () => ownsTier(4) },
      ],
      reward: { label: '250 XP', give: () => { App.addXP(250); } },
      outro: ["Bram hands you the finished blade without a word.", "Then: \"Come back. That's an order.\""] },
    { id: 'dragon', title: 'Chapter 17 · Emberwyrm', teller: 'maren',
      intro: ["\"Climb the fire mountain,\" says Maren. \"Take water for the flames and your elderwood ward. Break Morvane's chain and the dragon goes free.\"", "\"And {name}: come home.\""],
      goals: [
        { text: 'Carry 3 💧 Water flasks', spot: 'craft', done: () => st().inventory.flask >= 3 },
        { text: 'Carry an Elderwood ward', spot: 'craft', done: () => st().inventory.elderward > 0 },
        { text: 'Defeat Emberwyrm in the 🐉 Dragon\'s Lair', spot: 'lair', done: () => fl('dragonSlain') },
      ],
      reward: null,
      panel: 'chain',
      outro: ["With the chain broken, Emberwyrm rises into the smoke and is gone. It does not look back.", "In its hoard you find the Old King's own journal. The last page names the man who did all this: Morvane.", "Beneath it, a scrap of chart: a silver-sailed ship, heading for lands beyond the edge of the realm."] },
    { id: 'beyond', title: 'Epilogue · Beyond the Realm', teller: 'journal',
      intro: ['"If anyone reads this: it was Morvane. Find the regalia. Put it right."', 'Morvane sailed beyond the map with the Lost Regalia. To follow him you\'ll need the whole Wayfarer\'s Chart — and a boat.'],
      goals: [{ text: 'Complete the Wayfarer\'s Chart', done: () => (st().chart || 0) >= Data.CHART_PIECES }],
      reward: null,
      outro: ['To be continued…'] },
  ];

  // ---------- four Acts: one place, one enemy, one question each ----------
  const ACTS = [
    { n: 'I', title: 'Ashes', from: 0, question: 'Who burned Ashford?',
      open: ['Goblins burned Ashford, or so everyone says. But goblins don\'t plan, and they don\'t keep their word.', 'Rebuild what you can, and find out who really sent them.'] },
    { n: 'II', title: 'Fire and Salt', from: 5, question: 'Who is M.?',
      open: ['What you know: someone who signs his name <b>M.</b> paid the goblins to burn Ashford, and bought them dwarf-made weapons.', 'Now you need iron to fight back, and the people of the coast saw more that night than they\'ve said.'] },
    { n: 'III', title: 'Iron Oaths', from: 10, question: 'Where did the steward go?',
      open: ['What you know: M. served the Old King and kept his keys and books. He paid the goblins with his own coins, emptied the King\'s summer vault onto a silver-sailed ship, and burned Ashford to hide the theft.', 'The dwarves lost more to him than anyone. Win their trust.'] },
    { n: 'IV', title: 'The Crown', from: 15, question: 'How do we put it right?',
      open: ['What you know: the steward <b>Morvane</b> stole the dwarves\' hammer and the Crown\'s binding stone, set the dragon on the Old King, and sailed beyond the map with the regalia.', 'Re-forge the Crown. Break the dragon\'s chain. Then follow him.'] },
  ];
  const actOf = c => ACTS.filter(a => c >= a.from).at(-1);
  // The Mystery: what you've worked out, in plain words. [chapter that reveals it, what you now know]
  const MYSTERY = [
    [1, 'Someone paid the goblins. They were carrying fresh Ashford coin.'],
    [3, 'The stolen bell was signed "For services rendered. — M." Goblins can\'t write: <b>M. hired them to burn Ashford.</b>'],
    [4, 'Grak\'s axe was dwarf-made. Someone bought dwarf weapons for the goblins.'],
    [5, 'The dwarves believe a surface-dweller stole something from them.'],
    [6, 'M. had his own coins struck, stamped with a silver ship seal.'],
    [7, 'A silver-sailed ship emptied the King\'s summer vault the night Ashford burned. <b>The fire hid the theft.</b>'],
    [8, '"Received in full. — M." on a royal tally sheet: <b>M. worked for the King.</b>'],
    [9, 'Ysolde knew him: the Old King\'s keeper of keys and books, a man who never smiled.'],
    [11, 'The dwarves\' great hammer, the only tool that can re-forge the Crown, was stolen twenty years ago.'],
    [12, 'The Golem saw the thief: <b>the Old King\'s steward</b>, wearing the silver ship ring.'],
    [13, 'The steward\'s name is <b>Morvane</b>. He paid goblins and dwarves to fight each other while he robbed the realm.'],
    [14, 'Both kings took Morvane\'s gold. He sailed "beyond the map" with the regalia.'],
    [15, 'Morvane took the Crown\'s binding stone, and with it, the dragon\'s chain. He set Emberwyrm on the Old King.'],
    [17, 'The dragon is free. Morvane\'s ship sailed beyond the edge of the realm.'],
  ];
  function mysteryHtml() {
    const c = ensure().chapter || 0;
    const qclues = (window.Quests ? Quests.QUESTS : []).filter(q => (st().quests || {}).done?.[q.id]);
    return `<p class="tab-sub">Everything you've worked out so far, in plain words.</p>` + ACTS.filter(a => c >= a.from).map(a => {
      const known = MYSTERY.filter(([at]) => c > at && actOf(at) === a);
      return `<div class="jchap${a === actOf(c) ? ' now' : ''}"><div class="jc-title">Act ${a.n} · ${a.title}</div><p class="story-text"><b>❓ ${a.question}</b></p>
        <ul class="goals clues">${known.map(([, x]) => `<li>🔍 ${x}</li>`).join('') || '<li class="later">Nothing yet. Keep going.</li>'}</ul></div>`;
    }).join('') + (() => {
      const v = st().voyage || {}, sea = [v.chart && 'Bor the Cyclops met the man with the silver ship: he stole sheep and paid in coins that turned to lead.', v.siren && 'Nerissa says <b>Morvane sailed west, past the edge of every map, to the drowned swamps where the giants wade.</b>'].filter(Boolean);
      return sea.length ? `<div class="jchap"><div class="jc-title">From across the sea</div><ul class="goals clues">${sea.map(x => `<li>🔍 ${x}</li>`).join('')}</ul></div>` : '';
    })() + (qclues.length ? `<div class="jchap"><div class="jc-title">From the villagers</div><ul class="goals clues">${qclues.map(q => `<li>🔍 ${q.clue} <small>(${q.title})</small></li>`).join('')}</ul></div>` : '');
  }

  // First visit to each place on the map.
  const PLACES = {
    forest: { title: '🌲 The Whispering Forest', text: 'Pine and oak grow thick here, and older trees grow deeper in. Goblins hide among the trunks, and thieves have been known to snatch a full sack and run.' },
    mine:   { title: '⛏️ The Iron Hills', text: 'The dwarves dug these hills for a thousand years before they sealed their doors. Ore and coal are everywhere, and deep in the stone, gems still glint.' },
    farm:   { title: '🌾 The Golden Fields', text: 'The old Ashford farms survived the fire: wheat to your waist, apple trees heavy with fruit, and chickens that never stay where you put them. No monsters here — just hard, honest work and a full larder.' },
    ocean:  { title: '🌊 The Sunlit Coast', text: 'Waves wash up driftwood, fish and the occasional oyster. Fresh water from the springs here is the only thing known to stop dragonfire.' },
    goblin: { title: '🔥 Goblin Village', text: 'A ramshackle camp of stolen timber, still smelling of Ashford smoke. Their keep is hidden in the fog, so scout it out before they break your camp.' },
    dwarf:  { title: '⚒️ Dwarf Stronghold', text: 'Stone halls behind iron gates. The dwarves wear iron and steel; bring a weapon that can bite through it.' },
    camp:   { title: '🏰 Your Camp', text: 'All that\'s left of Ashford: a keep, a loot chest, and room to build. Raiders will come while you\'re away. Make them work for it.' },
    fair: { title: '🎪 The Harvest Fair', text: 'Somebody found the old bunting. Somebody else found a wheel. Now Ashford holds a fair — pies, silly hats and fortunes. Nothing here will win a war, but it might win a smile.' },
    kitchen: { title: '🍲 The Kitchen', text: 'A cook-fire, a pot and a bread oven, rescued from the old Ashford inn. Raw berries keep you going; a hot meal keeps you alive.' },
    craft:  { title: '⚒ The Workshop', text: 'An old anvil pulled from the ashes, a forge, a bench. Everything you gather becomes something here.' },
  };

  // What each place teaches the first time you arrive, in the voice of whoever lives there.
  const LESSONS = {
    craft: { who: 'bram', lines: ['So you found my Workshop. Bring me what you gather and I\'ll make you something useful.', 'Tools break obstacles. Weapons fight monsters. Armor takes the hits. Better metal beats tougher things: wood, then iron, then steel.', 'New recipes unlock as you level up. Tap one to see what it needs.'] },
    kitchen: { who: 'maren', lines: ['My kitchen. Raw berries keep you going, but a hot meal keeps you alive.', 'Cook here, then pack your food at Your Camp before a trip. On the board, tap 🍖 to eat.'] },
    camp: { who: 'maren', lines: ['This is all that\'s left of Ashford: your keep, your bank, your walls.', 'Everything you gather is banked here. Pack food for the road from the Storehouse below the camp.', 'Raiders will come for your bank one day. Craft walls at the Workshop and place them around the keep.'] },
    fair: { who: 'ysolde', lines: ['Welcome, darling! Find golden tickets on your travels and bring them here.', 'One ticket, one round on the fairground. Match the gold stars to win spins of the wheel — hats, capes, pies… and something very lucky, if the wheel likes you.'] },
    forest: { who: 'maren', lines: ['The Whispering Wood. Pine, hide and berries — and goblins among the trunks.', 'Matches bring home what\'s on the board. Stumps need your axe; goblins need your weapon. Head home whenever you like.'] },
    farm: { who: 'maren', lines: ['The old Ashford farms! Wheat, apples, eggs — and chickens that never stay where you put them.', 'No monsters here. Just honest work and a full larder.'] },
    mine: { who: 'maren', lines: ['The Iron Hills. Ore and coal for Bram\'s smelter, and gems deep in the rock.', 'Boulders and veins need a pick. And mind the cave goblins.'] },
    ocean: { who: 'maren', lines: ['The Sunlit Coast. Fish, fresh water, driftwood — and pearls, if you\'re patient.', 'Water is the only thing that stops dragonfire. Remember that.'] },
  };

  function ensure() {
    const s = st();
    if (!s.story) s.story = { chapter: 0, flags: {}, places: {}, introSeen: false };
    s.story.flags ||= {}; s.story.places ||= {};
    return s.story;
  }
  const fill = t => t.replace(/\{name\}/g, (st().profile && st().profile.name) || 'Warrior');
  const flag = k => { const s = ensure(); if (!s.flags[k]) { s.flags[k] = true; App.save(); } };

  // ---------- title screen ----------
  function title() {
    const has = !!(App.state.profile);
    const legacy = !has && (App.state.xp > 0 || App.state.gear.length > 3);   // a save from before characters existed
    const el = document.getElementById('screen-title');
    el.innerHTML = `<div class="title-wrap">
        <div class="title-art">${Art.WORLD.replace(/wm([A-Z])/g, 'wt$1')}</div>
        <div class="title-card">
          <div class="title-crown">👑</div>
          <h1 class="game-title">${GAME.title}</h1>
          <div class="game-sub">${GAME.sub}</div>
          ${has ? `<button class="big" id="t-continue">▶ Continue <small>${App.state.profile.name} · Level ${App.level}</small></button>` : ''}
          ${legacy ? `<button class="big" id="t-legacy">▶ Continue <small>Level ${App.level} · create your character, keep your progress</small></button>` : ''}
          <button class="big ${has || legacy ? 'alt' : ''}" id="t-new">✨ New game</button>
          <button class="big alt" id="t-slots">👥 Adventurers <small>switch or start another · slot ${App.slot} of 3</small></button>
          ${has ? '<button class="link" id="t-intro">Watch the story again</button>' : ''}
          <p class="cloud-status" id="cloud-status">${App.cloudStatus()}</p>
          <button class="link" id="t-move">💾 Move your save</button>
        </div></div>`;
    App.go('title');
    const on = (id, f) => { const b = document.getElementById(id); if (b) { b.onclick = f; b.disabled = !App.cloudReady; } };
    on('t-continue', () => { App.go('home'); });
    on('t-move', () => App.moveSave());
    on('t-slots', () => App.pickSlot());
    on('t-legacy', () => create(true));
    on('t-intro', () => intro(() => App.go('home')));
    on('t-new', async () => {
      if (has || legacy) {
        const c = await App.choose({ title: 'Start a new game?', html: `<p>Starting over here replaces ${has ? `<b>${App.state.profile.name}</b>'s` : 'your current'} journey: level, items, camp, everything.</p><p class="hint">To keep it, start your new adventurer in another slot instead.</p>`,
          buttons: [{ id: 'slot', label: '👥 Use another slot (keep this one)' }, { id: 'yes', label: 'Replace this journey', cls: 'danger' }, { id: 'no', label: 'Keep playing', cls: 'alt' }] });
        if (c === 'slot') { App.pickSlot(); return; }
        if (c !== 'yes') return;
      }
      create();
    });
  }

  // ---------- character creation ----------
  let draft = null;
  function create(keepSave = false) {
    draft = { name: '', origin: 'woodcutter', ...defaultLook(), keepSave };
    App.go('create');
    renderCreate();
  }
  function renderCreate() {
    const el = document.getElementById('screen-create');
    const swatches = (key, list) => list.map(c => `<button class="swatch${draft[key] === c ? ' on' : ''}" data-k="${key}" data-v="${c}" style="background:${c}"></button>`).join('');
    const chips = (key, obj) => Object.entries(obj).map(([v, l]) => `<button class="chip-btn${draft[key] === v ? ' on' : ''}" data-k="${key}" data-v="${v}">${l}</button>`).join('');
    el.innerHTML = `<h2 class="create-h">Create your warrior</h2>
      <div class="create-top">
        <div class="create-fig">${Hero.figure({ look: draft, bare: true })}</div>
        <div class="create-look">
          <label class="lbl">Name</label>
          <input id="c-name" maxlength="14" placeholder="Your name" value="${draft.name.replace(/"/g, '&quot;')}" autocomplete="off">
          <div class="chips">${chips('body', BODIES)}</div>
          <label class="lbl">Skin</label><div class="swatches">${swatches('skin', SKIN)}</div>
          <label class="lbl">Hair</label><div class="swatches">${swatches('hair', HAIR)}</div>
          <div class="chips">${chips('style', STYLES)}</div>
          <div class="chips">${chips('beard', BEARDS)}</div>
        </div>
      </div>
      <label class="lbl">Who were you in Ashford?</label>
      <div class="origins">${Object.entries(ORIGINS).map(([k, o]) => `<button class="origin${draft.origin === k ? ' on' : ''}" data-o="${k}">
        <span class="o-icon">${o.icon}</span><span class="o-body"><b>${o.name}</b><small>${o.line}</small><em>Starts with: ${o.gift}</em></span></button>`).join('')}</div>
      <button class="big" id="c-go" ${draft.name.trim() ? '' : 'disabled'}>⚔️ Begin the journey</button>
      <button class="link" id="c-back">← Back</button>`;
    const name = document.getElementById('c-name');
    name.oninput = () => { draft.name = name.value; document.getElementById('c-go').disabled = !name.value.trim(); };
    el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => {
      draft[b.dataset.k] = b.dataset.v;
      if (b.dataset.k === 'body' && b.dataset.v === 'heroine') { draft.beard = 'none'; if (draft.style === 'short') draft.style = 'long'; }
      renderCreate();
    }; });
    el.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { draft.origin = b.dataset.o; renderCreate(); }; });
    document.getElementById('c-back').onclick = () => title();
    document.getElementById('c-go').onclick = () => {
      const profile = { name: draft.name.trim().slice(0, 14), origin: draft.origin, look: { body: draft.body, skin: draft.skin, hair: draft.hair, style: draft.style, beard: draft.beard } };
      if (draft.keepSave) { App.state.profile = profile; App.save(); intro(() => App.go('home')); return; }
      App.newGame(profile);
      ORIGINS[profile.origin].give(App.state);
      App.save();
      intro(() => { App.go('home'); });
    };
  }

  // ---------- the tale, panel by panel ----------
  function intro(done) {
    const el = document.getElementById('story');
    let i = 0;
    const show = () => {
      const p = INTRO[i];
      el.innerHTML = `<div class="story-panel book-page" data-page="${i + 1}">
          <div class="story-art lore-art">${typeof p.art === 'function' ? p.art() : p.art}</div>
          <h2>${fill(p.title)}</h2><p>${fill(p.text)}</p>
          <div class="story-dots">${INTRO.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>
          <button class="big" id="s-next">${i < INTRO.length - 1 ? 'Next →' : 'Begin ⚔️'}</button>
          ${i < INTRO.length - 1 ? '<button class="link" id="s-skip">Skip</button>' : ''}
        </div>`;
      el.classList.remove('hidden');
      document.getElementById('s-next').onclick = () => { if (++i < INTRO.length) show(); else finish(); };
      const skip = document.getElementById('s-skip');
      if (skip) skip.onclick = finish;
    };
    const finish = () => { el.classList.add('hidden'); ensure().introSeen = true; App.save(); done?.(); };
    show();
  }

  // ---------- chapters ----------
  const chapter = () => CHAPTERS[Math.min(ensure().chapter, CHAPTERS.length - 1)];
  // Called on returning to the map: finish the chapter if every goal is met.
  // Saves from before the story rewrite: move to the matching new chapter (finishing any whose goals
  // are already met, quietly), and mark the land tales already passed as read (they stay in the Journal).
  const OLD_CHAPTER = [0, 2, 5, 7, 14, 17];
  function migrate() {
    const s = ensure();
    if (s.v === 3) return;
    if (s.v === 2) {   // the Steward's Trail was added as chapter 13: later chapters move up one
      s.v = 3;
      if ((s.chapter || 0) >= 13) {
        s.chapter++;
        const shown = {}; Object.keys(s.shown || {}).forEach(k => { shown[+k >= 13 ? +k + 1 : k] = true; }); s.shown = shown;
        s.shown[13] = true;
      }
      App.save();
      return;
    }
    s.v = 3;
    if (App.state.profile) {
      let c = OLD_CHAPTER[Math.min(s.chapter || 0, OLD_CHAPTER.length - 1)];
      while (c < CHAPTERS.length - 1 && CHAPTERS[c].goals.every(g => g.done())) c++;
      s.chapter = c;
      s.tales ||= {};
      ['forest', 'mine', 'ocean', 'farm'].forEach(k => { s.tales[k] = Math.min(35, Math.floor(landLv(k) / 5) * 5); });
      if ((s.tales.forest || 0) >= 15 && !s.flags.pip) s.flags.pip = 'spared';
    }
    App.save();
  }

  // Called on the map: tell what piled up (tales, pages), then finish chapters whose goals are met.
  let checking = false;
  async function check() {
    if (checking || !App.state.profile) return;
    checking = true;
    try {
      const s = ensure();
      migrate();
      await Lore.playQueued();
      s.shown ||= {};
      if (!s.shown[s.chapter]) {   // the current chapter's opening lines, once
        s.shown[s.chapter] = true; App.save();
        await actCard(s.chapter);
        const ch = CHAPTERS[s.chapter];
        await Lore.say({ who: ch.teller, title: `📜 ${ch.title}`, lines: [...ch.intro, goalList(ch)] });
      }
      while (s.chapter < CHAPTERS.length - 1 && CHAPTERS[s.chapter].goals.every(g => g.done())) {
        const ch = CHAPTERS[s.chapter];
        s.chapter++;
        ch.reward?.give();
        if (ch.siege) Camp.queueSiege(ch.siege);
        App.save();
        Sound.sfx('victory');
        await Lore.say({ who: ch.teller, title: `✓ ${ch.title}`, lines: [...ch.outro, ...(ch.reward ? [`<span class="reward">Reward: <b>${ch.reward.label}</b></span>`] : []),
          ...(ch.siege ? [`<span class="q-next">⚔️ <b>${ch.siege.name} ${ch.siege.name.endsWith('s') ? 'are' : 'is'} marching on Ashford!</b> They arrive in 2 trips. Fortify Your Camp.</span>`] : [])] });
        if (ch.panel) await Lore.panel(ch.panel);
        // Each finished chapter turns up the next page of the Old King's diary, in order (two if you're behind).
        for (let i = 0; i < 2 && Lore.nextPage() && (i === 0 || Lore.nextPage() <= s.chapter); i++) Lore.findPage();
        if (ch.id === 'dragon') Lore.findPage(19);   // the page about the Crown, found in the dragon's hoard with the journal
        await Lore.playQueued();
        const next = CHAPTERS[s.chapter];
        s.shown[s.chapter] = true; App.save();
        await actCard(s.chapter);
        await Lore.say({ who: next.teller, title: `📜 ${next.title}`, lines: [...next.intro, goalList(next)] });
      }
      await Quests.check();
    } finally { checking = false; }
    if (!document.getElementById('screen-home').classList.contains('hidden')) World.render();
  }
  // A new Act: a short recap of what you know, and the question that drives the next stretch.
  async function actCard(c) {
    const a = ACTS.find(x => x.from === c);
    if (!a) return;
    Sound.sfx('reveal');
    await Lore.say({ who: 'maren', title: `📖 Act ${a.n} · ${a.title}`, lines: [...a.open, `<span class="q-next">❓ <b>${a.question}</b></span>`] });
  }
  const goalList = ch => `<ul class="goals">${ch.goals.map(g => `<li class="${g.done() ? 'done' : ''}">${g.done() ? '✓' : '○'} ${g.text}</li>`).join('')}</ul>`;

  // A one-line banner on the map with the next thing to do.
  function banner() {
    if (!App.state.profile) return '';
    const ch = chapter(), next = ch.goals.find(g => !g.done());
    return `<button class="quest-banner" id="quest-banner"><span>📜 Act ${actOf(ensure().chapter).n} · ${ch.title}</span><small>${next ? next.text : 'All done! Return to the map.'}</small></button>`;
  }

  // The Journal: Chapters · Tales of the lands · Lost pages · People.
  let jtab = 'chapters';
  function journal() {
    const s = ensure(), el = document.getElementById('journal-list');
    migrate();
    const pages = (s.pages || []).length, people = Object.keys(s.met || {}).length;
    const tabs = [['chapters', 'Chapters', `${Math.min(s.chapter + 1, CHAPTERS.length)}/${CHAPTERS.length}`], ['mystery', 'Mystery', ACTS.length ? `Act ${actOf(s.chapter).n}` : ''], ['quests', 'Quests', Quests.count()], ['tales', 'Tales', 'of the lands'], ['pages', 'Pages', `${pages}/${Lore.PAGES.length}`], ['people', 'People', `${people} met`]];
    let body = '';
    const chapterCard = (ch, i) => {
      if (i > s.chapter) return `<div class="jchap locked"><b>${ch.title.split('·')[0]}· ???</b></div>`;
      const done = i < s.chapter, T = Lore.CAST[ch.teller];
      return `<div class="jchap${done ? ' done' : ' now'}"><div class="jc-title">${done ? '✓ ' : ''}${ch.title}</div>
        <div class="jc-teller"><span class="remark-pic">${T.pic()}</span>told by ${T.name}</div>
        ${ch.intro.map(l => `<p class="story-text">${fill(l)}</p>`).join('')}${goalList(ch)}
        ${done && ch.outro ? ch.outro.map(l => `<p class="story-text outro">${fill(l)}</p>`).join('') : ''}
        ${ch.reward ? `<p class="reward">${done ? 'Earned' : 'Reward'}: ${ch.reward.label}</p>` : ''}</div>`;
    };
    if (jtab === 'chapters') {
      body = CHAPTERS.map((ch, i) => {
        const act = ACTS.find(a => a.from === i);
        return (act && i <= s.chapter ? `<div class="tier-h act-h">Act ${act.n} · ${act.title} <small>❓ ${act.question}</small></div>` : '') + chapterCard(ch, i);
      }).join('') + '<button class="link" id="j-intro">📖 Read the opening tale again</button><br><button class="link" id="j-tips">💬 Show Maren\'s tips again</button>';
    } else if (jtab === 'mystery') body = mysteryHtml();
    else if (jtab === 'tales') body = Lore.talesHtml();
    else if (jtab === 'pages') body = Lore.pagesHtml();
    else if (jtab === 'quests') body = Quests.journalHtml();
    else body = Lore.peopleHtml();
    el.innerHTML = `<div class="jtabs">${tabs.map(([id, label, sub]) => `<button class="jtab${jtab === id ? ' on' : ''}" data-jt="${id}">${label}<small>${sub}</small></button>`).join('')}</div>${body}`;
    el.querySelectorAll('[data-jt]').forEach(b => { b.onclick = () => { jtab = b.dataset.jt; journal(); }; });
    if (jtab === 'quests') Quests.bind(el, journal);
    const ji = document.getElementById('j-intro');
    if (ji) ji.onclick = () => intro();
    const jt = document.getElementById('j-tips');
    if (jt) jt.onclick = () => { App.state.tips = {}; App.save(); jt.textContent = '✓ Maren will show her tips again on your next trips'; };
  }

  // Count something the story is waiting for (e.g. goblins defeated).
  function countUp(k, n = 1) { const s = ensure(); s.counts ||= {}; s.counts[k] = (s.counts[k] || 0) + n; App.save(); }

  // Introduce a place the first time you travel there.
  async function visit(id) {
    const s = ensure(), p = PLACES[id];
    if (!p || s.places[id]) return;
    s.places[id] = true;
    App.save();
    const L = LESSONS[id];
    await Lore.say({ who: L ? L.who : 'maren', title: p.title, lines: L ? L.lines : [p.text] });
  }

  // Which map spot the story wants you at next (it glows on the map early on).
  const nextSpot = () => { const g = chapter().goals.find(x => !x.done()); return g && g.spot; };

  return { ACTS, actOf, nextSpot, GAME, ORIGINS, title, create, intro, check, banner, journal, visit, flag, ensure, countUp, CHAPTERS, migrate };
})();
