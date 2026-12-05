(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* ---- The ownership search */
  var win = $('.win');
  if (win) {
    var status = $('[role=status]', win), timers = [], again = $('.again', win);
    var later = function (f, t) { timers.push(setTimeout(f, t)); };
    var run = function (i, quick) {
      timers.forEach(clearTimeout); timers = [];
      $$('.run', win).forEach(function (r, k) { r.hidden = k !== i; }); $$('[data-run]', win).forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); });
      var r = $('#run-' + i), D = +r.dataset.depth, S = +r.dataset.scanD, t = 500;
      clear(r); if (still.matches || quick) { r.classList.remove('go', 'reading', 'read'); $$('.on', r).forEach(function (n) { n.classList.remove('on'); }); status.textContent = 'Search finished'; return; }
      r.classList.remove('reading', 'read', 'done'); $$('.on', r).forEach(function (n) { n.classList.remove('on'); }); r.classList.add('go'); $$('[data-d="0"]', r).forEach(function (n) { n.classList.add('on'); });
      status.textContent = 'Looking up ' + r.dataset.root;
      for (var d = 1; d <= D; d++) (function (d) {
        later(function () { status.textContent = d === S ? 'Layer ' + d + ': reading a scanned filing' : 'Layer ' + d + ': checking who owns it'; $$('.wire[data-d="' + d + '"]', r).forEach(function (n) { n.classList.add('on'); }); if (d === S) r.classList.add('reading'); }, t);
        $$('.node[data-d="' + d + '"]', r).forEach(function (n) { later(function () { n.classList.add('on'); var w = $('[data-for="' + n.dataset.id + '"]', r); if (w) w.classList.add('on'); }, t + (n.classList.contains('scan') ? 1300 : 350)); });
        t += d === S ? 1700 : 850;
      })(d);
      later(function () { r.classList.remove('reading'); r.classList.add('done'); status.textContent = 'Reached the people behind it'; }, t);
    };
    var clear = function (r) { r.classList.remove('tracing'); $$('.lit', r).forEach(function (n) { n.classList.remove('lit'); }); $$('[data-path]', r).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); };
    var cur = 0;
    win.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.run) run(cur = +b.dataset.run); else if (b === again) run(cur);
      else if (b.dataset.path) { var r = b.closest('.run'), was = b.getAttribute('aria-pressed') === 'true'; clear(r); if (was) return; b.setAttribute('aria-pressed', 'true'); r.classList.add('tracing'); b.dataset.path.split(' ').forEach(function (id) { $$('[data-id="' + id + '"]', r).forEach(function (n) { n.classList.add('lit'); }); }); }
    });
    run(0, true);
    var first = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { first.disconnect(); run(cur); } }, { threshold: .5 }); first.observe(win);
  }

  /* ---- The page background takes the colour of whatever is being read */
  var home = document.body.style.getPropertyValue('--glow'), wash = function (c) { document.body.style.setProperty('--glow', c || home); };

  /* ---- The opening: each tab acts out one kind of work, then hands over to the next */
  var stack = $('.stack');
  if (stack) {
    var tabs = $$('[data-act]', stack), acts = $$('.act', stack), hold = $('.hold', stack);
    var show = function (i) {
      tabs.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); }); acts.forEach(function (a, k) { a.hidden = k !== i; a.classList.toggle('on', k === i); });
      var b = tabs[i], row = b.parentNode; row.scrollTo({ left: b.offsetLeft - row.offsetLeft - 24, behavior: still.matches ? 'auto' : 'smooth' });
      if (!stack.classList.contains('away')) wash(acts[i].style.getPropertyValue('--glow'));
    };
    var held = function (h) { stack.classList.toggle('held', h); hold.setAttribute('aria-label', h ? 'Play the demo' : 'Pause the demo'); };
    tabs.forEach(function (b, i) { b.addEventListener('click', function () { held(true); show(i); }); $('i', b).addEventListener('animationend', function () { show((i + 1) % tabs.length); }); });
    hold.addEventListener('click', function () { held(!stack.classList.contains('held')); hold.blur(); });
    if (still.matches) { held(true); hold.hidden = true; } else { stack.classList.add('away'); var fresh = true; new IntersectionObserver(function (es) { var inView = es[0].isIntersecting; stack.classList.toggle('away', !inView); if (inView && fresh) { fresh = false; show(0); } }, { threshold: .35 }).observe(stack); }
  }

  /* ---- The pad follows the page: the project or job being read lights its keys */
  var parts = $$('[data-keys]');
  if (parts.length) {
    var now = null, here = '', tell = function (k) { var p = k && (window.PAD_KEYS || []).find(function (x) { return x.slug === k.split(' ')[0]; }); wash(p && p.wash); if (k === now) return; now = k; var l = k ? k.split(' ') : []; window.padWants = l; if (window.pad) window.pad.read(l); };
    var rio = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('reading-now', e.isIntersecting); if (e.isIntersecting) tell(here = e.target.dataset.keys); }); }, { rootMargin: '-42% 0px -42% 0px' }); parts.forEach(function (p) { rio.observe(p); });
    $$('[data-hover]').forEach(function (l) { var on = function () { tell(l.dataset.hover); }; var off = function () { tell(here); }; l.addEventListener('pointerenter', on); l.addEventListener('focusin', on); l.addEventListener('pointerleave', off); l.addEventListener('focusout', off); });
    var pio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); pio.unobserve(e.target); } }); }, { threshold: 0, rootMargin: '0px 0px -12% 0px' }); $$('.built .screen').forEach(function (p) { pio.observe(p); });
  }

  /* ---- The pad's hint shows only next to the opening */
  var hi = $('.hi'), padBox = $('.pad');
  if (hi && padBox) new IntersectionObserver(function (es) { padBox.classList.toggle('near', es[0].isIntersecting); }, { threshold: .25 }).observe(hi);

  /* ---- Article contents: mark the section being read */
  var toc = $$('.toc a');
  if (toc.length) { var tio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) toc.forEach(function (a) { var on = a.hash === '#' + e.target.id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }); }, { rootMargin: '-20% 0px -70% 0px' }); $$('.read article h2[id], .read article h3[id]').forEach(function (h) { tio.observe(h); }); }

  /* ---- Videos play only in view, and stay paused once someone pauses them */
  var vio = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = $('video', e.target); if (e.isIntersecting && !v.held && !still.matches) v.play().catch(function () {}); else v.pause(); }); }, { threshold: .35 });
  $$('.screen').forEach(function (s) {
    var v = $('video', s), b = $('.vid', s), n = b.getAttribute('aria-label').replace(/^Play/, '');
    var set = function () { s.classList.toggle('playing', !v.paused); b.setAttribute('aria-label', (v.paused ? 'Play' : 'Pause') + n); };
    v.addEventListener('loadedmetadata', function () { v.currentTime = v.duration * v.dataset.at; }, { once: true }); /* skip the title card, show the product */
    v.addEventListener('play', set); v.addEventListener('pause', set);
    b.addEventListener('click', function () { if (v.paused) { v.held = false; v.play(); } else { v.held = true; v.pause(); } }); vio.observe(s);
  });

  /* ---- All projects */
  var drawer = $('#drawer');
  if (drawer) { var btn = $('.all button'); var set2 = function (o) { drawer.classList.toggle('show1', o); btn.setAttribute('aria-expanded', o); btn.firstChild.textContent = o ? 'Hide the list' : 'Show all ' + $$('li', drawer).length + ' projects'; }; set2(false); btn.addEventListener('click', function () { set2(btn.getAttribute('aria-expanded') !== 'true'); }); }

  /* ---- Writing: the panel shows a piece of the article you point at */
  $$('.write li').forEach(function (l, i) { var on = function () { $$('.write li').forEach(function (x, k) { x.classList.toggle('on', k === i); }); $$('.peek>div').forEach(function (x, k) { x.classList.toggle('on', k === i); }); }; l.addEventListener('pointerenter', on); l.addEventListener('focusin', on); });

  /* ---- Contact form without a form service: hand the message to the visitor's email app */
  var form = $('[data-mail]');
  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); var d = new FormData(form); location.href = 'mailto:' + form.dataset.mail + '?subject=' + encodeURIComponent('Message from ' + d.get('name')) + '&body=' + encodeURIComponent(d.get('message') + '\n\n' + d.get('name')); $('[role=status]', form).textContent = 'If nothing opened, write to ' + form.dataset.mail; });

  $$('.copy').forEach(function (b) { b.addEventListener('click', function () { navigator.clipboard.writeText($('code', b.closest('figure')).textContent).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); }); }); });
})();
