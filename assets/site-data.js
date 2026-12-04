/* Loads /content/*.json, fills in derived values (numbering, counts, years) and starts the page. */
(function () {
  'use strict';
  var FILES = ['site', 'projects', 'experience', 'education', 'certificates', 'notes', 'knowledge', 'posts'];
  var ORDER = ['health', 'data', 'arch', 'edu', 'study', 'research', 'code'];
  var WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  var MONTHS = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12' };
  var SHORT = { 'Bentley Systems': 'Bentley', 'LinkedIn Learning': 'LinkedIn' };

  function pad(n) { return String(n).padStart(2, '0'); }
  function img(p) { return p ? String(p).replace(/^\/+/, '') : ''; }
  function arr(x) { return Array.isArray(x) ? x.filter(function (v) { return v !== null && v !== undefined && v !== ''; }) : []; }
  function str(x) { return x == null ? '' : String(x); }
  function slugify(t) { return str(t).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item'; }
  function slugs(list) { var seen = {}; list.forEach(function (x) { var b = slugify(x.title), s = b, n = 2; while (seen[s]) s = b + '-' + n++; seen[s] = 1; x.slug = s; }); return list; }
  function keyFromDate(d) {
    var m = str(d).toLowerCase().match(/([a-z]{3})[a-z]*\s+(\d{4})/), y = str(d).match(/\d{4}/);
    if (m) return m[2] + '-' + MONTHS[m[1]];
    return y ? y[0] : '0000';
  }

  function adapt(raw) {
    var S = {};
    var site = raw.site || {};
    site.about = site.about || {};
    site.about.portrait = img(site.about.portrait);
    site.heroLines = arr(site.heroLines).concat(['', '', '']).slice(0, 3);
    ['ticker'].forEach(function (k) { site[k] = arr(site[k]); });
    site.about.credentials = arr(site.about.credentials);
    site.about.paragraphs = arr(site.about.paragraphs);
    site.footer = site.footer || {};
    ['basedIn', 'workingOn', 'colophon'].forEach(function (k) { site.footer[k] = arr(site.footer[k]); });
    site.contact = site.contact || {};
    S.site = site;

    var projects = arr((raw.projects || {}).projects).map(function (p, i) { return { p: p, i: i }; });
    projects.sort(function (a, b) {
      var ca = ORDER.indexOf(a.p.cat), cb = ORDER.indexOf(b.p.cat);
      return (ca < 0 ? 99 : ca) - (cb < 0 ? 99 : cb) || a.i - b.i;
    });
    S.projects = projects.map(function (x, i) {
      var p = x.p;
      return Object.assign({}, p, {
        n: pad(i + 1), kind: p.kind || 'plan', image: img(p.image), featured: !!p.featured,
        sector: str(p.sector), place: str(p.place), firm: str(p.firm), summary: str(p.summary),
        details: arr(p.details), facts: arr(p.facts).map(function (f) { return [str(f.label), str(f.value)]; }),
        gallery: arr(p.gallery).map(function (g) { return img(typeof g === 'object' ? g.image : g); }).filter(Boolean)
      });
    });
    slugs(S.projects);
    var nFeat = S.projects.filter(function (p) { return p.featured; }).length;
    var nCode = S.projects.filter(function (p) { return p.cat === 'code'; }).length;
    S.featuredLabel = (WORDS[nFeat] || nFeat) + ' project' + (nFeat === 1 ? '' : 's') + ' in depth';

    S.stats = arr(site.about.stats).map(function (s, i) {
      return { letter: '(' + 'abcdefghij'[i] + ')', text: str(s.text),
        n: str(s.n).replace('{projects}', S.projects.length).replace('{software}', nCode).replace('{featured}', nFeat) };
    });
    S.capabilities = arr(site.capabilities).map(function (c, i) { return Object.assign({}, c, { num: pad(i + 1), tools: arr(c.tools) }); });
    var steps = arr(site.process);
    S.process = steps.map(function (s, i) { return Object.assign({}, s, { label: 'Step ' + (i + 1), mark: i === steps.length - 1 ? '■' : '→' }); });

    S.experience = arr((raw.experience || {}).roles).map(function (r) { return Object.assign({}, r, { points: arr(r.points), tags: arr(r.tags) }); });
    var edu = raw.education || {};
    S.education = arr(edu.degrees).map(function (e) { return Object.assign({}, e, { items: arr(e.items).map(function (x) { return [str(x.label), str(x.value)]; }) }); });
    S.eduStats = arr(edu.stats).map(function (s) { return { n: str(s.n), t: str(s.text) }; });

    var cf = raw.certificates || {};
    S.certificates = arr(cf.certificates).map(function (c) {
      return Object.assign({}, c, { img: img(c.img), fit: c.fit || 'cert', idLabel: c.idLabel || 'ID', key: c.key || keyFromDate(c.date), cid: str(c.cid), skills: str(c.skills) });
    });
    var held = S.certificates.filter(function (c) { return c.type !== 'Exam attempted'; });
    var years = held.map(function (c) { return Number(String(c.key).slice(0, 4)) || 0; });
    var year = new Date().getFullYear(); if (years.indexOf(year) < 0) year = Math.max.apply(null, years.concat([0]));
    var issuers = [];
    S.certificates.forEach(function (c) { if (c.issuer && issuers.indexOf(c.issuer) < 0) issuers.push(c.issuer); });
    S.certIssuers = issuers.map(function (i) { return [i, SHORT[i] || i]; });
    var extra = cf.extraStat && cf.extraStat.n ? { n: str(cf.extraStat.n), t: str(cf.extraStat.text) } : { n: String(issuers.length), t: 'Issuing organisations' };
    S.certStats = [{ n: String(held.length), t: 'Certificates, courses and memberships' },
      { n: String(years.filter(function (y) { return y === year; }).length), t: 'Earned in ' + year }, extra];
    S.award = Object.assign({ show: false, chips: [] }, cf.award || {});
    S.award.chips = arr(S.award.chips);

    S.notes = slugs(arr((raw.notes || {}).notes).map(function (n) { return Object.assign({}, n, { tool: str(n.tool), intro: str(n.intro), points: arr(n.points) }); }));
    S.knowledge = arr((raw.knowledge || {}).items).map(function (k) { return Object.assign({}, k, { formats: arr(k.formats), text: str(k.text) }); });
    S.posts = arr((raw.posts || {}).posts).map(function (p) {
      var paras = str(p.body).split(/\n\s*\n/).map(function (s) { return s.replace(/\s*\n\s*/g, ' ').trim(); }).filter(Boolean);
      var words = paras.join(' ').split(/\s+/).filter(Boolean).length;
      return Object.assign({}, p, { topic: str(p.topic), date: str(p.date), paras: paras.length ? paras : [''], mins: Math.max(1, Math.round(words / 200)) + ' min read' });
    });
    slugs(S.posts);
    slugs(S.certificates);

    var now = new Date();
    S.year = String(now.getFullYear());
    S.mark = str(site.shortName || site.name).toUpperCase();
    S.initials = str(site.name).split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
    S.phoneTel = str(site.phone).replace(/[^+\d]/g, '');
    S.tickerText = site.ticker.join(' / ');
    S.hasEmail = !!site.email;
    S.country = str(site.region).split(',').pop().trim();
    return S;
  }

  var Route = window.Route = {
    parse: function () {
      var h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) { h = location.hash.slice(1); }
      var i = h.indexOf('/');
      return i < 0 ? { head: h, slug: '' } : { head: h.slice(0, i), slug: h.slice(i + 1) };
    },
    go: function (head, slug, replace) {
      var url = location.pathname + location.search + (head ? '#' + head + (slug ? '/' + slug : '') : '');
      try { history[replace ? 'replaceState' : 'pushState'](null, '', url); } catch (e) { location.hash = head + (slug ? '/' + slug : ''); return; }
      Route.emit();
    },
    clear: function () { Route.go('', '', true); },
    emit: function () { window.dispatchEvent(new CustomEvent('site:route', { detail: Route.parse() })); },
    on: function (fn) { var h = function () { fn(Route.parse()); }; window.addEventListener('site:route', h); return h; },
    off: function (h) { window.removeEventListener('site:route', h); },
    layout: function () { return document.body.getAttribute('data-layout') || 'one'; },
    url: function (head, slug) { return location.origin + location.pathname + '#' + head + (slug ? '/' + slug : ''); },
    base: function () { return location.origin + location.pathname.replace(/[^/]*$/, ''); },
    share: function (slug) { return Route.base() + 'blog/' + slug + '.html'; }
  };
  window.addEventListener('popstate', Route.emit);
  window.addEventListener('hashchange', Route.emit);

  function fail(msg) {
    var el = document.getElementById('app');
    el.removeAttribute('aria-busy');
    el.innerHTML = '<div class="boot-error"><p class="boot-mark">siddharth.</p><p>' + msg + '</p><p><a href="">Try again</a></p></div>';
  }

  window.bootSite = function (root) {
    var base = document.querySelector('meta[name="content-base"]');
    var dir = base ? base.content : 'content/';
    Promise.all(FILES.map(function (f) {
      return fetch(dir + f + '.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(f + '.json: ' + r.status); return r.json(); });
    })).then(function (list) {
      var raw = {}; FILES.forEach(function (f, i) { raw[f] = list[i]; });
      window.SITE = adapt(raw);
      var app = document.getElementById('app');
      app.textContent = '';
      app.removeAttribute('aria-busy');
      if (typeof root === 'function') root(app, window.SITE); else DC.mount(app, root, {});
      document.documentElement.classList.add('ready');
      var h = location.hash.slice(1);
      if (h && h.indexOf('/') < 0 && root === 'Studio') requestAnimationFrame(function () { var t = document.getElementById(h); if (t) t.scrollIntoView(); });
    }).catch(function (e) {
      console.error(e);
      fail('The content files could not be loaded (' + e.message + '). If you opened this file directly from your computer, run it through a local server or open the live site instead.');
    });
  };
})();
