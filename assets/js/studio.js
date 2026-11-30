/* ============================================================
   PROMPT STUDIO
   One step at a time. The prompt follows the Realism Rules order:
   the shot, camera, light, look, rules, negatives.
   Industries, directions and example photos come from the Prompt Atlas deck.
   ============================================================ */
const ST_KEY = 'osol-studio-v3';
const IMG = 'assets/img/studio/';
const slugOf = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* ---------- options with "when to use" ---------- */
const ST_ANGLE = [
  ['eye level', 'Honest and neutral. The safe choice for people and daily life.'],
  ['low angle', 'Makes the subject strong and big. Leaders, buildings, power products.'],
  ['high angle', 'Makes the subject small, calm or sweet. Kids, cosy scenes.'],
  ['top-down flat lay', 'Straight down. Food, desks, products, plans.'],
  ['over the shoulder', 'Puts the viewer in the scene. Talks, meetings, screens.'],
  ['Dutch angle', 'Tilted, full of tension. Use rarely: sport, events, streetwear.']
];
const ST_SHOT = [
  ['extreme close-up', 'One detail: eyes, texture, a stitch.'],
  ['close-up', 'Face or product. Emotion and detail.'],
  ['medium close-up', 'Chest up. The best default for people.'],
  ['medium shot', 'Waist up. Hands at work.'],
  ['full body', 'The whole person. Fashion, posture.'],
  ['wide shot', 'Person in the place. Tells the location.'],
  ['aerial view', 'From high above. Scale, city, real estate.']
];
const ST_LENS = [
  ['24mm wide', 'Rooms, architecture, groups. Bends faces up close.'],
  ['35mm documentary', 'Real life. Person and place together.'],
  ['50mm natural', 'Closest to the human eye. Safe default.'],
  ['85mm portrait', 'Flattering faces, soft background.'],
  ['100mm macro', 'Tiny details: jewellery, skincare, food.'],
  ['anamorphic', 'Wide cinema frame. Film look.']
];
const ST_FOCUS = [
  ['shallow depth of field, f/1.8', 'Subject sharp, background melts. Portraits.'],
  ['soft background, f/2.8', 'People in a place you can still read.'],
  ['f/4', 'A little background detail. Small groups.'],
  ['deep focus, f/8', 'Everything sharp. Architecture, products, flat lays.'],
  ['tilt-shift', 'Miniature look. Cities from above.']
];
const ST_LOOK = [
  ['full-frame digital, true colour', 'Clean and real. The default.'],
  ['35mm film grain', 'Warm, nostalgic, human.'],
  ['medium format', 'Rich detail. Premium and fashion.'],
  ['phone camera, candid', 'Social, UGC, behind the scenes.'],
  ['cinema camera, daylight', 'Film still. Stories and campaigns.'],
  ['matte black and white', 'Timeless, serious, editorial.']
];
const ST_LIGHT = {
  Natural: [
    ['window light', 'Soft and directional. The default for real people indoors.'],
    ['overcast soft light', 'No harsh shadows. Skin and products.'],
    ['hard noon sun', 'Strong shadows. Bold fashion, summer.'],
    ['dappled shade', 'Light through leaves. Relaxed outdoor life.'],
    ['golden hour', 'Warm and romantic. Lifestyle, travel. Breaks the realism light rule.'],
    ['blue hour', 'Cool and calm after sunset. Architecture, city.']
  ],
  Studio: [
    ['softbox', 'Clean and even. Products, portraits.'],
    ['rim light', 'Outlines the subject. Tech, sport, dark sets.'],
    ['butterfly light', 'Beauty and glamour faces.'],
    ['Rembrandt light', 'Drama and character portraits.'],
    ['clamshell', 'Smooth beauty light. Skincare.'],
    ['gobo shadows', 'Patterned shadows. Editorial mood.']
  ],
  Mood: [
    ['low key', 'Dark and premium. Fragrance, cars.'],
    ['high key', 'Bright and clean. Health, kids, beauty.'],
    ['practical lamps', 'Lamps in the shot. Homes, hotels at night.'],
    ['candlelit', 'Intimate and warm. Dining, Ramadan.'],
    ['neon spill', 'Urban night. Streetwear, nightlife.'],
    ['moonlight', 'Cold night. Mystery.']
  ]
};
const ST_LDIR = [
  ['side lit from left', 'Shape and texture. The realism default.', 'side-lit-from-left'],
  ['side lit from right', 'Same shape, mirrored.', 'side-lit-from-left', true],
  ['front soft light', 'Flat and friendly. Beauty, catalogue.', 'softbox'],
  ['backlit', 'Glow and silhouette. Hair, steam, drinks.', 'backlit'],
  ['top light', 'Hard drama from above.', 'top-light'],
  ['hard flash', 'Raw party and street look.', 'hard-flash'],
  ['long soft shadow', 'Calm late light, graphic shadow.', 'long-soft-shadow']
];
const ST_OPT = {
  people: [['none', 'No people'], ['one', 'One person'], ['two', 'Two people'], ['group', 'Small group']],
  gender: [['man', 'Man'], ['woman', 'Woman'], ['mixed', 'Man and woman']],
  age: [['child', 'Child'], ['teen', 'Teen'], ['20s', '20s'], ['30s', '30s'], ['40s', '40s'], ['50s', '50s'], ['60s', '60+']],
  culture: ['Saudi', 'Emirati', 'Kuwaiti', 'Qatari', 'Bahraini', 'Omani', 'Egyptian', 'Levantine', 'Moroccan', 'South Asian', 'East Asian', 'European', 'African', 'Latin American'],
  place: ['office', 'meeting room', 'home living room', 'home kitchen', 'clinic', 'hospital corridor', 'classroom', 'café', 'restaurant', 'shop', 'mall', 'street', 'rooftop', 'desert', 'beach', 'car interior', 'construction site', 'warehouse', 'factory floor', 'hotel lobby', 'hotel room', 'plain studio backdrop'],
  time: ['early morning', 'morning', 'midday', 'afternoon', 'golden hour', 'blue hour', 'night'],
  layout: ['rule of thirds', 'centred hero', 'strong diagonal', 'symmetry', 'frame within a frame', 'small human for scale', 'hero product'],
  space: ['no text in image', 'clean top third', 'empty left half', 'empty right half', 'plain wall behind subject'],
  material: ['travertine', 'brushed brass', 'matte ceramic', 'frosted glass', 'linen', 'raw concrete', 'walnut'],
  ratio: [['4:5', '4:5 post'], ['9:16', '9:16 story'], ['1:1', '1:1'], ['16:9', '16:9'], ['4:3', '4:3']],
  res: [['1K', '1K test'], ['2K', '2K final']],
  model: [['nano', 'Nano Banana 2.1'], ['gpt', 'GPT 2.6']]
};
const ST_COUNTRY = {
  'Saudi Arabia': ['Riyadh', 'Jeddah', 'Dammam', 'Al Khobar', 'Makkah', 'Madinah', 'Abha', 'AlUla'],
  'United Arab Emirates': ['Dubai', 'Abu Dhabi', 'Sharjah'],
  'Egypt': ['Cairo', 'Alexandria', 'Giza', 'North Coast', 'Luxor'],
  'Qatar': ['Doha'], 'Kuwait': ['Kuwait City'], 'Bahrain': ['Manama'], 'Oman': ['Muscat', 'Salalah'],
  'Jordan': ['Amman'], 'Morocco': ['Casablanca', 'Marrakech'], 'Other': []
};
const ST_MATERIALS = {
  'Saudi Arabia': 'light stone and plaster walls, window blinds, plain buildings outside',
  'United Arab Emirates': 'light stone and glass, window blinds, plain towers outside',
  'Qatar': 'light stone walls, window blinds, plain buildings outside',
  'Kuwait': 'light stone walls, window blinds, plain buildings outside',
  'Bahrain': 'light stone walls, window blinds, plain buildings outside',
  'Oman': 'white plaster walls, carved wooden details, low buildings outside',
  'Egypt': 'painted plaster walls, patterned tile floors, busy street outside'
};
function stClothes(culture, gender, age) {
  if (age === 'child') return 'everyday kids clothes';
  const w = gender === 'woman';
  const map = {
    Saudi: w ? 'plain black abaya and hijab with a soft natural drape' : 'white thobe, red-and-white shemagh worn the normal way, black agal',
    Emirati: w ? 'black abaya and sheila with a soft natural drape' : 'white kandura, white ghutra and black agal',
    Kuwaiti: w ? 'black abaya and hijab' : 'white thobe, white ghutra and black agal',
    Qatari: w ? 'black abaya and hijab' : 'white thobe, white ghutra and black agal',
    Bahraini: w ? 'black abaya and hijab' : 'white thobe, white ghutra and black agal',
    Omani: w ? 'abaya and a coloured scarf' : 'white dishdasha and an embroidered kumma cap',
    Egyptian: w ? 'everyday modest clothes and a hijab' : 'an everyday shirt and trousers'
  };
  return map[culture] || 'everyday clothes that fit the place';
}
const ST_RULES = [
  ['real', 'Real, not perfect', 'Real, not perfect: ordinary people, candid, natural, un-retouched.', false],
  ['skin', 'Skin', 'Skin: visible pores, fine lines and light peach fuzz, small tone shifts, matte with a slight natural sheen.', true],
  ['face', 'Face', 'Face: natural asymmetry, stray hairs in the brows and beard line, age lines that match the age, a calm relaxed expression, one catchlight.', true],
  ['details', 'Details', 'Details: real texture in skin, hair and fabric, single hairs, small creases from real use, sharp where the eye looks.', false],
  ['eyes', 'Eye contact', 'Eye contact: people talking look at each other, bodies turned 30 to 45 degrees toward each other, nobody looks at the lens.', true],
  ['hands', 'Hands', 'Hands: five relaxed fingers, each hand holds or rests on something real, nothing floats.', true],
  ['writing', 'Writing', 'Writing: the pen tip touches the paper, the other hand is flat on the page, no readable letters.', true],
  ['shadows', 'Shadows', 'Shadows: a contact shadow under everything that touches a surface, all shadows fall the same way.', false],
  ['light', 'Light', 'Light: one main source, true white balance, no flash and no rim glow, the light reaches the face first.', false],
  ['clothing', 'Clothing', 'Clothing: natural creases at elbows and waist, the fabric follows the pose, worn the local way.', true],
  ['screens', 'Screens and objects', 'Screens and objects: screens turned away or blank, every object has a reason to be there, no floating icons or holograms.', false],
  ['place', 'Place', 'Place: a real lived-in location with a few logical objects, soft natural depth behind.', false]
];
const ST_BANNED = ['perfect', 'flawless', 'beautiful', 'stunning', 'gorgeous', 'smooth skin', 'ultra-detailed', 'ultra detailed', '8k', 'masterpiece', 'hyperrealistic', 'hyper-realistic'];
const ST_DEFAULT = {
  step: 0, ind: '', dir: -1, subject: '', people: 'one', gender: 'man', age: '40s', culture: 'Saudi', clothing: '', action: '',
  country: 'Saudi Arabia', city: 'Riyadh', cityOther: '', place: 'office', placeNote: '', time: 'morning',
  shot: 'medium close-up', lens: '50mm natural', focus: 'soft background, f/2.8', angle: 'eye level', look: 'full-frame digital, true colour',
  light: 'window light', lightTab: 'Natural', ldir: 'side lit from left', layout: 'rule of thirds', space: 'no text in image', material: [],
  useDirPal: true, palette: [], refUse: [], extraNeg: '', model: 'nano', ratio: '4:5', res: '2K',
  role: '', props: [], sugg: {}, seen: {},
  rules: Object.fromEntries(ST_RULES.map(r => [r[0], r[0] !== 'writing' && r[0] !== 'eyes']))
};
let S = (() => { try { return Object.assign(JSON.parse(JSON.stringify(ST_DEFAULT)), JSON.parse(localStorage.getItem(ST_KEY)) || {}); } catch (e) { return JSON.parse(JSON.stringify(ST_DEFAULT)); } })();
let stRefImg = '';
function stSave() { try { localStorage.setItem(ST_KEY, JSON.stringify(S)); } catch (e) {} }
window.stState = () => S;

