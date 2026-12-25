// music.js (Dec 23, 2026): the game's soundtrack player. Christopher: "I think If we made a song for each region is like the
// theme song for that region and then we audio mixed the song to make it like faster or slower depending on what was going
// on."
//
// It is a plain script kept in the game file's loader (tools/game/loader.html), not in the lands: it goes on playing while a
// land opens, and it reads what is happening from what every land already shows (window.__M), four times a second. Nothing in
// a land's own code was changed for it.
//
// A SONG here is one packed file with one or more loops in it, all cut on the beat (tools/music/band plays the written ones,
// tools/music/prepare.py cuts his own songs):
//   a land     loop 0 the calm form, loop 1 the driving form: the same tune, bar for bar, written and played faster
//   the last fight   three loops, each bigger than the last
//   others     one loop; `once` songs play through a single time (the altar lit)
// FASTER AND SLOWER: danger moves the song from its calm form to its driving form on the next beat, at the same place in the tune.
// (Until Dec 25 the song also leaned up to 3 parts in 100 slower or quicker in between. That slid its pitch, which can be heard, so
// it is off: every LEAN is 1. "It sounded bad.")
// CREDIT: written by Claude for Christopher. Recorded instruments from VSCO 2 Community Edition and VCSL, by Versilian Studios / Sam
// Gossner and contributors; organ by Simon Dalzell, Ivy Audio (all CC0). Some colours from the MuseScore General sound font (MIT).
// Sound starts on the first tap or key (browsers ask for that). The volume and mute are one small note button, shown only on the
// start screen and while the game is paused (Gear, the end cards); M mutes from a keyboard.
// For later: AltarsMusic.effects is a second channel, for wind, water, steps and spells, under the same volume button.
(function () {
  'use strict';
  var LEAN = { still: 1, walk: 1, near: 1 };      // how the speed leans (see above)
  var NEAR = 34, CHASE = 45;                              // metres: something cursed near; something after them
  var HOLD = 4;                                           // seconds the danger must be gone before the calm half comes back
  var PHONE_SECONDS = 360, LAPTOP_SECONDS = 1100;         // how much unpacked music is kept at a time (a land's song is about 3 minutes, a fight's 1)
  var KEY = 'altars.sound.2', TICK = 250;

  // a number on the audio clock that moves in straight lines, and can say where it is, and how far a song has got under it
  function Line(param, v, t) { this.p = param; this.pts = [[t, v]]; param.setValueAtTime(v, t); }
  Line.prototype.at = function (t) {
    var P = this.pts, i = P.length - 1; if (t >= P[i][0]) return P[i][1]; if (t <= P[0][0]) return P[0][1];
    while (P[i][0] > t) i--; var a = P[i], b = P[i + 1]; return b[0] === a[0] ? b[1] : a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]);
  };
  Line.prototype.go = function (t, pts) {      // from where it is at t, through [seconds later, value]...
    var v = this.at(t), P = this.pts.filter(function (q) { return q[0] < t; }); P.push([t, v]);
    this.p.cancelScheduledValues(t); this.p.setValueAtTime(v, t);
    for (var i = 0; i < pts.length; i++) { var q = [t + Math.max(0.005, pts[i][0]), pts[i][1]]; P.push(q); this.p.linearRampToValueAtTime(q[1], q[0]); }
    this.pts = P;
  };
  Line.prototype.area = function (a, b) {      // the sum under the line from a to b
    var P = this.pts, s = 0, t = a, cut = P.map(function (q) { return q[0]; }).filter(function (x) { return x > a && x < b; }); cut.push(b);
    for (var i = 0; i < cut.length; i++) { s += (this.at(t) + this.at(cut[i])) / 2 * (cut[i] - t); t = cut[i]; } return s;
  };

  function Player(o) {
    this.o = o; this.ctx = o.ctx || null; this.songs = o.songs || {}; this.bytes = o.bytes; this.phone = !!o.phone;
    this.kept = {}; this.coming = {}; this.voices = []; this.now = null; this.places = {}; this.log = []; this.safe = 0; this.ended = {};
    this.vol = 0.9; this.off = false;
  }
  var A = Player.prototype;
  A.build = function (ctx) {
    this.ctx = ctx; var t = ctx.currentTime;
    this.wet = ctx.createBiquadFilter(); this.wet.type = 'lowpass'; this.wetF = new Line(this.wet.frequency, 20000, t);
    this.duckG = ctx.createGain(); this.duck = new Line(this.duckG.gain, 1, t);
    this.effects = ctx.createGain();
    this.masterG = ctx.createGain(); this.master = new Line(this.masterG.gain, this.off ? 0 : this.vol, t);
    this.wet.connect(this.duckG); this.duckG.connect(this.masterG); this.effects.connect(this.masterG); this.masterG.connect(ctx.destination);
  };
  A.setVolume = function (v, off) { this.vol = v; this.off = off; if (this.ctx) this.master.go(this.ctx.currentTime, [[0.12, off ? 0 : v * v]]); };
  // unpacks a song, and lets go of the ones not used for longest when there is too much
  A.need = function (id) {
    var me = this, S = this.songs[id]; if (!S || !this.ctx) return Promise.resolve(null);
    if (this.kept[id]) { this.kept[id].used = this.ctx.currentTime; return Promise.resolve(this.kept[id].buf); }
    if (this.coming[id]) return this.coming[id];
    return this.coming[id] = Promise.resolve(this.bytes(id)).then(function (ab) { return me.ctx.decodeAudioData(ab); }).then(function (buf) {
      delete me.coming[id]; me.kept[id] = { buf: buf, used: me.ctx.currentTime }; me.tidy(); return buf;
    }, function (e) { delete me.coming[id]; S.broken = true; me.note('broken', id + ': ' + (e && e.message)); return null; });
  };
  A.tidy = function () {
    var me = this, cap = this.phone ? PHONE_SECONDS : LAPTOP_SECONDS, busy = {}; this.voices.forEach(function (v) { busy[v.id] = 1; }); if (this.want) busy[this.want.song] = 1;
    var ids = Object.keys(this.kept).sort(function (a, b) { return me.kept[a].used - me.kept[b].used; });
    var sum = ids.reduce(function (s, k) { return s + me.kept[k].buf.duration; }, 0);
    ids.forEach(function (k) { if (sum > cap && !busy[k]) { sum -= me.kept[k].buf.duration; delete me.kept[k]; } });
  };
  A.note = function (what, d) { this.log.push({ t: this.ctx ? +this.ctx.currentTime.toFixed(3) : 0, what: what, d: d }); if (this.log.length > 300) this.log.shift(); };

  // one loop of one song, sounding
  A.voice = function (id, level, when, place, rate, fade) {
    var S = this.songs[id], L = S.loops[level], ctx = this.ctx, len = L.end - L.start, src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = this.kept[id].buf; src.connect(g); g.connect(this.wet);
    if (!S.once) { src.loop = true; src.loopStart = L.start; src.loopEnd = L.end; }
    var v = { id: id, level: level, src: src, when: when, from: place, len: len, beat: L.beat, bar: L.beat * (S.bar || 4) };
    v.rate = new Line(src.playbackRate, rate, when); v.gain = new Line(g.gain, fade > 0 ? 0 : S.gain || 1, when);
    if (fade > 0) v.gain.go(when, [[fade / 2, (S.gain || 1) * 0.75], [fade, S.gain || 1]]);
    src.start(when, L.start + place); if (S.once) src.stop(when + (len - place) / rate + 0.05);
    this.voices.push(v); this.now = v; return v;
  };
  A.placeOf = function (v, t) { return v.from + v.rate.area(v.when, Math.max(v.when, t)); };      // seconds into its loop, not wrapped
  A.stop = function (v, t, fade) {
    if (v.out) return; v.out = t + fade; var g = v.gain.at(t); v.gain.go(t, [[fade / 2, g * 0.66], [fade, 0]]);
    try { v.src.stop(t + fade + 0.05); } catch (e) { }
  };
  // when the next beat (or bar) of what is playing comes, no sooner than `soon`
  A.next = function (v, unit, soon) {
    var t = this.ctx.currentTime + soon, p = this.placeOf(v, t), left = (Math.ceil(p / unit - 1e-6) * unit - p) / v.rate.at(t); return t + left;
  };

  // `want` is what should be heard now: { song, level, rate, duck, wet }. Called four times a second.
  A.update = function (want) {
    if (!this.ctx) return; var me = this, t = this.ctx.currentTime, S = this.songs[want.song]; this.want = want;
    this.voices = this.voices.filter(function (v) { return !(v.out && v.out + 0.1 < t); });
    var d = want.duck == null ? 1 : want.duck; if (Math.abs(this.duck.pts[this.duck.pts.length - 1][1] - d) > 0.01) this.duck.go(t, [[d < 1 ? 0.5 : 1.2, d]]);
    var w = want.wet ? 520 : 20000; if (this.wetF.pts[this.wetF.pts.length - 1][1] !== w) this.wetF.go(t, want.wet ? [[0.15, 6000], [0.5, w]] : [[0.4, 6000], [0.8, w]]);
    if (!S || S.broken) return;
    var v = this.now && !this.now.out ? this.now : null, level = Math.min(want.level || 0, S.loops.length - 1);
    if (v && v.id === want.song) {
      if (S.once) return;
      if (v.when > t) return;      // still on its way in
      // the lean
      var r = want.rate || 1, last = v.rate.pts[v.rate.pts.length - 1][1]; if (Math.abs(last - r) > 0.002) v.rate.go(t, [[r > last ? 1.5 : 4, r]]);
      if (v.level === level) { this.safe = 0; return; }
      // to a calmer loop only when the danger has been gone a while; to a stronger one at once
      if (level < v.level) { if (!this.safe) this.safe = t; if (t - this.safe < (want.hold == null ? HOLD : want.hold)) return; }
      this.safe = 0; var up = level > v.level, at = this.next(v, up ? v.beat : v.bar, 0.06), beats = Math.round(this.placeOf(v, at) / v.beat), L = S.loops[level];
      beats += (L.turn || 0) - (S.loops[v.level].turn || 0);      // (the two halves may start at different places in the tune)
      var n = Math.round((L.end - L.start) / L.beat), f = v.beat * (up ? 1 : 2); beats = (beats % n + n) % n;
      this.note('level', want.song + ' ' + v.level + '>' + level + ' beat ' + beats % n); this.stop(v, at, f); this.voice(want.song, level, at, (beats % n) * L.beat, r, f); return;
    }
    // another song: get it ready first, and only then let go of this one
    if (!this.kept[want.song]) { this.need(want.song); return; }
    this.kept[want.song].used = t; this.safe = 0;
    var sharp = !!S.sharp, start = v && v.when < t && sharp ? this.next(v, v.beat, 0.05) : t + 0.05; if (start > t + 0.9) start = t + 0.05;
    if (v) { var LL = this.songs[v.id].loops[v.level]; if (this.songs[v.id].keep) this.places[v.id] = Math.floor((this.placeOf(v, start) % v.len) / v.bar) * v.bar / (LL.beat); this.stop(v, start, sharp ? 0.35 : 1.6); }
    var L2 = S.loops[level], n2 = Math.round((L2.end - L2.start) / L2.beat), pb = S.keep && this.places[want.song] != null ? Math.round(this.places[want.song]) % n2 : 0;
    this.note('song', (v ? v.id : '-') + '>' + want.song + ':' + level + ' beat ' + pb);
    this.voice(want.song, level, start, pb * L2.beat, want.rate || 1, sharp ? 0.02 : v ? 2 : 0.8);
  };
  A.isOver = function (id) { var v = this.now; return !!(v && v.id === id && this.songs[id].once && this.ctx.currentTime > v.when + (v.len - v.from) / v.rate.at(v.when)); };

  // ---------------------------------------------------------------- what is happening in the game
  function Watch() { this.lit = false; this.moved = 0; this.at = null; this.was = null; this.bloom = 0; }
  var EAR = { northwood: 0.3, mesas: 0.35 };      // rites answered by ear (the owl's calls, the canyon's echo): the music steps back
  Watch.prototype.read = function (land, P, clock) {
    var last = this.last || { song: 'title', level: 0 }, me = this;
    function say(o) { o.level = o.level || 0; o.rate = o.rate || 1; return me.last = o; }
    if (!land) return say({ song: 'title' });
    var m = null; try { m = window.__ready && window.__M ? window.__M() : null; } catch (e) { }
    if (!m || !m.S || !m.S.started) return say({ song: this.trip ? 'noi' : last.song === 'noi' || last.song === 'title' ? last.song : land });
    var S = m.S, G = m.growth || {}, ui = G.ui || {}, f = m.fight && m.fight(), b = m.beasts && m.beasts(), pl = m.player, dead = function (e) { return null; };
    // the end cards: Noi's ship; the Heartisle's own ending
    if (document.getElementById('gEnd')) return say({ song: land === 'heartisle' ? 'ending' : 'noi' });
    // a fight: the great beastie's own song only for the great beastie, not for the lesser fights before it
    if (f && f.open) {
      this.lit = false; var g = f.gate, boss = g ? g.i >= g.fights.length - 1 : land === 'home-isle' && f.kind === 'wraith', hp = 0, max = 0;
      (f.foes || []).forEach(function (u) { hp += Math.max(0, u.hp); max += u.max; }); var k = max ? hp / max : 1;
      if (boss && land === 'heartisle') return say({ song: 'cold-heart', level: k > 0.66 ? 0 : k > 0.33 ? 1 : 2, hold: 1e9 });
      return say({ song: boss ? 'boss' : 'battle', rate: k < 0.3 ? LEAN.near : 1 });
    }
    // a great altar being lit, to the end of its song
    if (G.lighting) this.lit = true;
    if (this.lit) { if (P.isOver('altar') || !P.songs.altar) this.lit = false; else return say({ song: 'altar' }); }
    // the rites, and setting her altar at camp
    var rite = G.riteBusy || (m.cast && m.cast.rite && m.cast.rite.open);
    if (rite) return say({ song: 'rite', duck: EAR[land] || 1 });
    if (ui.building) return say({ song: 'rite' });
    // walking
    var o = { song: land, level: 0, rate: LEAN.walk }, x = pl && pl.pos;
    if (x) {
      if (!this.at || Math.hypot(x.x - this.at.x, x.z - this.at.z) > 0.6) { this.at = { x: x.x, z: x.z }; this.moved = clock; }
      if (clock - this.moved > 20) o.rate = LEAN.still;
      var L = b && b.C && b.C.list || [];
      for (var i = 0; i < L.length; i++) { var c = L[i]; if (!c.cursed || !c.active) continue; var d = Math.hypot(c.x - x.x, c.z - x.z);
        if (d < CHASE && /chase|windup|attack/.test(c.state)) { o.level = 1; o.rate = 1; break; } if (d < NEAR) o.rate = LEAN.near; }
    }
    // the Honeysuckle tower blooming gold: her song opens up
    if (land === 'honeysuckle') { var has = !!(G.st && G.st.gifts && Object.keys(G.st.gifts).length); if (this.had === false && has) this.bloom = clock + 100; this.had = has; if (clock < this.bloom) { o.level = 1; o.rate = 1; } }
    var u = m.cast && m.cast.under; if (u && u.under) o.wet = true;
    if (S.paused || (ui.gear && ui.gear.isOpen && ui.gear.isOpen())) o.duck = 0.5; else if (S.talking) o.duck = 0.6;
    return say(o);
  };

  // ---------------------------------------------------------------- in the page
  var M = window.AltarsMusic = { Player: Player, Watch: Watch, Line: Line, player: null, land: null };
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ v: M.player.vol, off: M.player.off })); } catch (e) { } }
  M.start = function (songs, bytes) {
    var phone = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches), P = M.player = new Player({ songs: songs, bytes: bytes, phone: phone }), s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } if (s) { P.vol = s.v; P.off = s.off; }
    M.watch = new Watch(); var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { P.build(phone ? new AC({ sampleRate: 32000 }) : new AC()); } catch (e) { try { P.build(new AC()); } catch (e2) { return; } }
    P.setVolume(P.vol, P.off); M.attach(null);
  };
  // the page was made again (a land opened): listen again, and make the note button again
  M.attach = function (land) {
    M.land = land; var P = M.player; if (!P || !P.ctx) return;
    ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (k) { window.addEventListener(k, wake, { capture: true, passive: true }); });
    window.addEventListener('keydown', function (e) { if (e.code === 'KeyM' && !e.repeat && !/INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) { P.setVolume(P.vol, !P.off); save(); draw(); } });
    document.addEventListener('visibilitychange', function () { if (document.hidden) P.ctx.suspend(); else if (M.woken) P.ctx.resume(); });
    button(); clearInterval(M.timer); M.timer = setInterval(M.tick, TICK);
  };
  function wake() { var c = M.player.ctx; if (c.state !== 'running' && !document.hidden) { M.woken = true; try { c.resume(); } catch (e) { } } else M.woken = true; }
  M.tick = function () {
    var P = M.player; if (!P || !P.ctx) return; if (P.ctx.state === 'running') { M.last = M.watch.read(M.land, P, P.ctx.currentTime); P.update(M.last); ahead(P); } show();
  };
  // the songs likely next, unpacked early: the land's own, then the fight's
  function ahead(P) { if (!M.land || P.ctx.currentTime < 4) return; var v = P.now; var f = null; try { f = window.__M().fight(); } catch (e) { } if (f && f.picking) P.need(M.land === 'heartisle' ? 'cold-heart' : 'boss'); else if (v && v.id === M.land && !P.kept.battle && !P.coming.battle) P.need('battle'); }
  var el = null, box = null;
  function button() {
    if (!document.body) return; el = document.createElement('div'); el.id = 'noteBox';
    el.innerHTML = '<style>#noteBox{position:fixed;z-index:10050;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));display:none;align-items:center;gap:10px;font:16px Georgia,serif;color:#f3ead2}#noteBox button{width:46px;height:46px;border-radius:50%;border:1px solid rgba(240,201,122,.6);background:rgba(24,16,40,.82);color:#f0c97a;font:22px Georgia,serif;padding:0;cursor:pointer}#noteBox .p{display:none;align-items:center;gap:10px;background:rgba(24,16,40,.94);border:1px solid rgba(240,201,122,.45);border-radius:23px;height:46px;padding:0 16px}#noteBox.open .p{display:flex}#noteBox input{width:130px;height:30px;accent-color:#f0c97a}.gr-body{padding-bottom:76px!important}#noteBox .p button{width:auto;height:34px;border-radius:17px;padding:0 12px;font-size:15px;color:#f3ead2}</style><div class="p"><input type="range" min="0" max="100" aria-label="Music volume"><button data-m></button></div><button data-o aria-label="Music"></button>';
    ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'mousedown'].forEach(function (k) { el.addEventListener(k, function (e) { e.stopPropagation(); }, { passive: true }); });      // (the game's own stick and camera do not see it)
    document.body.appendChild(el); var P = M.player, r = el.querySelector('input');
    r.oninput = function () { P.setVolume(r.value / 100, +r.value === 0); save(); draw(); };
    el.querySelector('[data-m]').onclick = function () { P.setVolume(P.vol || 0.9, !P.off); save(); draw(); };
    el.querySelector('[data-o]').onclick = function () { el.classList.toggle('open'); };
    draw(); show();
  }
  function draw() { if (!el) return; var P = M.player; el.querySelector('input').value = P.off ? 0 : Math.round(P.vol * 100); el.querySelector('[data-m]').textContent = P.off ? 'Unmute' : 'Mute'; var o = el.querySelector('[data-o]'); o.textContent = '♪'; o.style.opacity = P.off ? 0.5 : 1; o.style.textDecoration = P.off ? 'line-through' : 'none'; }
  // only on the start screens and while the game is paused, so nothing is added to the screen while they play
  function show() { if (!el) return; var on = !M.land; if (!on) { try { var m = window.__ready && window.__M(), f = m && m.fight && m.fight(); on = !m || !m.S.started || (m.S.paused && !(f && f.open)) || (m.growth.ui.gear && m.growth.ui.gear.isOpen()); } catch (e) { on = false; } } var s = on ? 'flex' : 'none'; if (el.style.display !== s) { el.style.display = s; if (!on) el.classList.remove('open'); } }
})();
