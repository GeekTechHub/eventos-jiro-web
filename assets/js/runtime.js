(function () {
  'use strict';
  var h = React.createElement, Fragment = React.Fragment;
  var IMAGES = window.JIRO_IMAGES || {};
  var MAP = { 'class': 'className', 'for': 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', autocomplete: 'autoComplete', inputmode: 'inputMode', maxlength: 'maxLength', novalidate: 'noValidate', viewbox: 'viewBox', srcset: 'srcSet', crossorigin: 'crossOrigin' };
  var EV = { onclick: 'onClick', onchange: 'onChange', onsubmit: 'onSubmit', oninput: 'onInput', onkeydown: 'onKeyDown', onblur: 'onBlur', onfocus: 'onFocus' };
  var FULL = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
  var ANY = /\{\{\s*([^}]+?)\s*\}\}/g;

  function lookup(path, scope) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function resolveImg(v) { if (typeof v !== 'string' || v.indexOf('img:') !== 0) return v; var k = v.slice(4); return IMAGES[k] || ((window.JIRO_IMG_BASE || 'assets/img/') + k + '.webp'); }
  function evalStr(str, scope) {
    var m = str.match(FULL);
    if (m) return resolveImg(lookup(m[1], scope));
    return resolveImg(str.replace(ANY, function (_, p) { var v = lookup(p, scope); return v == null ? '' : String(v); }));
  }
  function camel(n) { return n.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); }); }
  function parseStyle(s) {
    var o = {};
    String(s).split(';').forEach(function (d) {
      var i = d.indexOf(':'); if (i < 0) return;
      var k = d.slice(0, i).trim(), v = d.slice(i + 1).trim(); if (!k) return;
      o[k.indexOf('--') === 0 ? k : camel(k)] = v;
    });
    return o;
  }
  function propName(n) {
    if (EV[n]) return EV[n];
    if (MAP[n]) return MAP[n];
    if (n.indexOf('aria-') === 0 || n.indexOf('data-') === 0) return n;
    return n.indexOf('-') >= 0 ? camel(n) : n;
  }
  function kids(node, scope) {
    var out = [], c = node.childNodes;
    for (var i = 0; i < c.length; i++) { var r = conv(c[i], scope, i); if (r != null) out.push(r); }
    return out;
  }
  function conv(node, scope, key) {
    if (node.nodeType === 3) {
      var t = node.nodeValue;
      if (!t.trim() && t.indexOf('\n') >= 0) return null;
      var v = evalStr(t, scope);
      return v == null ? null : String(v);
    }
    if (node.nodeType !== 1) return null;
    var tag = node.localName;
    if (tag === 'helmet') return null;
    if (tag === 'sc-if') {
      return evalStr(node.getAttribute('value') || '', scope) ? h.apply(null, [Fragment, { key: key }].concat(kids(node, scope))) : null;
    }
    if (tag === 'sc-for') {
      var list = evalStr(node.getAttribute('list') || '', scope) || [];
      var as = node.getAttribute('as') || 'item';
      return h(Fragment, { key: key }, list.map(function (it, i) {
        var s = Object.create(scope); s[as] = it; s.$index = i;
        return h.apply(null, [Fragment, { key: i }].concat(kids(node, s)));
      }));
    }
    var attrs = node.attributes, props = { key: key }, i, a;
    if (tag === 'dc-import') {
      var comp = REG[node.getAttribute('name')];
      for (i = 0; i < attrs.length; i++) {
        a = attrs[i];
        if (a.name === 'name' || a.name.indexOf('hint-') === 0) continue;
        props[camel(a.name)] = evalStr(a.value, scope);
      }
      return comp ? h(comp, props) : null;
    }
    for (i = 0; i < attrs.length; i++) {
      a = attrs[i];
      var name = propName(a.name), val = evalStr(a.value, scope);
      if (name === 'style') val = parseStyle(val);
      props[name] = val;
    }
    if ((tag === 'input' || tag === 'textarea' || tag === 'select') && 'value' in props && props.value == null) props.value = '';
    if (tag === 'input' && 'checked' in props) props.checked = !!props.checked;
    if (tag === 'textarea') return h(tag, props);
    return h.apply(null, [tag, props].concat(kids(node, scope)));
  }

  var REG = {};
  var headDone = {};
  function DCLogic(props) { React.Component.call(this, props); }
  DCLogic.prototype = Object.create(React.Component.prototype);
  DCLogic.prototype.constructor = DCLogic;
  DCLogic.prototype.render = function () {
    var C = this.constructor;
    var root = (this.props && this.props.__desk && C.__desk) ? C.__desk : C.__root;
    return h.apply(null, [Fragment, null].concat(kids(root, this.renderVals() || {})));
  };
  window.DCLogic = DCLogic;

  window.DC = {
    define: function (name, tplId, factory, deskId) {
      function load(id) {
        var tpl = document.getElementById(id).content.querySelector('x-dc');
        var helmet = tpl.querySelector('helmet');
        if (helmet && !headDone[id]) {
          headDone[id] = true;
          Array.prototype.slice.call(helmet.children).forEach(function (el) { document.head.appendChild(el.cloneNode(true)); });
        }
        return tpl;
      }
      var C = factory();
      C.__root = load(tplId);
      if (deskId) C.__desk = load(deskId);
      REG[name] = C;
      return C;
    },
    mount: function (name, el, bp) {
      bp = bp || 960;
      function isDesk() { return window.innerWidth >= bp; }
      function Shell(props) { React.Component.call(this, props); this.state = { desk: isDesk() }; }
      Shell.prototype = Object.create(React.Component.prototype);
      Shell.prototype.constructor = Shell;
      Shell.prototype.componentDidMount = function () {
        var self = this;
        this.onR = function () { var d = isDesk(); if (d !== self.state.desk) { self.setState({ desk: d }); document.documentElement.setAttribute('data-view', d ? 'desktop' : 'mobile'); } };
        window.addEventListener('resize', this.onR);
        document.documentElement.setAttribute('data-view', this.state.desk ? 'desktop' : 'mobile');
      };
      Shell.prototype.componentWillUnmount = function () { window.removeEventListener('resize', this.onR); };
      Shell.prototype.render = function () { return h(REG[name], { __desk: this.state.desk }); };
      ReactDOM.createRoot(el).render(h(Shell, {}));
    }
  };
})();
