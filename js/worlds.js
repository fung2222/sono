(function(){
  'use strict';
  var grid = document.getElementById('worldsGrid');
  var stage = document.getElementById('stage');
  var worlds = [], coreCount = 0, idx = -1, lastFocus = null;

  var $ = function(id){ return document.getElementById(id); };
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }

  function iconPlay(){ return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/></svg>'; }
  function iconPause(){ return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="5" width="3.4" height="14" fill="currentColor"/><rect x="13.6" y="5" width="3.4" height="14" fill="currentColor"/></svg>'; }
  function fmtLeft(ms){
    var s = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function render(){
    grid.innerHTML = worlds.map(function(w, index){
      var divider = index === coreCount ? '<div class="worlds-divider">靜景 · 桌布精選</div>' : '';
      return divider + '<button class="wcard" type="button" data-scene="' + esc(w.id) + '">' +
        '<img src="' + esc(w.image) + '" alt="' + esc(w.cn) + '" loading="lazy" decoding="async">' +
        '<span class="wcard-body"><span class="wcard-txt"><span class="wc-en">' + esc(w.title) + '</span><span class="wc-cn2">' + esc(w.cn) + '</span><span class="wc-line">' + esc(w.line) + '</span></span>' +
        '<span class="enter" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></span>' +
      '</button>';
    }).join('');
  }

  function current(){ return idx >= 0 ? worlds[idx] : null; }
  function audioId(){ var w = current(); return w && (w.audioId || w.id); }

  function paint(){
    var w = current(); if (!w) return;
    $('stageBg').style.backgroundImage = 'url("' + w.image + '")';
    $('stageCn').textContent = w.cn;
    $('stageTitle').textContent = w.title;
    var audioSnap = window.SonoAudio ? window.SonoAudio.snapshot() : { error: '' };
    $('stageHint').textContent = audioSnap.error ? '環境聲暫時無法播放，請稍後再試。' : (w.sound + ' · 按「播放」開始');
    document.title = w.title + ' · SONO WORLD';
    paintAudioButton();
    applySleepUI();
  }

  function paintAudioButton(){
    var snap = window.SonoAudio ? window.SonoAudio.snapshot() : { state: 'stopped' };
    var btn = $('stagePlay');
    var w = current();
    var playing = snap.state === 'playing' && w && snap.scene === audioId();
    btn.innerHTML = playing ? iconPause() : iconPlay();
    btn.setAttribute('aria-label', playing ? '暫停環境聲' : '播放環境聲');
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
  }

  function applySleepUI(){
    var snap = window.SonoAudio ? window.SonoAudio.snapshot() : { sleepRemaining: 0, sleepMs: 0 };
    var mode = $('stageMode'); if (mode) mode.value = snap.audioMode || window.SonoAudio.getMode();
    var sel = $('stageSleep');
    sel.value = String(snap.sleepMs || 0);
    var c = $('stageCount');
    c.textContent = snap.sleepRemaining > 0 ? '睡眠計時 · ' + fmtLeft(snap.sleepRemaining) : '';
  }

  function open(sceneId, push){
    var i = worlds.findIndex(function(w){ return w.id === sceneId; });
    if (i < 0) return;
    idx = i;
    lastFocus = document.activeElement;
    stage.hidden = false;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    paint();
    if (push !== false && history.replaceState) history.replaceState(null, '', '#' + sceneId);
    var back = $('stageBack'); if (back) back.focus();
  }

  function close(){
    stage.hidden = true;
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
    document.title = 'WORLDS · SONO WORLD';
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    idx = -1;
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }

  function step(d){
    if (idx < 0) return;
    idx = (idx + d + worlds.length) % worlds.length;
    window.SonoAudio && window.SonoAudio.stop();
    paint();
    if (history.replaceState) history.replaceState(null, '', '#' + worlds[idx].id);
  }

  var controller = null;
  function listen(target, type, handler){ target.addEventListener(type, handler, { signal: controller.signal }); }
  function mount(){
    controller = new AbortController();
    if (!grid || !stage) return;
    var signal = controller.signal;
    window.SonoContent.load().then(function(data){
      if (signal.aborted) return;
      var core = data.worlds || [];
      coreCount = core.length;
      worlds = core.concat(data.scenes || []);
      render();
      if (location.hash) {
        var id = location.hash.slice(1);
        if (worlds.some(function(w){ return w.id === id; })) open(id, false);
      }
    }).catch(function(error){
      if (signal.aborted) return;
      grid.innerHTML = '<p class="empty">內容載入失敗，請重新載入頁面。' + '<button class="btn" type="button" onclick="location.reload()">重試</button></p>';
    });

    listen(grid,'click', function(ev){
      var b = ev.target.closest ? ev.target.closest('[data-scene]') : null;
      if (b) open(b.getAttribute('data-scene'));
    });

    listen($('stageBack'),'click', close);
    listen($('stageNext'),'click', function(){ step(1); });
    listen($('stagePrev'),'click', function(){ step(-1); });
    listen($('stageStop'),'click', function(){ window.SonoAudio.stop(); paintAudioButton(); });
    listen($('stagePlay'),'click', function(){
      var id = audioId(); if (!id) return;
      var sn = window.SonoAudio.snapshot();
      if (sn.scene === id && sn.state === 'playing') window.SonoAudio.pause();
      else if (sn.scene === id && sn.state === 'paused') window.SonoAudio.play(id);
      else window.SonoAudio.play(id);
      paintAudioButton();
    });
    listen($('stageVol'),'input', function(e){ window.SonoAudio.setVolume(Number(e.target.value) / 100); });
    listen($('stageSleep'),'change', function(e){ window.SonoAudio.setSleep(Number(e.target.value)); applySleepUI(); });
    listen($('stageMode'),'change', function(e){ window.SonoAudio.setMode(e.target.value); paintAudioButton(); });
    listen($('stageFs'),'click', function(){
      if (document.fullscreenElement) { document.exitFullscreen && document.exitFullscreen(); }
      else if (stage.requestFullscreen) { stage.requestFullscreen().catch(function(){}); }
      else { this.hidden = true; }
    });
    listen(document,'keydown', function(e){
      if (stage.hidden) return;
      if (e.key === 'Tab') {
        var focusable = Array.prototype.slice.call(stage.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'));
        if (!focusable.length) { e.preventDefault(); return; }
        var first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && (document.activeElement === first || !stage.contains(document.activeElement))) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !stage.contains(document.activeElement))) {
          e.preventDefault(); first.focus();
        }
      } else if (e.key === 'Escape') { close(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var active = document.activeElement;
        var tag = (active && active.tagName) || '';
        var editing = active && (active.isContentEditable || active.closest('[contenteditable="true"]'));
        if (tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA' && tag !== 'BUTTON' && !editing) {
          step(e.key === 'ArrowRight' ? 1 : -1);
        }
      } else if (e.key === ' ' || e.code === 'Space') {
        var tag = (document.activeElement && document.activeElement.tagName) || '';
        if (tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA' && tag !== 'BUTTON') {
          e.preventDefault();
          var w2 = current();
          if (w2) window.SonoAudio.play(w2.audioId || w2.id);
          paintAudioButton();
        }
      }
    });
    listen(document,'sono:audio', function(){
      if (stage.hidden) return;
      paintAudioButton(); applySleepUI();
    });
    listen(window,'hashchange', function(){
      var id = location.hash.slice(1);
      if (!id) { if (!stage.hidden) close(); }
      else if (!stage.hidden || worlds.some(function(w){ return w.id === id; })) open(id, false);
    });

    var vol = document.getElementById('stageVol');
    if (vol && window.SonoAudio) vol.value = String(Math.round(window.SonoAudio.getVolume() * 100));
    return function(){
      controller.abort();
      stage.hidden = true;
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function(){});
    };
  }
  window.SonoRoutes = window.SonoRoutes || {};
  window.SonoRoutes.worlds = { mount: mount };
  if (!window.SonoRouter || !window.SonoRouter.isNavigating) {
    var startMount = function(){
      var dispose = mount();
      if (window.SonoRouter) window.SonoRouter.currentDispose = dispose;
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startMount, { once: true });
    else startMount();
  }
})();
