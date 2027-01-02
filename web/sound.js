// Effects from real recordings, haptics, and a handful of calm songs. If a phone
// can’t open the song files, a small band of samples plays instead.
let audio, master, sfxBus, musicBus, noiseBuffer, room8, roomSize, airBus;
function startAudio() {
  if (!window.AudioContext) return;
  if (!audio) {
    audio = new AudioContext();
    master = audio.createDynamicsCompressor();
    master.threshold.value = -16;
    master.ratio.value = 5;
    master.connect(audio.destination);
    sfxBus = audio.createGain();
    sfxBus.gain.value = 1.6;
    sfxBus.connect(master);
    musicBus = audio.createGain();
    musicBus.gain.value = 0;
    musicBus.connect(master);
    noiseBuffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    // A short dotted echo gives the melody some space.
    room8 = audio.createDelay(1);
    room8.delayTime.value = 0.36;
    const back = audio.createGain();
    back.gain.value = 0.32;
    room8.connect(back).connect(room8);
    room8.connect(musicBus);
    // A small room around every effect, so nothing sounds stuck to the speaker.
    const walls = audio.createConvolver(),
      long = Math.floor(audio.sampleRate * 0.7),
      echo = audio.createBuffer(2, long, audio.sampleRate);
    for (let side = 0; side < 2; side++) {
      const wave = echo.getChannelData(side);
      let soft = 0;
      for (let i = 0; i < long; i++) wave[i] = soft += ((Math.random() * 2 - 1) * (1 - i / long) ** 3.2 - soft) * 0.42;
    }
    walls.buffer = echo;
    roomSize = audio.createGain();
    roomSize.gain.value = 0.1;
    sfxBus.connect(walls).connect(roomSize).connect(master);
    airBus = audio.createGain();
    airBus.connect(master);
    airBus.connect(walls);
    unpackSounds();
  }
  if (audio.state === "suspended" && (save.sound || noSongs)) audio.resume();
  if (!band.timer) band.timer = setInterval(soundTick, 90);
  playRadio();
}
function stopAudio() {
  clearInterval(band.timer);
  band.timer = 0;
  stopPourSound();
  restRadio();
  if (audio?.state === "running") audio.suspend();
}
function voice(bus, freq, at, duration, volume, wave = "sine", attack = 0.008, slide = 0) {
  const osc = audio.createOscillator(),
    gain = audio.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(freq, at);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, at + duration);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(volume, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  osc.connect(gain).connect(bus);
  osc.start(at);
  osc.stop(at + duration + 0.02);
  return gain;
}
function hiss(bus, at, duration, volume, filter = "highpass", freq = 5000, to = 0) {
  const source = audio.createBufferSource(),
    shape = audio.createBiquadFilter(),
    gain = audio.createGain();
  source.buffer = noiseBuffer;
  source.loop = true;
  shape.type = filter;
  shape.frequency.setValueAtTime(freq, at);
  if (to) shape.frequency.exponentialRampToValueAtTime(to, at + duration);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  source.connect(shape).connect(gain).connect(bus);
  source.start(at, Math.random() * 0.5);
  source.stop(at + duration + 0.02);
}
// ---- The songs, one after another with a little quiet in between
// File, title, and the key it is in: semitones above C.
const tracks = [["ocean-breeze", "Ocean Breeze", 7], ["bubbles", "Bubbles", 0], ["down-time", "Down Time", 10], ["doodles", "Doodles", 0], ["saturation", "Saturation", 0], ["tokyo-sunset", "Tokyo Sunset", 8]];
const track = () => tracks[(Math.abs(Math.floor(save.song)) || 0) % tracks.length];
let radio,
  // "ourPause" marks a pause the game asked for. Any other pause means another app has
  // started playing, and the songs then stay off until she comes back to the game.
  ourPause = false,
  yielded = false,
  noSongs = false,
  nextSongAt = 0;
