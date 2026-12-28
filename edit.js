// The editor. Open your site with #edit at the end of the address.
// Nothing here changes the live site: it only prepares the page for you to save on GitHub.
{
  const REPO = 'AdammmDev/My-portfolio';   // your GitHub name / repository name

  const file = document.body.dataset.file, KEY = 'draft:' + file;
  const BLOCKS = 'section,.row,.stat,.quote,.tag,.video,.btn,.card,.about,.role,.post,.feature,.shot,form,li,p,h1,h2,h3,h4,img,nav a,.out';
  const TEXT = 'h1,h2,h3,h4,p,li,.tag,.btn,.out,blockquote,strong,small,b,figcaption span,.viral,.avatar,.logo span,nav a';
  const live = page.innerHTML;
  const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
                  set(v) { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch {} } };
  let sel = null, undo = [], timer;

  const css = document.createElement('style');
  css.textContent = `
    #ed,#ed-b{position:fixed;z-index:99;display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#fff;color:#111;font:600 13px/1.3 system-ui,sans-serif;border-radius:10px;padding:8px;box-shadow:0 8px 30px #000a}
    #ed{left:50%;bottom:14px;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 20px);justify-content:center}
    #ed-b{max-width:min(620px,calc(100vw - 16px))}
    #ed-b[hidden]{display:none}
    #ed button,#ed a,#ed-b button{font:inherit;letter-spacing:0;color:#111;background:#eee;border:0;border-radius:6px;padding:9px 11px;cursor:pointer;text-decoration:none}
    #ed button:hover,#ed a:hover,#ed-b button:hover{background:#ccff00}
    #ed .go{background:#ccff00}
    #ed-b form{display:flex;gap:6px;margin:0;flex:1 1 100%}
    #ed-b input{flex:1;font:14px system-ui;color:#111;background:#fff;border:1px solid #999;border-radius:6px;padding:8px}
    #ed-m{padding:0 6px;font-weight:500}
    #page{padding-bottom:90px}
    #page [contenteditable]{outline:0;cursor:text}
    #page [contenteditable]:hover{box-shadow:0 0 0 1px #ccff0088}
    .ed-sel{outline:2px dashed #ccff00!important;outline-offset:4px}
    .marquee{overflow-x:auto!important;scrollbar-width:auto!important}`;
  document.head.append(css);

  document.body.insertAdjacentHTML('beforeend', `
    <div id="ed-b" hidden></div>
    <div id="ed"><span id="ed-m">Click anything to edit it</span>
      <button data-do="undo">Undo</button><button data-do="discard">Discard changes</button>
      <a href="${file === 'index.html' ? 'connect.html' : 'index.html'}#edit">Edit ${file === 'index.html' ? 'Connect' : 'main'} page</a>
      <button class="go" data-do="copy">1. Copy page</button>
      <a class="go" target="_blank" rel="noopener" href="https://github.com/${REPO}/edit/main/${file}">2. Open GitHub</a>
      <a href="${file}">Exit</a></div>`);
  const bar = document.getElementById('ed-b'), msg = t => document.getElementById('ed-m').textContent = t;

  const clean = () => {
    const c = page.cloneNode(true);
    $$('[contenteditable]', c).forEach(e => e.removeAttribute('contenteditable'));
    $$('.ed-sel', c).forEach(e => e.classList.remove('ed-sel'));
    $$('[style=""],[class=""]', c).forEach(e => { if (!e.getAttribute('style')) e.removeAttribute('style'); if (!e.className) e.removeAttribute('class'); });
    return c.innerHTML;
  };
  const arm = () => $$(TEXT, page).forEach(e => {
    if (e.querySelector(TEXT) || e.closest('button')) return;
    e.contentEditable = 'plaintext-only';
    if (e.contentEditable !== 'plaintext-only') e.contentEditable = 'true';
  });
  const draw = html => { page.innerHTML = html; arm(); select(null); };
  let now = live;
  const changed = () => {
    const c = clean();
    if (c === now) return;
    undo.push(now); if (undo.length > 100) undo.shift();
    now = c;
    store.set({ html: c });
    msg('Draft saved in this browser');
  };

  const saved = store.get();
  if (saved && saved.html !== live) { draw(saved.html); now = clean(); msg('Your unpublished draft is open'); }
  else { store.set(null); arm(); }

  const kind = e => e.matches('.video') ? 'video' : e.matches('img') ? 'img' : e.matches('form') ? 'form' : e.matches('a') ? 'link' : '';
  const ASK = {
    video: ['Paste a YouTube link', 'href'],
    img: ['images/name.jpg, or a full image link', 'src'],
    link: ['Paste a link', 'href'],
    form: ['Paste your web3forms.com access key', 'data-key']
  };
  function select(e) {
    $$('.ed-sel', page).forEach(x => x.classList.remove('ed-sel'));
    sel = e;
    bar.hidden = !e;
    if (!e) return;
    e.classList.add('ed-sel');
    const k = kind(e), b = (d, t) => `<button data-do="${d}">${t}</button>`;
    bar.innerHTML = (e.parentElement.closest(BLOCKS) && page.contains(e.parentElement.closest(BLOCKS)) ? b('parent', 'Select outer') : '')
      + b('up', 'Move back') + b('down', 'Move forward') + b('copyblock', 'Duplicate') + b('remove', 'Delete')
      + (e.closest('.row') ? b('flip', 'Swap sides') : '') + b('mark', 'Highlight text')
      + (k ? `<form><input id="ed-in" aria-label="${ASK[k][0]}" placeholder="${ASK[k][0]}"><button>Set</button></form>` : '');
    if (k) bar.querySelector('input').value = e.getAttribute(ASK[k][1]) || '';
    place();
  }
  const place = () => {
    if (!sel) return;
    const r = sel.getBoundingClientRect(), h = bar.offsetHeight;
    let top = r.top - h - 12;
    if (top < 110) top = Math.min(Math.max(r.bottom + 12, 110), innerHeight - h - 80);
    bar.style.top = top + 'px';
    bar.style.left = Math.max(8, Math.min(r.left, innerWidth - bar.offsetWidth - 8)) + 'px';
  };
  addEventListener('scroll', place, true);
  addEventListener('resize', place);

  page.addEventListener('click', e => {
    e.preventDefault();
    const hit = e.target.closest(BLOCKS);
    // a click on a video's picture means the video
    select(hit?.matches('.video img') ? hit.closest('.video') : hit);
  });
  page.addEventListener('submit', e => e.preventDefault());
  page.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(changed, 400); });

  bar.addEventListener('submit', e => {
    e.preventDefault();
    const k = kind(sel), v = bar.querySelector('input').value.trim();
    v || k === 'form' ? sel.setAttribute(ASK[k][1], v) : k !== 'img' && sel.removeAttribute(ASK[k][1]);
    const id = k === 'video' && (v.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/) || [])[1];
    if (id) sel.querySelector('img').src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    changed();
    if (k === 'video' && v && !id && !/\.(mp4|webm)$/i.test(v)) msg('That does not look like a YouTube link');
    place();
  });

  const act = {
    parent() { select(sel.parentElement.closest(BLOCKS)); },
    up() { sel.previousElementSibling?.before(sel); },
    down() { sel.nextElementSibling?.after(sel); },
    copyblock() {
      const c = sel.cloneNode(true);
      c.removeAttribute('id');
      sel.after(c); select(c);
      c.scrollIntoView({ block: 'center' });
    },
    remove() { const s = sel; select(null); s.remove(); },
    flip() { sel.closest('.row').classList.toggle('flip'); },
    mark() {
      const s = getSelection(), r = s.rangeCount && s.getRangeAt(0);
      const on = r && (r.startContainer.nodeType === 3 ? r.startContainer.parentElement : r.startContainer).closest('mark');
      if (on && page.contains(on)) return on.replaceWith(...on.childNodes);
      if (!r || r.collapsed || !page.contains(r.commonAncestorContainer)) return msg('Select some words first');
      try { r.surroundContents(document.createElement('mark')); } catch { msg('Select words inside one paragraph'); }
    },
    undo() {
      clearTimeout(timer); changed();
      if (!undo.length) return msg('Nothing to undo');
      now = undo.pop(); draw(now); store.set({ html: now }); msg('Undone');
    },
    discard() { clearTimeout(timer); changed(); if (now !== live) undo.push(now); now = live; draw(live); store.set(null); msg('Back to the live version. Undo brings your draft back'); },
    async copy() {
      clearTimeout(timer); changed();
      try {
        const src = await (await fetch(file, { cache: 'no-store' })).text();
        const a = src.indexOf('<div id="page">') + 15, z = src.lastIndexOf('</div><!-- /page -->');
        if (a < 15 || z < a) throw 0;
        await navigator.clipboard.writeText(src.slice(0, a) + clean() + src.slice(z));
        msg('Copied. In GitHub: select all, paste, Commit changes');
      } catch { msg('Could not copy. Open the editor on your published site and try again'); }
    }
  };
  // keep the text selection when a toolbar button is pressed
  bar.addEventListener('mousedown', e => e.target.matches('button') && e.preventDefault());
  document.addEventListener('click', e => {
    const d = e.target.closest('#ed [data-do],#ed-b [data-do]')?.dataset.do;
    if (!d) return;
    act[d]();
    if (!['parent', 'undo', 'discard', 'copy'].includes(d)) changed();
    place();
  });
}
