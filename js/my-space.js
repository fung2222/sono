(function(){
  'use strict';
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
  var FAV_KEY = 'sono.favs';
  var items = [];
  function favs(){ try { var a = JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }

  function paintTheme(){
    var pref = window.SonoTheme.pref();
    document.querySelectorAll('input[name="themePref"]').forEach(function(r){ r.checked = (r.value === pref); });
    $('themeNow').textContent = window.SonoTheme.effective() === 'dark' ? '深色' : '淺色';
  }
  function paintFavs(){
    var f = favs(), its = items.filter(function(x){ return f.indexOf(x.id) >= 0; });
    $('favCount').textContent = its.length + ' 張';
    var box = $('favPreview');
    if (!its.length) { box.innerHTML = '<div class="empty" style="grid-column:1/-1">仲未收藏桌布。去「WALLPAPERS」撳心形就見到。 <a class="btn" href="wallpapers.html">睇桌布</a></div>'; return; }
    box.innerHTML = its.slice(0, 8).map(function(it){
      return '<a href="wallpapers.html?f=favs" aria-label="' + esc(it.title) + '"><img src="' + esc(it.image) + '" alt="' + esc(it.title) + '" loading="lazy"></a>';
    }).join('');
  }
  function paintAudio(){
    var s = window.SonoAudio ? window.SonoAudio.snapshot() : null;
    $('audioState').textContent = s ? (s.state === 'playing' ? '播放中' : s.state === 'paused' ? '已暫停' : '未播放') : '—';
    $('audioScene').textContent = s && s.scene ? s.scene : '—';
    var v = $('setVol'); if (v && s) v.value = String(Math.round(s.volume * 100));
  }
  document.addEventListener('DOMContentLoaded', function(){
    paintTheme();
    document.addEventListener('sono:theme', paintTheme);
    document.querySelectorAll('input[name="themePref"]').forEach(function(r){
      r.addEventListener('change', function(){ if (r.checked) window.SonoTheme.set(r.value); });
    });
    fetch('data/wallpapers.json', { cache: 'no-cache' }).then(function(r){ return r.json(); }).then(function(d){ items = d || []; paintFavs(); }).catch(function(){});
    paintFavs();
    if (window.SonoAudio) paintAudio();
    document.addEventListener('sono:audio', paintAudio);
    var v = $('setVol');
    if (v && window.SonoAudio) {
      v.value = String(Math.round(window.SonoAudio.getVolume() * 100));
      v.addEventListener('input', function(){ window.SonoAudio.setVolume(Number(v.value) / 100); });
    }
    $('resetBtn').addEventListener('click', function(){
      if (!window.confirm('確定清除本機設定？（主題、收藏、音量、睡眠計時）')) return;
      try { ['sono.theme', 'sono.favs', 'sono.volume', 'sono.scene'].forEach(function(k){ localStorage.removeItem(k); }); } catch (e) {}
      if (window.SonoAudio) window.SonoAudio.stop();
      location.reload();
    });
  });
})();
