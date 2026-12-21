// Behaviour for the generated map-shot site: appearance + angle switchers, sidebar search, "show maps not shot yet".
// Plain script, no dependencies, relative paths only, so it works from a local file and on GitHub Pages.
(function () {
  // Inject shared sidebar from assets/nav.js so adding/updating one map doesn't touch every other map's HTML.
  var sideMount = document.querySelector('aside.side[data-root]');
  if (sideMount && window.__SIDEBAR_HTML && !sideMount.children.length) {
    var root = sideMount.getAttribute('data-root') || '';
    var cur = sideMount.getAttribute('data-current') || '';
    sideMount.innerHTML = window.__SIDEBAR_HTML.split('{ROOT}').join(root);
    if (cur) {
      var selector = cur === '__changelog__' || cur === '__shots__' || cur === '__progress__'
        ? 'a[data-page="' + cur + '"]'
        : 'a[href$="maps/' + cur + '.html"]';
      var active = sideMount.querySelector(selector);
      if (active) active.setAttribute('aria-current', 'page');
    }
  }

  // Theme toggle (dark mode default, persisted in localStorage).
  var themeBtn = document.getElementById('themeBtn');
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    if (themeBtn) themeBtn.textContent = t === 'dark' ? 'Light mode' : 'Dark mode';
  }
  applyTheme(document.documentElement.dataset.theme || 'dark');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('mapshots_theme', next); } catch (e) {}
      applyTheme(next);
    });
  }

  var appButtons = document.querySelectorAll('[data-app-btn]');
  var angleButtons = document.querySelectorAll('[data-angle-btn]');
  var images = document.querySelectorAll('[data-app-img]');

  var curApp = appButtons.length ? appButtons[0].getAttribute('data-app-btn') : (images.length ? images[0].getAttribute('data-app-img') : '');
  var curAngle = angleButtons.length ? angleButtons[0].getAttribute('data-angle-btn') : (images.length ? images[0].getAttribute('data-angle-img') : 'main');

  function hasImage(app, angle) {
    for (var i = 0; i < images.length; i++) {
      if (images[i].getAttribute('data-app-img') === app && images[i].getAttribute('data-angle-img') === angle) return true;
    }
    return false;
  }

  function updateView() {
    if (!images.length) return;
    if (!hasImage(curApp, curAngle)) {
      for (var i = 0; i < images.length; i++) {
        if (images[i].getAttribute('data-app-img') === curApp) {
          curAngle = images[i].getAttribute('data-angle-img');
          break;
        }
      }
    }
    for (var j = 0; j < images.length; j++) {
      var img = images[j];
      img.hidden = !(img.getAttribute('data-app-img') === curApp && img.getAttribute('data-angle-img') === curAngle);
    }
    for (var a = 0; a < appButtons.length; a++) {
      var onA = appButtons[a].getAttribute('data-app-btn') === curApp;
      appButtons[a].classList.toggle('on', onA);
      appButtons[a].setAttribute('aria-pressed', onA ? 'true' : 'false');
    }
    for (var g = 0; g < angleButtons.length; g++) {
      var ang = angleButtons[g].getAttribute('data-angle-btn');
      var avail = hasImage(curApp, ang);
      angleButtons[g].hidden = !avail;
      var onG = avail && ang === curAngle;
      angleButtons[g].classList.toggle('on', onG);
      angleButtons[g].setAttribute('aria-pressed', onG ? 'true' : 'false');
    }
  }

  for (var k = 0; k < appButtons.length; k++) {
    appButtons[k].addEventListener('click', function (e) {
      curApp = e.currentTarget.getAttribute('data-app-btn');
      updateView();
    });
  }
  for (var m = 0; m < angleButtons.length; m++) {
    angleButtons[m].addEventListener('click', function (e) {
      curAngle = e.currentTarget.getAttribute('data-angle-btn');
      updateView();
    });
  }
  updateView();

  // Sidebar: "show maps not shot yet".
  var toggle = document.getElementById('showTodo');
  if (toggle) toggle.addEventListener('change', function () { document.body.classList.toggle('show-todo', toggle.checked); });

  // Changelog: persist collapsed/expanded boxes across reloads.
  var clEntries = document.querySelectorAll('details.cl-entry');
  if (clEntries.length) {
    var clKey = function (d) {
      var s = d.querySelector(':scope > summary');
      return s ? s.textContent.trim() : '';
    };
    var saveCl = function () {
      var closed = [];
      for (var i = 0; i < clEntries.length; i++) {
        if (!clEntries[i].open) closed.push(clKey(clEntries[i]));
      }
      try { localStorage.setItem('mapshots_cl_closed', JSON.stringify(closed)); } catch (e) {}
    };
    try {
      var rawCl = localStorage.getItem('mapshots_cl_closed');
      if (rawCl) {
        var clClosed = new Set(JSON.parse(rawCl));
        for (var ci = 0; ci < clEntries.length; ci++) {
          if (clClosed.has(clKey(clEntries[ci]))) clEntries[ci].open = false;
        }
      }
    } catch (e) {}
    for (var cj = 0; cj < clEntries.length; cj++) {
      clEntries[cj].addEventListener('toggle', saveCl);
    }
  }

  // Sidebar: persist collapsed/expanded folders + Collapse All / Expand All buttons.
  var nav = document.querySelector('nav.tree-nav');
  var folders = nav ? nav.querySelectorAll('details') : [];
  function folderKey(d) {
    var parts = [];
    var cur = d;
    while (cur && cur.tagName === 'DETAILS') {
      var sum = cur.querySelector(':scope > summary');
      parts.unshift(sum ? sum.textContent.trim().replace(/\s+\d+$/, '') : '');
      cur = cur.parentElement && cur.parentElement.closest('details');
    }
    return parts.join('>');
  }
  function saveOpen() {
    var opened = [];
    for (var i = 0; i < folders.length; i++) {
      if (folders[i].open) opened.push(folderKey(folders[i]));
    }
    try { sessionStorage.setItem('mapshots_nav_open', JSON.stringify(opened)); } catch (e) {}
  }
  if (nav && folders.length) {
    try {
      var rawOpen = sessionStorage.getItem('mapshots_nav_open');
      if (rawOpen) {
        var openSet = new Set(JSON.parse(rawOpen));
        for (var fi = 0; fi < folders.length; fi++) {
          folders[fi].open = openSet.has(folderKey(folders[fi]));
        }
      }
    } catch (e) {}
    for (var fj = 0; fj < folders.length; fj++) {
      folders[fj].addEventListener('toggle', saveOpen);
    }
    var actions = document.createElement('div');
    actions.className = 'nav-actions';
    var btnCol = document.createElement('button');
    btnCol.type = 'button';
    btnCol.textContent = 'Collapse all';
    btnCol.addEventListener('click', function () {
      for (var i = 0; i < folders.length; i++) folders[i].open = false;
      saveOpen();
    });
    var btnExp = document.createElement('button');
    btnExp.type = 'button';
    btnExp.textContent = 'Expand all';
    btnExp.addEventListener('click', function () {
      for (var i = 0; i < folders.length; i++) folders[i].open = true;
      saveOpen();
    });
    actions.appendChild(btnCol);
    actions.appendChild(btnExp);
    nav.parentNode.insertBefore(actions, nav);
  }

  // Sidebar: preserve scroll position across page clicks (after restoring folder state), or scroll active link into view.
  var sideEl = document.querySelector('.side');
  if (sideEl) {
    try {
      var savedScroll = sessionStorage.getItem('mapshots_side_scroll');
      if (savedScroll !== null) {
        sideEl.scrollTop = Number(savedScroll) || 0;
      } else {
        var curLink = sideEl.querySelector('a[aria-current="page"]');
        if (curLink && curLink.scrollIntoView) curLink.scrollIntoView({ block: 'center' });
      }
      sideEl.addEventListener('scroll', function () {
        try { sessionStorage.setItem('mapshots_side_scroll', String(sideEl.scrollTop)); } catch (e) {}
      });
    } catch (e) {}
  }

  // Sidebar search: keeps matching maps plus their parents, opens their folders, hides empty folders.
  var q = document.getElementById('q');
  if (!q || !nav) return;
  var items = nav.querySelectorAll('li[data-name]');
  q.addEventListener('input', function () {
    var t = q.value.trim().toLowerCase();
    for (var i = 0; i < items.length; i++) items[i].hidden = false;
    for (var f = 0; f < folders.length; f++) folders[f].hidden = false;
    if (!t) return;
    for (var a = 0; a < items.length; a++) items[a].hidden = true;
    for (var b = 0; b < items.length; b++) {
      var li = items[b];
      if (li.getAttribute('data-name').indexOf(t) === -1) continue;
      var node = li;
      while (node && node.tagName === 'LI') {
        node.hidden = false;
        var folder = node.parentElement && node.parentElement.closest('details');
        if (folder) folder.open = true;
        node = node.parentElement && node.parentElement.closest('li');
      }
    }
    for (var c = folders.length - 1; c >= 0; c--) {
      folders[c].hidden = !folders[c].querySelector('li[data-name]:not([hidden])');
    }
  });
})();
