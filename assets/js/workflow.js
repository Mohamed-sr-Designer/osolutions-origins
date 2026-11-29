/* ============================================================
   AI WORKFLOW: Magnific + Claude + prompt engineering.
   Content from the Magnific Spaces Academy and Prompt Atlas decks.
   Credit prices are as noted in those decks; always check the price arrow.
   ============================================================ */
const WF_SKILL = `---
name: client-lifestyle
description: Rules for one client's posts and videos
---
Men: white thobe, red-and-white shemagh, black agal.
Saudis are owners, clients and doctors. No manual labour.
No plants. No golden hour. No landmarks.
Natural matte faces. Neutral daylight.
Arabic writing: right to left, pen ON the paper.
Posts 1080x1350. Ads 9:16, 480p, 4 s.`;

const WF_PROMPT = `ONLY ONE PERSON. An ordinary Saudi man in his 40s, white thobe, red-and-white shemagh, sits by a large office window.
Camera: medium close-up, 50mm, eye level.
Light: soft neutral daylight from the left, on his face first.
Rules: light, real not perfect, clothing, never list.
Avoid: smooth plastic skin, CGI, over-retouched, flat lighting, extra fingers, readable text, plants, golden light, landmarks.`;

const WF_REQUEST = `Cut a 20-second 9:16 reel from footage/booth.
Reference: [link]. Copy the pace and type, not the colours.
Hook in 3 seconds. Outro: the approved file.
No flash cuts. No whoosh sounds.
Show me a storyboard first.
Magnific only for a missing shot. Show the cost first.`;

