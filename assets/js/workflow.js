/* ============================================================
   AI WORKFLOW: Magnific + Claude + prompt engineering.
   Short lessons with screenshots from the Magnific Spaces Academy deck.
   Credit prices are the ones noted in that deck; always check the price arrow.
   ============================================================ */
const WI = 'assets/img/workflow/', SI = 'assets/img/studio/';
const WF_SKILL = `---
name: client-lifestyle
description: Rules for one client's posts and videos
---
Men: white thobe, red-and-white shemagh, black agal.
No plants. No golden hour. No landmarks.
Natural matte faces. Neutral daylight.
Arabic writing: right to left, pen ON the paper.
Posts 1080x1350. Ads 9:16, 480p, 4 s.`;
const WF_PROMPT = `ONLY ONE PERSON. An ordinary Saudi man in his 40s, white thobe, red-and-white shemagh, sits by a large office window.
Camera: medium close-up, 50mm, eye level.
Light: soft neutral daylight from the left, on his face first.
Rules: light, real not perfect, clothing, never list.
Avoid: smooth plastic skin, CGI, over-retouched, extra fingers, readable text, plants, golden light.`;
const WF_REQUEST = `Cut a 20-second 9:16 reel from footage/booth.
Reference: [link]. Copy the pace and type, not the colours.
Hook in 3 seconds. No flash cuts. No whoosh sounds.
Show me a storyboard first.
Magnific only for a missing shot. Show the cost first.`;

const WF = [
  {
    id: 'setup', n: '01', title: 'Set up', sub: 'Connect Claude and Magnific once.',
    lessons: [
      { t: 'Open Settings', p: 'Install Claude, sign in, click your name, then Settings and Plugins.', img: 's_settings' },
      { t: 'Add a connector', p: 'On Plugins: Add, then Add custom connector.', img: 's_add' },
      { t: 'Paste the Magnific link', p: 'Name it Magnific. Paste the link from magnific.com/mcp, sign in and allow.', img: 's_connector' },
      { t: 'Test it', p: 'Ask Claude: “List my Magnific Spaces.” If they show, you are ready.', img: 's_connected' },
      { t: 'Teach your rules once', p: 'Write your rules in one SKILL.md file and upload it under Skills. Every mistake becomes one line.', code: WF_SKILL },
      { t: 'Brief in seven lines', p: 'Client, goal, message, look, never, output, budget. Same order every time.', list: ['Client copy stays as written', 'AI makes the picture, you set the text'] }
    ]
  },
  {
    id: 'space', n: '02', title: 'The Space', sub: 'Build the board once, reuse it all month.',
    lessons: [
      { t: 'One Space per campaign', p: 'Name it: client, month, purpose.', img: 'm_home' },
      { t: 'Nodes and wires', p: 'A wire carries information. Not wired in, not seen.', img: 'm_nodes' },
      { t: 'Panels left to right', p: 'Number and colour every panel so anyone can follow.', img: 'g_board' },
      { t: 'One direction for all', p: 'Master Direction and Never List, wired into every generator.', img: 'g_direction' },
      { t: 'Pick the model', p: 'Nano Banana for real people. GPT for text and edits.', img: 'g_models' },
      { t: 'Price first, then run', p: 'Check the arrow next to Run. Use “This node” only.', img: 'g_price' },
      { t: 'New angle, same people', p: 'Rotate an approved image. About 80 credits, cheaper than a reshoot.', img: 'm_angle' },
      { t: 'Move the light', p: 'Good for direction, weak for colour.', img: 'm_light' },
      { t: 'Fix only the mistake', p: 'Write the change plus “keep everything else identical”. Then check the whole image.', img: 'g_fix' },
      { t: 'Storyboard before video', p: 'Let Claude write the shots first. Video is the expensive part.', img: 'm_story' },
      { t: 'Image in, video out', p: 'Approved frame first. Prompt only the motion. Decide 9:16 before you run.', img: 'g_video' }
    ]
  },
  {
    id: 'prompt', n: '03', title: 'Prompting', sub: 'Prompts that look like photos, not ads.',
    lessons: [
      { t: 'Real, not perfect', p: 'Never write perfect, flawless or 8K. Write real, ordinary, candid.', imgS: 'rule/face.jpg' },
      { t: 'The order', p: 'The shot, camera, light, rules, negatives. Brief first, rules after.', imgS: 'rule/light.jpg', code: WF_PROMPT },
      { t: 'Wire order matters', p: 'Rules first lost the scene. Brief first kept it.', img: 'c_order' },
      { t: 'Say where the light comes from', p: 'One window, neutral daylight, morning or midday.', imgS: 'term/window-light.jpg' },
      { t: 'Four camera words', p: 'Shot size, lens, focus, angle. One from each.', imgS: 'term/eye-level.jpg' },
      { t: 'Switch the model, not the prompt', p: 'A broken face: remake it with another model.', img: 'c_switch' },
      { t: 'Test one, then run', p: 'Stay cheap until it is approved.', list: ['Test: 1K Low, about 15', 'Refine: 1K High, about 95', 'Finish: 2K High, about 175, once'] }
    ]
  },
  {
    id: 'claude', n: '04', title: 'Claude for video', sub: 'Edit with Claude. Magnific only for the missing shot.',
    lessons: [
      { t: 'The process', p: 'Nothing renders before the storyboard is approved.', list: ['Brief and reference', 'Storyboard, approved', 'Claude edits', 'Missing shot: Magnific, cost first', 'Review on a phone', 'Export sizes'] },
      { t: 'Which model', p: 'Sonnet 5.5 for daily cuts and resizes. Opus 5.5 when the direction is not clear.' },
      { t: 'An example request', p: 'Short, specific and in order.', code: WF_REQUEST }
    ]
  }
];
let wfMod = 'setup';