function playRadio() {
  if (noSongs || !save.music || document.hidden || yielded || performance.now() < nextSongAt) return;
  if (!radio) {
    radio = new Audio();
    radio.volume = 0;
    radio.onended = () => {
      save.song = (track() === tracks.at(-1) ? -1 : tracks.indexOf(track())) + 1;
      nextSongAt = performance.now() + 7000;
    };
    radio.onpause = () => {
      if (!ourPause && !radio.ended) yielded = true;
      ourPause = false;
    };
    radio.onerror = () => (noSongs = true);
  }
  if (radio.dataset.song !== track()[0]) {
    radio.dataset.song = track()[0];
    radio.src = "music/" + track()[0] + ".ogg";
  }
  if (radio.paused) radio.play().catch(() => {});
}
function restRadio() {
  if (!radio || radio.paused) return;
  ourPause = true;
  radio.pause();
}
const nextSong = () => playSong((tracks.indexOf(track()) + 1) % tracks.length);
function playSong(i) {
  save.song = i;
  save.music = true;
  yielded = false;
  nextSongAt = 0;
  restRadio();
  if (radio) radio.volume = 0;
  playRadio();
}
function soundTick() {
  // With every sound off, the sound engine sleeps. Music doesn't need it.
  if (audio && !save.sound && !noSongs && audio.state === "running") audio.suspend();
  if (audio && save.sound && audio.state === "suspended" && !document.hidden) audio.resume();
  playAir();
  if (noSongs) return playBand();
  playRadio();
  if (!radio) return;
  // Barely there once the lights are out.
  const want = save.music ? (home === true && !lampOn ? 0.2 : 0.5) : 0;
  radio.volume = Math.max(0, Math.min(1, radio.volume + Math.max(-0.05, Math.min(0.012, want - radio.volume))));
  if (!want && !radio.volume) restRadio();
}
const canPlay = () => audio && save.sound && audio.state === "running";
function tone(freq, duration, delay = 0, wave = "sine", volume = 0.09) {
  if (canPlay()) voice(sfxBus, freq, audio.currentTime + delay, duration, volume, wave);
}
// ---- Recordings (sounds.js holds the files). They unpack at the first touch.
const sounds = {};
function unpackSounds() {
  for (const [name, text] of Object.entries(clips)) {
    const bytes = Uint8Array.from(atob(text), (ch) => ch.charCodeAt(0));
    audio.decodeAudioData(bytes.buffer).then((b) => (sounds[name] = b)).catch(() => {});
  }
}
// Plays one recording. Returns nothing if it isn't there, so callers can fall back.
function play(name, volume = 1, { rate = 1, delay = 0, at = audio.currentTime + delay, bus = sfxBus, loop = false, length = 0, low = 0 } = {}) {
  if (!sounds[name]) return;
  const source = audio.createBufferSource(),
    gain = audio.createGain();
  source.buffer = sounds[name];
  source.playbackRate.value = rate;
  source.loop = loop;
  gain.gain.setValueAtTime(volume, at);
  if (length) {
    gain.gain.setValueAtTime(volume, at + length);
    gain.gain.setTargetAtTime(0, at + length, 0.09);
  }
  if (low) {
    const soft = audio.createBiquadFilter();
    soft.frequency.value = low;
    source.connect(soft).connect(gain).connect(bus);
  } else source.connect(gain).connect(bus);
  source.start(at);
  if (length) source.stop(at + length + 0.6);
  return { source, gain };
}
// One of several takes, never the same twice running, each a hair different.
const lastTake = {};
function take(name, volume, options = {}) {
  const takes = [1, 2, 3, 4].map((i) => name + i).filter((n) => sounds[n]),
    fresh = takes.filter((n) => n !== lastTake[name] || takes.length < 2),
    n = fresh[Math.floor(Math.random() * fresh.length)];
  if (!n) return;
  lastTake[name] = n;
  return play(n, volume * (0.88 + Math.random() * 0.2), { ...options, rate: (options.rate || 1) * (0.96 + Math.random() * 0.08) });
}
// Five notes that always sound right together, in the key of the song that's on.
const scale = [60, 62, 64, 67, 69];
function keyNow() {
  const k = radio && !radio.paused && radio.volume > 0.05 ? track()[2] : 0;
  return k > 6 ? k - 12 : k;
}
const step = (n) => scale[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5) + keyNow();
// A felt mallet on wood: round, short, no click at the front.
function mallet(note, volume, delay = 0) {
  const at = audio.currentTime + delay;
  voice(sfxBus, hz(note), at, 0.42, volume, "sine", 0.012);
  // A little of the octave, so small phone speakers still carry the low ones
  voice(sfxBus, hz(note) * 2, at, 0.2, volume * 0.22, "sine", 0.01);
  voice(sfxBus, hz(note) * 3.98, at, 0.06, volume * 0.07, "sine", 0.006);
}
// Water into a full cup: the pitch bends up a little and is gone.
let lastDrop = 0;
function drop(volume) {
  const at = audio.currentTime;
  lastDrop = (lastDrop + 1 + Math.floor(Math.random() * 3)) % 4;
  const f = hz(step([0, 2, 1, 3][lastDrop])) * (0.99 + Math.random() * 0.02);
  voice(sfxBus, f * 0.8, at, 0.12, volume, "sine", 0.01, f * 1.12);
  voice(sfxBus, f * 1.6, at, 0.07, volume * 0.16, "sine", 0.01, f * 2.2);
}
// The tune her taps play, one note at a time. It waits wherever she stops.
// Six short phrases that fit together in any order, so it never becomes one loop.
const tapPhrases = [[0, 2, 3, 4, 3, 2, 1, 2], [0, 2, 4, 5, 4, 3, 2, 3], [1, 3, 4, 6, 5, 4, 3, 4], [2, 3, 2, 1, 0, 1, -1, 0], [5, 4, 2, 3, 4, 2, 1, 0], [-1, 1, 2, 4, 3, 1, 2, 0]];
let tapNote = 0,
  phraseNow = 0;