const WF = [
  {
    id: 'setup', n: '01', title: 'Set up Claude and Magnific', sub: 'Connect the two once. After that Claude can open your Spaces, check prices and run nodes, only when you say go.',
    lessons: [
      { t: 'Open Settings', p: 'Install Claude from claude.ai/download and sign in. Click your name at the bottom left, then <b>Settings</b>, then <b>Plugins</b>. That page is where connectors and skills live.' },
      { t: 'Add a custom connector', p: 'On the Plugins page click <b>Add</b>, then <b>Add custom connector</b>.' },
      { t: 'Paste the Magnific link', p: 'Name it <b>Magnific</b>. For the MCP server URL, copy the exact link from <b>magnific.com/mcp</b> (it uses mcp.magnific.com). Continue, sign in to Magnific with the team account and allow it.', note: 'MCP is the cable between Claude and Magnific.' },
      { t: 'Test the connection', p: 'Ask Claude: <i>“List my Magnific Spaces.”</i> If they show up, you are ready. In Claude Code you can also check it under <code>/mcp</code>.' },
      { t: 'Teach Claude your rules once', p: 'A Skill is one file, <code>SKILL.md</code>. Upload it from Plugins, then Skills. Every mistake you catch becomes one line in it, so it does not come back. Fewer wasted runs, fewer credits.', code: WF_SKILL, codeLabel: 'Example SKILL.md' },
      { t: 'Brief in seven lines', p: 'Same order, every request. Nothing forgotten, nothing guessed.', list: ['Client', 'Goal', 'Message, one sentence per piece', 'Look', 'Never', 'Output sizes', 'Budget, with a price check first'], note: 'Client copy stays exactly as written. AI makes the picture, the designer sets the text.' }
    ]
  },
  {
    id: 'space', n: '02', title: 'Inside a Magnific Space', sub: 'A Space is a board of nodes and wires. Build it once per campaign and reuse it.',
    lessons: [
      { t: 'One Space per campaign', p: 'On magnific.com the plus creates, the Spaces icon opens your boards. Name each Space clearly: client, month, purpose.' },
      { t: 'Nodes and wires', p: 'Input, text, generator, result. A wire carries information. If the product is not wired in, the model never sees it.', list: ['List: many product photos', 'Text: one shared brief', 'Image Generator: new images', 'Image Editor: fix or change an image', 'Image Upscaler: last step only', 'Video Generator: new clips', 'Video Combiner: join clips', 'Color Match: grade to a reference, free'] },
      { t: 'Panels read left to right', p: 'Start here, direction, new pieces, check and fix, storyboard and video. Colour and number every panel so anyone can open the board and follow it.' },
      { t: 'One direction feeds every piece', p: 'Two text nodes wired into every generator: <b>Master Direction</b> is what we want, <b>Never List</b> is what we refuse. Change the look of the whole month in one place.' },
      { t: 'The model decides the result', p: '<b>Nano Banana 2.1</b> for real people and matte skin, about 65 credits at 2K. <b>GPT 2.6</b> for text and edits, but faces can look glossy. Click the model name on a generator to switch.' },
      { t: 'See the price, then run', p: 'The arrow next to Run shows the cost before anything is spent. Pick <b>This node</b> only. Never run the whole board by accident.', list: ['This node: retry one result', 'From here on: after a change', 'Everything: pays for it all again'] },
      { t: 'New angle, same people', p: 'Rotate, tilt and zoom an approved image for about 80 credits, cheaper than a new shoot. From above feels small and sweet. From below and close feels strong.' },
      { t: 'Move the light', p: 'Relight is good for direction and weak for colour. Big mood changes go in the prompt. Soft and subtle looks more expensive.' },
      { t: 'Fix only the mistake', p: 'Wire in the image and write only the change, plus <i>“keep everything else identical.”</i> One fix is about 80 credits.', note: 'Every AI edit redraws the whole picture. Check the whole image again after a fix.' },
      { t: 'Storyboard before video', p: 'Wire images into the Assistant node, pick Claude, and it writes each shot. Plan in text for free. A six-panel pencil sheet costs about 50.' },
      { t: 'Image in, video out', p: 'Use the approved frame as the first frame. The prompt only says what moves and when. One 4 second clip at 480p is about 800 credits, so decide the format before any video.', note: 'Ads are 9:16. Making 4:3 clips first and remaking them cost one team 2,000 credits.' }
    ]
  },
  {
    id: 'prompt', n: '03', title: 'Prompt engineering', sub: 'How to write prompts that look like real photos, not ads.',
    lessons: [
      { t: 'Real, not perfect', p: 'People are not perfect, so never ask for perfect. Correct details, ordinary people. If it looks like an ad, it failed.', two: [['Never write', 'perfect · flawless · beautiful · stunning · gorgeous · smooth skin · ultra-detailed · 8K · masterpiece'], ['Write instead', 'real · ordinary · everyday · candid · natural · un-retouched · a tired eye · uneven brows · a crease in the thobe']] },
      { t: 'The prompt order', p: 'Brief first, rules after, negatives last.', list: ['The shot: who, what, where. Write ONLY ONE PERSON when you mean it.', 'Camera: shot size, lens, angle.', 'Light: where it comes from.', 'Rules: the realism rules you need.', 'Negatives: what to avoid.'], code: WF_PROMPT, codeLabel: 'A prompt that worked' },
      { t: 'Wire order matters', p: 'With the rules wired first, the model lost the scene. With the brief first, it kept one woman and the pen on the paper. Same model, same rules. Too many rules on top bury the shot.' },
      { t: 'Say where the light comes from', p: 'It is the fastest way to stop an image looking generated. One main source, a window or an open door, neutral daylight, morning or midday.' },
      { t: 'Four words for the camera', p: 'One from each box gives the model a real camera position.', list: ['Shot size: close-up, medium shot, full body, wide shot', 'Lens: 24mm wide, 35mm documentary, 50mm natural, 85mm portrait', 'Focus: shallow depth of field, f/4, f/8 deep focus', 'Angle: eye level, low angle, high angle, top-down'] },
      { t: 'Brand colour through objects', p: 'Show the brand colour through one or two real objects, not through coloured light. One focal point per design, and add the type yourself in the brand font.' },
      { t: 'Switch the model, not the prompt', p: 'A small break: fix it. A broken face: delete it and remake it with another model. GPT gave a glossy face; Nano Banana gave a real one at half the price.' },
      { t: 'Every break becomes a rule', p: 'Keep a list of what you caught, fix each one with one small node, and add it to the Never List so it does not come back.' },
      { t: 'Check small print letter by letter', p: 'No model gets product text right every time. Check it letter by letter and fix product text in Photoshop.' },
      { t: 'The method', p: '<b>Test one. Check it. Fix small. Then run.</b> Stay cheap until the image is approved.', list: ['Think: brief and prompt, 0 credits', 'Test: 1K Low, about 15', 'Refine: 1K High, about 95', 'Finish: 2K High, about 175, once'] }
    ]
  },
  {
    id: 'claude', n: '04', title: 'Claude Code for video', sub: 'Editing with Claude, with Magnific only for the shot you are missing.',
    lessons: [
      { t: 'The process', p: 'Nothing renders in full before the storyboard is approved.', list: ['Brief and reference', 'Storyboard, approved by the lead', 'Edit: Claude cuts and builds', 'Missing shot: Magnific, cost first', 'Review on a phone, one round', 'Export: outro and sizes'] },
      { t: 'Which model for which job', p: 'Start with <b>Sonnet 5.5</b> for daily work: cut-downs, versions, resizes, captions and outros. Switch to <b>Opus 5.5</b> when the direction is not clear: new concepts, storyboards and tricky fixes.' },
      { t: 'An example request', p: 'Short, specific and in order.', code: WF_REQUEST, codeLabel: 'Request' }
    ]
  }
];

