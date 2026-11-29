/* ============================================================
   PROMPT STUDIO
   Builds an image prompt from questions, in the order from the
   Realism Rules: the shot, camera, light, look, rules, negatives.
   Industries and art directions come from the Prompt Atlas deck.
   ============================================================ */
const ST_KEY = 'osol-studio-v1';

const ST_OPT = {
  people: [['none', 'No people'], ['one', 'One person'], ['two', 'Two people'], ['group', 'Small group']],
  gender: [['man', 'Man'], ['woman', 'Woman'], ['mixed', 'Man and woman']],
  age: [['child', 'Child 6 to 10'], ['teen', 'Teenager'], ['20s', '20s'], ['30s', '30s'], ['40s', '40s'], ['50s', '50s'], ['60s', '60 or older']],
  culture: ['Saudi', 'Emirati', 'Kuwaiti', 'Qatari', 'Bahraini', 'Omani', 'Egyptian', 'Levantine', 'Moroccan', 'South Asian', 'East Asian', 'European', 'African', 'Latin American'],
  place: ['home living room', 'home kitchen', 'office', 'meeting room', 'clinic', 'hospital corridor', 'classroom', 'café', 'restaurant', 'shop', 'mall', 'street', 'rooftop', 'desert', 'beach', 'car interior', 'construction site', 'warehouse', 'factory floor', 'hotel lobby', 'hotel room', 'plain studio backdrop'],
  time: ['early morning', 'morning', 'midday', 'afternoon', 'golden hour', 'blue hour', 'night'],
  shot: ['extreme close-up', 'close-up', 'medium close-up', 'medium shot', 'full body', 'wide shot', 'aerial view'],
  lens: ['24mm wide', '35mm documentary', '50mm natural', '85mm portrait', '100mm macro', 'anamorphic'],
  focus: ['shallow depth of field, f/1.8', 'soft background, f/2.8', 'f/4', 'deep focus, f/8', 'tilt-shift'],
  angle: ['eye level', 'low angle', 'high angle', 'top-down flat lay', 'over the shoulder', 'Dutch angle'],
  look: ['full-frame digital, true colour', '35mm film grain', 'medium format', 'phone camera, candid', 'cinema camera, daylight', 'matte black and white'],
  light: {
    Natural: ['window light', 'overcast soft light', 'hard noon sun', 'dappled shade', 'golden hour', 'blue hour'],
    Studio: ['softbox', 'rim light', 'butterfly light', 'Rembrandt light', 'clamshell', 'gobo shadows'],
    Mood: ['low key', 'high key', 'practical lamps', 'candlelit', 'neon spill', 'moonlight']
  },
  ldir: ['side lit from left', 'side lit from right', 'front soft light', 'backlit', 'top light', 'hard flash', 'long soft shadow'],
  layout: ['centred hero', 'rule of thirds', 'strong diagonal', 'symmetry', 'frame within a frame', 'small human for scale', 'hero product'],
  space: ['no text in image', 'clean top third', 'empty left half', 'empty right half', 'plain wall behind subject'],
  material: ['travertine', 'brushed brass', 'matte ceramic', 'frosted glass', 'linen', 'raw concrete', 'walnut'],
  ratio: [['4:5', '4:5 post'], ['9:16', '9:16 story, reel, ad'], ['1:1', '1:1'], ['16:9', '16:9'], ['4:3', '4:3']],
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
  ind: '', dir: -1, subject: '', people: 'one', gender: 'man', age: '40s', culture: 'Saudi', clothing: '', action: '',
  country: 'Saudi Arabia', city: 'Riyadh', cityOther: '', place: 'office', placeNote: '', time: 'morning',
  shot: 'medium close-up', lens: '50mm natural', focus: 'soft background, f/2.8', angle: 'eye level', look: 'full-frame digital, true colour',
  light: 'window light', ldir: 'side lit from left', layout: 'rule of thirds', space: 'no text in image', material: [],
  useDirPal: true, palette: [], refOn: false, refUse: [], extraNeg: '', model: 'nano', ratio: '4:5', res: '2K',
  rules: Object.fromEntries(ST_RULES.map(r => [r[0], r[0] !== 'writing' && r[0] !== 'eyes']))
};
let S = (() => { try { return Object.assign({}, ST_DEFAULT, JSON.parse(localStorage.getItem(ST_KEY)) || {}); } catch (e) { return { ...ST_DEFAULT }; } })();
let stRefImg = '';
function stSave() { try { localStorage.setItem(ST_KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------- small builders ---------- */
const stOpt = o => Array.isArray(o) ? o : [o, o];
function stChips(key, list, opts = {}) {
  return `<div class="st-chips${opts.wrap ? ' st-chips--wrap' : ''}">${list.map(o => {
    const [v, l] = stOpt(o);
    const on = opts.multi ? (S[key] || []).includes(v) : S[key] === v;
    return `<button type="button" class="st-chip ${on ? 'is-on' : ''}" data-k="${key}" data-v="${esc(v)}"${opts.multi ? ' data-multi="1"' : ''} aria-pressed="${on}">${esc(l)}</button>`;
  }).join('')}</div>`;
}
const stField = (label, inner, hint) => `<div class="st-field"><div class="st-label">${label}${hint ? `<span class="st-hint">${hint}</span>` : ''}</div>${inner}</div>`;
const stInput = (key, ph) => `<input class="st-in" data-in="${key}" value="${esc(S[key] || '')}" placeholder="${esc(ph)}" autocomplete="off">`;
const stStep = (n, title, sub, body, id) => `<section class="st-step" id="${id || ''}"><div class="st-step__n">${n}</div><div class="st-step__b"><h3 class="st-step__t">${title}</h3>${sub ? `<p class="st-step__s">${sub}</p>` : ''}${body}</div></section>`;

function stInd() { return STUDIO_IND.find(i => i.id === S.ind); }
function stDir() { const i = stInd(); return i && S.dir > -1 ? i.dirs[S.dir] : null; }
function stPeopleOn() { return S.people !== 'none'; }

/* ---------- the form ---------- */
function stIndustryHTML() {
  const groups = [...new Set(STUDIO_IND.map(i => i.g))];
  return groups.map(g => `<div class="st-group"><div class="st-group__t">${esc(g)}</div><div class="st-chips st-chips--wrap">${STUDIO_IND.filter(i => i.g === g).map(i =>
    `<button type="button" class="st-chip ${S.ind === i.id ? 'is-on' : ''}" data-ind="${i.id}">${esc(i.n)}</button>`).join('')}</div></div>`).join('');
}
function stDirHTML() {
  const i = stInd();
  if (!i) return '<p class="st-empty">Pick an industry first. Each one has three art directions from the Prompt Atlas.</p>';
  return `<div class="st-dirs">${i.dirs.map((d, n) => `
    <button type="button" class="st-dir ${S.dir === n ? 'is-on' : ''}" data-dir="${n}">
      <span class="st-dir__pal">${d.pal.map(c => `<i style="background:${c}"></i>`).join('')}</span>
      <span class="st-dir__t">${esc(d.t)}</span>
      <span class="st-dir__k">${esc(d.k)}</span>
    </button>`).join('')}
    <button type="button" class="st-dir st-dir--own ${S.dir === -1 ? 'is-on' : ''}" data-dir="-1"><span class="st-dir__t">My own direction</span><span class="st-dir__k">Use only the answers below</span></button>
  </div>
  <div class="st-tags"><span class="st-label">Industry tags</span>${i.tags.map(t => `<button type="button" class="st-tag" data-copy="${esc(t)}" title="Copy">${esc(t)}</button>`).join('')}</div>`;
}
function stPeopleHTML() {
  if (!stPeopleOn()) return stField('What is in the shot', stInput('subject', 'For example: a perfume bottle on a stone ledge'));
  const sugg = stClothes(S.culture, S.gender === 'mixed' ? 'man' : S.gender, S.age);
  return [
    stField('Gender', stChips('gender', S.people === 'one' ? ST_OPT.gender.slice(0, 2) : ST_OPT.gender)),
    stField('Age', stChips('age', ST_OPT.age, { wrap: true })),
    stField('Culture', stChips('culture', ST_OPT.culture, { wrap: true })),
    stField('Clothing', stInput('clothing', sugg), 'Leave empty to use the suggestion'),
    stField('What are they doing', stInput('action', 'For example: talking to a client across a desk')),
    stField('Anything else in the shot', stInput('subject', 'Optional. For example: a laptop turned away, a coffee cup'))
  ].join('');
}
function stCityHTML() {
  const cities = ST_COUNTRY[S.country] || [];
  return cities.length
    ? stChips('city', ['Any city', ...cities], { wrap: true })
    : stInput('cityOther', 'Type the city and country');
}
function stLightHTML() {
  return Object.entries(ST_OPT.light).map(([g, l]) => `<div class="st-group"><div class="st-group__t">${g}</div>${stChips('light', l, { wrap: true })}</div>`).join('');
}
function stRulesHTML() {
  return `<div class="st-rules">${ST_RULES.map(([id, name, , people]) => {
    const off = people && !stPeopleOn();
    return `<label class="st-rule ${off ? 'is-off' : ''}"><input type="checkbox" data-rule="${id}" ${S.rules[id] && !off ? 'checked' : ''} ${off ? 'disabled' : ''}><span>${name}</span></label>`;
  }).join('')}</div>`;
}
function stRefHTML() {
  return `<div class="st-ref">
    <label class="st-drop" id="st-drop">
      <input type="file" accept="image/*" id="st-file" hidden>
      ${stRefImg ? `<img src="${stRefImg}" alt="Reference">` : '<span class="st-drop__t">Drop a reference image here, or click to choose one</span><span class="st-drop__s">It stays in your browser. We read its colours.</span>'}
    </label>
    <div class="st-ref__side">
      ${S.palette.length ? `<div class="st-label">Colours from the reference</div><div class="st-pal">${S.palette.map(c => `<button type="button" class="st-sw" style="background:${c}" data-copy="${c}" title="${c}"></button>`).join('')}</div>` : ''}
      ${stField('Match from the reference', stChips('refUse', ['composition', 'pose', 'light', 'colour', 'wardrobe'], { multi: true, wrap: true }))}
      ${stRefImg || S.palette.length ? '<button type="button" class="btn btn--ghost btn--small" id="st-ref-clear">Remove reference</button>' : ''}
    </div>
  </div>`;
}

function renderStudio() {
  const v = $('#view-studio');
  v.innerHTML = `
  <div class="wrap">
    <div class="st-hero">
      <div>
        <p class="eyebrow">Tool · Prompt Studio</p>
        <h1 class="h-xl">Answer the questions. Get a real prompt.</h1>
        <p class="lede mt-s">Industry tags and art directions from the Prompt Atlas, wired to the Realism Rules. The prompt is written in the order that works: the shot first, then camera, light and look, the rules after, the negatives last.</p>
      </div>
      <div class="st-hero__btns">
        <button class="btn btn--ghost btn--small" id="st-reset">Start over</button>
      </div>
    </div>

    <div class="st-grid">
      <div class="st-form">
        ${stStep('01', 'Industry', 'The client’s field. It sets the tags and the things to avoid.', `<div id="st-ind">${stIndustryHTML()}</div>`)}
        ${stStep('02', 'Art direction', 'One direction per image. The palette comes with it.', `<div id="st-dir">${stDirHTML()}</div>`)}
        ${stStep('03', 'People', 'Who is in the shot. One person is the safest start.', `${stChips('people', ST_OPT.people)}<div id="st-people" class="mt-s">${stPeopleHTML()}</div>`)}
        ${stStep('04', 'Place', 'A real place the viewer can name.', [
          stField('Country', `<select class="st-in" data-sel="country">${Object.keys(ST_COUNTRY).map(c => `<option ${S.country === c ? 'selected' : ''}>${c}</option>`).join('')}</select>`),
          stField('City', `<div id="st-city">${stCityHTML()}</div>`),
          stField('Setting', stChips('place', ST_OPT.place, { wrap: true })),
          stField('Place details', stInput('placeNote', 'Optional. For example: a large window, a wooden desk'))
        ].join(''))}
        ${stStep('05', 'Camera', 'Four words give the model a real camera position.', [
          stField('Shot size', stChips('shot', ST_OPT.shot, { wrap: true })),
          stField('Lens', stChips('lens', ST_OPT.lens, { wrap: true })),
          stField('Angle', stChips('angle', ST_OPT.angle, { wrap: true })),
          stField('Focus', stChips('focus', ST_OPT.focus, { wrap: true })),
          stField('Camera look', stChips('look', ST_OPT.look, { wrap: true }))
        ].join(''))}
        ${stStep('06', 'Light', 'Always say where the light comes from.', [
          stLightHTML(),
          stField('Direction', stChips('ldir', ST_OPT.ldir, { wrap: true })),
          stField('Time of day', stChips('time', ST_OPT.time, { wrap: true }))
        ].join(''))}
        ${stStep('07', 'Composition and colour', 'One focal point. Add the type yourself, in the brand font.', [
          stField('Layout', stChips('layout', ST_OPT.layout, { wrap: true })),
          stField('Space for copy', stChips('space', ST_OPT.space, { wrap: true })),
          stField('Materials', stChips('material', ST_OPT.material, { multi: true, wrap: true }), 'Optional'),
          `<label class="st-check"><input type="checkbox" id="st-dirpal" ${S.useDirPal ? 'checked' : ''}> Use the art direction palette</label>`
        ].join(''))}
        ${stStep('08', 'Reference image', 'Optional. Build the prompt from a picture you like.', `<div id="st-ref-host">${stRefHTML()}</div>`)}
        ${stStep('09', 'Realism rules', 'From the Realism Rules. People rules switch off when there are no people.', `<div id="st-rules">${stRulesHTML()}</div>${stField('Extra things to avoid', stInput('extraNeg', 'Optional. For example: plants, landmarks'))}`)}
        ${stStep('10', 'Output', 'Pick the model and the size before you run anything.', [
          stField('Model', stChips('model', ST_OPT.model)),
          stField('Format', stChips('ratio', ST_OPT.ratio, { wrap: true })),
          stField('Size', stChips('res', ST_OPT.res))
        ].join(''))}
      </div>

      <aside class="st-out" id="st-out"></aside>
    </div>
  </div>`;
  stRenderOut();
}

/* ---------- the prompt ---------- */
function stBuild() {
  const ind = stInd(), dir = stDir(), people = stPeopleOn();
  const ageTxt = { child: 'a child of about 8', teen: 'a teenager', '20s': 'in their 20s', '30s': 'in their 30s', '40s': 'in their 40s', '50s': 'in their 50s', '60s': 'in their 60s' }[S.age];
  const city = (ST_COUNTRY[S.country] || []).length ? (S.city && S.city !== 'Any city' ? `${S.city}, ${S.country}` : S.country) : (S.cityOther || '');
  const place = `${/^(a|an|the) /i.test(S.place) ? '' : (/^[aeiou]/i.test(S.place) ? 'an ' : 'a ')}${S.place}${city ? ' in ' + city : ''}`;
  let shot = '';
  if (people) {
    const g = S.gender === 'woman' ? 'woman' : 'man';
    const who = (S.age === 'child' || S.age === 'teen')
      ? `${S.age === 'child' ? 'An ordinary ' + S.culture + ' child' : 'An ordinary ' + S.culture + ' teenager'}${S.age === 'child' ? ' of about 8' : ''}`
      : `An ordinary ${S.culture} ${g} ${ageTxt}`;
    const clothes = S.clothing || stClothes(S.culture, g, S.age);
    if (S.people === 'one') shot = `ONLY ONE PERSON. ${who}, ${clothes}`;
    else if (S.people === 'two') shot = S.gender === 'mixed'
      ? `ONLY TWO PEOPLE. An ordinary ${S.culture} man and woman${S.age === 'child' || S.age === 'teen' ? '' : ' ' + ageTxt}, he wears ${S.clothing || stClothes(S.culture, 'man', S.age)}, she wears ${stClothes(S.culture, 'woman', S.age)}`
      : `ONLY TWO PEOPLE. Two ordinary ${S.culture} ${g === 'woman' ? 'women' : 'men'} ${ageTxt}, ${clothes}`;
    else shot = `A small group of three to four ordinary ${S.culture} people ${ageTxt}, ${S.gender === 'mixed' ? 'men and women' : (S.gender === 'woman' ? 'women' : 'men')}, ${clothes}`;
    shot += `${S.action ? ', ' + S.action : ''}, in ${place}.`;
    if (S.subject) shot += ` ${cap(S.subject)}.`;
  } else {
    shot = `${S.subject ? cap(S.subject) : 'The product'}, in ${place}. No people.`;
  }
  if (S.placeNote) shot += ` ${cap(S.placeNote)}.`;
  const mats = ST_MATERIALS[S.country];
  if (mats && S.place !== 'plain studio backdrop' && !['desert', 'beach'].includes(S.place)) shot += ` Local materials: ${mats}.`;

  const camera = `${cap(S.shot)}, ${S.lens.replace(/ (wide|documentary|natural|portrait|macro)$/, '')}, ${S.angle}, ${S.focus}. ${cap(S.look)}.`;
  const light = `${cap(S.light)}, ${S.ldir}, ${S.time}.${S.rules.light && !/(golden|neon|candle|moon|low key)/.test(S.light + S.time) ? ' Neutral daylight, true white balance.' : ''}`;

  const look = [];
  if (dir) look.push(`Art direction "${dir.t}": ${dir.k}.`);
  look.push(`${cap(S.layout)}, ${S.space}.`);
  const pal = (S.palette.length && S.refUse.includes('colour')) ? S.palette : (S.useDirPal && dir ? dir.pal : []);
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

  const fmt = `${S.ratio}, ${S.res}.`;
  return { shot, camera, light, look: look.join(' '), rules, neg: neg.join(', '), fmt };
}
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

function stChecks(p) {
  const out = [];
  const free = [S.subject, S.action, S.clothing, S.placeNote, S.extraNeg].join(' ').toLowerCase();
  const bad = ST_BANNED.filter(w => free.includes(w));
  if (bad.length) out.push(['warn', `Remove “${bad.join('”, “')}”. Write real, ordinary, candid, natural instead.`]);
  const d = stDir();
  if (d && /(golden|sunset|dusk)/i.test(d.k) && S.rules.light && !/golden/.test(S.light + S.time)) out.push(['tip', `This direction mentions ${d.k.match(/golden hour|sunset|dusk/i)[0]}. Keep it for a mood piece, or drop the light rule.`]);
  if (/golden hour/.test(S.light + ' ' + S.time) && S.rules.light) out.push(['warn', 'Golden hour fights the light rule. Use morning or midday for real-life shots.']);
  if (S.model === 'gpt' && stPeopleOn()) out.push(['tip', 'GPT 2.6 can make faces look glossy. Nano Banana 2.1 keeps people real.']);
  if (S.model === 'nano' && /text|letter|word|logo/i.test(S.subject)) out.push(['tip', 'For text inside the image, GPT 2.6 is stronger. Better still, add the text yourself.']);
  if (!S.ind) out.push(['tip', 'Pick an industry to get its tags and its avoid list.']);
  if (S.people === 'group') out.push(['tip', 'Groups break more often. Test one person first, then add people.']);
  if (!out.length) out.push(['ok', 'Ready. Test one image at 1K first, check it, then run the rest.']);
  return out;
}

function stRenderOut() {
  const p = stBuild();
  const full = [p.shot, 'Camera: ' + p.camera, 'Light: ' + p.light, 'Look: ' + p.look, p.rules.length ? 'Rules: ' + p.rules.join(' ') : '', 'Avoid: ' + p.neg + '.', 'Format: ' + p.fmt].filter(Boolean).join('\n\n');
  const master = [p.look, p.rules.join(' ')].filter(Boolean).join('\n');
  const done = [S.ind, S.dir > -1, stPeopleOn() ? S.action : S.subject, S.place, S.light, S.shot].filter(Boolean).length;
  const model = S.model === 'nano' ? 'Nano Banana 2.1: real people, matte skin. About 65 credits at 2K.' : 'GPT 2.6: text and edits. About 15 credits at 1K Low, 175 at 2K High.';
  $('#st-out').innerHTML = `
    <div class="st-out__card">
      <div class="st-out__top">
        <div><div class="st-out__eyebrow">Your prompt</div><div class="st-meter"><span style="width:${Math.round(done / 6 * 100)}%"></span></div></div>
        <button class="btn btn--small" data-copyall="main">Copy prompt</button>
      </div>
      <ol class="st-parts">
        <li><b>The shot</b><p>${esc(p.shot)}</p></li>
        <li><b>Camera</b><p>${esc(p.camera)}</p></li>
        <li><b>Light</b><p>${esc(p.light)}</p></li>
        <li><b>Look</b><p>${esc(p.look)}</p></li>
        ${p.rules.length ? `<li><b>Rules</b><p>${esc(p.rules.join(' '))}</p></li>` : ''}
        <li><b>Avoid</b><p>${esc(p.neg)}.</p></li>
        <li><b>Format</b><p>${esc(p.fmt)}</p></li>
      </ol>
      <div class="st-checks">${stChecks(p).map(([t, m]) => `<p class="st-ck st-ck--${t}">${esc(m)}</p>`).join('')}</div>
      <p class="st-model">${esc(model)}</p>
    </div>
    <details class="st-out__card st-space">
      <summary>For a Magnific Space: three text nodes</summary>
      <p class="st-step__s">Wire the Brief first and the rules after. Too many rules on top bury the shot.</p>
      ${[['Brief', [p.shot, 'Camera: ' + p.camera, 'Light: ' + p.light].join('\n')], ['Master Direction', master], ['Never List', p.neg]].map(([t, txt]) => `
        <div class="st-node"><div class="st-node__top"><b>${t}</b><button class="st-copy" data-copytxt="${esc(txt)}">Copy</button></div><pre>${esc(txt)}</pre></div>`).join('')}
    </details>`;
  $('#st-out').dataset.full = full;
}

/* ---------- colours from a reference image ---------- */
function stPalette(img) {
  const c = document.createElement('canvas'), n = 48;
  c.width = n; c.height = n;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0, n, n);
  const d = x.getImageData(0, 0, n, n).data, bins = {};
  for (let i = 0; i < d.length; i += 4) {
    const k = [d[i] >> 5, d[i + 1] >> 5, d[i + 2] >> 5].join(',');
    const b = bins[k] || (bins[k] = { n: 0, r: 0, g: 0, b: 0 });
    b.n++; b.r += d[i]; b.g += d[i + 1]; b.b += d[i + 2];
  }
  const hex = v => Math.round(v).toString(16).padStart(2, '0');
  const top = Object.values(bins).sort((a, b) => b.n - a.n), out = [];
  for (const b of top) {
    const rgb = [b.r / b.n, b.g / b.n, b.b / b.n];
    if (out.every(o => Math.abs(o[0] - rgb[0]) + Math.abs(o[1] - rgb[1]) + Math.abs(o[2] - rgb[2]) > 60)) out.push(rgb);
    if (out.length === 5) break;
  }
  return out.map(r => '#' + r.map(hex).join('').toUpperCase());
}
function stLoadFile(f) {
  if (!f || !/^image\//.test(f.type)) return;
  const rd = new FileReader();
  rd.onload = () => {
    const img = new Image();
    img.onload = () => {
      stRefImg = rd.result; S.palette = stPalette(img);
      if (!S.refUse.length) S.refUse = ['composition', 'colour'];
      stSave(); $('#st-ref-host').innerHTML = stRefHTML(); stRenderOut(); toast('Reference added', S.palette.length + ' colours read');
    };
    img.src = rd.result;
  };
  rd.readAsDataURL(f);
}

/* ---------- events ---------- */
function stCopy(txt, label) {
  const done = () => toast(label || 'Copied');
  if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, done); else done();
}
document.addEventListener('click', e => {
  const v = $('#view-studio'); if (!v || !v.classList.contains('is-active')) return;
  const t = e.target.closest('button, [data-copy]'); if (!t) return;
  if (t.dataset.ind) {
    S.ind = S.ind === t.dataset.ind ? '' : t.dataset.ind; S.dir = -1;
    $$('#st-ind [data-ind]').forEach(b => b.classList.toggle('is-on', b.dataset.ind === S.ind));
    $('#st-dir').innerHTML = stDirHTML();
  } else if (t.dataset.dir !== undefined) {
    S.dir = +t.dataset.dir;
    $$('#st-dir [data-dir]').forEach(b => b.classList.toggle('is-on', +b.dataset.dir === S.dir));
  } else if (t.dataset.k) {
    const k = t.dataset.k, val = t.dataset.v;
    if (t.dataset.multi) S[k] = (S[k] || []).includes(val) ? S[k].filter(x => x !== val) : [...(S[k] || []), val];
    else S[k] = val;
    t.parentElement.querySelectorAll('.st-chip').forEach(b => {
      const on = t.dataset.multi ? S[k].includes(b.dataset.v) : b.dataset.v === S[k];
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on);
    });
    if (k === 'light') $$('#view-studio [data-k="light"]').forEach(b => b.classList.toggle('is-on', b.dataset.v === S.light));
    if (k === 'people') {
      if (S.people === 'one' && S.gender === 'mixed') S.gender = 'man';
      if (!S.rules.eyesTouched) S.rules.eyes = S.people === 'two' || S.people === 'group';
      $('#st-people').innerHTML = stPeopleHTML(); $('#st-rules').innerHTML = stRulesHTML();
    }
    if (['gender', 'culture', 'age'].includes(k)) { const inp = $('#st-people [data-in="clothing"]'); if (inp) inp.placeholder = stClothes(S.culture, S.gender === 'mixed' ? 'man' : S.gender, S.age); }
  } else if (t.dataset.copy) { stCopy(t.dataset.copy, 'Copied ' + t.dataset.copy); return; }
  else if (t.dataset.copytxt) { stCopy(t.dataset.copytxt); return; }
  else if (t.dataset.copyall) { stCopy($('#st-out').dataset.full, 'Prompt copied'); return; }
  else if (t.id === 'st-reset') {
    if (!confirm('Clear every answer and start over?')) return;
    S = JSON.parse(JSON.stringify(ST_DEFAULT)); stRefImg = ''; stSave(); renderStudio(); return;
  } else if (t.id === 'st-ref-clear') { stRefImg = ''; S.palette = []; S.refUse = []; $('#st-ref-host').innerHTML = stRefHTML(); }
  else return;
  stSave(); stRenderOut();
});
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.in; if (!k || !$('#view-studio').contains(e.target)) return;
  S[k] = e.target.value; stSave(); stRenderOut();
});
document.addEventListener('change', e => {
  const t = e.target; if (!$('#view-studio') || !$('#view-studio').contains(t)) return;
  if (t.dataset.sel === 'country') {
    S.country = t.value; S.city = (ST_COUNTRY[S.country] || [])[0] || ''; $('#st-city').innerHTML = stCityHTML();
  } else if (t.dataset.rule) {
    S.rules[t.dataset.rule] = t.checked; S.rules[t.dataset.rule + 'Touched'] = true;
  } else if (t.id === 'st-dirpal') S.useDirPal = t.checked;
  else if (t.id === 'st-file') { stLoadFile(t.files[0]); return; }
  else return;
  stSave(); stRenderOut();
});
['dragover', 'drop'].forEach(ev => document.addEventListener(ev, e => {
  const drop = e.target.closest && e.target.closest('#st-drop'); if (!drop) return;
  e.preventDefault();
  if (ev === 'drop') stLoadFile(e.dataTransfer.files[0]);
}));
