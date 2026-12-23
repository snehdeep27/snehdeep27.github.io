const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Runs fn once, when el is first well inside the window. */
function onView(el, fn) {
  const seen = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { seen.disconnect(); fn(); }
  }, { rootMargin: '0px 0px -30% 0px' });
  seen.observe(el);
}

/* ── Portrait drawn in words ───────────────────────────────────────────── */
{
  const WORDS = 'PYTHON TYPESCRIPT LLM AGENTS RAG EVALUATION FASTAPI ANGULAR REACT NEXT.JS AZURE AWS TERRAFORM DOCKER MCP VECTOR STORES TOOL CALLING POSTGRESQL .NET NODE.JS DJANGO CI/CD GITFLOW CONTEXT ENGINEERING ';
  const box = $('portrait');
  const canvas = document.createElement('canvas');
  const { cols, rows, cells } = window.PORTRAIT;
  let drawn = 0;

  const draw = () => {
    const size = Math.round(box.clientWidth * Math.min(devicePixelRatio || 1, 2));
    if (!size || size === drawn) return;
    drawn = canvas.width = canvas.height = size;
    const pen = canvas.getContext('2d');
    const w = size / cols, h = size / rows;
    pen.fillStyle = '#060607';
    pen.fillRect(0, 0, size, size);
    pen.fillStyle = '#fff';
    pen.font = `700 ${h * 0.98}px Archivo, Arial, sans-serif`;
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    for (let i = 0; i < cells.length; i++) {
      const light = parseInt(cells[i], 36);
      if (light < 2) continue;
      pen.globalAlpha = Math.min(1, light / 31);
      pen.fillText(WORDS[i % WORDS.length], (i % cols + 0.5) * w, (Math.floor(i / cols) + 0.5) * h);
    }
  };

  const start = () => {
    draw();
    canvas.setAttribute('aria-hidden', 'true');
    canvas.className = calm ? 'lens' : 'sweep';
    box.append(canvas);
    box.classList.add('ready');
    canvas.addEventListener('animationend', () => { canvas.className = 'lens'; });
    new ResizeObserver(draw).observe(box);

    const hero = $('hero');
    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || !canvas.classList.contains('lens')) return;
      const r = box.getBoundingClientRect();
      canvas.style.setProperty('--x', `${e.clientX - r.left}px`);
      canvas.style.setProperty('--y', `${e.clientY - r.top}px`);
      canvas.classList.add('on');
    });
    hero.addEventListener('pointerleave', () => canvas.classList.remove('on'));
  };

  // Wait briefly for the web font so the letters match the page.
  const font = document.fonts ? document.fonts.load('700 12px Archivo') : Promise.resolve();
  Promise.race([font, new Promise((r) => setTimeout(r, 900))]).then(start, start);
}

/* ── Contract review illustration ──────────────────────────────────────── */
{
  // Clauses are invented for this page. In text, [cut|add] marks the risky words and the safer ones.
  const CLAUSES = [
    { name: '4.2 Payment.', concept: 'Payment timing', level: 'High risk', title: 'Slow payment',
      text: 'The Owner shall pay each approved invoice within [ninety (90)|thirty (30)] days after receipt.',
      why: 'The contractor carries three months of cost before being paid.', state: 'accepted' },
    { name: '6.1 Delay.', concept: 'Delay remedies', level: 'Medium risk', title: 'No payment for owner delays',
      text: "If the Contractor is delayed [for any reason|for reasons outside the Owner's control], its sole remedy is an extension of time.",
      why: 'More time is the only relief, even when the owner causes the delay.' },
    { name: '8.3 Indemnity.', concept: 'Indemnification', level: 'High risk', title: 'Liability without fault',
      text: "The Contractor shall indemnify the Owner against all claims arising from the Work, [regardless of fault|to the extent caused by the Contractor's negligence].",
      why: "The contractor would also cover losses caused by the owner's own mistakes." },
    { name: '11.1 Insurance.', concept: 'Insurance',
      text: 'The Contractor shall maintain general liability insurance for the duration of the Work.' },
  ];
  const demo = $('demo'), sheet = $('sheet');
  let timer;

  const body = (c) => c.text.replace(/\[(.+?)\|(.+?)\]/, (_, cut, add) =>
    c.state === 'accepted' ? `<del>${cut}</del><wbr><ins>${add}</ins>` : `<mark>${cut}</mark>`);

  const actions = (c, i) => c.state
    ? `<em>${c.state === 'accepted' ? 'Edit accepted' : 'Dismissed'}</em><button type="button" class="undo" id="undo-${i}" data-i="${i}" data-to="">Undo</button>`
    : `<button type="button" id="accept-${i}" data-i="${i}" data-to="accepted">Accept edit</button><button type="button" id="dismiss-${i}" data-i="${i}" data-to="dismissed">Dismiss</button>`;

  const render = () => {
    sheet.innerHTML = CLAUSES.map((c, i) => `
      <div class="clause ${c.level ? 'risky' : ''} ${c.state || ''}">
        <div><span class="concept">${c.concept}</span><p class="text"><b>${c.name}</b> ${body(c)}</p></div>
        ${c.level
          ? `<div class="finding"><strong><span class="level">${c.level}:</span> ${c.title}</strong>${c.why}${c.state ? '' : `<span class="suggest">Suggested: <ins>${c.text.match(/\|(.+?)\]/)[1]}</ins></span>`}<div class="act">${actions(c, i)}</div></div>`
          : '<div class="finding clear">No risk found.</div>'}
      </div>`).join('');
  };

  const stage = (n) => {
    demo.dataset.stage = n;
    for (const b of demo.querySelectorAll('[data-step]')) {
      b.classList.toggle('done', +b.dataset.step <= n);
      b.setAttribute('aria-pressed', +b.dataset.step === n);
    }
  };

  demo.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    clearTimeout(timer);
    if (b.dataset.step) return stage(+b.dataset.step);
    const i = +b.dataset.i;
    CLAUSES[i].state = b.dataset.to;
    render();
    $(b.dataset.to ? `undo-${i}` : `accept-${i}`).focus({ preventScroll: true });
  });

  render();
  stage(4);
  if (!calm) onView(sheet, () => {
    const play = (n) => { stage(n); if (n < 4) timer = setTimeout(play, 1200, n + 1); };
    play(1);
  });
}

