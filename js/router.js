(function () {
  'use strict';

  var ROUTES = {
    'index.html': { key: 'home', script: 'js/home.js', title: 'HOME · SONO WORLD' },
    'worlds.html': { key: 'worlds', script: 'js/worlds.js', title: 'WORLDS · SONO WORLD' },
    'ambience.html': { key: 'ambience', script: 'js/ambience.js', title: 'AMBIENCE · SONO WORLD' },
    'wallpapers.html': { key: 'wallpapers', script: 'js/wallpapers.js', title: 'WALLPAPERS · SONO WORLD' },
    'my-space.html': { key: 'mySpace', script: 'js/my-space.js', title: 'MY SPACE · SONO WORLD' }
  };

  var busy = false;
  var pendingNavigation = null;
  var activeUrl = new URL(location.href);
  function routeFor(url) {
    var name = url.pathname.endsWith('/') ? 'index.html' : (url.pathname.split('/').filter(Boolean).pop() || 'index.html');
    return ROUTES[name] ? { name: name, config: ROUTES[name] } : null;
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = function () { resolve(); };
      script.onerror = function () { reject(new Error('Unable to load ' + src)); };
      document.head.appendChild(script);
    });
  }

  function ensureAudio(baseUrl) {
    if (window.SonoAudio) return Promise.resolve();
    return loadScript(new URL('js/audio.js', baseUrl).href);
  }

  function setActiveNav(url) {
    document.querySelectorAll('.top-nav a, .tabbar a').forEach(function (link) {
      var target;
      try { target = new URL(link.href, location.href); } catch (e) { return; }
      var active = routeFor(url), candidate = routeFor(target);
      if (active && candidate && active.name === candidate.name) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function setDescription(parsed) {
    var source = parsed.querySelector('meta[name="description"]');
    var current = document.querySelector('meta[name="description"]');
    if (source && current) current.setAttribute('content', source.content);
  }

  async function navigate(targetUrl, options) {
    options = options || {};
    var url = new URL(targetUrl, location.href);
    var route = routeFor(url);
    if (!route) return false;
    if (busy) {
      pendingNavigation = { url: url.href, options: options };
      return false;
    }
    if (url.pathname === activeUrl.pathname && url.search === activeUrl.search) return true;

    busy = true;
    var previousMain = document.getElementById('main');
    try {
      var response = await fetch(url.href, { headers: { Accept: 'text/html' } });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      var html = await response.text();
      var parsed = new DOMParser().parseFromString(html, 'text/html');
      var nextMain = parsed.getElementById('main');
      if (!nextMain) throw new Error('Target page has no #main region');

      if (window.SonoRouter.currentDispose) {
        try { window.SonoRouter.currentDispose(); } catch (e) {}
        window.SonoRouter.currentDispose = null;
      }

      previousMain.replaceWith(nextMain);
      if (options.push !== false) history.pushState({ sonoWorld: true }, '', url.href);
      else history.replaceState(history.state || { sonoWorld: true }, '', url.href);
      activeUrl = new URL(url.href);

      document.title = parsed.title || route.config.title;
      setDescription(parsed);
      setActiveNav(url);
      window.SonoRouter.isNavigating = true;

      await ensureAudio(url);
      await loadScript(new URL(route.config.script, url).href);

      var module = window.SonoRoutes && window.SonoRoutes[route.config.key];
      if (!module || typeof module.mount !== 'function') throw new Error('Route module did not register: ' + route.config.key);
      window.SonoRouter.isNavigating = false;
      window.SonoRouter.currentDispose = module.mount();

      var focusTarget = null;
      if (url.hash && route.name !== 'worlds.html') {
        var anchor = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (anchor) {
          anchor.scrollIntoView();
          focusTarget = anchor;
        }
      } else {
        window.scrollTo(0, 0);
        focusTarget = nextMain.querySelector('h1');
      }
      if (focusTarget) {
        if (!focusTarget.hasAttribute('tabindex')) focusTarget.setAttribute('tabindex', '-1');
        try { focusTarget.focus({ preventScroll: true }); }
        catch (focusError) { focusTarget.focus(); }
      }
      return true;
    } catch (error) {
      window.SonoRouter.isNavigating = false;
      if (!pendingNavigation) location.href = url.href;
      return false;
    } finally {
      busy = false;
      if (pendingNavigation) {
        var queued = pendingNavigation;
        pendingNavigation = null;
        Promise.resolve().then(function () { navigate(queued.url, queued.options); });
      }
    }
  }

  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    var url;
    try { url = new URL(link.href, location.href); } catch (e) { return; }
    if (url.origin !== location.origin || !routeFor(url)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    event.preventDefault();
    navigate(url, { push: true });
  });

  window.addEventListener('popstate', function () {
    navigate(location.href, { push: false });
  });

  window.SonoRouter = {
    isNavigating: false,
    currentDispose: null,
    navigate: navigate
  };
})();
