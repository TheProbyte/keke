// The small movements that make it feel inhabited: clouds that drift, machines that
// visibly work, and what each person does while they wait.

// ---- Clouds. The town is painted once, so what is open sky is remembered as a
// mask and the clouds float behind everything else.
const heaven = { on: false, clouds: [], sky: null, mask: null, old: null, sheet: document.createElement("canvas"), key: "" };
// The clouds that were out stay to fade away with the old light.
function newSky() {
  if (heaven.clouds.length && heaven.sheet.width) {
    heaven.old = heaven.sheet;
    heaven.sheet = document.createElement("canvas");
  }
  Object.assign(heaven, { clouds: [], mask: null, key: "" });
}
function rememberSky() {
  const g = c.canvas.getContext("2d");
  heaven.sky = new Uint32Array(g.getImageData(0, 0, W, 150).data.buffer.slice(0));
}
function openSky() {
  if (!heaven.on || !heaven.sky) return;
  const now = c.canvas.getContext("2d").getImageData(0, 0, W, 150),
    data = new Uint32Array(now.data.buffer),
    mask = document.createElement("canvas");
  for (let i = 0; i < data.length; i++) data[i] = data[i] === heaven.sky[i] ? 0xffffffff : 0;
  mask.width = W;
  mask.height = 150;
  mask.getContext("2d").putImageData(now, 0, 0);
  heaven.mask = mask;
  heaven.sky = null;
  heaven.key = "";
}
function driftClouds(s, fade = 1) {
  if (fade >= 1) heaven.old = null;
  if (heaven.old) {
    c.globalAlpha = 1 - fade;
    c.drawImage(heaven.old, -Math.floor(W / 2), 0, W, 150);
    c.globalAlpha = 1;
  }
  if (!heaven.clouds.length || !heaven.mask) return;
  const { sheet, mask, clouds } = heaven,
    tall = 150,
    round2 = W + 130,
    spots = clouds.map(([x, y, n], i) => [snapTo(((((x + s * (1.3 - i * 0.45) + W / 2 + 65) % round2) + round2) % round2) - W / 2 - 65), y, n]),
    key = spots.map((p) => p[0]).join() + fine;
  if (heaven.key !== key) {
    heaven.key = key;
    if (sheet.width !== W * fine || sheet.height !== tall * fine) Object.assign(sheet, { width: W * fine, height: tall * fine });
    const g = sheet.getContext("2d"),
      before = [c, shadeNow];
    g.live = true;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, sheet.width, sheet.height);
    g.imageSmoothingEnabled = false;
    g.setTransform(fine, 0, 0, fine, Math.floor(W / 2) * fine, 0);
    c = g;
    shadeNow = "";
    spots.forEach(([x, y, n], i) => cloudShape(x, y, n, i));
    g.globalCompositeOperation = "destination-in";
    g.drawImage(mask, -Math.floor(W / 2), 0);
    [c, shadeNow] = before;
  }
  c.globalAlpha = fade;
  c.drawImage(sheet, -Math.floor(W / 2), 0, W, tall);
  c.globalAlpha = 1;
}
const snapTo = (v) => Math.round(v * fine) / fine;

