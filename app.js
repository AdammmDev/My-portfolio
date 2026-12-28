// Runs the site. Add #edit to the address to open the editor (edit.js) instead.
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const page = document.getElementById('page');
addEventListener('hashchange', () => location.hash === '#edit' && location.reload());

if (location.hash === '#edit') {
  const s = document.createElement('script');
  s.src = 'edit.js';
  document.body.append(s);
} else {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Videos: swap the picture for the player when clicked
  const ytId = u => (u.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/) || [])[1];
  let lastVideo;
  page.addEventListener('click', e => {
    const v = e.target.closest('.video[href]');
    if (!v || v.classList.contains('blocked')) return;
    const id = ytId(v.href), isFile = /\.(mp4|webm)$/i.test(v.href);
    if (!id && !isFile) return;
    e.preventDefault();
    if (v.classList.contains('playing')) return;
    const p = document.createElement(id ? 'iframe' : 'video');
    if (id) {
      p.allow = 'autoplay; fullscreen; picture-in-picture';
      p.allowFullscreen = true;
      p.referrerPolicy = 'strict-origin-when-cross-origin';
      p.title = v.querySelector('img')?.alt || 'Video';
      p.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
    } else Object.assign(p, { src: v.href, controls: true, autoplay: true });
    lastVideo = { v, html: v.innerHTML };
    v.classList.add('playing');
    v.replaceChildren(p);
  });
  // Where embedded players are not allowed, offer the YouTube link instead
  document.addEventListener('securitypolicyviolation', e => {
    if (!lastVideo || !/frame|child/.test(e.effectiveDirective)) return;
    const { v, html } = lastVideo;
    v.innerHTML = html;
    v.classList.replace('playing', 'blocked');
    v.target = '_blank';
  });

  // Client quotes: repeat them so the strip loops
  $$('.track').forEach(t => {
    const items = [...t.children];
    items.forEach(q => { const c = q.cloneNode(true); c.setAttribute('aria-hidden', 'true'); t.append(c); });
    const speed = 30; // pixels per second
    t.style.setProperty('--time', t.scrollWidth / 2 / speed + 's');
    t.classList.add('run');
  });

  // Count numbers up, fade blocks in
  const countUp = el => {
    const text = el.textContent, n = parseInt(text.match(/\d+/)?.[0]);
    if (!n) return;
    const start = performance.now();
    const step = now => {
      const k = Math.min(1, (now - start) / 1200);
      el.textContent = k < 1 ? text.replace(/\d+/, Math.round(n * (1 - (1 - k) ** 3))) : text;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (!calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(list => list.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      io.unobserve(target);
      target.classList.add('show');
      target.classList.remove('wait');
      $$('strong', target).forEach(countUp);
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('.stat,.feature,.row').forEach(el => { el.classList.add('wait'); io.observe(el); });
  }

  // Contact form (web3forms.com emails you each message)
  $$('form').forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault();
    const out = f.querySelector('.status'), btn = f.querySelector('button');
    const fail = 'Your message was not sent. Please reach me on <a href="https://www.linkedin.com/in/adam-odri/">LinkedIn</a> instead.';
    if (!f.dataset.key) { out.innerHTML = fail; return; }
    btn.disabled = true;
    out.textContent = 'Sending…';
    try {
      const data = { ...Object.fromEntries(new FormData(f)), access_key: f.dataset.key, subject: 'New message from your portfolio' };
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      });
      if (!r.ok) throw r;
      f.reset();
      out.textContent = 'Thanks! Your message was sent.';
    } catch { out.innerHTML = fail; }
    btn.disabled = false;
  }));
}