/* ── System prompt, v1 against v2 ──────────────────────────────────────── */
{
  const box = $('tokens');
  $('cells').innerHTML = Array.from({ length: 370 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
  const show = (v) => {
    box.dataset.v = v;
    for (const b of box.querySelectorAll('[data-ver]')) b.setAttribute('aria-pressed', b.dataset.ver === v);
  };
  let timer;
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ver]');
    if (b) { clearTimeout(timer); show(b.dataset.ver); }
  });
  show('2');
  if (!calm) onView(box, () => { show('1'); timer = setTimeout(show, 1700, '2'); });
}

/* ── Current section in the top bar ────────────────────────────────────── */
{
  const links = [...document.querySelectorAll('.bar nav a')];
  const parts = ['work', 'experience', 'skills', 'contact'];
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      for (const a of links) {
        if (a.hash === `#${e.target.id}`) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-45% 0px -54% 0px' });
  for (const id of ['hero', ...parts]) spy.observe($(id));
}

/* ── Work rows ─────────────────────────────────────────────────────────── */
{
  // The button at the end of a long panel closes it and returns to its row.
  for (const b of document.querySelectorAll('.close')) b.addEventListener('click', () => {
    const item = b.closest('details'), row = item.querySelector('summary');
    row.scrollIntoView({ behavior: 'instant', block: 'start' });
    item.open = false;
    row.focus({ preventScroll: true });
  });
  // A link such as #catina opens that project.
  const openLinked = () => {
    const item = location.hash.length > 1 && $(location.hash.slice(1));
    if (item && item.matches('details')) { item.open = true; item.scrollIntoView(); }
  };
  addEventListener('hashchange', openLinked);
  openLinked();
}

/* ── Parts of the page ease in as they arrive, once ───────────────────── */
if (!calm) {
  const GROUPS = {
    rise: '.work h2, #experience h2, #skills h2, .skills > div, .schools li, .contact h2, .mail, .contact .actions',
    ruled: '.row, .jobs > li',
  };
  // The tall top margin counts anything already scrolled past as arrived.
  const arrive = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, n) => {
      e.target.style.setProperty('--d', `${Math.min(n, 5) * 80}ms`);
      e.target.classList.remove('wait');
      arrive.unobserve(e.target);
    });
  }, { rootMargin: '100000px 0px -8% 0px' });

  for (const [kind, parts] of Object.entries(GROUPS)) {
    for (const el of document.querySelectorAll(parts)) {
      if (el.getBoundingClientRect().top < innerHeight) continue;
      el.classList.add(kind, 'wait');
      arrive.observe(el);
    }
  }
}

/* ── Copy email ────────────────────────────────────────────────────────── */
{
  const button = $('copy');
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('mail').textContent);
      button.textContent = 'Copied';
    } catch {
      getSelection().selectAllChildren($('mail'));
      button.textContent = 'Selected, now copy it';
    }
    setTimeout(() => { button.textContent = 'Copy email'; }, 2200);
  });
}
