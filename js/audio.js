(function () {
  'use strict';

  if (window.SonoAudio) return;

  var audio = document.createElement('audio');
  audio.preload = 'none';
  audio.loop = true;
  audio.controls = false;
  audio.setAttribute('playsinline', '');
  audio.setAttribute('aria-hidden', 'true');
  audio.style.display = 'none';
  document.body.appendChild(audio);

  var state = 'stopped';
  var currentScene = null;
  var volume = 0.7;
  var fadeGain = 1;
  var fadeTimer = null;
  var fadeToken = 0;
  var fadeResolve = null;
  var sleepTimer = null;
  var sleepTick = null;
  var sleepEndAt = 0;
  var sleepDurationMs = 0;
  var sleepExpiryStarted = false;
  var lastError = '';
  var playToken = 0;

  try {
    var savedVolumeRaw = localStorage.getItem('sono.volume');
    var savedVolume = savedVolumeRaw === null ? NaN : Number(savedVolumeRaw);
    if (Number.isFinite(savedVolume)) volume = Math.max(0, Math.min(1, savedVolume));
  } catch (e) {}

  function emit() {
    document.dispatchEvent(new CustomEvent('sono:audio', { detail: snapshot() }));
    updateMediaPlaybackState();
  }

  function snapshot() {
    return {
      state: state,
      scene: currentScene,
      volume: volume,
      sleepRemaining: sleepEndAt ? Math.max(0, sleepEndAt - Date.now()) : 0,
      sleepMs: sleepDurationMs / 60000,
      sleepEndAt: sleepEndAt,
      error: lastError
    };
  }

  function updateMediaPlaybackState() {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.playbackState = state === 'playing' ? 'playing' : state === 'paused' ? 'paused' : 'none';
    } catch (e) {}
  }

  function setMediaMetadata(track) {
    if (!('mediaSession' in navigator) || typeof window.MediaMetadata !== 'function') return;
    try {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: track.cn + ' · ' + track.title,
        artist: 'SONO WORLD',
        album: 'Ambient Worlds'
      });
    } catch (e) {}
  }

  function installMediaActions() {
    if (!('mediaSession' in navigator) || !navigator.mediaSession.setActionHandler) return;
    var actions = {
      play: function () { toggle(); },
      pause: function () { pause(); },
      stop: function () { stop(); }
    };
    Object.keys(actions).forEach(function (name) {
      try { navigator.mediaSession.setActionHandler(name, actions[name]); } catch (e) {}
    });
  }

  function cancelFade() {
    fadeToken++;
    if (fadeTimer) clearInterval(fadeTimer);
    fadeTimer = null;
    var pending = fadeResolve;
    fadeResolve = null;
    if (pending) pending();
  }

  function fadeTo(target, durationMs) {
    cancelFade();
    var token = fadeToken;
    var start = fadeGain;
    var began = Date.now();
    return new Promise(function (resolve) {
      fadeResolve = resolve;
      function finish() {
        if (fadeResolve === resolve) fadeResolve = null;
        resolve();
      }
      function tick() {
        if (token !== fadeToken) { finish(); return; }
        var progress = durationMs <= 0 ? 1 : Math.min(1, (Date.now() - began) / durationMs);
        fadeGain = start + (target - start) * progress;
        audio.volume = Math.max(0, Math.min(1, volume * fadeGain));
        if (progress >= 1) {
          if (fadeTimer) clearInterval(fadeTimer);
          fadeTimer = null;
          finish();
        }
      }
      tick();
      if (durationMs > 0) fadeTimer = setInterval(tick, 30);
    });
  }

  function clearSleep(persist) {
    if (sleepTimer) clearTimeout(sleepTimer);
    if (sleepTick) clearInterval(sleepTick);
    sleepTimer = null;
    sleepTick = null;
    sleepEndAt = 0;
    sleepDurationMs = 0;
    sleepExpiryStarted = false;
    if (persist !== false) {
      try {
        localStorage.removeItem('sono.sleep.endAt');
        localStorage.removeItem('sono.sleep.durationMs');
      } catch (e) {}
    }
  }

  function stopSourceNow() {
    playToken++;
    cancelFade();
    try { audio.pause(); } catch (e) {}
    audio.removeAttribute('src');
    try { audio.load(); } catch (e) {}
    fadeGain = 1;
    audio.volume = volume;
    currentScene = null;
    state = 'stopped';
    lastError = '';
    emit();
  }

  function scheduleSleep() {
    if (!sleepEndAt) {
      if (sleepTimer) clearTimeout(sleepTimer);
      if (sleepTick) clearInterval(sleepTick);
      sleepTimer = null;
      sleepTick = null;
      return;
    }

    var remaining = sleepEndAt - Date.now();
    if (remaining <= 0 && sleepExpiryStarted) return;
    if (sleepTimer) clearTimeout(sleepTimer);
    if (sleepTick) clearInterval(sleepTick);
    sleepTimer = null;
    sleepTick = null;

    if (remaining <= 0) {
      sleepExpiryStarted = true;
      sleepTimer = setTimeout(function () {
        sleepTimer = null;
        var token = ++playToken;
        fadeTo(0, 30000).then(function () {
          if (token !== playToken) return;
          stopSourceNow();
          clearSleep();
          emit();
        });
      }, 0);
    } else {
      sleepTimer = setTimeout(scheduleSleep, remaining);
    }
    sleepTick = setInterval(emit, 1000);
  }

  function restoreSleep() {
    try {
      var end = Number(localStorage.getItem('sono.sleep.endAt'));
      var duration = Number(localStorage.getItem('sono.sleep.durationMs'));
      if (Number.isFinite(end) && end > Date.now()) {
        sleepEndAt = end;
        sleepDurationMs = Number.isFinite(duration) && duration > 0 ? duration : end - Date.now();
        scheduleSleep();
      } else {
        clearSleep();
      }
    } catch (e) { clearSleep(false); }
  }

  function clearExpiredSleep() {
    if (sleepEndAt && sleepEndAt <= Date.now()) clearSleep();
  }

  function reconcileSleepDeadline() {
    if (sleepEndAt) scheduleSleep();
  }

  function setSleep(minutes) {
    clearSleep();
    var value = Number(minutes) || 0;
    if (value > 0) {
      sleepDurationMs = value * 60000;
      sleepEndAt = Date.now() + sleepDurationMs;
      try {
        localStorage.setItem('sono.sleep.endAt', String(sleepEndAt));
        localStorage.setItem('sono.sleep.durationMs', String(sleepDurationMs));
      } catch (e) {}
      scheduleSleep();
    }
    emit();
  }

  function stopWithFade(durationMs, clearTimer) {
    var token = ++playToken;
    if (clearTimer !== false) clearSleep();
    var fade = state === 'playing' ? fadeTo(0, durationMs) : Promise.resolve();
    return fade.then(function () {
      if (token !== playToken) return false;
      stopSourceNow();
      return true;
    });
  }

  var RECENT_KEY = 'sono.recentPlayback';
  function getRecent() {
    try {
      var ids = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      return Array.isArray(ids) ? ids.filter(function (id) { return typeof id === 'string' && id; }).slice(0, 10) : [];
    } catch (e) { return []; }
  }
  function recordRecent(sceneId) {
    var ids = getRecent().filter(function (id) { return id !== sceneId; });
    ids.unshift(sceneId);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(ids.slice(0, 10))); } catch (e) {}
    document.dispatchEvent(new CustomEvent('sono:recent', { detail: getRecent() }));
  }

  var manifestPromise = window.SonoContent.load();
  manifestPromise.catch(function (error) {
    lastError = error.message;
    emit();
  });

  function play(sceneId) {
    if (!sceneId) return Promise.resolve(false);
    clearExpiredSleep();
    var token = ++playToken;
    lastError = '';
    return manifestPromise.then(function (data) {
      if (token !== playToken) return false;
      var track = data.audio.find(function (item) { return item.id === sceneId; });
      if (!track) throw new Error('找不到聲景音訊：' + sceneId);
      try { localStorage.setItem('sono.scene', sceneId); } catch (e) {}

      if (currentScene === sceneId && state === 'playing') return true;
      if (currentScene === sceneId && state === 'paused') {
        audio.volume = volume * fadeGain;
        return audio.play().then(function () {
          if (token !== playToken) return false;
          state = 'playing';
          recordRecent(sceneId);
          emit();
          return true;
        });
      }

      var transition = state === 'playing' ? fadeTo(0, 400) : Promise.resolve();
      return transition.then(function () {
        if (token !== playToken) return false;
        cancelFade();
        try { audio.pause(); } catch (e) {}
        audio.removeAttribute('src');
        currentScene = sceneId;
        state = 'loading';
        audio.src = new URL(track.file, document.baseURI).href;
        audio.loop = true;
        audio.volume = 0;
        audio.load();
        setMediaMetadata(track);
        return audio.play();
      }).then(function (played) {
        if (token !== playToken || played === false) return false;
        state = 'playing';
        recordRecent(sceneId);
        fadeGain = 0;
        emit();
        return fadeTo(1, 600).then(function () {
          if (token !== playToken) return false;
          emit();
          return true;
        });
      });
    }).catch(function (error) {
      if (token !== playToken) return false;
      state = 'stopped';
      lastError = error && error.message ? error.message : '音訊載入失敗';
      audio.volume = 0;
      emit();
      return false;
    });
  }

  function pause() {
    if (state !== 'playing' && state !== 'loading') return;
    clearExpiredSleep();
    playToken++;
    cancelFade();
    try { audio.pause(); } catch (e) {}
    state = 'paused';
    audio.volume = volume * fadeGain;
    emit();
  }

  function stop() {
    return stopWithFade(400, true);
  }

  function toggle() {
    if (state === 'playing') { pause(); return Promise.resolve(true); }
    if (state === 'paused' && currentScene) return play(currentScene);
    var last = null;
    try { last = localStorage.getItem('sono.scene'); } catch (e) {}
    return play(last || 'ocean-dream');
  }

  function setVolume(value) {
    volume = Math.max(0, Math.min(1, Number(value)));
    try { localStorage.setItem('sono.volume', String(volume)); } catch (e) {}
    audio.volume = volume * fadeGain;
    emit();
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) reconcileSleepDeadline();
  });
  window.addEventListener('pageshow', reconcileSleepDeadline);
  window.addEventListener('focus', reconcileSleepDeadline);

  audio.addEventListener('error', function () {
    // Ignore queued/synthetic error events unless the current resource exposes a MediaError.
    if (!audio.src || !audio.error) return;
    state = 'stopped';
    lastError = '聲景音訊無法解碼或播放；請確認瀏覽器支援 Ogg Opus。';
    emit();
  });

  audio.addEventListener('pause', function () {
    if (state === 'playing' && audio.paused) {
      state = 'paused';
      emit();
    }
  });

  installMediaActions();
  restoreSleep();

  window.SonoAudio = {
    play: play,
    pause: pause,
    stop: stop,
    toggle: toggle,
    setVolume: setVolume,
    getVolume: function () { return volume; },
    setSleep: setSleep,
    snapshot: snapshot,
    getRecent: getRecent,
    scenes: ['ocean-dream', 'forest-sanctuary', 'aurora-night', 'cosmic-silence', 'rainy-retreat', 'dreamscape'],
    element: audio
  };
  emit();
})();
