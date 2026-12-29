(function(){
  'use strict';
  var worlds = [], selScene = null;
  var $ = function(id){ return document.getElementById(id); };
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
  function iconPlay(){ return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/></svg>'; }
  function iconPause(){ return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="5" width="3.4" height="14" fill="currentColor"/><rect x="13.6" y="5" width="3.4" height="14" fill="currentColor"/></svg>'; }
  function iconStop(){ return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/></svg>'; }
  function fmtLeft(ms){ var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60), r = s % 60; return (m<10?'0':'')+m+':'+(r<10?'0':'')+r; }
  function world(id){ return worlds.filter(function(w){ return w.id === id; })[0]; }

  function render(){
    $('ambGrid').innerHTML = worlds.map(function(w){
      return '<button class="amb-card" type="button" data-scene="' + esc(w.id) + '" aria-pressed="false">' +
        '<img src="' + esc(w.image) + '" alt="' + esc(w.cn) + '" loading="lazy" decoding="async">' +
        '<span class="ac-body"><span class="ac-txt"><span class="ac-en">' + esc(w.title) + '</span><span class="ac-cn">' + esc(w.cn) + '</span></span>' +
        '<span class="play-dot" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/></svg></span></span>' +
      '</button>';
    }).join('');
  }

  function paint(snap){
    snap = snap || window.SonoAudio.snapshot();
    if (snap.scene) selScene = snap.scene;
    var w = world(selScene);
    var playing = snap.state === 'playing', paused = snap.state === 'paused';
    var pv = $('pvImg');
    if (w) {
      if (pv.getAttribute('data-id') !== w.id) { pv.src = w.image; pv.alt = w.cn; pv.setAttribute('data-id', w.id); }
      $('pvCn').textContent = w.cn; $('pvEn').textContent = w.title;
    } else {
      $('pvCn').textContent = '選擇一個世界'; $('pvEn').textContent = 'SELECT A WORLD';
    }
    $('pStatus').textContent = snap.error ? '環境聲暫時無法播放，請稍後再試。' : (playing ? ('播放中 · ' + (w ? w.cn : '')) : (paused ? '已暫停' : (w ? '已選擇 · ' + w.cn + '（未播放）' : '未播放')));
    $('pPlay').innerHTML = playing ? iconPause() : iconPlay();
    $('pPlay').setAttribute('aria-label', playing ? '暫停環境聲' : '播放環境聲');
    $('pStop').innerHTML = iconStop();
    $('pStop').disabled = (snap.state === 'stopped');
    document.querySelectorAll('.amb-card').forEach(function(b){
      b.setAttribute('aria-pressed', (selScene === b.getAttribute('data-scene')) ? 'true' : 'false');
    });
    var mode = $('pMode'); if (mode) mode.value = snap.audioMode || window.SonoAudio.getMode();
    var sel = $('pSleep'); if (sel) sel.value = String(snap.sleepMs || 0);
    var c = $('pCount'); if (c) c.textContent = snap.sleepRemaining > 0 ? ('睡眠計時 ' + fmtLeft(snap.sleepRemaining)) : '';
  }

  var controller = null;
  function listen(target, type, handler){ target.addEventListener(type, handler, { signal: controller.signal }); }
  function mount(){
    controller = new AbortController();
    var signal = controller.signal;
    window.SonoContent.load().then(function(data){
      if (signal.aborted) return;
      worlds = data.worlds;
      var params = new URLSearchParams(location.search);
      var requestedScene = params.get('scene');
      var last = null; try { last = localStorage.getItem('sono.scene'); } catch (e) {}
      selScene = (requestedScene && world(requestedScene)) ? requestedScene : ((last && world(last)) ? last : (worlds[0] ? worlds[0].id : null));
      render();
      paint();
    }).catch(function(error){
      if (signal.aborted) return;
      $('ambGrid').innerHTML = '<p class="empty">內容載入失敗，請重新載入頁面。' + '<button class="btn" type="button" onclick="location.reload()">重試</button></p>';
    });

    listen($('ambGrid'),'click', function(ev){
      var b = ev.target.closest ? ev.target.closest('[data-scene]') : null;
      if (!b) return;
      var id = b.getAttribute('data-scene');
      var snap = window.SonoAudio.snapshot();
      selScene = id;
      if (snap.scene === id && snap.state === 'playing') window.SonoAudio.pause();
      else window.SonoAudio.play(id);
      paint();
    });
    listen($('pPlay'),'click', function(){
      var snap = window.SonoAudio.snapshot();
      if (snap.state === 'stopped') window.SonoAudio.play(selScene || 'ocean-dream');
      else window.SonoAudio.toggle();
      paint();
    });
    listen($('pStop'),'click', function(){ window.SonoAudio.stop(); paint(); });
    listen($('pVol'),'input', function(e){ window.SonoAudio.setVolume(Number(e.target.value) / 100); });
    listen($('pSleep'),'change', function(e){ window.SonoAudio.setSleep(Number(e.target.value)); paint(); });
    listen($('pMode'),'change', function(e){ window.SonoAudio.setMode(e.target.value); paint(); });
    listen(document,'sono:audio', function(e){ paint(e.detail); });
    var volEl = $('pVol'); if (volEl) volEl.value = String(Math.round(window.SonoAudio.getVolume() * 100));
    return function(){ controller.abort(); };
  }
  window.SonoRoutes = window.SonoRoutes || {};
  window.SonoRoutes.ambience = { mount: mount };
  if (!window.SonoRouter || !window.SonoRouter.isNavigating) {
    var startMount = function(){
      var dispose = mount();
      if (window.SonoRouter) window.SonoRouter.currentDispose = dispose;
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startMount, { once: true });
    else startMount();
  }
})();
