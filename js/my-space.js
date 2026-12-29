(function(){
  'use strict';
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
  var FAV_KEY = 'sono.favs';
  var items = [], worlds = [];
  function favs(){ try { var a = JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function recentIds(){
    if (window.SonoAudio && window.SonoAudio.getRecent) return window.SonoAudio.getRecent();
    try { var a = JSON.parse(localStorage.getItem('sono.recentPlayback') || '[]'); return Array.isArray(a) ? a.filter(function(id){ return typeof id === 'string'; }).slice(0, 10) : []; } catch (e) { return []; }
  }

  function paintTheme(){
    var pref = window.SonoTheme.pref();
    document.querySelectorAll('input[name="themePref"]').forEach(function(r){ r.checked = (r.value === pref); });
    $('themeNow').textContent = window.SonoTheme.effective() === 'dark' ? '深色' : '淺色';
  }
  function paintFavs(){
    var f = favs(), its = items.filter(function(x){ return f.indexOf(x.id) >= 0; });
    $('favCount').textContent = its.length + ' 張';
    var box = $('favPreview');
    if (!its.length) { box.innerHTML = '<div class="empty" style="grid-column:1/-1">尚未收藏桌布。前往「WALLPAPERS」，按下桌布上的心形圖示後，收藏內容便會顯示於此。 <a class="btn" href="wallpapers.html">查看桌布</a></div>'; return; }
    box.innerHTML = its.slice(0, 8).map(function(it){
      return '<a href="wallpapers.html?f=favs" aria-label="' + esc(it.title) + '"><img src="' + esc(it.image) + '" alt="' + esc(it.title) + '" loading="lazy"></a>';
    }).join('');
  }
  function paintRecent(){
    var ids = recentIds();
    var recent = ids.map(function(id){ return worlds.find(function(item){ return item.id === id; }); }).filter(Boolean);
    var box = $('recentPlayback');
    if (!box) return;
    if (!recent.length) {
      box.innerHTML = '<div class="empty">開始播放聲景後，最近播放紀錄便會顯示於此。</div>';
      return;
    }
    box.innerHTML = recent.map(function(it){
      return '<a class="recent-item" href="ambience.html?scene=' + encodeURIComponent(it.id) + '">' +
        '<span><strong>' + esc(it.cn) + '</strong><small>' + esc(it.title) + '</small></span>' +
        '<span class="recent-action">再次播放 →</span></a>';
    }).join('');
  }
  function paintAudio(){
    var s = window.SonoAudio ? window.SonoAudio.snapshot() : null;
    $('audioState').textContent = s && s.error ? '播放錯誤' : (s ? (s.state === 'playing' ? '播放中' : s.state === 'paused' ? '已暫停' : '未播放') : '—');
    $('audioScene').textContent = s && s.error ? '環境聲暫時無法播放' : (s && s.scene ? s.scene : '—');
    var v = $('setVol'); if (v && s) v.value = String(Math.round(s.volume * 100));
  }
  var controller = null;
  function listen(target, type, handler){ target.addEventListener(type, handler, { signal: controller.signal }); }
  function mount(){
    controller = new AbortController();
    paintTheme();
    listen(document,'sono:theme', paintTheme);
    document.querySelectorAll('input[name="themePref"]').forEach(function(r){
      listen(r,'change', function(){ if (r.checked) window.SonoTheme.set(r.value); });
    });
    var signal = controller.signal;
    $('favPreview').innerHTML = '<div class="empty" style="grid-column:1/-1">載入收藏中…</div>';
    window.SonoContent.load().then(function(data){
      if (signal.aborted) return;
      items = data.wallpapers;
      worlds = data.worlds;
      paintFavs();
      paintRecent();
    }).catch(function(error){
      if (signal.aborted) return;
      $('favCount').textContent = '—';
      $('favPreview').innerHTML = '<div class="empty" style="grid-column:1/-1">收藏資料載入失敗，請重新載入頁面。' + '</div>';
      if ($('recentPlayback')) $('recentPlayback').innerHTML = '<div class="empty">暫時未能載入最近播放。</div>';
    });
    if (window.SonoAudio) paintAudio();
    listen(document,'sono:audio', paintAudio);
    listen(document,'sono:recent', paintRecent);
    listen(window,'storage', function(ev){
      if (ev.key === FAV_KEY || ev.key === null) paintFavs();
    });
    var v = $('setVol');
    if (v && window.SonoAudio) {
      v.value = String(Math.round(window.SonoAudio.getVolume() * 100));
      listen(v,'input', function(){ window.SonoAudio.setVolume(Number(v.value) / 100); });
    }
    listen($('resetBtn'),'click', function(){
      if (!window.confirm('確定清除本機設定？（主題、收藏、播放紀錄、音量、睡眠計時）')) return;
      try { ['sono.theme', 'sono.favs', 'sono.recentPlayback', 'sono.volume', 'sono.scene'].forEach(function(k){ localStorage.removeItem(k); }); } catch (e) {}
      if (window.SonoAudio) window.SonoAudio.stop();
      location.reload();
    });
    return function(){ controller.abort(); };
  }
  window.SonoRoutes = window.SonoRoutes || {};
  window.SonoRoutes.mySpace = { mount: mount };
  if (!window.SonoRouter || !window.SonoRouter.isNavigating) {
    var startMount = function(){
      var dispose = mount();
      if (window.SonoRouter) window.SonoRouter.currentDispose = dispose;
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startMount, { once: true });
    else startMount();
  }
})();
