(function(){
  'use strict';
  /* SONO WORLD — ambient audio engine.
     All sounds are synthesized live with the Web Audio API (no downloaded audio files).
     No autoplay: nothing starts until an explicit user gesture. */
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, master = null, comp = null;
  var current = null, currentScene = null, state = 'stopped';
  var vol = 0.7;
  try { var v = parseFloat(localStorage.getItem('sono.volume')); if (isFinite(v)) vol = Math.max(0, Math.min(1, v)); } catch (e) {}
  var sleepMs = 0, sleepEnd = 0, sleepTimer = null, sleepTick = null;

  function now(){ return ctx ? ctx.currentTime : 0; }
  function emit(){ document.dispatchEvent(new CustomEvent('sono:audio', { detail: snapshot() })); }
  function snapshot(){
    return {
      state: state, scene: currentScene, volume: vol,
      sleepRemaining: sleepEnd ? Math.max(0, sleepEnd - Date.now()) : 0,
      sleepMs: sleepMs
    };
  }

  function ensureCtx(){
    if (ctx) return;
    ctx = new AC();
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 24; comp.ratio.value = 4;
    comp.attack.value = 0.02; comp.release.value = 0.35;
    master = ctx.createGain();
    master.gain.value = vol;
    master.connect(comp); comp.connect(ctx.destination);
  }

  var bufs = {};
  function makeNoise(mode, sec){
    var sr = ctx.sampleRate, len = Math.floor(sr * sec), buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
    var last = 0, i, w;
    for (i = 0; i < len; i++) {
      w = Math.random() * 2 - 1;
      if (mode === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
      else if (mode === 'pink') { last = 0.985 * last + 0.015 * w; d[i] = w * 0.32 + last * 2.4; }
      else d[i] = w * 0.5;
    }
    var f = Math.floor(sr * 0.08);
    for (i = 0; i < f; i++) { d[i] *= i / f; d[len - 1 - i] *= i / f; }
    return buf;
  }
  function noise(mode, sec){
    var k = mode + (sec || 4);
    if (!bufs[k]) bufs[k] = makeNoise(mode, sec || 4);
    var s = ctx.createBufferSource(); s.buffer = bufs[k]; s.loop = true; return s;
  }
  function osc(type, freq, out, gain){
    var o = ctx.createOscillator(); o.type = type; o.frequency.value = freq;
    if (out) {
      var g = ctx.createGain(); g.gain.value = (gain == null ? 0.05 : gain);
      o.connect(g); g.connect(out); o.start(); return o;
    }
    return o;
  }
  function busRamp(level){
    var b = ctx.createGain(); b.gain.value = 0; b.connect(master);
    b.gain.linearRampToValueAtTime(level, now() + 2.4);
    return b;
  }

  /* ---------- scene builders ---------- */
  function scOcean(){
    var stops = [], bus = busRamp(1);
    var n = noise('brown', 5), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = 0.5;
    var wg = ctx.createGain(); wg.gain.value = 0.5;
    n.connect(lp); lp.connect(wg); wg.connect(bus); n.start(); stops.push(n);
    var lfo = ctx.createOscillator(); lfo.frequency.value = 0.085;
    var lg = ctx.createGain(); lg.gain.value = 0.28; lfo.connect(lg); lg.connect(wg.gain); lfo.start(); stops.push(lfo);
    var n2 = noise('white', 3), hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2600;
    var g2 = ctx.createGain(); g2.gain.value = 0.05; n2.connect(hp); hp.connect(g2); g2.connect(bus); n2.start(); stops.push(n2);
    return { stop: function(){ stops.forEach(function(s){ try { s.stop(); } catch (e) {} }); try { bus.disconnect(); } catch (e) {} } };
  }

  function scForest(){
    var stops = [], timers = [], alive = true, bus = busRamp(1);
    var n = noise('pink', 4), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 0.55;
    var wg = ctx.createGain(); wg.gain.value = 0.22;
    n.connect(bp); bp.connect(wg); wg.connect(bus); n.start(); stops.push(n);
    var lfo = ctx.createOscillator(); lfo.frequency.value = 0.11;
    var lg = ctx.createGain(); lg.gain.value = 0.07; lfo.connect(lg); lg.connect(wg.gain); lfo.start(); stops.push(lfo);
    function chirp(){
      if (!alive) return;
      var t = ctx.currentTime, f = 1900 + Math.random() * 1300;
      var o = ctx.createOscillator(); o.type = 'sine'; var g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.04, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.4);
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 1.32, t + 0.11);
      o.frequency.exponentialRampToValueAtTime(f * 0.94, t + 0.34);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.46);
      if (Math.random() < 0.4) {
        var t2 = t + 0.2 + Math.random() * 0.12;
        var o2 = ctx.createOscillator(); o2.type = 'sine'; var g2c = ctx.createGain();
        g2c.gain.setValueAtTime(0, t2); g2c.gain.linearRampToValueAtTime(0.03, t2 + 0.03); g2c.gain.exponentialRampToValueAtTime(0.0006, t2 + 0.3);
        o2.frequency.setValueAtTime(f * 1.08, t2); o2.frequency.exponentialRampToValueAtTime(f * 1.2, t2 + 0.2);
        o2.connect(g2c); g2c.connect(bus); o2.start(t2); o2.stop(t2 + 0.36);
      }
      timers.push(setTimeout(chirp, 2600 + Math.random() * 5200));
    }
    timers.push(setTimeout(chirp, 1300));
    return { stop: function(){ alive = false; timers.forEach(clearTimeout); stops.forEach(function(s){ try { s.stop(); } catch (e) {} }); try { bus.disconnect(); } catch (e) {} } };
  }

  function scAurora(){
    var stops = [], bus = busRamp(1);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 850; lp.Q.value = 0.3; lp.connect(bus);
    [110, 164.81, 220, 329.63].forEach(function(f, i){
      stops.push(osc(i % 2 ? 'sine' : 'triangle', f, lp, 0.09 / (i + 1)));
    });
    var lfo = ctx.createOscillator(); lfo.frequency.value = 0.06;
    var lg = ctx.createGain(); lg.gain.value = 260; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(); stops.push(lfo);
    var n = noise('white', 4), hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 5200;
    var g2 = ctx.createGain(); g2.gain.value = 0.02; n.connect(hp); hp.connect(g2); g2.connect(bus); n.start(); stops.push(n);
    return { stop: function(){ stops.forEach(function(s){ try { s.stop(); } catch (e) {} }); try { bus.disconnect(); } catch (e) {} } };
  }

  function scCosmic(){
    var stops = [], timers = [], alive = true, bus = busRamp(1);
    [55, 82.41, 110].forEach(function(f, i){
      stops.push(osc('sine', f, bus, 0.16 / (i + 1)));
      stops.push(osc('sine', f * 1.004, bus, 0.07 / (i + 1)));
    });
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300;
    var n = noise('brown', 5); n.connect(lp); var ng = ctx.createGain(); ng.gain.value = 0.22; lp.connect(ng); ng.connect(bus); n.start(); stops.push(n);
    function bell(){
      if (!alive) return;
      var t = ctx.currentTime, f = [660, 880, 990][Math.floor(Math.random() * 3)];
      var o = ctx.createOscillator(); o.type = 'sine'; var g = ctx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.035, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0004, t + 4.2);
      o.frequency.value = f; o.connect(g); g.connect(bus); o.start(t); o.stop(t + 4.4);
      timers.push(setTimeout(bell, 11000 + Math.random() * 9000));
    }
    timers.push(setTimeout(bell, 3500));
    return { stop: function(){ alive = false; timers.forEach(clearTimeout); stops.forEach(function(s){ try { s.stop(); } catch (e) {} }); try { bus.disconnect(); } catch (e) {} } };
  }

  function scRain(){
    var stops = [], bus = busRamp(1);
    var n = noise('white', 4), hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1100;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500;
    var wg = ctx.createGain(); wg.gain.value = 0.17;
    n.connect(hp); hp.connect(lp); lp.connect(wg); wg.connect(bus); n.start(); stops.push(n);
    var lfo = ctx.createOscillator(); lfo.frequency.value = 0.17;
    var lg = ctx.createGain(); lg.gain.value = 0.035; lfo.connect(lg); lg.connect(wg.gain); lfo.start(); stops.push(lfo);
    var n2 = noise('brown', 5), lp2 = ctx.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = 170;
    var g2 = ctx.createGain(); g2.gain.value = 0.42; n2.connect(lp2); lp2.connect(g2); g2.connect(bus); n2.start(); stops.push(n2);
    return { stop: function(){ stops.forEach(function(s){ try { s.stop(); } catch (e) {} }); try { bus.disconnect(); } catch (e) {} } };
  }

  function scDream(){
    var stops = [], timers = [], alive = true, bus = busRamp(1);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1200; lp.Q.value = 0.4; lp.connect(bus);
    [174.61, 220, 261.63, 329.63].forEach(function(f, i){
      stops.push(osc('triangle', f, lp, 0.08 / (i + 1)));
    });
    var lfo = ctx.createOscillator(); lfo.frequency.value = 0.05;
    var lg = ctx.createGain(); lg.gain.value = 220; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(); stops.push(lfo);
    var scale = [523.25, 587.33, 659.25, 783.99, 880];
    var idx = 0;
    function note(){
      if (!alive) return;
      var t = ctx.currentTime, f = scale[idx % scale.length]; idx += (Math.random() < 0.5 ? 1 : 2);
      var o = ctx.createOscillator(); o.type = 'sine'; var g = ctx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.028, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 1.9);
      o.frequency.value = f; o.connect(g); g.connect(bus); o.start(t); o.stop(t + 2);
      timers.push(setTimeout(note, 1400 + Math.random() * 1400));
    }
    timers.push(setTimeout(note, 600));
    return { stop: function(){ alive = false; timers.forEach(clearTimeout); stops.forEach(function(s){ try { s.stop(); } catch (e) {} }); try { bus.disconnect(); } catch (e) {} } };
  }

  var builders = {
    'ocean-dream': scOcean, 'forest-sanctuary': scForest, 'aurora-night': scAurora,
    'cosmic-silence': scCosmic, 'rainy-retreat': scRain, 'dreamscape': scDream
  };

  function killCurrent(){
    if (current) { try { current.stop(); } catch (e) {} current = null; }
  }

  function play(sceneId){
    if (!AC) return false;
    if (!builders[sceneId]) return false;
    ensureCtx();
    if (ctx.state === 'suspended') ctx.resume();
    if (currentScene === sceneId && current) {
      if (state === 'paused') { ctx.resume(); state = 'playing'; emit(); }
      return true;
    }
    killCurrent();
    current = builders[sceneId]();
    currentScene = sceneId;
    state = 'playing';
    try { localStorage.setItem('sono.scene', sceneId); } catch (e) {}
    emit();
    return true;
  }
  function pause(){
    if (ctx && state === 'playing') { try { ctx.suspend(); } catch (e) {} state = 'paused'; emit(); }
  }
  function stop(){
    killCurrent(); currentScene = null; state = 'stopped';
    clearSleep(); emit();
  }
  function toggle(){
    if (state === 'playing') { pause(); return; }
    if (state === 'paused') { play(currentScene); return; }
    var last = null; try { last = localStorage.getItem('sono.scene'); } catch (e) {}
    play(last && builders[last] ? last : 'ocean-dream');
  }
  function setVolume(x){
    vol = Math.max(0, Math.min(1, Number(x)));
    try { localStorage.setItem('sono.volume', String(vol)); } catch (e) {}
    if (master) master.gain.setTargetAtTime(vol, now(), 0.05);
    emit();
  }
  function clearSleep(){
    if (sleepTimer) clearTimeout(sleepTimer);
    if (sleepTick) clearInterval(sleepTick);
    sleepTimer = null; sleepTick = null; sleepMs = 0; sleepEnd = 0;
  }
  function setSleep(min){
    clearSleep();
    min = Number(min) || 0;
    if (min <= 0) { emit(); return; }
    sleepMs = min;
    sleepEnd = Date.now() + min * 60000;
    sleepTick = setInterval(emit, 1000);
    sleepTimer = setTimeout(function(){ stop(); }, min * 60000);
    emit();
  }

  window.SonoAudio = {
    play: play, pause: pause, stop: stop, toggle: toggle,
    setVolume: setVolume, getVolume: function(){ return vol; },
    setSleep: setSleep, snapshot: snapshot,
    scenes: Object.keys(builders)
  };
  emit();
})();
