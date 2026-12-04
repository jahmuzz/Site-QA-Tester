/* =====================================================================
   QA Simulator - 5StarGardens widget test site
   Load as a plain synchronous <script> in <head>, BEFORE assets/style.css.
   Then add  <script>window.QA&&QA.writeHeadCode()</script>  right after style.css.
   Shortcut: Alt+Q shows / hides the panel.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- storage ---------- */
  var SKEY = 'qa.settings', LKEY = 'qa.slots', CKEY = 'qa.scenarios';
  var IN_FRAME = window.parent !== window;
  var ENV_KEYS = ['framework', 'platform', 'quirks', 'device', 'orient', 'browser', 'theme', 'customW', 'customH'];
  var DEF = {
    framework: 'none', platform: 'none', quirks: [], device: 'full', orient: 'portrait', browser: 'auto',
    theme: 'light', customW: 800, customH: 600, outlines: true, bust: true, clearOnPurge: false,
    hidden: false, px: null, py: null, headCode: '', bodyCode: '', tab: 'env', clsDelay: 1000, clsReserve: 0
  };
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var S = Object.assign({}, DEF, jget(SKEY, {}));
  var SLOTS = jget(LKEY, {});
  var AUD = jget('qa.audit', null); // pending CLS simulation, consumed by the page being measured
  if (AUD && (AUD.state !== 'run' || Date.now() - AUD.ts > 60000)) AUD = null;
  function save() { jset(SKEY, S); }
  function saveSlots() { jset(LKEY, SLOTS); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  /* ---------- catalogues ---------- */
  var JQ3 = 'https://code.jquery.com/jquery-3.7.1.min.js';
  var FW = {
    none: { n: 'None (site CSS only)' },
    bs5: { n: 'Bootstrap 5.3', css: ['https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css'], js: ['https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js'] },
    bs4: { n: 'Bootstrap 4.6 + jQuery', css: ['https://cdn.jsdelivr.net/npm/bootstrap@4.6.2/dist/css/bootstrap.min.css'], js: [JQ3, 'https://cdn.jsdelivr.net/npm/bootstrap@4.6.2/dist/js/bootstrap.bundle.min.js'] },
    bs3: { n: 'Bootstrap 3.4 + jQuery', css: ['https://cdn.jsdelivr.net/npm/bootstrap@3.4.1/dist/css/bootstrap.min.css'], js: [JQ3, 'https://cdn.jsdelivr.net/npm/bootstrap@3.4.1/dist/js/bootstrap.min.js'] },
    tw3: { n: 'Tailwind CSS 3 (Play CDN, with preflight)', js: ['https://cdn.tailwindcss.com'] },
    tw4: { n: 'Tailwind CSS 4 (browser build)', js: ['https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4'] },
    polaris: { n: 'Shopify Polaris 12', css: ['https://unpkg.com/@shopify/polaris@12.27.0/build/esm/styles.css'] },
    foundation: { n: 'Foundation 6', css: ['https://cdn.jsdelivr.net/npm/foundation-sites@6.8.1/dist/css/foundation.min.css'] },
    bulma: { n: 'Bulma 1.0', css: ['https://cdn.jsdelivr.net/npm/bulma@1.0.2/css/bulma.min.css'] },
    materialize: { n: 'Materialize 1.0', css: ['https://cdnjs.cloudflare.com/ajax/libs/materialize/1.0.0/css/materialize.min.css'] },
    uikit: { n: 'UIkit 3', css: ['https://cdn.jsdelivr.net/npm/uikit@3.21.6/dist/css/uikit.min.css'] },
    pico: { n: 'Pico CSS 2 (classless, styles bare elements)', css: ['https://cdn.jsdelivr.net/npm/@picocss/pico@2/css/pico.min.css'] },
    normalize: { n: 'Normalize.css', css: ['https://cdn.jsdelivr.net/npm/normalize.css@8.0.1/normalize.css'] },
    jquery: { n: 'jQuery 3 only (no CSS)', js: [JQ3] }
  };

  function pageType() { var p = location.pathname; return /product/.test(p) ? 'product' : /shop/.test(p) ? 'collection' : 'index'; }
  var PF = {
    none: { n: 'None (generic site)' },
    shopify: {
      n: 'Shopify (Dawn-style)',
      css: 'body{font-family:Assistant,"Helvetica Neue",Helvetica,Arial,sans-serif;letter-spacing:.03em}button,input,select,textarea{font-family:inherit}*,*::before,*::after{box-sizing:border-box}',
      cls: function (t) { return ['template-' + t, 'gradient']; },
      js: function (t) {
        return 'window.Shopify={shop:"5stargarden.myshopify.com",locale:"en",currency:{active:"USD",rate:"1.0"},country:"US",theme:{name:"Dawn",id:1,role:"main"},routes:{root:"/"}};' +
          'window.meta={page:{pageType:"' + t + '"}' + (t === 'product' ? ',product:{id:1,gid:"gid://shopify/Product/1",vendor:"5StarGardens",type:"Seeds",variants:[{id:1,price:599,name:"Heirloom Tomato Seed Pack",sku:"TOM-001"}]}' : '') + '};' +
          'window.ShopifyAnalytics={meta:{page:{pageType:"' + t + '"}}};';
      }
    },
    bigcommerce: {
      n: 'BigCommerce (Stencil / Cornerstone)',
      css: 'body{font-family:Karla,Arial,sans-serif;color:#333}',
      cls: function (t) { return ['page-type-' + t]; },
      js: function () { return 'window.BCData={product_attributes:{sku:"TOM-001",in_stock:true,price:{without_tax:{formatted:"$5.99",value:5.99,currency:"USD"}}},csrf_token:"qa"};'; }
    },
    woocommerce: {
      n: 'WooCommerce (WordPress + jQuery)', jq: true,
      css: 'body{font-family:"Source Sans Pro",HelveticaNeue-Light,"Helvetica Neue Light","Helvetica Neue",Helvetica,sans-serif}',
      cls: function (t) { return ['woocommerce', 'woocommerce-page', t === 'product' ? 'single-product' : t === 'collection' ? 'post-type-archive-product' : 'home']; },
      js: function () { return 'window.ajaxurl="/wp-admin/admin-ajax.php";window.wc_add_to_cart_params={ajax_url:"/wp-admin/admin-ajax.php",wc_ajax_url:"/?wc-ajax=%%endpoint%%",currency_symbol:"$"};window.woocommerce_params={ajax_url:"/wp-admin/admin-ajax.php"};'; }
    },
    magento: {
      n: 'Magento 2 (Luma-style + jQuery)', jq: true,
      css: 'body{font-family:"Open Sans","Helvetica Neue",Helvetica,Arial,sans-serif;font-size:14px;line-height:1.42857143}',
      cls: function (t) { return ['page-layout-1column', t === 'product' ? 'catalog-product-view' : t === 'collection' ? 'catalog-category-view' : 'cms-index-index']; },
      js: function () { return 'window.BASE_URL="/";window.checkoutConfig={};'; }
    },
    wordpress: {
      n: 'WordPress classic theme (jQuery)', jq: true,
      css: 'body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif}',
      cls: function (t) { return ['wp-theme', t === 'index' ? 'home' : 'page']; },
      js: function () { return 'window.ajaxurl="/wp-admin/admin-ajax.php";window.wp=window.wp||{};'; }
    }
  };

  var QK = [
    { id: 'root62', n: 'Root font-size 62.5% (Shopify / Magento "rem trap")', css: 'html{font-size:62.5%!important}body{font-size:1.6rem}' },
    { id: 'reset', n: 'Aggressive CSS reset (zero margin/padding, inherit fonts)', css: 'html body div,html body span,html body h1,html body h2,html body h3,html body h4,html body p,html body a,html body ul,html body ol,html body li,html body img,html body label,html body button,html body input,html body select,html body textarea{margin:0;padding:0;border:0;font:inherit;vertical-align:baseline}html body ol,html body ul{list-style:none}html body a{text-decoration:none}' },
    { id: 'cbox', n: 'box-sizing: content-box everywhere (old themes)', css: '*,*::before,*::after{box-sizing:content-box!important}' },
    { id: 'zhead', n: 'Sticky header at z-index 2147483000', css: 'header,.header{position:sticky!important;top:0;z-index:2147483000!important}' },
    { id: 'forms', n: 'Forced button / input styles with !important', css: 'button,input,select,textarea{font-family:Georgia,serif!important;font-size:14px!important;border-radius:0!important;letter-spacing:0!important}' },
    { id: 'imgh', n: 'img { height:auto !important; max-width:100% !important }', css: 'img{height:auto!important;max-width:100%!important}' },
    { id: 'amd', n: 'AMD define() present on window (RequireJS-style)', js: 'window.define=function(){};window.define.amd={};' },
    { id: 'jq1', n: 'Old jQuery 1.12 owning $ (no noConflict)', lib: 'https://code.jquery.com/jquery-1.12.4.min.js' },
    { id: 'rtl', n: 'Right-to-left layout (dir="rtl")' }
  ];

  var DEV = [
    { id: 'full', n: 'Full window (responsive)' },
    { id: 'desktop', n: 'Desktop · 1440 × 900', w: 1440, h: 900, fixedLandscape: 1 },
    { id: 'laptop', n: 'Laptop · 1280 × 720', w: 1280, h: 720, fixedLandscape: 1 },
    { id: 'ipadpro', n: 'iPad Pro 12.9" · 1024 × 1366', w: 1024, h: 1366, ua: 'ipad', frame: 1 },
    { id: 'ipad', n: 'iPad · 768 × 1024', w: 768, h: 1024, ua: 'ipad', frame: 1 },
    { id: 'iphone15', n: 'iPhone 15 · 393 × 852', w: 393, h: 852, ua: 'ios', frame: 1 },
    { id: 'iphonese', n: 'iPhone SE · 375 × 667', w: 375, h: 667, ua: 'ios', frame: 1 },
    { id: 'pixel8', n: 'Pixel 8 · 412 × 915', w: 412, h: 915, ua: 'android', frame: 1 },
    { id: 'galaxy', n: 'Galaxy S23 · 360 × 780', w: 360, h: 780, ua: 'samsung', frame: 1 },
    { id: 'fold', n: 'Galaxy Z Fold (folded) · 280 × 653', w: 280, h: 653, ua: 'android', frame: 1 },
    { id: 'custom', n: 'Custom size…' }
  ];

  var CH = 'Chrome/131.0.0.0';
  var BR = {
    chrome: { n: 'Chrome 131 · Windows', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) ' + CH + ' Safari/537.36', platform: 'Win32', vendor: 'Google Inc.', chromium: 1 },
    edge: { n: 'Edge 131 · Windows', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) ' + CH + ' Safari/537.36 Edg/131.0.0.0', platform: 'Win32', vendor: 'Google Inc.', chromium: 1 },
    firefox: { n: 'Firefox 133 · Windows', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0', platform: 'Win32', vendor: '' },
    safari: { n: 'Safari 18 · macOS', ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15', platform: 'MacIntel', vendor: 'Apple Computer, Inc.' },
    ios: { n: 'Safari · iPhone (iOS 18)', ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1', platform: 'iPhone', vendor: 'Apple Computer, Inc.', touch: 1 },
    ipad: { n: 'Safari · iPadOS 18', ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15', platform: 'MacIntel', vendor: 'Apple Computer, Inc.', touch: 1 },
    android: { n: 'Chrome · Android 14 (Pixel)', ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) ' + CH + ' Mobile Safari/537.36', platform: 'Linux armv81', vendor: 'Google Inc.', touch: 1, chromium: 1 },
    samsung: { n: 'Samsung Internet · Android 14', ua: 'Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36', platform: 'Linux armv81', vendor: 'Google Inc.', touch: 1, chromium: 1 },
    ie11: { n: 'Internet Explorer 11 (UA only)', ua: 'Mozilla/5.0 (Windows NT 10.0; WOW64; Trident/7.0; rv:11.0) like Gecko', platform: 'Win32', vendor: '' }
  };

  var BUILTIN = [
    { name: 'Clean default', s: {} },
    { name: 'Shopify · iPhone Safari · 62.5% rem', s: { platform: 'shopify', device: 'iphone15', quirks: ['root62'] } },
    { name: 'WooCommerce · Android Chrome', s: { platform: 'woocommerce', device: 'pixel8' } },
    { name: 'Magento · Firefox · AMD define()', s: { platform: 'magento', browser: 'firefox', quirks: ['root62', 'amd'] } },
    { name: 'BigCommerce · iPad', s: { platform: 'bigcommerce', device: 'ipad' } },
    { name: 'Bootstrap 5 · Galaxy S23', s: { framework: 'bs5', device: 'galaxy' } },
    { name: 'Tailwind 3 · Safari desktop', s: { framework: 'tw3', browser: 'safari' } },
    { name: 'Polaris · Dark mode', s: { framework: 'polaris', theme: 'dark' } },
    { name: 'Hostile theme (reset + !important + z-index)', s: { quirks: ['reset', 'forms', 'zhead', 'imgh', 'cbox'] } },
    { name: 'Legacy · IE11 UA + jQuery 1.12 + RTL', s: { browser: 'ie11', quirks: ['jq1', 'rtl'] } }
  ];

  /* ---------- helpers ---------- */
  function devObj() { for (var i = 0; i < DEV.length; i++) if (DEV[i].id === S.device) return DEV[i]; return DEV[0]; }
  function uaKey() { if (S.browser !== 'auto' && BR[S.browser]) return S.browser; return devObj().ua || null; }
  function def(o, k, v) { try { Object.defineProperty(o, k, { get: function () { return v; }, configurable: true }); } catch (e) {} }
  function bust(code) {
    if (!S.bust || !code) return code;
    var t = Date.now();
    return code.replace(/(<(?:script|link)\b[^>]*?\s(?:src|href)\s*=\s*)(["'])([^"']+)\2/gi, function (m, a, q, u) {
      if (/^(data:|javascript:|#)/i.test(u)) return m;
      return a + q + u + (u.indexOf('?') > -1 ? '&' : '?') + '_cb=' + t + q;
    });
  }
  function scriptTag(src) { return '<script src="' + src + '"><\/script>'; }
  function inline(js) { return '<script>' + js + '<\/script>'; }
  function has(q) { return S.quirks.indexOf(q) > -1; }

  var ACTIVE = IN_FRAME || S.device === 'full';   // page renders the real site (framework, widgets...)
  var STAGED = !IN_FRAME && S.device !== 'full';  // top window shows a device stage with an iframe
  var html = document.documentElement;
  html.setAttribute('data-theme', S.theme);

  /* ---------- phase 1: runs synchronously in <head> ---------- */
  if (ACTIVE) {
    if (has('rtl')) html.setAttribute('dir', 'rtl');
    var k = uaKey();
    if (k) {
      var b = BR[k];
      def(navigator, 'userAgent', b.ua);
      def(navigator, 'appVersion', b.ua.replace(/^Mozilla\//, ''));
      def(navigator, 'platform', b.platform);
      def(navigator, 'vendor', b.vendor);
      def(navigator, 'maxTouchPoints', b.touch ? 5 : 0);
      if (!b.chromium) def(navigator, 'userAgentData', undefined);
      if (b.touch && !('ontouchstart' in window)) window.ontouchstart = null;
      html.className += ' qa-ua-' + k;
    }
    var out = [], seen = {};
    function lib(u) { if (!seen[u]) { seen[u] = 1; out.push(scriptTag(u)); } }
    var pf = PF[S.platform] || PF.none, fw = FW[S.framework] || FW.none;
    if (pf.js) out.push(inline(pf.js(pageType())));
    if (pf.jq) lib(JQ3);
    (fw.css || []).forEach(function (u) { out.push('<link rel="stylesheet" href="' + u + '">'); });
    (fw.js || []).forEach(lib);
    QK.forEach(function (q) { if (has(q.id)) { if (q.js) out.push(inline(q.js)); if (q.lib) out.push(scriptTag(q.lib)); } });
    out.push('<style id="qa-css">' +
      '.widget-slot.has-code{display:block!important;min-height:0!important;padding:0!important;background:none!important;border:2px solid #2e9e4f;text-align:left}' +
      'body.slots-off .widget-slot.has-code{border:0}' +
      'body.slots-off .qa-badge-host{display:none!important}' +
      'body:not(.slots-off) .widget-slot:not(.has-code){cursor:pointer}' +
      '</style>');
    if (AUD && AUD.target && +AUD.reserve > 0) out.push('<style id="qa-reserve">html[data-theme] ' + AUD.target + '{min-height:' + (+AUD.reserve) + 'px!important}</style>');
    document.write(out.join('\n'));
  } else {
    html.classList.add('qa-staged');
    document.write('<style>html.qa-staged{background:#1d2127}html.qa-staged body>*:not(#qa-host):not(#qa-stage){display:none!important}</style>');
  }

  /* ---------- phase 2: after style.css (called from page head) ---------- */
  function writeHeadCode() {
    if (!ACTIVE) return;
    var out = [], pf = PF[S.platform] || PF.none;
    if (pf.css) out.push('<style>' + pf.css + '</style>');
    QK.forEach(function (q) { if (has(q.id) && q.css) out.push('<style>' + q.css + '</style>'); });
    if (S.headCode) out.push(bust(S.headCode));
    if (out.length) document.write(out.join('\n'));
  }

  /* ---------- code injection ---------- */
  function inject(el, code) {
    var t = document.createElement('template');
    t.innerHTML = bust(code);
    var scripts = [].slice.call(t.content.querySelectorAll('script'));
    el.appendChild(t.content);
    scripts.forEach(function (old) {
      var s = document.createElement('script');
      [].forEach.call(old.attributes, function (a) { s.setAttribute(a.name, a.value); });
      s.text = old.text;
      if (!old.hasAttribute('async')) s.async = false; // keep execution order
      old.parentNode.replaceChild(s, old);
    });
  }

  function addBadge(el, name) {
    var h = document.createElement('div');
    h.className = 'qa-badge-host';
    h.style.cssText = 'all:initial;position:absolute;top:6px;right:6px;z-index:2147483000';
    var r = h.attachShadow({ mode: 'open' });
    r.innerHTML = '<style>button{all:initial;font:600 11px/1 system-ui,sans-serif;background:#1c2128;color:#fff;padding:5px 8px;border-radius:5px;cursor:pointer;border:1px solid #e07b00;display:block}button:hover{background:#e07b00}</style><button type="button">' + (SLOTS[name] ? '● live · ✎ edit' : '＋ add code') + '</button>';
    r.querySelector('button').addEventListener('click', function (e) { e.stopPropagation(); editSlot(name); });
    el.appendChild(h);
  }

  function editSlot(name) {
    if (IN_FRAME) parent.postMessage({ qa: 'edit', name: name }, '*');
    else openEditor(name);
  }

  function applyLive() {
    S = Object.assign({}, S, jget(SKEY, {}));
    html.setAttribute('data-theme', S.theme);
    if (document.body) document.body.classList.toggle('slots-off', !S.outlines);
  }

  function initPage() {
    document.body.classList.toggle('slots-off', !S.outlines);
    if (!ACTIVE) return;
    var pf = PF[S.platform];
    if (pf && pf.cls) pf.cls(pageType()).forEach(function (c) { document.body.classList.add(c); });
    var slots = document.querySelectorAll('.widget-slot[data-slot]');
    [].forEach.call(slots, function (el) {
      var name = el.getAttribute('data-slot');
      if (SLOTS[name]) {
        el.innerHTML = ''; el.classList.add('has-code');
        var dly = AUD ? (+AUD.delay || 0) : 0; // CLS simulation: widget arrives late into an empty container
        if (dly) setTimeout(function () { inject(el, SLOTS[name]); }, dly); else inject(el, SLOTS[name]);
      }
      addBadge(el, name);
      el.addEventListener('click', function (e) {
        if (document.body.classList.contains('slots-off')) return;
        if (e.target === el || (e.target.classList && e.target.classList.contains('slot-label'))) editSlot(name);
      });
    });
    if (S.bodyCode) { var c = document.createElement('div'); c.id = 'qa-body-code'; document.body.appendChild(c); inject(c, S.bodyCode); }
    if (IN_FRAME) parent.postMessage({ qa: 'loc', href: location.pathname + location.search + location.hash }, '*');
    console.info('[QA] ' + summary());
  }

  function summary() {
    var p = [];
    p.push((PF[S.platform] || PF.none).n.split(' (')[0]);
    p.push((FW[S.framework] || FW.none).n.split(' (')[0]);
    var d = devObj(); p.push(d.id === 'full' ? 'Full window' : d.n.split(' · ')[0]);
    var k = uaKey(); p.push(k ? BR[k].n : 'Real browser');
    p.push(S.theme);
    if (S.quirks.length) p.push(S.quirks.length + ' quirk' + (S.quirks.length > 1 ? 's' : ''));
    return p.join(' · ');
  }

  /* ---------- cache purge / storage ---------- */
  function collectUrls() {
    var urls = {}, docs = [document];
    try { var f = document.getElementById('qa-frame'); if (f && f.contentDocument) docs.push(f.contentDocument); } catch (e) {}
    docs.forEach(function (d) {
      [].forEach.call(d.querySelectorAll('script[src],link[href]'), function (n) { urls[n.src || n.href] = 1; });
      urls[d.location.href] = 1;
    });
    var all = (S.headCode || '') + (S.bodyCode || '') + Object.keys(SLOTS).map(function (k) { return SLOTS[k]; }).join('\n');
    all.replace(/(?:src|href)\s*=\s*["']([^"']+)["']/gi, function (m, u) { try { urls[new URL(u, location.href).href] = 1; } catch (e) {} });
    return Object.keys(urls).map(function (u) { try { var x = new URL(u); x.searchParams.delete('_cb'); return x.href; } catch (e) { return null; } })
      .filter(function (u, i, a) { return u && /^https?:/.test(u) && a.indexOf(u) === i; });
  }
  function clearStorage() {
    Object.keys(localStorage).filter(function (k) { return k.indexOf('qa.') !== 0; }).forEach(function (k) { localStorage.removeItem(k); });
    try { sessionStorage.clear(); } catch (e) {}
    document.cookie.split(';').forEach(function (c) { var n = c.split('=')[0].trim(); if (n) document.cookie = n + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'; });
    if (window.indexedDB && indexedDB.databases) indexedDB.databases().then(function (l) { l.forEach(function (d) { indexedDB.deleteDatabase(d.name); }); });
  }
  function purge() {
    toast('Purging caches…');
    var urls = collectUrls(), p = [];
    if (window.caches) p.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }));
    if (navigator.serviceWorker) p.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
    urls.forEach(function (u) { p.push(fetch(u, { cache: 'reload', mode: 'no-cors', credentials: 'omit' })); });
    if (S.clearOnPurge) clearStorage();
    Promise.all(p.map(function (x) { return Promise.resolve(x).catch(function () {}); })).then(function () {
      toast('Purged · ' + urls.length + ' URLs refreshed · reloading…');
      setTimeout(function () { location.reload(); }, 350);
    });
  }

  /* =====================================================================
     Pointer audits (run inside the page that renders the site):
     contrast picker + CLS simulation
     ===================================================================== */
  function emit(msg) { if (IN_FRAME) parent.postMessage(msg, '*'); else handleMsg(msg); }

  function parseColor(str) {
    var m = String(str).match(/rgba?\(([^)]+)\)/);
    if (m) { var p = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
    var c = document.createElement('canvas').getContext('2d'); c.fillStyle = str; c.clearRect(0, 0, 1, 1); c.fillRect(0, 0, 1, 1);
    var d = c.getImageData(0, 0, 1, 1).data; return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 };
  }
  function blend(f, b) { var a = f.a; return { r: f.r * a + b.r * (1 - a), g: f.g * a + b.g * (1 - a), b: f.b * a + b.b * (1 - a), a: 1 }; }
  function lum(c) { function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); } return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); }
  function ratio(a, b) { var l1 = lum(a), l2 = lum(b); if (l1 < l2) { var t = l1; l1 = l2; l2 = t; } return (l1 + 0.05) / (l2 + 0.05); }
  function hex(c) { return '#' + [c.r, c.g, c.b].map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function suggestColor(fg, bg, need) {
    var best = null;
    [{ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }].forEach(function (tg) {
      for (var t = 0.02; t <= 1.0001; t += 0.02) {
        var c = { r: fg.r + (tg.r - fg.r) * t, g: fg.g + (tg.g - fg.g) * t, b: fg.b + (tg.b - fg.b) * t };
        if (ratio(c, bg) >= need) { if (!best || t < best.t) best = { t: t, c: c }; break; }
      }
    });
    return best ? hex(best.c) : null;
  }
  function selOf(el) {
    if (el.getAttribute && el.getAttribute('data-slot') && el.classList.contains('widget-slot')) return '[data-slot="' + el.getAttribute('data-slot') + '"]';
    if (el.id && document.querySelectorAll('#' + CSS.escape(el.id)).length === 1) return '#' + CSS.escape(el.id);
    var p = [], rooted = false;
    for (var n = el; n && n.nodeType === 1 && n !== document.body && p.length < 8; n = n.parentElement) {
      if (n.id && document.querySelectorAll('#' + CSS.escape(n.id)).length === 1) { p.unshift('#' + CSS.escape(n.id)); rooted = true; break; }
      var s = n.tagName.toLowerCase(), par = n.parentElement;
      if (par) { var sib = [].filter.call(par.children, function (c) { return c.tagName === n.tagName; }); if (sib.length > 1) s += ':nth-of-type(' + (sib.indexOf(n) + 1) + ')'; }
      p.unshift(s);
    }
    return (rooted ? '' : 'body>') + p.join('>');
  }
  function contrastInfo(el) {
    var cs = getComputedStyle(el), fg = parseColor(cs.color), op = 1, layers = [], flag = '';
    for (var n = el; n && n.nodeType === 1; n = n.parentElement) {
      var s = getComputedStyle(n); op *= parseFloat(s.opacity);
      if (s.backgroundImage && s.backgroundImage !== 'none') flag = 'Background image/gradient behind text — result is an estimate';
      var c = parseColor(s.backgroundColor);
      if (c.a > 0) { layers.push(c); if (c.a >= 1) break; }
    }
    var bg = { r: 255, g: 255, b: 255, a: 1 };
    for (var i = layers.length - 1; i >= 0; i--) bg = blend(layers[i], bg);
    fg.a *= op; var fgE = blend(fg, bg), r = ratio(fgE, bg);
    var fs = parseFloat(cs.fontSize), w = parseInt(cs.fontWeight, 10) || 400, large = fs >= 24 || (fs >= 18.66 && w >= 700), need = large ? 3 : 4.5;
    var txt = ''; [].some.call(el.childNodes, function (x) { if (x.nodeType === 3 && x.textContent.trim()) { txt = x.textContent.trim().slice(0, 40); return true; } });
    if (!txt) flag = (flag ? flag + ' · ' : '') + 'Element has no direct text of its own';
    return { sel: selOf(el), text: txt, fg: hex(fgE), bg: hex(bg), ratio: r, aa: r >= need, aaa: r >= (large ? 4.5 : 7), large: large, fs: Math.round(fs * 10) / 10, weight: w, flag: flag, suggest: suggestColor(fgE, bg, need) };
  }
  function contrastHtml(i) {
    var ok = function (v) { return '<span class="' + (v ? 'ok' : 'bad') + '">' + (v ? '✓' : '✗') + '</span>'; };
    return '<span class="sw" style="background:' + i.fg + '"></span>' + i.fg + ' on <span class="sw" style="background:' + i.bg + '"></span>' + i.bg +
      '<br><b style="font-size:15px">' + i.ratio.toFixed(2) + ':1</b> &nbsp;AA ' + ok(i.aa) + ' &nbsp;AAA ' + ok(i.aaa) +
      '<br>' + i.fs + 'px / ' + i.weight + (i.large ? ' · large text' : '') + (i.flag ? '<br>⚠ ' + esc(i.flag) : '');
  }

  var pickStop = null;
  function startPick(mode, cb) {
    if (pickStop) pickStop();
    var host = document.createElement('div');
    host.id = 'qa-pick'; host.style.cssText = 'all:initial;position:fixed;inset:0;pointer-events:none;z-index:2147483646';
    var r = host.attachShadow({ mode: 'open' });
    r.innerHTML = '<style>.box{position:fixed;border:2px solid #e07b00;background:rgba(224,123,0,.15);pointer-events:none;display:none}.tip{position:fixed;background:#12161b;color:#fff;border:1px solid #e07b00;border-radius:8px;padding:8px 10px;font:12px/1.45 system-ui,sans-serif;max-width:300px;display:none;box-shadow:0 6px 20px rgba(0,0,0,.4);word-break:break-all}.bar{position:fixed;top:10px;left:50%;transform:translateX(-50%);background:#e07b00;color:#fff;font:600 12px system-ui,sans-serif;padding:7px 14px;border-radius:999px;white-space:nowrap}.sw{display:inline-block;width:12px;height:12px;border:1px solid #888;vertical-align:-2px;margin-right:4px}.ok{color:#5be584}.bad{color:#ff7b72}</style><div class="box"></div><div class="tip"></div><div class="bar"></div>';
    document.documentElement.appendChild(host);
    var box = r.querySelector('.box'), tip = r.querySelector('.tip'), cur = null;
    r.querySelector('.bar').textContent = mode === 'contrast' ? '🎯 Contrast picker: hover text, click to log · Esc to cancel' : '🎯 CLS picker: click a widget / element to reload & score it · Esc to cancel';
    function skip(t) { return !t || !t.closest || t.closest('#qa-host,.qa-badge-host,#qa-pick,#qa-stage'); }
    function resolve(t) { return mode === 'cls' ? (t.closest('.widget-slot') || t) : t; }
    function onMove(e) {
      var t = e.target; if (skip(t)) return; t = resolve(t); cur = t;
      var rc = t.getBoundingClientRect();
      box.style.cssText = 'display:block;left:' + rc.left + 'px;top:' + rc.top + 'px;width:' + rc.width + 'px;height:' + rc.height + 'px';
      tip.innerHTML = mode === 'contrast' ? contrastHtml(contrastInfo(t)) : '<b>' + esc(selOf(t)) + '</b><br>' + Math.round(rc.width) + ' × ' + Math.round(rc.height) + 'px · click to simulate';
      tip.style.display = 'block';
      var x = Math.max(4, Math.min(innerWidth - 310, e.clientX + 14)), y = e.clientY + 18; if (y > innerHeight - 100) y = e.clientY - 96;
      tip.style.left = x + 'px'; tip.style.top = Math.max(4, y) + 'px';
    }
    function swallow(e) { if (!skip(e.target)) { e.preventDefault(); e.stopPropagation(); } }
    function onClick(e) {
      if (skip(e.target)) return;
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      var t = cur || resolve(e.target), data;
      if (mode === 'contrast') data = contrastInfo(t);
      else { var rc = t.getBoundingClientRect(); data = { sel: selOf(t), label: (t.getAttribute && t.getAttribute('data-slot')) || selOf(t), w: Math.round(rc.width), h: Math.round(rc.height) }; }
      pickStop(); cb({ qa: 'picked', mode: mode, data: data });
    }
    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); pickStop(); cb({ qa: 'pickcancel' }); } }
    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('click', onClick, true);
    ['mousedown', 'mouseup', 'pointerdown', 'pointerup'].forEach(function (n) { document.addEventListener(n, swallow, true); });
    document.addEventListener('keydown', onKey, true);
    pickStop = function () {
      document.removeEventListener('mousemove', onMove, true); document.removeEventListener('click', onClick, true);
      ['mousedown', 'mouseup', 'pointerdown', 'pointerup'].forEach(function (n) { document.removeEventListener(n, swallow, true); });
      document.removeEventListener('keydown', onKey, true); host.remove(); pickStop = null;
    };
  }

  function scoreOf(c) { if (c <= 0.1) return Math.round(100 - c * 100); if (c <= 0.25) return Math.round(90 - (c - 0.1) / 0.15 * 40); return Math.max(0, Math.round(50 - (c - 0.25) / 0.25 * 50)); }
  function ratingOf(c) { return c <= 0.1 ? 'Good' : c <= 0.25 ? 'Needs improvement' : 'Poor'; }
  function r3(n) { return Math.round(n * 1000) / 1000; }
  function nodeDesc(n) { return n ? n.tagName.toLowerCase() + (n.id ? '#' + n.id : (typeof n.className === 'string' && n.className.trim() ? '.' + n.className.trim().split(/\s+/)[0] : '')) : '(removed)'; }

  function startCls(a) {
    var supported = !!(window.PerformanceObserver && PerformanceObserver.supportedEntryTypes && PerformanceObserver.supportedEntryTypes.indexOf('layout-shift') > -1);
    var entries = [], sizes = [], target = null, loadAt = null, done = false, po;
    if (supported) { try { po = new PerformanceObserver(function (l) { entries = entries.concat(l.getEntries()); }); po.observe({ type: 'layout-shift', buffered: true }); } catch (e) { supported = false; } }
    function sample() {
      if (target || !a.target) return;
      var el; try { el = document.querySelector(a.target); } catch (e) { return; }
      if (!el) return; target = el;
      if (window.ResizeObserver) new ResizeObserver(function (es) { sizes.push({ t: performance.now(), h: Math.round(es[0].contentRect.height) }); }).observe(el);
    }
    new MutationObserver(sample).observe(document, { childList: true, subtree: true }); sample();
    // Layout shifts only count inside the viewport, so bring a below-the-fold target on screen first
    document.addEventListener('DOMContentLoaded', function () { sample(); if (target && target.scrollIntoView) target.scrollIntoView({ block: 'center' }); });
    window.addEventListener('load', function () { loadAt = performance.now(); setTimeout(finish, (+a.delay || 0) + 2500); });
    window.addEventListener('pagehide', function () { if (!done) localStorage.removeItem('qa.audit'); });
    function finish() {
      if (done) return; done = true;
      if (po) { entries = entries.concat(po.takeRecords()); po.disconnect(); }
      var list = entries.filter(function (e) { return !e.hadRecentInput; }).sort(function (x, y) { return x.startTime - y.startTime; });
      var best = 0, cur = 0, first = null, last = 0, total = 0;
      list.forEach(function (e) { if (first === null || e.startTime - last > 1000 || e.startTime - first > 5000) { first = e.startTime; cur = 0; } cur += e.value; last = e.startTime; total += e.value; if (cur > best) best = cur; });
      var resized = sizes.slice(1), attrVal = 0;
      var shifts = list.map(function (e) {
        var nodes = (e.sources || []).map(function (s) { return s.node && (s.node.nodeType === 3 ? s.node.parentElement : s.node); });
        var attr = '';
        if (target) {
          var inside = nodes.some(function (n) { return n && target.contains(n); });
          var follows = nodes.some(function (n) { return n && !target.contains(n) && (target.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING); });
          var grew = resized.some(function (z) { return Math.abs(z.t - e.startTime) < 250; });
          if (inside) attr = 'inside target'; else if (follows && grew) attr = 'pushed by target';
        }
        if (attr) attrVal += e.value;
        return { t: Math.round(e.startTime), v: r3(e.value), nodes: nodes.slice(0, 3).map(nodeDesc), attr: attr, late: loadAt != null && e.startTime > loadAt };
      });
      var hFirst = sizes.length ? sizes[0].h : null, hFinal = target ? Math.round(target.getBoundingClientRect().height) : null;
      var focus = target ? attrVal : best, tips = [];
      if (!supported) tips.push('This browser does not report layout shifts (use Chrome or Edge for CLS).');
      if (a.target && !target) tips.push('The picked element was not found on this load, so only page-level CLS is scored.');
      if (target) {
        if (hFirst != null && hFinal != null && hFinal - hFirst > 4) tips.push('Container grew from ' + hFirst + 'px to ' + hFinal + 'px. Reserve the space up front, e.g. min-height:' + hFinal + 'px (use the button below to test it).');
        if (hFirst === 0) tips.push('The container was empty (0px) until the widget rendered. Give it a fixed height, aspect-ratio or skeleton.');
        if (shifts.some(function (s) { return s.attr && s.late; })) tips.push('Some shifts happened after the page load event, so the content arrived late. Load it earlier or render into reserved space.');
        var imgs = target.querySelectorAll('img:not([width]):not([height])').length;
        if (imgs) tips.push(imgs + ' image' + (imgs > 1 ? 's' : '') + ' inside the target lack width/height attributes.');
        if (!attrVal && best > 0.1) tips.push('The target is stable, but other elements on the page shift (see the list).');
      }
      if (!list.length && supported) tips.push('No layout shifts were recorded for this load.');
      var res = {
        ts: Date.now(), url: location.pathname.split('/').pop() || 'index.html', env: summary(), supported: supported,
        pageCls: r3(best), total: r3(total), targetSel: a.target || null, targetLabel: a.label || '', targetCls: target ? r3(attrVal) : null, found: !!target,
        hFirst: hFirst, hFinal: hFinal, delay: +a.delay || 0, reserve: +a.reserve || 0,
        score: scoreOf(focus), rating: ratingOf(focus), pageScore: scoreOf(best), pageRating: ratingOf(best), shifts: shifts.slice(0, 15), tips: tips
      };
      var all = jget('qa.audits', []); all.unshift(res); jset('qa.audits', all.slice(0, 10));
      localStorage.removeItem('qa.audit');
      emit({ qa: 'cls-result', res: res });
    }
  }
  if (ACTIVE && AUD) startCls(AUD);

  /* =====================================================================
     Everything below only runs in the top window (the panel + device stage)
     ===================================================================== */
  var root, panel, bodyEl, toastEl, modal, launcher, dirty = false, edName = null, stage = null;

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.remove('on'); }, 2600);
  }
  function markDirty() { dirty = true; var a = root && root.querySelector('[data-act=apply]'); if (a) a.classList.add('dirty'); }
  function opts(map, cur) { return Object.keys(map).map(function (k) { return '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + esc(map[k].n) + '</option>'; }).join(''); }
  function seg(act, items, cur) { return '<div class="seg">' + items.map(function (i) { return '<button data-act="' + act + '" data-v="' + i[0] + '" class="' + (i[0] === cur ? 'on' : '') + '">' + i[1] + '</button>'; }).join('') + '</div>'; }

  function renderBody() {
    var h = '';
    if (S.tab === 'env') {
      h += '<label>CSS framework <small>loaded from CDN before the site CSS</small></label><select data-k="framework">' + opts(FW, S.framework) + '</select>';
      h += '<label>Platform / theme <small>sets globals (window.Shopify…), body classes, fonts, jQuery</small></label><select data-k="platform">' + opts(PF, S.platform) + '</select>';
      h += '<label>Appearance</label>' + seg('theme', [['light', '☀ Light'], ['dark', '🌙 Dark']], S.theme);
      h += '<label>Theme quirks <small>common things that break widgets</small></label><div class="checks">' +
        QK.map(function (q) { return '<label class="chk"><input type="checkbox" data-q="' + q.id + '"' + (has(q.id) ? ' checked' : '') + '> ' + esc(q.n) + '</label>'; }).join('') + '</div>';
    } else if (S.tab === 'dev') {
      h += '<label>Device / viewport <small>real viewport inside an iframe, so CSS media queries respond</small></label><select data-k="device">' +
        DEV.map(function (d) { return '<option value="' + d.id + '"' + (d.id === S.device ? ' selected' : '') + '>' + esc(d.n) + '</option>'; }).join('') + '</select>';
      if (S.device === 'custom') h += '<div class="two"><input type="number" data-k="customW" value="' + S.customW + '" min="200" max="3000"> <span>×</span> <input type="number" data-k="customH" value="' + S.customH + '" min="200" max="3000"></div>';
      if (S.device !== 'full') h += '<label>Orientation</label>' + seg('orient', [['portrait', '▯ Portrait'], ['landscape', '▭ Landscape']], S.orient);
      h += '<label>Browser <small>user-agent and touch spoofing</small></label><select data-k="browser"><option value="auto"' + (S.browser === 'auto' ? ' selected' : '') + '>Auto (from device, else your real browser)</option>' +
        Object.keys(BR).map(function (k) { return '<option value="' + k + '"' + (k === S.browser ? ' selected' : '') + '>' + esc(BR[k].n) + '</option>'; }).join('') + '</select>';
      h += '<p class="note">Browser spoofing changes <code>navigator.userAgent / platform / vendor / maxTouchPoints</code> for code that sniffs them. It does not switch rendering engines — for true Safari or Firefox rendering, open this page in those browsers.</p>';
    } else if (S.tab === 'code') {
      h += '<label>Head code <small>written into &lt;head&gt; after style.css, runs before the page renders</small></label><textarea data-k="headCode" rows="4" spellcheck="false" placeholder="&lt;script src=&quot;https://…/widget.js&quot;&gt;&lt;/script&gt;">' + esc(S.headCode) + '</textarea>';
      h += '<label>Body-end code <small>injected at the end of &lt;body&gt; on every page</small></label><textarea data-k="bodyCode" rows="4" spellcheck="false" placeholder="&lt;script&gt;…&lt;/script&gt;">' + esc(S.bodyCode) + '</textarea>';
      var names = {};
      [].forEach.call(document.querySelectorAll('.widget-slot[data-slot]'), function (e) { names[e.getAttribute('data-slot')] = 1; });
      Object.keys(SLOTS).forEach(function (n) { names[n] = 1; });
      h += '<label>Widget slots <small>click a slot on the page, or edit here (● = has code)</small></label><div class="slots">' +
        Object.keys(names).sort().map(function (n) {
          return '<div class="row"><span class="dot' + (SLOTS[n] ? ' on' : '') + '"></span><code>' + esc(n) + '</code><span class="sp"></span><button data-act="editSlot" data-n="' + esc(n) + '">Edit</button><button data-act="clearSlot" data-n="' + esc(n) + '" title="Remove code">✕</button></div>';
        }).join('') + '</div><button data-act="clearAllSlots" class="ghost">Remove code from all slots</button>';
    } else if (S.tab === 'audit') {
      h += auditHtml();
    } else {
      var sc = jget(CKEY, {});
      h += '<label>Scenarios <small>saved environment combos</small></label><select id="qa-sc">' +
        BUILTIN.map(function (b, i) { return '<option value="b:' + i + '">' + esc(b.name) + '</option>'; }).join('') +
        Object.keys(sc).map(function (n) { return '<option value="s:' + esc(n) + '">★ ' + esc(n) + '</option>'; }).join('') + '</select>' +
        '<div class="btns"><button data-act="scLoad">Load</button><button data-act="scSave">Save current…</button><button data-act="scDel" class="ghost">Delete</button></div>';
      h += '<label>Options</label><div class="checks">' +
        '<label class="chk"><input type="checkbox" data-o="outlines"' + (S.outlines ? ' checked' : '') + '> Show widget slot outlines &amp; edit badges</label>' +
        '<label class="chk"><input type="checkbox" data-o="bust"' + (S.bust ? ' checked' : '') + '> Cache-bust widget script/CSS URLs (adds ?_cb=time)</label>' +
        '<label class="chk"><input type="checkbox" data-o="clearOnPurge"' + (S.clearOnPurge ? ' checked' : '') + '> Also clear site storage / cookies when purging</label></div>';
      h += '<label>Maintenance</label><div class="btns"><button data-act="purge">⟳ Purge caches &amp; reload</button><button data-act="clearStorage">Clear storage &amp; cookies</button><button data-act="center" class="ghost">Re-center panel</button><button data-act="resetAll" class="danger">Reset everything</button></div>';
      h += '<label>Export / import <small>environment, head/body code and slot code as JSON</small></label><textarea id="qa-json" rows="3" spellcheck="false"></textarea><div class="btns"><button data-act="export">Export</button><button data-act="import">Import</button></div>';
      h += '<p class="note">Alt+Q shows / hides this panel. Purge unregisters service workers, empties Cache Storage, re-downloads the page and every script/CSS URL it uses (bypassing the HTTP cache), then reloads.</p>';
    }
    bodyEl.innerHTML = h;
    [].forEach.call(root.querySelectorAll('.tabs button'), function (b) { b.classList.toggle('on', b.dataset.tab === S.tab); });
    root.querySelector('.sum').textContent = summary();
    var a = root.querySelector('[data-act=apply]'); if (a) a.classList.toggle('dirty', dirty);
  }

  /* ---- audit tab ---- */
  function badge(ok, t) { return '<span class="bd ' + (ok ? 'ok' : 'bad') + '">' + t + ' ' + (ok ? '✓' : '✗') + '</span>'; }
  function scoreColor(s) { return s >= 90 ? '#34c759' : s >= 50 ? '#ffb020' : '#ff5d5d'; }
  function auditHtml() {
    var run = jget('qa.audit', null), A = jget('qa.audits', []), C = jget('qa.contrast', []);
    if (run && (run.state !== 'run' || Date.now() - run.ts > 60000)) run = null;
    var h = '<label>Contrast checker <small>pointer focus · WCAG 2.x text contrast</small></label>' +
      '<div class="btns"><button data-act="pickContrast">🎯 Pick text on the page</button><button data-act="clearContrast" class="ghost">Clear log</button></div>';
    h += C.map(function (i) {
      return '<div class="log"><span class="sw" style="background:' + i.fg + '"></span><span class="sw" style="background:' + i.bg + '"></span> <b>' + i.ratio.toFixed(2) + ':1</b> ' + badge(i.aa, 'AA') + badge(i.aaa, 'AAA') +
        '<br><code>' + esc(i.sel) + '</code> ' + i.fs + 'px/' + i.weight + (i.large ? ' large' : '') + (i.text ? ' · “' + esc(i.text) + '”' : '') +
        (i.suggest ? '<br>Suggested text color for AA: <b>' + i.suggest + '</b>' : '') + (i.flag ? '<br>⚠ ' + esc(i.flag) : '') + '</div>';
    }).join('');
    h += '<label>CLS optimization score <small>pick a widget, the page reloads under simulation and is scored</small></label>' +
      '<div class="two"><span>Widget arrives after</span><select data-k="clsDelay" style="width:auto">' + [0, 500, 1000, 2000, 4000].map(function (m) { return '<option value="' + m + '"' + (+S.clsDelay === m ? ' selected' : '') + '>' + m + ' ms</option>'; }).join('') + '</select></div>' +
      '<div class="two"><span>Reserve space</span><input type="number" data-k="clsReserve" value="' + (+S.clsReserve || 0) + '" min="0" style="width:90px"><span>px min-height on the target (0 = none)</span></div>' +
      '<div class="btns"><button data-act="pickCls">🎯 Pick element &amp; run</button><button data-act="runPage" class="ghost">Run on whole page</button><button data-act="clearAudits" class="ghost">Clear</button></div>' +
      '<p class="note">The simulation empties the picked slot, injects your slot code after the chosen delay, scrolls it into view (shifts outside the viewport don\'t count), then watches layout-shift entries for page load + a few seconds. Score is Lighthouse-style (Good ≤ 0.1, Poor &gt; 0.25). It runs in the current device / framework / platform setup.</p>';
    if (run) h += '<div class="log run">⏳ Measuring' + (run.label ? ' “' + esc(run.label) + '”' : ' the page') + '… the result appears here in a few seconds.</div>';
    A.forEach(function (r, idx) {
      if (idx === 0) {
        var col = scoreColor(r.score);
        h += '<div class="card"><div class="score" style="border-color:' + col + ';color:' + col + '">' + r.score + '</div><div class="meta"><b>' + esc(r.targetLabel || 'Whole page') + '</b> · ' + esc(r.url) + ' <span class="bd" style="background:' + col + ';color:#111">' + r.rating + '</span><br>' +
          (r.targetSel ? 'Target CLS <b>' + (r.targetCls == null ? 'n/a' : r.targetCls) + '</b> · ' : '') + 'Page CLS <b>' + r.pageCls + '</b> (score ' + r.pageScore + ', ' + r.pageRating + ')<br>' +
          '<small>' + esc(r.env) + ' · delay ' + r.delay + 'ms' + (r.reserve ? ' · reserved ' + r.reserve + 'px' : '') + (r.hFirst != null ? ' · height ' + r.hFirst + '→' + r.hFinal + 'px' : '') + '</small></div></div>';
        if (r.tips.length) h += '<ul class="tips">' + r.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
        h += '<div class="btns"><button data-act="rerun" data-n="' + idx + '">↻ Re-run</button>' +
          (r.targetSel && r.hFinal > 0 ? '<button data-act="tryReserve" data-n="' + idx + '" data-v="' + r.hFinal + '">Test with min-height ' + r.hFinal + 'px</button>' : '') + '</div>';
        if (r.shifts.length) h += '<details><summary>' + r.shifts.length + ' layout shift' + (r.shifts.length > 1 ? 's' : '') + '</summary>' + r.shifts.map(function (s) {
          return '<div class="row"><code>' + s.t + 'ms</code> <b>' + s.v + '</b> <span class="sp">' + esc(s.nodes.join(', ')) + (s.attr ? ' · <i>' + s.attr + '</i>' : '') + '</span></div>';
        }).join('') + '</details>';
      } else {
        h += '<div class="row"><b style="color:' + scoreColor(r.score) + '">' + r.score + '</b> <span class="sp">' + esc(r.targetLabel || 'Whole page') + ' · ' + esc(r.url) + ' · ' + new Date(r.ts).toLocaleTimeString() + (r.reserve ? ' · reserve ' + r.reserve + 'px' : '') + '</span><button data-act="rerun" data-n="' + idx + '">↻</button></div>';
      }
    });
    return h;
  }
  function requestPick(mode) {
    panel.style.display = 'none';
    if (STAGED) { try { stage.fr.contentWindow.postMessage({ qa: 'pick', mode: mode }, '*'); stage.fr.contentWindow.focus(); } catch (e) {} }
    else startPick(mode, handleMsg);
  }
  function startAudit(target, label) {
    jset('qa.audit', { state: 'run', target: target || null, label: label || '', delay: +S.clsDelay || 0, reserve: +S.clsReserve || 0, ts: Date.now() });
    S.tab = 'audit'; save(); toast('Simulating reload and measuring layout shifts…');
    if (STAGED) { renderBody(); reloadFrame(); } else setTimeout(function () { location.reload(); }, 250);
  }
  function handleMsg(d) {
    if (!panel) return;
    if (d.qa === 'picked') {
      S.tab = 'audit'; save();
      if (d.mode === 'contrast') { var c = jget('qa.contrast', []); c.unshift(d.data); jset('qa.contrast', c.slice(0, 12)); setHidden(false); renderBody(); }
      else { setHidden(false); startAudit(d.data.sel, d.data.label); }
    } else if (d.qa === 'pickcancel') { setHidden(S.hidden); }
    else if (d.qa === 'cls-result') {
      S.tab = 'audit'; save(); setHidden(false); renderBody();
      toast('CLS score ' + d.res.score + ' · ' + d.res.rating);
    }
  }

  function place(x, y) {
    var w = panel.offsetWidth, h = panel.offsetHeight;
    x = Math.max(0, Math.min(innerWidth - w, x)); y = Math.max(0, Math.min(innerHeight - h, y));
    panel.style.left = x + 'px'; panel.style.top = y + 'px'; S.px = x; S.py = y;
  }
  function center() { S.px = S.py = null; place((innerWidth - panel.offsetWidth) / 2, (innerHeight - panel.offsetHeight) / 2); S.px = S.py = null; save(); }
  function setHidden(v) { S.hidden = v; save(); panel.style.display = v ? 'none' : 'flex'; if (!v && S.px == null) center(); }

  /* device stage */
  function dims() {
    var d = devObj(), w = d.w, h = d.h;
    if (d.id === 'custom') { w = +S.customW || 800; h = +S.customH || 600; }
    if (S.orient === 'landscape' && !d.fixedLandscape) { var t = w; w = h; h = t; }
    return { w: w, h: h, d: d };
  }
  function buildStage() {
    if (!stage) {
      var st = document.createElement('div'); st.id = 'qa-stage';
      st.style.cssText = 'all:initial;position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#1d2127;overflow:hidden;z-index:2147483000';
      var dev = document.createElement('div'), vp = document.createElement('div'), fr = document.createElement('iframe'), cap = document.createElement('div');
      fr.id = 'qa-frame'; fr.src = location.href; fr.title = 'Simulated device viewport';
      fr.style.cssText = 'border:0;background:#fff;display:block;transform-origin:0 0';
      vp.style.cssText = 'overflow:hidden;background:#fff'; dev.style.cssText = 'background:#0b0d10;box-shadow:0 10px 40px rgba(0,0,0,.5)';
      cap.style.cssText = 'font:12px/1 ui-monospace,Consolas,monospace;color:#9aa4b2';
      vp.appendChild(fr); dev.appendChild(vp); st.appendChild(dev); st.appendChild(cap); document.body.appendChild(st);
      stage = { st: st, dev: dev, vp: vp, fr: fr, cap: cap };
    }
    layoutStage();
  }
  function layoutStage() {
    if (!stage) return;
    var x = dims(), bz = x.d.frame ? 12 : 0;
    var sc = Math.min(1, (innerWidth - 24) / (x.w + bz * 2), (innerHeight - 56) / (x.h + bz * 2));
    stage.fr.style.width = x.w + 'px'; stage.fr.style.height = x.h + 'px'; stage.fr.style.transform = 'scale(' + sc + ')';
    stage.vp.style.width = x.w * sc + 'px'; stage.vp.style.height = x.h * sc + 'px';
    stage.dev.style.padding = bz + 'px'; stage.dev.style.borderRadius = (x.d.frame ? (x.w < 600 ? 34 : 22) : 6) + 'px';
    stage.vp.style.borderRadius = (x.d.frame ? (x.w < 600 ? 24 : 12) : 0) + 'px';
    stage.cap.textContent = x.d.n.split(' · ')[0] + ' · ' + x.w + '×' + x.h + (sc < 1 ? ' · scaled ' + Math.round(sc * 100) + '%' : '');
    if (launcher) launcher.textContent = '🛠 QA · ' + x.w + 'px';
  }
  function reloadFrame() { if (stage) { try { stage.fr.contentWindow.location.reload(); } catch (e) { stage.fr.src = location.href; } } }
  function postLive() { if (stage) try { stage.fr.contentWindow.postMessage({ qa: 'live' }, '*'); } catch (e) {} }

  /* slot editor modal */
  function openEditor(name) {
    edName = name;
    modal.querySelector('h3').textContent = 'Widget slot · ' + name;
    var ta = modal.querySelector('textarea'); ta.value = SLOTS[name] || '';
    modal.classList.add('on'); setTimeout(function () { ta.focus(); }, 30);
  }
  function closeEditor() { modal.classList.remove('on'); edName = null; }

  function buildPanel() {
    var host = document.createElement('div');
    host.id = 'qa-host'; host.style.cssText = 'all:initial;position:fixed;top:0;left:0;width:0;height:0;z-index:2147483647';
    root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' +
      '*{box-sizing:border-box}:host{all:initial}' +
      '.launcher{position:fixed;left:12px;bottom:12px;background:#1c2128;color:#fff;border:1px solid #e07b00;border-radius:999px;padding:9px 14px;font:600 12px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.35)}' +
      '.launcher:hover{background:#e07b00}' +
      '.panel{position:fixed;width:min(440px,calc(100vw - 16px));height:min(620px,calc(100vh - 16px));display:flex;flex-direction:column;background:#1c2128;color:#e6edf3;border:1px solid #3a424d;border-radius:12px;box-shadow:0 18px 60px rgba(0,0,0,.5);font:13px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;overflow:hidden}' +
      '.head{display:flex;align-items:center;gap:6px;padding:10px 12px;background:#12161b;cursor:grab;user-select:none;touch-action:none}.head:active{cursor:grabbing}' +
      '.head b{font-size:13px}.sum{flex:1;color:#8b97a6;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right;margin:0 6px}' +
      '.ib{background:#262d36;color:#e6edf3;border:0;border-radius:6px;width:28px;height:28px;cursor:pointer;font-size:14px}.ib:hover{background:#e07b00}' +
      '.tabs{display:flex;background:#12161b;border-bottom:1px solid #2b333d}.tabs button{flex:1;background:none;border:0;color:#8b97a6;padding:9px 4px;font:600 12px system-ui;cursor:pointer;border-bottom:2px solid transparent}.tabs button.on{color:#fff;border-color:#e07b00}' +
      '.body{flex:1;overflow:auto;padding:4px 14px 14px}' +
      'label{display:block;margin:14px 0 5px;font-weight:600;font-size:12px;color:#c9d4e0}label small{font-weight:400;color:#7d8896;margin-left:4px}' +
      'select,textarea,input[type=number]{width:100%;background:#0f1318;color:#e6edf3;border:1px solid #333c47;border-radius:6px;padding:8px;font:inherit}' +
      'textarea{font-family:ui-monospace,Consolas,monospace;font-size:12px;resize:vertical}' +
      '.checks{display:flex;flex-direction:column;gap:2px}label.chk{display:flex;gap:8px;align-items:flex-start;margin:3px 0;font-weight:400;color:#d3dbe5;cursor:pointer}' +
      '.seg{display:flex;gap:0}.seg button{flex:1;background:#0f1318;color:#c9d4e0;border:1px solid #333c47;padding:8px;cursor:pointer;font:inherit}.seg button:first-child{border-radius:6px 0 0 6px}.seg button:last-child{border-radius:0 6px 6px 0}.seg button.on{background:#e07b00;border-color:#e07b00;color:#fff}' +
      '.two{display:flex;gap:8px;align-items:center;margin-top:8px}' +
      '.btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}' +
      '.body button:not(.seg button):not(.ib),.foot button,.modal button{background:#2d6cdf;color:#fff;border:0;border-radius:6px;padding:8px 12px;cursor:pointer;font:600 12px system-ui}' +
      'button.ghost{background:#262d36!important;color:#c9d4e0!important}button.danger{background:#a3262a!important}button:hover{filter:brightness(1.15)}' +
      '.note{color:#8b97a6;font-size:11.5px;margin:12px 0 0}code{background:#0f1318;padding:1px 5px;border-radius:4px;font-size:11.5px}' +
      '.row{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #2b333d}.row .sp{flex:1}.row button{padding:4px 9px!important;background:#262d36!important}' +
      '.dot{width:9px;height:9px;border-radius:50%;background:#444c57}.dot.on{background:#34c759}' +
      '.foot{display:flex;gap:8px;padding:10px 12px;background:#12161b;border-top:1px solid #2b333d}.foot button{flex:1}' +
      '.foot [data-act=apply]{background:#2b333d}.foot [data-act=apply].dirty{background:#e07b00;animation:p 1.2s infinite}@keyframes p{50%{box-shadow:0 0 0 4px rgba(224,123,0,.35)}}' +
      '.sw{display:inline-block;width:12px;height:12px;border:1px solid #888;vertical-align:-2px;margin-right:3px}' +
      '.log{background:#0f1318;border:1px solid #2b333d;border-radius:8px;padding:8px 10px;margin-top:6px;font-size:12px}.log.run{border-color:#e07b00}' +
      '.bd{display:inline-block;border-radius:4px;padding:1px 6px;font-size:11px;font-weight:700;margin-left:4px;background:#262d36}.bd.ok{color:#5be584}.bd.bad{color:#ff7b72}' +
      '.card{display:flex;gap:12px;align-items:center;background:#0f1318;border:1px solid #2b333d;border-radius:10px;padding:12px;margin-top:10px}' +
      '.score{flex:none;width:64px;height:64px;border:4px solid;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 24px system-ui}.meta{font-size:12px;line-height:1.6}' +
      '.tips{margin:8px 0 0;padding-left:18px;font-size:12px;color:#d3dbe5}.tips li{margin:3px 0}details{margin-top:8px;font-size:12px}summary{cursor:pointer;color:#8b97a6}' +
      '.modal{position:fixed;inset:0;background:rgba(0,0,0,.6);display:none;align-items:center;justify-content:center;padding:12px}.modal.on{display:flex}' +
      '.mbox{background:#1c2128;color:#e6edf3;border:1px solid #3a424d;border-radius:12px;padding:16px;width:min(640px,100%);font:13px system-ui}.mbox h3{margin:0 0 4px;font-size:15px}.mbox p{margin:0 0 10px;color:#8b97a6;font-size:12px}.mbox textarea{height:260px}.mbox .btns{justify-content:flex-end;margin-top:10px}' +
      '.toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:#12161b;color:#fff;border:1px solid #e07b00;padding:9px 14px;border-radius:8px;font:600 12px system-ui;opacity:0;pointer-events:none;transition:opacity .2s}.toast.on{opacity:1}' +
      '</style>' +
      '<button class="launcher" data-act="toggle" title="Show / hide QA panel (Alt+Q)">🛠 QA</button>' +
      '<div class="panel">' +
        '<div class="head"><b>🛠 QA Simulator</b><span class="sum"></span>' +
          '<button class="ib" data-act="purge" title="Purge caches &amp; reload (get the newest widget)">⟳</button>' +
          '<button class="ib" data-act="center" title="Re-center">⌖</button>' +
          '<button class="ib" data-act="hide" title="Hide (Alt+Q)">–</button></div>' +
        '<div class="tabs"><button data-act="tab" data-tab="env">Environment</button><button data-act="tab" data-tab="dev">Device</button><button data-act="tab" data-tab="code">Code</button><button data-act="tab" data-tab="audit">Audit</button><button data-act="tab" data-tab="tools">Tools</button></div>' +
        '<div class="body"></div>' +
        '<div class="foot"><button data-act="apply">Apply &amp; reload</button><button data-act="purge">⟳ Purge &amp; reload</button></div>' +
      '</div>' +
      '<div class="modal"><div class="mbox"><h3></h3><p>Paste the widget embed (HTML and/or &lt;script&gt;). It replaces the placeholder in this slot on every page that has it and is saved in this browser.</p><textarea spellcheck="false" placeholder="&lt;div id=&quot;my-widget&quot;&gt;&lt;/div&gt;&#10;&lt;script src=&quot;https://…&quot;&gt;&lt;/script&gt;"></textarea>' +
        '<div class="btns"><button data-act="edCancel" class="ghost">Cancel</button><button data-act="edRemove" class="danger">Remove code</button><button data-act="edSave">Save &amp; reload</button></div></div></div>' +
      '<div class="toast"></div>';
    document.body.appendChild(host);
    panel = root.querySelector('.panel'); bodyEl = root.querySelector('.body'); toastEl = root.querySelector('.toast'); modal = root.querySelector('.modal'); launcher = root.querySelector('.launcher');
    if (S.px != null) { panel.style.left = S.px + 'px'; panel.style.top = S.py + 'px'; }
    renderBody();
    panel.style.display = S.hidden ? 'none' : 'flex';
    if (S.px == null && !S.hidden) center(); else if (S.px != null) place(S.px, S.py);
    if (!STAGED) launcher.textContent = '🛠 QA · ' + innerWidth + 'px';

    /* drag */
    var head = root.querySelector('.head'), drag = null;
    head.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; var r = panel.getBoundingClientRect(); drag = { dx: e.clientX - r.left, dy: e.clientY - r.top }; head.setPointerCapture(e.pointerId); });
    head.addEventListener('pointermove', function (e) { if (drag) place(e.clientX - drag.dx, e.clientY - drag.dy); });
    head.addEventListener('pointerup', function () { if (drag) { drag = null; save(); } });
    window.addEventListener('resize', function () {
      if (S.px != null) place(S.px, S.py); else if (!S.hidden) { var x = (innerWidth - panel.offsetWidth) / 2, y = (innerHeight - panel.offsetHeight) / 2; panel.style.left = x + 'px'; panel.style.top = y + 'px'; }
      if (STAGED) layoutStage(); else launcher.textContent = '🛠 QA · ' + innerWidth + 'px';
    });

    /* clicks */
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var a = b.dataset.act, v = b.dataset.v, n = b.dataset.n;
      if (a === 'toggle') setHidden(panel.style.display !== 'none');
      else if (a === 'hide') setHidden(true);
      else if (a === 'center') center();
      else if (a === 'tab') { S.tab = b.dataset.tab; save(); renderBody(); }
      else if (a === 'apply') { save(); location.reload(); }
      else if (a === 'purge') purge();
      else if (a === 'theme') { S.theme = v; save(); html.setAttribute('data-theme', v); postLive(); renderBody(); }
      else if (a === 'orient') { S.orient = v; save(); renderBody(); if (STAGED) { layoutStage(); reloadFrame(); } else markDirty(); }
      else if (a === 'pickContrast') requestPick('contrast');
      else if (a === 'pickCls') requestPick('cls');
      else if (a === 'runPage') startAudit(null, '');
      else if (a === 'clearContrast') { localStorage.removeItem('qa.contrast'); renderBody(); }
      else if (a === 'clearAudits') { localStorage.removeItem('qa.audits'); localStorage.removeItem('qa.audit'); renderBody(); }
      else if (a === 'rerun') { var rr = jget('qa.audits', [])[+n]; if (rr) startAudit(rr.targetSel, rr.targetLabel); }
      else if (a === 'tryReserve') { var r4 = jget('qa.audits', [])[+n]; S.clsReserve = +v; save(); if (r4) startAudit(r4.targetSel, r4.targetLabel); }
      else if (a === 'editSlot') openEditor(n);
      else if (a === 'clearSlot') { delete SLOTS[n]; saveSlots(); renderBody(); markDirty(); }
      else if (a === 'clearAllSlots') { if (confirm('Remove code from all slots?')) { SLOTS = {}; saveSlots(); renderBody(); markDirty(); } }
      else if (a === 'edCancel') closeEditor();
      else if (a === 'edSave') { var t = modal.querySelector('textarea').value; if (t.trim()) SLOTS[edName] = t; else delete SLOTS[edName]; saveSlots(); location.reload(); }
      else if (a === 'edRemove') { delete SLOTS[edName]; saveSlots(); location.reload(); }
      else if (a === 'clearStorage') { clearStorage(); toast('Site storage & cookies cleared (QA settings kept)'); }
      else if (a === 'resetAll') { if (confirm('Reset all QA settings, saved scenarios and slot code?')) { [SKEY, LKEY, CKEY].forEach(function (k) { localStorage.removeItem(k); }); location.reload(); } }
      else if (a === 'scLoad') {
        var val = root.getElementById ? null : null, sel = root.querySelector('#qa-sc').value, sc = jget(CKEY, {}), o = sel.indexOf('b:') === 0 ? BUILTIN[+sel.slice(2)].s : sc[sel.slice(2)];
        if (o) { ENV_KEYS.forEach(function (k) { S[k] = DEF[k]; }); S.quirks = []; Object.assign(S, JSON.parse(JSON.stringify(o))); save(); location.reload(); }
      }
      else if (a === 'scSave') {
        var nm = prompt('Name for this scenario:'); if (!nm) return;
        var sc2 = jget(CKEY, {}), o2 = {}; ENV_KEYS.forEach(function (k) { o2[k] = S[k]; }); sc2[nm] = o2; jset(CKEY, sc2); renderBody(); toast('Saved scenario “' + nm + '”');
      }
      else if (a === 'scDel') {
        var s3 = root.querySelector('#qa-sc').value; if (s3.indexOf('s:') === 0) { var sc3 = jget(CKEY, {}); delete sc3[s3.slice(2)]; jset(CKEY, sc3); renderBody(); } else toast('Built-in scenarios can’t be deleted');
      }
      else if (a === 'export') {
        var ex = { v: 1, settings: {}, slots: SLOTS }; Object.keys(DEF).forEach(function (k) { if (k !== 'px' && k !== 'py' && k !== 'hidden' && k !== 'tab') ex.settings[k] = S[k]; });
        var ta = root.querySelector('#qa-json'); ta.value = JSON.stringify(ex, null, 1); ta.select();
        try { navigator.clipboard.writeText(ta.value); toast('Exported & copied to clipboard'); } catch (er) { toast('Exported'); }
      }
      else if (a === 'import') {
        try { var im = JSON.parse(root.querySelector('#qa-json').value); Object.assign(S, im.settings || {}); if (im.slots) SLOTS = im.slots; save(); saveSlots(); location.reload(); } catch (er) { toast('Invalid JSON'); }
      }
    });
    root.addEventListener('change', function (e) {
      var t = e.target;
      if (t.dataset.k) {
        var key = t.dataset.k; S[key] = (t.type === 'number' || key === 'clsDelay') ? +t.value : t.value; save();
        if (key === 'clsDelay' || key === 'clsReserve') return;
        if (key === 'device') { if (STAGED && S.device !== 'full') { layoutStage(); reloadFrame(); } else markDirty(); renderBody(); }
        else if (key === 'customW' || key === 'customH') { if (STAGED) { layoutStage(); reloadFrame(); } else markDirty(); }
        else markDirty();
        if (key !== 'device') root.querySelector('.sum').textContent = summary();
      } else if (t.dataset.q) {
        var i = S.quirks.indexOf(t.dataset.q); if (t.checked && i < 0) S.quirks.push(t.dataset.q); if (!t.checked && i > -1) S.quirks.splice(i, 1); save(); markDirty(); root.querySelector('.sum').textContent = summary();
      } else if (t.dataset.o) {
        S[t.dataset.o] = t.checked; save();
        if (t.dataset.o === 'outlines') { document.body.classList.toggle('slots-off', !S.outlines); postLive(); }
      }
    });
    root.addEventListener('input', function (e) { var t = e.target; if (t.tagName === 'TEXTAREA' && t.dataset.k) { S[t.dataset.k] = t.value; save(); markDirty(); } });
    document.addEventListener('keydown', function (e) { if (e.altKey && (e.key === 'q' || e.key === 'Q')) { e.preventDefault(); setHidden(panel.style.display !== 'none'); } });
  }

  /* ---------- messages between frame and top ---------- */
  window.addEventListener('message', function (e) {
    var d = e.data; if (!d || !d.qa) return;
    if (!IN_FRAME) {
      if (d.qa === 'edit') openEditor(d.name);
      else if (d.qa === 'loc') { try { history.replaceState(null, '', d.href); } catch (er) {} }
      else if (d.qa === 'toggle' && panel) setHidden(panel.style.display !== 'none');
      else handleMsg(d);
    } else if (d.qa === 'live') applyLive();
    else if (d.qa === 'pick') startPick(d.mode, function (m) { parent.postMessage(m, '*'); });
  });
  if (IN_FRAME) document.addEventListener('keydown', function (e) { if (e.altKey && (e.key === 'q' || e.key === 'Q')) { e.preventDefault(); parent.postMessage({ qa: 'toggle' }, '*'); } });

  window.QA = { writeHeadCode: writeHeadCode, settings: S, slots: SLOTS, purge: purge, summary: summary };

  document.addEventListener('DOMContentLoaded', function () {
    initPage();
    if (!IN_FRAME) { buildPanel(); if (STAGED) buildStage(); }
  });
})();
