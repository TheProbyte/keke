// All audio is synthesised live: effects, haptics and an endless lo-fi track.
let audio, master, sfxBus, musicBus, noiseBuffer, room8;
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
  }
  if (audio.state === "suspended") audio.resume();
  if (!band.timer) band.timer = setInterval(playBand, 90);
}
function stopAudio() {
  clearInterval(band.timer);
  band.timer = 0;
  stopPourSound();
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
const canPlay = () => audio && save.sound && audio.state === "running";
function tone(freq, duration, delay = 0, wave = "sine", volume = 0.09) {
  if (canPlay()) voice(sfxBus, freq, audio.currentTime + delay, duration, volume, wave);
}
// C major pentatonic, so any run of taps sounds like a tune.
const scale = [523, 587, 659, 784, 880];
const step = (n) => scale[((n % 5) + 5) % 5] * 2 ** Math.floor(n / 5);
const sfx = {
  click: () => tone(440, 0.07, 0, "triangle", 0.07),
  no: () => (tone(196, 0.12, 0, "triangle", 0.09), tone(165, 0.16, 0.08, "triangle", 0.09)),
  tap(combo) {
    if (!canPlay()) return;
    const at = audio.currentTime;
    voice(sfxBus, step(Math.min(14, Math.floor(combo / 3)) - 3), at, 0.16, 0.085, "triangle");
    hiss(sfxBus, at, 0.035, 0.035, "bandpass", 2400);
  },
  cup: () => (tone(784, 0.14, 0, "triangle", 0.07), tone(1175, 0.24, 0.07, "sine", 0.06)),
  sale: () => (tone(988, 0.1, 0, "sine", 0.026), tone(1319, 0.16, 0.06, "sine", 0.026)),
  coin: (n = 0) => {
    tone(1047 * 1.06 ** Math.min(n, 14), 0.1, 0, "square", 0.018);
    tone(1568 * 1.06 ** Math.min(n, 14), 0.14, 0.035, "square", 0.016);
  },
  buy(n = 0) {
    if (!canPlay()) return;
    const at = audio.currentTime;
    voice(sfxBus, 240, at, 0.1, 0.12, "sine", 0.004, 520);
    voice(sfxBus, step((n % 10) + 1), at + 0.045, 0.18, 0.07, "triangle");
  },
  fanfare: () => [0, 2, 3, 5, 7].forEach((n, i) => {
    tone(step(n), 0.4, i * 0.075, "triangle", 0.085);
    tone(step(n) * 2, 0.3, i * 0.075 + 0.02, "sine", 0.03);
  }),
  perfect: (n = 0) => [0, 2, 4, 7].forEach((k, i) => tone(step(k + Math.min(n, 5)), 0.5, i * 0.06, "sine", 0.08)),
  fine: () => (tone(659, 0.2), tone(784, 0.24, 0.08)),
  spill() {
    if (!canPlay()) return;
    voice(sfxBus, 420, audio.currentTime, 0.4, 0.1, "triangle", 0.01, 110);
    hiss(sfxBus, audio.currentTime, 0.4, 0.07, "lowpass", 1800, 300);
  },
  rush() {
    if (!canPlay()) return;
    const at = audio.currentTime;
    hiss(sfxBus, at, 0.7, 0.09, "bandpass", 500, 6000);
    [0, 1, 2, 3, 4, 5, 7, 10].forEach((n, i) => voice(sfxBus, step(n), at + 0.15 + i * 0.055, 0.35, 0.07, "square"));
  },
  shiny: () => [7, 9, 12, 14].forEach((n, i) => tone(step(n), 0.6, i * 0.09, "sine", 0.055)),
  purr() {
    if (!canPlay()) return;
    for (let i = 0; i < 9; i++) voice(sfxBus, 62 + (i % 2) * 9, audio.currentTime + i * 0.055, 0.07, 0.17, "sawtooth");
    voice(sfxBus, 720, audio.currentTime, 0.24, 0.05, "triangle", 0.05, 980);
  },
  travel: () => [0, 3, 5, 8, 10, 12, 15].forEach((n, i) => tone(step(n - 5), 1.4, i * 0.14, "triangle", 0.08)),
};
let pourSound;
function startPourSound() {
  if (!canPlay()) return;
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    water = audio.createBufferSource(),
    band = audio.createBiquadFilter(),
    level = audio.createGain(),
    at = audio.currentTime;
  osc.type = "sine";
  osc.frequency.setValueAtTime(230, at);
  osc.frequency.linearRampToValueAtTime(760, at + 2);
  gain.gain.value = 0.045;
  water.buffer = noiseBuffer;
  water.loop = true;
  band.type = "bandpass";
  band.Q.value = 1.4;
  band.frequency.setValueAtTime(700, at);
  band.frequency.linearRampToValueAtTime(2300, at + 2);
  level.gain.value = 0.12;
  osc.connect(gain).connect(sfxBus);
  water.connect(band).connect(level).connect(sfxBus);
  osc.start();
  water.start();
  pourSound = () => {
    osc.stop();
    water.stop();
  };
}
function stopPourSound() {
  pourSound?.();
  pourSound = null;
}
function buzz(pattern) {
  if (save.buzz && navigator.vibrate) navigator.vibrate(pattern);
}

// The band: chords as MIDI notes, one loop of four bars per town.
const songs = [
  { bpm: 74, chords: [[48, 64, 67, 71, 74], [45, 60, 64, 67, 71], [50, 65, 69, 72, 76], [43, 59, 65, 69, 74]], lead: [72, 74, 76, 79, 81, 84] },
  { bpm: 80, chords: [[53, 65, 69, 72, 76], [48, 64, 67, 71, 74], [55, 62, 67, 71, 74], [57, 64, 67, 72, 76]], lead: [72, 74, 77, 79, 81, 84] },
  { bpm: 68, chords: [[45, 60, 64, 71, 74], [41, 60, 64, 67, 69], [48, 62, 64, 67, 71], [40, 59, 62, 67, 71]], lead: [69, 71, 72, 76, 77, 81] },
  { bpm: 66, chords: [[43, 62, 66, 69, 74], [40, 62, 66, 67, 71], [48, 62, 64, 67, 71], [50, 60, 66, 69, 74]], lead: [74, 76, 78, 81, 83, 86] },
  { bpm: 62, chords: [[41, 60, 64, 67, 71], [43, 62, 66, 69, 71], [40, 59, 62, 67, 74], [45, 60, 64, 71, 76]], lead: [76, 78, 79, 83, 86, 88] },
];
const band = { timer: 0, next: 0, tick: 0, last: 2 };
const hz = (note) => 440 * 2 ** ((note - 69) / 12);
function playBand() {
  if (!audio || audio.state !== "running") return;
  const on = save.music && !document.hidden;
  musicBus.gain.setTargetAtTime(on ? 1 : 0, audio.currentTime, 0.4);
  if (!on) {
    band.next = 0;
    return;
  }
  if (band.next < audio.currentTime) band.next = audio.currentTime + 0.08;
  while (band.next < audio.currentTime + 0.28) {
    const song = songs[save.place] || songs[0],
      hot = !menu && save.boosts.rush?.until > Date.now(),
      beat = 60 / (song.bpm * (hot ? 1.4 : 1)) / 4;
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
  // Warm keys: a sine with a soft octave bell on top.
  if (s === 0 || (s === 10 && bar % 2)) {
    chord.slice(1).forEach((n, i) => {
      voice(musicBus, hz(n), at + i * 0.018, beat * (s ? 6 : 11), 0.07, "sine", 0.02);
      voice(musicBus, hz(n + 12), at + i * 0.018, beat * 4, 0.014, "triangle", 0.01);
    });
  }
  if (s === 0 || s === 7 || (s === 10 && bar % 4 === 3)) voice(musicBus, hz(chord[0] - (chord[0] > 47 ? 12 : 0)), at, beat * 5, 0.2, "sine", 0.015);
  if (!quiet) {
    if (s === 0 || s === 8 || (hot && s % 4 === 0) || (s === 11 && bar % 2)) voice(musicBus, 120, at, 0.2, 0.34, "sine", 0.003, 42);
    if (s === 4 || s === 12) hiss(musicBus, at, 0.15, 0.085, "bandpass", 1700);
    if (s % 2 === 0) hiss(musicBus, at, 0.045, s % 4 ? 0.034 : 0.018, "highpass", 7500);
  }
  if (Math.random() < 0.16) hiss(musicBus, at + Math.random() * beat, 0.01, 0.02, "bandpass", 3000 + Math.random() * 3000);
  // A wandering melody that rests more than it plays.
  if (bar % 8 > 1 && s % 2 === 0 && Math.random() < (hot ? 0.6 : 0.27)) {
    band.last = Math.max(0, Math.min(5, band.last + Math.floor(Math.random() * 3) - 1 + (Math.random() < 0.15 ? 2 : 0)));
    const g = voice(musicBus, hz(song.lead[band.last]), at, beat * 5, 0.062, "triangle", 0.006);
    g.connect(room8);
  }
}
