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
  var AudioContextCtor = window.AudioContext || window.webkitAudioContext;
  var audioContext = null;
  var mediaDestination = null;
  var activeBufferSource = null;
  var activeBufferGain = null;
  var decodedBuffers = Object.create(null);
  var engine = 'html-audio-fallback';
  var audioMode = 'recording';
  var currentMode = 'recording';
  var synthBufferCache = Object.create(null);
  try {
    var savedMode = localStorage.getItem('sono.audio.mode');
    if (savedMode === 'synth') audioMode = savedMode;
  } catch (e) {}

  function stopBufferSource() {
    if (activeBufferSource) {
      try { activeBufferSource.stop(0); } catch (e) {}
      try { activeBufferSource.disconnect(); } catch (e) {}
    }
    if (activeBufferGain) {
      try { activeBufferGain.disconnect(); } catch (e) {}
    }
    activeBufferSource = null;
    activeBufferGain = null;
  }

  function ensureWebAudio() {
    if (!AudioContextCtor || !('srcObject' in audio)) return Promise.resolve(false);
    try {
      if (!audioContext) {
        audioContext = new AudioContextCtor();
        if (!audioContext.createMediaStreamDestination) return Promise.resolve(false);
        mediaDestination = audioContext.createMediaStreamDestination();
      }
    } catch (error) {
      engine = 'html-audio-fallback';
      return Promise.resolve(false);
    }
    var resume = audioContext.state === 'suspended' ? audioContext.resume() : Promise.resolve();
    return Promise.resolve(resume).then(function () {
      return !!mediaDestination && !!mediaDestination.stream;
    }).catch(function () {
      engine = 'html-audio-fallback';
      return false;
    });
  }

  function decodeTrack(url) {
    if (decodedBuffers[url]) return Promise.resolve(decodedBuffers[url]);
    return fetch(url).then(function (response) {
      if (!response.ok) throw new Error('Audio request failed: ' + response.status);
      return response.arrayBuffer();
    }).then(function (bytes) {
      return audioContext.decodeAudioData(bytes.slice(0));
    }).then(function (buffer) {
      decodedBuffers[url] = buffer;
      return buffer;
    });
  }

  function createProceduralBuffer(sceneId) {
    if (synthBufferCache[sceneId]) return synthBufferCache[sceneId];

    var duration = 20;
    var sampleRate = 22050;
    var length = duration * sampleRate;
    var buffer = audioContext.createBuffer(2, length, sampleRate);
    var seed = 2166136261;
    for (var c = 0; c < sceneId.length; c++) {
      seed ^= sceneId.charCodeAt(c);
      seed = Math.imul(seed, 16777619);
    }
    function random() {
      seed += 0x6D2B79F5;
      var value = seed;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    }

    var recipes = {
      'ocean-dream': { pads: [55, 82.4, 110, 164.8], lfo: 2, texture: 34, textureLow: 45, textureHigh: 850, chimes: false },
      'forest-sanctuary': { pads: [110, 146.8, 196, 293.7], lfo: 3, texture: 42, textureLow: 180, textureHigh: 3200, chimes: true },
      'aurora-night': { pads: [110, 164.8, 220, 329.6], lfo: 1, texture: 26, textureLow: 260, textureHigh: 2400, chimes: false },
      'cosmic-silence': { pads: [41.2, 55, 82.4, 110], lfo: 1, texture: 20, textureLow: 35, textureHigh: 520, chimes: false },
      'rainy-retreat': { pads: [49, 73.4, 98], lfo: 4, texture: 52, textureLow: 120, textureHigh: 4200, chimes: false },
      'dreamscape': { pads: [130.8, 164.8, 196, 261.6], lfo: 2, texture: 24, textureLow: 320, textureHigh: 2600, chimes: true }
    };
    var recipe = recipes[sceneId] || recipes['ocean-dream'];
    var tones = [];
    recipe.pads.forEach(function (frequency, index) {
      tones.push({
        cycles: Math.max(1, Math.round(frequency * duration)),
        phase: random() * Math.PI * 2,
        amplitude: 0.038 / (1 + index * 0.22)
      });
    });
    for (var i = 0; i < recipe.texture; i++) {
      var frequency = recipe.textureLow + random() * (recipe.textureHigh - recipe.textureLow);
      tones.push({
        cycles: Math.max(1, Math.round(frequency * duration)),
        phase: random() * Math.PI * 2,
        amplitude: (0.0038 / Math.sqrt(recipe.texture)) * (0.65 + random() * 0.7)
      });
    }

    var chimeTones = [523.25, 659.25, 783.99, 1046.5].map(function (frequency, index) {
      return { cycles: Math.max(1, Math.round(frequency * duration)), amplitude: 0.018 / (index + 1) };
    });
    for (var channel = 0; channel < 2; channel++) {
      var output = buffer.getChannelData(channel);
      var channelOffset = channel ? 0.17 : 0;
      for (var sample = 0; sample < length; sample++) {
        var phasePosition = sample / length;
        var value = 0;
        for (var toneIndex = 0; toneIndex < tones.length; toneIndex++) {
          var tone = tones[toneIndex];
          value += tone.amplitude * Math.sin(2 * Math.PI * tone.cycles * phasePosition + tone.phase + channelOffset);
        }
        var tide = 0.82 + 0.18 * Math.sin(2 * Math.PI * recipe.lfo * phasePosition + channelOffset);
        value *= tide;

        if (recipe.chimes) {
          var seconds = sample / sampleRate;
          for (var pulse = 0; pulse < 4; pulse++) {
            var elapsed = seconds - (1.5 + pulse * 5);
            if (elapsed >= 0 && elapsed < 3.8) {
              var envelope = Math.exp(-elapsed * 1.15);
              for (var note = 0; note < chimeTones.length; note++) {
                var chime = chimeTones[note];
                value += chime.amplitude * envelope * Math.sin(2 * Math.PI * chime.cycles * elapsed / duration + channelOffset + note * 0.31);
              }
            }
          }
        }
        output[sample] = Math.tanh(value * 2.1) * 0.72;
      }
    }
    synthBufferCache = {};
    synthBufferCache[sceneId] = buffer;
    return buffer;
  }

  function playWithWebAudio(track, url, token, mode, sceneId) {
    return ensureWebAudio().then(function (available) {
      if (!available || token !== playToken) return false;
      var bufferPromise = mode === 'synth' ? Promise.resolve(createProceduralBuffer(sceneId)) : decodeTrack(url);
      return bufferPromise.then(function (buffer) {
        if (token !== playToken) return false;
        stopBufferSource();
        try { audio.pause(); } catch (e) {}
        audio.removeAttribute('src');
        audio.srcObject = mediaDestination.stream;
        audio.dataset.trackSrc = mode === 'synth' ? 'procedural-synth:' + sceneId : url;
        audio.loop = true;
        audio.volume = 0;

        var source = audioContext.createBufferSource();
        var gain = audioContext.createGain();
        source.buffer = buffer;
        source.loop = true;
        source.connect(gain);
        gain.connect(mediaDestination);
        activeBufferSource = source;
        activeBufferGain = gain;
        source.start(0);
        setMediaMetadata(track, mode);
        return Promise.resolve(audio.play()).then(function () {
          if (token !== playToken) return false;
          engine = 'web-audio-loop';
          currentMode = mode;
          return true;
        }).catch(function () {
          stopBufferSource();
          try { audio.pause(); } catch (e) {}
          audio.srcObject = null;
          return false;
        });
      });
    }).catch(function () {
      if (token === playToken) {
        stopBufferSource();
        try { audio.pause(); } catch (e) {}
        audio.srcObject = null;
      }
      return false;
    });
  }

  function playWithMediaElement(track, url, token) {
    if (token !== playToken) return Promise.resolve(false);
    stopBufferSource();
    try { audio.pause(); } catch (e) {}
    audio.srcObject = null;
    audio.removeAttribute('src');
    audio.dataset.trackSrc = url;
    audio.src = url;
    audio.loop = true;
    audio.volume = 0;
    audio.load();
    setMediaMetadata(track, 'recording');
    engine = 'html-audio-fallback';
    currentMode = 'recording';
    return Promise.resolve(audio.play());
  }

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
      error: lastError,
      engine: engine,
      gaplessLoop: !!(activeBufferSource && activeBufferSource.loop),
      audioMode: audioMode,
      currentMode: currentMode
    };
  }

  function updateMediaPlaybackState() {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.playbackState = state === 'playing' ? 'playing' : state === 'paused' ? 'paused' : 'none';
    } catch (e) {}
  }

  function setMediaMetadata(track, mode) {
    if (!('mediaSession' in navigator) || typeof window.MediaMetadata !== 'function') return;
    try {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: track.cn + ' · ' + track.title + (mode === 'synth' ? ' · 電子合成' : ''),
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
    stopBufferSource();
    try { audio.pause(); } catch (e) {}
    audio.srcObject = null;
    audio.removeAttribute('src');
    delete audio.dataset.trackSrc;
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
    lastError = '環境聲資料載入失敗，請重新載入頁面。';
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

      if (currentScene === sceneId && state === 'playing' && currentMode === audioMode) return true;
      if (currentScene === sceneId && state === 'paused' && currentMode === audioMode) {
        audio.volume = volume * fadeGain;
        var resumeContext = activeBufferSource && audioContext && audioContext.state === 'suspended'
          ? audioContext.resume()
          : Promise.resolve();
        return Promise.resolve(resumeContext).then(function () {
          return audio.play();
        }).then(function () {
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
        stopBufferSource();
        try { audio.pause(); } catch (e) {}
        audio.srcObject = null;
        audio.removeAttribute('src');
        delete audio.dataset.trackSrc;
        currentScene = sceneId;
        state = 'loading';
        var url = new URL(track.file, document.baseURI).href;
        return playWithWebAudio(track, url, token, audioMode, sceneId).then(function (usedWebAudio) {
          if (token !== playToken || usedWebAudio) return usedWebAudio;
          if (audioMode === 'synth') throw new Error('Web Audio is required for procedural synthesis.');
          return playWithMediaElement(track, url, token);
        });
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
      lastError = audioMode === 'synth' ? '此瀏覽器暫不支援電子合成音訊，請改用來源錄音。' : '音訊載入失敗，請稍後再試。';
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
    if (activeBufferSource && audioContext && audioContext.state === 'running') {
      audioContext.suspend().catch(function () {});
    }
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

  function setMode(value) {
    var next = value === 'synth' ? 'synth' : 'recording';
    if (next === audioMode) return Promise.resolve(true);
    audioMode = next;
    try { localStorage.setItem('sono.audio.mode', audioMode); } catch (e) {}
    var scene = currentScene;
    var wasPaused = state === 'paused';
    emit();
    if (scene && (state === 'playing' || wasPaused)) {
      return play(scene).then(function (played) {
        if (played && wasPaused) pause();
        return played;
      });
    }
    return Promise.resolve(true);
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
    lastError = '環境聲無法播放，請稍後再試，或確認瀏覽器支援 Ogg Opus。';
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
    setMode: setMode,
    getMode: function () { return audioMode; },
    setSleep: setSleep,
    snapshot: snapshot,
    getRecent: getRecent,
    scenes: ['ocean-dream', 'forest-sanctuary', 'aurora-night', 'cosmic-silence', 'rainy-retreat', 'dreamscape'],
    element: audio,
    getEngine: function () { return engine; }
  };
  emit();
})();
