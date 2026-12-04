/* dc-lite: renders the portfolio's design components in the browser.
   Templates use {{ path }}, <sc-if value>, <sc-for list as>, <dc-import name>, onClick="{{ fn }}".
   Updates are keyed and in place, so animations only play on elements that are really new. */
(function () {
  'use strict';
  var SVGNS = 'http://www.w3.org/2000/svg';
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var REG = {};
  var TPL = {};

  function lookup(scope, path) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    if (/^'[^']*'$|^"[^"]*"$/.test(path)) return path.slice(1, -1);
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function value(raw, scope) {
    if (raw == null) return undefined;
    var m = raw.match(/^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/);
    if (m) return lookup(scope, m[1]);
    return interp(raw, scope);
  }
  function interp(s, scope) {
    if (s.indexOf('{{') < 0) return s;
    return s.replace(HOLE, function (_, p) { var v = lookup(scope, p); return v == null || v === false ? '' : String(v); });
  }
  function keyOf(it, i) {
    if (it && typeof it === 'object') { var k = it.key != null ? it.key : (it.title != null ? it.title : it.label); if (k != null) return 'k:' + k; }
    return 'i:' + i;
  }
  function camel(n) { return n.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); }); }

  function bind(el) {
    if (!el.__on) return;
    el.__bound = el.__bound || {};
    Object.keys(el.__on).forEach(function (ev) {
      if (el.__bound[ev]) return;
      el.__bound[ev] = true;
      el.addEventListener(ev, function (e) { var h = el.__on && el.__on[ev]; if (typeof h === 'function') h(e); });
    });
  }

  function build(t, scope) {
    if (t.nodeType === 3) return [document.createTextNode(interp(t.data, scope))];
    if (t.nodeType !== 1) return [];
    var tag = t.localName, out = [], i, c;
    if (tag === 'sc-for') {
      var list = value(t.getAttribute('list'), scope) || [], as = t.getAttribute('as') || 'item';
      list.forEach(function (it, idx) {
        var s = Object.create(scope); s[as] = it;
        var k = keyOf(it, idx);
        for (c = t.firstChild; c; c = c.nextSibling) build(c, s).forEach(function (n) { if (n.nodeType === 1) n.__k = k + '|' + (n.__k || ''); out.push(n); });
      });
      return out;
    }
    if (tag === 'sc-if') {
      var expr = t.getAttribute('value');
      if (!value(expr, scope)) return [];
      for (c = t.firstChild; c; c = c.nextSibling) build(c, scope).forEach(function (n) { if (n.nodeType === 1 && n.__k == null) n.__k = 'if:' + expr; out.push(n); });
      return out;
    }
    if (tag === 'dc-import') {
      var host = document.createElement('dc-host'), props = {};
      for (i = 0; i < t.attributes.length; i++) {
        var a = t.attributes[i];
        if (a.name === 'name' || a.name.indexOf('hint-') === 0) continue;
        props[camel(a.name)] = value(a.value, scope);
      }
      host.__import = { name: t.getAttribute('name'), props: props };
      return [host];
    }
    var el = t.namespaceURI === SVGNS ? document.createElementNS(SVGNS, t.localName) : document.createElement(tag);
    for (i = 0; i < t.attributes.length; i++) {
      var at = t.attributes[i], n = at.name;
      if (n.indexOf('hint-') === 0) continue;
      if (n.length > 2 && n.slice(0, 2) === 'on' && at.value.indexOf('{{') >= 0) {
        el.__on = el.__on || {}; el.__on[n.slice(2)] = value(at.value, scope); continue;
      }
      el.setAttribute(n, interp(at.value, scope));
    }
    bind(el);
    for (c = t.firstChild; c; c = c.nextSibling) build(c, scope).forEach(function (n) { el.appendChild(n); });
    return [el];
  }

  function same(a, b) { return a.nodeType === b.nodeType && a.nodeName === b.nodeName && (a.nodeType !== 1 || a.__k == b.__k || (a.__k == null && b.__k == null)); }
  function shallowEq(a, b) {
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (var i = 0; i < ka.length; i++) if (a[ka[i]] !== b[ka[i]]) return false;
    return true;
  }

  function morphNode(o, n) {
    if (o.nodeType === 3) { if (o.data !== n.data) o.data = n.data; return; }
    if (o.nodeName === 'DC-HOST') {
      var inst = o.__inst, np = n.__import.props;
      if (inst && !shallowEq(inst.props, np)) { inst.props = np; inst.__render(); }
      return;
    }
    var i, a;
    for (i = o.attributes.length - 1; i >= 0; i--) { a = o.attributes[i].name; if (!n.hasAttribute(a)) o.removeAttribute(a); }
    for (i = 0; i < n.attributes.length; i++) { a = n.attributes[i]; if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value); }
    o.__on = n.__on; bind(o);
    morphChildren(o, Array.prototype.slice.call(n.childNodes));
  }

  function morphChildren(p, next) {
    var old = Array.prototype.slice.call(p.childNodes), used = new Set(), keyed = new Map(), res = [], oi = 0;
    old.forEach(function (o) { if (o.nodeType === 1 && o.__k != null) keyed.set(o.nodeName + '#' + o.__k, o); });
    next.forEach(function (n) {
      var m = null;
      if (n.nodeType === 1 && n.__k != null) {
        var c = keyed.get(n.nodeName + '#' + n.__k); if (c && !used.has(c)) m = c;
      } else {
        while (oi < old.length && (used.has(old[oi]) || (old[oi].nodeType === 1 && old[oi].__k != null))) oi++;
        if (oi < old.length && same(old[oi], n)) { m = old[oi]; oi++; }
      }
      if (m) { used.add(m); morphNode(m, n); res.push(m); } else res.push(n);
    });
    old.forEach(function (o) { if (!used.has(o)) { unmount(o); p.removeChild(o); } });
    for (var i = 0; i < res.length; i++) { var cur = p.childNodes[i]; if (cur !== res[i]) p.insertBefore(res[i], cur || null); }
  }

  function unmount(node) {
    if (node.nodeType !== 1) return;
    var hosts = node.nodeName === 'DC-HOST' ? [node] : [];
    Array.prototype.push.apply(hosts, node.querySelectorAll ? node.querySelectorAll('dc-host') : []);
    hosts.forEach(function (h) { var x = h.__inst; if (x && x.componentWillUnmount) try { x.componentWillUnmount(); } catch (e) { console.error(e); } h.__inst = null; });
  }

  function mountHosts(root) {
    var hs = root.querySelectorAll('dc-host');
    for (var i = 0; i < hs.length; i++) if (!hs[i].__inst && hs[i].__import) mount(hs[i], hs[i].__import.name, hs[i].__import.props);
  }

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (p, cb) {
    this.state = Object.assign({}, this.state, typeof p === 'function' ? p(this.state, this.props) : p);
    if (this.__render) this.__render();
    if (cb) cb();
  };

  function template(name) {
    if (!TPL[name]) { var t = document.createElement('template'); t.innerHTML = REG[name].tpl; TPL[name] = t.content; }
    return TPL[name];
  }

  function mount(host, name, props) {
    var def = REG[name];
    if (!def) { console.error('Unknown component', name); return; }
    var Cls = def.cls || (def.cls = def.make(DCLogic, window.SITE));
    var inst = new Cls(props || {});
    host.__inst = inst;
    inst.__host = host;
    inst.__render = function () {
      var vals;
      try { vals = inst.renderVals(); } catch (e) { console.error(name, e); return; }
      var nodes = [], t = template(name);
      for (var c = t.firstChild; c; c = c.nextSibling) Array.prototype.push.apply(nodes, build(c, vals));
      morphChildren(host, nodes);
      mountHosts(host);
    };
    inst.__render();
    if (inst.componentDidMount) try { inst.componentDidMount(); } catch (e) { console.error(e); }
    return inst;
  }

  window.DC = { register: function (name, def) { REG[name] = def; }, mount: mount, DCLogic: DCLogic };
})();