// ---- Smooth noise, for snow, dust and rock that isn't made of straight lines.
const lattice = (x, y) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
function noise(x, y) {
  const X = Math.floor(x),
    Y = Math.floor(y),
    u = (x - X) ** 2 * (3 - 2 * (x - X)),
    v = (y - Y) ** 2 * (3 - 2 * (y - Y));
  return (lattice(X, Y) * (1 - u) + lattice(X + 1, Y) * u) * (1 - v) + (lattice(X, Y + 1) * (1 - u) + lattice(X + 1, Y + 1) * u) * v;
}
const dithered = (v, x, y) => Math.floor(v + (bayer[(y & 3) * 4 + ((x + 200) & 3)] + 0.5) / 16);
// Ground that rolls away from you. tones run from hollow to crest.
function softGround(top, tones, rough = 1) {
  const L = Math.ceil(W / 2);
  for (let y = top; y < H; y++) {
    const near = (y - top) / 200,
      wide = 16 + near * 46,
      row = Math.log(1 + near * 9) * 5.2;
    let from = -L,
      last = -1;
    for (let x = -L; x <= L + 1; x++) {
      const v = noise(x / wide + 40, row) * 0.62 + noise((x / wide) * 2.7 + 9, row * 2.3) * 0.38 * rough,
        i = x > L ? -2 : Math.max(0, Math.min(tones.length - 1, dithered((v - 0.12) * tones.length * 1.1 - 0.5, x, y)));
      if (i === last) continue;
      if (last >= 0) r(from, y, x - from, 1, tones[last]);
      from = x;
      last = i;
    }
  }
}
// A mountain with a wandering ridge, gullies on both sides and an uneven snow line.
function mountain(cx, top, rows, half, base, snowLine, seedAt = 1, snow = ["#aebbdc", "#cbd6ee", "#e9effa", "#ffffff"]) {
  const rock = [shade(base, 1), shade(base, 2), base, shade(base, 4)];
  for (let i = 0; i < rows; i++) {
    const w = Math.round(half(i) + noise(i * 0.4, seedAt * 9) * 2),
      spine = (noise(i * 0.11, seedAt) - 0.5) * w * 0.5,
      haze = Math.max(0, (i / rows - 0.6) * 1.6);
    for (let x = -w; x <= w; x++) {
      const u = x - spine,
        gully = noise((x + (u < 0 ? i : -i) * 0.45) * 0.17 + seedAt * 31, i * 0.07 + seedAt),
        v = Math.max(0, Math.min(3, dithered((u < 0 ? 2.25 : 0.7) + (gully - 0.5) * 2.4 + haze - 0.5, x, i))),
        white = i < snowLine + (noise(x * 0.21 + seedAt * 7, 3) - 0.5) * snowLine * 1.1 + (gully - 0.5) * 10;
      r(cx + x, top + i, 1, 1, (white ? snow : rock)[v]);
    }
  }
}

// ---- Machines at work. How far along a cup is shows in the machine itself.
function machineLive(i, x, y, size, s) {
  const k = Math.min(7, Math.floor((save.timers[i] / stations[i][2]) * 8)),
    busy = i === 7 ? (k > 3 && k < 7 ? 1 + (Math.floor(s * 7) % 4) : 0) : i === 9 ? Math.floor(s * 6) % 9 : 0;
  machine(i, x, y, size, i === 9 || i === 7 ? 0 : k, busy);
  const drop = (dx, from, to, color, speed, at = 0) => {
    const q = (s * speed + at) % 1;
    flake(x + dx * size, y + (from + (to - from) * q * q) * size, 1, q > 0.5 ? 2 : 1, color);
  };
  if (i === 0 && k < 7) drop(3, -17, -11, "#7a4531", 2.1), drop(3, -17, -11, "#9a5a35", 2.1, 0.5);
  if (i === 2 && k < 7) for (const [a, d] of [[-6, 0], [6, 0.45]]) drop(a, -20, -10, "#8a4f38", 1.5, d);
  if (i === 4) drop(0, -16, -10, "#6b3d2c", 0.8);
  if (i === 3) {
    // The flame under it, and a rattling lid when it comes up
    for (const a of [-3, 0, 3]) flake(x + a * size, y - (2 + Math.sin(s * 13 + a * 2) * 0.8) * size, 1, 2, Math.sin(s * 9 + a) > 0 ? "#6fc3ff" : "#a9dcff");
    if (k > 5) wisp(x - 9 * size, y - 28 * size, s, 7);
  }
  if (i === 8) for (let b = 0; b < 3; b++) {
    const q = (s * 0.9 + b / 3) % 1;
    c.globalAlpha = 1 - q * 0.6;
    flake(x + (-3 + b * 2 + Math.sin(s * 5 + b)) * size, y - (6 + q * 7) * size, 1, 1, "#ffd9cc");
    c.globalAlpha = 1;
  }
  if (i === 1 && k > 1 && k < 6) wisp(x, y - 25 * size, s, 6);
}

