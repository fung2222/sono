(function(){
  'use strict';
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
  var SLIDES = [
    'assets/wallpapers/w009.jpg', 'assets/wallpapers/w043.jpg', 'assets/wallpapers/w077.jpg',
    'assets/wallpapers/w084.jpg', 'assets/wallpapers/w079.jpg'
  ];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var t = null, i = 0;

  function slides(){
    var box = document.getElementById('heroSlides'); if (!box) return;
    box.innerHTML = SLIDES.map(function(src, k){
      return '<div class="hero-slide' + (k === 0 ? ' on' : '') + '" style="background-image:url(\'' + src + '\')"></div>';
    }).join('');
    if (reduce) return;
    var els = box.querySelectorAll('.hero-slide');
    function next(){
      if (document.hidden) return;
      els[i].classList.remove('on');
      i = (i + 1) % els.length;
      els[i].classList.add('on');
    }
    t = setInterval(next, 7000);
    listen(document,'visibilitychange', function(){ /* interval callback skips when hidden */ });
  }

  var controller = null;
  function listen(target, type, handler){ target.addEventListener(type, handler, { signal: controller.signal }); }
  function mount(){
    controller = new AbortController();
    slides();

    var wbox = document.getElementById('homeWorlds');
    if (wbox) fetch('data/worlds.json', { cache: 'no-cache', signal: controller.signal }).then(function(r){ if (!r.ok) throw new Error(); return r.json(); }).then(function(worlds){
      wbox.innerHTML = worlds.map(function(w){
        return '<a class="world-card" href="worlds.html#' + esc(w.id) + '">' +
          '<img src="' + esc(w.image) + '" alt="' + esc(w.cn) + '" loading="lazy" decoding="async">' +
          '<span class="wc-body"><span class="wc-title">' + esc(w.title) + '</span><span class="wc-cn">' + esc(w.cn) + '</span></span>' +
        '</a>';
      }).join('');
    }).catch(function(){ wbox.innerHTML = '<p class="empty">未能載入世界資料。</p>'; });

    var sbox = document.getElementById('homeStrip');
    if (sbox) fetch('data/wallpapers.json', { cache: 'no-cache', signal: controller.signal }).then(function(r){ if (!r.ok) throw new Error(); return r.json(); }).then(function(items){
      var seen = {}, picks = [];
      items.forEach(function(it){ if (!seen[it.category] && it.category !== 'nature') { seen[it.category] = 1; picks.push(it); } });
      if (picks.length < 8) picks = picks.concat(items.slice(0, 8 - picks.length));
      sbox.innerHTML = picks.slice(0, 9).map(function(it){
        return '<a href="wallpapers.html?f=' + esc(it.category) + '"><img src="' + esc(it.image) + '" alt="' + esc(it.title) + '" loading="lazy" decoding="async"></a>';
      }).join('');
    }).catch(function(){ sbox.innerHTML = ''; });
    return function(){ controller.abort(); if (t) clearInterval(t); };
  }
  window.SonoRoutes = window.SonoRoutes || {};
  window.SonoRoutes.home = { mount: mount };
  if (!window.SonoRouter || !window.SonoRouter.isNavigating) {
    var startMount = function(){
      var dispose = mount();
      if (window.SonoRouter) window.SonoRouter.currentDispose = dispose;
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startMount, { once: true });
    else startMount();
  }
})();
