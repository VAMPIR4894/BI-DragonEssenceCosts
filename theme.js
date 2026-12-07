// Floating purple particles (same effect as the drive-uploader app, in shades of purple)
(function () {
  var el = document.createElement('div');
  el.id = 'bg-particles';
  var colors = ['#a259f7', '#c084fc', '#7c3aed', '#d8b4fe', '#9333ea'];
  var n = window.innerWidth < 600 ? 40 : 80, html = '';
  for (var i = 0; i < n; i++) {
    var w = (2 + Math.random() * 3).toFixed(1);
    html += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;width:' + w + 'px;height:' + w +
      'px;background:' + colors[i % colors.length] + ';opacity:' + (0.1 + Math.random() * 0.35).toFixed(2) +
      ';animation-delay:' + (Math.random() * 8).toFixed(1) + 's;animation-duration:' + (6 + Math.random() * 8).toFixed(1) + 's"></i>';
  }
  el.innerHTML = html;
  document.body.insertBefore(el, document.body.firstChild);
})();

// ---------- Bottom dock (macOS-style, magnifies icons near the cursor) ----------
(function () {
  // Add new calculators here and they appear in the dock on every page.
  var svg = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var ICONS = {
    home: svg('<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
    institute: svg('<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>'),
    shield: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.870M16 3.130a4 4 0 0 1 0 7.750"/>'),
    uw: svg('<path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/><path d="M20 4l.5 1.5L22 6l-1.5.5L20 8l-.5-1.5L18 6l1.5-.5z"/>'),
    spirit: svg('<path d="M12 2c4 0 7 3 7 7v11l-3-2-2 2-2-2-2 2-2-2-3 2V9c0-4 3-7 7-7Z"/><circle cx="9.5" cy="10" r="1"/><circle cx="14.5" cy="10" r="1"/>'),
    flame: svg('<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 3-6 1 1 1 2 2 2 0-3-1-5 1-8Z"/>'),
    relic: svg('<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>'),
    gear: svg('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>')
  };
  var ITEMS = [
    { href: './', file: 'index.html', label: 'Home', icon: ICONS.home },
    { href: 'bi.html', file: 'bi.html', label: 'Brilliance Institute', icon: ICONS.institute },
    { href: 'gear.html', file: 'gear.html', label: 'Legendary Gear', icon: ICONS.gear },
    { href: 'factions.html', file: 'factions.html', label: 'Faction Costs', icon: ICONS.shield },
    { href: 'uw.html', file: 'uw.html', label: 'Unique Weapons', icon: ICONS.uw },
    { href: 'relics.html', file: 'relics.html', label: 'Relics', icon: ICONS.relic },
    { href: 'spirits.html', file: 'spirits.html', label: 'Heroic Spirits', icon: ICONS.spirit },
    { href: 'trial.html', file: 'trial.html', label: 'Heroic Trial', icon: ICONS.flame }
  ];
  var SIZE = 44, MAG = 68, DIST = 140;
  var here = location.pathname.split('/').pop() || 'index.html';
  var dock = document.createElement('nav');
  dock.className = 'dock'; dock.setAttribute('aria-label', 'Calculators');
  dock.innerHTML = ITEMS.map(function (it) {
    var cur = it.file === here ? ' aria-current="page"' : '';
    return '<a class="dock-icon" href="' + it.href + '"' + cur + ' aria-label="' + it.label + '"><span class="ico">' + it.icon + '</span><span class="tip">' + it.label + '</span></a>';
  }).join('');
  document.body.appendChild(dock);

  var icons = [].slice.call(dock.querySelectorAll('.dock-icon'));
  var cur = icons.map(function () { return SIZE; }), mouseX = Infinity, running = false;
  function set(i, px) { icons[i].style.width = px + 'px'; icons[i].style.height = px + 'px'; icons[i].firstChild.style.fontSize = px * 0.5 + 'px'; }
  icons.forEach(function (_, i) { set(i, SIZE); });
  function tick() {
    var moving = false;
    icons.forEach(function (el, i) {
      var b = el.getBoundingClientRect(), d = mouseX - (b.left + b.width / 2);
      var target = Math.abs(d) < DIST ? SIZE + (MAG - SIZE) * (1 - Math.abs(d) / DIST) : SIZE;
      cur[i] += (target - cur[i]) * 0.25;                       // smooth, spring-like follow
      if (Math.abs(target - cur[i]) > 0.3) moving = true; else cur[i] = target;
      set(i, cur[i]);
    });
    if (moving) requestAnimationFrame(tick); else running = false;
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(tick); } }
  if (window.matchMedia('(hover: hover)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    dock.addEventListener('mousemove', function (e) { mouseX = e.clientX; kick(); });
    dock.addEventListener('mouseleave', function () { mouseX = Infinity; kick(); });
  }
})();

// ---------- Cursor glow (WebGL light trail), in the site's purple ----------
(function () {
  if (!window.GlowCursor || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  GlowCursor({ color: '#a259f7', secondaryColor: '#6d28d9', intensity: 1.3, trailWidth: 3, linger: 1.4, glow: 1.2, hotspot: 0.8, clickBurst: true, quality: 'medium', theme: 'dark' });
})();

// ---------- Save file: one JSON for every calculator (no accounts) ----------
// To include a new calculator, add its localStorage key to STORES.
(function () {
  var STORES = ['bi-de-calc-v1', 'gear-calc-v1', 'factions-calc-v1', 'uw-calc-v1', 'relics-calc-v1', 'spirits-calc-v1', 'heroicTrialTracker.v1'];
  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'thsave-toast'; t.textContent = msg; t.setAttribute('role', 'status');
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('out'); }, 2200);
    setTimeout(function () { t.remove(); }, 2700);
  }
  function download() {
    var stores = {};
    STORES.forEach(function (k) {
      try { var raw = localStorage.getItem(k); if (raw) stores[k] = JSON.parse(raw); } catch (e) {}
    });
    var payload = { app: 'thcalc', version: 2, savedAt: new Date().toISOString(), stores: stores };
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    a.download = 'thcalc-save-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    toast('Save file downloaded.');
  }
  function load(file) {
    if (!file) return;
    if (file.size > 1e6) { toast("That file isn't a valid save."); return; }
    file.text().then(function (text) {
      var obj = JSON.parse(text), stores = null;
      if (obj && obj.app === 'thcalc' && obj.stores && typeof obj.stores === 'object') stores = obj.stores;
      else if (obj && obj.app === 'thcalc-bi-de' && obj.data) stores = { 'bi-de-calc-v1': obj.data };   // older BI-only files
      if (!stores) throw new Error('shape');
      var n = 0;
      STORES.forEach(function (k) {
        if (stores[k] && typeof stores[k] === 'object') { localStorage.setItem(k, JSON.stringify(stores[k])); n++; }
      });
      if (!n) throw new Error('empty');
      // each page validates its own data when it loads, so reload to apply
      sessionStorage.setItem('thcalc-loaded', '1');
      location.href = location.pathname + location.search;
    }).catch(function () { toast("That file isn't a valid save."); });
  }
  var input = document.createElement('input');
  input.type = 'file'; input.accept = '.json,application/json'; input.hidden = true;
  input.addEventListener('change', function () { var f = input.files && input.files[0]; input.value = ''; load(f); });
  document.body.appendChild(input);
  window.THSave = { download: download, pick: function () { input.click(); }, STORES: STORES };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-thsave]');
    if (!b) return;
    if (b.getAttribute('data-thsave') === 'download') download(); else input.click();
  });
  if (sessionStorage.getItem('thcalc-loaded')) { sessionStorage.removeItem('thcalc-loaded'); toast('Save loaded.'); }
})();

// VAMPIR badge: add it to any page that doesn't have one (new calculators get it automatically)
(function () {
  if (document.querySelector('.credit')) return;
  var d = document.createElement('div');
  d.className = 'credit';
  d.innerHTML = '<div class="credit-text"><span>🧛</span><span>VAMPIR</span></div>';
  document.body.appendChild(d);
})();
