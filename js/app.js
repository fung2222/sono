(function(){
  'use strict';
  var doc = document.documentElement;
  var KEY = 'sono.theme';
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function stored(){
    try { return localStorage.getItem(KEY) || 'system'; } catch (e) { return 'system'; }
  }
  function effective(){
    var t = stored();
    if (t === 'dark' || t === 'light') return t;
    return mq && mq.matches ? 'dark' : 'light';
  }
  function apply(){
    doc.dataset.theme = effective();
    var b = document.getElementById('themeBtn');
    if (b) b.setAttribute('aria-label', effective() === 'dark' ? '切換至淺色主題' : '切換至深色主題');
    document.dispatchEvent(new CustomEvent('sono:theme', { detail: { theme: effective(), pref: stored() } }));
  }
  window.SonoTheme = {
    pref: stored,
    effective: effective,
    set: function(t){
      if (t === 'system' || t === 'dark' || t === 'light') {
        try { localStorage.setItem(KEY, t); } catch (e) {}
      }
      apply();
    },
    toggle: function(){ window.SonoTheme.set(effective() === 'dark' ? 'light' : 'dark'); }
  };
  document.addEventListener('click', function(ev){
    var t = ev.target.closest ? ev.target.closest('#themeBtn') : null;
    if (t) { ev.preventDefault(); window.SonoTheme.toggle(); }
  });
  if (mq) {
    try { mq.addEventListener('change', function(){ if (stored() === 'system') apply(); }); }
    catch (e) { try { mq.addListener(function(){ if (stored() === 'system') apply(); }); } catch (e2) {} }
  }
  window.addEventListener('storage', function(e){ if (e.key === KEY) apply(); });
  apply();

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.hostname === '::1')) {
    window.addEventListener('load', function(){
      navigator.serviceWorker.register('sw.js').then(function(reg){
        function announce(waiting){
          if (!waiting || document.getElementById('swUpdate')) return;
          var btn = document.createElement('button');
          btn.id = 'swUpdate';
          btn.type = 'button';
          btn.className = 'sw-update';
          btn.textContent = '有新版本 · 按此更新';
          btn.addEventListener('click', function(){
            btn.disabled = true;
            btn.textContent = '更新中…';
            Promise.resolve(reg.unregister()).catch(function(){}).then(function(){ location.reload(); });
          });
          document.body.appendChild(btn);
        }
        if (reg.waiting) announce(reg.waiting);
        reg.addEventListener('updatefound', function(){
          var installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', function(){
            if (installing.state === 'installed' && navigator.serviceWorker.controller) announce(installing);
          });
        });
        navigator.serviceWorker.addEventListener('controllerchange', function(){
          if (window.__sonoReloading) return;
          window.__sonoReloading = true;
          location.reload();
        });
      }).catch(function(){});
    });
  }
})();