function nextTapNote() {
  if (tapNote === 8) {
    tapNote = 0;
    phraseNow = (phraseNow + 1 + Math.floor(Math.random() * (tapPhrases.length - 1))) % tapPhrases.length;
  }
  return step(tapPhrases[phraseNow][tapNote++]);
}
// A thumb piano note: every reward in the game is played on it.
function pluck(note, volume = 0.3, delay = 0, bus = sfxBus) {
  const at = audio.currentTime + delay;
  return play("kal72", volume, { rate: 2 ** ((note - 72) / 12), at, bus }) || void voice(bus, hz(note), at, 0.35, volume * 0.25, "triangle");
}
const run = (notes, gap, volume) => notes.forEach((n, i) => pluck(step(n), volume, i * gap));
// Things that happen often keep quiet between times.
const lastPlayed = {};
function every(name, gap) {
  const now = performance.now();
  if (now - (lastPlayed[name] ?? -1e9) < gap) return false;
  return (lastPlayed[name] = now), true;
}
const sfx = {
  click: () => play("click", 1.2) || tone(440, 0.07, 0, "triangle", 0.07),
  open: () => play("open", 0.45) || sfx.click(),
  close: () => play("close", 0.4) || sfx.click(),
  latch: () => play("click", 1.4, { rate: 0.8 }) || tone(300, 0.06),
  pop: () => play("pop", 0.4, { rate: 0.92 + Math.random() * 0.2 }) || tone(520, 0.08),
  no: () => play("no", 0.95) || tone(196, 0.14, 0, "triangle", 0.09),
  // Tapping is most of the game, so this is the only sound a tap makes. By default
  // one low, round drop, a little different each time and softer the faster it goes.
  tap(combo) {
    const kind = tapSounds[save.tapSound][0],
      quick = Math.max(0, 1 - tapRate() / 7);
    if (kind === "drop") every("tap", 75) && drop(0.05 + 0.05 * quick);
    else if (kind === "tune") every("tap", quick > 0.45 ? 100 : 185) && mallet(nextTapNote(), 0.03 + 0.045 * quick);
    else if (kind === "drip") every("tap", 120) && take("drip", 0.12 + 0.3 * quick, { rate: 0.86 + (combo % 5) * 0.06 });
    else if (kind === "pop") every("tap", 90) && play("pop", 0.1 + 0.16 * quick, { rate: 0.7 + Math.random() * 0.25, low: 1800 });
    else if (kind === "key") every("tap", 70) && take("key", 0.24 + 0.2 * quick, { low: 2000 });
  },
  // Things in the world, when touched. All of them quieter than a sale.
  touch(kind) {
    if (!save.tapSound || !every("touch", 90)) return;
    const at = audio.currentTime,
      swish = (delay, length, volume, freq) => hiss(sfxBus, at + delay, length, volume, "bandpass", freq);
    ({
      rustle: () => [0, 0.06, 0.13].forEach((d) => swish(d, 0.09, 0.05, 2600 + Math.random() * 1200)),
      page: () => (swish(0, 0.08, 0.05, 3600), swish(0.09, 0.12, 0.035, 2600)),
      canvas: () => (swish(0, 0.2, 0.07, 700), swish(0.1, 0.24, 0.04, 480)),
      wings: () => [0, 0.09, 0.18, 0.28].forEach((d) => swish(d, 0.06, 0.04, 1300)),
      crunch: () => (swish(0, 0.06, 0.09, 1700), swish(0.07, 0.07, 0.06, 1300)),
      knock: () => (voice(sfxBus, 230, at, 0.09, 0.13, "sine", 0.003, 150), swish(0, 0.03, 0.05, 900)),
      pat: () => (voice(sfxBus, 128, at, 0.1, 0.16, "sine", 0.004, 74), swish(0, 0.04, 0.03, 500)),
      tink: () => (voice(sfxBus, 1560, at, 0.22, 0.028), voice(sfxBus, 3630, at, 0.09, 0.01)),
      click: () => play("click", 0.5, { rate: 0.8 }),
      puff: () => play("steam", 0.07, { length: 0.35 }) || swish(0, 0.3, 0.04, 3000),
      bell: () => play("bell", 0.08),
      splash: () => take("drip", 0.3, { rate: 0.8 }),
      glow: () => (mallet(step(7), 0.05), mallet(step(9), 0.04, 0.09)),
      sweet: () => (mallet(step(4), 0.06), mallet(step(7), 0.05, 0.1)),
      jingle: () => [0, 0.07, 0.15, 0.21].forEach((d, i) => voice(sfxBus, [2093, 2637, 2349, 3136][i], at + d, 0.2, 0.014)),
      thud: () => (voice(sfxBus, 96, at, 0.13, 0.18, "sine", 0.004, 62), swish(0, 0.07, 0.04, 380)),
      toot: () => [0, 0.13].forEach((d) => (voice(sfxBus, hz(step(2)), at + d, 0.09, 0.03, "triangle"), voice(sfxBus, hz(step(4)), at + d, 0.09, 0.03, "triangle"))),
      strum: () => [0, 2, 4, 5].forEach((n, i) => mallet(step(n), 0.05, i * 0.06)),
    })[kind]?.();
  },
  // The pour has reached the green: one soft note, so you can hear when to let go.
  green: () => (mallet(step(5), 0.07), mallet(step(7), 0.05, 0.07)),
  coin: (n = 0) => every("coin", 110) && take("coin", 0.7, { rate: 1.02 ** Math.min(n, 14) }) || tone(1047, 0.1, 0, "sine", 0.03),
  buy(n = 0) {
    play("buy", 0.65);
    take("coin", 0.7, { delay: 0.05 });
    pluck(step((n % 10) + 1), 0.32, 0.03);
    pluck(step((n % 10) + 3), 0.26, 0.11);
  },
  // Holding the green button: quiet notes that climb, then a little chord to finish.
  spree: (n) => every("spree", 100) && pluck(step(n % 10), 0.13),
  spreeEnd() {
    take("coin", 0.55);
    [0, 2, 4].forEach((k, i) => pluck(step(k + 5), 0.17, i * 0.055));
  },
  fanfare() {
    play("register", 0.36);
    play("coins", 0.25, { delay: 0.12 });
    run([0, 2, 4, 7], 0.1, 0.28);
  },
  perfect(n = 0) {
    play("chime", 0.4);
    run([0, 2, 4, 7].map((k) => k + Math.min(n, 5)), 0.07, 0.36);
  },
  fine() {
    take("cup", 0.6);
    run([2, 3], 0.09, 0.3);
  },
  spill: () => play("spill", 0.45) || tone(200, 0.3, 0, "triangle"),
  rush() {
    play("steam", 0.3, { length: 0.9 });
    run([0, 2, 4], 0.12, 0.26);
  },
  shiny() {
    play("chime", 0.34, { rate: 1.12 });
    run([7, 9, 12, 14], 0.09, 0.3);
  },
  chime: () => play("chime", 0.36) || tone(900, 0.5),
  whoosh: () => play("whoosh", 0.5) || tone(200, 0.2),
  shutter: () => play("shutter", 0.55) || tone(900, 0.05),
  register: () => play("register", 0.5),
  bell: () => every("bell", 60000) && play("bell", 0.16),
  hiss: () => every("hiss", 45000) && play("steam", 0.16, { length: 0.8 }),
  sip: () => every("sip", 40000) && play("sip", 0.22),
  // Lulu: mostly happy panting and sniffs, sometimes a tiny bark.
  pet() {
    if (!every("pet", 900)) return;
    const roll = Math.random();
    if (roll < 0.25) take("bark", 0.3);
    else if (roll < 0.45) play("whine", 0.26, { rate: 0.98 + Math.random() * 0.1 });
    else if (roll < 0.65) play("sniff", 0.4);
    else play("pant", 0.5, { rate: 1.12 });
  },
  travel() {
    play("whoosh", 0.55);
    run([-5, -2, 0, 3, 5, 7, 10], 0.14, 0.36);
  },
};
// With the tap sound off, nothing a finger touches makes a noise. What happens because
// of it, such as a sale or a finished pour, still does.
const fingerSounds = ["tap", "touch", "pop", "click", "latch", "pet"];
// Silence is one check, here, for every effect.
for (const [name, make] of Object.entries(sfx)) sfx[name] = (...args) => (canPlay() && (save.tapSound || !fingerSounds.includes(name)) ? void make(...args) : undefined);
// Coffee running into a cup: the note rises as it fills, like a real one.
let pourSound;
function startPourSound() {
  if (!canPlay()) return;
  stopPourSound();
  const at = audio.currentTime,
    p = play("pour", 0.0001, { loop: true });
  if (!p) return;
  p.gain.gain.setTargetAtTime(0.36, at, 0.05);
  p.source.playbackRate.setValueAtTime(0.86, at);
  p.source.playbackRate.linearRampToValueAtTime(1.45, at + 2.2);
  pourSound = () => {
    p.gain.gain.cancelScheduledValues(audio.currentTime);
    p.gain.gain.setTargetAtTime(0, audio.currentTime, 0.05);
    p.source.stop(audio.currentTime + 0.4);
  };
}
function stopPourSound() {
  pourSound?.();
  pourSound = null;
}
// Tap sounds to choose from in Settings.
const tapSounds = [["", "Off"], ["drop", "Soft drop"], ["tune", "Little tune"], ["pop", "Bubbles"], ["key", "Soft keys"], ["drip", "Coffee drips"]];
// Taps per second lately, sinking to nothing soon after she stops.
let tapHeat = 0,
  tapHeatAt = 0;