function renderWorkflow() {
  const total = WF.reduce((s, m) => s + m.lessons.length, 0);
  $('#view-workflow').innerHTML = `
  <div class="wrap">
    <div class="wf-hero">
      <p class="eyebrow">Course · AI workflow</p>
      <h1 class="h-xl">Magnific, Claude and the art of the prompt.</h1>
      <p class="lede mt-s">${WF.length} modules, ${total} short lessons. Set up the tools once, learn the board, then write prompts that look like real photographs.</p>
      <div class="wf-chips">${WF.map(m => `<a href="#workflow" data-wfjump="${m.id}" class="wf-chip"><b>${m.n}</b>${esc(m.title)}</a>`).join('')}</div>
    </div>
    <div class="wf-grid">
      <nav class="wf-toc" aria-label="Modules">
        ${WF.map(m => `<a href="#workflow" data-wfjump="${m.id}"><span>${m.n}</span>${esc(m.title)}<em>${m.lessons.length}</em></a>`).join('')}
        <a href="#studio" class="wf-toc__cta">Open the Prompt Studio →</a>
      </nav>
      <div class="wf-body">
        ${WF.map(m => `
          <section class="wf-mod" id="wf-${m.id}">
            <div class="wf-mod__head"><span class="wf-mod__n">Module ${m.n}</span><h2 class="h-l">${esc(m.title)}</h2><p class="lede small mt-s">${esc(m.sub)}</p></div>
            <ol class="wf-lessons">
              ${m.lessons.map((l, i) => `
                <li class="wf-lesson">
                  <div class="wf-lesson__n">${m.n}.${String(i + 1).padStart(2, '0')}</div>
                  <div class="wf-lesson__b">
                    <h3>${esc(l.t)}</h3>
                    <p>${l.p}</p>
                    ${l.list ? `<ul>${l.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
                    ${l.two ? `<div class="wf-two">${l.two.map(([h, x], k) => `<div class="wf-two__c ${k ? 'is-yes' : 'is-no'}"><b>${esc(h)}</b><p>${esc(x)}</p></div>`).join('')}</div>` : ''}
                    ${l.code ? `<div class="wf-code"><div class="wf-code__top"><span>${esc(l.codeLabel || 'Code')}</span><button class="st-copy" data-wfcopy="${esc(l.code)}">Copy</button></div><pre>${esc(l.code)}</pre></div>` : ''}
                    ${l.note ? `<p class="wf-note">${esc(l.note)}</p>` : ''}
                  </div>
                </li>`).join('')}
            </ol>
          </section>`).join('')}
        <p class="wf-foot">Credit numbers are the ones noted when these lessons were written. Prices change, so always read the price arrow before you run.</p>
      </div>
    </div>
  </div>`;
}
document.addEventListener('click', e => {
  const j = e.target.closest('[data-wfjump]');
  if (j) { e.preventDefault(); const el = $('#wf-' + j.dataset.wfjump); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  const c = e.target.closest('[data-wfcopy]');
  if (c) { const t = c.dataset.wfcopy; const done = () => toast('Copied'); navigator.clipboard ? navigator.clipboard.writeText(t).then(done, done) : done(); }
});
