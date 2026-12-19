/* Home page ("Fresh direction"). bootSite(FreshApp) loads content/*.json, then FreshApp renders and wires the motion.
   Drawings (project diagrams and the hospital block) come from assets/drawings.js. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var DRAW = window.DRAW || { dg: {}, bld: {}, hero: '' };
  var dg = function (k) { return DRAW.dg[k] || DRAW.dg.plan || ''; };
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var html = document.documentElement;
  var TABS = { about: 1, capabilities: 1, toolkit: 1, experience: 1, education: 1, certificates: 1, notes: 1, knowledge: 1, writing: 1, blog: 1, post: 1 };

  var stampN = 0;
  function stamp(text) {
    var id = 'ring' + (++stampN), t = esc(String(text || '').toUpperCase().replace(/\s*·\s*$/, '') + ' · ');
    return '<svg class="stamp" viewBox="0 0 200 200" role="img" aria-label="' + esc(text) + '"><defs><path id="' + id + '" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0"/></defs>' +
      '<circle cx="100" cy="100" r="96" fill="none" stroke="#fff" stroke-opacity=".35"/><text font-family="Geist Mono, monospace" font-size="14" fill="#fff"><textPath href="#' + id + '" textLength="474" lengthAdjust="spacing">' + t + '</textPath></text><circle cx="100" cy="100" r="5" fill="#fff"/></svg>';
  }
  function twoLines(s) { var w = String(s || '').trim().split(/\s+/); return w.length < 2 ? esc(s) : esc(w.slice(0, -1).join(' ')) + '<br>' + esc(w[w.length - 1]); }
  function yearOf(p) {
    for (var i = 0; i < p.facts.length; i++) if (/^(year|period|date|completed)$/i.test(p.facts[i][0])) { var m = String(p.facts[i][1]).match(/\d{4}/g); return m ? m[m.length - 1] : ''; }
    return '';
  }
  function pic(p, cls) {
    if (p.image) return '<div class="pic ' + (cls || '') + '"><div class="t-grey"><img src="' + esc(p.image) + '" alt="" loading="lazy" decoding="async"></div><div class="c"><img src="' + esc(p.image) + '" alt="" loading="lazy" decoding="async"></div></div>';
    return '<div class="pic ' + (cls || '') + '"><div class="t-grey">' + dg(p.kind) + '</div><div class="c t-blue">' + dg(p.kind) + '</div></div>';
  }
  function dateOf(s) {
    var m = String(s || '').match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?/);
    if (m) return new Date(+m[1], +m[2] - 1, m[3] && m[3].length === 2 ? +m[3] : 1);
    var t = Date.parse(s); return isNaN(t) ? null : new Date(t);
  }
  function isNew(d) { return d && (Date.now() - d.getTime()) / 864e5 <= 30 && d.getTime() <= Date.now() + 864e5; }

  function render(S) {
    var site = S.site, P = S.projects, feat = P.filter(function (p) { return p.featured; });
    var head = site.headline && site.headline.length ? site.headline : ['Model it once.', 'Build it right.'];
    var steps = (S.process || []).slice(0, 4), states = ['grid', 'wire', 'coord', 'solid'], lods = ['100', '300', '350', '500'];
    var slots = [['56%', '0', '0'], ['38%', 'auto', '-60px'], ['44%', '12%', '40px'], ['50%', 'auto', '-60px'], ['60%', '20%', '40px']];
    var h = '';
    h += '<header class="nav" id="nav"><a class="logo" href="#top" aria-label="' + esc(site.name) + '"><b class="ln">' + esc(site.name) + '</b><b class="ls" aria-hidden="true">' + esc(site.shortName || site.name) + '</b></a>' +
      '<nav id="mainMenu" aria-label="Main"><a class="u" href="#work">Work</a><a class="u" href="#index">Index</a><a class="u" href="#process">Process</a><a class="u" href="tabs.html#about">About</a><a class="u" href="tabs.html#writing">Writing</a><a class="u" href="#contact">Contact</a></nav>' +
      '<button class="brk srb" id="srBtn" type="button">[ Search<span class="k">&nbsp;⌘K</span> ]</button><button class="brk menub" id="menuBtn" type="button" aria-controls="mainMenu" aria-expanded="false">[ Menu ]</button><a class="hire" href="#contact">Hire me</a></header>';
    h += '<main><section class="hero" id="top" data-dark><h1 class="sr">' + esc(site.name) + ', ' + esc(site.role) + '</h1><div class="glow" aria-hidden="true"></div>' +
      '<div class="h-l"><span class="pill enter" style="--d:.1s"><span class="live"></span>' + esc(site.availability) + '</span><p class="disp enter" style="--d:.2s">' + twoLines(head[0]) + '</p>' +
      (site.lede ? '<p class="lede enter" style="--d:.35s">' + esc(site.lede) + '</p>' : '') + '</div>' +
      '<div class="h-c enter" style="--d:.15s" aria-hidden="true">' + (DRAW.hero || '') + '</div>' +
      '<div class="h-r"><div class="sw enter" style="--d:.3s">' + stamp(site.stamp || site.availability) + '</div><div class="enter" style="--d:.4s"><p class="disp">' + twoLines(head[1] || '') + '</p><span class="mono" style="opacity:.85">LOD 500 · handed over</span></div></div>' +
      '<div class="bigw" aria-hidden="true"><span class="big">' + esc(site.wordmark || 'siddharth.') + '</span></div></section>';
    h += '<div class="now" data-dark>' + (site.now ? '<div class="n"><span class="live"></span><b style="font-weight:500">Now</b><span>' + esc(site.now) + '</span></div>' : '') +
      '<div class="tk" aria-hidden="true"><div>' + esc(Array(4).join(site.ticker.join(' / ') + ' / ')) + '</div></div></div>';
    if (steps.length) {
      h += '<section class="proc" id="process" data-dark style="height:' + (steps.length * 105) + 'svh"><div class="pin"><div class="p-head"><span class="chipl dk">Process</span><h2 class="fi">From model<br>to building.</h2><div class="bars">' +
        steps.map(function (s, i) { return '<span class="bar"><i></i><em class="mono">' + esc(s.title) + '</em></span>'; }).join('') + '</div></div>' +
        '<div class="p-art" aria-hidden="true"><div class="stack">' + steps.map(function (s, i) { return '<div class="pl dw" data-lod="' + lods[i] + '">' + (DRAW.bld[states[i]] || '') + '</div>'; }).join('') +
        '</div><div class="p-lod"><span class="mono" style="color:#a3a3a0">LOD</span><span class="odo" id="plod" data-v="000"></span></div></div>' +
        '<div class="p-text">' + steps.map(function (s, i) { return '<div class="st"><span class="mono">0' + (i + 1) + ' · ' + esc(s.title) + '</span><p>' + esc(s.text) + '</p></div>'; }).join('') + '</div></div></section>';
    }
    h += '<section class="sec" id="work"><div class="wrap"><div class="sh"><span class="chipl">Selected work</span><span class="mono" style="color:var(--mut)">' + esc(S.featuredLabel) + '</span></div>' +
      '<h2 class="h2 fi">Hospitals, data centres<br>and the tools between.</h2><div class="cards">' +
      feat.map(function (p, n) {
        var s = slots[n % 5];
        return '<a class="card rise" href="#project/' + esc(p.slug) + '" data-slug="' + esc(p.slug) + '" style="--w:' + s[0] + ';--ml:' + s[1] + ';--mr:' + (s[1] === 'auto' ? '0' : 'auto') + ';--mt:' + (n ? s[2] : '0') + ';--d:' + (n % 2 * 120) + 'ms">' +
          pic(p) + '<span class="meta"><span>' + String(n + 1).padStart(2, '0') + ' · ' + esc(p.sector) + '</span><span>' + esc(p.firm) + '</span></span><h3>' + esc(p.title) + '</h3><p>' + esc(p.summary) + '</p><span class="brk open">[ Open ]</span></a>';
      }).join('') + '</div></div></section>';
    var groups = [], gi = {};
    P.forEach(function (p) { var k = p.firm || 'Personal'; if (!(k in gi)) { gi[k] = groups.length; groups.push([k, []]); } groups[gi[k]][1].push(p); });
    var gname = function (k) { return k === 'Zigurat' ? 'ZIGURAT' : k; };
    h += '<section class="sec idx" id="index"><div class="side mono" aria-hidden="true">Made here · ' + P.length + ' projects</div><div class="wrap"><div class="sh"><div><span class="chipl">Index</span><h2 class="h3 fi">Everything, by employer.</h2></div>' +
      '<div class="views"><button class="brk" type="button" data-view="text" aria-pressed="true">[ Text ]</button><button class="brk" type="button" data-view="grid" aria-pressed="false">[ Grid ]</button></div></div>' +
      '<div class="cols" id="vText">' + groups.map(function (g) {
        return '<div class="grp"><div class="mono gh">' + esc(gname(g[0])) + ' · ' + g[1].length + '</div>' + g[1].map(function (p, j) {
          return '<a class="row" href="#project/' + esc(p.slug) + '" data-slug="' + esc(p.slug) + '" style="--d:' + (j * 60) + 'ms"><span class="t">' + esc(p.title) + '</span><span class="rm"><span>' + esc(p.sector) + '</span><span class="mono">' + (yearOf(p) || '·') + '</span></span></a>';
        }).join('') + '</div>';
      }).join('') + '</div><div class="gridv" id="vGrid" hidden></div></div><div id="float" class="t-blue" aria-hidden="true"></div></section>';
    var stats = (S.stats || []).slice(0, 4);
    if (stats.length) h += '<section class="sec" id="numbers" style="padding-top:clamp(60px,7vw,100px)"><div class="wrap"><span class="chipl">In numbers</span><div class="nums">' + stats.map(function (s) {
      return '<div class="num" data-roll="' + esc(s.n) + '"><b><span class="sr">' + esc(s.n) + '</span><span class="odo" aria-hidden="true" data-v="' + esc(s.n) + '"></span></b><span>' + esc(s.text) + '</span></div>';
    }).join('') + '</div></div></section>';
    var certs = S.certificates.filter(function (c) { return /^\d{4}-\d/.test(c.key) && !/^9999/.test(c.key) && c.type !== 'Exam attempted'; })
      .sort(function (a, b) { return String(b.key).localeCompare(String(a.key), undefined, { numeric: true }); }).slice(0, 3);
    var rows = certs.map(function (c) { var d = dateOf(c.key); return { k: 'Certificate', t: c.title, m: c.date || '', n: isNew(d), href: 'tabs.html#certificates' }; })
      .concat(S.posts.slice(0, 3).map(function (p) { return { k: 'Post', t: p.title, m: p.topic, n: isNew(dateOf(p.date)), href: 'tabs.html#writing/' + p.slug }; }));
    h += '<section class="sec" id="latest"><div class="wrap two"><div><span class="chipl">Latest</span><h2 class="h3 fi">Writing and<br>certificates.</h2><p class="note">Anything added in the last 30 days carries a New tag.</p>' +
      '<a class="brk u more" href="tabs.html#writing">[ All writing ]</a></div><div class="list">' + rows.map(function (r, n) {
        return '<a class="lr" href="' + esc(r.href) + '" style="--d:' + (n * 70) + 'ms"><span class="mono k">' + r.k + '</span><span class="lt">' + esc(r.t) + '</span>' + (r.n ? '<span class="new">New</span>' : '') + '<span class="mono m">' + esc(r.m) + '</span></a>';
      }).join('') + '</div></div></section>';
    var faq = (site.faq || []).filter(function (f) { return f && f.q; });
    if (faq.length) h += '<section class="sec" id="faq" style="padding-bottom:clamp(70px,8vw,110px)"><div class="wrap two"><div><span class="chipl">For recruiters</span><h2 class="h3 fi">Quick answers.</h2></div><div class="list">' + faq.map(function (f, n) {
      return '<div class="qa' + (n ? '' : ' open') + '"><button class="q" type="button" aria-expanded="' + (n ? 'false' : 'true') + '"><span>' + esc(f.q) + '</span><i aria-hidden="true"></i></button><div class="a"><div><p>' + esc(f.a) + '</p></div></div></div>';
    }).join('') + '</div></div></section>';
    h += '<section class="end" id="contact" data-dark><div class="eglow" aria-hidden="true"></div><div class="wrap"><div class="sw">' + stamp(site.stamp || site.availability) + '</div><span class="chipl dk">Contact</span>' +
      '<p class="say">Something</p><p class="say b">worth modelling?</p><a class="tel" href="tel:' + esc(S.phoneTel) + '">' + esc(site.phone) + '</a>' +
      (S.hasEmail ? '<a class="mail u" href="mailto:' + esc(site.email) + '">' + esc(site.email) + '</a>' : '') +
      '<div class="foot"><span>© ' + S.year + ' ' + esc(site.name) + '</span><span class="links"><a class="u" href="' + esc(site.linkedin) + '">LinkedIn</a><a class="u" href="' + esc(site.github) + '">GitHub</a>' +
      '<a class="u" href="tabs.html#writing">Blog</a><a class="u" href="tabs.html#notes">BIM notes</a><a class="u" href="tabs.html">Full portfolio</a></span><button class="brk" id="toTop" type="button">[ Back to top ]</button></div></div></section></main>';
    h += '<button class="corner" id="corner" type="button" aria-label="Back to top"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" fill="none" stroke="#0b0b0b" stroke-width="1.8"/></svg></button>';
    h += '<div id="pv" role="dialog" aria-modal="true" aria-labelledby="pvT" hidden><div class="pv-top"><span class="mono" id="pvN"></span><span class="mono" id="pvF"></span><span class="sp"></span>' +
      '<button class="brk" id="pvPrev" type="button">[ Prev ]</button><button class="brk" id="pvNext" type="button">[ Next ]</button><button class="brk" id="pvClose" type="button">[ Close · Esc ]</button></div>' +
      '<div class="pv-body"><div><div class="pv-art t-dark dw" id="pvArt"></div><div class="pv-gal" id="pvGal"></div></div><div class="pv-info" id="pvInfo"><span class="mono" id="pvS" style="color:#a3a3a0"></span><h2 id="pvT"></h2><p id="pvSum"></p><dl id="pvFacts"></dl><ul id="pvDet"></ul></div></div>' +
      '<div class="pv-strip" id="pvStrip">' + P.map(function (p, i) { return '<button type="button" aria-label="' + esc(p.title) + '" data-i="' + i + '"></button>'; }).join('') + '</div></div>';
    h += '<div id="sr" role="dialog" aria-modal="true" aria-label="Search" hidden><div class="sr-box"><input id="srIn" type="search" placeholder="Search projects, writing, notes and certificates" autocomplete="off" aria-label="Search"><div id="srList" role="listbox"></div><div class="sr-hint mono">↑ ↓ to move · Enter to open · Esc to close</div></div></div>';
    return h;
  }

  window.FreshApp = function (app, S) {
    var r0 = (window.Route ? Route.parse() : { head: '' });
    if (TABS[r0.head]) { location.replace('tabs.html' + location.hash); return; }
    app.innerHTML = render(S);
    var P = S.projects, bySlug = {}; P.forEach(function (p, i) { bySlug[p.slug] = i; });
    var nav = $('#nav'), corner = $('#corner'), hero = $('#top'), proc = $('#process'), end = $('#contact'), pv = $('#pv');

    function draw(el) { if (!el) return; el.classList.remove('go'); void el.getBoundingClientRect(); requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('go'); }); }); }
    function reels(el) { el.innerHTML = String(el.getAttribute('data-v')).split('').map(function (ch) { return /\d/.test(ch) ? '<span class="reel"><span class="strip">' + '0123456789'.split('').map(function (n) { return '<i>' + n + '</i>'; }).join('') + '</span></span>' : '<span>' + esc(ch) + '</span>'; }).join(''); }
    function dw(el, d) { var s = document.createElement('span'); s.textContent = d; s.style.cssText = 'position:absolute;visibility:hidden;white-space:pre'; el.appendChild(s); var w = s.getBoundingClientRect().width; el.removeChild(s); return w; }
    function roll(el, val, stag) {
      var ds = String(val).split('').filter(function (c) { return /\d/.test(c); });
      $$('.strip', el).forEach(function (s, i) { var d = ds[i] || '0', rd = stag ? (i * .12) + 's' : '0s'; s.style.setProperty('--rd', rd); s.style.setProperty('--n', d); s.parentNode.style.setProperty('--rd', rd); s.parentNode.style.width = dw(el, d) + 'px'; });
    }
    $$('.odo', app).forEach(function (el) { reels(el); var w = dw(el, '0'); $$('.reel', el).forEach(function (r) { r.style.width = w + 'px'; }); });
    if (RM) $$('.num').forEach(function (n) { roll($('.odo', n), n.getAttribute('data-roll')); });

    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; var t = e.target; t.classList.add('in'); if (t.hasAttribute('data-roll')) roll($('.odo', t), t.getAttribute('data-roll'), true); io.unobserve(t); }); }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });
    $$('.fi,.rise,.num,.grp,.lr', app).forEach(function (el) { io.observe(el); });
    var mid = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('mid', e.isIntersecting); }); }, { rootMargin: '-38% 0px -38% 0px' });
    $$('.card', app).forEach(function (c) { mid.observe(c); });

    /* process */
    var layers = $$('.pl', app), texts = $$('.st', app), bars = $$('.bar', app), plod = $('#plod'), step = -1;
    function setStep(s) { step = s; layers.forEach(function (l, i) { l.classList.toggle('on', i === s); }); texts.forEach(function (t, i) { t.classList.toggle('on', i === s); }); bars.forEach(function (b, i) { b.classList.toggle('on', i === s); }); draw(layers[s]); if (plod) roll(plod, layers[s].getAttribute('data-lod')); }
    if (layers.length) new IntersectionObserver(function (es) { if (es[0].isIntersecting && step >= 0) draw(layers[step]); }, { threshold: .3 }).observe($('.p-art'));

    /* one scroll handler */
    var darks = $$('[data-dark]', app), links = $$('.nav nav a', app).filter(function (a) { return a.getAttribute('href').charAt(0) === '#'; }), secs = links.map(function (a) { return $(a.getAttribute('href')); }), ticking = false;
    function onScroll() {
      ticking = false; var y = scrollY, vh = innerHeight;
      nav.classList.toggle('light', !darks.some(function (s) { var r = s.getBoundingClientRect(); return r.top <= 44 && r.bottom > 44; }));
      if (y < vh * 1.3) hero.style.setProperty('--sy', y.toFixed(1));
      corner.classList.toggle('show', y > vh * .8);
      if (proc && layers.length) {
        var r = proc.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh))), n = layers.length;
        bars.forEach(function (b, i) { b.firstElementChild.style.setProperty('--f', Math.min(1, Math.max(0, p * n - i)).toFixed(3)); });
        var s = Math.min(n - 1, Math.floor(p * n)); if (s !== step) setStep(s);
      }
      var e = end.getBoundingClientRect(); end.style.setProperty('--p', Math.min(1, Math.max(0, (vh - e.top) / (vh * .85))).toFixed(3));
      var c = -1, bt = -1e9; secs.forEach(function (el, i) { var tp = el ? el.getBoundingClientRect().top : 1e9; if (tp < vh * .4 && tp > bt) { bt = tp; c = i; } });
      links.forEach(function (a, i) { a.classList.toggle('cur', i === c); });
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    addEventListener('resize', onScroll);
    var menuBtn = $('#menuBtn'), mobileMenu = matchMedia('(max-width: 900px)');
    function setMenu(open) {
      nav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      if (open) $('#mainMenu').scrollTop = 0;
    }
    menuBtn.onclick = function () { setMenu(!nav.classList.contains('open')); };
    mobileMenu.addEventListener('change', function () { setMenu(false); });
    function jump(sel) { var el = $(sel); if (el) el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); }
    $$('a[href^="#"]', app).forEach(function (a) {
      var href = a.getAttribute('href'); if (href.indexOf('#project/') === 0) return;
      a.addEventListener('click', function (ev) { ev.preventDefault(); setMenu(false); jump(href); });
    });
    corner.onclick = $('#toTop').onclick = function () { scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); };

    /* index: text or grid, and the floating drawing */
    $$('[data-view]', app).forEach(function (b) {
      b.onclick = function () {
        var g = b.getAttribute('data-view') === 'grid', grid = $('#vGrid');
        $$('[data-view]', app).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        if (g && !grid.childElementCount) grid.innerHTML = P.map(function (p) { return '<a class="gi" href="#project/' + esc(p.slug) + '" data-slug="' + esc(p.slug) + '">' + pic(p) + '<b>' + esc(p.title) + '</b><span class="mono">' + esc(p.firm) + ' · ' + esc(p.sector) + '</span></a>'; }).join('');
        $('#vText').hidden = g; grid.hidden = !g; var v = g ? grid : $('#vText'); v.classList.remove('vin'); void v.offsetWidth; v.classList.add('vin');
        if (!g) $$('.grp', app).forEach(function (x) { x.classList.add('in'); });
      };
    });
    var fl = $('#float'), fx = 0, fy = 0, tx = 0, ty = 0, fraf = 0;
    function follow() { fx += (tx - fx) * .18; fy += (ty - fy) * .18; fl.style.setProperty('--x', fx.toFixed(1) + 'px'); fl.style.setProperty('--y', fy.toFixed(1) + 'px'); fraf = fl.classList.contains('on') ? requestAnimationFrame(follow) : 0; }
    if (FINE) $$('.row', app).forEach(function (r) {
      var p = P[bySlug[r.getAttribute('data-slug')]];
      r.addEventListener('mouseenter', function (e) { fl.innerHTML = p.image ? '<img src="' + esc(p.image) + '" alt="">' : dg(p.kind); tx = e.clientX + 28; ty = e.clientY - 170; if (!fl.classList.contains('on')) { fx = tx; fy = ty; } fl.classList.add('on'); if (!fraf) fraf = requestAnimationFrame(follow); });
      r.addEventListener('mousemove', function (e) { tx = e.clientX + 28; ty = e.clientY - 170; });
      r.addEventListener('mouseleave', function () { fl.classList.remove('on'); });
    });
    addEventListener('scroll', function () { fl.classList.remove('on'); }, { passive: true });

    /* full-screen project view, linked as #project/<slug> */
    var cur = 0, opener = null, fromEl = null;
    function art(p, src) { var a = $('#pvArt'); a.innerHTML = src ? '<img src="' + esc(src) + '" alt="' + esc(p.title) + '">' : (p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '">' : dg(p.kind)); if (!src && !p.image) draw(a); }
    function fill(i) {
      cur = (i + P.length) % P.length; var p = P[cur], y = yearOf(p);
      $('#pvN').textContent = String(cur + 1).padStart(2, '0') + ' / ' + P.length; $('#pvF').textContent = p.firm + (y ? ' · ' + y : '');
      $('#pvS').textContent = p.sector + (p.place ? ' · ' + p.place : ''); $('#pvT').textContent = p.title; $('#pvSum').textContent = p.summary;
      $('#pvFacts').innerHTML = p.facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('');
      $('#pvDet').innerHTML = p.details.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('');
      art(p);
      var gal = (p.image ? [p.image] : []).concat(p.gallery || []);
      $('#pvGal').innerHTML = gal.length > 1 ? gal.map(function (g, j) { return '<button type="button" class="' + (j ? '' : 'on') + '" data-g="' + esc(g) + '" aria-label="Image ' + (j + 1) + '"><img src="' + esc(g) + '" alt="" loading="lazy"></button>'; }).join('') : '';
      $$('#pvStrip button').forEach(function (b, j) { b.classList.toggle('on', j === cur); b.setAttribute('aria-current', j === cur); });
      var inf = $('#pvInfo'); inf.classList.remove('sw'); void inf.offsetWidth; inf.classList.add('sw');
    }
    function open(i, from) {
      fill(i); if (!pv.hidden) return;
      opener = from || document.activeElement; pv.hidden = false; pv.scrollTop = 0; document.body.classList.add('lock'); pv.classList.add('open');
      var src = from && (from.querySelector('.pic') || from), r = src ? src.getBoundingClientRect() : null;
      if (!r || !r.width) r = { top: innerHeight / 2 - 60, bottom: innerHeight / 2 + 60, left: innerWidth / 2 - 100, right: innerWidth / 2 + 100 };
      pv.style.transition = 'none'; pv.style.clipPath = RM ? 'none' : 'inset(' + r.top + 'px ' + (innerWidth - r.right) + 'px ' + (innerHeight - r.bottom) + 'px ' + r.left + 'px round 16px)';
      void pv.offsetWidth; pv.style.transition = 'clip-path .75s cubic-bezier(.7,0,.2,1)'; pv.style.clipPath = RM ? 'none' : 'inset(0px 0px 0px 0px round 0px)';
      setTimeout(function () { $('#pvClose').focus({ preventScroll: true }); }, 60);
    }
    function shut() {
      if (pv.hidden) return; pv.classList.remove('open'); document.body.classList.remove('lock');
      if (RM) pv.hidden = true; else { pv.style.clipPath = 'inset(0px 0px 100% 0px round 0px)'; setTimeout(function () { if (!pv.classList.contains('open')) pv.hidden = true; }, 780); }
      if (opener && opener.focus) opener.focus({ preventScroll: true });
    }
    function show(r) { if (r.head === 'project' && r.slug in bySlug) open(bySlug[r.slug], fromEl); else shut(); fromEl = null; }
    var go = function (i, replace) { Route.go('project', P[(i + P.length) % P.length].slug, replace); };
    function close() { if (Route.parse().head === 'project') Route.go('', '', true); else shut(); }
    Route.on(show);
    app.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-slug]'); if (!a || e.metaKey || e.ctrlKey) return;
      e.preventDefault(); fl.classList.remove('on'); fromEl = a; go(bySlug[a.getAttribute('data-slug')]);
    });
    $('#pvPrev').onclick = function () { go(cur - 1, true); }; $('#pvNext').onclick = function () { go(cur + 1, true); }; $('#pvClose').onclick = close;
    $('#pvStrip').onclick = function (e) { var b = e.target.closest('button'); if (b) go(+b.getAttribute('data-i'), true); };
    $('#pvGal').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; $$('#pvGal button').forEach(function (x) { x.classList.toggle('on', x === b); }); art(P[cur], b.getAttribute('data-g')); };
    var sx = null; pv.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    pv.addEventListener('pointerup', function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 60 && e.pointerType !== 'mouse') go(cur + (e.clientX < sx ? 1 : -1), true); sx = null; });

    /* search */
    var sr = $('#sr'), srIn = $('#srIn'), srList = $('#srList'), sel = 0, items = [];
    var IDX = P.map(function (p) { return { k: 'Project', t: p.title, m: p.firm + ' · ' + p.sector, s: [p.title, p.firm, p.sector, p.place, p.summary].join(' ').toLowerCase(), go: function () { go(bySlug[p.slug]); } }; })
      .concat(S.posts.map(function (p) { return { k: 'Post', t: p.title, m: p.topic, s: (p.title + ' ' + p.topic + ' ' + p.paras.join(' ')).toLowerCase(), go: function () { location.href = 'tabs.html#writing/' + p.slug; } }; }))
      .concat(S.notes.map(function (n) { return { k: 'BIM note', t: n.title, m: n.tool, s: (n.title + ' ' + n.tool + ' ' + n.intro).toLowerCase(), go: function () { location.href = 'tabs.html#notes/' + n.slug; } }; }))
      .concat(S.certificates.map(function (c) { return { k: 'Certificate', t: c.title, m: c.issuer || c.type || '', s: (c.title + ' ' + (c.issuer || '') + ' ' + (c.type || '')).toLowerCase(), go: function () { location.href = 'tabs.html#certificates'; } }; }));
    function list() {
      var q = srIn.value.trim().toLowerCase(); items = (q ? IDX.filter(function (x) { return x.s.indexOf(q) >= 0; }) : IDX.slice(0, 6)).slice(0, 12); sel = 0;
      srList.innerHTML = items.length ? items.map(function (x, i) { return '<button type="button" class="sri' + (i ? '' : ' on') + '" role="option" data-j="' + i + '"><span class="mono">' + esc(x.k) + '</span><b>' + esc(x.t) + '</b><span class="mono m">' + esc(x.m) + '</span></button>'; }).join('') : '<p class="mono none">Nothing found. Try hospital, Revit or IFC.</p>';
    }
    var shortSearch = matchMedia('(max-width: 560px)'), fullPrompt = srIn.placeholder;
    function updatePrompt() { srIn.placeholder = shortSearch.matches ? 'Search portfolio' : fullPrompt; }
    shortSearch.addEventListener('change', updatePrompt);
    function openSR() { setMenu(false); updatePrompt(); sr.hidden = false; srIn.value = ''; list(); srIn.focus(); }
    function closeSR() { sr.hidden = true; }
    function pick(j) { var x = items[j]; if (x) { closeSR(); x.go(); } }
    srIn.addEventListener('input', list);
    srList.addEventListener('click', function (e) { var b = e.target.closest('.sri'); if (b) pick(+b.getAttribute('data-j')); });
    sr.addEventListener('click', function (e) { if (e.target === sr) closeSR(); });
    srIn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var n = Math.max(1, items.length); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + n) % n; $$('.sri').forEach(function (b, i) { b.classList.toggle('on', i === sel); }); var c = $$('.sri')[sel]; if (c) c.scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); pick(sel); }
    });
    $('#srBtn').onclick = openSR;

    /* FAQ */
    $$('.q', app).forEach(function (b) { b.onclick = function () { var o = b.parentElement.classList.toggle('open'); b.setAttribute('aria-expanded', o); }; });

    /* keys */
    addEventListener('keydown', function (e) {
      var intro = $('#intro');
      if (html.classList.contains('intro') && intro && !intro.classList.contains('skip') && ['Escape', 'Enter', ' '].indexOf(e.key) >= 0) { intro.classList.add('skip'); heroIn(0); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); sr.hidden ? openSR() : closeSR(); return; }
      if (!sr.hidden) { if (e.key === 'Escape') closeSR(); return; }
      if (!pv.hidden) {
        if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(cur + 1, true); else if (e.key === 'ArrowLeft') go(cur - 1, true);
        else if (e.key === 'Tab') { var f = $$('button', pv), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
        return;
      }
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); return; }
      if (e.key === '/' && !/input|textarea/i.test(e.target.tagName)) { e.preventDefault(); openSR(); }
    });

    /* the hero comes in as the intro wipes away */
    var heroDone = false;
    function heroIn(delay) { setTimeout(function () { if (heroDone) return; heroDone = true; html.classList.add('hero-in'); onScroll(); }, delay); }
    var intro = $('#intro');
    if (intro) intro.addEventListener('click', function () { intro.classList.add('skip'); heroIn(0); });
    heroIn(html.classList.contains('intro') && !RM ? Math.max(0, 2600 - performance.now()) : 0);
    onScroll();
    var r = Route.parse();
    if (r.head === 'project') show(r);
    else if (r.head && !r.slug) { var t = document.getElementById(r.head === 'selected' ? 'work' : r.head); if (t) requestAnimationFrame(function () { t.scrollIntoView(); }); }
  };
})();
