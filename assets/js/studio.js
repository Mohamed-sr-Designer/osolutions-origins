/* ============================================================
   PROMPT STUDIO
   One step at a time, every step built on the last one.
   The direction sets the focus (people, product, building, car...). The focus decides
   which camera options make sense; the place decides the light. Camera and light cards
   are rendered from the 3D scene of your own subject.
   The prompt follows the Realism Rules order: the shot, camera, light, look, rules, negatives.
   ============================================================ */
const ST_KEY = 'osol-studio-v4';
const IMG = 'assets/img/studio/';
const slugOf = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const GEN = k => IMG + 'gen/' + k + '.jpg';

const ST_LOOK = [
  ['full-frame digital, true colour', 'Clean and real. The default.'],
  ['35mm film grain', 'Warm, nostalgic, human.'],
  ['medium format', 'Rich detail. Premium and fashion.'],
  ['phone camera, candid', 'Social, UGC, behind the scenes.'],
  ['cinema camera, daylight', 'Film still. Stories and campaigns.'],
  ['matte black and white', 'Timeless, serious, editorial.']
];
const ST_OPT = {
  gender: [['man', 'Man'], ['woman', 'Woman'], ['mixed', 'Man and woman']],
  age: [['child', 'Child'], ['teen', 'Teen'], ['20s', '20s'], ['30s', '30s'], ['40s', '40s'], ['50s', '50s'], ['60s', '60+']],
  culture: ['Saudi', 'Emirati', 'Kuwaiti', 'Qatari', 'Bahraini', 'Omani', 'Egyptian', 'Levantine', 'Moroccan', 'South Asian', 'East Asian', 'European', 'African', 'Latin American'],
  space: ['no text in image', 'clean top third', 'empty left half', 'empty right half', 'plain wall behind subject'],
  res: [['1K', '1K test'], ['2K', '2K final'], ['4K', '4K print']],
  model: [['nano', 'Nano Banana 2.1'], ['gpt', 'GPT 2.6']]
};
/* output sizes: [id, name, width, height, use] */
const ST_SIZES = [
  ['ig-post', 'Instagram post', 1080, 1350, 'Feed, the best default'],
  ['story', 'Story or Reel', 1080, 1920, 'Full phone screen'],
  ['square', 'Square', 1080, 1080, 'Feed, profile, ads'],
  ['portrait-3-4', 'Portrait 3:4', 1536, 2048, 'Posters, print'],
  ['pin', 'Pinterest', 1000, 1500, 'Tall pins'],
  ['landscape', 'Landscape 16:9', 1920, 1080, 'Screens, video'],
  ['photo-3-2', 'Photo 3:2', 2048, 1365, 'Classic camera frame'],
  ['link', 'LinkedIn or link', 1200, 627, 'Link previews, LinkedIn'],
  ['x-post', 'X post', 1600, 900, 'Timeline images'],
  ['youtube', 'YouTube thumbnail', 1280, 720, 'Thumbnails'],
  ['web-hero', 'Website hero', 2400, 1000, 'Wide banner at the top of a page'],
  ['cinema', 'Cinema 21:9', 2520, 1080, 'Film look, wide banners'],
  ['a4', 'A4 print', 2480, 3508, 'Flyers, brochures at 300 dpi'],
  ['billboard', 'Billboard 3:1', 3000, 1000, 'Outdoor, roadside']
];
const stGcd = (a, b) => b ? stGcd(b, a % b) : a;
function stRatio(w, h) {
  w = Math.round(+w) || 1; h = Math.round(+h) || 1;
  const known = [[1, 1], [4, 5], [5, 4], [3, 4], [4, 3], [2, 3], [3, 2], [9, 16], [16, 9], [21, 9], [3, 1], [1.91, 1], [2, 1], [12, 5]];
  const r = w / h, hit = known.find(([x, y]) => Math.abs(x / y - r) < 0.012);
  if (hit) return hit[0] + ':' + hit[1];
  const g = stGcd(w, h); return (w / g) + ':' + (h / g);
}
const stSizeImg = () => S.ind && S.dir > -1 && !S.ownDir ? IMG + 'ind/' + S.ind + '-' + S.dir + '.jpg' : stPlaceImg();
const ST_GEN_PLACES = ['beach', 'cafe', 'car interior', 'classroom', 'clinic', 'construction site', 'desert', 'factory floor', 'home kitchen', 'home living room', 'hospital corridor', 'hotel lobby', 'hotel room', 'mall', 'meeting room', 'office', 'plain studio backdrop', 'restaurant', 'rooftop', 'shop', 'street', 'warehouse'];
const ST_GEN_MATS = ['brushed brass', 'frosted glass', 'linen', 'matte ceramic', 'raw concrete', 'travertine', 'walnut'];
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
function stRoleClothes(role, g) {
  const r = (role || '').toLowerCase();
  const hij = g === 'woman' && ['Saudi', 'Emirati', 'Kuwaiti', 'Qatari', 'Bahraini', 'Omani', 'Egyptian'].includes(S.culture) ? ' and a hijab' : '';
  if (/doctor|dermatologist|pharmacist|scientist/.test(r)) return 'a white coat over everyday clothes' + hij;
  if (/nurse/.test(r)) return 'green scrubs' + hij;
  if (/chef/.test(r)) return 'a white chef jacket';
  if (/engineer|site|worker|technician|courier|warehouse|truck/.test(r)) return 'a plain work uniform' + hij;
  if (/boxer|footballer|athlete|runner|padel|football/.test(r)) return 'worn sportswear';
  if (/kids|child/.test(r)) return 'everyday kids clothes';
  return '';
}
/* [id, name, text, who: 'p' people only, 'h' people or hands] */
const ST_RULES = [
  ['real', 'Real, not perfect', 'Real, not perfect: ordinary, candid, natural, un-retouched.', ''],
  ['skin', 'Skin', 'Skin: visible pores, fine lines and light peach fuzz, small tone shifts, matte with a slight natural sheen.', 'h'],
  ['face', 'Face', 'Face: natural asymmetry, stray hairs in the brows and beard line, age lines that match the age, a calm relaxed expression, one catchlight.', 'p'],
  ['details', 'Details', 'Details: real texture in every surface, small creases and marks from real use, sharp where the eye looks.', ''],
  ['eyes', 'Eye contact', 'Eye contact: people talking look at each other, bodies turned 30 to 45 degrees toward each other, nobody looks at the lens.', 'p'],
  ['hands', 'Hands', 'Hands: five relaxed fingers, each hand holds or rests on something real, nothing floats.', 'h'],
  ['writing', 'Writing', 'Writing: the pen tip touches the paper, the other hand is flat on the page, no readable letters.', 'h'],
  ['shadows', 'Shadows', 'Shadows: a contact shadow under everything that touches a surface, all shadows fall the same way.', ''],
  ['light', 'Light', 'Light: one main source, true white balance, no flash and no rim glow unless asked.', ''],
  ['clothing', 'Clothing', 'Clothing: natural creases at elbows and waist, the fabric follows the pose, worn the local way.', 'p'],
  ['screens', 'Screens and objects', 'Screens and objects: screens turned away or blank, every object has a reason to be there, no floating icons or holograms.', ''],
  ['place', 'Place', 'Place: a real location with a few logical objects, soft natural depth behind.', '']
];
const ST_BANNED = ['perfect', 'flawless', 'beautiful', 'stunning', 'gorgeous', 'smooth skin', 'ultra-detailed', 'ultra detailed', '8k', 'masterpiece', 'hyperrealistic', 'hyper-realistic'];
const ST_DEFAULT = {
  step: 0, ind: '', dir: -1, base: 'person', subject: '', people: 'one', gender: 'man', age: '40s', culture: 'Saudi', clothing: '', action: '',
  country: 'Saudi Arabia', city: 'Riyadh', cityOther: '', place: 'office', placeNote: '', time: 'morning',
  shot: 'medium close-up', lens: '50mm natural', focus: 'soft background, f/2.8', angle: 'eye level', look: 'full-frame digital, true colour',
  light: 'window light', lightTab: 'Natural', ldir: 'window light from the left', layout: 'rule of thirds', space: 'no text in image', material: [],
  useDirPal: true, palette: [], refUse: [], extraNeg: '', model: 'nano', size: 'ig-post', w: 1080, h: 1350, res: '2K',
  role: '', props: [], sugg: {}, seen: {}, typed: {}, dirFx: '',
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

/* ---------- the logic: focus, setting, allowed options ---------- */
function stInd() { return STUDIO_IND.find(i => i.id === S.ind); }
function stDir() { const i = stInd(); return i && S.dir > -1 ? i.dirs[S.dir] : null; }
function stProf() { return (typeof ST_PROFILE !== 'undefined' ? ST_PROFILE : {})[S.ind] || null; }
function stDirPreset() { return S.dir > -1 ? (typeof ST_PRESET !== 'undefined' ? ST_PRESET : {})[S.ind + '-' + S.dir] : null; }
const stPeopleOn = () => ['one', 'two', 'group'].includes(S.people);
const stHandsOn = () => stPeopleOn() || S.people === 'hands';
const stSetting = () => stSettingOf(S.place);
function stFocus() {
  if (stPeopleOn()) return 'person';
  if (S.base !== 'person') return S.base;
  const p = stProf();
  if (p && p.subj !== 'person') return p.subj;
  return stSetting() === 'outdoor' ? 'place' : 'room';
}
const stFX = () => FX[stFocus()];
function stLights() {
  const f = stFocus(), L = LX[stSetting()], out = {};
  Object.entries(L).forEach(([t, list]) => { out[t] = list.filter(x => !(x[5] === 'P' && f !== 'person') && !(x[5] === 'O' && f === 'person')); });
  return out;
}
const stLightList = () => Object.values(stLights()).flat();
const stLdirs = () => LDX[stSetting()];
const stTimes = () => TX[stSetting()] || [];
const ST_SUBJ_WORD = { person: 'person', car: 'car', product: 'product', building: 'building', device: 'device', room: 'room', food: 'dish', vehicle: 'vehicle', flat: 'flat lay', place: 'landscape' };

/* keep every answer valid for the current focus and setting */
const ST_GROUPS = [['top-down', 'flat lay', 'plan', 'overhead', 'bird'], ['low', 'worm'], ['high', '45', 'aerial', 'drone'], ['shoulder', 'three-quarter', 'corner'], ['eye', 'street', 'front', 'straight', 'one-point', 'head-on'], ['dutch'], ['profile', 'side'], ['behind', 'rear', 'follow'],
  ['extreme', 'macro', 'detail', 'texture'], ['close-up', 'close', 'entrance'], ['medium', 'hero', 'full', 'cowboy', 'device on desk'], ['wide', 'landscape', 'context', 'road', 'establishing', 'spread', 'set', 'workspace', 'skyline', 'panorama'],
  ['window'], ['golden'], ['blue hour', 'dusk', 'twilight'], ['overcast', 'soft'], ['hard', 'noon', 'flash', 'desert sun'], ['low key'], ['high key'], ['practical', 'lamp', 'candle'], ['neon', 'gel'], ['moon'], ['softbox'], ['rim', 'strip'],
  ['left'], ['right'], ['top', 'above', 'overhead'], ['long'], ['morning'], ['night'], ['afternoon', 'evening']];
function stPick(val, values) {
  if (values.includes(val)) return val;
  const v = (val || '').toLowerCase();
  for (const g of ST_GROUPS) if (g.some(t => v.includes(t))) { const hit = values.find(x => g.some(t => x.toLowerCase().includes(t))); if (hit) return hit; }
  return values[0];
}
function stFit() {
  const fx = stFX(), typed = S.typed || {};
  const fit = (k, values) => { if (!typed[k] && values.length) S[k] = stPick(S[k], values); };
  fit('angle', fx.angles.map(x => x[0]));
  fit('shot', fx.shots.map(x => x[0]));
  if (!typed.lens) {
    const lens = fx.lenses.find(x => x[0] === S.lens);
    if (!lens) { const fov = ({ '24mm wide': 74, '35mm documentary': 54, '50mm natural': 40, '85mm portrait': 24, '100mm macro': 20, 'anamorphic': 42 })[S.lens] || 40; S.lens = fx.lenses.reduce((a, b) => Math.abs(b[2] - fov) < Math.abs(a[2] - fov) ? b : a)[0]; }
  }
  fit('focus', fx.depth.map(x => x[0]));
  fit('layout', fx.layouts);
  S.material = (S.material || []).filter(m => fx.materials.includes(m));
  fit('light', stLightList().map(x => x[0]));
  fit('ldir', stLdirs().map(x => x[0]));
  if (stTimes().length) fit('time', stTimes());
  const lt = Object.keys(stLights()).find(t => stLights()[t].some(x => x[0] === S.light));
  if (lt) S.lightTab = lt; else if (!stLights()[S.lightTab]) S.lightTab = Object.keys(stLights())[0];
  const pk = PX_KIND(S.base);
  if (pk !== 'person' && (S.people === 'hands' && pk === 'space' || S.people === 'scale' && pk === 'object')) S.people = 'none';
}

/* ---------- the thread: industry and direction feed the later steps ---------- */
const stRoleImg = r => { const p = stProf(), i = p ? p.roles.indexOf(r) : -1; return i > -1 ? `${IMG}prof/${S.ind}-role-${i}.jpg` : ''; };
function stPlaceImg(pl = S.place) {
  const p = stProf(), i = p ? p.places.indexOf(pl) : -1;
  if (i > -1) return `${IMG}prof/${S.ind}-place-${i}.jpg`;
  const pr = stDirPreset();
  if (pr && pr.pl === pl) return `${IMG}ind/${S.ind}-${S.dir}.jpg`;
  if (ST_GEN_PLACES.includes(slugOf(pl).replace(/-/g, ' ')) || Object.values(PLX).some(l => l.includes(pl))) return GEN('place-' + slugOf(pl));
  return '';
}
function stRoleSex() {
  const r = (S.role || '').toLowerCase();
  if (/\b(woman|mother|girl|bride|daughter)\b/.test(r) && !/father|son\b/.test(r)) S.gender = 'woman';
  else if (/\b(man|father|groom|boy|son)\b/.test(r) && !/mother|daughter/.test(r)) S.gender = 'man';
  if (/couple|family|team|mother and|father and|parent and|and (son|daughter|child|toddler)|host and|patient and|colleagues|students|kids|graduate with/.test(r)) {
    if (/couple|(mother|father|parent) and|host and|patient and|two /.test(r)) { if (S.people === 'one') S.people = 'two'; }
    else if (S.people === 'one') S.people = 'group';
    if (/couple|family|mother and son|father and daughter|parent/.test(r)) S.gender = 'mixed';
  }
  if (/\b(kids|child|children|toddler)\b/.test(r) && !/and (child|toddler)|mother|father|parent|teacher/.test(r)) S.age = 'child';
  if (S.people === 'one' && S.gender === 'mixed') S.gender = 'man';
}
function stPickInd(id) {
  S.ind = id; S.dir = -1; S.indOpen = false; S.role = ''; S.props = []; S.sugg = {}; S.typed = {};
  const p = stProf(); if (!p) return;
  S.base = p.subj; S.place = p.places[0];
  S.people = p.subj === 'person' ? 'one' : 'none';
  if (S.people === 'one') { S.role = p.roles[0]; stRoleSex(); }
  stFit();
}
function stApplyPreset() {
  const pr = stDirPreset(), p = stProf(); if (!pr || !p) { S.sugg = {}; return; }
  S.typed = {};
  const role = pr.r == null ? '' : typeof pr.r === 'number' ? p.roles[pr.r] : pr.r;
  const sg = {
    people: pr.p || 'none', role: ['one', 'two', 'group'].includes(pr.p) ? role : '',
    place: typeof pr.pl === 'number' ? p.places[pr.pl] : pr.pl,
    angle: pr.a, shot: pr.s, lens: pr.l, light: pr.li, ldir: pr.ld, time: pr.t
  };
  S.base = pr.f || p.subj;
  Object.keys(sg).forEach(k => { if (sg[k] == null) delete sg[k]; });
  Object.assign(S, sg);
  stRoleSex(); stFit();
  S.sugg = { people: S.people, role: S.role, place: S.place, angle: S.angle, shot: S.shot, lens: S.lens, light: S.light, ldir: S.ldir, time: S.time };
  if (!S.rules.eyesTouched) S.rules.eyes = S.people === 'two' || S.people === 'group';
}

/* ---------- helpers ---------- */
const stOpt = o => Array.isArray(o) ? o : [o, o];
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const sgBadge = (k, v) => (S.sugg || {})[k] === v ? '<span class="st-badge">From your idea</span>' : '';
function stChips(key, list, multi) {
  return `<div class="st-chips">${list.map(o => {
    const [v, l] = stOpt(o);
    const on = multi ? (S[key] || []).includes(v) : S[key] === v;
    return `<button type="button" class="st-chip ${on ? 'is-on' : ''} ${!multi && (S.sugg || {})[key] === v ? 'is-sugg' : ''}" data-k="${key}" data-v="${esc(v)}"${multi ? ' data-multi="1"' : ''} aria-pressed="${on}">${esc(l)}</button>`;
  }).join('')}</div>`;
}
function stSelect(key, list) {
  return `<select class="st-in st-sel" data-sel="${key}">${list.map(o => { const [v, l] = stOpt(o); return `<option value="${esc(v)}" ${S[key] === v ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;
}
const stF = (label, inner, hint) => `<div class="st-f"><div class="st-label">${label}${hint ? ` <span class="st-hint">${hint}</span>` : ''}</div>${inner}</div>`;
const stInput = (key, ph) => `<input class="st-in" data-in="${key}" value="${esc(S[key] || '')}" placeholder="${esc(ph)}" autocomplete="off">`;
function stPhoto(key, v, title, tip, img, multi) {
  const on = multi ? (S[key] || []).includes(v) : S[key] === v;
  return `<button type="button" class="st-pc ${on ? 'is-on' : ''}" data-k="${key}" data-v="${esc(v)}"${multi ? ' data-multi="1"' : ''} aria-pressed="${on}">
    <span class="st-pc__img">${img ? `<img src="${img}" alt="" loading="lazy">` : `<span class="st-pc__txt">${esc(title)}</span>`}${sgBadge(key, v)}</span>
    <span class="st-pc__t">${esc(title)}</span>${tip ? `<span class="st-pc__tip">${esc(tip)}</span>` : ''}</button>`;
}
/* a card whose picture is rendered from the 3D scene of your subject */
function stThumb(key, v, title) {
  const on = S[key] === v;
  return `<button type="button" class="st-pc st-pc--3d ${on ? 'is-on' : ''}" data-k="${key}" data-v="${esc(v)}" aria-pressed="${on}">
    <span class="st-pc__img"><span class="st-pc__slot" data-th="${key}" data-thv="${esc(v)}"></span><i class="st-pc__load"></i>${sgBadge(key, v)}</span>
    <span class="st-pc__t">${esc(title)}</span></button>`;
}
function stOwn(key, list, ph) {
  const vals = list.map(x => Array.isArray(x) ? x[0] : x);
  const v = vals.includes(S[key]) ? '' : (S[key] || '');
  return `<input class="st-in st-own" data-own="${key}" value="${esc(v)}" placeholder="${esc(ph || 'Or write your own')}" autocomplete="off">`;
}
function stTipRow(key, list) {
  const it = list.find(x => x[0] === S[key]);
  return it && it[1] ? `<p class="st-when"><b>When to use</b> ${esc(it[1])}</p>` : '';
}
const ST_ICON = { auto: 'car', bank: 'landmark', beauty: 'sparkles', comm: 'building-2', const: 'hard-hat', edu: 'graduation-cap', electro: 'smartphone', events: 'ticket', fashion: 'shirt', fmcg: 'shopping-basket', frag: 'spray-can', fresh: 'beef', gov: 'flag', health: 'stethoscope', home: 'washing-machine', hotel: 'bed-double', insure: 'shield-check', interior: 'sofa', jewel: 'gem', kids: 'baby', logi: 'truck', pharma: 'pill', resi: 'house', rest: 'utensils-crossed', retail: 'shopping-bag', sport: 'dumbbell', tech: 'cpu', travel: 'plane' };
function stMore(id, label, html) {
  const open = (S.open || {})[id];
  return `<details class="st-more" data-more="${id}" ${open ? 'open' : ''}><summary>${label}</summary><div class="st-more__b">${html}</div></details>`;
}
const stGrid = (cls, items) => `<div class="st-pcs ${cls}">${items}</div>`;
const stFocusTag = () => `<span class="st-ftag"><i data-lucide="${FX_ICON[stFocus()]}"></i>${FX_NAME[stFocus()]} shot${stSetting() === 'studio' ? ' · studio' : stSetting() === 'outdoor' ? ' · outside' : ' · inside'}</span>`;

/* a strip of what was chosen before, so every step tells the same story */
function stScene(upto) {
  const i = stInd(), d = stDir(), items = [];
  if (i && upto > 0) items.push([d && !S.ownDir ? `${IMG}ind/${i.id}-${S.dir}.jpg` : '', d && !S.ownDir ? d.t : (S.ownDir ? 'Your idea' : i.n), i.n]);
  if (upto > 1) items.push(stPeopleOn() ? [stRoleImg(S.role), S.role ? cap(S.role) : (S.people === 'one' ? 'One person' : S.people === 'two' ? 'Two people' : 'A small group'), 'People']
    : [S.people === 'hands' ? GEN('ppl-hands') : S.people === 'scale' ? GEN('ppl-scale') : (d && !S.ownDir ? IMG + 'ind/' + i.id + '-' + S.dir + '.jpg' : stPlaceImg()), S.people === 'hands' ? 'Hands only' : S.people === 'scale' ? 'Tiny figures for scale' : `No people, only the ${ST_SUBJ_WORD[stFocus()]}`, 'People']);
  if (upto > 2) items.push([stPlaceImg(), cap(S.place), 'Place']);
  if (upto > 3) items.push(['3d:angle', `${cap(S.angle)}, ${S.lens.split(' ')[0]}`, 'Camera']);
  if (upto > 4) items.push(['3d:light', `${cap(S.light)}`, 'Light']);
  if (!items.length) return '';
  return `<div class="st-scene">${items.map(([src, t, k], n) => `<button type="button" class="st-scene__i" data-step="${n}">${src.startsWith('3d:') ? `<span class="st-scene__ph" data-th="${src.slice(3)}" data-thv="${esc(S[src.slice(3)])}"></span>` : src ? `<img src="${src}" alt="" loading="lazy">` : '<span class="st-scene__ph"></span>'}<span><small>${esc(k)}</small>${esc(t)}</span></button>`).join('')}</div>`;
}

/* ---------- steps ---------- */
function stepBrief() {
  const i = stInd();
  const tiles = STUDIO_IND.map(x => `<button type="button" class="st-ind ${S.ind === x.id ? 'is-on' : ''}" data-ind="${x.id}"><i data-lucide="${ST_ICON[x.id] || 'circle'}"></i><span>${esc(x.n)}</span></button>`).join('');
  const fxOf = n => { const pr = (typeof ST_PRESET !== 'undefined' ? ST_PRESET : {})[i.id + '-' + n] || {}; return ['one', 'two', 'group'].includes(pr.p) ? 'person' : (pr.f || 'person'); };
  const fxs = i ? [...new Set(i.dirs.map((_, n) => fxOf(n)))] : [];
  const flt = S.dirFx && fxs.includes(S.dirFx) ? S.dirFx : '';
  return `
    ${i && !S.indOpen ? `<div class="st-picked"><span class="st-picked__ic"><i data-lucide="${ST_ICON[i.id]}"></i></span><b>${esc(i.n)}</b><button type="button" class="btn btn--ghost btn--small" data-indopen="1">Change</button></div>`
      : `<div class="st-inds">${tiles}</div>`}
    ${i ? `
      <div class="st-dirhead"><div class="st-label">Pick a direction <span class="st-hint">${i.dirs.length} ideas</span></div>
        <div class="st-chips st-chips--sm"><button type="button" class="st-chip ${!flt ? 'is-on' : ''}" data-dirfx="">All</button>${fxs.map(f => `<button type="button" class="st-chip ${flt === f ? 'is-on' : ''}" data-dirfx="${f}">${FX_NAME[f]}</button>`).join('')}</div></div>
      <div class="st-dirs st-dirs--many">${i.dirs.map((d, n) => {
        if (flt && fxOf(n) !== flt) return '';
        const ad = ST_AD[i.id + '-' + n] || [d.k, '', ''];
        return `<button type="button" class="st-dir ${S.dir === n && !S.ownDir ? 'is-on' : ''}" data-dir="${n}">
          <span class="st-dir__img"><img src="${IMG}ind/${i.id}-${n}.jpg" alt="" loading="lazy"><span class="st-dir__fx"><i data-lucide="${FX_ICON[fxOf(n)]}"></i>${FX_NAME[fxOf(n)]}</span><span class="st-dir__pal">${d.pal.map(c => `<i style="background:${c}"></i>`).join('')}</span></span>
          <span class="st-dir__b"><span class="st-dir__t">${esc(d.t)}</span><span class="st-dir__idea">${esc(ad[0])}</span>
          ${ad[1] ? `<span class="st-dir__mood">${ad[1].split(', ').map(m => `<i>${esc(m)}</i>`).join('')}</span>` : ''}</span>
        </button>`; }).join('')}</div>
      ${stMore('brief', 'More: write your own, tags, things to avoid', `
        <input class="st-in" data-in="ownDir" value="${esc(S.ownDir || '')}" placeholder="Your own art direction: the idea, the mood, how to shoot it" autocomplete="off">
        ${stF('What is it about?', stChips('base', Object.keys(FX).map(f => [f, FX_NAME[f]])), 'Sets which camera and light options make sense')}
        ${stDir() ? `<p class="st-when"><b>Shoot</b> ${esc((ST_AD[S.ind + '-' + S.dir] || [])[2] || '')}</p>` : ''}
        <div class="st-tags"><span class="st-label">Tags</span>${i.tags.map(t => `<button type="button" class="st-tag" data-copy="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        <p class="st-when"><b>Avoid</b> ${esc(i.neg)}</p>`)}` : `<input class="st-in st-own mt-s" data-in="ownDir" value="${esc(S.ownDir || '')}" placeholder="Or skip and write your own idea" autocomplete="off">`}`;
}
function stepPeople() {
  const prof = stProf(), kind = PX_KIND(S.base), word = ST_SUBJ_WORD[S.base === 'person' ? (prof && prof.subj !== 'person' ? prof.subj : 'place') : S.base];
  const g = S.gender === 'mixed' ? 'man' : S.gender;
  const sugg = stRoleClothes(S.role, g) || stClothes(S.culture, g, S.age);
  const dirImg = stDir() && !S.ownDir ? `${IMG}ind/${S.ind}-${S.dir}.jpg` : stPlaceImg();
  const card = (k, v, t, tip, img, on) => `<button type="button" class="st-pc ${on ? 'is-on' : ''}" data-k="${k}" data-v="${esc(v)}"><span class="st-pc__img">${img ? `<img src="${img}" alt="" loading="lazy">` : `<span class="st-pc__txt">${esc(t)}</span>`}${sgBadge(k, v)}</span><span class="st-pc__t">${esc(t)}</span>${tip ? `<span class="st-pc__tip">${esc(tip)}</span>` : ''}</button>`;
  const roleCards = prof ? prof.roles.map(r => card('role', r, r, '', stRoleImg(r), stPeopleOn() && S.role === r)).join('') : '';
  const props = prof ? stF(stPeopleOn() ? 'In the scene' : `Around the ${word}`, stChips('props', prof.props, true), 'Pick any') : '';
  let top;
  if (kind === 'person') {
    top = `<div class="st-pcs st-pcs--4 st-pcs--roles">
      ${card('people', 'none', 'No people', `Only the ${word}`, dirImg, S.people === 'none')}${roleCards}</div>
      ${prof ? stOwn('role', prof.roles, 'Or write your own role, for example: a father picking up his kids') : ''}`;
  } else {
    const extra = kind === 'space' ? ['scale', 'Small figures for scale', 'Tiny people far away. Shows size, keeps the focus on the ' + word, GEN('ppl-scale')] : ['hands', 'Hands only', 'Real hands using it. No faces.', GEN('ppl-hands')];
    top = `<div class="st-pcs st-pcs--3 st-pcs--roles">
      ${card('people', 'none', 'No people', `The ${word} is the hero`, dirImg, S.people === 'none')}
      ${card('people', extra[0], extra[1], extra[2], extra[3], S.people === extra[0])}
      <button type="button" class="st-pc st-pc--switch ${stPeopleOn() ? 'is-on' : ''}" data-openroles="1"><span class="st-pc__img">${prof && stRoleImg(prof.roles[0]) ? `<img src="${stRoleImg(prof.roles[0])}" alt="" loading="lazy">` : `<img src="${GEN('ppl-hands')}" alt="">`}</span><span class="st-pc__t">Make it a people shot</span><span class="st-pc__tip">The camera follows the people, not the ${word}</span></button>
    </div>
    ${stPeopleOn() || (S.open || {}).roles ? `<div class="st-label mt-s">Who is it about?</div><div class="st-pcs st-pcs--4 st-pcs--roles">${roleCards}</div>${prof ? stOwn('role', prof.roles, 'Or write your own role') : ''}` : ''}`;
  }
  return `
    ${stScene(1)}
    ${top}
    ${stPeopleOn() ? `
      <div class="st-row">
        ${stF('How many', stChips('people', PX.person))}
        ${stF('Who', stChips('gender', S.people === 'one' ? ST_OPT.gender.slice(0, 2) : ST_OPT.gender))}
      </div>
      ${stF('Age', stChips('age', ST_OPT.age))}
      ${stF('Doing what?', stInput('action', S.role ? `The ${S.role}, busy with something real` : 'Talking to a client across a desk'))}
      ${props}
      ${stMore('people', `More: culture (${esc(S.culture)}), clothing, extras`, `
        ${stF('Culture', stSelect('culture', ST_OPT.culture) + stOwn('culture', ST_OPT.culture, 'Or type a culture'))}
        ${stF('Clothing', stInput('clothing', sugg), 'Empty uses the suggestion')}
        ${stF('Also in the shot', stInput('subject', 'A laptop turned away, a coffee cup'))}`)}` : `
      ${S.people === 'hands' ? stF('Whose hands?', stChips('culture', ST_OPT.culture.slice(0, 7))) : ''}
      ${stF(`What exactly is the ${word}?`, stInput('subject', prof ? `The ${prof.props[0]}, the hero of the frame` : 'A perfume bottle on a stone ledge'))}
      ${props}`}`;
}
function stepPlace() {
  const cities = ST_COUNTRY[S.country] || [], prof = stProf(), pr = stDirPreset();
  const own = prof ? [...new Set([...(pr && typeof pr.pl === 'string' ? [pr.pl] : []), ...prof.places])] : [];
  const gen = PLX[stFocus()].filter(v => !own.includes(v)).map(v => stPhoto('place', v, v, '', stPlaceImg(v))).join('');
  return `
    ${stScene(2)}
    ${prof ? stGrid(own.length > 3 ? 'st-pcs--4' : 'st-pcs--3', own.map(v => stPhoto('place', v, v, '', stPlaceImg(v))).join('')) : stGrid('st-pcs--6 st-pcs--sm', gen)}
    ${stOwn('place', own.concat(PLX[stFocus()]), 'Or describe your own place')}
    <p class="st-when"><b>${stSetting() === 'studio' ? 'Studio set' : stSetting() === 'outdoor' ? 'Outside' : 'Inside'}</b> ${stSetting() === 'studio' ? 'Studio lights only, no time of day.' : stSetting() === 'outdoor' ? 'The sun and the sky light it. Time of day matters.' : 'Windows and lamps light it.'}</p>
    <div class="st-row">
      ${stF('Country', stSelect('country', Object.keys(ST_COUNTRY)))}
      ${stF('City', cities.length ? stSelect('city', ['Any city', ...cities]) : stInput('cityOther', 'City and country'))}
    </div>
    ${stMore('place', `More: ${prof ? 'other places that fit, ' : ''}${stTimes().length ? `time of day (${esc(S.time)}), ` : ''}details`, `
      ${prof ? stF('Other places', stGrid('st-pcs--6 st-pcs--sm', gen)) : ''}
      ${stTimes().length ? stF('Time of day', stChips('time', stTimes()) + stOwn('time', stTimes(), 'Or type a time')) : ''}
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
  const fx = stFX(), n = l => l.length === 8 ? 'st-pcs--4' : l.length > 6 ? 'st-pcs--7' : l.length > 5 ? 'st-pcs--6' : l.length > 4 ? 'st-pcs--5' : 'st-pcs--4';
  return `
    ${stScene(3)}
    <div class="st-fline">${stFocusTag()}<span class="st-hint">Only the options that make sense for this shot. Every picture is your scene.</span></div>
    ${st3dBox(false)}
    ${stF('Angle', stGrid(n(fx.angles) + ' st-pcs--sm', fx.angles.map(([v]) => stThumb('angle', v, v)).join('')) + stTipRow('angle', fx.angles) + stOwn('angle', fx.angles, 'Or your own angle, or move the camera above'))}
    ${stF('Shot size', stGrid(n(fx.shots) + ' st-pcs--sm', fx.shots.map(([v]) => stThumb('shot', v, v)).join('')) + stTipRow('shot', fx.shots))}
    ${stF('Lens', stGrid(n(fx.lenses) + ' st-pcs--sm', fx.lenses.map(([v]) => stThumb('lens', v, v)).join('')) + stTipRow('lens', fx.lenses))}
    ${stMore('camera', `More: focus (${esc(S.focus.split(',')[0])}), own lens, camera look`, `
      ${stF('Focus', stChips('focus', fx.depth.map(x => x[0])) + stTipRow('focus', fx.depth))}
      ${stOwn('lens', fx.lenses, 'Or your own lens')}
      ${stF('Camera look', stChips('look', ST_LOOK.map(x => x[0])) + stTipRow('look', ST_LOOK) + stOwn('look', ST_LOOK, 'Or your own film look'))}`)}`;
}
function stepLight() {
  const L = stLights(), tab = L[S.lightTab] ? S.lightTab : Object.keys(L)[0], ld = stLdirs();
  return `
    ${stScene(4)}
    <div class="st-fline">${stFocusTag()}<span class="st-hint">${stSetting() === 'studio' ? 'A studio set, so studio lights.' : stSetting() === 'outdoor' ? 'Outside, so the sun and the sky.' : 'Inside, so windows, lamps or a light kit.'}</span></div>
    ${st3dBox(true)}
    ${Object.keys(L).length > 1 ? `<div class="st-tabs">${Object.keys(L).map(t => `<button type="button" class="st-tab ${tab === t ? 'is-on' : ''}" data-ltab="${t}">${t}</button>`).join('')}</div>` : ''}
    ${stGrid((L[tab].length > 6 ? 'st-pcs--7' : 'st-pcs--6') + ' st-pcs--sm', L[tab].map(([v]) => stThumb('light', v, v)).join(''))}
    ${stTipRow('light', stLightList())}
    ${stF('From where?', stGrid((ld.length > 6 ? 'st-pcs--7' : 'st-pcs--6') + ' st-pcs--sm', ld.map(([v]) => stThumb('ldir', v, v)).join('')) + stTipRow('ldir', ld))}
    ${stTimes().length ? stF('Time of day', stChips('time', stTimes())) : ''}
    ${stMore('light', 'More: write your own light', `${stOwn('light', stLightList(), 'Describe your own light')}${stOwn('ldir', ld, 'Your own direction, for example: light from a doorway on the right')}`)}`;
}
function stepLook() {
  const fx = stFX();
  return `
    ${stScene(5)}
    <div class="st-row">
      ${stF('Layout', stSelect('layout', fx.layouts) + stOwn('layout', fx.layouts))}
      ${stF('Space for text', stSelect('space', ST_OPT.space) + stOwn('space', ST_OPT.space))}
    </div>
    ${stDir() ? `<label class="st-check"><input type="checkbox" id="st-dirpal" ${S.useDirPal ? 'checked' : ''}> Use the “${esc(stDir().t)}” colours <span class="st-dir__pal">${stDir().pal.map(c => `<i style="background:${c}"></i>`).join('')}</span></label>` : ''}
    ${fx.materials.length ? stF(`Materials for a ${FX_NAME[stFocus()].toLowerCase()} shot`, stGrid('st-pcs--7 st-pcs--sm', fx.materials.map(v => stPhoto('material', v, v, '', GEN('mat-' + slugOf(v)), true)).join('')), 'Pick any') : ''}
    ${stMore('look', 'More: reference image', `
      <div class="st-label">Reference image <span class="st-hint">We read its colours. It stays in your browser.</span></div>
      <div class="st-ref">
        <label class="st-drop" id="st-drop"><input type="file" accept="image/*" id="st-file" hidden>${stRefImg ? `<img src="${stRefImg}" alt="Reference">` : '<span class="st-drop__t">Drop an image or click</span>'}</label>
        <div>
          ${S.palette.length ? `<div class="st-pal">${S.palette.map(c => `<button type="button" class="st-sw" style="background:${c}" data-copy="${c}" title="${c}"></button>`).join('')}</div>` : ''}
          ${stF('Take from it', stChips('refUse', ['composition', 'pose', 'light', 'colour', 'wardrobe'], true))}
          ${stRefImg || S.palette.length ? '<button type="button" class="btn btn--ghost btn--small mt-s" id="st-ref-clear">Remove</button>' : ''}
        </div>
      </div>`)}`;
}
function stRulesNow() {
  const out = ST_RULES.filter(([, , , w]) => !(w === 'p' && !stPeopleOn()) && !(w === 'h' && !stHandsOn()));
  const fr = RX[stFocus()]; if (fr) out.splice(1, 0, [fr[0], fr[1], fr[2], 'f']);
  return out;
}
const stRuleOn = id => S.rules[id] !== false && (S.rules[id] || RX[stFocus()] && RX[stFocus()][0] === id);
function stepFinish() {
  const rules = stRulesNow(), on = rules.filter(([id]) => stRuleOn(id)).length;
  return `
    ${stF('Size and shape', `<div class="st-sizes">${ST_SIZES.map(([id, t, w, h, use]) => {
      const on = S.size === id, img = stSizeImg();
      return `<button type="button" class="st-size ${on ? 'is-on' : ''}" data-size="${id}">
        <span class="st-size__box"><span class="st-size__frame" style="aspect-ratio:${w}/${h};${w / h >= 1 ? 'width:100%' : 'height:100%'}">${img ? `<img src="${img}" alt="" loading="lazy">` : ''}</span></span>
        <span class="st-size__t">${esc(t)}</span><span class="st-size__d">${stRatio(w, h)} · ${w} x ${h}</span>${use ? `<span class="st-size__u">${esc(use)}</span>` : ''}</button>`; }).join('')}</div>`, 'One single image in that shape')}
    <div class="st-custom ${S.size === 'custom' ? 'is-on' : ''}">
      <span class="st-label">Or type your own size</span>
      <label>Width <input type="number" min="64" max="10000" class="st-in" data-dim="w" value="${S.w}"></label>
      <span class="st-custom__x">x</span>
      <label>Height <input type="number" min="64" max="10000" class="st-in" data-dim="h" value="${S.h}"></label>
      <span class="st-custom__r">px · <b>${stRatio(S.w, S.h)}</b></span>
    </div>
    <div class="st-row">
      ${stF('Model', stChips('model', ST_OPT.model))}
      ${stF('Quality', stChips('res', ST_OPT.res))}
    </div>
    ${stMore('rules', `Realism rules for this ${FX_NAME[stFocus()].toLowerCase()} shot: ${on} on`, `
      <div class="st-rules">${rules.map(([id, name, , w]) => `<button type="button" class="st-rule ${stRuleOn(id) ? 'is-on' : ''}" data-rule="${id}">
          <span class="st-rule__img">${`<img src="${id === 'real' ? GEN('rule-real') : IMG + 'rule/' + id + '.jpg'}" alt="" loading="lazy">`}</span>
          <span class="st-rule__t">${name}</span></button>`).join('')}</div>
      ${stF('Extra things to avoid', stInput('extraNeg', 'Plants, landmarks'))}`)}`;
}
const ST_STEP_FN = [stepBrief, stepPeople, stepPlace, stepCamera, stepLight, stepLook, stepFinish];
function stStepDone(i) { return i === 0 ? !!(S.ind || S.ownDir) && !!S.seen[0] : !!S.seen[i]; }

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
  stFit();
  const i = S.step, [, , sub] = ST_STEPS[i];
  $('#st-panel').innerHTML = `
    <div class="st-panel__head"><span class="st-panel__n">Step ${i + 1} of ${ST_STEPS.length}</span><h2 class="st-panel__t">${sub}</h2></div>
    <div class="st-panel__body">${ST_STEP_FN[i]()}</div>
    <div class="st-panel__nav">
      <button class="btn btn--ghost" data-go-step="${i - 1}" ${i === 0 ? 'disabled' : ''}>Back</button>
      ${i < ST_STEPS.length - 1 ? `<button class="btn" data-go-step="${i + 1}">Next: ${ST_STEPS[i + 1][1]}</button>` : '<button class="btn" data-copyall="1">Copy the prompt</button>'}
    </div>`;
  if (i === 3 || i === 4) stMount3D();
  if (window.lucide) lucide.createIcons();
  stFillThumbs();
}

/* ---------- 3D: the state of the scene, and the card pictures ---------- */
function st3dState(over) {
  const s = Object.assign({}, S, over || {});
  const save = S; S = s; const focus = stFocus(), fx = FX[focus], setting = stSetting(); S = save;
  const an = fx.angles.find(x => x[0] === s.angle), sh = fx.shots.find(x => x[0] === s.shot) || fx.shots[Math.min(2, fx.shots.length - 1)], ln = fx.lenses.find(x => x[0] === s.lens);
  const lt = Object.values(LX[setting]).flat().find(x => x[0] === s.light) || [0, 0, 0xffffff, 1.4, 1.0];
  const ldv = (LDX[setting].find(x => x[0] === s.ldir) || [0, 0, [-3, 5, 3]])[2];
  const p = stProf();
  return {
    focus, subj: p ? p.subj : 'person', people: s.people, aspect: (+s.w || 4) / (+s.h || 5), placeImg: (() => { const sv = S; S = s; const r = stPlaceImg(); S = sv; return r; })(),
    lightMode: S.step === 4, custom: !an,
    cam: { el: an ? an[2] : 0, az: an ? an[3] : 0, special: (an && an[4]) || sh[5] || '', d: sh[2], y: sh[3], fel: sh[4] == null ? null : sh[4], fov: ln ? ln[2] : 40, anamorphic: s.lens === 'anamorphic' },
    lt: { col: lt[2], inten: lt[3], hem: lt[4] }, lv: ldv,
    desk: /desk|office|meeting|write|sign|laptop|table/i.test(`${s.action} ${s.subject} ${s.place}`)
  };
}
function stMount3D() {
  const el = $('#st3d'); if (!el) return;
  if (window.ST3D) window.ST3D.mount(el, st3dState());
  else document.addEventListener('st3d-ready', () => window.ST3D.mount($('#st3d'), st3dState()), { once: true });
}
let stThumbJob = 0;
function stFillThumbs() {
  const imgs = $$('#st-panel [data-th]'); if (!imgs.length) return;
  if (!window.ST3D) { document.addEventListener('st3d-ready', stFillThumbs, { once: true }); return; }
  const job = ++stThumbJob;
  requestAnimationFrame(() => {
    if (job !== stThumbJob) return;
    const states = imgs.map(im => st3dState({ [im.dataset.th]: im.dataset.thv }));
    const urls = window.ST3D.thumbs(states, st3dState());
    imgs.forEach((slot, k) => {
      if (!urls[k]) return;
      const im = slot.tagName === 'IMG' ? slot : document.createElement('img');
      im.alt = ''; im.src = urls[k];
      if (im !== slot) { im.dataset.th = slot.dataset.th; im.dataset.thv = slot.dataset.thv; slot.replaceWith(im); }
      im.parentElement.classList.add('is-ready');
    });
  });
}
document.addEventListener('st3d-texture', () => stFillThumbs());

/* ---------- the prompt ---------- */
function stBuild() {
  const ind = stInd(), dir = stDir(), people = stPeopleOn(), focus = stFocus(), setting = stSetting();
  const ageTxt = { child: 'a child of about 8', teen: 'a teenager', '20s': 'in their 20s', '30s': 'in their 30s', '40s': 'in their 40s', '50s': 'in their 50s', '60s': 'in their 60s' }[S.age];
  const city = (ST_COUNTRY[S.country] || []).length ? (S.city && S.city !== 'Any city' ? `${S.city}, ${S.country}` : S.country) : (S.cityOther || '');
  const place = `${/^[aeiou]/i.test(S.place) ? 'an ' : 'a '}${S.place}${city && setting !== 'studio' && !/window seat|interior/i.test(S.place) ? ' in ' + city : ''}`;
  let shot = '';
  if (people) {
    const g = S.gender === 'woman' ? 'woman' : 'man';
    const who = S.age === 'child' ? `An ordinary ${S.culture} child of about 8` : S.age === 'teen' ? `An ordinary ${S.culture} teenager` : `An ordinary ${S.culture} ${g} ${ageTxt}`;
    const rc = stRoleClothes(S.role, g), plain = stClothes(S.culture, g, S.age);
    const clothes = S.clothing || rc || plain;
    const many = S.people !== 'one', groupRole = / and |couple|family|team|kids|children|group|audience|colleagues|students|professionals/i.test(S.role);
    if (S.people === 'one') shot = `ONLY ONE PERSON. ${who}, ${clothes}`;
    else if (S.people === 'two') shot = S.gender === 'mixed'
      ? `ONLY TWO PEOPLE. An ordinary ${S.culture} man and woman${S.age === 'child' || S.age === 'teen' ? '' : ' ' + ageTxt}, he wears ${S.clothing || rc || stClothes(S.culture, 'man', S.age)}, she wears ${stClothes(S.culture, 'woman', S.age)}`
      : `ONLY TWO PEOPLE. Two ordinary ${S.culture} ${g === 'woman' ? 'women' : 'men'} ${ageTxt}${rc && !S.clothing && !groupRole ? `, the ${S.role} in ${rc}, the other in ${plain}` : ', ' + clothes}`;
    else shot = `A small group of three to four ordinary ${S.culture} people ${ageTxt}, ${S.gender === 'mixed' ? 'men and women' : (S.gender === 'woman' ? 'women' : 'men')}, ${rc && !S.clothing && !groupRole ? `the ${S.role} in ${rc}, the others in ${plain}` : clothes}`;
    shot += `${S.action ? ', ' + S.action : ''}, in ${place}.`;
    if (S.role) shot += many && !groupRole ? ` One of them is the ${S.role}.` : ` Who they are: ${S.role}.`;
    if (S.props.length) shot += ` In the scene: ${S.props.join(', ')}.`;
    if (S.subject) shot += ` ${cap(S.subject)}.`;
  } else {
    const word = ST_SUBJ_WORD[focus];
    const hero = S.subject ? cap(S.subject) : focus === 'flat' ? 'A flat lay' : focus === 'place' ? 'The landscape' : `The ${word}`;
    const named = /villa|building|tower|hotel|hospital|facade|house|home$/i.test(S.place) && (focus === 'building');
    shot = named && !S.subject ? `${cap(place)}, seen from outside.` : `${hero}, ${focus === 'place' ? 'at' : focus === 'building' ? 'on' : 'in'} ${place}.`;
    if (S.props.length) shot += ` With ${S.props.join(', ')}.`;
    if (S.people === 'hands') shot += ` Only a pair of real ${S.culture} hands in the frame, no face.`;
    else if (S.people === 'scale') shot += ' No main person. Two or three tiny people far away for scale only, faces not visible.';
    else shot += ' No people.';
  }
  shot = 'One single photograph. ' + shot;
  if (S.placeNote) shot += ` ${cap(S.placeNote)}.`;
  const mats = ST_MATERIALS[S.country];
  if (mats && setting === 'indoor' && !/interior|window seat|stage|booth|hall|gym|warehouse|server|showroom|store|studio/i.test(S.place)) shot += ` Local materials: ${mats}.`;

  const camera = `${cap(S.shot)}, ${S.lens}, ${S.angle}, ${S.focus}. ${cap(S.look)}.`;
  const light = `${cap(S.light)}, ${S.ldir}${setting !== 'studio' && S.time ? ', ' + S.time : ''}.${stRuleOn('light') && setting !== 'studio' && !/(golden|neon|candle|moon|low key|night|dusk|blue hour|floodlight|lamps)/.test(S.light + S.time) ? ' Neutral daylight, true white balance.' : ''}`;
  const look = [];
  if (S.ownDir) look.push(`Art direction: ${S.ownDir.replace(/\.$/, '')}.`);
  else if (dir) { const ad = ST_AD[S.ind + '-' + S.dir]; look.push(ad ? `Art direction "${dir.t}": ${ad[0]} Mood: ${ad[1].toLowerCase()}. ${ad[2]}` : `Art direction "${dir.t}": ${dir.k}.`); }
  if (S.seen[5]) look.push(`${cap(S.layout)}, ${S.space}.`);
  const pal = (S.palette.length && S.refUse.includes('colour')) ? S.palette : (S.useDirPal && dir && !S.ownDir ? dir.pal : []);
  if (pal.length) look.push(`Palette ${pal.join(', ')}, shown through real objects, not coloured light.`);
  if (S.material.length) look.push(`Materials: ${S.material.join(', ')}.`);
  if ((stRefImg || S.palette.length) && S.refUse.length) look.push(`Use the attached reference image for ${S.refUse.join(', ')} only. Keep everything else from this brief.`);
  const rules = stRulesNow().filter(([id]) => stRuleOn(id) || (id === 'writing' && /(writ|sign|note|pen)/i.test(S.action) && !S.rules.writingTouched)).map(r => r[2]);
  const neg = people
    ? ['smooth plastic skin', 'CGI', '3D render look', 'over-retouched', 'glossy face', 'advertising smile', 'flat lighting', 'extra fingers', 'readable text', 'fake logos', 'floating objects', 'watermark']
    : ['CGI', '3D render look', 'over-retouched', 'flat lighting', 'readable text', 'fake logos', 'floating objects', 'watermark'];
  neg.push('grid', 'collage', 'split screen', 'multiple panels', 'diptych', 'triptych', 'borders', 'dividers', 'frame inside the image');
  if (S.people === 'none') neg.push('people', 'faces');
  if (focus === 'building' || focus === 'room') neg.push('bent walls', 'warped verticals');
  if (focus === 'car' || focus === 'vehicle') neg.push('melted wheels', 'wrong badges');
  if (focus === 'food') neg.push('plastic-looking food');
  if (ind) neg.push(ind.neg);
  if (S.extraNeg) neg.push(S.extraNeg);
  return { shot, camera, light, look: look.join(' '), rules, neg: neg.join(', '), fmt: `One single photograph, ${stRatio(S.w, S.h)}, ${S.w} x ${S.h} px, ${S.res}. Not a grid, not a collage, no split panels, no borders, no dividers.` };
}
function stChecks() {
  const out = [];
  const free = [S.subject, S.action, S.clothing, S.placeNote, S.extraNeg, S.role, S.ownDir].join(' ').toLowerCase();
  const bad = ST_BANNED.filter(w => free.includes(w));
  if (bad.length) out.push(['warn', `Remove “${bad.join('”, “')}”. Write real, ordinary, candid instead.`]);
  if (/golden hour/.test(S.light + ' ' + S.time) && stPeopleOn() && stRuleOn('light')) out.push(['tip', 'Golden hour is a mood choice. For everyday real-life shots use morning or midday.']);
  if (S.model === 'gpt' && stPeopleOn()) out.push(['tip', 'GPT 2.6 can make faces glossy. Nano Banana 2.1 keeps people real.']);
  if (S.people === 'group') out.push(['tip', 'Test one person first, then add people.']);
  if (stFocus() === 'building' && !/tilt-shift|ultra wide/.test(S.lens) && /street|low|worm|corner|frontal/.test(S.angle)) out.push(['tip', 'For buildings, a 24mm tilt-shift keeps the walls straight.']);
  if (!out.length) out.push(['ok', 'Ready. Test one image at 1K, check it, then run the rest.']);
  return out;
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
  const i = stInd(), cells = [];
  if (i && S.dir > -1 && !S.ownDir) cells.push([`${IMG}ind/${i.id}-${S.dir}.jpg`, i.dirs[S.dir].t]);
  if (sn[1] && stPeopleOn() && stRoleImg(S.role)) cells.push([stRoleImg(S.role), S.role]);
  if ((sn[2] || (sn[0] && i)) && stPlaceImg()) cells.push([stPlaceImg(), S.place]);
  $('#st-out').innerHTML = `
    <div class="st-out__card">
      <div class="st-out__top">
        <div><div class="st-out__eyebrow">Your prompt</div><div class="st-meter"><span style="width:${Math.round(done / ST_STEPS.length * 100)}%"></span></div></div>
        <button class="btn btn--small" data-copyall="1">Copy</button>
      </div>
      ${cells.length ? `<div class="st-board" style="grid-template-columns:repeat(${Math.max(3, cells.length)},1fr)">${cells.map(([src, t]) => `<figure><img src="${src}" alt="" loading="lazy"><figcaption>${esc(t)}</figcaption></figure>`).join('')}</div>` : ''}
      <div class="st-text">${parts.map(([t, x]) => `<p class="${fresh.includes(t) ? 'is-new' : ''}"><b>${t}</b> ${esc(x)}</p>`).join('')}${waiting.length ? `<p class="st-wait">Still to come: ${waiting.join(', ')}</p>` : ''}</div>
      <div class="st-checks">${stChecks().map(([t, m]) => `<p class="st-ck st-ck--${t}">${esc(m)}</p>`).join('')}</div>
    </div>`;
  $('#st-out').dataset.full = full;
}
function stChanged(rerenderStep) {
  S.seen = S.seen || {}; S.seen[S.step] = true;
  stFit(); stSave(); stRenderOut(); stRenderRail();
  if (rerenderStep) stRenderStep();
  if ((S.step === 3 || S.step === 4) && window.ST3D) window.ST3D.update(st3dState());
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
  if (t.dataset.size) { const z = ST_SIZES.find(x => x[0] === t.dataset.size); if (z) { S.size = z[0]; S.w = z[2]; S.h = z[3]; } return stChanged(true); }
  if (t.dataset.dirfx !== undefined) { S.dirFx = t.dataset.dirfx; stSave(); return stRenderStep(); }
  if (t.dataset.dir !== undefined) {
    S.dir = S.dir === +t.dataset.dir ? -1 : +t.dataset.dir;
    if (S.dir > -1) { stApplyPreset(); toast('Direction set', `${FX_NAME[stFocus()]} shot. People, place, camera and light now follow it.`); } else S.sugg = {};
    return stChanged(true);
  }
  if (t.dataset.openroles) { S.open = S.open || {}; S.open.roles = true; const p = stProf(); if (p && !stPeopleOn()) { S.people = 'one'; S.role = p.roles[0]; stRoleSex(); } return stChanged(true); }
  if (t.dataset.ltab) { S.lightTab = t.dataset.ltab; return stChanged(true); }
  if (t.dataset.rule) { S.rules[t.dataset.rule] = !stRuleOn(t.dataset.rule); S.rules[t.dataset.rule + 'Touched'] = true; return stChanged(true); }
  if (t.dataset.k) {
    const k = t.dataset.k, val = t.dataset.v;
    if (t.dataset.multi) S[k] = (S[k] || []).includes(val) ? S[k].filter(x => x !== val) : [...(S[k] || []), val];
    else S[k] = val;
    if (S.typed) delete S.typed[k];
    if (k === 'role') { if (!stPeopleOn()) S.people = 'one'; stRoleSex(); }
    if (k === 'people' && ['one', 'two', 'group'].includes(val) && !S.role && stProf()) S.role = stProf().roles[0];
    if (k === 'people') { if (S.people === 'one' && S.gender === 'mixed') S.gender = 'man'; if (!S.rules.eyesTouched) S.rules.eyes = S.people === 'two' || S.people === 'group'; }
    if (k === 'base') { S.people = val === 'person' ? (stPeopleOn() ? S.people : 'one') : 'none'; }
    return stChanged(true);
  }
  if (t.dataset.copy) return stCopy(t.dataset.copy, 'Copied ' + t.dataset.copy);
  if (t.dataset.copyall) return stCopy($('#st-out').dataset.full, 'Prompt copied');
  if (t.id === 'st-reset') { if (!confirm('Clear every answer and start over?')) return; S = JSON.parse(JSON.stringify(ST_DEFAULT)); stRefImg = ''; stShown = new Set(); stSave(); return renderStudio(); }
  if (t.id === 'st-ref-clear') { stRefImg = ''; S.palette = []; S.refUse = []; return stChanged(true); }
});
document.addEventListener('input', e => {
  const t = e.target; if (!$('#view-studio') || !$('#view-studio').contains(t)) return;
  if (t.dataset.in) { S[t.dataset.in] = t.value; S.seen[S.step] = true; stSave(); stRenderOut(); if (t.dataset.in === 'ownDir') $$('#st-panel .st-dir').forEach(b => b.classList.toggle('is-on', !t.value && +b.dataset.dir === S.dir)); }
  else if (t.dataset.dim) {
    const v = Math.min(10000, Math.round(+t.value) || 0); if (v < 16) return;
    S[t.dataset.dim] = v; S.size = 'custom'; S.seen[S.step] = true; stSave(); stRenderOut();
    $$('#st-panel .st-size').forEach(b => b.classList.remove('is-on'));
    const box = $('#st-panel .st-custom'); if (box) { box.classList.add('is-on'); box.querySelector('.st-custom__r b').textContent = stRatio(S.w, S.h); }
  }
  else if (t.dataset.own) {
    const k = t.dataset.own; S.typed = S.typed || {};
    if (t.value.trim()) { S[k] = t.value.trim(); S.typed[k] = true; } else { delete S.typed[k]; S[k] = ST_DEFAULT[k]; stFit(); }
    if (k === 'role' && S[k] && !stPeopleOn()) S.people = 'one';
    t.closest('.st-f, .st-panel__body').querySelectorAll(`[data-k="${k}"]`).forEach(b => b.classList.toggle('is-on', b.dataset.v === S[k]));
    S.seen[S.step] = true; stSave(); stRenderOut();
    if ((S.step === 3 || S.step === 4) && window.ST3D) window.ST3D.update(st3dState());
  }
});
document.addEventListener('change', e => {
  const t = e.target; if (!$('#view-studio') || !$('#view-studio').contains(t)) return;
  if (t.dataset.sel) {
    S[t.dataset.sel] = t.value;
    if (t.dataset.sel === 'country') S.city = (ST_COUNTRY[S.country] || [])[0] || '';
    stChanged(['country', 'culture'].includes(t.dataset.sel));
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
  S.angle = e.detail.angle; S.shot = stPick(e.detail.shot, stFX().shots.map(x => x[0])); S.typed = S.typed || {}; S.typed.angle = true; S.seen[3] = true;
  stSave(); stRenderOut(); stRenderRail();
  $$('#st-panel [data-k="angle"], #st-panel [data-k="shot"]').forEach(b => b.classList.toggle('is-on', b.dataset.v === S[b.dataset.k]));
  const own = $('#st-panel [data-own="angle"]'); if (own) own.value = S.angle;
  toast('Camera moved', S.angle);
});
