(() => {
  const DESIGN_W = 1920, DESIGN_H = 11092;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stage = $('#stage'), viewport = $('#viewport');
  let scale = 1;

  // 1. Fit the 1920px design canvas to the viewport width
  function fit() {
    scale = document.documentElement.clientWidth / DESIGN_W;
    stage.style.transform = `scale(${scale})`;
    viewport.style.height = DESIGN_H * scale + 'px';
  }
  fit();
  window.addEventListener('resize', fit);

  // 2. Fade images in as they scroll into view
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('#stage img').forEach((img) => { img.classList.add('fade'); io.observe(img); });
  }

  // 3. Hero subtitle: wipe-in reveal
  const role = $('[data-node-id="148:322"]');
  if (role && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    role.style.clipPath = 'inset(0 100% 0 0)';
    role.style.transition = 'clip-path 1.8s steps(40) .4s';
    requestAnimationFrame(() => requestAnimationFrame(() => (role.style.clipPath = 'inset(0 0 0 0)')));
  }

  // 4. Idle animations: butterfly floats, sparkles twinkle
  const butterfly = $('[data-node-id="148:57"] img');
  if (butterfly) butterfly.classList.add('float-anim');
  $$('[data-node-id="148:50"] img, [data-node-id="148:280"] img, [data-node-id="148:280"] svg').forEach((el) => el.classList.add('twinkle'));

  // 5. Scroll: progress bar, back-to-top, floating nav + scroll-spy, parallax
  const progress = $('#progress'), toTop = $('#toTop'), nav = $('#nav');
  const links = $$('#nav a');
  const photo = $('[data-node-id="148:53"]');
  const glows = $$('[data-node-id="148:46"], [data-node-id="148:50"]');
  let ticking = false;

  function onScroll() {
    const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    toTop.classList.toggle('show', y > 700);
    nav.classList.toggle('show', y > 400);

    const designY = (y + innerHeight * 0.35) / scale;
    let current = links[0];
    links.forEach((a) => { if (designY >= +a.dataset.y) current = a; });
    links.forEach((a) => a.classList.toggle('active', a === current));

    // gentle parallax (design-px units, applied inside the stage)
    if (y / scale < 2400) {
      const d = y / scale;
      glows.forEach((g, i) => (g.style.transform = `translateY(${d * (i ? 0.08 : -0.06)}px)`));
      if (photo) photo.style.transform = `translateY(${d * -0.04}px)`;
    }
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // 6. Smooth scroll for nav + back to top
  links.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: +a.dataset.y * scale, behavior: 'smooth' });
  }));
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // 7. Toast + copy email (Ctrl/Cmd+click or right-click copies instead of opening mail app)
  const toast = $('#toast');
  let toastTimer;
  function say(msg) {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }
  const mail = $('a[href^="mailto:"]');
  if (mail) {
    const addr = mail.getAttribute('href').replace('mailto:', '');
    const copy = (e) => {
      e.preventDefault();
      (navigator.clipboard ? navigator.clipboard.writeText(addr) : Promise.reject())
        .then(() => say('Email copied: ' + addr)).catch(() => say(addr));
    };
    mail.addEventListener('contextmenu', copy);
    mail.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey) copy(e); });
    mail.title = 'Click to write an email · Ctrl/Cmd+click or right-click to copy';
  }

  // 8. Lightbox for project images
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCount = $('#lbCount');
  const zoomables = [];
  $$('#stage img').forEach((img) => {
    const r = img.getBoundingClientRect();
    const dy = (r.top + scrollY) / scale, w = r.width / scale, h = r.height / scale;
    if (dy > 3300 && dy < 9460 && w > 150 && h > 150 && !img.closest('a')) {
      img.classList.add('zoomable');
      img.addEventListener('click', () => open(zoomables.indexOf(img)));
      zoomables.push(img);
    }
  });
  zoomables.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
  let idx = 0;
  function show(i) {
    idx = (i + zoomables.length) % zoomables.length;
    lbImg.src = zoomables[idx].currentSrc || zoomables[idx].src;
    lbCount.textContent = `${idx + 1} / ${zoomables.length}`;
  }
  function open(i) { show(i); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); }
  function close() { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); }
  $('#lbClose').addEventListener('click', close);
  $('#lbPrev').addEventListener('click', (e) => { e.stopPropagation(); show(idx - 1); });
  $('#lbNext').addEventListener('click', (e) => { e.stopPropagation(); show(idx + 1); });
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
})();