const ST_STEPS = [
  ['brief', 'Idea', 'Which client field, and which direction?'],
  ['people', 'People', 'Who is in the shot?'],
  ['place', 'Place', 'Where are we?'],
  ['camera', 'Camera', 'Where does the camera stand?'],
  ['light', 'Light', 'What light, and from where?'],
  ['look', 'Look', 'How does the frame look?'],
  ['finish', 'Output', 'Which model and size?']
];

/* ---------- helpers ---------- */
const stOpt = o => Array.isArray(o) ? o : [o, o];
function stChips(key, list, multi) {
  return `<div class="st-chips">${list.map(o => {
    const [v, l] = stOpt(o);
    const on = multi ? (S[key] || []).includes(v) : S[key] === v;
    return `<button type="button" class="st-chip ${on ? 'is-on' : ''}" data-k="${key}" data-v="${esc(v)}"${multi ? ' data-multi="1"' : ''} aria-pressed="${on}">${esc(l)}</button>`;
  }).join('')}</div>`;
}
function stSelect(key, list) {
  return `<select class="st-in st-sel" data-sel="${key}">${list.map(o => { const [v, l] = stOpt(o); return `<option value="${esc(v)}" ${S[key] === v ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;
}
const stF = (label, inner, hint) => `<div class="st-f"><div class="st-label">${label}${hint ? ` <span class="st-hint">${hint}</span>` : ''}</div>${inner}</div>`;
const stInput = (key, ph) => `<input class="st-in" data-in="${key}" value="${esc(S[key] || '')}" placeholder="${esc(ph)}" autocomplete="off">`;
function stPhoto(key, v, title, tip, img, flip) {
  const on = S[key] === v, sg = (S.sugg || {})[key] === v;
  return `<button type="button" class="st-pc ${on ? 'is-on' : ''}" data-k="${key}" data-v="${esc(v)}" aria-pressed="${on}">
    <span class="st-pc__img">${img ? `<img src="${img}" alt="" loading="lazy"${flip ? ' style="transform:scaleX(-1)"' : ''}>` : ''}${sg ? '<span class="st-badge">From your idea</span>' : ''}</span>
    <span class="st-pc__t">${esc(title)}</span>${tip ? `<span class="st-pc__tip">${esc(tip)}</span>` : ''}</button>`;
}
/* a free-text box under a set of choices: typing overrides the choice */
function stOwn(key, list, ph) {
  const vals = list.map(x => Array.isArray(x) ? x[0] : x);
  const v = vals.includes(S[key]) ? '' : (S[key] || '');
  return `<input class="st-in st-own" data-own="${key}" value="${esc(v)}" placeholder="${esc(ph || 'Or write your own')}" autocomplete="off">`;
}
function stTipRow(key, list) {
  const it = list.find(x => x[0] === S[key]);
  return it ? `<p class="st-when"><b>When to use</b> ${esc(it[1])}</p>` : '';
}
function stInd() { return STUDIO_IND.find(i => i.id === S.ind); }
function stDir() { const i = stInd(); return i && S.dir > -1 ? i.dirs[S.dir] : null; }
function stPeopleOn() { return S.people !== 'none'; }
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

/* ---------- the thread: what the industry and direction pass to later steps ---------- */
function stProf() { return (typeof ST_PROFILE !== 'undefined' ? ST_PROFILE : {})[S.ind] || null; }
const ST_SUBJ_WORD = { car: 'car', product: 'product', building: 'building', device: 'screen or device', room: 'space', food: 'food', vehicle: 'vehicle', person: 'place' };
const stRoleImg = r => { const p = stProf(), i = p ? p.roles.indexOf(r) : -1; return i > -1 ? `${IMG}prof/${S.ind}-role-${i}.jpg` : ''; };
function stPlaceImg(pl = S.place) {
  const p = stProf(), i = p ? p.places.indexOf(pl) : -1;
  if (i > -1) return `${IMG}prof/${S.ind}-place-${i}.jpg`;
  if (ST_OPT.place.includes(pl)) return GEN('place-' + slugOf(pl));
  const pr = stDirPreset();
  if (pr && pr.pl === pl) return `${IMG}ind/${S.ind}-${S.dir}.jpg`;
  return '';
}
function stDirPreset() { return S.dir > -1 ? (typeof ST_PRESET !== 'undefined' ? ST_PRESET : {})[S.ind + '-' + S.dir] : null; }
function stRoleSex() {
  const r = (S.role || '').toLowerCase();
  if (/\b(woman|mother|girl|bride)\b/.test(r)) S.gender = 'woman';
  else if (/\b(man|father|groom|boy)\b/.test(r)) S.gender = 'man';
  else if (/couple|family|team/.test(r)) { S.gender = 'mixed'; if (S.people === 'one') S.people = /couple/.test(r) ? 'two' : 'group'; }
  if (/\b(kids|child|children)\b/.test(r)) { S.age = 'child'; if (/kids|children/.test(r) && S.people === 'one') S.people = 'group'; }
  if (S.people === 'one' && S.gender === 'mixed') S.gender = 'man';
}
function stPickInd(id) {
  S.ind = id; S.dir = -1; S.indOpen = false; S.role = ''; S.props = []; S.sugg = {};
  const p = stProf(); if (!p) return;
  S.place = p.places[0]; S.people = p.subj === 'person' ? 'one' : 'none';
  if (S.people !== 'none') { S.role = p.roles[0]; stRoleSex(); }
}
function stApplyPreset() {
  const pr = stDirPreset(), p = stProf(); if (!pr || !p) { S.sugg = {}; return; }
  const sg = {
    people: pr.p, role: pr.p !== 'none' && pr.r != null ? p.roles[pr.r] : '',
    place: typeof pr.pl === 'number' ? p.places[pr.pl] : pr.pl,
    angle: pr.a, shot: pr.s, lens: (typeof L !== 'undefined' ? L : {})[pr.l] || '50mm natural', light: pr.li, ldir: pr.ld, time: pr.t
  };
  Object.assign(S, sg); S.sugg = sg;
  S.lightTab = Object.keys(ST_LIGHT).find(t => ST_LIGHT[t].some(x => x[0] === sg.light)) || 'Natural';
  stRoleSex();
  if (!S.rules.eyesTouched) S.rules.eyes = S.people === 'two' || S.people === 'group';
}
/* a strip of what was chosen in earlier steps, so every step shows the same story */
function stScene(upto) {
  const i = stInd(), d = stDir(), items = [];
  if (i && upto > 0) items.push([d && !S.ownDir ? `${IMG}ind/${i.id}-${S.dir}.jpg` : '', d && !S.ownDir ? d.t : (S.ownDir ? 'Your idea' : i.n), i.n]);
  if (upto > 1) items.push(stPeopleOn() ? [stRoleImg(S.role), S.role ? cap(S.role) : `${S.people === 'one' ? 'One person' : S.people === 'two' ? 'Two people' : 'A small group'}`, 'People'] : ['', `No people, only the ${ST_SUBJ_WORD[(stProf() || {}).subj] || 'subject'}`, 'People']);
  if (upto > 2) items.push([stPlaceImg(), cap(S.place), 'Place']);
  if (upto > 3) items.push([`${IMG}term/${slugOf((ST_ANGLE.find(a => a[0] === S.angle) || ST_ANGLE[0])[0])}.jpg`, `${cap(S.shot)}, ${S.lens.split(' ')[0]}`, 'Camera']);
  if (upto > 4) items.push([`${IMG}term/${slugOf(S.light)}.jpg`, `${cap(S.light)}, ${S.ldir}`, 'Light']);
  if (!items.length) return '';
  return `<div class="st-scene">${items.map(([src, t, k], n) => `<button type="button" class="st-scene__i" data-step="${n}">${src ? `<img src="${src}" alt="" loading="lazy">` : '<span class="st-scene__ph"></span>'}<span><small>${esc(k)}</small>${esc(t)}</span></button>`).join('')}</div>`;
}

/* ---------- steps ---------- */
const GEN = k => IMG + 'gen/' + k + '.jpg';
const ST_ICON = { auto: 'car', bank: 'landmark', beauty: 'sparkles', comm: 'building-2', const: 'hard-hat', edu: 'graduation-cap', electro: 'smartphone', events: 'ticket', fashion: 'shirt', fmcg: 'shopping-basket', frag: 'spray-can', fresh: 'beef', gov: 'flag', health: 'stethoscope', home: 'washing-machine', hotel: 'bed-double', insure: 'shield-check', interior: 'sofa', jewel: 'gem', kids: 'baby', logi: 'truck', pharma: 'pill', resi: 'house', rest: 'utensils-crossed', retail: 'shopping-bag', sport: 'dumbbell', tech: 'cpu', travel: 'plane' };
function stMore(id, label, html) {
  const open = (S.open || {})[id];
  return `<details class="st-more" data-more="${id}" ${open ? 'open' : ''}><summary>${label}</summary><div class="st-more__b">${html}</div></details>`;
}
const stGrid = (cls, items) => `<div class="st-pcs ${cls}">${items}</div>`;

function stepBrief() {
  const i = stInd();
  const tiles = STUDIO_IND.map(x => `<button type="button" class="st-ind ${S.ind === x.id ? 'is-on' : ''}" data-ind="${x.id}"><i data-lucide="${ST_ICON[x.id] || 'circle'}"></i><span>${esc(x.n)}</span></button>`).join('');
  return `
    ${i && !S.indOpen ? `<div class="st-picked"><span class="st-picked__ic"><i data-lucide="${ST_ICON[i.id]}"></i></span><b>${esc(i.n)}</b><button type="button" class="btn btn--ghost btn--small" data-indopen="1">Change</button></div>`
      : `<div class="st-inds">${tiles}</div>`}
    ${i ? `
      <div class="st-label mt-s">Pick a direction</div>
      <div class="st-dirs">${i.dirs.map((d, n) => {
        const ad = ST_AD[i.id + '-' + n] || [d.k, '', ''];
        return `<button type="button" class="st-dir ${S.dir === n && !S.ownDir ? 'is-on' : ''}" data-dir="${n}">
          <span class="st-dir__img"><img src="${IMG}ind/${i.id}-${n}.jpg" alt="" loading="lazy"><span class="st-dir__pal">${d.pal.map(c => `<i style="background:${c}"></i>`).join('')}</span></span>
          <span class="st-dir__b"><span class="st-dir__t">${esc(d.t)}</span><span class="st-dir__idea">${esc(ad[0])}</span>
          ${ad[1] ? `<span class="st-dir__mood">${ad[1].split(', ').map(m => `<i>${esc(m)}</i>`).join('')}</span>` : ''}</span>
        </button>`; }).join('')}</div>
      ${stMore('brief', 'More: write your own, tags, things to avoid', `
        <input class="st-in" data-in="ownDir" value="${esc(S.ownDir || '')}" placeholder="Your own art direction: the idea, the mood, how to shoot it" autocomplete="off">
        ${stDir() ? `<p class="st-when"><b>Shoot</b> ${esc((ST_AD[S.ind + '-' + S.dir] || [])[2] || '')}</p>` : ''}
        <div class="st-tags"><span class="st-label">Tags</span>${i.tags.map(t => `<button type="button" class="st-tag" data-copy="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        <p class="st-when"><b>Avoid</b> ${esc(i.neg)}</p>`)}` : `<input class="st-in st-own mt-s" data-in="ownDir" value="${esc(S.ownDir || '')}" placeholder="Or skip and write your own idea" autocomplete="off">`}`;
}
function stRoleClothes(role, g) {
  const r = (role || '').toLowerCase();
  const hij = g === 'woman' && ['Saudi', 'Emirati', 'Kuwaiti', 'Qatari', 'Bahraini', 'Omani', 'Egyptian'].includes(S.culture) ? ' and a hijab' : '';
  if (/doctor|dermatologist|pharmacist|scientist/.test(r)) return 'a white coat over everyday clothes' + hij;
  if (/nurse/.test(r)) return 'green scrubs' + hij;
  if (/chef/.test(r)) return 'a white chef jacket';
  if (/engineer|site|worker|technician|courier|warehouse|truck/.test(r)) return 'a plain work uniform' + hij;
  if (/boxer|footballer|athlete|runner|coach/.test(r)) return 'worn sportswear';
  if (/kids|child/.test(r)) return 'everyday kids clothes';
  return '';
}
function stepPeople() {
  const prof = stProf();
  const g = S.gender === 'mixed' ? 'man' : S.gender;
  const sugg = stRoleClothes(S.role, g) || stClothes(S.culture, g, S.age);
  const subj = prof ? ST_SUBJ_WORD[prof.subj] || 'subject' : 'subject';
  const noImg = stDir() && !S.ownDir ? `${IMG}ind/${S.ind}-${S.dir}.jpg` : stPlaceImg();
  const sg = S.sugg || {};
  const roles = prof ? `
    <div class="st-pcs st-pcs--4 st-pcs--roles">
      <button type="button" class="st-pc ${!stPeopleOn() ? 'is-on' : ''}" data-k="people" data-v="none"><span class="st-pc__img">${noImg ? `<img src="${noImg}" alt="" loading="lazy">` : ''}${sg.people === 'none' ? '<span class="st-badge">From your idea</span>' : ''}</span><span class="st-pc__t">No people</span><span class="st-pc__tip">Only the ${esc(subj)}</span></button>
      ${prof.roles.map(r => `<button type="button" class="st-pc ${stPeopleOn() && S.role === r ? 'is-on' : ''}" data-k="role" data-v="${esc(r)}"><span class="st-pc__img"><img src="${stRoleImg(r)}" alt="" loading="lazy">${sg.role === r && sg.people !== 'none' ? '<span class="st-badge">From your idea</span>' : ''}</span><span class="st-pc__t">${esc(r)}</span></button>`).join('')}
    </div>
    ${stOwn('role', prof.roles, 'Or write your own role, for example: a father picking up his kids')}` : stChips('people', ST_OPT.people);
  const props = prof ? stF(stPeopleOn() ? 'In the scene' : `Around the ${subj}`, stChips('props', prof.props, true), 'Pick any') : '';
  return `
    ${stScene(1)}
    ${roles}
    ${stPeopleOn() ? `
      <div class="st-row">
        ${prof ? stF('How many', stChips('people', ST_OPT.people.slice(1))) : ''}
        ${stF('Who', stChips('gender', S.people === 'one' ? ST_OPT.gender.slice(0, 2) : ST_OPT.gender))}
      </div>
      ${stF('Age', stChips('age', ST_OPT.age))}
      ${stF('Doing what?', stInput('action', S.role ? `The ${S.role}, busy with something real` : 'Talking to a client across a desk'))}
      ${props}
      ${stMore('people', `More: culture (${esc(S.culture)}), clothing, extras`, `
        ${stF('Culture', stSelect('culture', ST_OPT.culture) + stOwn('culture', ST_OPT.culture, 'Or type a culture'))}
        ${stF('Clothing', stInput('clothing', sugg), 'Empty uses the suggestion')}
        ${stF('Also in the shot', stInput('subject', 'A laptop turned away, a coffee cup'))}`)}` : `
      ${stF(`What is the ${subj}?`, stInput('subject', prof ? `The ${prof.props[0]}, the hero of the frame` : 'A perfume bottle on a stone ledge'))}
      ${props}`}`;
}
function stepPlace() {
  const cities = ST_COUNTRY[S.country] || [], prof = stProf(), pr = stDirPreset();
  const own = prof ? [...prof.places, ...(pr && typeof pr.pl === 'string' ? [pr.pl] : [])] : [];
  const gen = ST_OPT.place.map(v => stPhoto('place', v, v, '', GEN('place-' + slugOf(v)))).join('');
  return `
    ${stScene(2)}
    ${prof ? stGrid(own.length > 3 ? 'st-pcs--4' : 'st-pcs--3', own.map(v => stPhoto('place', v, v, '', stPlaceImg(v))).join('')) : stGrid('st-pcs--6 st-pcs--sm', gen)}
    ${stOwn('place', prof ? own : ST_OPT.place, 'Or describe your own place')}
    <div class="st-row">
      ${stF('Country', stSelect('country', Object.keys(ST_COUNTRY)))}
      ${stF('City', cities.length ? stSelect('city', ['Any city', ...cities]) : stInput('cityOther', 'City and country'))}
    </div>
    ${stMore('place', `More: ${prof ? 'other places, ' : ''}time of day (${esc(S.time)}), details`, `
      ${prof ? stF('Other places', stGrid('st-pcs--6 st-pcs--sm', gen)) : ''}
      ${stF('Time of day', stGrid('st-pcs--7 st-pcs--sm', ST_OPT.time.map(v => stPhoto('time', v, v, '', GEN('time-' + slugOf(v)))).join('')) + stOwn('time', ST_OPT.time, 'Or type a time'))}
      ${stF('Place details', stInput('placeNote', 'A large window, a wooden desk'))}`)}`;
}
function st3dBox(light) {
  return `
    <div class="st3d-wrap ${light ? 'is-light' : ''}">
      <div class="st3d" id="st3d"></div>
      <div class="st3d-vf"><span>What the camera sees</span></div>
      <div class="st3d-nav">
        <button type="button" data-v3="home" title="Home view (5)">⌂</button>
        <button type="button" data-v3="front" title="Front (1)">Front <kbd>1</kbd></button>
        <button type="button" data-v3="side" title="Side (3)">Side <kbd>3</kbd></button>
        <button type="button" data-v3="top" title="Top (7)">Top <kbd>7</kbd></button>
        <button type="button" data-v3="camera" class="st3d-cam" title="Look through the camera (0)">◉ Camera <kbd>0</kbd></button>
      </div>
      <div class="st3d-hint">${light ? '<span>The orange ball is your light. Pick a direction below and watch the shadows move.</span>' : '<span class="h-scene">Drag to orbit · Right-drag or Shift to pan · Scroll to zoom</span><span class="h-cam">Drag to move the camera · Scroll to move closer</span>'}</div>
    </div>`;
}
function stepCamera() {
  return `
    ${stScene(3)}
    ${st3dBox(false)}
    ${stF('Angle', stGrid('st-pcs--6 st-pcs--sm', ST_ANGLE.map(([v]) => stPhoto('angle', v, v, '', `${IMG}term/${slugOf(v)}.jpg`)).join('')) + stTipRow('angle', ST_ANGLE) + stOwn('angle', ST_ANGLE, 'Or your own angle, or move the camera above'))}
    ${stF('Shot size', stGrid('st-pcs--7 st-pcs--sm', ST_SHOT.map(([v]) => stPhoto('shot', v, v, '', GEN('shot-' + slugOf(v)))).join('')) + stTipRow('shot', ST_SHOT))}
    ${stF('Lens', stGrid('st-pcs--6 st-pcs--sm', ST_LENS.map(([v]) => stPhoto('lens', v, v, '', GEN('lens-' + slugOf(v)))).join('')) + stTipRow('lens', ST_LENS))}
    ${stMore('camera', `More: own lens, focus (${esc(S.focus.split(',')[0])}), camera look`, `
      ${stOwn('lens', ST_LENS, 'Or your own lens')}
      ${stF('Focus', stGrid('st-pcs--5 st-pcs--sm', ST_FOCUS.map(([v]) => stPhoto('focus', v, v.replace(/^(shallow depth of field|soft background|deep focus), /, ''), '', GEN('focus-' + slugOf(v)))).join('')) + stTipRow('focus', ST_FOCUS))}
      ${stF('Camera look', stGrid('st-pcs--6 st-pcs--sm', ST_LOOK.map(([v]) => stPhoto('look', v, v, '', GEN('look-' + slugOf(v)))).join('')) + stTipRow('look', ST_LOOK) + stOwn('look', ST_LOOK, 'Or your own film look'))}`)}`;
}
function stepLight() {
  const tab = S.lightTab || 'Natural';
  const dirImg = ([v, , img, flip]) => v === 'side lit from right' ? [GEN('ldir-side-lit-from-right'), false] : v === 'front soft light' ? [GEN('ldir-front-soft-light'), false] : [`${IMG}term/${img}.jpg`, flip];
  return `
    ${stScene(4)}
    ${st3dBox(true)}
    <div class="st-tabs">${Object.keys(ST_LIGHT).map(t => `<button type="button" class="st-tab ${tab === t ? 'is-on' : ''}" data-ltab="${t}">${t}</button>`).join('')}</div>
    ${stGrid('st-pcs--6 st-pcs--sm', ST_LIGHT[tab].map(([v]) => stPhoto('light', v, v, '', `${IMG}term/${slugOf(v)}.jpg`)).join(''))}
    ${stTipRow('light', Object.values(ST_LIGHT).flat())}
    ${stF('From where?', stGrid('st-pcs--7 st-pcs--sm', ST_LDIR.map(d => { const [src, flip] = dirImg(d); return stPhoto('ldir', d[0], d[0], '', src, flip); }).join('')) + stTipRow('ldir', ST_LDIR))}
    ${stMore('light', 'More: write your own light', `${stOwn('light', Object.values(ST_LIGHT).flat(), 'Describe your own light')}${stOwn('ldir', ST_LDIR, 'Your own direction, for example: light from a doorway on the right')}`)}`;
}
function stepLook() {
  return `
    ${stScene(5)}
    <div class="st-row">
      ${stF('Layout', stSelect('layout', ST_OPT.layout) + stOwn('layout', ST_OPT.layout))}
      ${stF('Space for text', stSelect('space', ST_OPT.space) + stOwn('space', ST_OPT.space))}
    </div>
    ${stDir() ? `<label class="st-check"><input type="checkbox" id="st-dirpal" ${S.useDirPal ? 'checked' : ''}> Use the “${esc(stDir().t)}” colours <span class="st-dir__pal">${stDir().pal.map(c => `<i style="background:${c}"></i>`).join('')}</span></label>` : ''}
    ${stMore('look', `More: materials${S.material.length ? ' (' + S.material.length + ')' : ''}, reference image`, `
      ${stF('Materials', `<div class="st-pcs st-pcs--7 st-pcs--sm">${ST_OPT.material.map(v => { const on = S.material.includes(v); return `<button type="button" class="st-pc ${on ? 'is-on' : ''}" data-k="material" data-v="${esc(v)}" data-multi="1"><span class="st-pc__img"><img src="${GEN('mat-' + slugOf(v))}" alt="" loading="lazy"></span><span class="st-pc__t">${esc(v)}</span></button>`; }).join('')}</div>`)}
      <div class="st-label mt-s">Reference image <span class="st-hint">We read its colours. It stays in your browser.</span></div>
      <div class="st-ref">
        <label class="st-drop" id="st-drop"><input type="file" accept="image/*" id="st-file" hidden>${stRefImg ? `<img src="${stRefImg}" alt="Reference">` : '<span class="st-drop__t">Drop an image or click</span>'}</label>
        <div>
          ${S.palette.length ? `<div class="st-pal">${S.palette.map(c => `<button type="button" class="st-sw" style="background:${c}" data-copy="${c}" title="${c}"></button>`).join('')}</div>` : ''}
          ${stF('Take from it', stChips('refUse', ['composition', 'pose', 'light', 'colour', 'wardrobe'], true))}
          ${stRefImg || S.palette.length ? '<button type="button" class="btn btn--ghost btn--small mt-s" id="st-ref-clear">Remove</button>' : ''}
        </div>
      </div>`)}`;
}
function stepFinish() {
  const on = ST_RULES.filter(([id, , , p]) => S.rules[id] && !(p && !stPeopleOn())).length;
  return `
    <div class="st-row">
      ${stF('Model', stChips('model', ST_OPT.model))}
      ${stF('Size', stChips('res', ST_OPT.res))}
    </div>
    ${stF('Format', stChips('ratio', ST_OPT.ratio))}
    ${stMore('rules', `Realism rules: ${on} on`, `
      <div class="st-rules">${ST_RULES.map(([id, name, , p]) => {
        const off = p && !stPeopleOn(), isOn = S.rules[id] && !off;
        return `<button type="button" class="st-rule ${isOn ? 'is-on' : ''} ${off ? 'is-off' : ''}" data-rule="${id}" ${off ? 'disabled' : ''}>
          <span class="st-rule__img"><img src="${id === 'real' ? GEN('rule-real') : IMG + 'rule/' + id + '.jpg'}" alt="" loading="lazy"></span>
          <span class="st-rule__t">${name}</span></button>`;
      }).join('')}</div>
      ${stF('Extra things to avoid', stInput('extraNeg', 'Plants, landmarks'))}`)}`;
}
const ST_STEP_FN = [stepBrief, stepPeople, stepPlace, stepCamera, stepLight, stepLook, stepFinish];

function stStepDone(i) {
  return i === 0 ? !!(S.ind || S.ownDir) && !!S.seen[0] : !!S.seen[i];
}

/* ---------- render ---------- */
function renderStudio() {
  $('#view-studio').innerHTML = `
  <div class="wrap">
    <div class="st-top">
      <div><p class="eyebrow">Tool · Prompt Studio</p><h1 class="h-l">Build a real prompt in seven steps.</h1></div>
      <button class="btn btn--ghost btn--small" id="st-reset">Start over</button>
    </div>
    <nav class="st-bar" id="st-rail" aria-label="Steps"></nav>
    <div class="st-app">
      <div class="st-stack"><section class="st-panel" id="st-panel"></section></div>
      <aside class="st-out" id="st-out"></aside>
    </div>
  </div>`;
  stRenderRail(); stRenderStep(); stRenderOut();
}
function stRenderRail() {
  const pct = S.step / (ST_STEPS.length - 1) * 100;
  $('#st-rail').innerHTML = `<div class="st-bar__line"><i style="width:${pct}%"></i></div>` + ST_STEPS.map(([id, t], i) => `
    <button type="button" class="st-rl ${S.step === i ? 'is-on' : ''} ${i < S.step ? 'is-past' : ''} ${stStepDone(i) ? 'is-done' : ''}" data-step="${i}">
      <span class="st-rl__n">${stStepDone(i) && i !== S.step ? '✓' : i + 1}</span><span class="st-rl__t">${t}</span>
    </button>`).join('');
}
function stRenderStep() {
  const i = S.step, [, t, sub] = ST_STEPS[i];
  $('#st-panel').innerHTML = `
    <div class="st-panel__head"><span class="st-panel__n">Step ${i + 1} of ${ST_STEPS.length}</span><h2 class="st-panel__t">${sub}</h2></div>
    <div class="st-panel__body">${ST_STEP_FN[i]()}</div>
    <div class="st-panel__nav">
      <button class="btn btn--ghost" data-go-step="${i - 1}" ${i === 0 ? 'disabled' : ''}>Back</button>
      ${i < ST_STEPS.length - 1 ? `<button class="btn" data-go-step="${i + 1}">Next: ${ST_STEPS[i + 1][1]}</button>` : '<button class="btn" data-copyall="1">Copy the prompt</button>'}
    </div>`;
  if (i === 3 || i === 4) stMount3D();
  if (window.lucide) lucide.createIcons();
}
function st3dState() {
  const p = stProf();
  return Object.assign({}, S, { subj: p ? p.subj : 'person', placeImg: stPlaceImg(), lightMode: S.step === 4 });
}
function stMount3D() {
  const el = $('#st3d'); if (!el) return;
  if (window.ST3D) window.ST3D.mount(el, st3dState());
  else document.addEventListener('st3d-ready', () => window.ST3D.mount($('#st3d'), st3dState()), { once: true });
}

/* ---------- the prompt ---------- */
function stBuild() {
  const ind = stInd(), dir = stDir(), people = stPeopleOn();
  const ageTxt = { child: 'a child of about 8', teen: 'a teenager', '20s': 'in their 20s', '30s': 'in their 30s', '40s': 'in their 40s', '50s': 'in their 50s', '60s': 'in their 60s' }[S.age];
  const city = (ST_COUNTRY[S.country] || []).length ? (S.city && S.city !== 'Any city' ? `${S.city}, ${S.country}` : S.country) : (S.cityOther || '');
  const place = `${/^[aeiou]/i.test(S.place) ? 'an ' : 'a '}${S.place}${city && !/studio|set$|backdrop|screen|window seat/i.test(S.place) ? ' in ' + city : ''}`;
  let shot = '';
  if (people) {
    const g = S.gender === 'woman' ? 'woman' : 'man';
    const who = S.age === 'child' ? `An ordinary ${S.culture} child of about 8` : S.age === 'teen' ? `An ordinary ${S.culture} teenager` : `An ordinary ${S.culture} ${g} ${ageTxt}`;
    const rc = stRoleClothes(S.role, g), plain = stClothes(S.culture, g, S.age);
    const clothes = S.clothing || rc || plain;
    const many = S.people !== 'one', groupRole = /couple|family|team|kids|children|group/i.test(S.role);
    if (S.people === 'one') shot = `ONLY ONE PERSON. ${who}, ${clothes}`;
    else if (S.people === 'two') shot = S.gender === 'mixed'
      ? `ONLY TWO PEOPLE. An ordinary ${S.culture} man and woman${S.age === 'child' || S.age === 'teen' ? '' : ' ' + ageTxt}, he wears ${S.clothing || rc || stClothes(S.culture, 'man', S.age)}, she wears ${stClothes(S.culture, 'woman', S.age)}`
      : `ONLY TWO PEOPLE. Two ordinary ${S.culture} ${g === 'woman' ? 'women' : 'men'} ${ageTxt}${rc && !S.clothing ? `, the ${S.role} in ${rc}, the other in ${plain}` : ', ' + clothes}`;
    else shot = `A small group of three to four ordinary ${S.culture} people ${ageTxt}, ${S.gender === 'mixed' ? 'men and women' : (S.gender === 'woman' ? 'women' : 'men')}, ${rc && !S.clothing && !groupRole ? `the ${S.role} in ${rc}, the others in ${plain}` : clothes}`;
    shot += `${S.action ? ', ' + S.action : ''}, in ${place}.`;
    if (S.role) shot += many && !groupRole ? ` One of them is the ${S.role}.` : ` Role in the story: ${S.role}.`;
    if (S.props.length) shot += ` In the scene: ${S.props.join(', ')}.`;
    if (S.subject) shot += ` ${cap(S.subject)}.`;
  } else {
    const subj = stProf() ? ST_SUBJ_WORD[stProf().subj] : 'product';
    shot = `${S.subject ? cap(S.subject) : 'The ' + (subj === 'place' ? 'scene' : subj)}, in ${place}.${S.props.length ? ' With ' + S.props.join(', ') + '.' : ''} No people.`;
  }
  if (S.placeNote) shot += ` ${cap(S.placeNote)}.`;
  const mats = ST_MATERIALS[S.country];
  if (mats && !/studio|backdrop|set$|desert|beach|highway|landscape|screen|window seat|drone|from above/i.test(S.place)) shot += ` Local materials: ${mats}.`;

  const camera = `${cap(S.shot)}, ${S.lens.replace(/ (wide|documentary|natural|portrait|macro)$/, '')}, ${S.angle}, ${S.focus}. ${cap(S.look)}.`;
  const light = `${cap(S.light)}, ${S.ldir}, ${S.time}.${S.rules.light && !/(golden|neon|candle|moon|low key)/.test(S.light + S.time) ? ' Neutral daylight, true white balance.' : ''}`;
  const look = [];
  if (S.ownDir) look.push(`Art direction: ${S.ownDir.replace(/\.$/, '')}.`);
  else if (dir) { const ad = ST_AD[S.ind + '-' + S.dir]; look.push(ad ? `Art direction "${dir.t}": ${ad[0]} Mood: ${ad[1].toLowerCase()}. ${ad[2]}` : `Art direction "${dir.t}": ${dir.k}.`); }
  if (S.seen[5]) look.push(`${cap(S.layout)}, ${S.space}.`);
  const pal = (S.palette.length && S.refUse.includes('colour')) ? S.palette : (S.useDirPal && dir && !S.ownDir ? dir.pal : []);
  if (pal.length) look.push(`Palette ${pal.join(', ')}, shown through real objects, not coloured light.`);
  if (S.material.length) look.push(`Materials: ${S.material.join(', ')}.`);
  if ((stRefImg || S.palette.length) && S.refUse.length) look.push(`Use the attached reference image for ${S.refUse.join(', ')} only. Keep everything else from this brief.`);
  const autoRules = { ...S.rules };
  if (/(writ|sign|note|pen)/i.test(S.action) && !S.rules.writingTouched) autoRules.writing = true;
  const rules = ST_RULES.filter(([id, , , p]) => autoRules[id] && !(p && !people)).map(r => r[2]);
  const neg = people
    ? ['smooth plastic skin', 'CGI', '3D render look', 'over-retouched', 'glossy face', 'advertising smile', 'flat lighting', 'extra fingers', 'readable text', 'fake logos', 'floating objects', 'watermark']
    : ['CGI', '3D render look', 'over-retouched', 'flat lighting', 'readable text', 'fake logos', 'floating objects', 'watermark'];
  if (ind) neg.push(ind.neg);
  if (S.extraNeg) neg.push(S.extraNeg);
  return { shot, camera, light, look: look.join(' '), rules, neg: neg.join(', '), fmt: `${S.ratio}, ${S.res}.` };
}
function stChecks() {
  const out = [];
  const free = [S.subject, S.action, S.clothing, S.placeNote, S.extraNeg, S.role, S.ownDir].join(' ').toLowerCase();
  const bad = ST_BANNED.filter(w => free.includes(w));
  if (bad.length) out.push(['warn', `Remove “${bad.join('”, “')}”. Write real, ordinary, candid instead.`]);
  if (/golden hour/.test(S.light + ' ' + S.time) && S.rules.light) out.push(['warn', 'Golden hour fights the light rule. Use morning or midday for real-life shots.']);
  const d = stDir();
  if (d && /(golden|sunset|dusk)/i.test(d.k) && S.rules.light && !/golden/.test(S.light + S.time)) out.push(['tip', `This direction says ${d.k.match(/golden hour|sunset|dusk/i)[0]}. Keep it for mood pieces.`]);
  if (S.model === 'gpt' && stPeopleOn()) out.push(['tip', 'GPT 2.6 can make faces glossy. Nano Banana 2.1 keeps people real.']);
  if (S.people === 'group') out.push(['tip', 'Test one person first, then add people.']);
  if (!out.length) out.push(['ok', 'Ready. Test one image at 1K, check it, then run the rest.']);
  return out;
}
function stBoard() {
  const i = stInd(), cells = [], sn = S.seen;
  if (i && S.dir > -1 && !S.ownDir) cells.push([`${IMG}ind/${i.id}-${S.dir}.jpg`, i.dirs[S.dir].t]);
  if (sn[1] && stPeopleOn() && stRoleImg(S.role)) cells.push([stRoleImg(S.role), S.role]);
  if ((sn[2] || (sn[0] && i)) && stPlaceImg()) cells.push([stPlaceImg(), S.place]);
  if (sn[3]) {
    const preset = ST_ANGLE.find(a => a[0] === S.angle) || ST_ANGLE.find(a => S.angle.toLowerCase().startsWith(a[0].split(' ')[0].toLowerCase())) || ST_ANGLE[0];
    cells.push([`${IMG}term/${slugOf(preset[0])}.jpg`, preset[0] === S.angle ? S.angle : 'Your camera']);
  }
  if (sn[4]) {
    cells.push([`${IMG}term/${slugOf(S.light)}.jpg`, S.light]);
    const ld = ST_LDIR.find(x => x[0] === S.ldir); if (ld && cells.length < 6) cells.push([`${IMG}term/${ld[2]}.jpg`, S.ldir, ld[3]]);
  }
  if (!cells.length) return '';
  return `<div class="st-board" style="grid-template-columns:repeat(${Math.max(3, cells.length)},1fr)">${cells.map(([src, t, flip]) => `<figure class="is-new"><img src="${src}" alt="" loading="lazy"${flip ? ' style="transform:scaleX(-1)"' : ''}><figcaption>${esc(t)}</figcaption></figure>`).join('')}</div>`;
}
let stShown = new Set();
function stRenderOut() {
  const p = stBuild(), sn = S.seen, briefed = !!(S.ind || S.ownDir);
  const parts = [
    ['The shot', briefed && (sn[0] || sn[1] || sn[2]) && p.shot],
    ['Camera', sn[3] && p.camera], ['Light', sn[4] && p.light],
    ['Look', (briefed && sn[0] || sn[5]) && p.look],
    ['Rules', sn[6] && p.rules.join(' ')], ['Avoid', sn[6] && p.neg + '.'], ['Format', sn[6] && p.fmt]
  ].filter(x => x[1]);
  if (!parts.length) {
    stShown = new Set();
    $('#st-out').innerHTML = `<div class="st-out__card st-out__card--empty">
      <div class="st-out__eyebrow">Your prompt</div>
      <div class="st-empty"><i data-lucide="sparkles"></i><b>Empty for now.</b><span>Pick a client field and a direction. Each answer adds a line here, in the right order.</span></div>
      <ol class="st-empty__list">${['The shot', 'Camera', 'Light', 'Look', 'Rules and format'].map(t => `<li>${t}</li>`).join('')}</ol>
    </div>`;
    $('#st-out').dataset.full = '';
    if (window.lucide) lucide.createIcons();
    return;
  }
  const fresh = parts.filter(([t]) => !stShown.has(t)).map(([t]) => t);
  stShown = new Set(parts.map(([t]) => t));
  const waiting = ['The shot', 'Camera', 'Light', 'Look', 'Rules'].filter(t => !stShown.has(t));
  const full = parts.map(([t, x], k) => k === 0 ? x : `${t}: ${x}`).join('\n\n');
  const done = ST_STEPS.filter((_, i) => stStepDone(i)).length;
  $('#st-out').innerHTML = `
    <div class="st-out__card">
      <div class="st-out__top">
        <div><div class="st-out__eyebrow">Your prompt</div><div class="st-meter"><span style="width:${Math.round(done / ST_STEPS.length * 100)}%"></span></div></div>
        <button class="btn btn--small" data-copyall="1">Copy</button>
      </div>
      ${stBoard()}
      <div class="st-text">${parts.map(([t, x]) => `<p class="${fresh.includes(t) ? 'is-new' : ''}"><b>${t}</b> ${esc(x)}</p>`).join('')}${waiting.length ? `<p class="st-wait">Still to come: ${waiting.join(', ')}</p>` : ''}</div>
      <div class="st-checks">${stChecks().map(([t, m]) => `<p class="st-ck st-ck--${t}">${esc(m)}</p>`).join('')}</div>
    </div>
    <details class="st-space">
      <summary>Copy as three Magnific nodes</summary>
      ${[['Brief', [p.shot, 'Camera: ' + p.camera, 'Light: ' + p.light].join('\n')], ['Master Direction', [p.look, p.rules.join(' ')].filter(Boolean).join('\n')], ['Never List', p.neg]].map(([t, txt]) => `
        <div class="st-node"><div class="st-node__top"><b>${t}</b><button class="st-copy" data-copytxt="${esc(txt)}">Copy</button></div></div>`).join('')}
      <p class="st-hint">Wire the Brief first, the rules after.</p>
    </details>`;
  $('#st-out').dataset.full = full;
}
function stChanged(rerenderStep) {
  S.seen = S.seen || {}; S.seen[S.step] = true;
  stSave(); stRenderOut(); stRenderRail();
  if (rerenderStep) stRenderStep();
  if ((S.step === 3 || S.step === 4) && window.ST3D) {
    window.ST3D.update(st3dState());
    const hud = $('.st3d-hud'); if (hud) hud.innerHTML = `<b>${esc(S.angle)}</b> · ${esc(S.shot)} · ${esc(S.lens)}`;
  }
}

/* ---------- reference colours ---------- */
function stPalette(img) {
  const c = document.createElement('canvas'), n = 48; c.width = n; c.height = n;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0, n, n);
  const d = x.getImageData(0, 0, n, n).data, bins = {};
  for (let i = 0; i < d.length; i += 4) {
    const k = [d[i] >> 5, d[i + 1] >> 5, d[i + 2] >> 5].join(',');
    const b = bins[k] || (bins[k] = { n: 0, r: 0, g: 0, b: 0 }); b.n++; b.r += d[i]; b.g += d[i + 1]; b.b += d[i + 2];
  }
  const hex = v => Math.round(v).toString(16).padStart(2, '0'), out = [];
  for (const b of Object.values(bins).sort((a, z) => z.n - a.n)) {
    const rgb = [b.r / b.n, b.g / b.n, b.b / b.n];
    if (out.every(o => Math.abs(o[0] - rgb[0]) + Math.abs(o[1] - rgb[1]) + Math.abs(o[2] - rgb[2]) > 60)) out.push(rgb);
    if (out.length === 5) break;
  }
  return out.map(r => '#' + r.map(hex).join('').toUpperCase());
}
function stLoadFile(f) {
  if (!f || !/^image\//.test(f.type)) return;
  const rd = new FileReader();
  rd.onload = () => { const img = new Image(); img.onload = () => {
    stRefImg = rd.result; S.palette = stPalette(img); if (!S.refUse.length) S.refUse = ['composition', 'colour'];
    stChanged(true); toast('Reference added', S.palette.length + ' colours read');
  }; img.src = rd.result; };
  rd.readAsDataURL(f);
}

/* ---------- events ---------- */
function stCopy(txt, label) { const done = () => toast(label || 'Copied'); navigator.clipboard ? navigator.clipboard.writeText(txt).then(done, done) : done(); }
document.addEventListener('click', e => {
  const v = $('#view-studio'); if (!v || !v.classList.contains('is-active')) return;
  const t = e.target.closest('button'); if (!t || !v.contains(t)) return;
  if (t.dataset.step !== undefined || t.dataset.goStep !== undefined) {
    const to = Math.max(0, Math.min(ST_STEPS.length - 1, +(t.dataset.step ?? t.dataset.goStep)));
    if (t.dataset.goStep !== undefined && to > S.step && (S.ind || S.ownDir || S.step > 0)) S.seen[S.step] = true;
    S.step = to;
    stSave(); stRenderRail(); stRenderStep(); stRenderOut();
    $('#st-panel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }
  if (t.dataset.ind) { stPickInd(t.dataset.ind); return stChanged(true); }
  if (t.dataset.indopen) { S.indOpen = true; return stChanged(true); }
  if (t.dataset.dir !== undefined) {
    S.dir = S.dir === +t.dataset.dir ? -1 : +t.dataset.dir;
    if (S.dir > -1) { stApplyPreset(); toast('Direction set', 'People, place, camera and light now follow it. Change anything.'); } else S.sugg = {};
    return stChanged(true);
  }
  if (t.dataset.ltab) { S.lightTab = t.dataset.ltab; return stChanged(true); }
  if (t.dataset.rule) { S.rules[t.dataset.rule] = !S.rules[t.dataset.rule]; S.rules[t.dataset.rule + 'Touched'] = true; return stChanged(true); }
  if (t.dataset.k) {
    const k = t.dataset.k, val = t.dataset.v;
    if (t.dataset.multi) S[k] = (S[k] || []).includes(val) ? S[k].filter(x => x !== val) : [...(S[k] || []), val];
    else S[k] = val;
    if (k === 'role') { if (S.people === 'none') S.people = 'one'; stRoleSex(); }
    if (k === 'people' && val !== 'none' && !S.role && stProf()) S.role = stProf().roles[0];
    if (k === 'people') { if (S.people === 'one' && S.gender === 'mixed') S.gender = 'man'; if (!S.rules.eyesTouched) S.rules.eyes = S.people === 'two' || S.people === 'group'; }
    return stChanged(true);
  }
  if (t.dataset.copy) return stCopy(t.dataset.copy, 'Copied ' + t.dataset.copy);
  if (t.dataset.copytxt) return stCopy(t.dataset.copytxt);
  if (t.dataset.copyall) return stCopy($('#st-out').dataset.full, 'Prompt copied');
  if (t.id === 'st-reset') { if (!confirm('Clear every answer and start over?')) return; S = JSON.parse(JSON.stringify(ST_DEFAULT)); stRefImg = ''; stShown = new Set(); stSave(); return renderStudio(); }
  if (t.id === 'st-ref-clear') { stRefImg = ''; S.palette = []; S.refUse = []; return stChanged(true); }
});
document.addEventListener('input', e => {
  const t = e.target; if (!$('#view-studio') || !$('#view-studio').contains(t)) return;
  if (t.dataset.in) { S[t.dataset.in] = t.value; stChanged(false); if (t.dataset.in === 'ownDir') $$('#st-panel .st-dir').forEach(b => b.classList.toggle('is-on', !t.value && +b.dataset.dir === S.dir)); }
  else if (t.dataset.own) {
    const k = t.dataset.own; S[k] = t.value.trim() || ST_DEFAULT[k];
    if (k === 'role' && S[k] && S.people === 'none') S.people = 'one';
    t.closest('.st-f, .st-panel__body').querySelectorAll(`[data-k="${k}"]`).forEach(b => b.classList.toggle('is-on', b.dataset.v === S[k]));
    stChanged(false);
  }
  else if (t.dataset.range) {
    const list = t.dataset.range === 'shot' ? ST_SHOT : ST_FOCUS;
    S[t.dataset.range] = list[+t.value][0];
    const box = t.closest('.st-f'); box.querySelector('.st-range__l b').textContent = S[t.dataset.range];
    const w = box.querySelector('.st-when'); if (w) w.innerHTML = `<b>When to use</b> ${esc(list[+t.value][1])}`;
    stChanged(false);
  }
});
document.addEventListener('change', e => {
  const t = e.target; if (!$('#view-studio') || !$('#view-studio').contains(t)) return;
  if (t.dataset.sel) {
    S[t.dataset.sel] = t.value;
    if (t.dataset.sel === 'ind') S.dir = -1;
    if (t.dataset.sel === 'country') S.city = (ST_COUNTRY[S.country] || [])[0] || '';
    stChanged(['ind', 'country', 'culture'].includes(t.dataset.sel));
  } else if (t.id === 'st-dirpal') { S.useDirPal = t.checked; stChanged(false); }
  else if (t.id === 'st-file') stLoadFile(t.files[0]);
});
['dragover', 'drop'].forEach(ev => document.addEventListener(ev, e => {
  const drop = e.target.closest && e.target.closest('#st-drop'); if (!drop) return;
  e.preventDefault(); if (ev === 'drop') stLoadFile(e.dataTransfer.files[0]);
}));

document.addEventListener('toggle', e => {
  const d = e.target; if (!d.dataset || !d.dataset.more) return;
  S.open = S.open || {}; S.open[d.dataset.more] = d.open; stSave();
}, true);
document.addEventListener('st3d-camera', e => {
  S.angle = e.detail.angle; S.shot = e.detail.shot; S.seen[3] = true;
  stSave(); stRenderOut(); stRenderRail();
  $$('#st-panel [data-k="angle"], #st-panel [data-k="shot"]').forEach(b => b.classList.toggle('is-on', b.dataset.v === S[b.dataset.k]));
  const own = $('#st-panel [data-own="angle"]'); if (own) own.value = S.angle;
  const w = $('#st-panel [data-own="angle"]') && $('#st-panel [data-own="angle"]').previousElementSibling;
  toast('Camera moved', S.angle);
});
