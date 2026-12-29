(function(){
  'use strict';
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
  function dateKey(date){
    var d = date || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function indexForDate(key, length){
    if (!length) return 0;
    var p = String(key).split('-').map(Number);
    var day = Math.floor(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000);
    return ((day * 37 + 17) % length + length) % length;
  }
  function categoryName(id){
    var names = { ocean:'海洋', forest:'森林', mountain:'山巒', waterfall:'瀑布', aurora:'極光', space:'星空', dreamscape:'夢境', desert:'沙漠', nature:'自然' };
    return names[id] || id;
  }
  window.SonoDailyPick = { indexForDate: indexForDate, dateKey: dateKey };
  var SLIDES = [
    'assets/wallpapers/w009.jpg', 'assets/wallpapers/w043.jpg', 'assets/wallpapers/w077.jpg',
    'assets/wallpapers/w084.jpg', 'assets/wallpapers/w079.jpg'
  ];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var t = null, i = 0;


  function alignWordmark(){
    var title = document.querySelector('.hero-title');
    var main = title && title.querySelector('.hero-title-main');
    var sub = title && title.querySelector('.hero-title-sub');
    if (!title || !main || !sub || !sub.children.length) return;
    function fontOf(st){ return st.fontStyle + ' ' + st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily; }
    function ink(text, st, ls){
      var probe = document.createElement('canvas').getContext('2d');
      if (!probe) return null;
      probe.font = fontOf(st); probe.letterSpacing = ls || '0px';
      var adv = probe.measureText(text).width;
      var pad = 4, h = Math.ceil(parseFloat(st.fontSize) * 1.7) + 8;
      var cv = document.createElement('canvas');
      cv.width = Math.ceil(adv) + pad * 2 + 4; cv.height = h;
      var c = cv.getContext('2d');
      if (!c) return null;
      c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height);
      c.fillStyle = '#fff'; c.font = fontOf(st); c.letterSpacing = ls || '0px'; c.textBaseline = 'middle';
      c.fillText(text, pad, h / 2);
      var d = c.getImageData(0, 0, cv.width, cv.height).data;
      var minX = -1, maxX = -1;
      for (var y = 0; y < cv.height; y++) {
        for (var x = 0; x < cv.width; x++) {
          if (d[(y * cv.width + x) * 4] > 128) { if (minX < 0 || x < minX) minX = x; if (x > maxX) maxX = x; }
        }
      }
      if (minX < 0) return null;
      return { adv: adv, left: minX - pad, right: maxX - pad };
    }
    var spans = sub.children;
    function reset(){
      title.style.width = '';
      sub.style.width = '';
      sub.style.marginLeft = '';
      for (var r = 0; r < spans.length; r++) spans[r].style.transform = '';
    }
    reset();

    var ms = getComputedStyle(main), ss = getComputedStyle(sub);
    var mMain = ink(main.textContent.trim(), ms, ms.letterSpacing);
    if (!mMain) return;

    /* Pin the container to the SONO line so measuring is stable, then re-measure. */
    var mainRect0 = main.getBoundingClientRect();
    title.style.width = mainRect0.width.toFixed(2) + 'px';
    var mainRect = main.getBoundingClientRect();
    var titleRect = title.getBoundingClientRect();
    var originX = mainRect.left + (ms.textAlign === 'center' ? (mainRect.width - mMain.adv) / 2 : ms.textAlign === 'right' ? mainRect.width - mMain.adv : 0);
    var inkLeft = originX + mMain.left;
    var inkRight = originX + mMain.right;
    sub.style.width = Math.max(0, inkRight - titleRect.left).toFixed(2) + 'px';
    sub.style.marginLeft = '0px';
    void sub.offsetWidth;

    var glyphs = [];
    for (var g = 0; g < spans.length; g++) {
      var gr = spans[g].getBoundingClientRect();
      var gm = ink(spans[g].textContent.trim(), ss, '0px');
      if (!gm) { reset(); return; }
      glyphs.push({ rect: gr, left: gm.left, width: gm.right - gm.left });
    }
    var totalInk = glyphs.reduce(function (sum, item) { return sum + item.width; }, 0);
    var gaps = glyphs.length - 1;
    var gap = gaps > 0 ? (inkRight - inkLeft - totalInk) / gaps : 0;
    var cursor = inkLeft;
    for (var k = 0; k < glyphs.length; k++) {
      var item = glyphs[k];
      var delta = cursor - item.left - item.rect.left;
      spans[k].style.transform = 'translateX(' + delta.toFixed(2) + 'px)';
      cursor += item.width + gap;
    }
  }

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

    var signal = controller.signal;
    alignWordmark();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignWordmark).catch(function(){});
    listen(window, 'resize', alignWordmark);
    var wbox = document.getElementById('homeWorlds');
    var sbox = document.getElementById('homeStrip');
    var dailyBox = document.getElementById('dailyPick');
    if (wbox || sbox) window.SonoContent.load().then(function(data){
      if (signal.aborted) return;
      if (wbox) {
        wbox.innerHTML = data.worlds.map(function(w){
          return '<a class="world-card" href="worlds.html#' + esc(w.id) + '">' +
            '<img src="' + esc(w.image) + '" alt="' + esc(w.cn) + '" loading="lazy" decoding="async">' +
            '<span class="wc-body"><span class="wc-title">' + esc(w.title) + '</span><span class="wc-cn">' + esc(w.cn) + '</span></span>' +
          '</a>';
        }).join('');
      }
      if (sbox) {
        var seen = {}, picks = [];
        data.wallpapers.forEach(function(it){ if (!seen[it.category] && it.category !== 'nature') { seen[it.category] = 1; picks.push(it); } });
        if (picks.length < 8) picks = picks.concat(data.wallpapers.slice(0, 8 - picks.length));
        sbox.innerHTML = picks.slice(0, 9).map(function(it){
          return '<a href="wallpapers.html?f=' + esc(it.category) + '"><img src="' + esc(it.image) + '" alt="' + esc(it.title) + '" loading="lazy" decoding="async"></a>';
        }).join('');
      }
      if (dailyBox && data.wallpapers.length) {
        var today = dateKey(new Date());
        var dailyIndex = indexForDate(today, data.wallpapers.length);
        var daily = data.wallpapers[dailyIndex];
        dailyBox.innerHTML = '<a class="daily-card" href="wallpapers.html?open=' + esc(daily.id) + '" data-date="' + today + '" data-index="' + dailyIndex + '">' +
          '<img src="' + esc(daily.image) + '" alt="' + esc(daily.title) + '" loading="lazy" decoding="async">' +
          '<span class="daily-card-copy"><span class="eyebrow">TODAY · ' + today + '</span><h3>' + esc(daily.title) + '</h3><p>' + esc(categoryName(daily.category)) + ' · 9:16 直幅桌布</p><span class="daily-cta">查看今日推薦 →</span></span>' +
        '</a>';
      }
    }).catch(function(error){
      if (signal.aborted) return;
      if (wbox) wbox.innerHTML = '<p class="empty">內容載入失敗，請重新載入頁面。' + '</p>';
      if (sbox) sbox.innerHTML = '<p class="empty">暫時未能載入精選桌布。</p>';
      if (dailyBox) dailyBox.innerHTML = '<p class="empty">今日推薦暫時未能載入。</p>';
    });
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
