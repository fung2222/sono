(function () {
  'use strict';

  var cached = null;
  var EXPECTED = { worlds: 6, wallpapers: 119, audio: 6, scenes: 3 };
  var META_FIELDS = ['license', 'source', 'author', 'addedAt', 'premium'];

  function fail(message) {
    throw new Error('SONO WORLD content validation: ' + message);
  }

  function validateRows(name, rows) {
    if (!Array.isArray(rows)) fail(name + ' must be an array');
    if (rows.length !== EXPECTED[name]) fail(name + ' count must be ' + EXPECTED[name] + ', got ' + rows.length);

    var ids = new Set();
    rows.forEach(function (item, index) {
      if (!item || typeof item !== 'object') fail(name + '[' + index + '] must be an object');
      if (typeof item.id !== 'string' || !item.id) fail(name + '[' + index + '] missing id');
      if (ids.has(item.id)) fail(name + ' duplicate id: ' + item.id);
      ids.add(item.id);

      META_FIELDS.forEach(function (field) {
        if (!Object.prototype.hasOwnProperty.call(item, field)) fail(name + '[' + index + '] missing metadata field ' + field);
      });
      ['license', 'source', 'author', 'addedAt'].forEach(function (field) {
        if (item[field] !== null && typeof item[field] !== 'string') fail(name + '[' + index + '].' + field + ' must be string or null');
      });
      if (item.premium !== false) fail(name + '[' + index + '].premium must be false in 2.1');
    });

    return rows;
  }

  function fetchJson(path) {
    return fetch(path, { cache: 'no-cache' }).then(function (response) {
      if (!response.ok) throw new Error(path + ' returned HTTP ' + response.status);
      return response.json();
    }).catch(function (error) {
      throw new Error(path + ' could not be loaded: ' + error.message);
    });
  }

  function load() {
    if (cached) return cached;
    cached = Promise.all([
      fetchJson('data/worlds.json'),
      fetchJson('data/wallpapers.json'),
      fetchJson('data/audio.json'),
      fetchJson('data/scenes.json')
    ]).then(function (sets) {
      var worlds = validateRows('worlds', sets[0]);
      var wallpapers = validateRows('wallpapers', sets[1]);
      var audio = validateRows('audio', sets[2]);
      var scenes = validateRows('scenes', sets[3]);

      worlds.forEach(function (world) {
        if (typeof world.title !== 'string' || typeof world.cn !== 'string' || typeof world.image !== 'string') {
          fail('world ' + world.id + ' has incomplete display fields');
        }
      });
      scenes.forEach(function (scene) {
        ['title', 'cn', 'line', 'image', 'sound', 'audioId', 'wallpaperId'].forEach(function (field) {
          if (typeof scene[field] !== 'string' || !scene[field]) fail('scene ' + scene.id + ' missing ' + field);
        });
      });
      wallpapers.forEach(function (wallpaper) {
        if (typeof wallpaper.title !== 'string' || typeof wallpaper.category !== 'string' || typeof wallpaper.image !== 'string') {
          fail('wallpaper ' + wallpaper.id + ' has incomplete display fields');
        }
      });
      audio.forEach(function (track) {
        ['title', 'cn', 'file', 'mimeType', 'codec', 'licenseUrl', 'source', 'author', 'addedAt'].forEach(function (field) {
          if (typeof track[field] !== 'string' || !track[field]) fail('audio ' + track.id + ' missing ' + field);
        });
        if (track.license !== 'CC0 1.0 Universal') fail('audio ' + track.id + ' must use verified CC0 1.0');
        if (track.codec !== 'opus' || track.loop !== true || typeof track.durationSec !== 'number') {
          fail('audio ' + track.id + ' has invalid playback metadata');
        }
      });

      var audioIds = new Set(audio.map(function (track) { return track.id; }));
      worlds.forEach(function (world) {
        if (!audioIds.has(world.id)) fail('world ' + world.id + ' has no matching audio track');
      });
      scenes.forEach(function (scene) {
        if (!audioIds.has(scene.audioId)) fail('scene ' + scene.id + ' has no matching audio track');
        if (!wallpapers.some(function (wallpaper) { return wallpaper.id === scene.wallpaperId && wallpaper.image === scene.image; })) {
          fail('scene ' + scene.id + ' does not match its wallpaper source');
        }
      });

      return { worlds: worlds, wallpapers: wallpapers, audio: audio, scenes: scenes };
    }).catch(function (error) {
      cached = null;
      throw error;
    });
    return cached;
  }

  window.SonoContent = {
    load: load,
    invalidate: function () { cached = null; },
    expected: EXPECTED
  };
})();