// ---- What they do while they wait. Everybody has their own habit, a couple of
// seconds at a time with a good pause in between.
const phoneIn = (m, x, y, glow2 = "#8fd0ff") => m.next().slab(x - 2, y - 5, 5, 8, "#2f2b3a", { corner: 1 }).dot(x - 1, y - 4, 3, 5, solid(glow2));
const swing8 = [0, 0.7, 1, 0.7, 0, -0.7, -1, -0.7];
const onPhone = (f) => ({ turn: 0.25, eyes: "down", head: f > 5 ? 1 : 0, handL: [-3, -13], handR: [5, -17 - (f % 4 === 1 ? 1 : 0)], after: (m, p, by) => phoneIn(m, 5, by - 18) });
const onWatch = (f) => ({ turn: -0.35, eyes: "down", head: f % 4 === 2 ? 1 : 0, handL: [-3, -19], handR: [8, -12], after: (m, p, by) => m.dot(-4, by - 20, 3, 2, solid("#e8c25a")) });
const onToes = (f) => ({ bob: [0, -1, -2, -2, -1, 0, 0, 0][f], handL: [-7, -12], handR: [7, -12], eyes: f > 1 && f < 5 ? "happy" : "open" });
const habits = {
  // Meghan hums along to something
  0: (f) => ({ eyes: "shut", mouth: f % 4 < 2 ? "open" : "smile", tip: swing8[f], sway: swing8[f] * 1.4, head: f % 4 === 1 ? 1 : 0, handL: [-8, -14], handR: [8, -14] }),
  // Shane has had four already
  1: (f) => ({ sway: f % 2 ? 1 : -1, bob: f % 2, tip: f % 2 ? 0.3 : -0.3, mouth: "o", handL: [-8 + (f % 2), -16], handR: [8 + (f % 2), -16] }),
  // Darla waves at her girl with both arms
  2: (f) => ({ eyes: "happy", mouth: "open", bob: -(f % 2), handL: [-14 + swing8[f] * 2, -31], handR: [14 + swing8[f] * 2, -31] }),
  // Kade blows a kiss
  3: (f) => (f < 4 ? { eyes: "shut", mouth: "o", turn: -0.2, handR: [4, -23] } : { eyes: "happy", turn: -0.2, handR: [13, -24], after: (m, p, by) => m.next().ball(16, by - 32 + (4 - f), 1.8, 1.7, "#ff6277").ball(19, by - 32 + (4 - f), 1.8, 1.7, "#ff6277").limb(17.5, by - 31 + (4 - f), 1.8, 17.5, by - 29 + (4 - f), 0.6, "#ff6277") }),
  4: onPhone,
  // Sarah stretches up into a good mood
  5: (f) => ({ eyes: "shut", bob: f > 1 && f < 6 ? -1 : 0, handL: [-16, f > 1 && f < 6 ? -35 : -28], handR: [16, f > 1 && f < 6 ? -35 : -28] }),
  // Nana jogs on the spot
  6: (f) => ({ bob: f % 2 ? -1 : 0, footL: [-4, f % 4 < 2 ? -4 : 0, 0], footR: [4, f % 4 < 2 ? 0 : -4, 0], handL: [-9, f % 4 < 2 ? -13 : -20], handR: [9, f % 4 < 2 ? -20 : -13] }),
  // Kelly bends sideways, one arm over
  7: (f) => ({ tip: [0, 1, 2, 2.4, 2.4, 2, 1, 0][f], sway: [0, 1, 2, 2, 2, 2, 1, 0][f], eyes: "happy", handL: f > 0 && f < 7 ? [-15, -35] : [-15, -24], handR: [9, -12] }),
  // Jonathan: hey.
  8: (f) => ({ turn: 0.3, head: f > 1 && f < 5 ? -2 : 0, handL: [-7, -11], handR: [7, -11] }),
  21: (f) => ({ eyes: "happy", handR: [12, -19 - (f % 4 === 1 ? 1 : 0)], after: (m, p, by) => m.next().ball(14, by - 21, 3.4, 3, "#d9a05a", { gloss: 1 }).dot(13, by - 22, 1, 1, solid("#5a3427")).dot(15, by - 21, 1, 1, solid("#5a3427")).dot(13, by - 20, 1, 1, solid("#5a3427")) }),
  // Kyler enjoyed his own joke
  22: (f) => ({ eyes: "happy", mouth: "open", bob: f % 2, head: f % 2, handL: [-5, -14], handR: [10, -12], tip: -0.5 }),
  // Hannah heard it too
  23: (f) => ({ eyes: "shut", mouth: "smile", head: 1, tip: -0.4, handR: [3, -31 + (f % 4 === 2 ? 1 : 0)], handL: [-8, -12] }),
  24: onPhone,
  // Kailyn nods to a record only she can hear
  25: (f) => ({ eyes: "shut", head: f % 4 < 2 ? 1 : 0, tip: f % 4 < 2 ? 0.5 : -0.5, handL: [-9.5, -11], handR: [10, -13 - (f % 4 < 2 ? 1 : 0)] }),
  // Eric lines up a shot
  26: (f) => ({ shooting: true, turn: 0.15, eyes: "shut", handL: [-6, -29], handR: [6, -29], after: (m, p, by) => (m.next().slab(-6, by - 40, 13, 8, "#33303d", { corner: 1, gloss: 1 }).next().ball(0, by - 36, 3, 3, "#8fa9bd", { gloss: 1 }).dot(4, by - 42, 3, 2, solid("#d9dde6")), f === 5 && m.next().ball(5, by - 41, 5, 4, "#fffbe0", { level: 5 })) }),
  // Terry shows what the new leg can do
  27: (f) => ({ eyes: "happy", handL: [-10, -12], handR: [10, -12], footR: [4 + (f % 4 < 2 ? 3 : 0), f % 4 < 2 ? -4 : 0, 0] }),
  // Ben zips up and warms his hands
  28: (f) => ({ eyes: "happy", bob: f % 2 ? 0 : 1, handL: [-2, -19 + (f % 2)], handR: [2, -18 - (f % 2)] }),
};
Object.assign(habits, {
  // Preston feels the beat, barely
  29: (f) => ({ head: f % 4 < 2 ? 1 : 0, eyes: "shut", handL: [-7, -12], handR: [7, -12] }),
  // Gail goes up on her toes to see
  30: (f) => ({ bob: [0, -1, -2, -3, -3, -2, -1, 0][f], handL: [-9, -20], handR: [9, -20], eyes: f > 1 && f < 6 ? "open" : "happy", mouth: "o" }),
  // Aunt Poopsie blows a kiss to whoever is behind the counter
  31: (f) => ({ eyes: "happy", handR: f < 4 ? [4, -24] : [14, -26], mouth: f < 4 ? "o" : "smile", turn: -0.2 }),
  32: (f) => ({ head: f % 4 === 1 ? 1 : 0, eyes: f > 4 ? "shut" : "open", handL: [-5, -11], handR: [5, -11] }),
  33: (f) => ({ eyes: "shut", bob: f > 3 ? 1 : 0, handL: [-6, -13], handR: [6, -13] }),
  // Morgan folds both arms and waits
  36: (f) => ({ handL: [5, -16], handR: [-5, -15], footR: [4, f % 4 === 1 ? -1.4 : 0, 0] }),
  // Tomas fluffs it up
  37: (f) => ({ eyes: "happy", handR: [11, -40 + (f % 2) * 2], head: f % 2 }),
  // Hannah C. dances with her whole self
  39: (f) => ({ eyes: "happy", mouth: "open", tip: swing8[f] * 1.4, sway: swing8[f] * 2.4, bob: -(f % 2), handL: [-13, -24 - (f % 4) * 3], handR: [13, -33 + (f % 4) * 3] }),
  // Joe C. drums on thin air
  40: (f) => ({
    eyes: "shut", head: f % 2, handL: [-9, f % 2 ? -15 : -21], handR: [9, f % 2 ? -21 : -15],
    after: (m, p, by) => { for (const h of [p.handL, p.handR]) m.next().limb(h[0], h[1] + by, 0.7, h[0] * 0.35, h[1] + by - 7, 0.6, "#e2b878"); },
  }),
  41: (f) => ({ bob: [0, 0, -1, -1, -1, -1, 0, 0][f], handL: [-8, -12], handR: [13, f > 1 && f < 6 ? -33 : -24], eyes: "happy" }),
  // Papa gives her a slow wave, and a nod
  43: (f) => ({ eyes: "happy", turn: -0.15, head: f > 4 ? 1 : 0, handL: [-11, -12], handR: [15 + [0, 1, 1, 0, -1, -1, 0, 0][f], -30] }),
  // Jaime marks a paper and is pleased with it
  44: (f) => ({ turn: -0.1, eyes: f < 6 ? "down" : "happy", handL: [-4, -14], handR: [4 + (f % 2) * 2, -18],
    after: (m, p, by) => (m.next().slab(-7, by - 23, 10, 10, "#fffaf0", { corner: 0 }).dot(-5, by - 21, 6, 1, solid("#b9b3c4")).dot(-5, by - 19, 5, 1, solid("#b9b3c4")).dot(-5, by - 17, 6, 1, solid("#b9b3c4")), f > 5 && m.dot(-3, by - 20, 1, 3, solid("#f0b429")).dot(-4, by - 19, 3, 1, solid("#f0b429")), m.next().limb(p.handR[0], p.handR[1] + by, 0.7, p.handR[0] - 3, p.handR[1] + by + 4, 0.6, "#d2493f")) }),
  42: (f) => ({ eyes: "happy", handL: [-4, -15], handR: [6, -17 - (f % 4 === 1 ? 1 : 0)], after: (m, p, by) => m.next().slab(3, by - 22, 7, 4, "#8fbf7a", { corner: 0 }).dot(6, by - 21, 1, 2, solid("#e6f3d6")) }),
});
const habitLength = 2.6;
const habitEvery = (n) => 11 + ((n * 7) % 6);
function habitOf(id, seconds) {
  if (typeof id !== "number") return;
  const t = (seconds + id * 3.7) % habitEvery(id);
  if (t > habitLength) return;
  const f = Math.floor(t * 6.2) % 8,
    mine = habits[id] || [onWatch, onToes, onPhone][id % 3];
  if (id === 20 && !habits[id]) return { f, pose: { eyes: f % 4 < 2 ? "shut" : "open", head: f % 2, handL: [-12, -20], handR: [12, -14 - f] } };
  return { f, pose: mine(f) };
}

// ---- A juice break. She keeps a small box of it close by, and now and then
// everything else can wait a minute.
function juiceBox(m, x, y) {
  m.next().slab(x - 3, y - 6, 6, 8, "#f0953c", { corner: 0, gloss: 1 }).dot(x - 2, y - 3, 4, 2, solid("#fff4dc")).dot(x - 1, y - 2, 2, 1, solid("#e0574a")).dot(x + 1, y - 9, 1, 3, solid("#ffffff")).dot(x - 1, y - 9, 2, 1, solid("#ff8f86"));
}
