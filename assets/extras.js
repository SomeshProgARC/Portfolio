/* Site-wide UI that exists only on the live website: header, tools, search, theme. */
(function () {
  'use strict';
  var ICON_SEARCH = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="7" cy="7" r="5"></circle><path d="M11 11l3.5 3.5"></path></svg>';
  var ICON_MOON = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M13.5 9.6A5.6 5.6 0 0 1 6.4 2.5a5.6 5.6 0 1 0 7.1 7.1z"></path></svg>';
  var ICON_SUN = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="8" cy="8" r="3"></circle><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M3 13l1.4-1.4M11.6 4.4L13 3"></path></svg>';

  /* ---------------- theme ---------------- */
  var Theme = window.Theme = {
    get: function () { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; },
    set: function (t, save) {
      document.documentElement.setAttribute('data-theme', t);
      var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', t === 'dark' ? '#0b0b0b' : '#1740c9');
      if (save) try { localStorage.setItem('theme', t); } catch (e) {}
      window.dispatchEvent(new CustomEvent('site:theme'));
    }
  };
  try {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    var follow = function (e) { var saved = null; try { saved = localStorage.getItem('theme'); } catch (x) {} if (!saved) Theme.set(e.matches ? 'dark' : 'light'); };
    if (mq.addEventListener) mq.addEventListener('change', follow); else if (mq.addListener) mq.addListener(follow);
  } catch (e) {}

  /* ---------------- NavTools: search, theme, layout switch ---------------- */
  DC.register('NavTools', {
    tpl: '<div class="navtools" data-tone="{{ tone }}">' +
      '<button type="button" class="nt-btn nt-search" onClick="{{ search }}" aria-label="Search the site">' + ICON_SEARCH + '<span class="nt-label">Search</span><kbd class="nt-kbd">{{ kbd }}</kbd></button>' +
      '<button type="button" class="nt-btn" onClick="{{ toggle }}" aria-label="{{ themeLabel }}" title="{{ themeLabel }}"><sc-if value="{{ dark }}">' + ICON_SUN + '</sc-if><sc-if value="{{ light }}">' + ICON_MOON + '</sc-if></button>' +
      '<div class="nt-switch" role="group" aria-label="Layout"><a href="index.html" aria-current="{{ oneCur }}">One page</a><a href="tabs.html" aria-current="{{ tabsCur }}">Tabs</a></div>' +
      '</div>',
    make: function (DCLogic) {
      return class NavTools extends DCLogic {
        componentDidMount() { this.onTheme = () => this.setState({}); window.addEventListener('site:theme', this.onTheme); }
        componentWillUnmount() { window.removeEventListener('site:theme', this.onTheme); }
        renderVals() {
          var dark = Theme.get() === 'dark', tabs = (this.props.layout || Route.layout()) === 'tabs';
          var mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
          return {
            tone: this.props.tone || 'plain', kbd: mac ? '⌘K' : 'Ctrl K', dark: dark, light: !dark,
            themeLabel: dark ? 'Switch to light mode' : 'Switch to dark mode',
            oneCur: tabs ? 'false' : 'page', tabsCur: tabs ? 'page' : 'false',
            search: function () { window.dispatchEvent(new CustomEvent('site:search')); },
            toggle: function () { Theme.set(dark ? 'light' : 'dark', true); }
          };
        }
      };
    }
  });

  /* ---------------- SiteBar: header for the one-page layout ---------------- */
  var SECTIONS = [['about', 'About'], ['selected', 'Work'], ['index', 'Projects'], ['experience', 'Experience'], ['education', 'Education'], ['certificates', 'Certificates'], ['contact', 'Contact']];
  DC.register('SiteBar', {
    tpl: '<header class="sitebar" data-show="{{ show }}">' +
      '<div class="sb-in">' +
      '<a class="sb-logo" href="#top" aria-label="{{ site.name }}, back to top"><span class="sb-mark" aria-hidden="true">{{ S.initials }}</span><span class="sb-name">{{ site.name }}</span></a>' +
      '<nav class="sb-links" aria-label="Sections"><sc-for list="{{ links }}" as="l"><a href="{{ l.href }}" aria-current="{{ l.cur }}">{{ l.label }}</a></sc-for><a class="sb-blog" href="tabs.html#writing">Blog</a></nav>' +
      '<dc-import name="NavTools" layout="one"></dc-import>' +
      '</div></header>',
    make: function (DCLogic, SITE) {
      return class SiteBar extends DCLogic {
        constructor(p) { super(p); this.state = { show: false, active: '' }; }
        componentDidMount() {
          var tick = false;
          this.onScroll = () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; this.measure(); }); };
          window.addEventListener('scroll', this.onScroll, { passive: true });
          window.addEventListener('resize', this.onScroll);
          setTimeout(() => this.measure(), 0);
        }
        componentWillUnmount() { window.removeEventListener('scroll', this.onScroll); window.removeEventListener('resize', this.onScroll); }
        measure() {
          var hero = document.querySelector('header.hero'), y = window.scrollY || 0;
          var show = y > (hero ? hero.offsetHeight - 80 : 600), mid = window.innerHeight * 0.4, active = '';
          SECTIONS.forEach(function (s) { var el = document.getElementById(s[0]); if (el && el.getBoundingClientRect().top <= mid) active = s[0]; });
          if (show !== this.state.show || active !== this.state.active) this.setState({ show: show, active: active });
        }
        renderVals() {
          var a = this.state.active;
          return { site: SITE.site, S: SITE, show: this.state.show ? 'true' : 'false',
            links: SECTIONS.map(function (s) { return { key: s[0], href: '#' + s[0], label: s[1], cur: s[0] === a ? 'location' : 'false' }; }) };
        }
      };
    }
  });

  /* ---------------- Search (Ctrl/Cmd + K, or /) ---------------- */
  DC.register('Search', {
    tpl: '<sc-if value="{{ open }}"><div class="search" role="dialog" aria-modal="true" aria-label="Search the site">' +
      '<button type="button" class="search-scrim" tabindex="-1" aria-label="Close search" onClick="{{ close }}"></button>' +
      '<div class="search-box">' +
      '<div class="search-row">' + ICON_SEARCH + '<input type="search" class="search-input" placeholder="{{ prompt }}" aria-label="Search" autocomplete="off" spellcheck="false" oninput="{{ onInput }}" onkeydown="{{ onKey }}"><button type="button" class="search-esc" onClick="{{ close }}">Esc</button></div>' +
      '<p class="search-hint">{{ hint }}</p>' +
      '<ul class="search-list" role="listbox" aria-label="Results"><sc-for list="{{ results }}" as="r"><li role="option" aria-selected="{{ r.sel }}"><button type="button" class="search-item" onClick="{{ r.go }}" onmouseenter="{{ r.hover }}"><span class="si-type">{{ r.type }}</span><span class="si-main"><span class="si-title">{{ r.title }}</span><span class="si-sub">{{ r.sub }}</span></span></button></li></sc-for></ul>' +
      '<sc-if value="{{ empty }}"><p class="search-empty">Nothing matches “{{ q }}”.</p></sc-if>' +
      '</div></div></sc-if>',
    make: function (DCLogic, SITE) {
      return class Search extends DCLogic {
        constructor(p) { super(p); this.state = { open: false, q: '', sel: 0 }; }
        componentDidMount() {
          this.shortSearch = matchMedia('(max-width: 600px)');
          this.onWidth = () => { if (this.state.open) this.setState({}); };
          this.shortSearch.addEventListener('change', this.onWidth);
          this.onOpen = () => this.show();
          this.onKey = (e) => {
            var typing = /input|textarea|select/i.test((e.target && e.target.tagName) || '') || (e.target && e.target.isContentEditable);
            if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); this.state.open ? this.hide() : this.show(); }
            else if (e.key === '/' && !typing && !this.state.open) { e.preventDefault(); this.show(); }
          };
          window.addEventListener('site:search', this.onOpen);
          document.addEventListener('keydown', this.onKey);
        }
        componentWillUnmount() { this.shortSearch.removeEventListener('change', this.onWidth); window.removeEventListener('site:search', this.onOpen); document.removeEventListener('keydown', this.onKey); }
        show() {
          if (this.state.open) return;
          this.back = document.activeElement;
          this.setState({ open: true, q: '', sel: 0 });
          document.documentElement.style.overflow = 'hidden';
          requestAnimationFrame(() => { var i = this.__host.querySelector('.search-input'); if (i) { i.value = ''; i.focus(); } });
        }
        hide(keepFocus) {
          if (!this.state.open) return;
          this.setState({ open: false });
          document.documentElement.style.overflow = '';
          if (!keepFocus && this.back && this.back.focus) try { this.back.focus({ preventScroll: true }); } catch (e) {}
        }
        index() {
          if (this._items) return this._items;
          var tabs = Route.layout() === 'tabs', self = this, it = [];
          function scrollTo(id, tab) {
            return function () {
              self.hide(true);
              if (tabs) Route.go(tab || id); else { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }); history.replaceState(null, '', '#' + id); }
            };
          }
          function page(head, slug) { return function () { self.hide(true); if (tabs) Route.go(head, slug); else location.href = 'tabs.html#' + head + (slug ? '/' + slug : ''); }; }
          SITE.projects.forEach(function (p) { it.push({ key: 'p:' + p.slug, type: 'Project', title: p.title, sub: [p.sector, p.place, p.firm].filter(Boolean).join(' · '), text: [p.title, p.sector, p.place, p.firm, p.summary, p.details.join(' ')].join(' '), go: function () { self.hide(true); Route.go('project', p.slug); } }); });
          SITE.posts.forEach(function (p) { it.push({ key: 'b:' + p.slug, type: 'Blog', title: p.title, sub: [p.topic, p.mins].filter(Boolean).join(' · '), text: [p.title, p.topic, p.paras.join(' ')].join(' '), go: page('writing', p.slug) }); });
          SITE.notes.forEach(function (n) { it.push({ key: 'n:' + n.slug, type: 'BIM note', title: n.title, sub: n.tool, text: [n.title, n.tool, n.intro, n.points.join(' ')].join(' '), go: page('notes', n.slug) }); });
          SITE.certificates.forEach(function (c) { it.push({ key: 'c:' + c.slug, type: 'Certificate', title: c.title, sub: [c.issuer, c.date].filter(Boolean).join(' · '), text: [c.title, c.issuer, c.skills, c.type].join(' '), go: scrollTo('certificates') }); });
          SITE.knowledge.forEach(function (k, i) { it.push({ key: 'k:' + i, type: 'Knowledge', title: k.title, sub: k.formats.join(', '), text: [k.title, k.text, k.formats.join(' ')].join(' '), go: page('knowledge', '') }); });
          SITE.experience.forEach(function (r, i) { it.push({ key: 'e:' + i, type: 'Experience', title: r.title + ', ' + r.org, sub: r.period, text: [r.title, r.org, r.focus, r.points.join(' '), r.tags.join(' ')].join(' '), go: scrollTo('experience') }); });
          SITE.education.forEach(function (e, i) { it.push({ key: 'd:' + i, type: 'Education', title: e.prog, sub: e.school, text: [e.prog, e.school, e.aff].join(' '), go: scrollTo('education') }); });
          it.forEach(function (x) { x.hay = x.text.toLowerCase(); x.low = x.title.toLowerCase(); });
          var go = [['About', 'about'], ['Selected work', 'selected', 'home'], ['All projects', 'index', 'work'], ['Experience', 'experience'], ['Education', 'education'], ['Certificates', 'certificates'], ['Contact', 'contact']];
          this._quick = go.map(function (g) { return { key: 'q:' + g[1], type: 'Go to', title: g[0], sub: '', go: scrollTo(g[1], g[2]) }; })
            .concat([{ key: 'q:writing', type: 'Go to', title: 'Blog', sub: SITE.posts.length + ' posts', go: page('writing', '') }, { key: 'q:notes', type: 'Go to', title: 'BIM notes', sub: SITE.notes.length + ' notes', go: page('notes', '') }]);
          return (this._items = it);
        }
        list() {
          var all = this.index(), q = this.state.q.trim().toLowerCase();
          if (!q) return this._quick;
          var words = q.split(/\s+/);
          return all.map(function (x) {
            if (!words.every(function (w) { return x.hay.indexOf(w) >= 0 || x.low.indexOf(w) >= 0; })) return null;
            var sc = x.low.indexOf(q) === 0 ? 3 : x.low.indexOf(q) >= 0 ? 2 : words.every(function (w) { return x.low.indexOf(w) >= 0; }) ? 1 : 0;
            return { x: x, sc: sc };
          }).filter(Boolean).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 12).map(function (r) { return r.x; });
        }
        renderVals() {
          var s = this.state, self = this, res = s.open ? this.list() : [], sel = Math.min(s.sel, Math.max(0, res.length - 1));
          this._res = res;
          return {
            prompt: this.shortSearch && this.shortSearch.matches ? 'Search portfolio' : 'Search projects, posts, notes, certificates…',
            open: s.open, q: s.q, empty: s.open && s.q.trim() && !res.length,
            hint: s.q.trim() ? res.length + ' result' + (res.length === 1 ? '' : 's') + ' · ↑ ↓ to move, Enter to open' : 'Jump to a section, or type to search everything',
            results: res.map(function (r, i) { return { key: r.key, type: r.type, title: r.title, sub: r.sub, sel: i === sel ? 'true' : 'false', go: r.go, hover: function () { if (self.state.sel !== i) self.setState({ sel: i }); } }; }),
            close: function () { self.hide(); },
            onInput: function (e) { self.setState({ q: e.target.value, sel: 0 }); },
            onKey: function (e) {
              var n = self._res.length;
              if (e.key === 'Escape') { e.preventDefault(); self.hide(); }
              else if (e.key === 'ArrowDown') { e.preventDefault(); if (n) self.setState({ sel: (sel + 1) % n }); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); if (n) self.setState({ sel: (sel - 1 + n) % n }); }
              else if (e.key === 'Enter') { e.preventDefault(); if (self._res[sel]) self._res[sel].go(); }
              else if (e.key === 'Tab') { e.preventDefault(); }
              requestAnimationFrame(function () { var c = self.__host.querySelector('[aria-selected="true"]'); if (c) c.scrollIntoView({ block: 'nearest' }); });
            }
          };
        }
      };
    }
  });
})();