function tapRate(hit = 0) {
  const now = performance.now();
  tapHeat = Math.min(9, tapHeat * Math.exp((tapHeatAt - now) / 700) + hit);
  tapHeatAt = now;
  return tapHeat / 0.7;
}
// Quiet sound of the place itself: rain outside, chatter in the café, and coffee
// running while she taps fast.
const air = {};
function playAir() {
  // Only when it changes: every nudge of a knob is work for the sound engine.
  const size = menu ? 0.1 : home ? 0.2 : underRoof() ? 0.26 : 0.08;
  if (roomSize && size !== air.size) roomSize.gain.setTargetAtTime((air.size = size), audio.currentTime, 0.5);
  nature();
  const wet = !menu && !home && !save.open && raining();
  for (const [name, level] of [["rain", wet ? 0.2 : 0], ["cafe", !menu && !home && underRoof() ? 0.16 : 0], ["pour", tapSounds[save.tapSound][0] === "drip" && !pouring ? Math.max(0, Math.min(0.13, (tapRate() - 2.5) * 0.03)) : 0]]) {
    const want = canPlay() ? level : 0;
    if (want && !air[name]) air[name] = play(name, 0.0001, { loop: true, low: name === "pour" ? 1500 : 0 });
    if (!air[name]) continue;
    if (Math.abs(want - (air[name].level ?? -1)) > (want ? 0.004 : 0)) air[name].gain.gain.setTargetAtTime((air[name].level = want), audio.currentTime, name === "pour" ? 0.22 : 0.7);
    if (want) air[name].quiet = 0;
    else if ((air[name].quiet = (air[name].quiet || 0) + 1) > 40) {
      air[name].source.stop();
      air[name] = null;
    }
  }
}
// Now and then, far off and very soft: birds by day, crickets at night, waves at
// the pier, wind over the snow. Never a loop, always with quiet in between.
let natureAt = 0;
function nature() {
  const now = performance.now();
  if (!canPlay() || !save.outdoors || home || document.hidden) return;
  if (!natureAt) natureAt = now + 4000;
  if (now < natureAt) return;
  const at = audio.currentTime + 0.05,
    far = menu || !underRoof() ? 1 : 0.35,
    place = audio.createStereoPanner?.() || audio.createGain(),
    out = audio.createGain(),
    wait = (from, to) => (natureAt = now + 1000 * (from + Math.random() * (to - from)));
  if (place.pan) place.pan.value = Math.random() * 1.4 - 0.7;
  out.gain.value = far;
  out.connect(place).connect(airBus);
  setTimeout(() => place.disconnect(), 9000);
  const swell = (length, volume, low, high) => {
    const wash = audio.createBufferSource(), shape = audio.createBiquadFilter(), level = audio.createGain();
    wash.buffer = noiseBuffer;
    wash.loop = true;
    shape.type = "lowpass";
    shape.frequency.setValueAtTime(low, at);
    shape.frequency.linearRampToValueAtTime(high, at + length * 0.4);
    shape.frequency.linearRampToValueAtTime(low, at + length);
    level.gain.setValueAtTime(0.0001, at);
    level.gain.linearRampToValueAtTime(volume, at + length * 0.42);
    level.gain.linearRampToValueAtTime(0.0001, at + length);
    wash.connect(shape).connect(level).connect(out);
    wash.start(at, Math.random() * 0.5);
    wash.stop(at + length + 0.05);
  };
  if (airless()) {
    // The Moon, and further out: a slow glassy chord
    [0, 2, 4].forEach((n, i) => voice(out, hz(step(n + 5)), at + i * 0.5, 4, 0.01, "sine", 1.2));
    return void wait(16, 30);
  }
  if (save.place === 1 && Math.random() < 0.75) return swell(6.5, 0.05, 220, 900), void wait(9, 16);
  // High wind over soft clouds
  if (save.place === 5 && Math.random() < 0.7) return swell(7, 0.026, 260, 1300), void wait(11, 22);
  if (save.place === 3) return swell(5.5, 0.028, 300, 1100), void wait(12, 24);
  // Thin wind and nothing else
  // Waves in Carmel, a low steady roar on the Sun
  if (save.place === 12 && Math.random() < 0.75) return swell(7, 0.045, 200, 850), void wait(9, 17);
  if (save.place === 16) return swell(8, 0.03, 90, 340), void wait(10, 20);
  if (save.place === 7) return swell(7, 0.024, 180, 760), void wait(13, 26);
  if (raining()) return void wait(8, 12);
  if (phase() === "night") {
    // One cricket: a few short trills
    const tone = 3900 + Math.random() * 500;
    for (let j = 0; j < 2 + Math.random() * 2; j++) for (let i = 0; i < 4; i++) voice(out, tone, at + j * 0.62 + i * 0.045, 0.035, 0.0065, "sine", 0.008);
    return void wait(7, 15);
  }
  // A bird: two to five notes, each with its own little bend
  const base = 2300 + Math.random() * 1300,
    kind = Math.floor(Math.random() * 3);
  for (let i = 0, when = at; i < 2 + kind + Math.random() * 2; i++) {
    const f = base * [1, 1.18, 0.92, 1.26, 1.05, 1.18][(i + kind) % 6], long = kind === 2 ? 0.07 : 0.13;
    voice(out, f, when, long, 0.011, "sine", 0.02, f * (kind === 1 ? 1.24 : i % 2 ? 0.86 : 1.12));
    when += long + 0.05 + Math.random() * 0.07;
  }
  wait(8, 20);
}
// Light, medium or strong. The app can set how hard the motor pushes as well as for
// how long; a browser only knows how long.
const tapBuzz = 8;
function buzz(pattern) {
  if (!save.buzz) return;
  // The motor ticks loud enough to hear, so with the tap sound off a plain tap
  // leaves it alone too. Only the big moments still buzz.
  if (!save.tapSound && typeof pattern === "number" && pattern <= 10) return;
  const long = [0, 0.6, 1, 2.2][save.buzz],
    push = [0, 70, 150, 255][save.buzz],
    times = [pattern].flat().map((ms, i) => (i % 2 ? ms : Math.max(3, Math.round(ms * long))));
  if (window.KekeTouch) KekeTouch.buzz(times.join(), push);
  else navigator.vibrate?.(times);
}

