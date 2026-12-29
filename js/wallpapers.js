(function(){
  'use strict';
  var CATS = [
    ['all', '全部'], ['favs', '收藏'], ['ocean', '海洋'], ['forest', '森林'], ['mountain', '山巒'],
    ['waterfall', '瀑布'], ['aurora', '極光'], ['space', '星空'], ['dreamscape', '夢境'], ['desert', '沙漠'], ['nature', '自然']
  ];
  var items = [], filter = 'all', list = [], cur = -1, searchQuery = '';
  var FAV_KEY = 'sono.favs';
  var grid = document.getElementById('wpGrid'), chips = document.getElementById('chips'), lb = document.getElementById('lb');
  var $ = function(id){ return document.getElementById(id); };
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
  function catLabel(id){ for (var i = 0; i < CATS.length; i++) if (CATS[i][0] === id) return CATS[i][1]; return id; }

  function favs(){
    try { var a = JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function saveFavs(a){ try { localStorage.setItem(FAV_KEY, JSON.stringify(a)); } catch (e) {} }
  function updateQueryUrl(){
    if (!history.replaceState) return;
    var params = new URLSearchParams(location.search);
    if (filter === 'all') params.delete('f'); else params.set('f', filter);
    if (searchQuery) params.set('q', searchQuery); else params.delete('q');
    params.delete('open');
    var query = params.toString();
    history.replaceState(history.state, '', location.pathname + (query ? '?' + query : ''));
  }
  function isFav(id){ return favs().indexOf(id) >= 0; }
  function toggleFav(id){
    var a = favs(), i = a.indexOf(id);
    if (i >= 0) a.splice(i, 1); else a.unshift(id);
    saveFavs(a);
    paintFavs();
    return i < 0;
  }
  function paintFavs(){
    document.querySelectorAll('.wp-fav').forEach(function(b){
      var on = isFav(b.getAttribute('data-fav'));
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', on ? '取消收藏' : '收藏');
    });
    if (cur >= 0) {
      var it = list[cur];
      if (it) $('lbFav').setAttribute('aria-pressed', isFav(it.id) ? 'true' : 'false');
    }
  }
  function paintCount(){
    $('wpCount').textContent = list.length + ' 張' + (filter === 'favs' ? ' · 已收藏' : (filter === 'all' ? '' : ' · ' + catLabel(filter))) + (searchQuery ? ' · 搜尋：' + searchQuery : '');
  }
  function applyFilter(){
    var base;
    if (filter === 'favs') { var f = favs(); base = items.filter(function(x){ return f.indexOf(x.id) >= 0; }); }
    else if (filter === 'all') base = items.slice();
    else base = items.filter(function(x){ return x.category === filter; });
    var q = searchQuery.trim().toLocaleLowerCase();
    list = q ? base.filter(function(x){
      return [x.title, x.category, catLabel(x.category), x.description || ''].join(' ').toLocaleLowerCase().indexOf(q) >= 0;
    }) : base;
  }
  function chipsHTML(){
    return CATS.map(function(c){
      return '<button class="chip" type="button" data-filter="' + c[0] + '" aria-pressed="' + (filter === c[0] ? 'true' : 'false') + '">' + c[1] + '</button>';
    }).join('');
  }
  function cardHTML(it){
    return '<article class="wp">' +
      '<button class="wp-open" type="button" data-open="' + esc(it.id) + '" aria-label="預覽 ' + esc(it.title) + '">' +
        '<img src="' + esc(it.image) + '" alt="' + esc(it.title) + ' · ' + esc(catLabel(it.category)) + '" loading="lazy" decoding="async">' +
      '</button>' +
      '<button class="wp-fav" type="button" data-fav="' + esc(it.id) + '" aria-pressed="' + (isFav(it.id) ? 'true' : 'false') + '" aria-label="' + (isFav(it.id) ? '取消收藏' : '收藏') + '">' +
        '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.5A3.9 3.9 0 0 1 12 7a3.9 3.9 0 0 1 7 3.5C19 15.6 12 20 12 20z"/></svg>' +
      '</button>' +
      '<div class="wp-meta"><b>' + esc(it.title) + '</b><span>' + esc(catLabel(it.category)) + '</span></div>' +
    '</article>';
  }
  function render(){
    applyFilter(); paintCount();
    chips.innerHTML = chipsHTML();
    if (!list.length) {
      if (searchQuery) {
        grid.innerHTML = '<div class="empty">找不到符合「' + esc(searchQuery) + '」的桌布。<button class="btn" type="button" data-clear-search>清除搜尋</button></div>';
      } else if (filter === 'favs') {
        grid.innerHTML = '<div class="empty">尚未收藏任何桌布。按下桌布右上角的心形圖示，便可收藏至「我的空間」。<br><button class="btn" type="button" data-filter="all">查看全部桌布</button></div>';
      } else {
        grid.innerHTML = '<div class="empty">此分類目前尚無桌布。<button class="btn" type="button" data-filter="all">查看全部</button></div>';
      }
      return;
    }
    grid.innerHTML = list.map(cardHTML).join('');
    grid.querySelectorAll('img').forEach(function(img){
      if (img.complete && img.naturalWidth) img.classList.add('loaded');
      else { img.addEventListener('load', function(){ img.classList.add('loaded'); }); img.addEventListener('error', function(){ img.classList.add('loaded'); }); }
    });
  }
  function paintLb(){
    var it = list[cur]; if (!it) return;
    $('lbImg').src = it.image; $('lbImg').alt = it.title;
    $('lbTitle').textContent = it.title;
    $('lbDesc').textContent = catLabel(it.category) + ' · 9:16 直幅 1080×1920' + (it.description ? ' · ' + it.description : '');
    $('lbCount').textContent = (cur + 1) + ' / ' + list.length;
    $('lbDl').href = it.image;
    $('lbDl').setAttribute('download', 'sono-wallpaper-' + it.id + '.jpg');
    $('lbFav').setAttribute('aria-pressed', isFav(it.id) ? 'true' : 'false');
    $('lbFav').setAttribute('aria-label', isFav(it.id) ? '取消收藏' : '收藏');
  }
  function openLb(id){
    var i = list.findIndex(function(x){ return x.id === id; });
    if (i < 0) return;
    cur = i; paintLb();
    if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
    $('lbClose').focus();
  }
  function closeLb(){ if (lb.close) lb.close(); else lb.removeAttribute('open'); }
  function stepLb(d){
    if (!list.length) return;
    cur = (cur + d + list.length) % list.length; paintLb();
  }
  function setFilter(f){
    filter = f; cur = -1; render(); updateQueryUrl();
    // Rendering replaces the chip buttons; restore focus to the selected category.
    var selectedChip = chips.querySelector('[data-filter="' + f + '"]');
    if (selectedChip) selectedChip.focus();
  }
  var controller = null;
  function listen(target, type, handler){ target.addEventListener(type, handler, { signal: controller.signal }); }
  function mount(){
    controller = new AbortController();
    var signal = controller.signal;
    window.SonoContent.load().then(function(data){
      if (signal.aborted) return;
      items = data.wallpapers;
      var params = new URLSearchParams(location.search);
      var f = params.get('f'); if (f && CATS.some(function(c){ return c[0] === f; })) filter = f;
      searchQuery = params.get('q') || '';
      if ($('wpSearch')) $('wpSearch').value = searchQuery;
      render();
      var openId = params.get('open');
      if (openId) {
        if (!list.some(function(item){ return item.id === openId; })) { filter = 'all'; render(); }
        openLb(openId);
      }
    }).catch(function(error){
      if (signal.aborted) return;
      grid.innerHTML = '<div class="empty">桌布資料載入失敗，請重新載入頁面。' + '<br><button class="btn" type="button" onclick="location.reload()">重試</button></div>';
    });

    if ($('wpSearch')) listen($('wpSearch'),'input', function(){
      searchQuery = $('wpSearch').value || '';
      render();
      updateQueryUrl();
    });
    listen(chips,'click', function(ev){
      var b = ev.target.closest ? ev.target.closest('[data-filter]') : null;
      if (b) setFilter(b.getAttribute('data-filter'));
    });
    listen(grid,'click', function(ev){
      var t = ev.target;
      if (!t.closest) return;
      var f = t.closest('[data-fav]'); if (f) { toggleFav(f.getAttribute('data-fav')); if (filter === 'favs') render(); return; }
      var o = t.closest('[data-open]'); if (o) { openLb(o.getAttribute('data-open')); return; }
      var fl = t.closest('[data-filter]'); if (fl) setFilter(fl.getAttribute('data-filter'));
      if (t.closest('[data-clear-search]')) { searchQuery = ''; if ($('wpSearch')) $('wpSearch').value = ''; render(); updateQueryUrl(); }
    });
    listen($('lbClose'),'click', closeLb);
    listen($('lbPrev'),'click', function(){ stepLb(-1); });
    listen($('lbNext'),'click', function(){ stepLb(1); });
    listen($('lbFav'),'click', function(){
      if (cur < 0) return;
      var item = list[cur];
      var nowFav = toggleFav(item.id);
      // Keep the preview open, but remember that an unfavorited item no longer
      // belongs in the favorites filter once the dialog is dismissed.
      if (filter === 'favs' && !nowFav) lb.setAttribute('data-refresh-favs', 'true');
    });
    listen(lb,'close', function(){
      if (lb.getAttribute('data-refresh-favs') !== 'true') return;
      lb.removeAttribute('data-refresh-favs');
      render();
      var selectedChip = chips.querySelector('[data-filter="favs"]');
      if (selectedChip) selectedChip.focus();
    });
    listen(lb,'click', function(ev){ if (ev.target === lb) closeLb(); });
    listen(document,'keydown', function(ev){
      if (!lb.hasAttribute('open')) return;
      // Keep native keyboard behavior for controls inside the preview dialog.
      var target = ev.target;
      if (target && (target.isContentEditable || /^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(target.tagName))) return;
      if (ev.key === 'ArrowRight') stepLb(1);
      else if (ev.key === 'ArrowLeft') stepLb(-1);
    });
    listen(window,'storage', function(ev){
      if (ev.key !== FAV_KEY && ev.key !== null) return;
      if (lb.open) {
        paintFavs();
        if (filter === 'favs') lb.setAttribute('data-refresh-favs', 'true');
        return;
      }
      render();
    });
    listen(window,'sono:theme', function(){ /* no-op: CSS handles theme */ });
    return function(){ controller.abort(); if (lb && lb.open && lb.close) lb.close(); };
  }
  window.SonoRoutes = window.SonoRoutes || {};
  window.SonoRoutes.wallpapers = { mount: mount };
  if (!window.SonoRouter || !window.SonoRouter.isNavigating) {
    var startMount = function(){
      var dispose = mount();
      if (window.SonoRouter) window.SonoRouter.currentDispose = dispose;
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startMount, { once: true });
    else startMount();
  }
})();
