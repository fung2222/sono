(function(){
  'use strict';
  var doc = document.documentElement;
  var KEY = 'sono.theme';
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function stored(){
    try { return localStorage.getItem(KEY) || 'dark'; } catch (e) { return 'dark'; }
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


  function setupInstallPrompt(){
    var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
    if (standalone) return;
    var KEY = 'sono.install.dismissed';
    var dismissedAt = 0;
    try { dismissedAt = Number(localStorage.getItem(KEY)) || 0; } catch (e) {}
    if (dismissedAt && Date.now() - dismissedAt < 14 * 86400000) return;
    var ua = navigator.userAgent || '';
    var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var isAndroid = /Android/i.test(ua);
    if (!isIOS && !isAndroid) return;
    var deferred = null;
    function removeBar(){
      var bar = document.getElementById('installBar');
      if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    }
    function dismiss(remember){
      if (remember !== false) { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} }
      removeBar();
    }
    function show(mode){
      if (document.getElementById('installBar')) return;
      var bar = document.createElement('div');
      bar.id = 'installBar';
      bar.className = 'install-bar';
      bar.setAttribute('role', 'dialog');
      bar.setAttribute('aria-label', '安裝應用程式');
      var msg = document.createElement('p');
      msg.className = 'install-msg';
      msg.textContent = mode === 'ios'
        ? '加入主畫面：按瀏覽器的分享圖示，再選「加入主畫面」。'
        : '安裝 SONO WORLD 到主畫面，離線亦可使用。';
      bar.appendChild(msg);
      if (mode === 'android') {
        var ok = document.createElement('button');
        ok.type = 'button';
        ok.className = 'btn primary install-ok';
        ok.textContent = '安裝';
        ok.addEventListener('click', function(){
          if (deferred && deferred.prompt) { try { deferred.prompt(); } catch (e) {} }
          dismiss();
        });
        bar.appendChild(ok);
      }
      var no = document.createElement('button');
      no.type = 'button';
      no.className = 'btn install-no';
      no.textContent = '略過';
      no.addEventListener('click', function(){ dismiss(); });
      bar.appendChild(no);
      document.body.appendChild(bar);
    }
    if (isAndroid) {
      window.addEventListener('beforeinstallprompt', function(event){
        event.preventDefault();
        deferred = event;
        setTimeout(function(){ show('android'); }, 2500);
      });
      window.addEventListener('appinstalled', function(){ dismiss(); });
    } else {
      setTimeout(function(){ show('ios'); }, 2500);
    }
  }

  setupInstallPrompt();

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