function wfCard(l, i, m) {
  const src = l.img ? WI + l.img + '.jpg' : l.imgS ? SI + l.imgS : '';
  return `<article class="wf-card ${src ? '' : 'wf-card--text'}">
    ${src ? `<button type="button" class="wf-card__img" data-zoom="${src}" aria-label="Enlarge"><img src="${src}" alt="" loading="lazy"></button>` : `<div class="wf-card__num">${m.n}.${i + 1}</div>`}
    <div class="wf-card__b">
      ${src ? `<span class="wf-card__n">${m.n}.${i + 1}</span>` : ''}
      <h3>${esc(l.t)}</h3>
      <p>${esc(l.p)}</p>
      ${l.list ? `<ul>${l.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${l.code ? `<details class="wf-ex"><summary>Show the example</summary><div class="wf-code"><button class="st-copy" data-wfcopy="${esc(l.code)}">Copy</button><pre>${esc(l.code)}</pre></div></details>` : ''}
    </div>
  </article>`;
}
function renderWorkflow() {
  const m = WF.find(x => x.id === wfMod) || WF[0];
  $('#view-workflow').innerHTML = `
  <div class="wrap">
    <div class="wf-top">
      <div><p class="eyebrow">Course · AI Workflow</p><h1 class="h-l">Magnific, Claude and the prompt.</h1></div>
      <a class="btn btn--ghost btn--small" href="#studio">Open the Prompt Studio →</a>
    </div>
    <div class="wf-tabs" role="tablist">${WF.map(x => `<button type="button" role="tab" class="wf-tab ${x.id === m.id ? 'is-on' : ''}" data-wfmod="${x.id}"><b>${x.n}</b><span>${esc(x.title)}</span><em>${x.lessons.length}</em></button>`).join('')}</div>
    <div class="wf-head"><h2>${esc(m.title)}</h2><p>${esc(m.sub)}</p></div>
    <div class="wf-cards">${m.lessons.map((l, i) => wfCard(l, i, m)).join('')}</div>
    <div class="wf-next">${WF.indexOf(m) < WF.length - 1 ? `<button class="btn" data-wfmod="${WF[WF.indexOf(m) + 1].id}">Next: ${esc(WF[WF.indexOf(m) + 1].title)} →</button>` : '<a class="btn" href="#studio">Now build a prompt →</a>'}</div>
    <p class="wf-foot">Credit numbers are the ones noted when these lessons were written. Always read the price arrow before you run.</p>
  </div>`;
}
document.addEventListener('click', e => {
  const tab = e.target.closest('[data-wfmod]');
  if (tab) { wfMod = tab.dataset.wfmod; renderWorkflow(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const z = e.target.closest('[data-zoom]');
  if (z) {
    const d = document.createElement('div'); d.className = 'wf-zoom';
    d.innerHTML = `<img src="${z.dataset.zoom}" alt="">`; d.addEventListener('click', () => d.remove());
    document.body.appendChild(d); return;
  }
  const c = e.target.closest('[data-wfcopy]');
  if (c) { const t = c.dataset.wfcopy, done = () => toast('Copied'); navigator.clipboard ? navigator.clipboard.writeText(t).then(done, done) : done(); }
});
