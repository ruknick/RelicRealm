// Vector art: tile icons, obstacle pieces, board frames and scene backgrounds.
window.Art = (() => {
  const svg = (body, vb = '0 0 64 64') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

  // ---------- shared gradients & filters (injected once into the page) ----------
  const ringStops = (a, b, n = 7) => Array.from({ length: n }, (_, i) => `<stop offset="${(i / (n - 1)) * 100}%" stop-color="${i % 2 ? b : a}"/>`).join('');
  const DEFS = `<svg id="art-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <radialGradient id="rgPine" cx="50%" cy="50%" r="55%">${ringStops('#f0cf98', '#c99a5c')}<stop offset="100%" stop-color="#8a5a2c"/></radialGradient>
    <radialGradient id="rgOak" cx="50%" cy="50%" r="55%">${ringStops('#c98f52', '#8a5426', 9)}<stop offset="100%" stop-color="#4a2a10"/></radialGradient>
    <radialGradient id="rgIron" cx="50%" cy="50%" r="55%">${ringStops('#8a5a46', '#5a3628', 11)}<stop offset="100%" stop-color="#2a1a14"/></radialGradient>
    <radialGradient id="rgElder" cx="50%" cy="50%" r="55%">${ringStops('#f4fbf6', '#c6e8da', 7)}<stop offset="100%" stop-color="#8fbfae"/></radialGradient>
    <linearGradient id="lgBarkPine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b0703c"/><stop offset=".35" stop-color="#8a4f26"/><stop offset=".8" stop-color="#5a3016"/><stop offset="1" stop-color="#3a1e0c"/></linearGradient>
    <linearGradient id="lgBarkOak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5a3c"/><stop offset=".35" stop-color="#5a3f28"/><stop offset=".8" stop-color="#3a2818"/><stop offset="1" stop-color="#22170c"/></linearGradient>
    <linearGradient id="lgBarkIron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d7a80"/><stop offset=".3" stop-color="#4f4c52"/><stop offset=".75" stop-color="#2c2a30"/><stop offset="1" stop-color="#18171b"/></linearGradient>
    <linearGradient id="lgBarkElder" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f6f2"/><stop offset=".4" stop-color="#cfdcd4"/><stop offset="1" stop-color="#8fa69a"/></linearGradient>
    <linearGradient id="lgDrift" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6dfd2"/><stop offset=".5" stop-color="#bfb4a2"/><stop offset="1" stop-color="#857a69"/></linearGradient>
    <radialGradient id="rgStone" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#d9dde2"/><stop offset=".45" stop-color="#9aa1aa"/><stop offset="1" stop-color="#4a5058"/></radialGradient>
    <radialGradient id="rgRock" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#8d857e"/><stop offset=".5" stop-color="#5d5651"/><stop offset="1" stop-color="#2a2623"/></radialGradient>
    <linearGradient id="lgIronOre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd2a0"/><stop offset=".35" stop-color="#d9773a"/><stop offset="1" stop-color="#7a3a14"/></linearGradient>
    <linearGradient id="lgSilver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#d4dbe3"/><stop offset=".7" stop-color="#8a95a3"/><stop offset="1" stop-color="#e9eef3"/></linearGradient>
    <linearGradient id="lgStar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3e8ff"/><stop offset=".4" stop-color="#a78bfa"/><stop offset=".75" stop-color="#5b4bd6"/><stop offset="1" stop-color="#8ad4ff"/></linearGradient>
    <radialGradient id="rgCoal" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#5a6070"/><stop offset=".35" stop-color="#23252c"/><stop offset="1" stop-color="#08090b"/></radialGradient>
    <radialGradient id="rgLeather" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#e2ad74"/><stop offset=".6" stop-color="#b47640"/><stop offset="1" stop-color="#6e4020"/></radialGradient>
    <radialGradient id="rgBerry" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#c9a6ff"/><stop offset=".35" stop-color="#6a3aa6"/><stop offset="1" stop-color="#25103f"/></radialGradient>
    <linearGradient id="lgLeaf" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#2f5a14"/><stop offset=".5" stop-color="#5f9a2a"/><stop offset="1" stop-color="#a9d45a"/></linearGradient>
    <linearGradient id="lgGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c4"/><stop offset=".3" stop-color="#f6cd45"/><stop offset=".65" stop-color="#b8860b"/><stop offset="1" stop-color="#f2c230"/></linearGradient>
    <radialGradient id="rgWater" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#e6f8ff"/><stop offset=".35" stop-color="#6cc8f5"/><stop offset=".8" stop-color="#1f6fb0"/><stop offset="1" stop-color="#0f3f6e"/></radialGradient>
    <linearGradient id="lgFish" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a6a86"/><stop offset=".45" stop-color="#a9bccb"/><stop offset="1" stop-color="#eef3f6"/></linearGradient>
    <linearGradient id="lgSalmon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a6a"/><stop offset=".45" stop-color="#f08a6a"/><stop offset="1" stop-color="#ffd8c4"/></linearGradient>
    <linearGradient id="lgSword" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c3a6a"/><stop offset=".5" stop-color="#4a7ab8"/><stop offset="1" stop-color="#d8e6f4"/></linearGradient>
    <linearGradient id="lgKing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8860b"/><stop offset=".45" stop-color="#ffd84a"/><stop offset="1" stop-color="#fff6c4"/></linearGradient>
    <linearGradient id="lgSteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#c7cfd8"/><stop offset=".7" stop-color="#7d8896"/><stop offset="1" stop-color="#dfe5eb"/></linearGradient>
    <radialGradient id="rgPearl" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#eef0f6"/><stop offset=".8" stop-color="#c9c3dc"/><stop offset="1" stop-color="#9fb4c6"/></radialGradient>
    <linearGradient id="lgShell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8cdb8"/><stop offset=".6" stop-color="#a59680"/><stop offset="1" stop-color="#6e604e"/></linearGradient>
    <linearGradient id="lgCoral" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#c2405a"/><stop offset=".6" stop-color="#ef6f84"/><stop offset="1" stop-color="#ffb3be"/></linearGradient>
    <linearGradient id="lgEmerald" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8ffd9"/><stop offset=".35" stop-color="#2fbf71"/><stop offset=".8" stop-color="#0b5a32"/><stop offset="1" stop-color="#5fe39a"/></linearGradient>
    <linearGradient id="lgSapphire" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6e6ff"/><stop offset=".35" stop-color="#3d7bff"/><stop offset=".8" stop-color="#132a7a"/><stop offset="1" stop-color="#7aa8ff"/></linearGradient>
    <linearGradient id="lgRuby" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd6dc"/><stop offset=".35" stop-color="#e0324b"/><stop offset=".8" stop-color="#6a0a1a"/><stop offset="1" stop-color="#ff7a8c"/></linearGradient>
    <linearGradient id="lgIron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aa3ad"/><stop offset=".45" stop-color="#5d6672"/><stop offset="1" stop-color="#2f353d"/></linearGradient>
    <linearGradient id="lgStoneHead" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c2c6cb"/><stop offset=".5" stop-color="#8a9097"/><stop offset="1" stop-color="#555b62"/></linearGradient>
    <linearGradient id="lgWoodHead" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9a868"/><stop offset=".5" stop-color="#a06a32"/><stop offset="1" stop-color="#5a3414"/></linearGradient>
    <linearGradient id="lgHaft1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e2b77c"/><stop offset="1" stop-color="#8a5a2c"/></linearGradient>
    <linearGradient id="lgHaft2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b47a44"/><stop offset="1" stop-color="#5a3416"/></linearGradient>
    <linearGradient id="lgHaft3" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6a4a3a"/><stop offset="1" stop-color="#241812"/></linearGradient>
    <filter id="fGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="3" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .5 0" result="a"/><feComposite in="a" in2="SourceGraphic" operator="in" result="g"/>
      <feBlend in="SourceGraphic" in2="g" mode="multiply"/></filter>
    <filter id="fGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs></svg>`;
  function injectDefs() { if (!document.getElementById('art-defs')) document.body.insertAdjacentHTML('afterbegin', DEFS); }

  // ---------- tiles (shaded, more natural look) ----------
  const log = (bark, rings, grooves, extra = '') => `
    <ellipse cx="34" cy="50" rx="24" ry="4" fill="#000" opacity=".28"/>
    <rect x="6" y="20" width="44" height="26" rx="13" fill="url(#${bark})" filter="url(#fGrain)"/>
    <path d="${grooves}" stroke="#000" stroke-opacity=".38" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M10 24c10-2 24-2 36 0" stroke="#fff" stroke-opacity=".22" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="50" cy="33" rx="9.5" ry="13" fill="url(#${rings})" stroke="#000" stroke-opacity=".35" stroke-width="1"/>
    <path d="M50 33l6-6" stroke="#000" stroke-opacity=".3" stroke-width="1.2"/>${extra}`;
  const oreRock = (metal, glints, extra = '') => `
    <ellipse cx="32" cy="52" rx="22" ry="4" fill="#000" opacity=".3"/>
    <path d="M10 44 15 23 30 13 47 17 54 38 43 51 21 52Z" fill="url(#rgRock)" filter="url(#fGrain)"/>
    <path d="M30 13 47 17 54 38 43 51 36 31Z" fill="#000" opacity=".22"/>
    <g fill="url(#${metal})" stroke="#000" stroke-opacity=".35" stroke-width=".8">
      <path d="M19 27l8-4 5 6-6 5z"/><path d="M37 32l8-3 3 7-7 3z"/><path d="M23 41l7-2 3 6-7 2z"/><path d="M38 19l5-1 2 4-5 2z"/></g>
    <g fill="#fff" opacity=".85">${glints}</g>${extra}`;

  const TILES = {
    wood: log('lgBarkPine', 'rgPine', 'M12 30c6 1 12-1 18 0M10 38c8 1 16-1 26 0M18 43c6 0 10-1 14 0'),
    oak: log('lgBarkOak', 'rgOak', 'M10 27c4 3 8-3 12 0s8-3 12 0 8 3 10 0M10 34c4 3 8-3 12 0s8-3 12 0 8 3 10 0M12 41c4 3 8-3 12 0s8-3 12 0',
      '<ellipse cx="16" cy="14" rx="5" ry="6" fill="#8a5a2c"/><path d="M11 12a5 4 0 0 1 10 0z" fill="#4a3018"/><path d="M22 10c4-4 10-4 12 0-4 0-8 2-12 0z" fill="#4f8a2a"/>'),
    ironwood: log('lgBarkIron', 'rgIron', 'M10 28h34M10 33h34M10 38h34M10 43h34',
      '<path d="M12 23c10-2 22-2 32 0" stroke="#c9d3de" stroke-opacity=".55" stroke-width="1.6" fill="none"/>'),
    elderwood: `<g filter="url(#fGlow)">${log('lgBarkElder', 'rgElder', 'M12 30c6 1 12-1 18 0M10 38c8 1 16-1 26 0')}</g>
      <g stroke="#5fe0c0" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"><path d="M16 28l3 5-3 5M26 27v12M24 31h4M36 28l4 8"/></g>
      <g fill="#c8fff0"><circle cx="8" cy="14" r="1.4"/><circle cx="56" cy="12" r="1.2"/><circle cx="20" cy="10" r="1"/></g>`,
    stone: `<ellipse cx="32" cy="53" rx="22" ry="4" fill="#000" opacity=".3"/>
      <path d="M10 45 16 22 32 12 49 18 55 40 43 52 20 53Z" fill="url(#rgStone)" filter="url(#fGrain)"/>
      <path d="M32 12 49 18 55 40 43 52 37 30Z" fill="#000" opacity=".2"/><path d="M16 22 32 12 37 30 21 34Z" fill="#fff" opacity=".22"/>
      <path d="M21 34 37 30 43 52" stroke="#000" stroke-opacity=".25" stroke-width="1" fill="none"/><path d="M26 22l4 6" stroke="#000" stroke-opacity=".3" stroke-width="1.2"/>`,
    hide: `<ellipse cx="32" cy="55" rx="22" ry="3.5" fill="#000" opacity=".25"/>
      <path d="M20 10c5 4 19 4 24 0 1 7 5 10 10 12-4 7-4 16-1 25-8-2-13 2-21 4-8-2-13-6-21-4 3-9 3-18-1-25 5-2 9-5 10-12z" fill="url(#rgLeather)" filter="url(#fGrain)"/>
      <path d="M23 16c4 3 14 3 18 0 1 6 4 8 7 10-3 6-3 12-1 18-6-1-10 2-15 3-6-1-10-4-15-3 2-6 2-12-1-18 3-2 6-4 7-10z" fill="none" stroke="#5a3016" stroke-width="1.2" stroke-dasharray="2 2.5" opacity=".7"/>
      <path d="M26 26c4 2 8 2 12 0M27 34c3 1.5 7 1.5 10 0" stroke="#7a4420" stroke-width="1.4" fill="none" opacity=".6"/>`,
    berries: `<ellipse cx="32" cy="56" rx="18" ry="3" fill="#000" opacity=".3"/>
      <path d="M33 8c8 0 14 5 15 11-8 1-13-4-15-11z" fill="url(#lgLeaf)"/><path d="M33 9v12" stroke="#2a4a14" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="22" cy="34" r="11" fill="url(#rgBerry)"/><circle cx="42" cy="33" r="11" fill="url(#rgBerry)"/><circle cx="32" cy="47" r="11" fill="url(#rgBerry)"/>
      <g fill="#fff" opacity=".85"><ellipse cx="18" cy="29" rx="3" ry="2"/><ellipse cx="38" cy="28" rx="3" ry="2"/><ellipse cx="28" cy="42" rx="3" ry="2"/></g>`,
    leaves: `<ellipse cx="32" cy="55" rx="20" ry="3" fill="#000" opacity=".25"/>
      <path d="M10 52C10 26 28 12 54 9c0 26-14 43-44 43z" fill="url(#lgLeaf)"/>
      <path d="M12 50C22 38 34 26 48 15" stroke="#1f3d0c" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".8"/>
      <path d="M22 40l-3-9M29 33l-2-9M36 26l-1-8M25 37l11 1M32 30l10-1M39 23l8 0" stroke="#1f3d0c" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>
      <path d="M16 46c6-14 18-26 34-33" stroke="#e8f8b0" stroke-width="1.6" fill="none" opacity=".35" stroke-linecap="round"/>`,
    ore: oreRock('lgIronOre', '<circle cx="22" cy="26" r="1.2"/><circle cx="40" cy="32" r="1"/>'),
    silver: oreRock('lgSilver', '<circle cx="22" cy="26" r="1.6"/><circle cx="40" cy="32" r="1.4"/><circle cx="26" cy="41" r="1.2"/>',
      '<path d="M50 10l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#fff"/>'),
    starsilver: `<g filter="url(#fGlow)">${oreRock('lgStar', '<circle cx="22" cy="26" r="1.6"/><circle cx="40" cy="32" r="1.4"/>')}</g>
      <path d="M52 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#e6d8ff"/><path d="M10 14l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#bfe8ff"/>`,
    coal: `<ellipse cx="32" cy="54" rx="20" ry="3.5" fill="#000" opacity=".35"/>
      <path d="M12 42 18 20 36 12 52 24 52 43 36 54 18 51Z" fill="url(#rgCoal)"/>
      <path d="M36 12 52 24 52 43 38 33Z" fill="#000" opacity=".35"/><path d="M18 20 36 12 38 33 24 36Z" fill="#8fa4c2" opacity=".18"/>
      <path d="M24 22l10-4M42 26l6 4" stroke="#b9cbe6" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>`,
    gravel: `<ellipse cx="32" cy="55" rx="22" ry="3" fill="#000" opacity=".25"/>
      <g filter="url(#fGrain)"><ellipse cx="21" cy="42" rx="10" ry="7.5" fill="#9b8d74"/><ellipse cx="41" cy="44" rx="11" ry="8" fill="#857860"/>
      <ellipse cx="31" cy="28" rx="9" ry="7" fill="#ad9f84"/><ellipse cx="47" cy="27" rx="6" ry="4.6" fill="#958870"/><ellipse cx="16" cy="27" rx="5" ry="4" fill="#82765e"/></g>
      <path d="M26 25c3-2 7-2 9 0M15 39c3-2 7-2 9 0M36 41c3-2 7-2 9 0" stroke="#efe3c8" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".7"/>`,
    bones: `<ellipse cx="32" cy="55" rx="20" ry="3" fill="#000" opacity=".3"/>
      <g fill="#ece4cf" stroke="#9a8f78" stroke-width="1"><g transform="rotate(38 32 32)"><rect x="15" y="29" width="34" height="6.5" rx="3"/><circle cx="15" cy="28" r="4.8"/><circle cx="15" cy="36.5" r="4.8"/><circle cx="49" cy="28" r="4.8"/><circle cx="49" cy="36.5" r="4.8"/></g>
      <g transform="rotate(-38 32 32)"><rect x="15" y="29" width="34" height="6.5" rx="3"/><circle cx="15" cy="28" r="4.8"/><circle cx="15" cy="36.5" r="4.8"/><circle cx="49" cy="28" r="4.8"/><circle cx="49" cy="36.5" r="4.8"/></g></g>`,
    gold: `<ellipse cx="32" cy="53" rx="22" ry="4" fill="#000" opacity=".35"/>
      <path d="M9 40c-3-7 2-14 9-15 1-8 10-13 18-10 6-5 16-2 18 6 7 2 9 10 5 16 2 7-4 12-11 11-4 5-13 6-18 2-8 3-17 0-19-6-3-1-3-3-2-4z" fill="url(#lgGold)" stroke="#7a5404" stroke-width="1"/>
      <path d="M18 30c2-5 8-7 12-5M36 20c5-1 9 2 10 6" stroke="#fffbe0" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".9"/>
      <g fill="#7a5404" opacity=".45"><circle cx="26" cy="40" r="2"/><circle cx="42" cy="38" r="1.6"/><circle cx="34" cy="46" r="1.4"/></g>
      <circle cx="30" cy="29" r="1.8" fill="#fff"/>`,
    water: `<ellipse cx="32" cy="58" rx="16" ry="3" fill="#0a2a4a" opacity=".35"/>
      <path d="M32 5C24 19 14 30 14 41a18 18 0 0 0 36 0C50 30 40 19 32 5z" fill="url(#rgWater)" stroke="#0d4a7a" stroke-width="1"/>
      <path d="M21 39c0-7 4-12 8-15" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".85"/>
      <ellipse cx="38" cy="47" rx="5" ry="2.5" fill="#bfeaff" opacity=".45"/>`,
    fish: `<ellipse cx="32" cy="50" rx="22" ry="3" fill="#000" opacity=".25"/>
      <path d="M6 32c8-13 25-17 37-8l11-9v34l-11-9c-12 9-29 5-37-8z" fill="url(#lgFish)" stroke="#2c4a62" stroke-width="1"/>
      <g fill="none" stroke="#4a6a86" stroke-width="1" opacity=".55"><path d="M24 25q3 3 0 6M30 24q3 3 0 6M36 25q3 3 0 6M27 31q3 3 0 6M33 31q3 3 0 6"/></g>
      <path d="M22 21c3 6 3 16 0 22" stroke="#ffffff" stroke-width="1.6" fill="none" opacity=".7"/>
      <circle cx="15" cy="29" r="3.2" fill="#fff"/><circle cx="15.6" cy="29.4" r="1.8" fill="#111"/>`,
    driftwood: `<ellipse cx="32" cy="52" rx="24" ry="3" fill="#000" opacity=".25"/>
      <path d="M5 40c8-10 20-12 32-14 9-2 16-6 20-10l3 6c-6 6-14 9-22 11-11 3-21 7-29 14z" fill="url(#lgDrift)" filter="url(#fGrain)"/>
      <path d="M8 44c10-8 22-10 32-12M40 22l8-8M24 30l-4-8" stroke="#6e6556" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`,
    sand: `<ellipse cx="32" cy="54" rx="24" ry="4" fill="#000" opacity=".25"/>
      <g filter="url(#fGrain)"><path d="M6 50c4-12 14-18 26-18s22 6 26 18c-8 4-44 4-52 0z" fill="#d8c08a"/></g>
      <path d="M12 46c6-3 12-3 18 0M30 42c6-3 12-3 18 0M18 52c6-2 12-2 18 0" stroke="#a88a5a" stroke-width="1" fill="none" opacity=".7"/>
      <path d="M26 38c0-8 4-14 10-14s10 6 10 14c-4 2-16 2-20 0z" fill="#efe2c8" stroke="#8a7458" stroke-width="1"/>
      <path d="M36 24v14M31 26l1 12M41 26l-1 12M28 30l2 8M44 30l-2 8" stroke="#a8906a" stroke-width=".8"/><path d="M33 22h6l-1 3h-4z" fill="#d8c8a8" stroke="#8a7458" stroke-width=".7"/>
      <g fill="#8a7050"><circle cx="16" cy="44" r=".9"/><circle cx="50" cy="46" r="1"/><circle cx="22" cy="48" r=".7"/></g>`,
    seaweed: `<ellipse cx="32" cy="58" rx="18" ry="3" fill="#000" opacity=".3"/>
      <path d="M30 58C26 46 34 38 28 26S30 10 32 6" fill="none" stroke="#3a4a18" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M28 44c-10-2-16-8-18-16 8 2 14 6 18 12zM31 34c8-4 12-10 13-18-7 4-11 9-13 15zM29 22c-6-4-9-9-9-15 5 3 8 7 9 12z" fill="#6a7a2a" stroke="#2e3a10" stroke-width="1"/>
      <path d="M36 58c4-10 0-18 6-26s2-14 4-18" fill="none" stroke="#3a4a18" stroke-width="2" stroke-linecap="round"/>
      <path d="M40 40c8 0 13-4 15-10-7 0-12 4-15 9zM43 26c-6-2-9-6-10-12 5 2 8 6 10 11z" fill="#7a8a32" stroke="#2e3a10" stroke-width="1"/>
      <g fill="#a8a040" stroke="#4a4a14" stroke-width=".6"><circle cx="30" cy="36" r="2.4"/><circle cx="33" cy="20" r="2"/><circle cx="41" cy="33" r="2"/></g>`,
    star: `<g filter="url(#fGlow)"><path d="M32 7l7 14.4 15.8 2.2-11.5 11 2.8 15.7L32 42.8 17.9 50.3l2.8-15.7L9.2 23.6 25 21.4z" fill="#fff" stroke="#fff6c0" stroke-width="2" stroke-linejoin="round"/></g>`,
    charcoal: `<ellipse cx="32" cy="54" rx="20" ry="3" fill="#000" opacity=".35"/><path d="M12 42 16 24 30 16 48 20 54 38 40 50 20 50Z" fill="url(#rgCoal)"/>
      <path d="M20 30l8 6 6-4 8 6M24 42l6-4" stroke="#ff6a2a" stroke-width="1.6" fill="none" opacity=".85"/>`,
    steel: `<ellipse cx="32" cy="52" rx="24" ry="3.5" fill="#000" opacity=".35"/><path d="M8 40l8-16h32l8 16z" fill="url(#lgSteel)" stroke="#4a5560" stroke-width="1"/>
      <path d="M16 24h32l8 16H8z" fill="none"/><path d="M8 40h48v6H8z" fill="#7d8896"/><path d="M18 28h20" stroke="#fff" stroke-width="2" opacity=".8"/>`,
  };
  TILES.pearl = `<ellipse cx="32" cy="54" rx="22" ry="3.5" fill="#000" opacity=".3"/>
      <path d="M6 40c2-14 14-24 26-24s24 10 26 24c-8 8-44 8-52 0z" fill="url(#lgShell)" stroke="#5e5446" stroke-width="1"/>
      <g stroke="#7a6e5c" stroke-width="1.1" fill="none" opacity=".6"><path d="M32 18v26M20 22l6 22M44 22l-6 22M12 32l12 12M52 32 40 44"/></g>
      <path d="M10 42c6 6 38 6 44 0-4 10-40 10-44 0z" fill="#3a3028"/>
      <circle cx="32" cy="41" r="8.5" fill="url(#rgPearl)" filter="url(#fGlow)"/><circle cx="29" cy="38" r="2.4" fill="#fff" opacity=".9"/>`;
  TILES.coral = `<ellipse cx="32" cy="56" rx="18" ry="3" fill="#000" opacity=".3"/>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M32 56V36l-10-12-2-12M32 40l10-12 2-14M22 24l-8-4M42 28l10-4M32 36v-14" stroke="#8a2a3a" stroke-width="7"/>
      <path d="M32 56V36l-10-12-2-12M32 40l10-12 2-14M22 24l-8-4M42 28l10-4M32 36v-14" stroke="url(#lgCoral)" stroke-width="5"/></g>
      <g fill="#ffd9de" opacity=".8"><circle cx="20" cy="13" r="1.5"/><circle cx="44" cy="15" r="1.5"/><circle cx="14" cy="20" r="1.4"/><circle cx="52" cy="24" r="1.4"/><circle cx="32" cy="23" r="1.4"/></g>`;
  // Gems: a cut stone sitting in rough rock.
  const gem = g => `<ellipse cx="32" cy="54" rx="20" ry="3.5" fill="#000" opacity=".35"/>
      <path d="M8 50 14 36 26 32 40 33 52 38 56 50z" fill="url(#rgRock)"/>
      <g filter="url(#fGlow)"><path d="M18 24 26 12h12l8 12-14 22z" fill="url(#${g})" stroke="#000" stroke-opacity=".45" stroke-width="1.2"/></g>
      <path d="M18 24h28M26 12l-2 12 8 22 8-22-2-12M24 24l8-12 8 12" stroke="#fff" stroke-opacity=".45" stroke-width="1" fill="none"/>
      <path d="M27 15l-3 6" stroke="#fff" stroke-width="2" opacity=".8" stroke-linecap="round"/>`;
  TILES.emerald = gem('lgEmerald'); TILES.sapphire = gem('lgSapphire'); TILES.ruby = gem('lgRuby');
  TILES.goldbar = `<ellipse cx="32" cy="52" rx="24" ry="3.5" fill="#000" opacity=".35"/><path d="M8 42l8-16h32l8 16z" fill="url(#lgGold)" stroke="#7a5a10" stroke-width="1"/>
      <path d="M8 42h48v6H8z" fill="#b8860b"/><path d="M18 30h20" stroke="#fff6c4" stroke-width="2" opacity=".9"/><path d="M24 36h16" stroke="#7a5a10" stroke-width="1" opacity=".5"/>`;
  // Bars & processed materials
  const bar = (g, edge, shine) => `<ellipse cx="32" cy="52" rx="24" ry="3.5" fill="#000" opacity=".35"/><path d="M8 42l8-16h32l8 16z" fill="url(#${g})" stroke="${edge}" stroke-width="1"/>
      <path d="M8 42h48v6H8z" fill="${edge}"/><path d="M18 30h20" stroke="${shine}" stroke-width="2" opacity=".85"/>`;
  TILES.ironbar = bar('lgIron', '#2f353d', '#c9d1da');
  TILES.silverbar = bar('lgSilver', '#5a6672', '#ffffff');
  TILES.leather = `<ellipse cx="32" cy="54" rx="22" ry="3" fill="#000" opacity=".3"/><path d="M10 20c8-4 12 2 22-2s14-4 22 2c-2 8 2 16-2 26-8 4-14-2-22 2s-14 2-20-2c-4-10 2-18 0-26z" fill="url(#rgLeather)" stroke="#5a3414" stroke-width="1.2"/>
      <path d="M14 24c6 3 30 3 36 0M16 44c8 3 26 3 32 0" stroke="#5a3414" stroke-width="1" stroke-dasharray="2 2" fill="none" opacity=".7"/>`;
  TILES.scrapiron = `<ellipse cx="32" cy="54" rx="22" ry="3" fill="#000" opacity=".3"/><path d="M12 40l10-14 8 6-6 14z" fill="url(#lgIron)" stroke="#2f353d"/><path d="M30 46l6-20 14 4-4 16z" fill="#8a6a50" stroke="#4a3020"/>
      <circle cx="44" cy="20" r="7" fill="none" stroke="#6e767f" stroke-width="3"/><path d="M20 22l14-8" stroke="#5d6672" stroke-width="3" stroke-linecap="round"/><g fill="#a0522d" opacity=".7"><circle cx="38" cy="36" r="1.5"/><circle cx="18" cy="34" r="1.2"/></g>`;
  TILES.shell = `<ellipse cx="32" cy="54" rx="22" ry="3" fill="#000" opacity=".3"/><path d="M8 44c0-18 12-30 24-30s24 12 24 30z" fill="#e0603a" stroke="#7a2a14" stroke-width="1.4"/>
      <path d="M32 14v30M20 18l6 26M44 18l-6 26M12 30l12 14M52 30 40 44" stroke="#7a2a14" stroke-width="1.1" opacity=".7"/><path d="M14 40c6-14 14-20 18-22" stroke="#ffc0a0" stroke-width="2" fill="none" opacity=".6"/>`;
  TILES.starbar = bar('lgStar', '#3a2a7a', '#f3e8ff');
  TILES.dragonscale = `<ellipse cx="32" cy="54" rx="20" ry="3" fill="#000" opacity=".3"/><path d="M32 8c12 8 20 18 20 30 0 9-9 15-20 15S12 47 12 38c0-12 8-22 20-30z" fill="#8e1e14" stroke="#3a0a06" stroke-width="1.4"/>
      <path d="M32 14c8 7 13 15 13 24M20 30c6 6 18 6 24 0M18 40c8 5 20 5 28 0" stroke="#e0603a" stroke-width="1.4" fill="none" opacity=".8"/><path d="M26 18c-4 6-6 12-6 18" stroke="#ffc08a" stroke-width="2" fill="none" opacity=".6"/>`;
  // A wooden water barrel: curved oak staves, iron hoops, a spigot dripping water.
  TILES.barrel = `<defs><linearGradient id="tBarrel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3414"/><stop offset=".3" stop-color="#b07a44"/><stop offset=".55" stop-color="#c98f52"/><stop offset="1" stop-color="#4a2a10"/></linearGradient></defs>
      <ellipse cx="32" cy="58" rx="20" ry="3.5" fill="#000" opacity=".35"/>
      <path d="M17 10c-4 7-6 14-6 22s2 15 6 22h30c4-7 6-14 6-22s-2-15-6-22z" fill="url(#tBarrel)" stroke="#2e1a08" stroke-width="1.3"/>
      <g stroke="#3a2210" stroke-width=".9" opacity=".7" fill="none"><path d="M24 10c-2 7-3 14-3 22s1 15 3 22M32 10v44M40 10c2 7 3 14 3 22s-1 15-3 22"/></g>
      <ellipse cx="32" cy="10" rx="15" ry="4" fill="#8a5a2c" stroke="#2e1a08" stroke-width="1.2"/>
      <ellipse cx="32" cy="10" rx="11" ry="2.6" fill="#3a6a8a"/><path d="M25 9.6q4-1.4 8 0" stroke="#bfe6ff" stroke-width="1" fill="none"/>
      <g fill="none" stroke="#3a3e44" stroke-width="2.6"><path d="M14.6 17c11 2.6 23.8 2.6 34.8 0M12.2 32c13 2.4 26.6 2.4 39.6 0M14.6 47c11 2.6 23.8 2.6 34.8 0"/></g>
      <g fill="none" stroke="#9aa3ad" stroke-width=".8" opacity=".8"><path d="M16 16.4c10 2.2 22 2.2 32 0M13.6 31.4c12 2.2 24.8 2.2 36.8 0M16 46.4c10 2.2 22 2.2 32 0"/></g>
      <path d="M22 14c-2 6-3 12-3 18" stroke="#f0c890" stroke-width="2" opacity=".45" fill="none" stroke-linecap="round"/>
      <path d="M44 38h7v3h-5v3h-2z" fill="#7a5a3a" stroke="#2e1a08" stroke-width=".8"/>
      <path d="M48 46c-1.6 2.4-1.6 4 0 4.6 1.6-.6 1.6-2.2 0-4.6z" fill="#5fb0e0" stroke="#1f5c86" stroke-width=".5"/>`;
  // ---------- finds: hand-drawn, no emoji ----------
  // A hidden cache: a small iron-bound crate spilling supplies.
  TILES.cache = `<ellipse cx="32" cy="56" rx="22" ry="3.5" fill="#000" opacity=".35"/>
      <path d="M12 26h40v26H12z" fill="#9a6a3a" stroke="#2e1a08" stroke-width="1.3"/><path d="M12 34h40M12 44h40" stroke="#5a3414" stroke-width="1.2"/>
      <path d="M12 26l6-8h40l-6 8z" fill="#b8844c" stroke="#2e1a08" stroke-width="1.2"/><path d="M52 26l6-8v26l-6 8z" fill="#6e4422" stroke="#2e1a08" stroke-width="1.2"/>
      <path d="M16 26v26M48 26v26" stroke="#4a4e57" stroke-width="2.4"/><g fill="#9aa3ad"><circle cx="16" cy="30" r="1"/><circle cx="16" cy="48" r="1"/><circle cx="48" cy="30" r="1"/><circle cx="48" cy="48" r="1"/></g>
      <path d="M24 18c2-6 8-8 12-4 2-4 8-4 10 0" fill="#d8b878" stroke="#5a3a14" stroke-width="1"/><path d="M28 14l4-6 3 5z" fill="#8a9097" stroke="#2e1a08" stroke-width=".8"/>`;
  // A wicker basket of bread and berries.
  TILES.basket = `<ellipse cx="32" cy="57" rx="22" ry="3.5" fill="#000" opacity=".35"/>
      <path d="M16 30c0-14 32-14 32 0" fill="none" stroke="#7a5428" stroke-width="3"/><path d="M16 30c0-14 32-14 32 0" fill="none" stroke="#c99a5c" stroke-width="1.4"/>
      <circle cx="24" cy="28" r="4.5" fill="url(#rgBerry)" stroke="#25103f" stroke-width=".6"/><circle cx="30" cy="25" r="4" fill="url(#rgBerry)" stroke="#25103f" stroke-width=".6"/>
      <path d="M33 30c0-8 14-8 14 0z" fill="#d89a48" stroke="#7a4a1c" stroke-width="1"/><path d="M37 26l2 2M41 25l2 2" stroke="#7a4a1c" stroke-width=".8"/>
      <path d="M10 30h44l-6 24H16z" fill="#b8844c" stroke="#4a2a10" stroke-width="1.3"/>
      <g stroke="#7a5428" stroke-width="1.1" fill="none"><path d="M12 36h40M14 42h36M15 48h34"/><path d="M18 30l2 24M26 30l1 24M34 30v24M42 30l-1 24M50 30l-2 24" opacity=".7"/></g>
      <path d="M10 30h44" stroke="#e2b77c" stroke-width="2"/>`;
  // A pocket of iron ore: a split rock with rusty ore inside.
  TILES.orepocket = `<ellipse cx="32" cy="56" rx="23" ry="3.5" fill="#000" opacity=".35"/>
      <path d="M8 48 12 26 26 16 30 30 22 50z" fill="url(#rgRock)" stroke="#1e1a16" stroke-width="1.1"/>
      <path d="M34 16 50 22 56 44 44 52 34 32z" fill="url(#rgRock)" stroke="#1e1a16" stroke-width="1.1"/>
      <path d="M26 16l4 14-8 20 12 2 10-20-10-16z" fill="#3a2a22"/>
      <g fill="url(#lgIronOre)" stroke="#5a2a0a" stroke-width=".8"><path d="M27 24l6-2 3 5-5 4z"/><path d="M25 36l7-2 3 6-6 3z"/><path d="M33 44l5-1 2 4-5 2z"/></g>
      <g fill="#ffe0b0" opacity=".9"><circle cx="30" cy="25" r="1"/><circle cx="29" cy="37" r="1"/></g>`;
  // A coal seam: black, glinting layers in grey rock.
  TILES.coalseam = `<ellipse cx="32" cy="56" rx="23" ry="3.5" fill="#000" opacity=".35"/>
      <path d="M8 50 10 24 24 12 46 14 56 30 52 50z" fill="url(#rgRock)" stroke="#1e1a16" stroke-width="1.1"/>
      <path d="M10 30c10-4 20 2 30-2s12-2 16 0l1 6c-6 0-10 2-16 4-10 4-22-2-31 2z" fill="#16171b" stroke="#000" stroke-width=".8"/>
      <path d="M9 42c12-3 22 1 32-1s12 0 14 1l-1 5c-4-1-8 0-14 1-10 2-20-2-31 0z" fill="#1c1d22" stroke="#000" stroke-width=".8"/>
      <g fill="#8a94a8"><circle cx="20" cy="31" r="1"/><circle cx="36" cy="30" r="1.1"/><circle cx="46" cy="32" r=".9"/><circle cx="28" cy="44" r="1"/><circle cx="44" cy="43" r=".9"/></g>`;
  // A torn scrap of map: parchment, a dotted trail and a red X.
  TILES.mapscrap = `<ellipse cx="32" cy="56" rx="22" ry="3" fill="#000" opacity=".3"/>
      <path d="M10 14l14-2 4 4 10-3 16 3-2 12 3 8-4 14-12-2-6 4-14-3-8 2 2-14-3-9z" fill="#ead6a6" stroke="#5a4020" stroke-width="1.2"/>
      <path d="M10 14l14-2 4 4" fill="none" stroke="#a0804a" stroke-width="2" opacity=".5"/>
      <path d="M16 44c6-4 6-12 14-14s10-8 16-10" fill="none" stroke="#7a4a2a" stroke-width="1.4" stroke-dasharray="2.4 2.4"/>
      <path d="M43 17l6 6M49 17l-6 6" stroke="#a0281a" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M18 22l3-5 3 5zM22 24l3-5 3 5z" fill="#c8b890" stroke="#5a4020" stroke-width=".7"/><path d="M34 40q3-2 6 0t6 0" fill="none" stroke="#4a7a8a" stroke-width="1"/>`;
  // A relic shard: a glowing crystal splinter in a broken gold setting.
  // A dwarf rune fragment: a broken piece of carved stone tablet, runes faintly glowing.
  TILES.runescrap = `<defs>
        <linearGradient id="tRune" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8b2a6"/><stop offset=".55" stop-color="#8a847a"/><stop offset="1" stop-color="#5a554e"/></linearGradient>
        <linearGradient id="tRuneEdge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a655c"/><stop offset="1" stop-color="#3a3630"/></linearGradient></defs>
      <ellipse cx="32" cy="57" rx="22" ry="3.2" fill="#000" opacity=".35"/>
      <path d="M12 16l10-5 14 1 6 6-2 6 7 2 4 8-3 14-12 4-16-1-9-5-2-14z" fill="url(#tRuneEdge)" transform="translate(1.5 3)"/>
      <path d="M12 16l10-5 14 1 6 6-2 6 7 2 4 8-3 14-12 4-16-1-9-5-2-14z" fill="url(#tRune)" stroke="#3a3630" stroke-width="1.2" stroke-linejoin="round" filter="url(#fGrain)"/>
      <path d="M12 16l10-5 14 1" fill="none" stroke="#e2ddd2" stroke-width="1.4" opacity=".7" stroke-linecap="round"/>
      <path d="M42 18l-2 6 7 2" fill="none" stroke="#4a463e" stroke-width="1" opacity=".8"/><path d="M30 46l3 5M46 38l4 1" stroke="#5a554e" stroke-width=".8" opacity=".7"/>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <g stroke="#2a2620" stroke-width="2.6"><path d="M19 21v17M19 24l6-4M19 30l6-4"/><path d="M31 21v17M31 21l5 4-5 4 6 9"/><path d="M42 31l5 4-5 4-5-4z M37 43l5-4M47 43l-5-4"/></g>
        <g stroke="#d8d2c6" stroke-width=".9" opacity=".75" transform="translate(.9 1.1)"><path d="M19 21v17M19 24l6-4M19 30l6-4"/><path d="M31 21v17M31 21l5 4-5 4 6 9"/><path d="M42 31l5 4-5 4-5-4z"/></g>
        <g stroke="#7fd4ff" stroke-width="1" opacity=".5" filter="url(#fGlow)"><path d="M19 21v17M19 24l6-4M19 30l6-4"/><path d="M31 21v17M31 21l5 4-5 4 6 9"/><path d="M42 31l5 4-5 4-5-4z M37 43l5-4M47 43l-5-4"/></g>
      </g>
      <g fill="#4a463e" opacity=".5"><circle cx="24" cy="44" r=".8"/><circle cx="16" cy="40" r=".6"/><circle cx="38" cy="15" r=".7"/><circle cx="48" cy="46" r=".6"/></g>`;
  // A fragment of the Wayfarer's Chart: dark vellum, gold ink, stars and an unknown coast.
  TILES.chartfrag = `<defs><radialGradient id="tChart" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#4a3e6e"/><stop offset=".7" stop-color="#2a2244"/><stop offset="1" stop-color="#16122a"/></radialGradient></defs>
      <ellipse cx="32" cy="57" rx="22" ry="3" fill="#000" opacity=".35"/>
      <path d="M8 12l12-3 6 4 12-4 18 4-3 10 4 8-5 16-14-2-6 5-14-3-9 2 3-14-4-10z" fill="url(#tChart)" stroke="#c9a227" stroke-width="1.3"/>
      <g stroke="#e8c050" fill="none" stroke-width=".9" opacity=".9">
        <circle cx="22" cy="28" r="9"/><path d="M22 17v22M11 28h22M15 21l14 14M29 21 15 35" stroke-width=".5"/>
        <path d="M34 40c4-6 10-4 12-10s6-6 8-4" stroke-width="1.2"/><path d="M36 44q4-3 8 0t8 0" stroke-width=".7" opacity=".7"/></g>
      <path d="M22 18l2 7 6 3-6 3-2 7-2-7-6-3 6-3z" fill="#ffd86a"/>
      <g fill="#fff6c4" filter="url(#fGlow)"><circle cx="42" cy="16" r="1.4"/><circle cx="48" cy="22" r="1"/><circle cx="38" cy="24" r=".9"/><circle cx="12" cy="44" r="1"/></g>
      <path d="M42 16l6 6-10 2" stroke="#fff6c4" stroke-width=".5" fill="none" opacity=".7"/>`;
  TILES.relicshard = `<ellipse cx="32" cy="57" rx="18" ry="3" fill="#000" opacity=".3"/>
      <g filter="url(#fGlow)"><path d="M32 6l10 18-4 26-6 6-6-6-4-26z" fill="url(#lgStar)" stroke="#2a1a5a" stroke-width="1.2"/></g>
      <path d="M32 6v50M22 24h20M32 6l-4 44M32 6l6 44" stroke="#fff" stroke-width=".7" opacity=".55" fill="none"/>
      <path d="M20 44c4 6 8 8 12 8s8-2 12-8l-2-2c-4 4-6 6-10 6s-6-2-10-6z" fill="url(#lgGold)" stroke="#6a4a08" stroke-width="1"/>
      <path d="M44 42l4-3 1 4M20 42l-4-3-1 4" stroke="#6a4a08" stroke-width="1" fill="url(#lgGold)"/><circle cx="32" cy="50" r="1.6" fill="#e0324b"/>`;
  // ---------- Golden Fields ----------
  TILES.wheat = `<ellipse cx="32" cy="58" rx="16" ry="3" fill="#000" opacity=".3"/>
      <g stroke="#8a6a1a" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M32 58V20M26 58l2-30M38 58l-2-30"/></g>
      ${[[32, 10], [24, 16], [40, 16]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 5, 10, 15].map(d => `<ellipse cx="-2.6" cy="${d}" rx="2.8" ry="4.2" fill="#e8c050" stroke="#9a7418" stroke-width=".7" transform="rotate(-24 -2.6 ${d})"/><ellipse cx="2.6" cy="${d}" rx="2.8" ry="4.2" fill="#d8a838" stroke="#9a7418" stroke-width=".7" transform="rotate(24 2.6 ${d})"/>`).join('')}<path d="M0 -4v-6" stroke="#c8a040" stroke-width=".8"/></g>`).join('')}
      <path d="M24 44h16" stroke="#7a4a1a" stroke-width="3"/>`;
  // ---- Harvest Fair tiles: bright and festive ----
  TILES.candyapple = `<ellipse cx="32" cy="57" rx="15" ry="3" fill="#000" opacity=".3"/><path d="M32 22V6" stroke="#c9a46a" stroke-width="3" stroke-linecap="round"/>
    <path d="M32 22c-14-6-22 4-20 16s10 18 20 16c10 2 18-4 20-16s-6-22-20-16z" fill="#d6283a" stroke="#2b1b0d" stroke-width="1.6"/>
    <path d="M14 42q18 8 36 0l-2 6q-16 7-32 0z" fill="#8e1420" opacity=".55"/><path d="M20 30q2-6 8-7" stroke="#fff" stroke-width="2.4" opacity=".7" fill="none" stroke-linecap="round"/>`;
  TILES.balloon = `<ellipse cx="32" cy="58" rx="9" ry="2.5" fill="#000" opacity=".25"/><path d="M32 44q-3 6 1 10t-1 4" stroke="#2b1b0d" stroke-width="1" fill="none"/>
    <path d="M32 6c11 0 18 8 18 18 0 11-9 20-18 20S14 35 14 24c0-10 7-18 18-18z" fill="#2f8fd8" stroke="#2b1b0d" stroke-width="1.6"/><path d="M29 44h6l-3 4z" fill="#2f8fd8" stroke="#2b1b0d" stroke-width="1"/>
    <path d="M22 16q4-5 10-5" stroke="#fff" stroke-width="3" opacity=".7" fill="none" stroke-linecap="round"/>`;
  TILES.pinwheel = `<path d="M32 32v26" stroke="#8a5a30" stroke-width="3" stroke-linecap="round"/>
    <path d="M32 32L32 8q14 4 0 24z" fill="#f3d36a" stroke="#2b1b0d" stroke-width="1.3"/><path d="M32 32L56 32q-4 14-24 0z" fill="#e05a8a" stroke="#2b1b0d" stroke-width="1.3"/>
    <path d="M32 32L32 56q-14-4 0-24z" fill="#4ab36a" stroke="#2b1b0d" stroke-width="1.3"/><path d="M32 32L8 32q4-14 24 0z" fill="#3d7bff" stroke="#2b1b0d" stroke-width="1.3"/>
    <circle cx="32" cy="32" r="3.5" fill="#fff" stroke="#2b1b0d" stroke-width="1.2"/>`;
  TILES.popcorn = `<ellipse cx="32" cy="58" rx="14" ry="3" fill="#000" opacity=".3"/><path d="M18 26h28l-4 30H22z" fill="#fff" stroke="#2b1b0d" stroke-width="1.5"/>
    <path d="M23 26l2 30M30 26l1 30M37 26l-1 30M43 26l-2 30" stroke="#d6283a" stroke-width="3"/>
    <g fill="#fff6d0" stroke="#2b1b0d" stroke-width="1"><circle cx="21" cy="23" r="5"/><circle cx="29" cy="18" r="5.5"/><circle cx="37" cy="19" r="5"/><circle cx="44" cy="24" r="4.5"/><circle cx="32" cy="25" r="4.5"/></g>
    <circle cx="28" cy="16" r="1.5" fill="#f3c34a"/><circle cx="38" cy="18" r="1.4" fill="#f3c34a"/>`;
  TILES.ribbon = `<ellipse cx="32" cy="57" rx="13" ry="3" fill="#000" opacity=".3"/>
    <path d="M32 30L12 20q-4 10 0 20z" fill="#8e44ad" stroke="#2b1b0d" stroke-width="1.4"/><path d="M32 30l20-10q4 10 0 20z" fill="#8e44ad" stroke="#2b1b0d" stroke-width="1.4"/>
    <path d="M30 32l-8 22 6-3 3 6 3-24zM34 32l8 22-6-3-3 6-3-24z" fill="#a95fd0" stroke="#2b1b0d" stroke-width="1.2"/>
    <circle cx="32" cy="30" r="5" fill="#c37ce6" stroke="#2b1b0d" stroke-width="1.4"/><path d="M15 24q4 2 5 8" stroke="#fff" stroke-width="1.6" opacity=".5" fill="none"/>`;
  TILES.fairtoken = `<ellipse cx="32" cy="57" rx="15" ry="3" fill="#000" opacity=".3"/><circle cx="32" cy="30" r="21" fill="#f3c34a" stroke="#6b4a10" stroke-width="2"/>
    <circle cx="32" cy="30" r="16" fill="none" stroke="#b8860b" stroke-width="1.4" stroke-dasharray="2 2"/>
    <path d="M32 17l3.8 8 8.7 1.1-6.4 6 1.7 8.6-7.8-4.3-7.8 4.3 1.7-8.6-6.4-6 8.7-1.1z" fill="#fff6c8" stroke="#6b4a10" stroke-width="1.2"/>`;
  TILES.apple = `<ellipse cx="32" cy="57" rx="17" ry="3" fill="#000" opacity=".3"/>
      <path d="M32 18c-6-6-20-4-20 12 0 14 10 24 20 24s20-10 20-24c0-16-14-18-20-12z" fill="#b8302a" stroke="#5a1410" stroke-width="1.2"/>
      <path d="M20 26c2-6 8-8 12-6" stroke="#ff9a8a" stroke-width="2.4" fill="none" opacity=".6" stroke-linecap="round"/><path d="M40 40c4-4 5-10 4-14" stroke="#7a1a14" stroke-width="2" fill="none" opacity=".5"/>
      <path d="M32 19c0-6 2-10 5-12" stroke="#5a3414" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M35 12c6-4 12-2 14 2-6 2-11 1-14-2z" fill="#5a8a2c" stroke="#2c4a1c" stroke-width=".8"/>`;
  TILES.hay = `<ellipse cx="32" cy="56" rx="22" ry="3.5" fill="#000" opacity=".3"/><path d="M8 54c4-18 12-30 24-30s20 12 24 30z" fill="#c8a85a" stroke="#7a6024" stroke-width="1"/>
      <g stroke="#9a7a30" stroke-width="1" fill="none" opacity=".8"><path d="M14 52l8-20M22 54l6-24M32 54V26M42 54l-6-24M50 52l-8-20M18 40l10-6M46 40l-10-6"/></g>
      <g stroke="#e8d08a" stroke-width="1" fill="none" opacity=".7"><path d="M20 36l4-6M30 30l2-4M40 34l-2-6"/></g>`;
  TILES.clover = `<ellipse cx="32" cy="57" rx="18" ry="3" fill="#000" opacity=".25"/>
      <g fill="#4f8a3a" stroke="#24461c" stroke-width=".9">${[0, 120, 240].map(a => `<path d="M32 30c-8-10-18-4-12 4 4 4 10 2 12-4z" transform="rotate(${a} 32 30)"/>`).join('')}</g>
      <path d="M32 30c2 10 0 18-4 26" stroke="#3a6a2a" stroke-width="2" fill="none"/><circle cx="44" cy="44" r="4" fill="#e8b0d0" stroke="#8a4a7a" stroke-width=".7"/><circle cx="44" cy="44" r="1.4" fill="#fff"/>`;
  TILES.egg = `<ellipse cx="32" cy="57" rx="20" ry="3.5" fill="#000" opacity=".3"/><path d="M12 52c2-8 10-12 20-12s18 4 20 12z" fill="#c8a85a" stroke="#7a6024"/>
      <ellipse cx="25" cy="38" rx="8" ry="10.5" fill="#f4e8d4" stroke="#8a7a5a" stroke-width="1"/><ellipse cx="38" cy="40" rx="7.5" ry="10" fill="#e8c8a0" stroke="#8a6a4a" stroke-width="1"/>
      <path d="M21 32c1-3 3-4 5-4M35 34c1-3 3-4 5-4" stroke="#fff" stroke-width="1.6" opacity=".8" fill="none" stroke-linecap="round"/>`;
  TILES.meat = `<ellipse cx="32" cy="56" rx="22" ry="3.5" fill="#000" opacity=".3"/>
      <path d="M16 40c-6-10 2-24 16-24 12 0 18 10 14 20-2 6-8 10-14 12-6 2-12-2-16-8z" fill="#b8503a" stroke="#5a1a10" stroke-width="1.2"/>
      <path d="M22 26c6-4 14-4 18 2M20 36c6 2 12 0 18-4" stroke="#f0c8b0" stroke-width="2" fill="none" opacity=".7"/>
      <path d="M44 38l10 10" stroke="#efe6d0" stroke-width="5" stroke-linecap="round"/><circle cx="55" cy="47" r="3.6" fill="#efe6d0" stroke="#8a7a60"/><circle cx="51" cy="51" r="3.2" fill="#efe6d0" stroke="#8a7a60"/>`;
  TILES.sack = `<ellipse cx="32" cy="58" rx="18" ry="3" fill="#000" opacity=".3"/><path d="M18 56c-4-12-2-26 6-32h16c8 6 10 20 6 32z" fill="#c8a878" stroke="#5a4020" stroke-width="1.2" filter="url(#fGrain)"/>
      <path d="M24 24c-2-4 2-8 8-8s10 4 8 8" fill="none" stroke="#5a4020" stroke-width="2.4"/><path d="M28 14c-2-6 0-10 4-10 2 4 0 8-4 10zM34 14c2-6 6-8 8-6-2 4-4 6-8 6z" fill="#e8c050" stroke="#9a7418" stroke-width=".7"/>
      <path d="M26 40l12 0M28 44h8" stroke="#8a6a3a" stroke-width="1.4"/>`;

  // Finer foods
  TILES.mushroom = `<ellipse cx="32" cy="56" rx="22" ry="3.5" fill="#000" opacity=".3"/>
      <path d="M38 54c0-8 2-16 4-20h8c2 4 4 12 4 20z" fill="#efe2c8" stroke="#6a5a40" stroke-width="1"/><path d="M30 34c0-12 8-18 16-18s16 6 16 18z" fill="#a0522d" stroke="#4a2410" stroke-width="1.2"/>
      <path d="M33 30c2-6 7-10 13-10" stroke="#d88a5a" stroke-width="2" fill="none" opacity=".7"/><g fill="#f2dcc0"><circle cx="40" cy="25" r="1.6"/><circle cx="50" cy="27" r="1.3"/></g>
      <path d="M16 54c0-6 1-12 3-15h6c2 3 3 9 3 15z" fill="#efe2c8" stroke="#6a5a40" stroke-width="1"/><path d="M10 40c0-9 6-14 12-14s12 5 12 14z" fill="#b8652f" stroke="#4a2410" stroke-width="1.2"/>
      <path d="M14 52c4-2 8 0 10-1M40 52c4-2 8 0 10-1" stroke="#5a8a3a" stroke-width="2" stroke-linecap="round"/>`;
  TILES.honey = `<ellipse cx="32" cy="57" rx="22" ry="3.5" fill="#000" opacity=".3"/>
      <g stroke="#7a4a08" stroke-width="1.3" fill="url(#lgGold)"><path d="M20 14l8-4 8 4v9l-8 4-8-4z"/><path d="M36 14l8-4 8 4v9l-8 4-8-4z"/><path d="M12 27l8-4 8 4v9l-8 4-8-4z"/><path d="M28 27l8-4 8 4v9l-8 4-8-4z"/><path d="M44 27l8-4 8 4v9l-8 4-8-4z"/><path d="M20 40l8-4 8 4v9l-8 4-8-4z"/><path d="M36 40l8-4 8 4v9l-8 4-8-4z"/></g>
      <path d="M30 51c-1 3-1 6 1 7 2-1 2-4 1-7z" fill="#e0a020" stroke="#7a4a08" stroke-width=".7"/><path d="M24 17l3-2" stroke="#fff6c4" stroke-width="1.6" opacity=".8"/>`;
  const finFish = (grad, edge, extra = '') => `<ellipse cx="32" cy="50" rx="22" ry="3" fill="#000" opacity=".25"/>
      <path d="M6 32c8-13 25-17 37-8l11-9v34l-11-9c-12 9-29 5-37-8z" fill="url(#${grad})" stroke="${edge}" stroke-width="1.1"/>
      <path d="M22 21c3 6 3 16 0 22" stroke="#fff" stroke-width="1.4" fill="none" opacity=".6"/><path d="M26 24c6-6 12-6 16-2l-4 2z" fill="${edge}" opacity=".6"/>
      <circle cx="15" cy="29" r="3.2" fill="#fff"/><circle cx="15.6" cy="29.4" r="1.8" fill="#111"/>${extra}`;
  TILES.salmon = finFish('lgSalmon', '#7a3a3a', '<g fill="#5a2a3a" opacity=".55"><circle cx="30" cy="27" r="1.2"/><circle cx="36" cy="30" r="1.2"/><circle cx="33" cy="35" r="1.1"/><circle cx="40" cy="26" r="1"/></g>');
  TILES.swordfish = finFish('lgSword', '#14284a', '<path d="M8 30L-2 27l10 6z" fill="#c9d4e0" stroke="#14284a" stroke-width=".8"/><path d="M28 21c4-10 10-12 12-12-1 4-2 8-6 13z" fill="#1c3a6a" stroke="#14284a" stroke-width=".8"/>');
  TILES.kingfish = `<g filter="url(#fGlow)">${finFish('lgKing', '#7a5a08', '<path d="M24 20l3-6 3 5 3-6 3 6 3-4v6H24z" fill="#fff6c4" stroke="#7a5a08" stroke-width=".7"/><g fill="#b8860b" opacity=".6"><path d="M30 28q3 2 6 0M33 33q3 2 6 0"/></g>')}</g>`;
  /* (mushroom now has its own art) */

  // ---------- gear icons: shape by type, finish by tier ----------
  const HEAD = { 1: 'lgStoneHead', 2: 'lgIron', 3: 'lgSteel', 4: 'lgStar' };
  const HAFT = { 1: 'lgHaft1', 2: 'lgHaft2', 3: 'lgHaft3', 4: 'lgHaft3' };
  function gearArt(type, tier) {
    const head = type === 'baxe' && tier === 1 ? 'lgWoodHead' : HEAD[tier], haft = HAFT[tier];
    const ah = tier === 1 ? 'rgLeather' : HEAD[tier];   // armor finish: leather, iron, steel
    const shine = tier >= 3 ? '<path d="M44 8l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#fff"/>' : '';
    const handle = `<path d="M14 56L44 14" stroke="#1a0f08" stroke-width="7" stroke-linecap="round"/><path d="M14 56L44 14" stroke="url(#${haft})" stroke-width="5" stroke-linecap="round"/>
      <path d="M16 51l3-4M20 46l3-4" stroke="#2a1608" stroke-width="2" opacity=".6"/>`;
    const sh = '<ellipse cx="30" cy="58" rx="18" ry="3" fill="#000" opacity=".3"/>';
    const shapes = {
      baxe: `${sh}${handle}<path d="M40 8c-8 0-14 6-14 12 6-2 10 0 14 4 2-6 6-10 12-10-2-4-6-6-12-6z" fill="url(#${head})" stroke="#111" stroke-width="1.2"/>
        <path d="M52 30c0-8-6-14-12-14 2 6 0 10-4 14 6 2 10 6 10 12 4-2 6-6 6-12z" fill="url(#${head})" stroke="#111" stroke-width="1.2"/>`,
      sword: `${sh}<path d="M50 6l-30 30 4 4 30-30 2-8z" fill="url(#${head})" stroke="#111" stroke-width="1.2"/><path d="M50 8L24 36" stroke="#fff" stroke-width="1.2" opacity=".6"/>
        <path d="M14 34l16 16" stroke="#3a2a14" stroke-width="5" stroke-linecap="round"/><path d="M14 34l16 16" stroke="#c9a227" stroke-width="3" stroke-linecap="round"/>
        <path d="M22 42L10 54" stroke="url(#${haft})" stroke-width="5" stroke-linecap="round"/><circle cx="9" cy="55" r="3.5" fill="#c9a227" stroke="#5a4210"/>`,
      bow: `${sh}<path d="M16 6c26 6 38 22 42 46" stroke="#1a0f08" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M16 6c26 6 38 22 42 46" stroke="url(#${haft})" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M16 6L58 52" stroke="#efe6d0" stroke-width="1.2"/><path d="M10 56L48 18" stroke="#8a6a44" stroke-width="2.2"/><path d="M48 18l-2 8 6-6z" fill="url(#${HEAD[Math.max(2, tier)]})" stroke="#111" stroke-width=".8"/>
        <path d="M12 54l-4 2 2-4zM14 52l-5 0 3-3z" fill="#c0392b"/>`,
      waxe: `${sh}${handle}<path d="M38 10c6-4 14-2 18 4l-6 10c-4-2-8-2-12 2z" fill="url(#${head})" stroke="#111" stroke-width="1.2"/><path d="M52 12l-4 10" stroke="#fff" stroke-width="1.4" opacity=".55"/>`,
      pick: `${sh}${handle}<path d="M22 10c10-6 26-4 36 6-10-4-20-4-30 2-2-2-4-6-6-8z" fill="url(#${head})" stroke="#111" stroke-width="1.2"/><path d="M28 12c8-3 18-2 26 4" stroke="#fff" stroke-width="1.2" opacity=".5" fill="none"/>`,
      spear: `${sh}<path d="M10 58L46 18" stroke="#1a0f08" stroke-width="6" stroke-linecap="round"/><path d="M10 58L46 18" stroke="url(#lgDrift)" stroke-width="4" stroke-linecap="round"/>
        <path d="M40 20l4 4M37 24l4 4" stroke="#3a6a5a" stroke-width="2.2"/>
        <path d="M44 20l12-16-4 18-6 2z" fill="url(#lgCoral)" stroke="#6a1a2a" stroke-width="1.2" stroke-linejoin="round"/><path d="M48 14l5-7" stroke="#ffd9de" stroke-width="1.2" opacity=".8"/>`,
      psabre: `${sh}<path d="M52 6c-8 16-20 26-32 32l4 4c14-6 24-18 30-34z" fill="url(#lgSilver)" stroke="#3a4450" stroke-width="1.2"/><path d="M50 10c-7 13-17 22-27 28" stroke="#fff" stroke-width="1.2" opacity=".7" fill="none"/>
        <path d="M14 36c4 2 12 10 14 14" stroke="#2a3a44" stroke-width="5" stroke-linecap="round"/><path d="M14 36c4 2 12 10 14 14" stroke="#7ab0c0" stroke-width="3" stroke-linecap="round"/>
        <path d="M22 42L11 53" stroke="#1d2a30" stroke-width="5" stroke-linecap="round"/><circle cx="9" cy="55" r="4.5" fill="url(#rgPearl)" stroke="#6a7a8a" filter="url(#fGlow)"/>`,
      helmet: `${sh}<path d="M12 40c0-18 9-30 20-30s20 12 20 30v6H12z" fill="url(#${ah})" stroke="#111" stroke-width="1.4"/>
        <path d="M10 44h44v6H10z" fill="url(#${ah})" stroke="#111" stroke-width="1.2"/>${tier >= 2 ? '<path d="M30 30h4v18h-4z" fill="#222" opacity=".55"/>' : '<path d="M14 40h36" stroke="#3a2010" stroke-dasharray="3 3"/>'}
        <path d="M20 22c4-6 9-8 12-8" stroke="#fff" stroke-width="2.4" opacity=".45" fill="none" stroke-linecap="round"/>`,
      body: `${sh}<path d="M18 10h28l10 10-6 8v28H14V28l-6-8z" fill="url(#${ah})" stroke="#111" stroke-width="1.4"/>
        <path d="M26 10c2 6 10 6 12 0" fill="#1a1a1a" opacity=".5"/>${tier === 2 ? '<g stroke="#222" stroke-opacity=".45" fill="none"><path d="M16 32h32M16 38h32M16 44h32M16 50h32"/></g>' : tier >= 3 ? '<path d="M32 16v40M16 34c10 4 22 4 32 0" stroke="#5a6672" stroke-width="2" fill="none"/>' : '<path d="M24 14v42M40 14v42" stroke="#3a2010" stroke-dasharray="3 3"/>'}
        <path d="M20 18l4 12" stroke="#fff" stroke-width="2.4" opacity=".45" stroke-linecap="round"/>`,
      legs: `${sh}<path d="M16 8h32v8l-4 42h-10l-2-30-2 30H20l-4-42z" fill="url(#${ah})" stroke="#111" stroke-width="1.4"/>
        <path d="M16 14h32" stroke="#3a2010" stroke-width="3"/>${tier >= 2 ? '<path d="M20 34h10M34 34h10M21 44h9M34 44h9" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>' : ''}`,
      gloves: `${sh}<path d="M14 54V30c0-3 5-3 5 0v-8c0-3 5-3 5 0v-4c0-3 5-3 5 0v2c0-3 5-3 5 0v18l4-6c2-3 7-1 5 3l-8 15v4z" fill="url(#${ah})" stroke="#111" stroke-width="1.3" transform="translate(4 0)"/>
        <path d="M18 54h20v4H18z" fill="#3a2010" transform="translate(4 0)"/>${tier >= 2 ? '<path d="M22 36h18M22 44h18" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>' : ''}`,
      shield: `${sh}<path d="M10 8h44v20c0 16-10 24-22 30C20 52 10 44 10 28z" fill="url(#${tier === 1 ? 'lgWoodHead' : ah})" stroke="#111" stroke-width="1.6"/>
        <path d="M32 10v46M12 26h40" stroke="${tier === 1 ? '#5a3414' : '#3a4450'}" stroke-width="3"/><circle cx="32" cy="26" r="5" fill="url(#lgGold)" stroke="#5a4210"/>
        <path d="M16 12l2 16" stroke="#fff" stroke-width="2.4" opacity=".4" stroke-linecap="round"/>`,
      amulet: `${sh}<path d="M16 8c0 18 6 26 16 30M48 8c0 18-6 26-16 30" stroke="#c7cfd8" stroke-width="2.4" fill="none" stroke-dasharray="3 1.5"/>
        <circle cx="32" cy="44" r="11" fill="url(#lgSilver)" stroke="#4a5560" stroke-width="1.4"/>
        <g filter="url(#fGlow)"><path d="M32 36l6 7-6 9-6-9z" fill="url(#${['lgEmerald', 'lgSapphire', 'lgRuby', 'lgStar'][tier - 1]})" stroke="#fff" stroke-width=".8"/></g>`,
      hammer: `${sh}${handle}<path d="M32 6l18 12-8 12-18-12z" fill="url(#${head})" stroke="#111" stroke-width="1.2"/><path d="M33 9l14 9" stroke="#fff" stroke-width="1.4" opacity=".5"/>`,
    };
    return shapes[type] + (['spear', 'psabre', 'amulet'].includes(type) ? '' : shine);
  }

  const tile = type => TILES[type] ? svg(TILES[type]) : '';

  // ---------- obstacle pieces ----------
  const PIECES = {
    stump: `<path d="M6 48c5-3 8 2 13 0M45 50c5 2 9-1 13 1M27 54c2-3 6-3 9 0" stroke="#4f3217" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M10 30v10c0 8 10 13 22 13s22-5 22-13V30z" fill="#6b4423"/><path d="M14 33v8M22 36v9M42 36v9M50 33v8" stroke="#4f3217" stroke-width="2"/>
      <ellipse cx="32" cy="30" rx="22" ry="12" fill="#ddb072"/><ellipse cx="32" cy="30" rx="16" ry="8.5" fill="none" stroke="#b07f45" stroke-width="2"/>
      <ellipse cx="32" cy="30" rx="9" ry="4.8" fill="none" stroke="#b07f45" stroke-width="2"/><ellipse cx="32" cy="30" rx="3" ry="1.7" fill="#8c5e2c"/>
      <path d="M44 22c4-6 9-7 12-5" stroke="#5e8f2a" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="56" cy="16" rx="4" ry="2.5" fill="#7ab03a"/>`,
    thorn: `<circle cx="21" cy="38" r="15" fill="#25481b"/><circle cx="43" cy="37" r="16" fill="#2e5a20"/><circle cx="32" cy="24" r="15" fill="#386b28"/>
      <circle cx="33" cy="40" r="5" fill="#ffd866"/><path d="M33 34v-3M33 49v-3M27 40h-3M42 40h-3" stroke="#fff3b0" stroke-width="2" stroke-linecap="round"/>
      <g fill="#cfe08f"><path d="M12 30l-6-3 6-1z"/><path d="M20 20l-3-6 5 3z"/><path d="M45 18l3-6 1 6z"/><path d="M56 32l6-2-5 5z"/><path d="M50 50l5 4-6-1z"/><path d="M14 50l-5 5 2-6z"/><path d="M30 12l1-7 2 7z"/></g>
      <g fill="#c0392b"><circle cx="20" cy="31" r="2.6"/><circle cx="45" cy="28" r="2.6"/><circle cx="26" cy="48" r="2.4"/></g>`,
    boulder: `<path d="M6 46c0-17 10-32 27-34 15-1 25 11 25 27 0 9-6 15-14 15H16C10 54 6 51 6 46z" fill="#7f7a72"/>
      <path d="M33 12c15-1 25 11 25 27 0 9-6 15-14 15H34c9-8 11-27-1-42z" fill="#5f5b55"/>
      <path d="M14 28c4-8 11-12 18-12" stroke="#a8a39b" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M26 30l6 6-3 7M40 22l-4 9" stroke="#4a4641" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M8 44c6-5 12-3 16-6 4 3 10 2 12 6" fill="#5d8a2c" opacity=".85"/>`,
    vein: `<path d="M5 47c0-18 11-34 28-35 16-1 26 12 26 28 0 9-6 15-14 15H15C9 55 5 52 5 47z" fill="#5c5650"/>
      <path d="M33 12c16-1 26 12 26 28 0 9-6 15-14 15H34c9-8 11-27-1-43z" fill="#47423d"/>
      <path class="glow" d="M14 40l9-6 6 4 8-9 7 3 7-6M20 48l7-4 6 3 9-4M26 22l6 5 7-3" stroke="#ff9a3c" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <g fill="#ffbe78"><circle cx="23" cy="34" r="2.6"/><circle cx="37" cy="29" r="2.6"/><circle cx="51" cy="28" r="2.4"/><circle cx="33" cy="47" r="2.4"/></g>`,
    locked: `<path d="M8 26c0-11 9-15 24-15s24 4 24 15z" fill="#8f5a2a"/><rect x="8" y="25" width="48" height="29" rx="3" fill="#7a4b22"/>
      <path d="M8 34h48M8 44h48" stroke="#5d3815" stroke-width="1.6"/><rect x="8" y="25" width="48" height="4" fill="#4b2d12"/>
      <rect x="14" y="12" width="5.5" height="42" rx="1" fill="#98a1ab"/><rect x="44.5" y="12" width="5.5" height="42" rx="1" fill="#98a1ab"/>
      <g fill="#6f7882"><circle cx="16.7" cy="20" r="1.2"/><circle cx="16.7" cy="48" r="1.2"/><circle cx="47.2" cy="20" r="1.2"/><circle cx="47.2" cy="48" r="1.2"/></g>
      <path d="M27 31v-5a5 5 0 0 1 10 0v5" stroke="#d6dbe1" stroke-width="3" fill="none"/><rect x="24.5" y="30" width="15" height="13" rx="2.5" fill="#e8c34a"/>
      <circle cx="32" cy="35" r="2" fill="#5a4210"/><rect x="31.1" y="35.5" width="1.8" height="4.5" fill="#5a4210"/>`,
    cart: `<rect x="0" y="56" width="64" height="2.6" fill="#8d8f94"/><g fill="#5a3d24"><rect x="4" y="58.6" width="7" height="3"/><rect x="20" y="58.6" width="7" height="3"/><rect x="37" y="58.6" width="7" height="3"/><rect x="53" y="58.6" width="7" height="3"/></g>
      <path d="M11 22c3-9 9-11 14-6 3-7 11-8 15-1 5-4 11-1 13 7z" fill="#57504a"/>
      <g fill="#ef8a3c"><path d="M19 17l5-2 2 4-5 2z"/><path d="M36 15l5-1 1 4-5 1z"/><path d="M45 19l4 0 0 3-4 0z"/></g><path d="M28 12l4-2 2 3-4 2z" fill="#2b2c30"/>
      <path d="M6 21h52l-6 26H12z" fill="#6c7179"/><path d="M6 21h52v5H6z" fill="#9aa0a8"/><path d="M12 47h40l1-4H11z" fill="#4c5058"/>
      <path d="M18 26l-2 19M32 26v19M46 26l2 19" stroke="#565b63" stroke-width="2.2"/>
      <g fill="#c7ccd2"><circle cx="11" cy="23.5" r="1.3"/><circle cx="53" cy="23.5" r="1.3"/><circle cx="22" cy="23.5" r="1.3"/><circle cx="42" cy="23.5" r="1.3"/></g>
      <g><circle cx="20" cy="51" r="6" fill="#2a2c30"/><circle cx="20" cy="51" r="3.6" fill="none" stroke="#a5abb3" stroke-width="2"/><circle cx="44" cy="51" r="6" fill="#2a2c30"/><circle cx="44" cy="51" r="3.6" fill="none" stroke="#a5abb3" stroke-width="2"/></g>`,
    thief: `<path d="M38 26c-6 6-6 22 6 25 11 2 16-9 11-21-2-5-12-8-17-4z" fill="#b08c55"/><path d="M40 24c3-4 9-4 12 0l-2 4h-8z" fill="#8f6e3c"/>
      <path d="M44 33l2 4-2 4 4-1 1 4 2-4 4 1-3-4 2-4-4 2z" fill="#f2c94c"/>
      <path d="M8 22l7 7M40 22l-7 7" stroke="#4f7d34" stroke-width="5" stroke-linecap="round"/>
      <circle cx="24" cy="32" r="14" fill="#6aa84f"/><path d="M10 26c4-14 24-16 29-1-8-5-21-5-29 1z" fill="#5a3a22"/>
      <ellipse cx="18.5" cy="32" rx="3.2" ry="3.6" fill="#fff36a"/><ellipse cx="29.5" cy="32" rx="3.2" ry="3.6" fill="#fff36a"/>
      <circle cx="19" cy="33" r="1.5" fill="#222"/><circle cx="30" cy="33" r="1.5" fill="#222"/>
      <path d="M17 40c4 3 10 3 14 0" stroke="#2c4a1c" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M21 41l1 2 1-2M26 41l1 2 1-2" fill="#fff"/>`,
    tracks: `<ellipse cx="32" cy="34" rx="27" ry="21" fill="#6d5233" opacity=".9"/>
      <g fill="#2e2114"><ellipse cx="20" cy="40" rx="5" ry="7"/><circle cx="15" cy="31" r="2"/><circle cx="19.5" cy="29" r="2"/><circle cx="24.5" cy="30.5" r="2"/>
      <ellipse cx="42" cy="28" rx="5" ry="7"/><circle cx="37" cy="19" r="2"/><circle cx="41.5" cy="17" r="2"/><circle cx="46.5" cy="18.5" r="2"/></g>`,
    rune: `<path d="M16 56V20c0-9 7-14 16-14s16 5 16 14v36z" fill="#7d838f"/><path d="M32 6c9 0 16 5 16 14v36H36V6z" fill="#5f6570"/>
      <path d="M16 56h32" stroke="#44494f" stroke-width="3"/><path d="M38 14l-6 8" stroke="#3f444b" stroke-width="2"/>
      <path class="glow" d="M27 46V20h7c5 0 5 9 0 9h-6l9 17" stroke="#7fdcff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    chest: `<path d="M8 26c0-11 9-15 24-15s24 4 24 15z" fill="#a8702f"/><rect x="8" y="25" width="48" height="29" rx="3" fill="#8f5a24"/>
      <rect x="8" y="25" width="48" height="4" fill="#5d3815"/><rect x="28" y="22" width="8" height="12" rx="1.5" fill="#f2c230"/>`,
  };
  // ---------- fortifications & battle pieces ----------
  Object.assign(PIECES, {
    fence: `<path d="M4 38h56M4 48h56" stroke="#5a3616" stroke-width="4" stroke-linecap="round"/>
      <g fill="#9a6838" stroke="#5a3616" stroke-width="1.5"><path d="M8 58V20l5-8 5 8v38z"/><path d="M23 58V16l5-8 5 8v42z"/><path d="M38 58V18l5-8 5 8v40z"/><path d="M52 58V22l4-7 4 7v36z"/></g>
      <path d="M13 30v20M28 26v24M43 28v22" stroke="#7a4d24" stroke-width="1.5"/>
      <path d="M4 38h56" stroke="#3b2410" stroke-width="2" stroke-dasharray="3 9"/>`,
    palisade: `<path d="M3 40h58" stroke="#5a3616" stroke-width="5" stroke-linecap="round"/>
      <g fill="#8a5a2c" stroke="#4a2c12" stroke-width="1.5"><path d="M6 60V18l5-12 5 12v42z"/><path d="M20 60V14l5-12 5 12v46z"/><path d="M34 60V16l5-12 5 12v44z"/><path d="M48 60V18l5-12 5 12v42z"/></g>
      <g fill="#d6dbe1"><path d="M8.5 12l2.5-6 2.5 6z"/><path d="M22.5 8l2.5-6 2.5 6z"/><path d="M36.5 10l2.5-6 2.5 6z"/><path d="M50.5 12l2.5-6 2.5 6z"/></g>
      <g fill="#a32a1c"><circle cx="11" cy="13" r="1.4"/><circle cx="25" cy="9" r="1.4"/><circle cx="53" cy="13" r="1.4"/></g>
      <path d="M2 30l14 6M62 30l-14 6" stroke="#c9ced6" stroke-width="2.5" stroke-linecap="round"/>`,
    tower: `<g stroke="#4a2c12" stroke-width="3" stroke-linecap="round"><path d="M16 62L22 30M48 62L42 30M18 52h28M20 42h24M17 52l27-10M47 52L20 42"/></g>
      <rect x="10" y="22" width="44" height="10" rx="2" fill="#7a4d24" stroke="#4a2c12" stroke-width="1.5"/>
      <g fill="#9a6838"><rect x="12" y="14" width="4" height="10"/><rect x="48" y="14" width="4" height="10"/></g>
      <path d="M6 16L32 2l26 14z" fill="#a6743d" stroke="#4a2c12" stroke-width="1.5"/>
      <path d="M32 2v-2" stroke="#4a2c12" stroke-width="2"/><path d="M32 0h10l-3 3 3 3H32z" fill="#c0392b"/>
      <circle cx="32" cy="19" r="3.5" fill="#ffb347"/>`,
    ballista: `<rect x="10" y="44" width="44" height="8" rx="2" fill="#6b4423"/><g fill="#2a2c30"><circle cx="16" cy="54" r="6"/><circle cx="48" cy="54" r="6"/></g>
      <g fill="none" stroke="#a5abb3" stroke-width="2"><circle cx="16" cy="54" r="3.4"/><circle cx="48" cy="54" r="3.4"/></g>
      <path d="M32 44V30" stroke="#5a3616" stroke-width="5"/><rect x="14" y="26" width="36" height="6" rx="2" fill="#8a5a2c"/>
      <path d="M8 14c8 10 16 14 24 14s16-4 24-14" stroke="#5a3616" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M8 14L32 24 56 14" stroke="#e8dcc0" stroke-width="1.2" fill="none"/>
      <path d="M32 26V4" stroke="#7a4d24" stroke-width="3"/><path d="M28 8l4-7 4 7z" fill="#c9ced6"/>`,
    swall: `<path d="M4 18h10v-8h10v8h16v-8h10v8h10v44H4z" fill="#8b9098"/>
      <g fill="#a9aeb6"><rect x="6" y="20" width="16" height="10" rx="1"/><rect x="26" y="20" width="16" height="10" rx="1"/><rect x="46" y="20" width="12" height="10" rx="1"/>
      <rect x="6" y="33" width="10" height="10" rx="1"/><rect x="19" y="33" width="18" height="10" rx="1"/><rect x="40" y="33" width="18" height="10" rx="1"/>
      <rect x="6" y="46" width="16" height="13" rx="1"/><rect x="26" y="46" width="16" height="13" rx="1"/><rect x="46" y="46" width="12" height="13" rx="1"/></g>
      <path d="M4 18h10v-8h10v8h16v-8h10v8h10" stroke="#5d6168" stroke-width="2" fill="none"/>
      <path d="M30 22l3 4-2 3" stroke="#5d6168" stroke-width="1.2" fill="none"/>`,
    gate: `<path d="M2 62V20C2 8 14 2 32 2s30 6 30 18v42h-9V22c0-8-9-12-21-12S11 14 11 22v40z" fill="#8b9098"/>
      <g fill="#a9aeb6"><rect x="3" y="30" width="7" height="9"/><rect x="54" y="30" width="7" height="9"/><rect x="3" y="44" width="7" height="9"/><rect x="54" y="44" width="7" height="9"/></g>
      <path d="M11 62V24c0-8 9-13 21-13s21 5 21 13v38z" fill="#1d1f24"/>
      <g stroke="#7d8793" stroke-width="3"><path d="M18 62V16M26 62V12M34 62V12M42 62V14M50 62V20"/></g>
      <g stroke="#5d6672" stroke-width="2.5"><path d="M11 30h42M11 44h42M11 56h42"/></g>
      <g fill="#9aa3ad"><path d="M16 62l2 -4 2 4zM24 62l2-4 2 4zM32 62l2-4 2 4zM40 62l2-4 2 4zM48 62l2-4 2 4z"/></g>`,
    loot: `<path d="M8 26c0-12 10-16 24-16s24 4 24 16z" fill="#6c3483"/><rect x="8" y="25" width="48" height="29" rx="3" fill="#5b2c6f"/>
      <rect x="8" y="25" width="48" height="4" fill="#3b1a4d"/><g fill="#f2c230"><rect x="12" y="10" width="5" height="44"/><rect x="47" y="10" width="5" height="44"/></g>
      <circle cx="32" cy="38" r="7" fill="#efe6d0"/><circle cx="29.5" cy="37" r="1.6" fill="#222"/><circle cx="34.5" cy="37" r="1.6" fill="#222"/><path d="M29 42h6" stroke="#222" stroke-width="1.2"/>
      <path d="M14 8l4-6 4 6M42 8l4-6 4 6" fill="#ffe680"/><circle cx="32" cy="18" r="2.5" fill="#ffe680"/>`,
    vault: `<rect x="4" y="6" width="56" height="54" rx="4" fill="#5b5f68"/><rect x="8" y="10" width="48" height="46" rx="3" fill="#7a808a"/>
      <circle cx="32" cy="33" r="18" fill="#4a4f57" stroke="#c9a227" stroke-width="3"/><circle cx="32" cy="33" r="11" fill="#2f3339"/>
      <g stroke="#c9a227" stroke-width="3" stroke-linecap="round"><path d="M32 22v22M21 33h22M24 25l16 16M40 25L24 41"/></g><circle cx="32" cy="33" r="4" fill="#f2c230"/>
      <g class="glow" stroke="#7fdcff" stroke-width="1.6" fill="none"><path d="M12 14l3 4 3-4M46 14v5l4-2.5M12 50l3-4 3 4"/></g>`,
    gems: `<path d="M8 28c0-12 10-16 24-16s24 4 24 16z" fill="#6b7079"/><rect x="8" y="27" width="48" height="27" rx="3" fill="#545962"/>
      <rect x="8" y="27" width="48" height="4" fill="#3b3f46"/>
      <path d="M16 22l5-8 6 8-6 6z" fill="#e74c8b"/><path d="M28 18l6-10 7 10-7 8z" fill="#5fd0ff"/><path d="M41 22l5-7 5 7-5 6z" fill="#7ee08a"/>
      <rect x="28" y="34" width="8" height="10" rx="1.5" fill="#c9a227"/>`,
    prisoner: `<rect x="6" y="8" width="52" height="6" rx="2" fill="#6b4423"/><rect x="6" y="54" width="52" height="6" rx="2" fill="#6b4423"/>
      <circle cx="32" cy="30" r="8" fill="#e6b58c"/><path d="M24 54c0-10 4-14 8-14s8 4 8 14z" fill="#3e6aa3"/>
      <path d="M26 26c2-6 10-6 12 0" fill="#7a4d24"/><circle cx="29" cy="30" r="1.2" fill="#222"/><circle cx="35" cy="30" r="1.2" fill="#222"/>
      <g stroke="#4a2c12" stroke-width="3.5"><path d="M12 14v40M22 14v40M42 14v40M52 14v40"/></g>`,
    goblin: `<path d="M48 6L40 58" stroke="#6b4423" stroke-width="3"/><path d="M45 2l6 2-2 8z" fill="#c9ced6"/>
      <path d="M6 22l9 6M50 22l-9 6" stroke="#4f7d34" stroke-width="6" stroke-linecap="round"/>
      <path d="M16 56c0-10 6-16 12-16s12 6 12 16z" fill="#7a4d24"/>
      <circle cx="28" cy="30" r="13" fill="#6aa84f"/><path d="M15 26c3-11 23-13 27 0-8-5-19-5-27 0z" fill="#3b2410"/>
      <ellipse cx="23" cy="30" rx="3" ry="3.4" fill="#fff36a"/><ellipse cx="33" cy="30" rx="3" ry="3.4" fill="#fff36a"/>
      <circle cx="23.5" cy="31" r="1.4" fill="#222"/><circle cx="33.5" cy="31" r="1.4" fill="#222"/>
      <path d="M22 37c4 2.5 8 2.5 12 0" stroke="#2c4a1c" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M25 38l1 2 1-2M30 38l1 2 1-2" fill="#fff"/>`,
    guard: `<path d="M14 58c0-12 8-18 18-18s18 6 18 18z" fill="#5e6b7c"/>
      <ellipse cx="32" cy="30" rx="12" ry="11" fill="#e6b58c"/>
      <path d="M18 34c2 14 26 14 28 0-4 4-8 6-14 6s-10-2-14-6z" fill="#b5651d"/><path d="M26 36c2 6 10 6 12 0" fill="#9a531a"/>
      <path d="M18 26c0-12 28-12 28 0z" fill="#9aa3ad"/><rect x="17" y="24" width="30" height="5" rx="2" fill="#7d8793"/>
      <path d="M31 12h2v12h-2z" fill="#c9a227"/><path d="M18 22l-6-6M46 22l6-6" stroke="#d6dbe1" stroke-width="3" stroke-linecap="round"/>
      <circle cx="27.5" cy="30" r="1.4" fill="#222"/><circle cx="36.5" cy="30" r="1.4" fill="#222"/>
      <path d="M48 40h10v12c0 4-5 7-5 7s-5-3-5-7z" fill="#c9a227" stroke="#7a5a10" stroke-width="1.5"/>`,
    rubble: `<path d="M6 56c2-10 8-14 14-12 2-8 12-10 16-4 6-4 14-1 16 6 4 0 7 4 7 10z" fill="#6b665f"/>
      <path d="M20 44c2-8 12-10 16-4-6 1-10 4-12 10z" fill="#8a847b"/><path d="M40 50l6-6 4 5z" fill="#57534d"/>
      <path d="M34 50L44 10" stroke="#6b4423" stroke-width="3"/><path d="M41 12l5-10 1 11z" fill="#c9ced6"/>`,
    keyp: `<ellipse cx="32" cy="48" rx="22" ry="8" fill="#7a1f2b"/><ellipse cx="32" cy="46" rx="20" ry="6.5" fill="#a32a3a"/>
      <g class="glow"><circle cx="20" cy="34" r="9" fill="none" stroke="#f2c230" stroke-width="5"/><path d="M28 34h26M46 34v8M52 34v6" stroke="#f2c230" stroke-width="5" stroke-linecap="round"/></g>`,
    trap: `<ellipse cx="32" cy="38" rx="26" ry="16" fill="#5a4428"/><ellipse cx="32" cy="38" rx="20" ry="11" fill="#0b0806"/>
      <g fill="#c9ced6"><path d="M20 40l3-10 3 10z"/><path d="M29 42l3-12 3 12z"/><path d="M38 40l3-10 3 10z"/></g>
      <path d="M8 34c6-4 12-2 16-4M40 30c6 2 10 0 16 4" stroke="#7a9a3a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  });
  // An old blacksmith's hammer: forged cross-peen head, wedge, ash handle with a leather grip.
  PIECES.smithhammer = `<ellipse cx="32" cy="59" rx="15" ry="2.4" fill="#000" opacity=".3"/>
      <g transform="translate(4 6) rotate(-35 30 30) scale(.86)">
        <rect x="28.8" y="20" width="6.4" height="40" rx="3" fill="#2a1608"/><rect x="29.8" y="20" width="4.4" height="40" rx="2" fill="url(#lgHaft2)"/>
        <rect x="29" y="44" width="6" height="13" rx="2" fill="#5a3414" stroke="#2a1608" stroke-width=".8"/><path d="M29.2 47.5h5.6M29.2 51h5.6M29.2 54.5h5.6" stroke="#2a1608" stroke-width=".7" opacity=".7"/>
        <path d="M17 9h10l2 2h6l2-2h8c3 0 6 2.5 9 5.5-3 3-6 5.5-9 5.5h-8l-2-2h-6l-2 2H17z" fill="url(#lgIron)" stroke="#14161a" stroke-width="1.3" stroke-linejoin="round"/>
        <rect x="12" y="6.5" width="6" height="16" rx="1.4" fill="#4a5058" stroke="#14161a" stroke-width="1.1"/>
        <path d="M19 12h8M37 12h8" stroke="#d6dde5" stroke-width="1.1" opacity=".75"/>
      </g>`;
  // Each land's blocker
  PIECES.vine = `<rect x="4" y="4" width="56" height="56" rx="10" fill="#1e3014" opacity=".55"/>
      <g fill="none" stroke-linecap="round"><path d="M6 54C16 40 10 26 24 18S44 14 58 6" stroke="#2c4a1c" stroke-width="5"/><path d="M6 54C16 40 10 26 24 18S44 14 58 6" stroke="#5a8a2c" stroke-width="2.6"/>
        <path d="M6 12c14 6 18 20 28 26s18 8 24 20" stroke="#2c4a1c" stroke-width="4"/><path d="M6 12c14 6 18 20 28 26s18 8 24 20" stroke="#6a9a32" stroke-width="2"/></g>
      <g fill="#7aa83a" stroke="#2c4a1c" stroke-width=".9"><path d="M16 34c-6-2-8-8-6-12 5 1 8 6 6 12z"/><path d="M36 14c2-6 8-8 12-6-1 5-6 8-12 6z"/><path d="M40 44c6-1 10 3 10 8-5 0-9-3-10-8z"/><path d="M22 22c-2 6-8 8-12 6 1-5 6-8 12-6z"/></g>
      <g fill="#c23a2a"><circle cx="30" cy="30" r="2"/><circle cx="46" cy="22" r="1.6"/></g>`;
  PIECES.crystal = `<ellipse cx="32" cy="56" rx="22" ry="4" fill="#000" opacity=".3"/><path d="M8 56c4-6 12-8 24-8s20 2 24 8z" fill="#5a5651"/>
      <g stroke="#2a4a6a" stroke-width="1.2" stroke-linejoin="round" filter="url(#fGlow)">
        <path d="M18 52l-4-22 8-10 6 12-2 20z" fill="#9ad4f0"/><path d="M28 52l2-34 8-12 6 14-6 32z" fill="#c4ecff"/><path d="M40 52l4-24 8-4 4 10-8 18z" fill="#86c4e4"/></g>
      <path d="M30 18l8-12M22 20l6 12M46 24l4 10" stroke="#fff" stroke-width="1.2" opacity=".8" fill="none"/>`;
  PIECES.barnacle = `<ellipse cx="32" cy="56" rx="24" ry="4" fill="#000" opacity=".3"/><path d="M6 54c0-18 12-30 26-30s26 12 26 30z" fill="url(#rgRock)" stroke="#1e1a16" stroke-width="1.1"/>
      <g fill="#d8d0c0" stroke="#6a6458" stroke-width="1"><path d="M16 46l3-9h6l3 9z"/><path d="M28 36l3-9h6l3 9z"/><path d="M38 48l3-8h5l3 8z"/><path d="M22 52l2-6h4l2 6z"/></g>
      <g fill="#3a3630"><ellipse cx="22" cy="37.5" rx="2" ry=".9"/><ellipse cx="34" cy="27.5" rx="2" ry=".9"/><ellipse cx="43.5" cy="40.5" rx="1.8" ry=".8"/></g>
      <path d="M10 54c6-2 10 0 14-2" stroke="#2e4a3a" stroke-width="2" fill="none"/>`;
  // ---------- Golden Fields pieces ----------
  PIECES.haybale = `<ellipse cx="32" cy="56" rx="26" ry="4" fill="#000" opacity=".3"/>
      <path d="M8 22h48v32H8z" fill="#d8b860" stroke="#7a6024" stroke-width="1.3"/><path d="M8 22c4-6 44-6 48 0" fill="#e8cc78" stroke="#7a6024" stroke-width="1.2"/>
      <g stroke="#a88a3a" stroke-width="1" opacity=".8"><path d="M12 30h40M12 38h40M12 46h40"/></g><path d="M22 20v34M42 20v34" stroke="#8a4a20" stroke-width="2.4"/>
      <g stroke="#f0dc90" stroke-width=".9" opacity=".8"><path d="M14 26l3 2M30 33l4 1M46 42l3 2M18 50l3-1"/></g>`;
  PIECES.molehill = `<ellipse cx="32" cy="56" rx="24" ry="4" fill="#000" opacity=".3"/><path d="M8 54c4-16 14-26 24-26s20 10 24 26z" fill="#6a4a2a" stroke="#2e1e10" stroke-width="1.2" filter="url(#fGrain)"/>
      <g fill="#4a3018"><circle cx="20" cy="46" r="2"/><circle cx="40" cy="42" r="2.4"/><circle cx="30" cy="50" r="1.6"/></g>
      <ellipse cx="32" cy="32" rx="7" ry="5" fill="#3a3030"/><circle cx="32" cy="30" r="2" fill="#e8a8a0"/><path d="M28 35l-4 1M36 35l4 1" stroke="#c8b8b0" stroke-width=".7"/>`;
  PIECES.chicken = `<ellipse cx="32" cy="58" rx="16" ry="3" fill="#000" opacity=".3"/>
      <path d="M26 50l-2 7M36 50l1 7" stroke="#d89a2a" stroke-width="2.2" stroke-linecap="round"/><path d="M20 57h7M34 57h7" stroke="#d89a2a" stroke-width="1.6"/>
      <path d="M44 22c8 4 12 14 6 24-4 6-12 8-20 6-10-2-16-10-14-20 2-8 10-12 18-10z" fill="#f4ede0" stroke="#7a6a58" stroke-width="1.2"/>
      <path d="M14 36c-4-6-2-14 4-16-2 6 0 10 4 12" fill="#e8dcc8" stroke="#7a6a58" stroke-width="1"/>
      <path d="M26 36c6 6 14 6 18 2-6 0-12-2-18-6z" fill="#e0d4bc" stroke="#7a6a58" stroke-width=".9"/>
      <path d="M44 14c0-4 3-6 5-4 1-3 4-3 5 0 2-2 5 0 4 3-2 2-8 3-14 1z" fill="#c8302a"/><path d="M54 24l6 2-6 2z" fill="#e8a020" stroke="#8a5a10" stroke-width=".6"/>
      <path d="M52 30c1 3 0 5-2 6-1-2 0-4 2-6z" fill="#c8302a"/><circle cx="50" cy="22" r="1.6" fill="#1e1206"/>`;
  PIECES.pig = `<ellipse cx="32" cy="58" rx="22" ry="3" fill="#000" opacity=".3"/>
      <path d="M18 50v7M26 52v6M40 52v6M48 50v7" stroke="#c88080" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="32" cy="38" rx="22" ry="15" fill="#f0b0a8" stroke="#8a4a44" stroke-width="1.2"/><path d="M10 34c-4-2-4-6 0-6" stroke="#8a4a44" stroke-width="1.4" fill="none"/>
      <path d="M46 26l4-8 4 8z M38 24l2-7 4 6z" fill="#e89890" stroke="#8a4a44" stroke-width=".9"/>
      <ellipse cx="52" cy="38" rx="6" ry="5" fill="#e89890" stroke="#8a4a44" stroke-width="1"/><circle cx="50" cy="38" r="1" fill="#6a2a24"/><circle cx="54" cy="38" r="1" fill="#6a2a24"/>
      <circle cx="44" cy="31" r="1.6" fill="#1e1206"/><path d="M20 30c6-4 14-4 20-2" stroke="#ffd8d0" stroke-width="2" fill="none" opacity=".7"/>`;
  PIECES.thistle = `<rect x="4" y="4" width="56" height="56" rx="10" fill="#2a3018" opacity=".45"/>
      <g fill="#6a8a4a" stroke="#2e3e1c" stroke-width=".9"><path d="M30 58l-12-14 4-2-8-10 6 0-4-10 10 8 2-6 4 10z"/><path d="M34 58l12-16-4-2 8-8-6-1 4-9-10 7-2-5-4 10z"/></g>
      <g stroke="#3a4a24" stroke-width="2" fill="none"><path d="M32 58V24M32 40l-10-12M32 36l12-14"/></g>
      ${[[32, 20], [22, 26], [44, 20]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-4 2c0-4 8-4 8 0l-1 5h-6z" fill="#7a9a5a" stroke="#2e3e1c" stroke-width=".7"/><path d="M-4 1l-2-7M-2 0l-1-8M0 0v-9M2 0l1-8M4 1l2-7" stroke="#a860c0" stroke-width="2" stroke-linecap="round"/></g>`).join('')}`;
  Object.assign(PIECES, {
    whelp: `<path d="M8 30c-6-10 2-18 10-14l6 8z" fill="#7a1e14" stroke="#2a0806"/><path d="M56 30c6-10-2-18-10-14l-6 8z" fill="#7a1e14" stroke="#2a0806"/>
      <ellipse cx="32" cy="40" rx="15" ry="13" fill="#b0301c" stroke="#2a0806" stroke-width="1.4"/><path d="M24 44c4 4 12 4 16 0" stroke="#ffb070" stroke-width="2" fill="none"/>
      <circle cx="32" cy="24" r="11" fill="#c0381e" stroke="#2a0806" stroke-width="1.4"/><path d="M24 16l-3-8 7 5zM40 16l3-8-7 5z" fill="#3a0a06"/>
      <ellipse cx="27.5" cy="23" rx="2.6" ry="2" fill="#ffd34a"/><ellipse cx="36.5" cy="23" rx="2.6" ry="2" fill="#ffd34a"/><path d="M27.5 22v2M36.5 22v2" stroke="#2a0806" stroke-width="1.2"/>
      <path d="M28 30c2 2 6 2 8 0" stroke="#2a0806" stroke-width="1.2" fill="none"/><path d="M30 31c-1 4 1 6 2 7 1-1 3-3 2-7" fill="#ff8a3a" opacity=".85"/>`,
    lava: `<rect x="2" y="2" width="60" height="60" rx="10" fill="#3a0a06"/><path d="M6 20c10-6 18 4 28-2s16 2 24-4v40c-8 6-16-4-26 2s-18-2-26 4z" fill="#e0402a"/>
      <path d="M10 30c8-4 14 2 22-2s12 0 20-4M12 44c8-3 14 2 20-1s14 1 20-3" stroke="#ffcf5a" stroke-width="3" fill="none" stroke-linecap="round" class="glow"/>
      <circle cx="20" cy="26" r="3" fill="#ffe08a"/><circle cx="44" cy="40" r="2.4" fill="#ffe08a"/>`,
    tide: `<rect x="2" y="2" width="60" height="60" rx="12" fill="#1f5c7a" opacity=".9"/><path d="M6 24q8-6 16 0t16 0 16 0M6 38q8-6 16 0t16 0 16 0M6 52q8-6 16 0t16 0 16 0" stroke="#bfe6ff" stroke-width="2.4" fill="none" opacity=".75"/>`,
    hoard: `<ellipse cx="32" cy="52" rx="26" ry="6" fill="#000" opacity=".3"/><path d="M6 50c4-14 14-22 26-22s22 8 26 22z" fill="url(#lgGold)" stroke="#7a5a10" stroke-width="1.2"/>
      <g fill="#fff6c4" stroke="#b8860b" stroke-width=".8"><ellipse cx="20" cy="40" rx="5" ry="2.2"/><ellipse cx="34" cy="34" rx="5" ry="2.2"/><ellipse cx="44" cy="44" rx="5" ry="2.2"/></g>
      <path d="M26 30l4-10 6 8z" fill="#e0324b" stroke="#6a0a1a"/><circle cx="48" cy="34" r="3.5" fill="#3d7bff" stroke="#132a7a"/>`,
    clam: `<ellipse cx="32" cy="54" rx="22" ry="4" fill="#000" opacity=".3"/><path d="M8 40c2-16 14-24 24-24s22 8 24 24z" fill="url(#lgShell)" stroke="#5e5446" stroke-width="1.2"/>
      <path d="M8 40c6 10 42 10 48 0" fill="#d8cdb8" stroke="#5e5446" stroke-width="1.2"/><path d="M32 18v20M20 22l6 18M44 22l-6 18" stroke="#7a6e5c" stroke-width="1" opacity=".6"/>
      <circle cx="32" cy="40" r="5" fill="url(#rgPearl)" filter="url(#fGlow)"/>`,
    fairticket: `<ellipse cx="32" cy="57" rx="20" ry="3" fill="#000" opacity=".3"/>
      <g transform="rotate(-12 32 32)"><path d="M8 20h48v7a5 5 0 000 10v7H8v-7a5 5 0 000-10z" fill="#f3c34a" stroke="#6b4a10" stroke-width="2"/>
      <path d="M20 20v24" stroke="#6b4a10" stroke-width="1.2" stroke-dasharray="2 2"/><path d="M13 27v10" stroke="#c0392b" stroke-width="2.4"/>
      <path d="M38 25l2 4.4 4.8.6-3.5 3.3.9 4.7-4.2-2.3-4.2 2.3.9-4.7-3.5-3.3 4.8-.6z" fill="#c0392b"/><path d="M26 40h22" stroke="#6b4a10" stroke-width="1" opacity=".6"/></g>
      <g class="glow"><path d="M54 8l1.4 3 3 .4-2.2 2 .6 3-2.8-1.5-2.8 1.5.6-3-2.2-2 3-.4z" fill="#fff6c8"/></g>`,
    psleep: `<ellipse cx="32" cy="58" rx="14" ry="3" fill="#000" opacity=".3"/>
      <path d="M26 6h12v4h-2v8c10 3 16 11 16 21 0 11-9 18-20 18S12 50 12 39c0-10 6-18 16-21v-8h-2z" fill="#e8f1f4" stroke="#2b1b0d" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M14.5 36h35c.5 1 .5 2 .5 3 0 9.5-8 16-18 16s-18-6.5-18-16c0-1 0-2 .5-3z" fill="#7c6ad8"/><path d="M15 40q17 5 34 0" stroke="#43358f" stroke-width="1.4" fill="none" opacity=".6"/>
      <path d="M25 4h14v4H25z" fill="#9a6a3a" stroke="#2b1b0d" stroke-width="1.2"/><path d="M19 30q2-6 8-9" stroke="#fff" stroke-width="2.4" opacity=".7" fill="none" stroke-linecap="round"/><text x="34" y="51" font-size="10" text-anchor="middle" fill="#fff" font-family="Georgia" font-weight="700">z</text><text x="41" y="45" font-size="7" text-anchor="middle" fill="#fff" font-family="Georgia">z</text>`,
    pgiant: `<ellipse cx="32" cy="58" rx="14" ry="3" fill="#000" opacity=".3"/>
      <path d="M26 6h12v4h-2v8c10 3 16 11 16 21 0 11-9 18-20 18S12 50 12 39c0-10 6-18 16-21v-8h-2z" fill="#e8f1f4" stroke="#2b1b0d" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M14.5 36h35c.5 1 .5 2 .5 3 0 9.5-8 16-18 16s-18-6.5-18-16c0-1 0-2 .5-3z" fill="#d6283a"/><path d="M15 40q17 5 34 0" stroke="#7a1020" stroke-width="1.4" fill="none" opacity=".6"/>
      <path d="M25 4h14v4H25z" fill="#9a6a3a" stroke="#2b1b0d" stroke-width="1.2"/><path d="M19 30q2-6 8-9" stroke="#fff" stroke-width="2.4" opacity=".7" fill="none" stroke-linecap="round"/><path d="M27 47l3-6h4l-1 3h4l-6 8 1-5h-4z" fill="#f3d36a"/>`,
    pquick: `<ellipse cx="32" cy="58" rx="14" ry="3" fill="#000" opacity=".3"/>
      <path d="M26 6h12v4h-2v8c10 3 16 11 16 21 0 11-9 18-20 18S12 50 12 39c0-10 6-18 16-21v-8h-2z" fill="#e8f1f4" stroke="#2b1b0d" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M14.5 36h35c.5 1 .5 2 .5 3 0 9.5-8 16-18 16s-18-6.5-18-16c0-1 0-2 .5-3z" fill="#c9d4dc"/><path d="M15 40q17 5 34 0" stroke="#6e7a86" stroke-width="1.4" fill="none" opacity=".6"/>
      <path d="M25 4h14v4H25z" fill="#9a6a3a" stroke="#2b1b0d" stroke-width="1.2"/><path d="M19 30q2-6 8-9" stroke="#fff" stroke-width="2.4" opacity=".7" fill="none" stroke-linecap="round"/><path d="M33 40l-5 8h4l-2 7 7-9h-4l2-6z" fill="#f3d36a" stroke="#6b4a10" stroke-width=".6"/><circle cx="24" cy="44" r="1.4" fill="#fff"/><circle cx="41" cy="48" r="1.2" fill="#fff"/>`,
    page: `<ellipse cx="32" cy="58" rx="18" ry="3" fill="#000" opacity=".3"/>
      <path d="M14 8h30l6 8v38l-4-3-4 3-4-3-4 3-4-3-4 3-4-3-4 3z" fill="#f3e2b8" stroke="#2b1b0d" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M44 8v8h6" fill="#e2cc98" stroke="#2b1b0d" stroke-width="1.2"/>
      <path d="M19 20h22M19 26h24M19 32h20M19 38h23M19 44h14" stroke="#8a6a3a" stroke-width="1.4"/>
      <path d="M38 46c4-2 8 1 7 5" stroke="#c0392b" stroke-width="1.6" fill="none"/>`,
    fairtent: `<ellipse cx="32" cy="57" rx="22" ry="3" fill="#000" opacity=".3"/>
      <path d="M32 6v8" stroke="#2b1b0d" stroke-width="1.6"/><path d="M32 6l10 3-10 3z" fill="#c0392b" stroke="#2b1b0d" stroke-width=".9"/>
      <path d="M32 14L8 34h48z" fill="#f3e2b8" stroke="#2b1b0d" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M32 14L14 34h6zM32 14L26 34h6zM32 14L38 34h6zM32 14L50 34h6z" fill="#c0392b"/>
      <path d="M8 34h48l-3 6h-42z" fill="#2e6f9e" stroke="#2b1b0d" stroke-width="1.2"/><path d="M13 40l-1 2M21 40l-1 2M29 40l-1 2M37 40l-1 2M45 40l-1 2" stroke="#f3d36a" stroke-width="1.6"/>
      <path d="M12 40h40v16H12z" fill="#f3e2b8" stroke="#2b1b0d" stroke-width="1.4"/><path d="M18 40v16M26 40v16M38 40v16M46 40v16" stroke="#c0392b" stroke-width="3" opacity=".85"/>
      <path d="M27 56v-9q5-5 10 0v9z" fill="#3a2412" stroke="#2b1b0d" stroke-width="1"/>`,
    horseshoe: `<ellipse cx="32" cy="58" rx="16" ry="3" fill="#000" opacity=".3"/>
      <path d="M14 52V30a18 18 0 0136 0v22h-9V30a9 9 0 00-18 0v22z" fill="#e9be43" stroke="#6b4a10" stroke-width="2" stroke-linejoin="round"/>
      <path d="M17 49V30a15 15 0 018-13" stroke="#fff6c8" stroke-width="2" fill="none" opacity=".75" stroke-linecap="round"/>
      <g fill="#6b4a10"><circle cx="18.5" cy="44" r="1.6"/><circle cx="18" cy="34" r="1.6"/><circle cx="22" cy="23" r="1.6"/><circle cx="45.5" cy="44" r="1.6"/><circle cx="46" cy="34" r="1.6"/><circle cx="42" cy="23" r="1.6"/></g>
      <path d="M50 10l1.4 3 3 .4-2.2 2 .6 3-2.8-1.5-2.8 1.5.6-3-2.2-2 3-.4z" fill="#fff6c8"/><path d="M10 14l.9 2 2 .3-1.5 1.3.4 2-1.8-1-1.8 1 .4-2-1.5-1.3 2-.3z" fill="#fff6c8"/>`,
    chowder: `<ellipse cx="32" cy="58" rx="14" ry="3" fill="#000" opacity=".3"/>
      <path d="M26 6h12v6l2 6c8 4 10 10 10 18v14c0 6-4 8-10 8H24c-6 0-10-2-10-8V36c0-8 2-14 10-18l2-6z" fill="#9fc8c0" opacity=".55" stroke="#3a5a54" stroke-width="1.4"/>
      <path d="M16 36c0-2 4-4 16-4s16 2 16 4v14c0 4-3 6-8 6H24c-5 0-8-2-8-6z" fill="#d89a48"/><path d="M16 36c4 2 28 2 32 0" stroke="#f2c27a" stroke-width="2" fill="none"/>
      <g fill="#f4e2c0"><circle cx="24" cy="42" r="2.2"/><circle cx="36" cy="45" r="2"/><circle cx="30" cy="49" r="1.6"/></g><circle cx="41" cy="40" r="1.8" fill="#6a9a3a"/>
      <rect x="25" y="2" width="14" height="7" rx="2" fill="#8a5a2c" stroke="#4a2a10"/><path d="M20 22c-2 4-3 9-3 13" stroke="#fff" stroke-width="2.4" opacity=".6" fill="none" stroke-linecap="round"/>`,
    coral: `<path d="M8 54c2-8 10-12 24-12s22 4 24 12z" fill="#4a4e4a"/>
      <g fill="none" stroke-linecap="round" stroke-width="5"><path d="M24 46V30l-6-8M24 34l7-8M24 26v-8" stroke="#c8645a"/><path d="M40 46V24l6-8M40 30l-7-6M46 16l4-6" stroke="#d8806a"/><path d="M32 46V36" stroke="#a84a44"/></g>
      <g fill="#f0c8b0"><circle cx="18" cy="21" r="2.4"/><circle cx="31" cy="25" r="2.4"/><circle cx="24" cy="17" r="2.4"/><circle cx="50" cy="9" r="2.4"/><circle cx="33" cy="23" r="2"/></g>`,
    kelp: `<ellipse cx="32" cy="40" rx="26" ry="18" fill="#2a5a3a"/>
      <g fill="none" stroke-linecap="round" stroke-width="4"><path d="M10 40c10-14 20 10 30-6s14 8 16 2" stroke="#4f8a3a"/><path d="M12 48c12-10 18 6 28-4s12 2 14-2" stroke="#6aa84f"/><path d="M16 30c8-6 14 4 22-2s10-4 12 0" stroke="#3d7a32"/></g>
      <circle cx="34" cy="40" r="4" fill="#ffe680"/><path d="M34 34v-2M34 48v-2M28 40h-2M42 40h-2" stroke="#fff3b0" stroke-width="2" stroke-linecap="round"/>`,
    crab: `<g stroke="#b8341f" stroke-width="3.2" stroke-linecap="round" fill="none"><path d="M18 40l-10 6M18 44l-8 10M46 40l10 6M46 44l8 10M20 30l-8-10M44 30l8-10"/></g>
      <path d="M6 14c-4 4 0 10 6 8l2-4c-4 0-4-3-2-5z" fill="#e2452a"/><path d="M58 14c4 4 0 10-6 8l-2-4c4 0 4-3 2-5z" fill="#e2452a"/>
      <ellipse cx="32" cy="38" rx="18" ry="12" fill="#e2452a"/><path d="M16 36c4-8 28-8 32 0-8-3-24-3-32 0z" fill="#ff6a4a"/>
      <g fill="#fff"><circle cx="26" cy="26" r="3.6"/><circle cx="38" cy="26" r="3.6"/></g><g fill="#222"><circle cx="26" cy="26" r="1.8"/><circle cx="38" cy="26" r="1.8"/></g>
      <path d="M24 31v-4M40 31v-4" stroke="#b8341f" stroke-width="2"/><circle cx="56" cy="16" r="5" fill="#f6cd45" stroke="#9c6f06" stroke-width="1.5"/>`,
  });
  PIECES.runestone = PIECES.rune;
  // Tougher stumps and richer veins: recoloured variants.
  PIECES.stumpoak = PIECES.stump.replace(/#ddb072/g, '#b98a52').replace(/#b07f45/g, '#6e4018').replace(/#6b4423/g, '#3e2810').replace(/#8c5e2c/g, '#4a2a10');
  PIECES.stumpiron = PIECES.stump.replace(/#ddb072/g, '#8a6a5a').replace(/#b07f45/g, '#3e2a22').replace(/#6b4423/g, '#2a272e').replace(/#4f3217/g, '#1c1a20').replace(/#8c5e2c/g, '#2a1a14')
    + '<path d="M12 28c10-4 30-4 40 0" stroke="#c9d3de" stroke-opacity=".5" stroke-width="1.5" fill="none"/>';
  PIECES.veinsilver = PIECES.vein.replace(/#ff9a3c/g, '#eef3f8').replace(/#ffbe78/g, '#ffffff');
  PIECES.veinstar = PIECES.vein.replace(/#ff9a3c/g, '#a78bfa').replace(/#ffbe78/g, '#e6d8ff')
    + '<path d="M52 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#e6d8ff"/>';
  // Chest tiers: recolour the locked chest.
  PIECES.lockedgold = PIECES.locked.replace(/#98a1ab/g, '#f2c230').replace(/#6f7882/g, '#a87b0c').replace(/#7a4b22/g, '#5a2a14').replace(/#8f5a2a/g, '#6e3418').replace(/#e8c34a/g, '#fff3b0')
    + '<g fill="#fff6c0"><path d="M10 14l2-4 2 4-2 4z"/><path d="M52 10l2-4 2 4-2 4z"/></g>';
  PIECES.lockedcrystal = PIECES.locked.replace(/#98a1ab/g, '#7fdcff').replace(/#6f7882/g, '#3a8fd0').replace(/#7a4b22/g, '#3a2a6a').replace(/#8f5a2a/g, '#4b3a8a').replace(/#4b2d12/g, '#241a48').replace(/#5d3815/g, '#2e2260').replace(/#e8c34a/g, '#c9f3ff')
    + '<g fill="#bff0ff"><path d="M6 20l3-7 3 7-3 4z"/><path d="M52 14l3-7 3 7-3 4z"/><path d="M30 6l2-5 2 5-2 3z"/></g>';
  // Key tiers.
  const keyArt = (c1, c2, extra = '') => `<g transform="rotate(-35 32 32)"><circle cx="19" cy="32" r="11" fill="none" stroke="${c2}" stroke-width="7.5"/><circle cx="19" cy="32" r="11" fill="none" stroke="${c1}" stroke-width="5"/>
      <path d="M30 32h27M50 32v10M56 32v8" stroke="${c2}" stroke-width="7.5" stroke-linecap="round"/><path d="M30 32h27M50 32v10M56 32v8" stroke="${c1}" stroke-width="5" stroke-linecap="round"/>
      <path d="M12 27a8 8 0 0 1 8-5" stroke="#fff" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/></g>${extra}`;
  PIECES.key1 = keyArt('#c98a4a', '#6e4520');
  PIECES.key2 = keyArt('#f6cd45', '#9c6f06', '<g fill="#fff6c0"><path d="M50 8l2-5 2 5-2 4z"/><path d="M8 48l2-4 2 4-2 3z"/></g>');
  PIECES.key3 = keyArt('#a8e6ff', '#3a8fd0', '<g fill="#e8fbff"><path d="M48 6l3-6 3 6-3 5z"/><path d="M6 46l2-5 2 5-2 4z"/><path d="M56 50l2-4 2 4-2 3z"/></g>');
  // Higher-rank enemies.
  PIECES.gbrute = `<path d="M54 8L44 40" stroke="#5a3616" stroke-width="5" stroke-linecap="round"/><circle cx="54" cy="8" r="7" fill="#6b4423"/>
      <g fill="#c9ced6"><path d="M54 0l2 4-4 0z"/><path d="M61 8l-4 2 0-4z"/><path d="M47 8l4-2 0 4z"/></g>
      <path d="M8 60c0-14 10-22 24-22s24 8 24 22z" fill="#3e6b2c"/><path d="M14 52h36" stroke="#6b4423" stroke-width="5"/>
      <circle cx="32" cy="30" r="15" fill="#4f8a36"/>
      <path d="M15 24c2-12 32-12 34 0-6-4-28-4-34 0z" fill="#5d6672"/><path d="M15 22c-6-4-10-12-8-18 4 4 8 8 12 12zM49 22c6-4 10-12 8-18-4 4-8 8-12 12z" fill="#e6dcc8"/>
      <ellipse cx="25" cy="31" rx="3.4" ry="3" fill="#ffdf3a"/><ellipse cx="39" cy="31" rx="3.4" ry="3" fill="#ffdf3a"/><circle cx="25" cy="31.5" r="1.5" fill="#300"/><circle cx="39" cy="31.5" r="1.5" fill="#300"/>
      <path d="M24 39c5 3 11 3 16 0" stroke="#1d3312" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M26 39l2 4 2-3M34 39l2 3 2-4" fill="#fff"/>`;
  PIECES.dgiant = `<path d="M54 4L46 56" stroke="#5a3616" stroke-width="4"/><path d="M54 4c8 2 10 10 6 16-4-2-8-6-8-10z M54 4c-8 2-10 10-6 16 4-2 8-6 8-10z" fill="#c9ced6" stroke="#7d8793" stroke-width="1.5"/>
      <path d="M8 62c0-16 10-24 24-24s24 8 24 24z" fill="#c9a227"/><path d="M20 44h24l-4 16H24z" fill="#e8c34a"/><circle cx="32" cy="50" r="4" fill="#7fdcff"/>
      <ellipse cx="32" cy="28" rx="14" ry="12" fill="#e6b58c"/>
      <path d="M16 32c2 18 30 18 32 0-5 5-10 8-16 8s-11-3-16-8z" fill="#8a3a12"/><path d="M24 36c3 10 13 10 16 0" fill="#6e2c0c"/>
      <path d="M16 24c0-16 32-16 32 0z" fill="#d6b03a"/><rect x="15" y="22" width="34" height="5" rx="2" fill="#a87b0c"/>
      <path d="M16 20c-8-4-12-12-10-18 4 6 9 10 14 12zM48 20c8-4 12-12 10-18-4 6-9 10-14 12z" fill="#f1ead8"/>
      <circle cx="26.5" cy="29" r="1.6" fill="#222"/><circle cx="37.5" cy="29" r="1.6" fill="#222"/>`;
  PIECES.wall = PIECES.swall;

  // Wide keeps (3 tiles).

  // ---------- boss portraits: full 3x2 canvases (192x128), ink-illustration style ----------
  const TALL = {
    dragon: `<defs>
        <linearGradient id="bdWing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a2a18"/><stop offset=".55" stop-color="#5e140a"/><stop offset="1" stop-color="#2e0804"/></linearGradient>
        <radialGradient id="bdBody" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#e0582c"/><stop offset=".5" stop-color="#a42a14"/><stop offset="1" stop-color="#4a0e06"/></radialGradient>
        <linearGradient id="bdBelly" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d48a"/><stop offset="1" stop-color="#b8742a"/></linearGradient>
        <linearGradient id="bdHorn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4e6c4"/><stop offset="1" stop-color="#8a7448"/></linearGradient>
        <radialGradient id="bdHeat" cx="50%" cy="60%" r="60%"><stop offset="0" stop-color="#ff9a3c" stop-opacity=".55"/><stop offset="1" stop-color="#ff6a1a" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="96" cy="70" rx="96" ry="62" fill="url(#bdHeat)"/>
      <!-- wings -->
      <g stroke="#1e0f06" stroke-width="1.5" stroke-linejoin="round">
        <path d="M80 62 46 18 30 4 6 10 18 26 4 40 22 48 10 64 32 68 26 84 52 80 70 84z" fill="url(#bdWing)"/>
        <path d="M112 62 146 18 162 4 186 10 174 26 188 40 170 48 182 64 160 68 166 84 140 80 122 84z" fill="url(#bdWing)"/>
      </g>
      <g stroke="#2a0602" stroke-width="2.2" stroke-linecap="round" fill="none">
        <path d="M80 62 30 4M80 62 6 10M78 64 4 40M76 68 10 64M74 74 26 84"/>
        <path d="M112 62 162 4M112 62 186 10M114 64 188 40M116 68 182 64M118 74 166 84"/>
      </g>
      <g stroke="#e0603a" stroke-width=".8" opacity=".35" fill="none"><path d="M60 40q-10 8-18 6M56 56q-14 2-24-2M150 40q10 8 18 6M136 56q14 2 24-2"/></g>
      <!-- tail curling round the hoard -->
      <path d="M118 104c24 6 46 0 50-14 3-10-6-16-14-12-6 3-5 11 1 12" fill="none" stroke="#1e0f06" stroke-width="9" stroke-linecap="round"/>
      <path d="M118 104c24 6 46 0 50-14 3-10-6-16-14-12-6 3-5 11 1 12" fill="none" stroke="#9a2414" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M155 90l9-10 2 12z" fill="#5e140a" stroke="#1e0f06" stroke-width="1.2"/>
      <!-- the hoard -->
      <path d="M2 128c8-14 26-22 50-22 16-6 32-8 44-6 14-2 30 0 46 6 24 0 42 8 48 22z" fill="url(#lgGold)" stroke="#6a4a08" stroke-width="1.2"/>
      <g fill="#fff3b0" stroke="#9a7010" stroke-width=".7"><ellipse cx="22" cy="118" rx="6" ry="2.4"/><ellipse cx="44" cy="112" rx="6" ry="2.4"/><ellipse cx="150" cy="114" rx="6" ry="2.4"/><ellipse cx="172" cy="120" rx="6" ry="2.4"/><ellipse cx="128" cy="120" rx="5" ry="2"/><ellipse cx="62" cy="122" rx="5" ry="2"/></g>
      <path d="M34 120l5-11 6 9z" fill="#e0324b" stroke="#5a0814"/><circle cx="160" cy="124" r="3.4" fill="#3d7bff" stroke="#132a7a"/><path d="M104 122l8-4 4 6-8 3z" fill="#c9cfd6" stroke="#4a5560"/>
      <!-- haunches & body -->
      <ellipse cx="96" cy="88" rx="36" ry="24" fill="url(#bdBody)" stroke="#1e0f06" stroke-width="1.6"/>
      <path d="M62 92c-4 10-2 18 4 22h14c-2-6 0-12 4-16z" fill="#8a2010" stroke="#1e0f06" stroke-width="1.4"/>
      <path d="M130 92c4 10 2 18-4 22h-14c2-6 0-12-4-16z" fill="#8a2010" stroke="#1e0f06" stroke-width="1.4"/>
      <g fill="#f4e6c4" stroke="#1e0f06" stroke-width=".8"><path d="M64 114l-4 4 6-1zM70 114l-2 5 4-3zM76 114l1 5 2-4zM128 114l4 4-6-1zM122 114l2 5-4-3zM116 114l-1 5-2-4z"/></g>
      <!-- belly plates up the chest and neck -->
      <path d="M84 104c-2-14 0-28 4-40 2-10 4-18 8-24 4 6 6 14 8 24 4 12 6 26 4 40z" fill="url(#bdBelly)" stroke="#1e0f06" stroke-width="1.2"/>
      <g stroke="#8a5420" stroke-width="1" fill="none" opacity=".8"><path d="M86 96h20M86 88h20M87 80h18M88 72h16M89 64h14M90 56h12M92 48h8"/></g>
      <!-- neck -->
      <path d="M86 66c-6-14-4-28 4-38h12c8 10 10 24 4 38" fill="none" stroke="#1e0f06" stroke-width="1.4"/>
      <path d="M86 66c-6-14-4-28 4-38" fill="none" stroke="#a42a14" stroke-width="4" opacity=".9"/><path d="M106 66c6-14 4-28-4-38" fill="none" stroke="#7a1a0c" stroke-width="4" opacity=".9"/>
      <g fill="#3a0a06" stroke="#1e0f06" stroke-width=".8"><path d="M83 44l-6-2 5 6zM82 54l-7-1 6 6zM109 44l6-2-5 6zM110 54l7-1-6 6z"/></g>
      <!-- head -->
      <path d="M78 24c-2-12 8-20 18-20s20 8 18 20l-2 8c-2 6-8 10-16 10s-14-4-16-10z" fill="url(#bdBody)" stroke="#1e0f06" stroke-width="1.6"/>
      <path d="M82 28q14 16 28 0-2 10-14 12-12-2-14-12z" fill="#7a1a0c" stroke="#1e0f06" stroke-width="1.2"/>
      <g fill="#f4ecd8" stroke="#1e0f06" stroke-width=".6"><path d="M86 34l2 5 1.5-4zM91 36l1.5 4 1.5-4zM100 36l1.5 4 1.5-4zM105 34l1.5 5 2-5z"/></g>
      <path d="M82 6c-6-4-12-4-18 2 6-1 10 1 12 6zM110 6c6-4 12-4 18 2-6-1-10 1-12 6z" fill="url(#bdHorn)" stroke="#1e0f06" stroke-width="1.2"/>
      <path d="M80 10c-10-10-20-10-26-2 8-2 14 2 18 10zM112 10c10-10 20-10 26-2-8-2-14 2-18 10z" fill="url(#bdHorn)" stroke="#1e0f06" stroke-width="1.2"/>
      <path d="M83 18q6-3 11 1M98 19q5-4 11-1" stroke="#1e0f06" stroke-width="2" fill="none" stroke-linecap="round"/>
      <g filter="url(#fGlow)"><path d="M84 22q4-3 9 0-4 3-9 0zM99 22q5-3 9 0-5 3-9 0z" fill="#ffd34a"/></g>
      <path d="M88.5 20.5v3M103.5 20.5v3" stroke="#1e0402" stroke-width="1.4"/>
      <circle cx="92" cy="29" r="1.1" fill="#1e0f06"/><circle cx="100" cy="29" r="1.1" fill="#1e0f06"/>
      <g fill="none" stroke="#c8b8a0" stroke-width="1" opacity=".55" stroke-linecap="round"><path d="M90 28c-4-3-6-6-4-10M102 28c4-3 6-6 4-10"/></g>
      <path d="M86 12c3-3 7-4 10-4" stroke="#ffb070" stroke-width="1.4" opacity=".6" fill="none"/>`,
    siren: `<defs>
        <linearGradient id="bsTail" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4fd1bd"/><stop offset=".5" stop-color="#1f8a7a"/><stop offset="1" stop-color="#0e4a44"/></linearGradient>
        <linearGradient id="bsHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c5a74"/><stop offset="1" stop-color="#0c2a3a"/></linearGradient>
        <radialGradient id="bsSkin" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#f4d0b0"/><stop offset="1" stop-color="#c88e64"/></radialGradient>
        <linearGradient id="bsRock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a8a8e"/><stop offset="1" stop-color="#2e3a40"/></linearGradient>
        <radialGradient id="bsGlow" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#bff0ff" stop-opacity=".45"/><stop offset="1" stop-color="#bff0ff" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="96" cy="56" rx="70" ry="56" fill="url(#bsGlow)"/>
      <!-- the rock she sits on -->
      <path d="M34 128c4-22 20-34 40-34 12-6 30-8 46-2 20 0 34 14 40 36z" fill="url(#bsRock)" stroke="#1e0f06" stroke-width="1.4"/>
      <g stroke="#1e0f06" stroke-width=".8" opacity=".5" fill="none"><path d="M60 110l10 6M120 104l8 10M90 118l6-8"/></g>
      <g fill="#2e7a4a" opacity=".85"><path d="M44 112c4-6 10-6 14 0zM140 116c4-6 10-6 14 0z"/></g>
      <!-- hair flowing behind -->
      <path d="M84 20c-10 10-14 30-16 50-2 14-8 24-14 30 14-2 22-12 26-26 2-10 4-22 6-34zM106 18c14 6 22 22 26 40 4 16 10 26 18 32-14 0-24-8-30-24-4-12-8-26-12-38z" fill="url(#bsHair)" stroke="#1e0f06" stroke-width="1.2"/>
      <!-- tail: hips curling over the rock into a fin -->
      <path d="M82 82c-4 14 0 26 14 30 18 6 36 2 48-8 8-6 12-16 12-26-6 8-14 14-24 16-12 2-24-2-32-8-4-2-10-4-18-4z" fill="url(#bsTail)" stroke="#1e0f06" stroke-width="1.5"/>
      <g fill="none" stroke="#bff0e6" stroke-width=".8" opacity=".55"><path d="M90 92q4 3 8 0M100 98q4 3 8 0M112 100q4 3 8 0M124 98q4 3 8 0M136 92q4 3 8 0M94 104q4 3 8 0M106 108q4 3 8 0M120 108q4 3 8 0"/></g>
      <path d="M156 78c4-14 14-20 26-18-6 4-8 10-8 16 8-4 14-2 16 4-10-2-20 2-28 8z" fill="#3fc1b0" stroke="#1e0f06" stroke-width="1.3"/>
      <path d="M162 76l18-12M164 80l20-2" stroke="#0e4a44" stroke-width=".9" opacity=".7"/>
      <!-- torso -->
      <path d="M84 84c-2-10-2-22 2-30l4-4h12l4 4c4 8 4 20 2 30z" fill="url(#bsSkin)" stroke="#1e0f06" stroke-width="1.3"/>
      <path d="M86 62c2-6 6-8 8-6l2 6-2 6c-4 2-8 0-8-6zM110 62c-2-6-6-8-8-6l-2 6 2 6c4 2 8 0 8-6z" fill="#f2b8c0" stroke="#7a3a44" stroke-width="1"/>
      <path d="M88 59l4 5M106 59l-4 5" stroke="#7a3a44" stroke-width=".8"/>
      <path d="M86 52q10 8 20 0" fill="none" stroke="#f4f0ff" stroke-width="2.2" stroke-dasharray="1.6 1.6"/><circle cx="96" cy="56.5" r="2.2" fill="url(#rgPearl)" stroke="#8a8aa8" stroke-width=".5"/>
      <path d="M88 78h20" stroke="#c9a227" stroke-width="2"/>
      <!-- arms: one raising the trident, one resting on the rock -->
      <path d="M86 54c-8 4-14 8-16 2l-2-12" fill="none" stroke="#1e0f06" stroke-width="7" stroke-linecap="round"/>
      <path d="M86 54c-8 4-14 8-16 2l-2-12" fill="none" stroke="#e2b088" stroke-width="5" stroke-linecap="round"/>
      <path d="M106 54c8 6 14 14 18 24" fill="none" stroke="#1e0f06" stroke-width="7" stroke-linecap="round"/>
      <path d="M106 54c8 6 14 14 18 24" fill="none" stroke="#e2b088" stroke-width="5" stroke-linecap="round"/>
      <path d="M64 6v118" stroke="#1e0f06" stroke-width="4" stroke-linecap="round"/><path d="M64 6v118" stroke="url(#lgGold)" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M56 2v10q0 6 8 6t8-6V2M64 0v18" stroke="#1e0f06" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M56 2v10q0 6 8 6t8-6V2M64 0v18" stroke="#e8c050" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="64" cy="20" r="2.4" fill="url(#rgPearl)" stroke="#6a7a8a" stroke-width=".5"/>
      <ellipse cx="68" cy="43" rx="3.6" ry="4" fill="#e2b088" stroke="#1e0f06" stroke-width="1"/>
      <!-- head -->
      <path d="M92 40h8v12h-8z" fill="url(#bsSkin)" stroke="#1e0f06" stroke-width="1"/>
      <path d="M86 26c0-10 4-16 10-16s10 6 10 16c0 8-4 16-10 16s-10-8-10-16z" fill="url(#bsSkin)" stroke="#1e0f06" stroke-width="1.3"/>
      <path d="M89.5 24.5q2.5-1.6 5 0M97.5 24.5q2.5-1.6 5 0" stroke="#2a1a10" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      <path d="M90 28q2-1.6 4 0-2 1.4-4 0zM98 28q2-1.6 4 0-2 1.4-4 0z" fill="#1c5a74"/>
      <path d="M96 29l-1.2 4.5h2.4" stroke="#8a5a3a" stroke-width=".7" fill="none"/>
      <path d="M93.5 36.5q2.5 1.4 5 0" stroke="#a83a3a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <!-- hair framing the face, over the shoulders -->
      <path d="M86 26c-2-12 4-20 10-20s14 6 12 20c-2-8-6-12-12-12s-8 4-10 12z" fill="url(#bsHair)" stroke="#1e0f06" stroke-width="1"/>
      <path d="M86 24c-4 10-4 22 0 32 2-10 2-20 2-28zM106 24c4 10 6 22 2 34-2-10-2-20-4-30z" fill="url(#bsHair)" stroke="#1e0f06" stroke-width="1"/>
      <!-- crown -->
      <path d="M86 12l2-8 4 5 4-7 4 7 4-5 2 8z" fill="url(#lgGold)" stroke="#6a4a08" stroke-width="1"/>
      <circle cx="96" cy="5" r="2" fill="url(#rgPearl)" stroke="#8a8aa8" stroke-width=".5"/>
      <!-- waves at her tail -->
      <path d="M0 122q12-8 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0V128H0z" fill="#2a6a7a" opacity=".85"/>
      <path d="M0 122q12-8 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0" fill="none" stroke="#dff6ff" stroke-width="1.4" opacity=".7"/>`,
  };
  const WIDE = {
    warchief: `<ellipse cx="96" cy="60" rx="46" ry="4" fill="#000" opacity=".35"/>
      <path d="M150 4l-26 54" stroke="#4a2a10" stroke-width="5" stroke-linecap="round"/><path d="M150 2c14 2 22 14 18 28-8-4-14-4-22 0 0-10 0-20 4-28z" fill="#8b939c" stroke="#2a2018" stroke-width="1.4"/>
      <path d="M58 60c-2-14 6-26 16-30h44c10 4 18 16 16 30z" fill="#5a3a1e" stroke="#2a1608" stroke-width="1.4"/><path d="M70 40h52M68 50h56" stroke="#2a1608" stroke-width="1.2" opacity=".6"/>
      <path d="M62 36l-10 10 6 6M130 36l10 10-6 6" stroke="#4f7d34" stroke-width="9" stroke-linecap="round"/>
      <circle cx="96" cy="22" r="17" fill="#6aa84f" stroke="#2c4a1c" stroke-width="1.6"/>
      <path d="M78 18c-8-2-14 2-16 8 6-2 12-2 16 0zM114 18c8-2 14 2 16 8-6-2-12-2-16 0z" fill="#5f9a44" stroke="#2c4a1c"/>
      <path d="M78 12c4-12 32-12 36 0v4H78z" fill="#8b939c" stroke="#2a2018" stroke-width="1.2"/><path d="M80 6l-8-6 4 10M112 6l8-6-4 10" fill="#e8d2a2" stroke="#5a4210"/>
      <ellipse cx="89" cy="22" rx="3.2" ry="3.6" fill="#ffe14a"/><ellipse cx="103" cy="22" rx="3.2" ry="3.6" fill="#ffe14a"/><circle cx="89" cy="23" r="1.5" fill="#1e1206"/><circle cx="103" cy="23" r="1.5" fill="#1e1206"/>
      <path d="M86 32c6 4 14 4 20 0" stroke="#2c4a1c" stroke-width="2" fill="none"/><path d="M89 32l2 5 2-5M99 32l2 5 2-5" fill="#fff6d6"/>
      <path d="M86 16l6 4M106 16l-6 4" stroke="#2c4a1c" stroke-width="2"/><circle cx="96" cy="44" r="4" fill="#c9a227" stroke="#5a4210"/>`,
    golem: `<ellipse cx="96" cy="61" rx="54" ry="4" fill="#000" opacity=".35"/>
      <path d="M44 60c-4-10 0-24 10-30l14 2-4 28zM148 60c4-10 0-24-10-30l-14 2 4 28z" fill="#6f6a62" stroke="#2a2622" stroke-width="1.4"/>
      <path d="M38 60l6-14 16 4-2 10zM154 60l-6-14-16 4 2 10z" fill="#5d5651" stroke="#2a2622"/>
      <path d="M64 60c-4-18 2-34 32-34s36 16 32 34z" fill="url(#rgRock)" stroke="#2a2622" stroke-width="1.6"/>
      <path d="M78 36l8 10-4 10M110 34l-6 12 6 8M96 40v16" stroke="#2a2622" stroke-width="1.4" fill="none"/>
      <path d="M86 44l4-2 4 4M104 46l4-3 3 3" stroke="#5fe39a" stroke-width="2" fill="none" opacity=".8" class="glow"/>
      <path d="M74 26c0-16 10-24 22-24s22 8 22 24c-6 4-38 4-44 0z" fill="#7f7a72" stroke="#2a2622" stroke-width="1.6"/>
      <path d="M80 18h12M100 18h12" stroke="#2a2622" stroke-width="3"/><path d="M82 19h8M102 19h8" stroke="#7fffd4" stroke-width="2.4" class="glow"/>
      <path d="M88 26h16" stroke="#2a2622" stroke-width="2"/><path d="M80 8l6 6M112 8l-6 6" stroke="#5d5651" stroke-width="1.4"/>
      <g fill="#5d8a2c" opacity=".85"><path d="M70 30c4-4 8-4 10 0z"/><path d="M112 28c4-4 8-4 10 0z"/></g>`,
    gkeep: `<rect x="8" y="52" width="176" height="10" rx="3" fill="#3b2410"/>
      <g fill="#6e4521" stroke="#3b2410" stroke-width="1.5"><path d="M4 56V22l5-8 5 8v34z"/><path d="M15 56V26l5-8 5 8v30z"/><path d="M167 56V26l5-8 5 8v30z"/><path d="M178 56V22l5-8 5 8v34z"/></g>
      <rect x="28" y="28" width="136" height="26" fill="#7a4d24"/><g stroke="#55331a" stroke-width="2"><path d="M28 34h136M28 41h136M28 48h136"/></g>
      <path d="M16 31L96 4l80 27z" fill="#8f6a3a" stroke="#4a2c12" stroke-width="2"/><path d="M16 31L96 4v27z" fill="#a57c45"/>
      <g stroke="#6b4c25" stroke-width="2" opacity=".75"><path d="M36 26L96 9M58 30L96 16M154 26L96 9M134 30L96 16"/></g>
      <path d="M86 1l20 10M106 1L86 11" stroke="#3b2410" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M82 54V41a14 14 0 0 1 28 0v13z" fill="#1e1006"/><path d="M96 28v26" stroke="#3b2410" stroke-width="1.5"/>
      <circle cx="96" cy="22" r="5.5" fill="#efe6d0"/><circle cx="94" cy="21.5" r="1.4" fill="#222"/><circle cx="98" cy="21.5" r="1.4" fill="#222"/><path d="M93.5 25h5" stroke="#222" stroke-width="1"/>
      <g class="flame"><rect x="48" y="36" width="9" height="9" rx="1.5" fill="#ffb347"/><rect x="135" y="36" width="9" height="9" rx="1.5" fill="#ffb347"/></g>
      <path d="M40 14v20" stroke="#3b2410" stroke-width="2"/><path d="M40 14h15l-4 5 4 5H40z" fill="#c0392b"/>
      <path d="M152 14v20" stroke="#3b2410" stroke-width="2"/><path d="M152 14h-15l4 5-4 5h11z" fill="#c0392b"/>`,
    hall: `<path d="M0 44L26 8l22 20L96 0l48 28 22-20 26 36v20H0z" fill="#3f434b"/>
      <path d="M26 8l8 10-6 2zM166 8l-8 10 6 2zM96 0l10 10-8 2z" fill="#e9eef5" opacity=".7"/>
      <rect x="18" y="24" width="156" height="36" fill="#8a8f98"/>
      <g stroke="#6a6f78" stroke-width="1.5"><path d="M18 34h156M18 44h156M18 52h156M38 24v10M68 24v10M128 24v10M158 24v10M53 34v10M143 34v10M38 44v8M158 44v8"/></g>
      <path d="M10 25L96 9l86 16z" fill="#646973"/><rect x="10" y="22" width="172" height="5" rx="1" fill="#c3c8cf"/>
      <g fill="#c9ced6"><rect x="56" y="27" width="9" height="33"/><rect x="127" y="27" width="9" height="33"/></g>
      <g fill="#a9aeb6"><rect x="54" y="26" width="13" height="3"/><rect x="125" y="26" width="13" height="3"/></g>
      <path d="M74 60V42a22 22 0 0 1 44 0v18z" fill="#24262b"/>
      <g stroke="#8a929c" stroke-width="2.5"><path d="M82 60V34M90 60V28M98 60V28M106 60V30M114 60V38M74 48h44"/></g>
      <path d="M96 12l-6 6h12z" fill="#c9a227"/>
      <g class="glow" stroke="#7fdcff" stroke-width="2.2" fill="none" stroke-linecap="round"><path d="M30 30l4 8 4-8M156 30v8l5-4M92 16h8"/></g>
      <rect x="6" y="58" width="180" height="6" fill="#5b5f68"/>
      <g class="flame"><circle cx="46" cy="40" r="3" fill="#ffb347"/><circle cx="146" cy="40" r="3" fill="#ffb347"/></g>`,
    pkeep: `<rect x="6" y="54" width="180" height="8" rx="3" fill="#4a3a2a"/>
      <g fill="#8a8f98"><rect x="10" y="20" width="30" height="36"/><rect x="152" y="20" width="30" height="36"/></g>
      <g fill="#8a8f98"><rect x="10" y="12" width="8" height="10"/><rect x="21" y="12" width="8" height="10"/><rect x="32" y="12" width="8" height="10"/>
      <rect x="152" y="12" width="8" height="10"/><rect x="163" y="12" width="8" height="10"/><rect x="174" y="12" width="8" height="10"/></g>
      <rect x="40" y="28" width="112" height="28" fill="#a07a4a"/><g stroke="#7a5a32" stroke-width="2"><path d="M40 35h112M40 42h112M40 49h112"/></g>
      <g fill="#a07a4a"><rect x="40" y="20" width="10" height="9"/><rect x="56" y="20" width="10" height="9"/><rect x="72" y="20" width="10" height="9"/><rect x="110" y="20" width="10" height="9"/><rect x="126" y="20" width="10" height="9"/><rect x="142" y="20" width="10" height="9"/></g>
      <path d="M84 56V40a12 12 0 0 1 24 0v16z" fill="#2a1d10"/><path d="M84 46h24" stroke="#7d8793" stroke-width="2"/>
      <path d="M96 4v20" stroke="#3b2410" stroke-width="2.5"/><path d="M96 4h18l-5 5 5 5H96z" fill="#2f6fd0"/><path d="M101 7l3 2-3 2" fill="#f2c230"/>
      <g class="flame"><rect x="21" y="32" width="8" height="10" rx="4" fill="#ffb347"/><rect x="163" y="32" width="8" height="10" rx="4" fill="#ffb347"/></g>`,
  };

  const piece = kind => {
    if (!kind) return '';
    if (kind.startsWith('gear:')) { const [, type, tier] = kind.split(':'); return svg(gearArt(type, +tier)); }
    return TALL[kind] ? svg(TALL[kind], '0 0 192 128') : WIDE[kind] ? svg(WIDE[kind], '0 0 192 64') : PIECES[kind] ? svg(PIECES[kind]) : '';
  };


  // ---------- crafting stations (no emoji) ----------
  const K = '#2a1a0c';
  const anvil = (top, glow = '') => `<ellipse cx="32" cy="58" rx="22" ry="3" fill="#000" opacity=".35"/>${glow}
      <path d="M22 54h20l-3-8H25z" fill="#3a3e44" stroke="#14161a" stroke-width="1"/><path d="M27 46h10v-8H27z" fill="#4a5058" stroke="#14161a" stroke-width="1"/>
      <path d="M8 26h40c4 0 8 2 10 6H46l-4 6H22l-4-6z" fill="url(#${top})" stroke="#14161a" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M8 26c-4 0-6 2-6 4h16z" fill="url(#${top})" stroke="#14161a" stroke-width="1.1"/><path d="M12 28h34" stroke="#fff" stroke-width="1" opacity=".5"/>`;
  const STATION_ART = {
    workbench: `<ellipse cx="32" cy="58" rx="24" ry="3" fill="#000" opacity=".35"/>
      <path d="M6 26h52v7H6z" fill="#b8844c" stroke="${K}" stroke-width="1.2"/><path d="M6 26h52" stroke="#e2b77c" stroke-width="1.4"/>
      <path d="M10 33v22M54 33v22" stroke="#7a5428" stroke-width="4" stroke-linecap="round"/><path d="M11 46h42" stroke="#7a5428" stroke-width="3"/>
      <path d="M20 26l14-14 4 4-12 10z" fill="#c9cfd6" stroke="#4a5058" stroke-width=".9"/><path d="M34 12l6-4 2 3-4 5z" fill="#7a5428"/>
      <path d="M40 24h12v-4H40z" fill="#8a5a30" stroke="${K}" stroke-width=".8"/>`,
    smelter: `<ellipse cx="32" cy="59" rx="22" ry="3" fill="#000" opacity=".35"/>
      <path d="M12 56V24c0-8 9-14 20-14s20 6 20 14v32z" fill="url(#rgStone)" stroke="#2a3038" stroke-width="1.3"/>
      <g stroke="#4a5058" stroke-width=".9" fill="none" opacity=".8"><path d="M12 32h40M12 42h40M22 24v8M38 24v8M18 32v10M32 32v10M46 32v10M24 42v14M40 42v14"/></g>
      <path d="M22 56V44a10 10 0 0 1 20 0v12z" fill="#2a1408" stroke="#14161a" stroke-width="1.1"/>
      <path d="M26 56c-1-6 3-8 3-12 3 3 2 6 4 7 1-3 3-4 3-7 3 4 3 8 2 12z" fill="#ff8a2a" filter="url(#fGlow)"/><path d="M29 56c0-3 2-4 3-7 1 3 3 4 2 7z" fill="#ffe08a"/>
      <path d="M28 10V4h8v6" fill="#5a5f68" stroke="#2a3038" stroke-width="1"/>`,
    forge: anvil('lgIron', '<ellipse cx="32" cy="26" rx="18" ry="6" fill="#ff8a2a" opacity=".25"/>') + `<path d="M30 20l4-8 3 2-4 7z" fill="#ff9a3a" opacity=".85"/><circle cx="40" cy="16" r="1.4" fill="#ffd060"/><circle cx="26" cy="15" r="1.1" fill="#ffd060"/>`,
    dforge: anvil('lgSteel') + `<g stroke="#7fd4ff" stroke-width="1.4" fill="none" opacity=".85" filter="url(#fGlow)"><path d="M26 30v6M26 31l3 2-3 2M33 30v6l3-3M39 30l3 3-3 3"/></g>
      <path d="M14 12l8-8 8 8M22 4v10M38 14l6-6 6 6" stroke="#8a9097" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    staranvil: anvil('lgStar', '<circle cx="32" cy="22" r="20" fill="#a78bfa" opacity=".2"/>') + `<path d="M32 4l2.4 6 6.4.6-4.8 4.2 1.6 6.2L32 17.6 26.4 21l1.6-6.2-4.8-4.2 6.4-.6z" fill="#fff6c4" filter="url(#fGlow)"/>`,
  };
  const stationArt = id => STATION_ART[id] ? svg(STATION_ART[id]) : '';
  // ---------- board frames ----------
  const FRAME_ART = {
    leafTL: svg(`<path d="M6 6c18 0 30 8 34 22-14 2-30-6-34-22z" fill="#4f8a2a"/><path d="M6 6c4 18 14 30 26 34 2-14-8-28-26-34z" fill="#3d7322"/>
      <path d="M8 8l26 18M8 8l18 26" stroke="#2c5418" stroke-width="2" stroke-linecap="round"/>
      <path d="M30 6c10-2 18 2 22 8-9 3-17 0-22-8z" fill="#6aa83a"/><circle cx="14" cy="30" r="3.4" fill="#c0392b"/><circle cx="19" cy="34" r="3" fill="#a93226"/>`, '0 0 60 60'),
    mushrooms: svg(`<path d="M2 58c10-6 30-8 56-2v6H2z" fill="#3d6b25"/>
      <rect x="12" y="34" width="7" height="20" rx="3" fill="#efe6d0"/><path d="M3 36c0-10 8-16 13-16s13 6 13 16z" fill="#c0392b"/>
      <g fill="#fff"><circle cx="10" cy="30" r="2"/><circle cx="18" cy="26" r="2.2"/><circle cx="23" cy="32" r="1.8"/></g>
      <rect x="35" y="42" width="5" height="13" rx="2" fill="#efe6d0"/><path d="M29 44c0-7 5-11 8.5-11S46 37 46 44z" fill="#d35400"/>
      <path d="M48 56c1-8 3-13 6-16M52 56c0-6 2-9 4-11" stroke="#6aa83a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`, '0 0 60 60'),
    fern: svg(`<path d="M56 58C48 40 34 28 10 22" stroke="#3d7322" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g fill="#5a9a2e"><path d="M48 46l-8-14 2 15z"/><path d="M40 38l-10-11 4 14z"/><path d="M31 32l-11-8 6 12z"/><path d="M22 27l-10-4 7 9z"/>
      <path d="M46 46l12-6-11 9z"/><path d="M38 38l14-5-12 8z"/><path d="M29 32l13-3-12 7z"/></g>`, '0 0 60 60'),
    lantern: svg(`<path d="M30 0v10" stroke="#3a3a3a" stroke-width="2"/><path d="M22 10h16l-2 4H24z" fill="#3b3b3b"/>
      <rect x="21" y="14" width="18" height="24" rx="3" fill="#2b2b2b"/><rect x="24" y="17" width="12" height="18" rx="2" class="flame" fill="#ffb347"/>
      <path d="M30 31c-3-3-2-7 0-10 2 3 3 7 0 10z" fill="#fff1b8"/><path d="M21 38h18l-3 4H24z" fill="#3b3b3b"/>`, '0 0 60 60'),
    rocks: svg(`<path d="M2 60c2-10 8-14 14-12 3-6 10-7 14-2 5-5 12-3 14 3 4-2 10 0 12 11z" fill="#5c544c"/>
      <path d="M16 48c3-6 10-7 14-2-6 2-10 6-12 12z" fill="#7a7168"/><path d="M42 52l4-3 3 4z" fill="#ef8a3c"/><path d="M8 56l3-2 2 3z" fill="#7fdcff"/>`, '0 0 60 60'),
    starfish: svg(`<path d="M32 8l5 16 16 2-13 9 5 16-13-10-13 10 5-16-13-9 16-2z" fill="#c9805a" stroke="#6a3a22" stroke-width="1.2" stroke-linejoin="round"/>
      <g fill="#e8b890" opacity=".8"><circle cx="32" cy="20" r="1"/><circle cx="32" cy="27" r="1.2"/><circle cx="42" cy="28" r="1"/><circle cx="22" cy="28" r="1"/><circle cx="37" cy="38" r="1"/><circle cx="27" cy="38" r="1"/></g>`),
    shells: svg(`<path d="M8 56c0-12 6-20 14-20s14 8 14 20z" fill="#e2d4bc" stroke="#7a6a52" stroke-width="1.1"/><path d="M22 36v20M14 40l4 16M30 40l-4 16" stroke="#9a8a70" stroke-width=".9"/>
      <path d="M36 58c2-8 8-12 14-10 4 2 6 6 4 10z" fill="#6a7a80" stroke="#2a3438" stroke-width="1"/><g fill="#c8d0c8"><circle cx="42" cy="54" r="1.6"/><circle cx="48" cy="52" r="1.3"/><circle cx="46" cy="56" r="1"/></g>`),
    rope: svg(`<g fill="none" stroke-linecap="round"><path d="M12 30c0-10 8-18 18-18s18 8 18 18-8 18-18 18" stroke="#5a4020" stroke-width="7"/>
      <path d="M12 30c0-10 8-18 18-18s18 8 18 18-8 18-18 18" stroke="#b8935a" stroke-width="5"/>
      <path d="M14 24l4 2M18 17l3 3M25 13l1 4M33 12l-1 4M41 15l-2 3M46 22l-3 2M48 30h-4M46 38l-3-2M40 45l-2-3" stroke="#6a4a24" stroke-width="1.2"/></g>
      <path d="M30 48v12" stroke="#5a4020" stroke-width="6" stroke-linecap="round"/><path d="M30 48v12" stroke="#b8935a" stroke-width="4" stroke-linecap="round"/>`),
    crystals: svg(`<path d="M14 60l6-26 6 26z" fill="#6ec6ff"/><path d="M20 34l6 26h-6z" fill="#3a8fd0"/>
      <path d="M26 60l4-16 4 16z" fill="#a8e2ff"/><path d="M34 60l7-30 7 30z" fill="#58b4f0"/><path d="M41 30l7 30h-7z" fill="#2f7cc0"/>`, '0 0 60 60'),
  };

  function frame(scene) {
    const A = FRAME_ART;
    if (scene === 'forest') {
      return `<div class="fr-deco tl">${A.leafTL}</div><div class="fr-deco tr">${A.leafTL}</div>
        <div class="fr-deco bl">${A.mushrooms}</div><div class="fr-deco br">${A.fern}</div>`;
    }
    if (scene === 'mine') {
      return `<div class="beam top"></div><div class="beam left"></div><div class="beam right"></div>
        <div class="fr-deco lamp l">${A.lantern}</div><div class="fr-deco lamp r">${A.lantern}</div>
        <div class="fr-deco bl">${A.rocks}</div><div class="fr-deco br">${A.crystals}</div>`;
    }
    if (scene === 'ocean') {
      return `<div class="fr-deco tl">${A.rope}</div><div class="fr-deco tr">${A.rope}</div>
        <div class="fr-deco bl">${A.shells}</div><div class="fr-deco br">${A.starfish}</div>`;
    }
    if (scene === 'farm') return `<div class="fr-deco tl">${A.leafTL}</div><div class="fr-deco tr">${A.leafTL}</div><div class="fr-deco bl">${svg(TILES.sack)}</div><div class="fr-deco br">${svg(TILES.apple)}</div>`;
    if (scene === 'goblin') return `<div class="stakes">${'<i></i>'.repeat(18)}</div>`;
    if (scene === 'dwarf') return '<div class="arch"></div><div class="fr-deco lamp l">' + A.lantern + '</div><div class="fr-deco lamp r">' + A.lantern + '</div>';
    return '';
  }

  // ---------- scene backgrounds ----------
  const enc = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const pines = (color, y, h, n, seed) => {
    let out = '';
    for (let i = 0; i < n; i++) {
      const x = (i / n) * 400 + ((i * seed) % 23) - 10;
      const hh = h * (0.7 + ((i * 37 + seed) % 10) / 22);
      out += `<path d="M${x} ${y} l${hh * 0.32} ${-hh} l${hh * 0.32} ${hh}z" fill="${color}"/>`;
    }
    return out;
  };
  const SCENES = {
    forest: enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
      ${pines('#14301a', 300, 120, 14, 7)}${pines('#0d2212', 300, 80, 18, 13)}<rect y="290" width="400" height="10" fill="#0a1a0d"/></svg>`),
    mine: enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMin slice">
      ${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 26} 0 l12 ${30 + (i * 17) % 40} l12 ${-(30 + (i * 17) % 40)}z" fill="#1b1612"/>`).join('')}
      ${Array.from({ length: 10 }, (_, i) => `<circle cx="${(i * 47) % 400}" cy="${80 + (i * 61) % 200}" r="1.6" fill="#7fdcff" opacity=".5"/>`).join('')}</svg>`),
    ocean: enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
      <defs><linearGradient id="oSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3e48"/><stop offset=".55" stop-color="#6a7a78"/><stop offset="1" stop-color="#b8aa8a"/></linearGradient>
      <linearGradient id="oSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a6a6e"/><stop offset="1" stop-color="#1a3238"/></linearGradient>
      <radialGradient id="oSun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f4dca0" stop-opacity=".8"/><stop offset="1" stop-color="#f4dca0" stop-opacity="0"/></radialGradient></defs>
      <rect width="400" height="300" fill="url(#oSky)"/>
      <circle cx="300" cy="150" r="70" fill="url(#oSun)"/><circle cx="300" cy="150" r="14" fill="#f6e2b0" opacity=".85"/>
      <g fill="#c8c0a8" opacity=".25"><ellipse cx="90" cy="90" rx="70" ry="8"/><ellipse cx="250" cy="70" rx="90" ry="6"/><ellipse cx="160" cy="120" rx="60" ry="5"/></g>
      <path d="M0 170 L30 150 L55 160 L80 138 L104 158 L130 166 L130 180 H0z" fill="#3e4a4a" opacity=".75"/>
      <path d="M330 176 L338 130 L350 128 L356 176z M362 176 L368 150 L378 150 L382 176z" fill="#3a4444" opacity=".85"/>
      <path d="M60 158 v-26 h6 v26z" fill="#d8d0c0"/><path d="M58 132 h10 l-2 -6 h-6z" fill="#8a3a2a"/><circle cx="63" cy="128" r="3" fill="#ffe8a0"/><path d="M63 128 L170 112 L170 144z" fill="#ffe8a0" opacity=".12"/>
      <rect y="176" width="400" height="124" fill="url(#oSea)"/>
      <path d="M260 178 h80 l-10 3 h-60z" fill="#f6e2b0" opacity=".45"/><path d="M270 186 h60 l-8 2 h-44z" fill="#f6e2b0" opacity=".3"/><path d="M280 194 h40 l-6 2 h-28z" fill="#f6e2b0" opacity=".2"/>
      <g fill="none" stroke="#9ab8b4" stroke-width="1.2" opacity=".35">${Array.from({ length: 14 }, (_, i) => `<path d="M${(i * 61) % 400} ${200 + (i * 37) % 90} q8 -4 16 0 t16 0"/>`).join('')}</g>
      <g fill="none" stroke="#2a3438" stroke-width="1.6" stroke-linecap="round" opacity=".7"><path d="M150 60q6-5 12 0q6-5 12 0"/><path d="M196 80q4-3 8 0q4-3 8 0"/></g>
      <path d="M0 286 Q60 272 130 284 T260 282 T400 286 V300 H0z" fill="#8a7a5a" opacity=".9"/></svg>`),
    farm: enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
      <defs><linearGradient id="fSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7aa0b8"/><stop offset=".6" stop-color="#d8d0a8"/><stop offset="1" stop-color="#e8d090"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#fSky)"/>
      <g fill="#f4ecd8" opacity=".55"><ellipse cx="90" cy="60" rx="50" ry="10"/><ellipse cx="290" cy="40" rx="70" ry="9"/></g>
      <path d="M0 170 Q100 140 200 160 T400 150 V300 H0z" fill="#9aa860"/><path d="M0 200 Q120 180 240 196 T400 188 V300 H0z" fill="#c8a850"/>
      ${Array.from({ length: 40 }, (_, i) => `<path d="M${i * 10} 300 L${i * 10 + 4} 215" stroke="#a8862a" stroke-width="1.4" opacity=".55"/>`).join('')}
      <g transform="translate(300 118)"><path d="M-8 52 L-4 0 h8 L8 52z" fill="#d8c8a8" stroke="#6a5a40"/><path d="M-8 0 L0 -8 L8 0z" fill="#8a4a2a"/>
        <g stroke="#5a4a30" stroke-width="2"><path d="M0 -2 L-26 -28M0 -2 L26 -28M0 -2 L-26 24M0 -2 L26 24"/></g>
        <g fill="#efe6d0" stroke="#6a5a40" stroke-width=".8"><path d="M-6 -8 L-26 -28 L-20 -32z"/><path d="M6 -8 L26 -28 L30 -22z"/><path d="M-6 4 L-26 24 L-30 18z"/><path d="M6 4 L26 24 L20 28z"/></g></g>
      <g transform="translate(60 150)"><path d="M0 30V12L18 0 36 12V30z" fill="#a8483a" stroke="#4a2018"/><path d="M14 30V18h8v12z" fill="#3a2010"/></g></svg>`),
    goblin: enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
      ${Array.from({ length: 30 }, (_, i) => `<path d="M${i * 14} 300 v-${40 + (i * 13) % 25} l6 -10 l6 10 v${40 + (i * 13) % 25}z" fill="#1d120a"/>`).join('')}</svg>`),
    dwarf: enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
      ${Array.from({ length: 12 }, (_, r) => Array.from({ length: 9 }, (_, c) => `<rect x="${c * 46 + (r % 2) * 23 - 23}" y="${r * 26}" width="44" height="24" fill="#1c1d21" stroke="#141518"/>`).join('')).join('')}</svg>`),
  };

  // ---------- world map ----------
  const trees = (pts, c1, c2) => pts.map(([x, y, h]) => `<path d="M${x} ${y} l${h * 0.42} ${-h} l${h * 0.42} ${h}z" fill="${c1}"/><path d="M${x + h * 0.42} ${y - h} l${h * 0.42} ${h} h${-h * 0.42}z" fill="${c2}"/>`).join('');
  const peaks = (pts, c1, c2, snow) => pts.map(([x, y, w, h]) => `<path d="M${x} ${y} l${w / 2} ${-h} l${w / 2} ${h}z" fill="${c1}"/><path d="M${x + w / 2} ${y - h} l${w / 2} ${h} h${-w / 2}z" fill="${c2}"/>${snow ? `<path d="M${x + w / 2} ${y - h} l${w * 0.12} ${h * 0.24} l${-w * 0.06} ${-h * 0.04} l${-w * 0.06} ${h * 0.06} l${-w * 0.06} ${-h * 0.06} l${-w * 0.04} ${h * 0.04}z" fill="#eef3f8"/>` : ''}`).join('');
  // ---------- world map: an antique atlas page, drawn procedurally ----------
  const INK = '#3b2a18';
  const COAST = 'M330 0 C316 40 336 80 306 120 C278 160 288 200 274 240 C262 290 290 330 270 380 C256 420 276 450 262 480 C250 520 276 550 256 580';
  const coastX = y => { // rough x of the coastline at height y (for keeping land things on land)
    const pts = [[0, 330], [60, 322], [120, 306], [180, 282], [240, 274], [300, 276], [340, 282], [380, 270], [430, 262], [480, 262], [530, 262], [580, 256]];
    for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const [y0, x0] = pts[i - 1], [y1, x1] = pts[i]; return x0 + (x1 - x0) * (y - y0) / (y1 - y0); }
    return 256;
  };
  const rnd = (seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280)(11);
  const f1 = n => Math.round(n * 10) / 10;

  // A mountain: lit left face, shaded right face with hatching, ink ridge, optional snow.
  const peak = (x, y, w, h, opt = {}) => {
    const t = [x + w * (0.45 + rnd() * 0.1), y - h], L = opt.light || '#e7dcc2', D = opt.dark || '#a8977a';
    let g = `<path d="M${f1(x)} ${f1(y)} L${f1(t[0])} ${f1(t[1])} L${f1(t[0] + w * 0.08)} ${f1(y - h * 0.55)} L${f1(t[0] - w * 0.02)} ${f1(y)} Z" fill="${L}"/>`
      + `<path d="M${f1(t[0])} ${f1(t[1])} L${f1(x + w)} ${f1(y)} L${f1(t[0] - w * 0.02)} ${f1(y)} L${f1(t[0] + w * 0.08)} ${f1(y - h * 0.55)} Z" fill="${D}"/>`;
    for (let k = 1; k <= 5; k++) {
      const yy = t[1] + (h * k) / 6, xx = t[0] + (x + w - t[0]) * k / 6;
      g += `<path d="M${f1(xx)} ${f1(yy)} l${f1(-w * 0.12)} ${f1(h * 0.1)}" stroke="${INK}" stroke-width=".45" opacity=".45"/>`;
    }
    if (opt.snow) g += `<path d="M${f1(t[0])} ${f1(t[1])} l${f1(w * 0.1)} ${f1(h * 0.22)} l${f1(-w * 0.05)} ${f1(-h * 0.03)} l${f1(-w * 0.05)} ${f1(h * 0.06)} l${f1(-w * 0.06)} ${f1(-h * 0.06)} l${f1(-w * 0.04)} ${f1(h * 0.05)} Z" fill="#fbf8f0"/>`;
    g += `<path d="M${f1(x)} ${f1(y)} L${f1(t[0])} ${f1(t[1])} L${f1(x + w)} ${f1(y)}" fill="none" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/>`;
    return g;
  };
  // A tiny conifer with a lit and a shaded side.
  const tree = (x, y, s) => `<path d="M${f1(x)} ${f1(y - 9 * s)} L${f1(x - 3.6 * s)} ${f1(y)} H${f1(x)} Z" fill="#4f6b3a"/><path d="M${f1(x)} ${f1(y - 9 * s)} L${f1(x + 3.6 * s)} ${f1(y)} H${f1(x)} Z" fill="#2c4426"/>`
    + `<path d="M${f1(x - 3.6 * s)} ${f1(y)} L${f1(x)} ${f1(y - 9 * s)} L${f1(x + 3.6 * s)} ${f1(y)}" fill="none" stroke="#1f2e18" stroke-width=".35"/>`;
  const hill = (x, y, w) => `<path d="M${f1(x)} ${f1(y)} q${f1(w / 2)} ${f1(-w * 0.45)} ${f1(w)} 0" fill="#c9b98e" opacity=".55"/><path d="M${f1(x)} ${f1(y)} q${f1(w / 2)} ${f1(-w * 0.45)} ${f1(w)} 0" fill="none" stroke="${INK}" stroke-width=".7" opacity=".7"/>`
    + `<path d="M${f1(x + w * 0.6)} ${f1(y - w * 0.15)} l${f1(w * 0.12)} ${f1(w * 0.14)}M${f1(x + w * 0.7)} ${f1(y - w * 0.1)} l${f1(w * 0.1)} ${f1(w * 0.1)}" stroke="${INK}" stroke-width=".4" opacity=".5"/>`;

  // Mountain range of the Iron Hills (back to front), the fire mountain, the forest.
  const range = [];
  for (let i = 0; i < 26; i++) {
    const y = 70 + rnd() * 110, x = 4 + rnd() * 200 - (y - 70) * 0.2, w = 26 + rnd() * 34 - (y - 70) * 0.1, h = w * (0.8 + rnd() * 0.5);
    if (x + w < coastX(y) - 10) range.push([x, y, w, h]);
  }
  range.sort((p, q) => p[1] - q[1]);
  const woodTrees = [];
  for (let i = 0; i < 300; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
    const x = 80 + Math.cos(a) * r * 66, y = 302 + Math.sin(a) * r * 48;
    if (x > 8 && x < coastX(y) - 16 && y > 240 && !(x > 150 && y < 270)) woodTrees.push([x, y, 0.75 + rnd() * 0.5]);
  }
  woodTrees.sort((p, q) => p[1] - q[1]);
  const scattered = [];
  for (let i = 0; i < 40; i++) {
    const x = 120 + rnd() * 100, y = 190 + rnd() * 120;
    if (x < coastX(y) - 14 && !(x > 150 && x < 238 && y > 176 && y < 240) && y < 330) scattered.push([x, y, 0.7 + rnd() * 0.3]);
  }
  const waves = [];
  for (let i = 0; i < 70; i++) {
    const y = 10 + rnd() * 470, x = coastX(y) + 18 + rnd() * (350 - coastX(y) - 18);
    if (x < 352 && !(x > 296 && y > 410 && y < 470)) waves.push(`<path d="M${f1(x)} ${f1(y)} q2.5 -2 5 0 t5 0" fill="none" stroke="#2f5a66" stroke-width=".6" opacity="${f1(0.25 + rnd() * 0.3)}"/>`);
  }
  // Portolan rhumb lines radiating from the compass.
  const rhumbs = Array.from({ length: 16 }, (_, i) => { const ang = i * Math.PI / 8; return `<path d="M318 438 L${f1(318 + Math.cos(ang) * 420)} ${f1(438 + Math.sin(ang) * 420)}" stroke="${INK}" stroke-width=".35" opacity=".18"/>`; }).join('');

  const WORLD = svg(`
    <defs>
      <filter id="wmPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="11" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 .35  0 0 0 0 .24  0 0 0 0 .1  0 0 0 .55 -.12"/><feComposite in2="SourceGraphic" operator="in"/></filter>
      <filter id="wmBlot"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .12  0 0 0 .9 -.35"/></filter>
      <filter id="wmWash" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="7" result="t"/>
        <feDisplacementMap in="SourceGraphic" in2="t" scale="14" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.4"/></filter>
      <filter id="wmSoft"><feGaussianBlur stdDeviation="4"/></filter>
      <radialGradient id="wmBurn" cx="50%" cy="50%" r="72%"><stop offset=".62" stop-color="#6b4a22" stop-opacity="0"/><stop offset=".9" stop-color="#6b4a22" stop-opacity=".45"/><stop offset="1" stop-color="#2a1608" stop-opacity=".9"/></radialGradient>
      <linearGradient id="wmSeaWash" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8db3ad" stop-opacity=".55"/><stop offset=".4" stop-color="#5f8f92" stop-opacity=".7"/><stop offset="1" stop-color="#3e6c78" stop-opacity=".85"/></linearGradient>
      <radialGradient id="wmFire" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#d0552a" stop-opacity=".7"/><stop offset="1" stop-color="#7a2e1a" stop-opacity="0"/></radialGradient>
      <linearGradient id="wmFogN" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e8d4a6" stop-opacity="0"/><stop offset=".5" stop-color="#d8c49a" stop-opacity=".6"/><stop offset="1" stop-color="#c8b48a" stop-opacity=".85"/></linearGradient>
    </defs>
    <!-- aged paper -->
    <rect width="360" height="580" fill="#e8d4a6"/>
    <rect width="360" height="580" filter="url(#wmBlot)" opacity=".5"/>
    <g transform="translate(0 90)">
    <!-- land washes: meadows, the wood, the hills, the scorched north-east -->
    <g filter="url(#wmWash)">
      <path d="M0 40 C60 30 150 40 270 60 L290 300 C260 340 250 420 262 470 L0 470 Z" fill="#b9b47a" opacity=".45"/>
      <ellipse cx="80" cy="302" rx="74" ry="56" fill="#6f8a4a" opacity=".55"/>
      <ellipse cx="100" cy="130" rx="118" ry="70" fill="#a89a74" opacity=".5"/>
      <ellipse cx="282" cy="60" rx="80" ry="58" fill="#7a4a36" opacity=".55"/>
    </g>
    <rect width="360" height="580" fill="#e8d4a6" filter="url(#wmPaper)" opacity=".9"/>
    <!-- sea: deepening away from the coast, with a pale shallows band and stippled waves -->
    <path d="${COAST} H360 V0z" fill="url(#wmSeaWash)"/>
    <path d="${COAST}" fill="none" stroke="#c4dad2" stroke-width="16" opacity=".55" filter="url(#wmSoft)"/>
    ${rhumbs}
    ${waves.join('')}
    <path d="${COAST}" fill="none" stroke="#e6d3a2" stroke-width="5" opacity=".9"/>
    ${[4, 9, 15].map((d, i) => `<path d="${COAST}" transform="translate(${d} 0)" fill="none" stroke="${INK}" stroke-width=".55" opacity="${0.42 - i * 0.12}"/>`).join('')}
    <path d="${COAST}" fill="none" stroke="${INK}" stroke-width="1.7"/>
    <!-- river from the hills to the sea -->
    <path d="M128 150 C136 190 120 214 142 240 C164 266 150 300 176 330 C196 352 210 340 236 344 C254 348 260 360 276 362" fill="none" stroke="#5d8f9c" stroke-width="3" stroke-linecap="round"/>
    <path d="M128 150 C136 190 120 214 142 240 C164 266 150 300 176 330 C196 352 210 340 236 344 C254 348 260 360 276 362" fill="none" stroke="#a9cbd0" stroke-width="1" stroke-linecap="round"/>
    <path d="M168 120 C170 150 152 170 150 200 C148 222 140 232 142 240" fill="none" stroke="#5d8f9c" stroke-width="1.8" stroke-linecap="round"/>
    <!-- the fire mountain -->
    <ellipse cx="290" cy="56" rx="86" ry="56" fill="url(#wmFire)"/>
    ${peak(206, 104, 64, 56, { light: '#b98a6a', dark: '#6e4434' })}${peak(296, 108, 58, 50, { light: '#b98a6a', dark: '#6e4434' })}${peak(240, 100, 86, 86, { light: '#a8705a', dark: '#4e2a20' })}
    <path d="M282 16c4 10 2 18-4 28M290 18c-2 10 4 18 2 30" stroke="#c4421c" stroke-width="2.4" fill="none" stroke-linecap="round" class="wm-lava"/>
    <g filter="url(#wmSoft)" fill="#6a6058" opacity=".5"><circle cx="284" cy="6" r="9"/><circle cx="296" cy="-4" r="12"/><circle cx="276" cy="-8" r="10"/></g>
    <text x="234" y="124" font-family="Georgia, serif" font-style="italic" font-size="8.5" fill="#7a2e1a">Here be dragons</text>
    <!-- the Iron Hills -->
    ${range.map(([x, y, w, h], i) => peak(x, y, w, h, { snow: h > 44 })).join('')}
    ${hill(18, 200, 26)}${hill(56, 210, 30)}${hill(108, 196, 24)}${hill(190, 214, 22)}${hill(150, 222, 20)}
    <!-- the Whispering Wood and scattered copses -->
    <g>${woodTrees.map(([x, y, sc]) => tree(x, y, sc)).join('')}</g>
    <g>${scattered.map(([x, y, sc]) => tree(x, y, sc)).join('')}</g>
    <!-- the Golden Fields: one golden wheat field with a windmill -->
    <g filter="url(#wmWash)"><ellipse cx="194" cy="208" rx="40" ry="26" fill="#e0c060" opacity=".5"/></g>
    <clipPath id="wmField"><path d="M162 196 L196 184 L230 194 L226 224 L190 232 L160 222 Z"/></clipPath>
    <path d="M162 196 L196 184 L230 194 L226 224 L190 232 L160 222 Z" fill="#e6c868"/>
    <g clip-path="url(#wmField)" stroke="#a88428" stroke-width=".6" opacity=".75">${Array.from({ length: 22 }, (_, k) => `<path d="M${150 + k * 4} 236 L${170 + k * 4} 178"/>`).join('')}</g>
    <path d="M162 196 L196 184 L230 194 L226 224 L190 232 L160 222 Z" fill="none" stroke="#5a6a2a" stroke-width="2" stroke-dasharray=".1 3" stroke-linecap="round"/>
    <path d="M162 196 L196 184 L230 194 L226 224 L190 232 L160 222 Z" fill="none" stroke="${INK}" stroke-width=".7" opacity=".8"/>
    <g transform="translate(176 194)" stroke="${INK}" stroke-width=".7"><path d="M-3.5 13 L-2.4 0 h4.8 L3.5 13z" fill="#e6dcc4"/><path d="M-2.6 0 L0 -3 L2.6 0z" fill="#8a3a2a"/>
      <g stroke-width=".9"><path d="M0 -1 L-9 -10M0 -1 L9 -10M0 -1 L-9 8M0 -1 L9 8"/></g>
      <g fill="#efe6d0" stroke-width=".5"><path d="M-2 -3 L-9 -10 L-7 -12z"/><path d="M2 -3 L9 -10 L11 -8z"/><path d="M-2 1 L-9 8 L-11 6z"/><path d="M2 1 L9 8 L7 10z"/></g></g>
    <!-- roads out of town -->
    <path d="M214 370 C186 352 130 330 92 304 M214 366 C196 300 150 190 92 112 M240 366 C262 340 290 304 304 270 M236 360 C262 290 282 180 288 80"
      stroke="#7a4a2a" stroke-width="1.1" stroke-dasharray="3 3" stroke-linecap="round" fill="none" opacity=".8"/>
    <!-- Ashford: the town lanes join camp, kitchen, workshop and fair -->
    <path d="M218 384 C196 404 160 418 124 424 M124 426 C150 436 172 440 196 436 M112 422 C90 414 66 404 48 398"
      stroke="#8a6a3a" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".55"/>
    <text x="158" y="392" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="9" letter-spacing="2" fill="${INK}" opacity=".6">ASHFORD</text>
    <!-- your camp: a small walled keep -->
    <g transform="translate(212 346)" stroke="${INK}" stroke-width=".8">
      <path d="M0 22 V10 h4 v-3 h3 v3 h4 v-3 h3 v3 h4 v-3 h3 v3 h4 v-3 h3 v3 h4 v12 z" fill="#d8ccb0"/>
      <rect x="11" y="-2" width="12" height="24" fill="#e6dcc4"/><path d="M11 -2 h3 v-3 h3 v3 h3 v-3 h3 v3" fill="#e6dcc4"/>
      <path d="M15 22 v-6 a2 2 0 0 1 4 0 v6" fill="${INK}"/><path d="M17 -5 v-8" fill="none"/><path d="M17 -13 h7 l-2 2 2 2 h-7" fill="#8e2a1a"/>
      <path d="M23 2 v18" stroke="#a8977a" stroke-width="2.4"/></g>
    <!-- the workshop: a smithy with a smoking chimney -->
    <g transform="translate(96 420)" stroke="${INK}" stroke-width=".8"><path d="M0 14 V6 L9 0 L18 6 V14 Z" fill="#d8ccb0"/><path d="M0 6 L9 0 L18 6" fill="#8a5a3a"/>
      <rect x="12" y="-4" width="3" height="7" fill="#a8977a"/><path d="M7 14 v-5 h4 v5" fill="${INK}"/></g>
    <g fill="#8a8078" opacity=".45" filter="url(#wmSoft)"><circle cx="110" cy="410" r="3"/><circle cx="113" cy="404" r="4"/></g>
    <!-- the kitchen: a cottage with a bread oven -->
    <g transform="translate(26 386)" stroke="${INK}" stroke-width=".8"><path d="M0 14 V5 L8 -1 L16 5 V14 Z" fill="#e6dcc4"/><path d="M-1 5 L8 -2 L17 5" fill="#b0763a"/>
      <path d="M17 14 v-5 a4 4 0 0 1 8 0 v5z" fill="#c9a07a"/><path d="M6 14 v-4 h4 v4" fill="${INK}"/></g>
    <!-- the harvest fair: striped tents, bunting and a little wheel -->
    <g transform="translate(176 418)" stroke="${INK}" stroke-width=".7">
      <path d="M-2 4 C10 10 22 10 34 4" fill="none" stroke-width=".5"/>
      ${[2, 8, 14, 20, 26].map((x, i) => `<path d="M${x} ${5 + (i === 2 ? 2.5 : i % 4 ? 1.8 : .6)} l2 3.5 2 -3.5z" fill="${['#c0392b', '#e2b53a', '#2e6f9e', '#c0392b', '#e2b53a'][i]}" stroke-width=".3"/>`).join('')}
      <path d="M0 22 L7 10 L14 22z" fill="#f3e2b8"/><path d="M7 10 L4 22 h2zM7 10 L9 22 h2z" fill="#c0392b" stroke="none"/><path d="M0 22 L7 10 L14 22z" fill="none"/>
      <path d="M16 22 L24 8 L32 22z" fill="#f3e2b8"/><path d="M24 8 L20 22 h2.5zM24 8 L26 22 h2.5z" fill="#2e6f9e" stroke="none"/><path d="M16 22 L24 8 L32 22z" fill="none"/>
      <path d="M24 8 v-4" /><path d="M24 4 l4 1.5 -4 1.5z" fill="#c0392b" stroke-width=".4"/>
      <circle cx="42" cy="12" r="8" fill="none"/><path d="M42 4 V20 M34 12 H50 M36.4 6.4 L47.6 17.6 M47.6 6.4 L36.4 17.6" stroke-width=".4"/><path d="M38 22 L42 12 L46 22" fill="none"/></g>
    <!-- a ship and a sea serpent -->
    <g transform="translate(300 346)" stroke="${INK}" stroke-width=".9" fill="#e6dcc4"><path d="M0 0h26l-5 7H5z" fill="#7a5a3a"/><path d="M12 0v-22" fill="none"/><path d="M13 -21c9 5 9 13 0 18z"/><path d="M11 -19c-7 5-7 10 0 15z"/></g>
    <g fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" opacity=".75"><path d="M296 214c3-8 9-8 11 0M310 216c3-9 10-9 12 0M325 216c2-6 8-6 9 0"/><path d="M334 212c4-5 9-5 9 0 0 3-3 3-5 2"/></g>
    <text x="324" y="150" font-family="Georgia, serif" font-style="italic" font-size="10" letter-spacing="3" fill="#2f5a66" opacity=".75" transform="rotate(84 324 150)">THE SUNLIT SEA</text>
    <!-- compass rose -->
    <g transform="translate(318 438)" stroke="${INK}" stroke-width=".8">
      <circle r="21" fill="#ede0bd" opacity=".7"/><circle r="21" fill="none"/><circle r="17" fill="none" stroke-dasharray="1 2"/>
      ${[0, 1, 2, 3].map(i => `<g transform="rotate(${i * 90})"><path d="M0 -27 4 -4 0 0z" fill="${INK}"/><path d="M0 -27 -4 -4 0 0z" fill="#ede0bd"/></g>`).join('')}
      ${[0, 1, 2, 3].map(i => `<g transform="rotate(${45 + i * 90})"><path d="M0 -16 2.5 -3 0 0z" fill="#8e2a1a"/><path d="M0 -16 -2.5 -3 0 0z" fill="#ede0bd"/></g>`).join('')}
      <text y="-30" text-anchor="middle" font-family="Georgia, serif" font-size="9" font-weight="700" fill="${INK}" stroke="none">N</text></g>
    </g>
    <!-- beyond the known realm: fog over the far north -->
    <rect x="0" y="0" width="360" height="104" fill="url(#wmFogN)"/>
    <path d="M12 98 C60 88 110 108 160 96 C200 88 250 102 300 94" stroke="${INK}" stroke-width="1" stroke-dasharray="6 3 1 3" fill="none"/>
    <g fill="none" stroke="${INK}" stroke-width=".9" opacity=".4" stroke-linecap="round"><path d="M24 70c6-8 18-8 22 0 4-6 14-6 16 2M150 78c6-8 18-8 22 0M250 64c6-8 18-8 22 0 4-6 14-6 16 2"/></g>
    <g stroke="${INK}" stroke-width=".8" fill="none" opacity=".35"><path d="M110 60v-6M114 60v-8M118 60v-5M108 60h12"/><path d="M210 52l7 7M217 52l-7 7M213.5 50v11M208 55.5h11"/></g>
    ${[[60, 84], [196, 80], [300, 74]].map(([x, y]) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="11" fill="${INK}" opacity=".3">?</text>`).join('')}
    <text x="300" y="58" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="7" fill="${INK}" opacity=".55">terra incognita</text>
    <!-- title cartouche -->
    <g transform="translate(180 22)">
      <path d="M-64 -11h128l-8 11 8 11h-128l8-11z" fill="#ede0bd" stroke="${INK}" stroke-width="1.1"/>
      <path d="M-64 -11l-10 4 6 7-6 7 10 4M64 -11l10 4-6 7 6 7-10 4" fill="#d9c08e" stroke="${INK}" stroke-width=".9"/>
      <text x="0" y="4" text-anchor="middle" font-family="Georgia, serif" font-size="13" font-weight="700" letter-spacing="4" fill="${INK}">VALDMOOR</text></g>
    <!-- burned edges & ink border -->
    <rect width="360" height="580" fill="url(#wmBurn)"/>
    <rect x="7" y="7" width="346" height="566" fill="none" stroke="${INK}" stroke-width="1.5" opacity=".8"/>
    <rect x="11" y="11" width="338" height="558" fill="none" stroke="${INK}" stroke-width=".55" opacity=".7"/>
  `, '0 0 360 580');

  // ---- the Kings: big versions of their people, each wearing a crown (boss portraits, 192×128) ----
  const kingCrown = (cx, top, w = 36) => {
    const x = cx - w / 2, h = w * 0.55;
    return `<path d="M${x} ${top + h}V${top + h * 0.3}l${w * 0.17} ${h * 0.35} ${w * 0.16} ${-h * 0.65} ${w * 0.17} ${h * 0.6} ${w * 0.17} ${-h * 0.6} ${w * 0.16} ${h * 0.65} ${w * 0.17} ${-h * 0.35}V${top + h}z" fill="#f3c34a" stroke="#5a3a08" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M${x} ${top + h * 0.82}h${w}" stroke="#c0392b" stroke-width="2.4"/>
      <circle cx="${cx}" cy="${top + h * 0.1}" r="2.6" fill="#c0392b" stroke="#5a3a08" stroke-width=".8"/><circle cx="${x + w * 0.33}" cy="${top + h * 0.62}" r="1.8" fill="#2e86c1"/><circle cx="${x + w * 0.67}" cy="${top + h * 0.62}" r="1.8" fill="#27ae60"/>
      <path d="M${x + 3} ${top + h * 0.45}l2 ${h * 0.35}" stroke="#fff6c8" stroke-width="1.4" opacity=".7"/>`;
  };
  TILES.finefish = TILES.salmon;   // salmon, swordfish & kingfish are all 'fine fish' now
  // The Cyclops of the isle: a huge one-eyed shepherd with a driftwood club.
  TALL.cyclops = `<ellipse cx="96" cy="122" rx="58" ry="5" fill="#000" opacity=".35"/>
    <path d="M138 30q16 4 18 20l-6 52-10-2 4-48q-2-10-10-12z" fill="#7a5a30" stroke="#2b1b0d" stroke-width="2"/><circle cx="150" cy="30" r="9" fill="#8a6a3a" stroke="#2b1b0d" stroke-width="2"/>
    <path d="M62 120l4-34h16l2 34zM108 120l2-34h16l4 34z" fill="#8fa37a" stroke="#1e2a14" stroke-width="2"/>
    <path d="M54 62q42-20 84 0l-6 34H60z" fill="#9ab384" stroke="#1e2a14" stroke-width="2.2"/><path d="M58 84h76l-4 14H62z" fill="#8a5a2a" stroke="#2b1b0d" stroke-width="2"/>
    <path d="M58 64q-18 6-20 30l10 2q4-18 16-22zM134 64q14 2 10 -26l10-2q6 30-14 36z" fill="#9ab384" stroke="#1e2a14" stroke-width="2"/>
    <ellipse cx="96" cy="38" rx="28" ry="26" fill="#a5bd8e" stroke="#1e2a14" stroke-width="2.2"/>
    <ellipse cx="96" cy="34" rx="12" ry="10" fill="#fbf6e6" stroke="#1e2a14" stroke-width="2"/><circle cx="96" cy="35" r="5.5" fill="#c8551e"/><circle cx="96" cy="35" r="2.6" fill="#111"/><circle cx="94" cy="33" r="1.2" fill="#fff"/>
    <path d="M82 22q14-8 28 0" stroke="#1e2a14" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M84 52q12 6 24 0" stroke="#1e2a14" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M90 52l2 4 2-4M100 52l2 4 2-4" fill="#fbf6e6" stroke="#1e2a14" stroke-width=".8"/><path d="M70 22q-4-12 6-14M122 22q4-12-6-14" stroke="#5a4a2a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  // Cyclops Isle's own tiles.
  TILES.coconut = `<ellipse cx="32" cy="55" rx="18" ry="3" fill="#000" opacity=".3"/><circle cx="30" cy="34" r="17" fill="#7a4a24" stroke="#2b1408" stroke-width="2"/>
    <path d="M18 26q6-6 12-4M22 40q8 4 16 0M36 22q6 4 6 10" stroke="#5a3418" stroke-width="1.6" fill="none"/><circle cx="25" cy="30" r="2.4" fill="#2b1408"/><circle cx="33" cy="28" r="2.4" fill="#2b1408"/><circle cx="29" cy="36" r="2.4" fill="#2b1408"/>
    <path d="M40 16q10-8 18-4q-8 2-12 8M40 16q4-10 12-12q-4 6-6 12" fill="#4f9a3a" stroke="#14301a" stroke-width="1.2"/>`;
  TILES.bamboo = `<ellipse cx="32" cy="57" rx="20" ry="3" fill="#000" opacity=".25"/>${[[18, 10], [30, 6], [42, 12]].map(([x, top]) => `<rect x="${x - 4}" y="${top}" width="8" height="${54 - top}" rx="3" fill="#8ab84a" stroke="#2f5a1a" stroke-width="1.6"/>
    ${[20, 32, 44].filter(y => y > top + 4).map(y => `<path d="M${x - 4} ${y}h8" stroke="#2f5a1a" stroke-width="2"/>`).join('')}<path d="M${x - 1} ${top + 4}v${50 - top - 8}" stroke="#c9e88a" stroke-width="1.2" opacity=".8"/>`).join('')}
    <path d="M42 12q8-6 14-2q-6 2-10 6" fill="#6aa83f" stroke="#2f5a1a" stroke-width="1"/>`;
  TILES.obsidian = `<ellipse cx="32" cy="56" rx="20" ry="3" fill="#000" opacity=".3"/><path d="M14 52L20 22L34 10L48 24L50 52Z" fill="#1c1a22" stroke="#000" stroke-width="2" stroke-linejoin="round"/>
    <path d="M34 10L30 52M20 22L30 34L48 24" stroke="#4a3a66" stroke-width="1.4" fill="none"/><path d="M24 24l6 -8" stroke="#b89cf0" stroke-width="2.2" stroke-linecap="round" opacity=".85"/><path d="M40 30l4 6" stroke="#ff7a2a" stroke-width="1.6" opacity=".7"/>`;
  TILES.frond = `<ellipse cx="32" cy="56" rx="20" ry="3" fill="#000" opacity=".22"/><path d="M12 52Q24 30 52 12" stroke="#3a6a24" stroke-width="2.4" fill="none"/>
    ${[[18, 42], [24, 34], [31, 27], [38, 21], [45, 16]].map(([x, y]) => `<path d="M${x} ${y}q-12 2 -14 10q8 -2 14 -8z M${x} ${y}q4 -12 12 -12q-2 8 -10 12z" fill="#5aa83a" stroke="#1e4a14" stroke-width="1"/>`).join('')}`;
  TILES.blacksand = `<ellipse cx="32" cy="54" rx="24" ry="4" fill="#000" opacity=".25"/><path d="M8 48Q20 28 32 30T56 48Z" fill="#3a3640" stroke="#121016" stroke-width="2"/>
    ${[[18, 42], [28, 38], [38, 40], [46, 44], [24, 46], [34, 45]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#c9c0e0" opacity=".8"/>`).join('')}<path d="M44 36q3-6 8-6q-2 4-6 7z" fill="#f1d7c6" stroke="#8a5a40" stroke-width=".8"/>`;
  PIECES.lavarock = `<ellipse cx="32" cy="56" rx="24" ry="4" fill="#000" opacity=".3"/><path d="M8 54L14 30L30 18L46 24L56 42L54 54Z" fill="#2a2228" stroke="#0e0a0c" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M20 34L30 44L40 30M30 44L34 54" stroke="#ff7a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M20 34L30 44L40 30" stroke="#ffd060" stroke-width="1" fill="none"/><circle cx="30" cy="44" r="6" fill="#ff7a2a" opacity=".3"/>`;
  // A giant island sheep, and its wool.
  PIECES.sheep = `<ellipse cx="32" cy="56" rx="22" ry="3.5" fill="#000" opacity=".25"/><path d="M18 46v10M26 48v8M38 48v8M46 46v10" stroke="#2b1b0d" stroke-width="3" stroke-linecap="round"/>
      <g fill="#f4efe2" stroke="#2b1b0d" stroke-width="1.6"><circle cx="20" cy="36" r="9"/><circle cx="30" cy="30" r="10"/><circle cx="42" cy="34" r="9"/><circle cx="34" cy="42" r="10"/><circle cx="22" cy="44" r="8"/><circle cx="44" cy="44" r="7"/></g>
      <ellipse cx="12" cy="36" rx="7" ry="8" fill="#3a3030" stroke="#1a1414" stroke-width="1.4"/><circle cx="10" cy="34" r="1.3" fill="#fff"/><path d="M8 30q-4-4-6 0M14 29q2-5 6-3" stroke="#3a3030" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  TILES.wool = `<g fill="#f4efe2" stroke="#6a5a48" stroke-width="1.8"><circle cx="24" cy="30" r="12"/><circle cx="40" cy="28" r="12"/><circle cx="32" cy="42" r="13"/></g><path d="M22 32q4-4 8 0M36 30q4-4 8 0M28 44q4-4 8 0" stroke="#c9bfa8" stroke-width="1.6" fill="none"/>`;
  // Old Brass, the net-breaking salmon: a big golden fish.
  PIECES.brass = `<ellipse cx="32" cy="56" rx="24" ry="3" fill="#000" opacity=".25"/><path d="M6 34q14-20 38-12l10-8v28l-10-8Q20 50 6 34z" fill="#c9a227" stroke="#2b1b0d" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M18 28q8 6 0 12M26 25q8 8 0 18" stroke="#8a6a1a" stroke-width="1.6" fill="none"/><circle cx="13" cy="31" r="2.6" fill="#2b1b0d"/><circle cx="12.3" cy="30.3" r=".9" fill="#fff"/>
      <path d="M8 38q4 2 8 0" stroke="#2b1b0d" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M30 20l6-8 4 9" fill="#e0b84a" stroke="#2b1b0d" stroke-width="1.6" stroke-linejoin="round"/>`;
  const bigPiece = (k, tx, ty, sc = 2) => `<g transform="translate(${tx} ${ty}) scale(${sc})">${PIECES[k].replace(/<ellipse cx="3[0-9]" cy="5[6-9]"[^>]*\/>/, '')}</g>`;
  TALL.kingcrab = `<ellipse cx="96" cy="122" rx="62" ry="5" fill="#000" opacity=".35"/>${bigPiece('crab', 44, -6)}${kingCrown(96, 18, 34)}`;
  TALL.goblinking = `<ellipse cx="96" cy="122" rx="56" ry="5" fill="#000" opacity=".35"/>
    <path d="M60 66q36-12 72 0l8 56H52z" fill="#5b2a7a" stroke="#2b1b0d" stroke-width="2"/><path d="M50 118h92" stroke="#fbf8ef" stroke-width="5"/>${bigPiece('gbrute', 48, 14, 1.75)}${kingCrown(96, 24, 34)}`;
  TALL.dwarfking = `<ellipse cx="96" cy="122" rx="56" ry="5" fill="#000" opacity=".35"/>
    <path d="M56 64q40-12 80 0l8 58H48z" fill="#8e2a1a" stroke="#2b1b0d" stroke-width="2"/><path d="M48 118h96" stroke="#c9a227" stroke-width="5"/>${bigPiece('guard', 46, -2)}${kingCrown(96, 14, 36)}`;

  function setScene(scene) {
    document.body.dataset.scene = scene || 'home';
    document.body.style.setProperty('--scene-art', SCENES[scene] || 'none');
  }

  const any = k => tile(k) || piece(k);
  return { injectDefs, WORLD, tile, piece, any, stationArt, frame, setScene, hasPiece: k => !!PIECES[k] || !!WIDE[k] || !!TALL[k] };
})();
