/* Itay Goldstein — site behaviour (version B: index list).
   Reads window.SITE (js/content.js) and window.ASSET_SIZES (js/manifest.js).
   On the live site the address is a clean path: /  (work), /about, /<project-id>.
   Anywhere else (a preview, a file) it falls back to the hash: #about, #<project-id>. */
{
  const S = window.SITE;
  const SZ = window.ASSET_SIZES || {};
  const main = document.getElementById('main');
  const root = document.documentElement;
  const top = document.getElementById('top');
  const peek = document.querySelector('.peek');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* clean paths on the real site; hashes elsewhere */
  const CLEAN = /(^|\.)itaygoldstein\.com$|\.netlify\.app$/.test(location.hostname);
  const href = id => CLEAN ? '/' + (id || '') : '#' + (id || '');
  const list = () => S.projects.filter(p => p.visible !== false).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  const isVideo = src => /\.(mp4|webm|mov)$/i.test(src || '');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ext = u => /^https?:/i.test(u) ? ' target="_blank" rel="noopener"' : '';
  /* a word that rolls: the second copy slides in, in the gradient */
  const roll = (t, href, cls = '', attrs = '') => `<a class="rl ${cls}" href="${esc(href)}"${ext(href)}${attrs}><span>${esc(t)}</span><span aria-hidden="true">${esc(t)}</span></a>`;
  /* a label over a value, each sliding up into place */
  const cell = (label, value, d, cls = '') => `<div class="${cls}"><span class="mk lbl"><span style="--d:${d}ms">${esc(label)}</span></span><span class="mk val"><span style="--d:${d + 60}ms">${esc(value)}</span></span></div>`;
  const darkInk = ink => { const m = (ink || '').match(/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i); if (!m) return false; const [r, g, b] = m.slice(1).map(h => parseInt(h, 16) / 255); return .2126 * r + .7152 * g + .0722 * b < .5; };

  /* ── chrome: menu and footer ─────────────────────────────────────────── */
  const email = (S.person.links.find(l => /^mailto:/.test(l.url)) || {}).url || `mailto:${S.person.email}`;
  document.querySelector('.nav').innerHTML = [
    roll('About', href('about'), '', ' data-route="about"')].join('');
  document.querySelector('.foot-copy').textContent = `© ${new Date().getFullYear()}. All rights reserved.`;
  document.querySelector('.foot-links').innerHTML = S.person.links.map(l => roll(l.label, l.url)).join('');

  /* header slides away while you scroll down, comes back when you scroll up */
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    top.classList.toggle('solid', y > 10);
    if (Math.abs(y - lastY) > 6) { top.classList.toggle('away', y > lastY && y > 140); lastY = y; }
  }, { passive: true });
  top.addEventListener('focusin', () => top.classList.remove('away'));

  /* ── routing ─────────────────────────────────────────────────────────── */
  function route() {
    const h = decodeURIComponent(CLEAN ? location.pathname.replace(/^\/+|\/+$/g, '') : location.hash.slice(1));
    if (h === 'about') return { view: 'about' };
    const p = list().find(x => x.id === h);
    return p ? { view: 'project', p } : { view: 'home' };
  }

  let current = null, first = true, homeY = 0, cleanup = [], ticket = 0;

  async function go() {
    const my = ++ticket;
    if (current && current.view === 'home') homeY = scrollY;
    if (first) { render(route()); first = false; return; }
    if (!reduce.matches) { main.classList.add('is-leaving'); await wait(300); }
    if (my !== ticket) return;
    render(route());
    main.classList.remove('is-leaving');
  }

  function render(r) {
    cleanup.forEach(f => f()); cleanup = [];
    current = r;
    const proj = r.view === 'project' ? r.p : null;
    document.body.dataset.view = r.view;
    /* a project can set its own page colours (bg / fg) */
    const tint = !!(proj && proj.bg);
    document.body.classList.toggle('dark', tint);
    root.style.setProperty('--page-bg', tint ? proj.bg : '#fff');
    root.style.setProperty('--page-fg', tint ? (proj.fg || '#fff') : '#000');
    document.querySelectorAll('.nav [data-route]').forEach(a => {
      const on = a.dataset.route === r.view;
      a.classList.toggle('is-on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    top.querySelector('.logo').classList.toggle('is-on', r.view === 'home');   /* the name lights up on the homepage */
    const n = S.person.name;
    document.title = r.view === 'home' ? n : r.view === 'about' ? `About — ${n}` : r.view === 'archive' ? `${S.extrasTitle || 'Archive'} — ${n}` : `${proj.title}, ${proj.category} — ${n}`;
    peek.innerHTML = '';

    if (r.view === 'home') renderHome();
    else if (r.view === 'about') renderAbout();
    else if (r.view === 'archive') renderArchive();
    else renderProject(proj);

    wireImages();
    wireVideos();
    top.classList.remove('away');
    if (r.view === 'home' && homeY) scrollTo(0, homeY); else scrollTo(0, 0);
    if (!first) main.focus({ preventScroll: true });
    requestAnimationFrame(() => main.classList.add('in-roll'));
    cursor.refresh();
  }

  /* ── homepage: the index ─────────────────────────────────────────────── */
  const rowHTML = (p, i, label = ['Project', 'Category', 'Year'], extra = '') => `<a class="row${darkInk(p.ink) ? ' dark' : ''}${p.gradient ? ' grad' : ''}${extra}" href="${esc(href(p.id))}" data-id="${esc(p.id)}" style="--c:${esc(p.gradient || p.color)};--ink:${esc(p.ink)}" aria-label="${esc(p.title)}, ${esc(p.category)}${p.year ? ', ' + esc(p.year) : ''}">
      <span class="fill" aria-hidden="true"></span>
      ${cell(label[0], p.title, 300 + i * 70)}${cell(label[1], p.category, 330 + i * 70)}${cell(label[2], p.year || '—', 360 + i * 70)}</a>`;

  function renderHome() {
    const ps = list(), I = S.intro || {};
    main.classList.remove('in-roll');
    main.innerHTML = `<h1 class="sr">${esc(S.person.name)}, work</h1>
      <p class="intro enter-i" style="--d:150ms">${esc(I.text || '')}${I.link ? ' ' + roll(I.link.label, I.link.url) : ''}</p>
      <nav class="rows" aria-label="Projects">${ps.map((p, i) => rowHTML(p, i)).join('')}</nav>`;
    wirePeek([...main.querySelectorAll('.row')]);
  }

  /* the cover follows the pointer over a row */
  function wirePeek(rows) {
    if (!fine.matches || !rows.length) return;
    peek.innerHTML = rows.map(r => {
      const p = list().find(x => x.id === r.dataset.id);
      if (p.previews?.length) return `<img src="${esc(p.previews[0])}" alt="" data-id="${esc(p.id)}" data-cycle="${esc(p.previews.join('|'))}" class="tall" decoding="async">`;
      return isVideo(p.preview)   /* a moving preview, if the project has one */
        ? `<video src="${esc(p.preview)}" poster="${esc(p.cover)}" data-id="${esc(p.id)}" muted loop playsinline preload="auto"></video>`
        : `<img src="${esc(p.cover)}" alt="" data-id="${esc(p.id)}" decoding="async">`;
    }).join('');
    const imgs = [...peek.children];
    imgs.forEach(im => im.dataset.cycle?.split('|').forEach(u => { new Image().src = u; }));   /* fetch the swapping pictures early so none flashes empty */
    let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty, raf = 0, on = null;
    const step = () => {
      x += (tx - x) * (reduce.matches ? 1 : .16); y += (ty - y) * (reduce.matches ? 1 : .16);
      peek.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(step) : 0;
    };
    const move = e => { tx = e.clientX; ty = e.clientY; if (!raf) raf = requestAnimationFrame(step); };
    const show = id => {
      on = id;
      imgs.forEach(im => {
        const hit = im.dataset.id === id;
        im.classList.toggle('on', hit);
        if (im.tagName === 'VIDEO') { if (hit) { im.currentTime = 0; im.play().catch(() => {}); } else im.pause(); }
        if (im.dataset.cycle) {   /* posters swap while hovered */
          clearInterval(im._t);
          const list = im.dataset.cycle.split('|');
          if (hit) { let k = 0; im.src = list[0]; im._t = setInterval(() => { k = (k + 1) % list.length; im.src = list[k]; }, reduce.matches ? 1400 : 650); }
        }
      });
    };
    rows.forEach(r => {
      r.addEventListener('mouseenter', e => { if (!on) { x = tx = e.clientX; y = ty = e.clientY; step(); } show(r.dataset.id); });
      r.addEventListener('mouseleave', () => show(null));
    });
    addEventListener('mousemove', move, { passive: true });
    cleanup.push(() => { removeEventListener('mousemove', move); cancelAnimationFrame(raf); imgs.forEach(im => clearInterval(im._t)); peek.innerHTML = ''; });
  }

  /* smaller works open large, one at a time */
  function lightbox(items, i) {
    const d = document.createElement('div');
    d.className = 'lb'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    const show = () => {
      const e = items[i];
      const pad = n => String(n).padStart(2, '0');
      d.innerHTML = `<button class="lb-x" type="button" aria-label="Close">Close</button>
        <div class="lb-media">${e.video ? `<video src="${esc(e.video)}" poster="${esc(e.videoPoster || e.src)}" controls playsinline loop aria-label="${esc(e.title || 'Video')}"></video>` : `<img src="${esc(e.src)}" alt="${esc(e.alt || e.title || '')}">`}</div>
        <div class="lb-info">
          <div class="lb-meta">
            <div class="lb-head"><div><span class="lbl">Title</span><h2 class="val">${esc(e.title || '')}</h2></div>${items.length > 1 ? `<div class="lb-count"><span class="lbl">No.</span><span class="val">${pad(i + 1)} / ${pad(items.length)}</span></div>` : ''}</div>
            ${[e.type, e.year].filter(Boolean).length ? `<div><span class="lbl">Details</span><span class="val">${[e.type, e.year].filter(Boolean).map(esc).join(' · ')}</span></div>` : ''}
          </div>
          ${e.text ? `<p class="lb-text">${esc(e.text)}</p>` : ''}
          ${items.length > 1 ? `<div class="lb-nav"><button class="lb-p" type="button">← Previous</button><button class="lb-n" type="button">Next →</button></div>` : ''}
        </div>`;
      d.querySelector('.lb-x').onclick = close;
      const p = d.querySelector('.lb-p'), n = d.querySelector('.lb-n');
      if (p) { p.onclick = () => { i = (i - 1 + items.length) % items.length; show(); }; n.onclick = () => { i = (i + 1) % items.length; show(); }; }
      const v = d.querySelector('video');   /* a clicked poster with a film plays at once, with sound if the browser allows */
      if (v) v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
      d.querySelector('.lb-x').focus();
    };
    const key = e => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') d.querySelector('.lb-n')?.click(); if (e.key === 'ArrowLeft') d.querySelector('.lb-p')?.click(); e.stopPropagation(); };
    function close() { removeEventListener('keydown', key, true); d.remove(); document.body.style.overflow = ''; }
    d.addEventListener('click', e => { if (e.target === d) close(); });
    addEventListener('keydown', key, true);
    document.body.appendChild(d); document.body.style.overflow = 'hidden'; show();
    cleanup.push(close);
  }

  /* cards that stick and stack as you scroll: the one underneath shrinks and fades into the page */
  function stackCards(thumbs, end) {
    let raf = 0;
    const top = () => parseFloat(getComputedStyle(thumbs[0]).top) || 48;
    const room = () => { if (end) end.style.minHeight = Math.max(innerHeight * .34, innerHeight - top() - thumbs[thumbs.length - 1].offsetHeight - 10) + 'px'; };
    function update() {
      raf = 0;
      const t0 = top(); let front = 0;
      thumbs.forEach((t, i) => {
        const next = thumbs[i + 1];
        const h = t.offsetHeight;
        let p = 0;
        if (next) p = clamp(1 - (next.getBoundingClientRect().top - t0) / h, 0, 1);
        t.style.transform = p && !reduce.matches ? `scale(${1 - 0.08 * p})` : '';
        t.querySelector('.veil').style.opacity = (0.55 * p).toFixed(3);
        if (t.getBoundingClientRect().top <= t0 + h * 0.5) front = i;
      });
      thumbs.forEach((t, i) => t.classList.toggle('front', i === front));
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    const rs = () => { room(); on(); };
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', rs);
    cleanup.push(() => { removeEventListener('scroll', on); removeEventListener('resize', rs); });
    room(); update();
  }

  /* ── project page: images on the left, the details stay put on the right ── */
  /* the two coloured buttons at the end of a project: previous on the left, next on the right */
  const pnBtn = (p, dir) => `<a class="pn-b ${dir}${p.gradient ? ' grad' : ''}" href="${esc(href(p.id))}" data-id="${esc(p.id)}" style="--c:${esc(p.gradient || p.color)};--ink:${esc(p.ink)}">
      <span class="lbl">${dir === 'next' ? 'Next project' : 'Previous project'}</span>
      <span class="pn-t"><span class="pn-a" aria-hidden="true">${dir === 'next' ? '→' : '←'}</span><span class="val">${esc(p.title)}</span></span>
      <span class="pn-m">${esc(p.category)}${p.year ? ' · ' + esc(p.year) : ''}</span></a>`;

  function renderProject(p) {
    const ps = list(), i = ps.indexOf(p);
    const prev = ps[(i - 1 + ps.length) % ps.length], next = ps[(i + 1) % ps.length];
    if (p.canvas) return renderCanvas(p, prev, next);
    const facts = (p.meta || []).filter(m => m[1] && m[0] !== 'Year');
    let firstImg = true;

    const item = (it, crop, ratio) => {
      if (it.page) {
        return `<div class="m pg" style="aspect-ratio:${esc(ratio || '3/4')}"><div class="pg-in">${it.page.map(t => `<p>${esc(t)}</p>`).join('')}${it.caption ? `<p class="pg-cap">${esc(it.caption)}</p>` : ''}</div></div>`;
      }
      if (it.missing) {
        return `<div class="m missing" style="aspect-ratio:${esc(it.ratio || ratio || '16/9')}"><div><b>Missing image</b>${esc(it.missing)}</div></div>`;
      }
      const sz = SZ[it.src];
      const ar = crop ? ratio : sz ? `${sz[0]}/${sz[1]}` : '';
      const st = ar || it.radius ? ` style="${ar ? `aspect-ratio:${esc(ar)};` : ''}${it.radius ? `border-radius:${esc(it.radius)};overflow:hidden` : ''}"` : '';   /* radius: rounds off a phone recording's corners */
      const pos = it.position ? ` style="object-position:${esc(it.position)}"` : '';
      const cls = `m${it.fit === 'contain' ? ' contain' : ''}`;
      if (isVideo(it.src)) {
        return `<div class="${cls}"${st}><video muted loop playsinline preload="none"${it.poster ? ` poster="${esc(it.poster)}"` : ''} aria-label="${esc(it.alt)}"${pos}><source src="${esc(it.src)}" type="video/mp4"></video></div>`;
      }
      const load = firstImg ? 'fetchpriority="high"' : 'loading="lazy"'; firstImg = false;
      const wh = sz ? ` width="${sz[0]}" height="${sz[1]}"` : '';
      return `<div class="${cls}"${st}><img src="${esc(it.src)}" alt="${esc(it.alt)}"${wh} ${load} decoding="async"${pos}></div>`;
    };

    const block = b => {
      if (b.type === 'media') {
        const crop = !!b.ratio;
        const w = b.width ? ` style="--mw:${esc(b.width)}${b.mwidth ? `;--mmw:${esc(b.mwidth)}` : ''}"` : '';   /* mwidth: its width on phones */
        return `<div class="media c${clamp(b.cols || 1, 1, 3)}${crop ? ' crop' : ''}${b.plain ? ' plain' : ''}${b.width ? ' narrow' : ''}"${w}>${(b.items || []).map(it => item(it, crop, b.ratio)).join('')}</div>`;
      }
      if (b.type === 'posters') {   /* every poster at once; a click opens it large with its line */
        return `<ul class="posters">${(b.items || []).map((it, k) => `<li><button type="button" class="po${it.video ? ' has-video' : ''}" data-k="${k}" aria-label="Open ${esc(it.title)}"><img src="${esc(it.thumb || it.src)}" alt="${esc(it.alt || it.title)}" loading="lazy" decoding="async"></button><p class="po-t">${esc(it.title)}</p></li>`).join('')}</ul>`;
      }
      if (b.type === 'sub') return `<h3 class="sub${b.arrow ? ' arrow' : ''}">${b.arrow ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v16M6 14l6 6 6-6"/></svg>' : ''}${esc(b.text)}</h3>`;   /* a small heading between images */
      if (b.type === 'pair') {   /* column widths follow each piece's proportions, so both come out the same height */
        const [iw, ih] = b.image.ratio || [1, 1], [fw, fh] = b.film.ratio || [9, 16];
        const img = `<div class="m" style="aspect-ratio:${iw}/${ih}"><img src="${esc(b.image.src)}" alt="${esc(b.image.alt || '')}" loading="lazy" decoding="async"></div>`;
        const film = block({ type: 'film', ...b.film, ratio: `${fw}/${fh}` });
        return b.filmFirst   /* filmFirst: true puts the film on the left */
          ? `<div class="pair" style="grid-template-columns:${fw / fh}fr ${iw / ih}fr">${film}${img}</div>`
          : `<div class="pair" style="grid-template-columns:${iw / ih}fr ${fw / fh}fr">${img}${film}</div>`;
      }
      if (b.type === 'film') {
        return `<figure class="film"${b.width ? ` style="width:${esc(b.width)};margin-inline:auto"` : ''}><div class="m" style="aspect-ratio:${esc(b.ratio || '16/9')}"><video controls muted loop playsinline preload="none"${b.poster ? ` poster="${esc(b.poster)}"` : ''} aria-label="${esc(b.title || 'Video')}"><source src="${esc(b.src)}" type="video/mp4"></video></div>
          <figcaption><span class="lbl">${esc(b.title || '')}</span><p>${esc(b.text || '')}</p></figcaption></figure>`;
      }
      if (b.type === 'sequence') {
        return `<figure class="seq"><div class="seq-in">${(b.items || []).map(it => item(it, false)).join('')}</div>${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ''}</figure>`;
      }
      if (b.type === 'duo') {
        const [x, y] = b.items || [];
        const h = (it, c) => it?.heading ? `<h3 class="duo-h ${c}">${esc(it.heading)}</h3>` : '';
        const im = (it, c) => it ? `<img class="duo-i ${c}"${it.focus ? ` style="--shift:${(50 - it.focus).toFixed(1)}%"` : ''} src="${esc(it.src)}" alt="${esc(it.alt)}" loading="lazy" decoding="async">` : '';
        return `<div class="duo">${h(x, 'a')}${h(y, 'b')}${im(x, 'a')}<span class="duo-arr" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>${im(y, 'b')}</div>`;
      }
      const lab = `<h2 class="lab">${esc(b.label || '')}</h2>`;
      if (b.type === 'flow') {
        const steps = b.steps || [];
        const fr = { screen: '2.1fr', form: '1.5fr', phone: '1fr' };
        const cols = steps.map(st => `minmax(0,${fr[st.shape] || '1fr'})`).join(' 56px ');
        const nodes = steps.map((st, i) => (i ? `<span class="con" style="--i:${i * 2 - 1};--p:${i * 2}" aria-hidden="true"><i></i><b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12h12M13 7l5 5-5 5"/></svg></b></span>` : '') +
          `<li class="node ${esc(st.shape || 'phone')}" style="--i:${i * 2};--p:${i * 2 + 1}"><span>${esc(st.title)}</span></li>`).join('');
        const notes = (b.notes || []).map((n, k) => `<p class="fnote" style="--i:${steps.length * 2 + k};--p:${n.from * 2 - 1} / ${n.to * 2}">${esc(n.text)}</p>`).join('');
        return `<section class="dia">${lab}<div class="flow-x"><ol class="flow" style="--cols:${cols}" aria-label="${esc(b.label || 'Flow')}">${nodes}${notes}</ol></div></section>`;
      }
      if (b.type === 'timeline') {
        const span = b.span || 8, pc = v => (v / span * 100).toFixed(3) + '%';
        const lines = Array.from({ length: span + 1 }, (_, k) => `<i style="left:${pc(k)}"></i>`).join('');
        const marks = (b.marks || []).map(m => `<span style="left:${pc(m[0])}">${esc(m[1])}</span>`).join('');
        const bars = (b.items || []).map((it, k) => `<li class="tl-row" style="--i:${k}"><div class="tl-bar" style="--l:${pc(it.from)};--w:${pc(it.to - it.from)}"><div class="tl-txt"><b>${esc(it.title)}</b><span>${esc(it.sub || '')}</span></div><em>${esc(it.dur || '')}</em></div><div class="tl-mini" aria-hidden="true"><i style="--l:${pc(it.from)};--w:${pc(it.to - it.from)}"></i></div></li>`).join('');
        return `<section class="dia">${lab}<div class="tl"><div class="tl-grid" aria-hidden="true">${lines}<div class="tl-marks">${marks}</div></div><ol class="tl-rows">${bars}</ol></div></section>`;
      }
      if (b.type === 'tree') {   /* sitemap: root, a row of sections, each with its pages listed under it */
        const node = c => {
          const o = typeof c === 'string' ? { title: c } : c;
          return `<li><span class="ia2-box">${esc(o.title)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span>${o.children?.length ? `<ul class="ia2-kids">${o.children.map(node).join('')}</ul>` : ''}</li>`;
        };
        const brs = b.branches || [];
        return `<section class="dia">${lab}<div class="ia2" style="--n:${brs.length}">
          <div class="ia2-root"><span>${esc(b.root || '')}</span></div>
          <ul class="ia2-cols">${brs.map((br, k) => `<li class="ia2-br${br.dashed ? ' dashed' : ''}" style="--i:${k}"><span class="ia2-box">${esc(br.title)}</span>${br.children?.length ? `<ul class="ia2-kids">${br.children.map(node).join('')}</ul>` : ''}</li>`).join('')}</ul></div></section>`;
      }
      if (b.type === 'persona') {
        const li = a => (a || []).map(t => `<li>${esc(t)}</li>`).join('');
        return `<section class="dia">${lab}<div class="persona">
          <div class="pe-ph"><img src="${esc(b.photo)}" alt="${esc(b.photoAlt || b.name)}" loading="lazy" decoding="async"></div>
          <div class="pe-info"><h3>${esc(b.name)}</h3><p class="pe-tags">${(b.tags || []).map(t => `<span>${esc(t)}</span>`).join('')}</p>
            <div class="pe-cols"><div><h4 class="lbl">Goals</h4><ul>${li(b.goals)}</ul></div><div><h4 class="lbl">Pain points</h4><ul>${li(b.pains)}</ul></div></div></div></div></section>`;
      }
      if (b.type === 'steps') {   /* images side by side with arrows between them */
        const arr = '<span class="st-arr" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M14 6l6 6-6 6"/></svg></span>';
        return `<div class="steps">${(b.items || []).map((it, k) => `${k ? arr : ''}<img src="${esc(it.src)}" alt="${esc(it.alt)}" loading="lazy" decoding="async">`).join('')}</div>`;
      }
      if (b.type === 'flows') {
        let k = 0;
        const arrow = '<span class="fl-arr" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v13M7 13l5 5 5-5"/></svg></span>';
        const cols = (b.items || []).map(f => `<div class="fl-col"><h3>${esc(f.title)}</h3><ol>${(f.steps || []).map((st, j) => `${j ? arrow.replace('class="fl-arr"', `class="fl-arr" style="--i:${k}"`) : ''}<li style="--i:${k++}">${esc(st)}</li>`).join('')}</ol></div>`).join('');
        return `<section class="dia">${lab}<div class="flows" style="--n:${(b.items || []).length}">${cols}</div></section>`;
      }
      if (b.type === 'table') {
        const n = (b.head || []).length;
        return `<section class="dia">${lab}<div class="jt" role="table" style="--n:${n}">
          <div class="jr jh" role="row"><span role="columnheader" aria-hidden="true"></span>${(b.head || []).map(h => `<span role="columnheader">${esc(h)}</span>`).join('')}</div>
          ${(b.rows || []).map((r, i) => `<div class="jr" role="row" style="--i:${i}"><span class="jn" role="cell">${i + 1}</span>${r.map(c => `<span role="cell">${esc(c)}</span>`).join('')}</div>`).join('')}
        </div></section>`;
      }
      if (b.type === 'stats') {
        return `<section class="txt">${lab}<div class="body stats">${(b.items || []).map(s => `<p class="stat"><b data-v="${esc(s[0])}">${esc(s[0])}</b><span>${esc(s[1])}</span></p>`).join('')}</div></section>`;
      }
      if (b.type === 'swatches') {
        return `<section class="txt">${lab}<div class="body"><div class="sw">${(b.items || []).map(c => `<div><i style="--c:${esc(c)}"></i><span>${esc(c)}</span></div>`).join('')}</div></div></section>`;
      }
      if (b.type === 'apps') {   /* a row of app icons, each with what it covers */
        return `<section class="txt">${lab}<div class="body">${b.lead ? `<p class="lead">${esc(b.lead)}</p>` : ''}${(b.body || []).map(t => `<p>${esc(t)}</p>`).join('')}
          <ul class="apps">${(b.items || []).map((it, k) => `<li style="--i:${k}"><img src="${esc(it.icon)}" alt="${esc(it.alt || '')}" loading="lazy" decoding="async"><span>${esc(it.text)}</span></li>`).join('')}</ul></div></section>`;
      }
      if (b.type === 'text') {
        return `<section class="txt">${lab}<div class="body">
          ${b.lead ? `<p class="lead">${esc(b.lead)}</p>` : ''}
          ${(b.body || []).map(t => `<p>${esc(t)}</p>`).join('')}
          ${b.list ? `<ul class="list">${b.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        </div></section>`;
      }
      return '';
    };

    main.classList.remove('in-roll');
    main.innerHTML = `<article class="proj" aria-labelledby="ptitle">
      <aside class="p-info">
        <div class="p-meta">
          ${cell('Category', p.category, 200)}${cell('Year', p.year || '—', 230, 'yr')}
          <div class="wide"><span class="mk lbl"><span style="--d:260ms">Project</span></span><h1 class="mk val" id="ptitle"><span style="--d:320ms">${esc(p.title)}</span></h1></div>
        </div>
        <div class="p-words enter-i" style="--d:420ms">
          ${p.summary ? `<p class="p-sum">${esc(p.summary)}</p>` : ''}
          ${p.intro ? `<p class="p-intro">${esc(p.intro)}</p>` : ''}
        </div>
        <div class="p-facts enter-i" style="--d:520ms">
          ${p.roles?.length ? `<div class="p-role" style="grid-column:1/-1"><span class="lbl">Role</span><span class="val">${esc(p.roles.join(', '))}</span></div>` : ''}
          ${facts.map(m => `<div><span class="lbl">${esc(m[0])}</span><span class="val">${esc(m[1])}</span></div>`).join('')}
        </div>
      </aside>
      <div class="p-main">${(p.blocks || []).map(block).join('')}</div>
    </article>
    ${ps.length > 1 ? `<nav class="pn" aria-label="Previous and next project">${pnBtn(prev, 'prev')}${pnBtn(next, 'next')}</nav>` : ''}
    <p class="pn-all"><a href="${href('')}">All projects</a></p>`;

    revealOnScroll([...main.querySelectorAll('.p-main > *')], 110, 200);
    playOnView([...main.querySelectorAll('.stats, .flow, .jt, .duo, .tl, .ia, .ia2, .flows')]);

    main.querySelectorAll('.seq-in').forEach(seq => {
      const cards = [...seq.children];
      cards.forEach(c => { const v = document.createElement('span'); v.className = 'veil'; c.appendChild(v); });
      if (cards.length > 1) stackCards(cards);
    });
    wirePeek([...main.querySelectorAll('.pn-b')]);
    (p.blocks || []).filter(b => b.type === 'posters').forEach((b, n) => {
      main.querySelectorAll('.posters')[n]?.querySelectorAll('.po').forEach(btn => btn.addEventListener('click', () => lightbox(b.items, +btn.dataset.k)));
    });

    const keys = e => {
      if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') nav(next.id);
      if (e.key === 'ArrowLeft') nav(prev.id);
    };
    addEventListener('keydown', keys);
    cleanup.push(() => removeEventListener('keydown', keys));
  }

  /* ── canvas page: works spread out on a big board you can drag and zoom, like Figma ── */
  function renderCanvas(p, prev, next) {
    const items = p.canvas.items || [], notes = p.canvas.notes || [];
    const pad2 = n => String(n).padStart(2, '0');
    const size = it => { const z = SZ[it.src]; return z ? it.w * z[1] / z[0] : it.w * 4 / 3; };
    /* a series (set) lies on the board as a small pile, cover on top; opened, it spreads into a grid */
    const PILE = [[0, 0, 0], [4, 14, -10], [-5, -12, 8], [7, 18, 12]];
    const stack = it => `<span class="cv-stack">${it.set.map((m, j) => { const [r, dx, dy] = PILE[j] || PILE[3];
      return `<img class="cv-si" style="--rot:${r}deg;--dx:${dx}px;--dy:${dy}px;z-index:${it.set.length - j};opacity:${j < 4 ? 1 : 0}" src="${esc(m.thumb || m.src)}" alt="${esc(m.alt || '')}" decoding="async" draggable="false">`; }).join('')}</span>`;
    document.body.classList.add('is-canvas');
    main.classList.remove('in-roll');
    main.innerHTML = `<section class="cv" aria-labelledby="ptitle">
      <div class="cv-world">
        ${notes.map(n => `<p class="cv-note" style="left:${n.x}px;top:${n.y}px;width:${n.w || 220}px;--r:${n.r || 0}deg">${esc(n.text)}</p>`).join('')}
        ${items.map((it, k) => `<button type="button" class="cv-w${it.video ? ' has-video' : ''}${it.set ? ' is-set' : ''}" data-k="${k}" style="left:${it.x}px;top:${it.y}px;width:${it.w}px;height:${size(it).toFixed(0)}px;--sw:${it.w}px;--sh:${size(it).toFixed(0)}px;--r:${it.r || 0}deg;--i:${k}" aria-label="Open ${esc(it.title)}">
          <span class="cv-name">${esc(it.title)}</span>${it.set ? stack(it) : `<img src="${esc(it.thumb || it.src)}" alt="${esc(it.alt || it.title)}" decoding="async" draggable="false">`}</button>`).join('')}
      </div>
      <div class="cv-head">
        <span class="mk lbl"><span style="--d:200ms">${esc(p.category)}</span></span>
        <h1 class="mk val" id="ptitle"><span style="--d:260ms">${esc(p.title)}</span></h1>
        <p class="cv-hint enter-i" style="--d:500ms">${fine.matches ? 'Drag to look around · Scroll to move, ⌘/Ctrl + scroll to zoom · Click a work to open it' : 'Drag to look around · Pinch to zoom · Tap a work to open it'}</p>
      </div>
      <div class="cv-zoom enter-i" style="--d:600ms"><button type="button" class="cv-out" aria-label="Zoom out">−</button><span class="cv-pct" aria-live="polite">100%</span><button type="button" class="cv-in" aria-label="Zoom in">+</button><button type="button" class="cv-fit">Fit</button></div>
      <aside class="cv-card" aria-live="polite" hidden></aside>
      <div class="cv-pn enter-i" style="--d:650ms">   <!-- the same buttons as at the end of every project -->
        <nav class="pn" aria-label="Previous and next project">${pnBtn(prev, 'prev')}${pnBtn(next, 'next')}</nav>
        <p class="pn-all"><a href="${href('')}">All projects</a></p>
      </div>
    </section>`;
    requestAnimationFrame(() => main.classList.add('in-roll'));
    wirePeek([...main.querySelectorAll('.cv .pn-b')]);

    const cv = main.querySelector('.cv'), world = cv.querySelector('.cv-world'), card = cv.querySelector('.cv-card');
    const ws = [...world.querySelectorAll('.cv-w')], pct = cv.querySelector('.cv-pct');
    const cam = { x: 0, y: 0, s: 1 };
    const MIN = .12, MAX = 3;
    let anim = 0, focus = -1;
    const apply = () => {
      world.style.transform = `translate3d(${cam.x.toFixed(2)}px,${cam.y.toFixed(2)}px,0) scale(${cam.s.toFixed(4)})`;
      const g = 26 * cam.s;   /* the dotted grid moves with the board */
      cv.style.backgroundSize = `${g}px ${g}px`;
      cv.style.backgroundPosition = `${cam.x.toFixed(1)}px ${cam.y.toFixed(1)}px`;
      pct.textContent = Math.round(cam.s * 100) + '%';
    };
    const stop = () => { cancelAnimationFrame(anim); anim = 0; };
    const fly = (t, ms = 900) => {   /* glide the camera to a new place */
      stop();
      if (reduce.matches) { Object.assign(cam, t); apply(); return; }
      const f = { ...cam }, t0 = performance.now();
      const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      const tick = now => {
        const k = ease(Math.min(1, (now - t0) / ms));
        cam.x = f.x + (t.x - f.x) * k; cam.y = f.y + (t.y - f.y) * k; cam.s = f.s + (t.s - f.s) * k;
        apply(); anim = k < 1 ? requestAnimationFrame(tick) : 0;
      };
      anim = requestAnimationFrame(tick);
    };
    const zoomAt = (s, px, py) => {   /* zoom keeping the point under the pointer still */
      s = clamp(s, MIN, MAX);
      cam.x = px - (px - cam.x) * s / cam.s; cam.y = py - (py - cam.y) * s / cam.s; cam.s = s; apply();
    };
    /* the free part of the screen, leaving room for the title, buttons and the open card */
    const pnH = () => cv.style.setProperty('--pnh', (cv.querySelector('.cv-pn').offsetHeight + 16) + 'px');
    pnH();
    const area = () => {
      const W = cv.clientWidth, H = cv.clientHeight, small = W < 760;
      const open = focus >= 0;
      if (small && open) return { l: 12, t: 74, r: W - 12, b: H - card.offsetHeight - 30 };   /* phone, a work open: use all the room above its card */
      const top = small ? 150 : 140, bottom = cv.querySelector('.cv-pn').offsetHeight + 30;
      const side = open && !small ? Math.min(400, W * .32) : 0;
      return { l: small ? 16 : 40, t: top, r: W - (small ? 16 : 40) - side, b: H - bottom };
    };
    const frame = (x0, y0, x1, y1, maxS = 1) => {
      const a = area(), s = clamp(Math.min((a.r - a.l) / (x1 - x0), (a.b - a.t) / (y1 - y0), maxS), MIN, MAX);
      return { s, x: (a.l + a.r) / 2 - (x0 + x1) / 2 * s, y: (a.t + a.b) / 2 - (y0 + y1) / 2 * s };
    };
    const bounds = () => {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      const add = (x, y, w, h) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y - 30); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); };
      items.forEach((it, k) => { const [x, y] = base(k); add(x, y, it.w, size(it)); });   /* where things rest, not where they are mid-move */
      world.querySelectorAll('.cv-note').forEach(el => add(el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight));
      return [x0, y0, x1, y1];
    };
    const fit = ms => fly(frame(...bounds(), 1), ms);

    const GAP = 24;
    const spread = (el, it) => {   /* lay a series out as a grid, centred where the pile was */
      const n = it.set.length, cols = it.cols || 4, rows = Math.ceil(n / cols);
      const at = j => [j % cols, Math.floor(j / cols)];
      const k = +el.dataset.k, [bx, by] = base(k), w = it.w, h = size(it);
      const W = cols * w + (cols - 1) * GAP, H = rows * h + (rows - 1) * GAP;
      const L = bx + w / 2 - W / 2, T = by + h / 2 - H / 2;
      Object.assign(el.style, { left: L + 'px', top: T + 'px', width: W + 'px', height: H + 'px' });
      el.classList.add('spread');
      el.querySelectorAll('.cv-si').forEach((im, j) => {
        const [c, r] = at(j);
        im.style.transform = `translate(${c * (w + GAP)}px, ${r * (h + GAP)}px)`;
        im.style.opacity = 1;
        const m = it.set[j];
        if (m.thumb && !im.dataset.full) { im.dataset.full = 1; const f = new Image(); f.src = m.src; f.decode().then(() => { im.src = m.src; }).catch(() => {}); }
      });
      return [L, T, W, H];
    };
    const unspread = (el, it) => {
      if (!el.classList.contains('spread')) return;
      const [bx, by] = base(+el.dataset.k);
      Object.assign(el.style, { left: bx + 'px', top: by + 'px', width: it.w + 'px', height: size(it).toFixed(0) + 'px' });
      el.classList.remove('spread');
      el.querySelectorAll('.cv-si').forEach((im, j) => { im.style.transform = ''; im.style.opacity = j < 4 ? 1 : 0; });
    };
    const unfilm = (w, j) => {
      if (items[j].set) unspread(w, items[j]); const v = w.querySelector('video'); if (v) { v.pause(); v.remove(); w.style.height = size(items[j]).toFixed(0) + 'px'; } };
    const cardHTML = (it, k) => `<button class="cv-x" type="button">Close</button>
        <div class="lb-head"><div><span class="lbl">Title</span><h2 class="val">${esc(it.title)}</h2></div><div class="lb-count"><span class="lbl">No.</span><span class="val">${pad2(k + 1)} / ${pad2(items.length)}</span></div></div>
        ${it.text ? `<p class="lb-text">${esc(it.text)}</p>` : ''}
        <div class="lb-nav"><button class="cv-p" type="button">← Previous</button><button class="cv-n" type="button">Next →</button></div>`;
    /* the card is as tall as the longest description, so Previous / Next sit in the same place for every work */
    const cardH = () => {
      cv.style.removeProperty('--cardh');
      const m = card.cloneNode(false); m.hidden = false; m.style.cssText = 'visibility:hidden;height:auto;max-height:none;animation:none';
      cv.appendChild(m);
      let h = 0; items.forEach((it, k) => { m.innerHTML = cardHTML(it, k); h = Math.max(h, m.offsetHeight); });
      m.remove(); cv.style.setProperty('--cardh', h + 'px');
    };
    /* opening one work: the board glides to it, the rest dim, its details slide in */
    const open = k => {
      focus = k;
      const it = items[k], el = ws[k];
      ws.forEach((w, j) => { w.classList.toggle('on', j === k); if (j !== k) unfilm(w, j); });
      cv.classList.add('focus');
      card.hidden = false;
      card.innerHTML = cardHTML(it, k);
      card.querySelector('.cv-x').onclick = close;
      card.querySelector('.cv-p').onclick = () => open((k - 1 + items.length) % items.length);
      card.querySelector('.cv-n').onclick = () => open((k + 1) % items.length);
      const im = it.set ? null : el.querySelector('img');   /* the sharp, full-size picture replaces the small one */
      if (im && it.thumb && !im.dataset.full) { im.dataset.full = 1; const f = new Image(); f.src = it.src; f.decode().then(() => { im.src = it.src; }).catch(() => {}); }
      if (it.video) {   /* a work with a film plays it in place, with sound if the browser allows */
        let v = el.querySelector('video');
        if (!v) {
          v = document.createElement('video');
          Object.assign(v, { src: it.video, poster: it.videoPoster || it.src, loop: true, playsInline: true, controls: true });
          v.addEventListener('pointerdown', e => e.stopPropagation());
          el.appendChild(v);
        }
        /* while the film plays, the frame takes the film's own shape, so there are no black bars */
        const vz = SZ[it.videoPoster];
        if (vz) el.style.height = (el.offsetWidth * vz[1] / vz[0]).toFixed(0) + 'px';
        v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
      }
      if (it.set) { const [L, T, W, H] = spread(el, it); fly(frame(L, T - 26, L + W, T + H, 1.4)); return; }
      const x0 = el.offsetLeft, y0 = el.offsetTop - 26;
      fly(frame(x0, y0, x0 + el.offsetWidth, y0 + parseFloat(el.style.height) + 26, 2));
    };
    function close() {
      if (focus < 0) return;
      cv.classList.remove('focus'); card.hidden = true;
      const k = focus; focus = -1;
      ws.forEach((w, j) => { w.classList.remove('on'); unfilm(w, j); });
      if (narrow.matches && k >= 0) {   /* on a phone, step back but stay where you were wandering */
        const [x, y] = base(k), it = items[k], s = .42;
        fly({ s, x: cv.clientWidth / 2 - (x + it.w / 2) * s, y: cv.clientHeight / 2 - (y + size(it) / 2) * s }, 700);
      } else start(800);
    }

    /* dragging, pinching and scrolling */
    const pts = new Map();
    let moved = 0, last = null, pinch = null, pinched = false, vel = { x: 0, y: 0, t: 0 };
    cv.addEventListener('pointerdown', e => {
      if (e.target.closest('.cv-zoom, .cv-card, .cv-pn, .cv-head a, video')) return;
      stop(); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) { moved = 0; pinched = false; last = { x: e.clientX, y: e.clientY }; vel = { x: 0, y: 0, t: performance.now() }; }
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s }; }
    });
    cv.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const r = cv.getBoundingClientRect();
      if (pts.size >= 2 && pinch) {
        const [a, b] = [...pts.values()];
        zoomAt(pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
        moved = 99; pinched = true; cv.classList.add('dragging'); return;
      }
      const dx = e.clientX - last.x, dy = e.clientY - last.y;
      last = { x: e.clientX, y: e.clientY }; moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 4) {   /* only now does it count as a drag (so a plain click still opens a work) */
        if (!cv.classList.contains('dragging')) { cv.classList.add('dragging'); try { cv.setPointerCapture(e.pointerId); } catch {} }
        cam.x += dx; cam.y += dy; apply();
        const now = performance.now(), dt = Math.max(1, now - vel.t);   /* remember how fast it was moving, for the glide after */
        vel = { x: vel.x * .6 + dx / dt * .4, y: vel.y * .6 + dy / dt * .4, t: now };
      }
    });
    /* let go and the board keeps gliding, then eases to a stop; it never drifts off into empty space */
    const glide = () => {
      if (reduce.matches || performance.now() - vel.t > 120 || Math.hypot(vel.x, vel.y) < .15) { home(); return; }
      let vx = vel.x, vy = vel.y, t0 = performance.now();
      const tick = now => {
        const dt = Math.min(40, now - t0); t0 = now;
        cam.x += vx * dt; cam.y += vy * dt; apply();
        const f = Math.pow(.94, dt / 16); vx *= f; vy *= f;
        anim = Math.hypot(vx, vy) > .02 ? requestAnimationFrame(tick) : (home(), 0);
      };
      anim = requestAnimationFrame(tick);
    };
    const home = () => {   /* if you wander off the board, it slides back so works stay in view */
      if (focus >= 0) return;
      const b = bounds(), pad = 200, cx = (cv.clientWidth / 2 - cam.x) / cam.s, cy = (cv.clientHeight / 2 - cam.y) / cam.s;   /* keep the middle of the screen well inside the board */
      const nx = clamp(cx, b[0] + pad, b[2] - pad), ny = clamp(cy, b[1] + pad, b[3] - pad);
      if (nx !== cx || ny !== cy) fly({ s: cam.s, x: cv.clientWidth / 2 - nx * cam.s, y: cv.clientHeight / 2 - ny * cam.s }, 600);
    };
    const up = e => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (pts.size === 1) last = { ...[...pts.values()][0] };
      if (!pts.size) { if (cv.classList.contains('dragging') && !pinched) glide(); else if (pinched) home(); setTimeout(() => cv.classList.remove('dragging'), 0); }
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('click', e => {
      if (!e.target.isConnected) return;   /* a button inside the card that was just redrawn */
      if (moved > 4) { moved = 0; return; }
      const w = e.target.closest('.cv-w');
      if (w) { if (+w.dataset.k !== focus) open(+w.dataset.k); return; }
      if (!e.target.closest('.cv-zoom, .cv-card, .cv-pn, .cv-head')) close();
    });
    cv.addEventListener('wheel', e => {
      if (e.target.closest('.cv-card')) return;
      e.preventDefault(); stop();
      const r = cv.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) zoomAt(cam.s * Math.exp(-e.deltaY * .01), e.clientX - r.left, e.clientY - r.top);
      else { cam.x -= e.deltaX; cam.y -= e.deltaY; apply(); }
    }, { passive: false });
    const mid = () => [cv.clientWidth / 2, cv.clientHeight / 2];
    const zoomBy = f => { const [mx, my] = mid(); const s = clamp(cam.s * f, MIN, MAX); fly({ s, x: mx - (mx - cam.x) * s / cam.s, y: my - (my - cam.y) * s / cam.s }, 350); };
    cv.querySelector('.cv-in').onclick = () => zoomBy(1.4);
    cv.querySelector('.cv-out').onclick = () => zoomBy(1 / 1.4);
    cv.querySelector('.cv-fit').onclick = () => { if (focus >= 0) close(); else fit(700); };   /* Fit: the whole board */

    const keys = e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') open((focus + 1) % items.length);
      else if (e.key === 'ArrowLeft') open(focus < 0 ? items.length - 1 : (focus - 1 + items.length) % items.length);
      else if (e.key === '+' || e.key === '=') zoomBy(1.4);
      else if (e.key === '-') zoomBy(1 / 1.4);
      else if (e.key === '0') fit(600);
    };
    /* phones get the same scattered board as computers: you wander it rather than scroll it */
    const narrow = matchMedia('(max-width: 759px)');
    function base(k) { const it = items[k]; return [it.x, it.y]; }
    const place = () => {
      const m = narrow.matches;
      ws.forEach((w, k) => { if (w.classList.contains('spread')) return; const [x, y] = base(k); w.style.left = x + 'px'; w.style.top = y + 'px'; });
      world.querySelectorAll('.cv-note').forEach((el, k) => { const n = notes[k], [x, y] = [n.x, n.y]; el.style.left = x + 'px'; el.style.top = y + 'px'; });
    };
    place(); cardH();
    /* the opening view: the whole board on a computer; on a phone, a close-up of the middle, the rest just off screen */
    const startView = () => {
      const b = bounds();
      if (!narrow.matches) {   /* a computer opens a step closer than the whole board, so it invites wandering; Fit shows it all */
        const f = frame(...b, 1), s = Math.min(.62, f.s * 1.55), a = area(), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
        return { s, x: (a.l + a.r) / 2 - cx * s, y: (a.t + a.b) / 2 - cy * s + 110 };   /* nudged down so the top row clears the title */
      }
      const s = .42, a = area(), cx = (b[0] + b[2]) / 2 - 80, cy = (b[1] + b[3]) / 2 - 60;
      return { s, x: (a.l + a.r) / 2 - cx * s, y: (a.t + a.b) / 2 - cy * s };
    };
    function start(ms) { fly(startView(), ms); }
    const resize = () => { pnH(); cardH(); place(); if (focus >= 0) open(focus); else start(0); };
    addEventListener('keydown', keys); addEventListener('resize', resize);
    cleanup.push(() => { stop(); removeEventListener('keydown', keys); removeEventListener('resize', resize); document.body.classList.remove('is-canvas'); });

    /* arrive: the board settles in from a little further away */
    const t = startView(), cx = cv.clientWidth / 2, cy = cv.clientHeight / 2;
    Object.assign(cam, { s: t.s * .86, x: cx - (cx - t.x) * .86, y: cy - (cy - t.y) * .86 });
    apply(); fly(t, 1300);
  }

  /* ── about ───────────────────────────────────────────────────────────── */
  function renderAbout() {
    const a = S.about, me = S.person;
    main.innerHTML = `<section class="about" aria-labelledby="aname">
      <h1 class="sr" id="aname">About ${esc(me.name)}</h1>
      <div class="ab-hero">
        <div class="ab-text">${a.paragraphs.map((t, i) => `<p class="enter-i" style="--d:${250 + i * 110}ms">${esc(t)}</p>`).join('')}
          ${a.contact?.length ? `<section class="ab-list enter-i" style="--d:${250 + a.paragraphs.length * 110}ms"><h2 class="lbl">Contact</h2>
            ${a.contact.map(r => `<div class="ab-row"><span>${esc(r[0])}</span><span>${r[2] ? `<a href="${esc(r[2])}"${ext(r[2])}>${esc(r[1])}</a>` : esc(r[1])}</span></div>`).join('')}
          </section>` : ''}
        </div>
        <figure class="ab-pic enter-i" style="--d:120ms;margin:0"><img src="${esc(a.portrait)}" alt="${esc(a.portraitAlt || me.name)}" decoding="async"></figure>
      </div>
    </section>`;

  }

  /* ── archive: smaller works ──────────────────────────────────────────── */
  function renderArchive() {
    const X = (S.extras || []).filter(e => e.visible !== false);
    main.innerHTML = `<section class="arch" aria-labelledby="xname">
      <div class="arch-intro enter-i" style="--d:200ms"><h1 class="lbl" id="xname">${esc(S.extrasTitle || 'Archive')}</h1><p>${esc(S.extrasIntro || '')}</p></div>
      <ul class="arch-grid">
        ${X.map((e, i) => `<li class="ex">${e.src
          ? `<button class="ex-img" type="button" data-i="${i}" aria-label="Open ${esc(e.title || 'image')}"><img src="${esc(e.src)}" alt="${esc(e.alt || e.title || '')}" loading="lazy" decoding="async"></button>`
          : `<div class="ex-img missing" style="aspect-ratio:${esc(e.ratio || '4/5')}"><span><b>Add work</b>${esc(e.missing || '')}</span></div>`}
          <p class="ex-cap"><span>${esc(e.title || '')}</span><span>${[e.type, e.year].filter(Boolean).map(esc).join(', ')}</span></p></li>`).join('')}
      </ul>
    </section>`;
    revealOnScroll([...main.querySelectorAll('.ex')], 90, 250);
    const withSrc = X.filter(e => e.src);
    main.querySelectorAll('.ex-img[data-i]').forEach(b => b.addEventListener('click', () => lightbox(withSrc, withSrc.indexOf(X[+b.dataset.i]))));
  }

  /* ── shared: reveal on scroll, image fade, video autoplay ────────────── */
  function revealOnScroll(els, step, base = 0) {
    if (reduce.matches || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const isThumb = els[0]?.classList.contains('thumb');
    if (!isThumb) els.forEach(e => { e.style.opacity = 0; });
    let batch = 0;
    const io = new IntersectionObserver(entries => {
      let k = 0;
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target, d = (batch === 0 ? base : 0) + k++ * step;
        if (isThumb) { el.style.transitionDelay = d + 'ms'; el.classList.add('in'); }
        else { el.style.opacity = ''; el.style.setProperty('--d', d + 'ms'); el.classList.add('enter-i'); }
        io.unobserve(el);
      });
      batch++;
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    els.forEach(e => io.observe(e));
    cleanup.push(() => io.disconnect());
  }

  /* diagrams, the duo and the research numbers play once when they come into view */
  function playOnView(els) {
    els.forEach(el => { if (el.classList.contains('stats')) prepCount(el); });
    if (reduce.matches || !('IntersectionObserver' in window)) { els.forEach(el => { el.classList.add('play'); if (el.classList.contains('stats')) countUp(el, true); }); return; }
    els.forEach(el => el.classList.add('will-play'));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; io.unobserve(el);
      setTimeout(() => { el.classList.add('play'); if (el.classList.contains('stats')) countUp(el); }, 250);
    }), { threshold: 0.35 });
    els.forEach(el => io.observe(el));
    cleanup.push(() => io.disconnect());
  }
  const fmt = (n, like) => like.includes(',') ? Math.round(n).toLocaleString('en-US') : String(Math.round(n));
  function prepCount(el) {
    if (reduce.matches) return;
    el.querySelectorAll('b[data-v]').forEach(b => { b.textContent = b.dataset.v.replace(/\d[\d,]*/g, m => fmt(0, m)); });
  }
  function countUp(el, now) {
    el.querySelectorAll('b[data-v]').forEach((b, k) => {
      const v = b.dataset.v;
      if (now) { b.textContent = v; return; }
      const D = 1700, t0 = performance.now() + k * 140;
      const ease = t => 1 - Math.pow(1 - t, 4);
      const step = ts => {
        const t = clamp((ts - t0) / D, 0, 1);
        b.textContent = v.replace(/\d[\d,]*/g, m => fmt(+m.replace(/,/g, '') * ease(t), m));
        if (t < 1) requestAnimationFrame(step); else b.textContent = v;
      };
      requestAnimationFrame(step);
    });
  }

  function wireImages() {
    main.querySelectorAll('.m img').forEach(img => {
      const ok = () => img.classList.add('ok');
      if (img.complete && img.naturalWidth) ok(); else { img.addEventListener('load', ok, { once: true }); img.addEventListener('error', () => { ok(); img.closest('.m')?.classList.add('broken'); }, { once: true }); }
    });
  }

  function wireVideos() {
    const all = [...main.querySelectorAll('video')];
    const films = all.filter(v => v.closest('.film'));      /* videos with sound */
    const loops = all.filter(v => !v.closest('.film'));     /* silent loops */
    if (!all.length) return;
    if (reduce.matches) { all.forEach(v => { v.controls = true; v.preload = 'metadata'; }); return; }

    /* silent loops: play while on screen */
    const io = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => { v.controls = true; }); } else v.pause();
    }), { threshold: 0.3 });
    loops.forEach(v => { io.observe(v); v.addEventListener('click', () => v.paused ? v.play() : v.pause()); });
    cleanup.push(() => io.disconnect());
    if (!films.length) return;

    /* films: the one most in view plays with sound; the rest stop and go quiet.
       Browsers allow sound only after a tap or click on the page, so if sound is refused
       the film plays muted and a “Sound on” button appears; one tap turns sound on for all. */
    let active = null, userMuted = false;
    const ratios = new Map();
    const hint = document.createElement('button');
    hint.type = 'button'; hint.className = 'sound-on'; hint.textContent = 'Sound on';
    hint.hidden = true; document.body.appendChild(hint);
    const setMuted = (v, m) => { v._want = m; v.muted = m; };   /* _want: what we set, so a user's own mute can be told apart */
    const start = v => {
      v.preload = 'auto';
      setMuted(v, userMuted);
      v.play().then(() => { hint.hidden = !v.muted || userMuted; }).catch(() => {
        setMuted(v, true);
        v.play().catch(() => {}); hint.hidden = userMuted;
      });
    };
    const stop = v => { v.pause(); setMuted(v, true); };
    const pick = () => {
      let best = null, r = 0.45;
      films.forEach(v => { const x = ratios.get(v) || 0; if (x > r) { r = x; best = v; } });
      if (best === active) return;
      if (active) stop(active);
      active = best;
      if (active) start(active); else hint.hidden = true;
    };
    const fio = new IntersectionObserver(es => { es.forEach(e => ratios.set(e.target, e.intersectionRatio)); pick(); },
      { threshold: [0, .25, .45, .6, .75, 1] });
    films.forEach(v => {
      fio.observe(v);
      v.addEventListener('volumechange', () => { if (v === active && v.muted !== v._want) { userMuted = v.muted; v._want = v.muted; hint.hidden = true; } });
    });
    hint.addEventListener('click', () => {
      userMuted = false; hint.hidden = true;
      if (active) { setMuted(active, false); active.play().catch(() => {}); }
    });
    cleanup.push(() => { fio.disconnect(); films.forEach(stop); hint.remove(); });
  }

  /* ── cursor (mouse only): a dot that inverts what it passes, larger over links ── */
  const cursor = (() => {
    const api = { refresh() {} };
    if (!fine.matches) return api;
    const c = document.createElement('div'); c.id = 'cur'; c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c); root.classList.add('has-cur');
    let mx = -1, my = -1, x = 0, y = 0, raf = 0;
    const HOV = 'a, button, video, label, select, [role="button"]';
    const step = () => {
      x += (mx - x) * (reduce.matches ? 1 : .35); y += (my - y) * (reduce.matches ? 1 : .35);
      c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      raf = Math.abs(mx - x) + Math.abs(my - y) > .2 ? requestAnimationFrame(step) : 0;
    };
    /* over text or pictures the dot inverts what is under it; over empty space it is red */
    const onContent = el => {
      if (!el || el.nodeType !== 1) return false;
      if (el.matches('img, video, svg, svg *, canvas, picture')) return true;
      return [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    };
    const check = el => {
      c.classList.toggle('big', !!el?.closest?.(HOV) && !el.closest('.row'));
      c.classList.toggle('inv', onContent(el));
    };
    addEventListener('mousemove', e => {
      if (mx < 0) { x = e.clientX; y = e.clientY; }
      mx = e.clientX; my = e.clientY; c.classList.add('on'); check(e.target);
      if (!raf) raf = requestAnimationFrame(step);
    }, { passive: true });
    document.addEventListener('mouseleave', () => c.classList.remove('on'));
    addEventListener('blur', () => c.classList.remove('on'));
    api.refresh = () => { if (mx >= 0) setTimeout(() => check(document.elementFromPoint(mx, my)), 400); };
    return api;
  })();

  /* ── start ───────────────────────────────────────────────────────────── */
  document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); main.focus(); });
  /* on touch screens a tapped row lights up in its colour first, like the hover on a computer */
  document.addEventListener('click', e => {
    const row = e.target.closest?.('a.row, a.pn-b');   /* index rows and the previous / next buttons */
    if (!row || fine.matches || reduce.matches || row.classList.contains('tapped') || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); e.stopImmediatePropagation();
    row.classList.add('tapped');
    setTimeout(() => { const id = row.dataset.id; if (CLEAN) nav(id); else location.hash = id; }, 320);
  }, true);

  /* move between pages without reloading */
  function nav(id) {
    if (!CLEAN) { location.hash = id; return; }
    if (location.pathname !== href(id)) history.pushState(null, '', href(id));
    go();
  }
  if (CLEAN) {
    /* old #links (and the netlify.app address) land on the clean path */
    if (location.hash.length > 1 && location.hash !== '#main') history.replaceState(null, '', href(decodeURIComponent(location.hash.slice(1))));
    document.querySelectorAll('a.logo').forEach(a => a.setAttribute('href', '/'));
    document.addEventListener('click', e => {
      const a = e.target.closest?.('a[href^="/"]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
      e.preventDefault(); nav(a.getAttribute('href').slice(1));
    });
    addEventListener('popstate', go);
  } else addEventListener('hashchange', go);
  const pre = document.querySelector('.pre');
  const seen = (() => { try { return sessionStorage.getItem('ig-pre'); } catch (e) { return null; } })();
  if (reduce.matches || seen) { pre.remove(); go(); }
  else {
    try { sessionStorage.setItem('ig-pre', '1'); } catch (e) { /* storage off: show it every time */ }
    Promise.race([Promise.all([document.fonts?.ready, wait(1300)]), wait(2600)]).then(() => { go(); pre.classList.add('done'); setTimeout(() => pre.remove(), 900); });
  }
}