// The band: chords as MIDI notes, one loop of four bars per town.
const songs = [
  { bpm: 74, chords: [[48, 64, 67, 71, 74], [45, 60, 64, 67, 71], [50, 65, 69, 72, 76], [43, 59, 65, 69, 74]], lead: [72, 74, 76, 79, 81, 84] },
  { bpm: 80, chords: [[53, 65, 69, 72, 76], [48, 64, 67, 71, 74], [55, 62, 67, 71, 74], [57, 64, 67, 72, 76]], lead: [72, 74, 77, 79, 81, 84] },
  { bpm: 68, chords: [[45, 60, 64, 71, 74], [41, 60, 64, 67, 69], [48, 62, 64, 67, 71], [40, 59, 62, 67, 71]], lead: [69, 71, 72, 76, 77, 81] },
  { bpm: 66, chords: [[43, 62, 66, 69, 74], [40, 62, 66, 67, 71], [48, 62, 64, 67, 71], [50, 60, 66, 69, 74]], lead: [74, 76, 78, 81, 83, 86] },
  { bpm: 62, chords: [[41, 60, 64, 67, 71], [43, 62, 66, 69, 71], [40, 59, 62, 67, 74], [45, 60, 64, 71, 76]], lead: [76, 78, 79, 83, 86, 88] },
  { bpm: 70, chords: [[53, 65, 69, 72, 76], [52, 64, 67, 71, 74], [50, 65, 69, 72, 77], [48, 64, 67, 71, 76]], lead: [77, 79, 81, 84, 86, 89] },
  { bpm: 82, chords: [[48, 64, 67, 72, 76], [53, 65, 69, 72, 77], [45, 60, 64, 69, 76], [43, 62, 67, 71, 74]], lead: [72, 76, 79, 81, 84, 88] },
  { bpm: 60, chords: [[45, 59, 64, 67, 71], [41, 60, 64, 67, 72], [50, 60, 65, 69, 74], [40, 59, 62, 66, 71]], lead: [69, 71, 74, 76, 79, 83] },
  { bpm: 76, chords: [[50, 62, 66, 69, 76], [43, 62, 66, 71, 74], [47, 62, 66, 69, 74], [45, 61, 64, 67, 73]], lead: [74, 76, 78, 81, 83, 86] },
  { bpm: 78, chords: [[53, 64, 69, 72, 76], [50, 65, 69, 72, 76], [46, 62, 65, 69, 74], [48, 64, 67, 70, 74]], lead: [72, 74, 77, 79, 81, 84] },
];
const band = { timer: 0, next: 0, tick: 0, last: 2 };
const hz = (note) => 440 * 2 ** ((note - 69) / 12);
function playBand() {
  if (!audio || audio.state !== "running") return;
  const on = save.music && !document.hidden;
  musicBus.gain.setTargetAtTime(on ? 0.5 : 0, audio.currentTime, 0.4);
  if (!on) {
    band.next = 0;
    return;
  }
  if (band.next < audio.currentTime) band.next = audio.currentTime + 0.08;
  while (band.next < audio.currentTime + 0.28) {
    const song = songs[save.place] || farTown()?.song || songs[0],
      hot = !menu && save.boosts.rush?.until > Date.now(),
      beat = 60 / song.bpm / 4;
    playStep(song, band.tick, band.next + (band.tick % 2 ? beat * 0.22 : 0), beat, hot);
    band.next += beat;
    band.tick++;
  }
}
function playStep(song, tick, at, beat, hot) {
  const s = tick % 16,
    bar = Math.floor(tick / 16),
    chord = song.chords[bar % 4],
    quiet = phase() === "night" && !hot;
  const strike = (name, volume, options) => play(name, volume, { bus: musicBus, at, ...options });
  // Warm keys, each chord rolled a little like a hand would.
  if (s === 0 || (s === 10 && bar % 2)) {
    chord.slice(1).forEach((n, i) => keys(n, at + i * 0.022, beat * (s ? 5 : 12), (s ? 0.12 : 0.17) * (0.85 + Math.random() * 0.3)));
  }
  if (s === 0 || s === 7 || (s === 10 && bar % 4 === 3)) {
    const n = chord[0] - (chord[0] > 47 ? 12 : 0);
    strike("bass36", s ? 0.34 : 0.46, { rate: 2 ** ((n - 36) / 12), length: beat * 5 }) || voice(musicBus, hz(n), at, beat * 5, 0.2, "sine", 0.015);
  }
  if (!quiet) {
    if (s === 0 || s === 8 || (hot && s % 4 === 0) || (s === 11 && bar % 2)) strike("kick", 0.5);
    if (s === 4 || s === 12) strike("snare", 0.26);
    if (s % 2 === 0) strike("hat", s % 4 ? 0.13 : 0.07, { rate: 0.97 + Math.random() * 0.06 });
  }
  if (Math.random() < 0.16) hiss(musicBus, at + Math.random() * beat, 0.01, 0.02, "bandpass", 3000 + Math.random() * 3000);
  // A wandering melody that rests more than it plays.
  if (bar % 8 > 1 && s % 2 === 0 && Math.random() < (hot ? 0.6 : 0.27)) {
    band.last = Math.max(0, Math.min(5, band.last + Math.floor(Math.random() * 3) - 1 + (Math.random() < 0.15 ? 2 : 0)));
    const n = song.lead[band.last],
      note = strike("kal72", 0.17 + Math.random() * 0.07, { rate: 2 ** ((n - 72) / 12) });
    (note?.gain || voice(musicBus, hz(n), at, beat * 5, 0.05, "triangle", 0.006)).connect(room8);
  }
}
// The nearest recorded key, shifted the last few notes.
function keys(n, at, length, volume) {
  const near = [48, 60, 72, 84].reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a));
  return play("key" + near, volume, { rate: 2 ** ((n - near) / 12), at, bus: musicBus, length, low: 2600 }) || voice(musicBus, hz(n), at, length, 0.06, "sine", 0.02);
}
