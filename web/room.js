// Keke's old bedroom: a khaki wall crowded with mushrooms, buses and records, a
// black futon full of plushies, and one warm lamp. Everything on the wall and
// round the couch is furniture she collects. She sits on the couch once it's
// there and on a floor cushion until then, and some evenings Kade sits with her.
// Tap things: most of them do something.
const roomTop = 64,
  couchY = 236;
const wood2 = "#b98552",
  wallTone = "#c9bb94";
let lampOn = true,
  lipsOn = true,
  signal = 0,
  fanFast = 0;
// Lit or not, whether or not she has the lamp: the fan has lights of its own.
const roomKey = () => (atFlat() ? "flat" + save.flat.join("-") : save.items.join("-")) + lampOn + lipsOn;
const ledge = (m, x, y, w) => m.next().slab(x, y, w, 5, wood2, { corner: 0, gloss: 1 }).dot(x + 1, y + 4, w - 2, 1, ramp(wood2)[1]);
function shroom(m, x, y, size, cap, spots = "#fff4e2", stem = "#f0e2c8") {
  m.next().limb(x, y, size * 0.22, x, y - size * 0.6, size * 0.17, stem).next().ball(x, y - size * 0.6, size * 0.52, size * 0.5, cap, { floor: y - size * 0.52, gloss: 1 });
  for (const [a, b] of [[-0.26, -0.78], [0.1, -0.92], [0.28, -0.7]]) m.dot(x + a * size, y + b * size, size > 14 ? 2 : 1, size > 14 ? 2 : 1, solid(spots));
}
function flower(m, x, y, size) {
  m.next();
  for (let i = 0; i < 7; i++) m.ball(x + Math.cos(i * 0.9) * size, y + Math.sin(i * 0.9) * size, size * 0.62, size * 0.62, "#f7c22f");
  m.ball(x, y, size * 0.72, size * 0.72, "#5a3626");
}
// A small old car, side on.
function car(m, x, y, color, taxi) {
  m.next().slab(x - 9, y - 7, 19, 5, color, { corner: 1, gloss: 1 }).slab(x - 6, y - 11, 12, 5, color, { corner: 2, gloss: 1 }).dot(x - 4, y - 10, 4, 3, solid("#4b5a6c")).dot(x + 1, y - 10, 4, 3, solid("#4b5a6c"));
  for (const k of [-5, 5]) m.next().ball(x + k, y - 2, 2.4, 2.4, "#33303d").dot(x + k, y - 2, 1, 1, solid("#d9dde6"));
  m.dot(x + 9, y - 6, 1, 2, solid("#fff0a0"));
  if (taxi) m.next().slab(x - 5, y - 14, 10, 2, "#a8683f").dot(x - 4, y - 15, 3, 1, solid("#e2504a")).dot(x, y - 15, 3, 1, solid("#5494b6")).dot(x - 8, y - 5, 1, 1, solid("#5a3626")).dot(x + 1, y - 5, 1, 1, solid("#5a3626"));
}
// One model per piece, used on the wall and in the shop list.
const furnitureModels = [
  (m) => {
    // Lamp wound with sunflowers
    m.ball(0, -1, 7, 2, "#33303d", { gloss: 1 }).next().limb(0, -2, 1.2, 0, -84, 1.2, "#33303d");
    for (let i = 0; i < 13; i++) m.next().ball(Math.sin(i * 1.7) * 3.4, -8 - i * 5.6, 3, 1.7, ["#5b8a4a", "#74a058"][i % 2], { tilt: i });
    for (let i = 0; i < 9; i++) flower(m, Math.sin(i * 2.2) * 4.4, -9 - i * 8.6, 2.5);
    m.next();
    for (let i = 0; i < 9; i++) m.slab(-5 - i * 0.75, -94 + i, 11 + i * 1.5, 1, "#3b3644", { corner: 0, level: i < 2 ? 4 : i > 6 ? 2 : 3 });
    m.dot(-9, -85, 19, 1, solid("#fff0b8"));
  },
  (m) => {
    // Black futon
    for (const x of [-46, 43]) m.slab(x, -5, 4, 5, "#8a8f9a");
    for (const x of [-50, -17, 16]) m.next().slab(x, -46, 34, 25, "#3a3843", { corner: 3, round: 0.55, gloss: 1 });
    for (const x of [-52, -17, 18]) m.next().slab(x, -23, 35, 11, "#46434f", { corner: 3, round: 0.6, gloss: 1 });
    m.next().slab(-51, -13, 103, 8, "#322f3a", { corner: 1, round: 0.4 });
    for (const x of [-33, 0, 33]) m.dot(x - 8, -34, 17, 1, ramp("#3a3843")[1]);
  },
  (m) => {
    // Big print: a pink van on a grey beach
    m.slab(-18, -56, 37, 56, "#b9b4b6", { corner: 0, round: 0.1 }).dot(-17, -55, 35, 34, solid("#cfcacb")).dot(-17, -21, 35, 20, solid("#a7a2a4"));
    for (const [x, top] of [[-14, -40], [-10, -32], [12, -52], [16, -36]]) {
      m.dot(x, top, 1, -top - 16, solid("#5a565c"));
      for (const [a, b] of [[-3, 1], [-2, 0], [-1, -1], [0, -2], [1, -1], [2, 0], [3, 1], [-3, -1], [3, -1]]) m.dot(x + a, top + b, 1, 2, solid("#46434a"));
    }
    for (let i = 0; i < 5; i++) m.dot(-7 + (i % 2), -32 + i * 1, 14 - (i % 3), 1, solid(["#e8dcc8", "#6f6a72", "#d9cfc4", "#8a858c", "#5a565c"][i]));
    m.next().slab(-9, -28, 19, 21, "#ef9fa6", { corner: 2, gloss: 1, round: 0.4 }).dot(-7, -25, 15, 6, solid("#5d6570")).dot(0, -25, 1, 6, solid("#ef9fa6")).dot(-6, -24, 4, 1, solid("#aab4bd")).dot(-9, -17, 19, 1, solid("#fff0ec"));
    m.dot(-7, -14, 3, 3, solid("#fffbe8")).dot(5, -14, 3, 3, solid("#fffbe8")).dot(-1, -15, 3, 3, solid("#fff0ec")).dot(-6, -9, 13, 1, solid("#fffdf6"));
    for (const x of [-7, 4]) m.dot(x, -7, 4, 3, solid("#33303d"));
  },
  (m) => {
    // A red bus with three surfboards
    m.slab(-19, -26, 39, 26, "#c9a87c", { corner: 0, round: 0.2 }).dot(-17, -24, 35, 22, solid("#e9e2d6")).dot(-17, -6, 35, 4, solid("#cfc0a8"));
    m.next().slab(-14, -19, 30, 14, "#d2523c", { corner: 2, round: 0.4 }).dot(-13, -17, 28, 4, solid("#7fa3b4")).dot(-14, -12, 30, 1, solid("#f3e6d4"));
    for (const x of [-9, 9]) m.dot(x, -6, 4, 3, solid("#33303d"));
    for (const [x, p] of [[-8, "#9fd0e6"], [0, "#f3e3a8"], [8, "#8fc3e0"]]) m.next().ball(x, -11, 2.8, 9.4, p, { gloss: 1 }).dot(x, -18, 1, 14, ramp(p)[2]);
  },
  (m) => {
    ledge(m, -15, -5, 31);
    shroom(m, -9, -5, 15, "#b9a77c", "#d8c9a0");
    shroom(m, 1, -5, 10, "#dfe0dc", "#ffffff");
    shroom(m, 10, -5, 14, "#df9a6c", "#f2c39c");
  },
  (m) => {
    ledge(m, -13, -5, 27);
    car(m, -2, -5, "#e6dcc0");
    shroom(m, 11, -5, 10, "#d98a4c");
  },
  (m) => {
    ledge(m, -13, -5, 27);
    m.next().slab(3, -24, 10, 18, "#4a3f45", { corner: 0, round: 0.2 });
    car(m, -1, -5, "#f0bd38", true);
  },
  (m) => {
    // Plushies along the back of the couch
    m.ball(-39, -6, 10, 6.4, "#4f7a3f", { gloss: 1 }).next().ball(-37, -5.4, 7.4, 4.6, "#b9d07a").next().ball(-35, -5, 3, 3, "#8a5a3c");
    m.next().ball(-13, -6, 14, 6.4, "#e9ebee").ball(2, -8, 6, 5.6, "#e9ebee").next().ball(6, -6.4, 3, 2.4, "#cfd4dc").next().limb(3, -13, 1.4, 5, -18, 0.6, "#f2c14e").next().limb(-4, -12, 2, 1, -13, 1.8, "#e8a25a").dot(2, -9, 1, 2, dark);
    shroom(m, 15, 0, 13, "#d8443a");
    m.next().ball(26, -7, 5.6, 7, "#f7d23f").ball(20.6, -7, 2, 3, "#f7d23f").ball(31.4, -7, 2, 3, "#f7d23f").next().ball(26, -3.6, 3.4, 3, "#fff6e2").dot(24, -10, 1, 2, dark).dot(28, -10, 1, 2, dark).dot(25, -8, 3, 1, solid("#ef8a2e")).dot(26, -15, 1, 2, solid("#e2504a"));
    m.next().ball(41, -10, 8, 10.4, "#cf3a34", { gloss: 1 });
    for (const [x, y] of [[37, -14], [42, -17], [45, -11], [39, -8], [43, -4], [36, -4]]) m.dot(x, y, 2, 2, solid("#fff4e2"));
  },
  (m) => {
    // A heap of pillows and blankets either side of her seat
    m.ball(-31, -5, 16, 7, "#c9922e").next().ball(-32, -11, 17, 5, "#8d7a62", { tilt: -0.1 });
    for (let i = 0; i < 9; i++) m.dot(-45 + i * 3, -13 + ((i * 5) % 5), 1, 1, solid("#efe6d2"));
    m.next().ball(-29, -16.4, 14, 4, "#d9a436", { tilt: -0.12 }).next().ball(-32, -21, 15, 4.4, "#8d7a62", { tilt: -0.16 });
    for (let i = 0; i < 8; i++) m.dot(-44 + i * 3, -21 + ((i * 3) % 4), 1, 1, solid("#efe6d2"));
    m.next().slab(18, -23, 17, 16, "#f1e9dd", { corner: 3, round: 0.7 }).next().ball(33, -16, 8.4, 9, "#e8632c", { gloss: 1 });
    shroom(m, 42, 0, 21, "#d8443a");
    m.next().ball(23, -5, 7, 6, "#f4ecdc").next().ball(21, -9, 7, 4.6, "#d8443a", { floor: -8 }).dot(18, -12, 2, 1, solid("#fff4e2")).dot(22, -11, 2, 1, solid("#fff4e2")).dot(23, -5, 1, 1, dark).dot(27, -5, 1, 1, dark);
  },
  (m) => {
    // Traffic light with a mushroom on top
    m.slab(-8, -50, 17, 50, "#d59a3a", { corner: 2, gloss: 1 }).next().slab(-6, -48, 13, 46, "#c08630", { corner: 2, round: 0.2 });
    for (const y of [-40, -25, -10]) m.next().ball(0, y, 5.4, 5.4, "#3b3034").next().ball(0, y, 4.4, 4.4, "#5a4038");
    shroom(m, 0, -50, 14, "#c9382f");
  },
  (m) => {
    // Neon lips
    const lit = "#ff8fb0";
    for (const [a, b, X, Y] of [[-11, -5, -4, -10], [-4, -10, 0, -8], [0, -8, 4, -10], [4, -10, 11, -5], [11, -5, 4, 0], [4, 0, -4, 0], [-4, 0, -11, -5], [-11, -5, -3, -6], [-3, -6, 3, -6], [3, -6, 11, -5]]) m.limb(a, b, 0.8, X, Y, 0.8, lit, { gloss: 1 });
  },
  (m) => {
    // Her favourite record and a yellow bus
    ledge(m, -14, -5, 29);
    m.next().slab(-13, -29, 23, 24, "#2b2f45", { corner: 0, round: 0.2 }).next().ball(9, -17, 9, 10, "#1f1c25", { gloss: 1, west: 10 });
    [[-11, "010 101 111 101"], [-7, "10001 11011 10101 10001"], [-1, "101 101 010 010"]].forEach(([x, rows]) => rows.split(" ").forEach((row, j) => [...row].forEach((b, i) => b === "1" && m.dot(x + i, -26 + j, 1, 1, solid("#d8e6ee")))));
    m.dot(-10, -20, 14, 1, solid("#8fa9bd"));
    m.next().slab(-6, -13, 17, 7, "#f0bd38", { corner: 1, gloss: 1 }).dot(-4, -12, 13, 3, solid("#4b5a6c"));
    for (const x of [-2, 7]) m.next().ball(x, -6, 1.8, 1.8, "#33303d");
  },
  (m) => {
    // Black metal mushroom
    m.limb(0, 0, 1.2, 0, -20, 1.8, "#2c2930").ball(0, -20, 10, 9, "#2c2930", { floor: -18, gloss: 1 });
    for (const [x, y] of [[-6, -21], [-2, -25], [3, -22], [6, -20], [1, -27]]) m.dot(x, y, 1, 2, solid("#c9bb94"));
    m.slab(-8, -1, 17, 2, "#2c2930");
    for (const k of [-1, 1]) for (let i = 0; i < 4; i++) m.limb(k * 5, -1 - i * 3, 0.5, k * (7.4 - (i % 2)), -4 - i * 3, 1, "#2c2930");
  },
  (m) => {
    // Sparkly cowboy hat
    m.limb(-16, -8, 1.6, -9, -3, 2.4, "#6f6b7a", { gloss: 1 }).limb(-9, -3, 2.4, 9, -3, 2.4, "#6f6b7a").limb(9, -3, 2.4, 16, -8, 1.6, "#6f6b7a").next();
    for (let i = 0; i < 12; i++) m.slab(-6 - i * 0.22, -16 + i, 13 + i * 0.44, 1, "#83808f", { corner: 0, round: 0.85 });
    m.ball(-3.6, -15.6, 3.4, 3.2, "#83808f", { gloss: 1 }).ball(4, -15.6, 3.4, 3.2, "#83808f").dot(0, -17, 1, 4, ramp("#83808f")[1]).dot(-8, -6, 17, 2, solid("#e9d8f0"));
    for (let i = 0; i < 12; i++) m.dot(-7 + ((i * 7) % 15), -15 + ((i * 5) % 9), 1, 1, solid(i % 2 ? "#ffffff" : "#ffe9a0"));
    m.dot(-13, -6, 1, 1, glint).dot(12, -6, 1, 1, glint).dot(-4, -3, 1, 1, glint).dot(5, -2, 1, 1, glint);
  },
  (m) => {
    // Blue dresser with a diffuser
    m.slab(-16, -46, 33, 45, "#76899a", { corner: 1, round: 0.3 }).next().slab(-18, -49, 37, 4, "#8fa3b3", { corner: 1, gloss: 1 });
    for (const y of [-42, -28, -14]) m.next().slab(-13, y, 27, 12, "#8296a6", { round: 0.3 }).dot(-5, y + 5, 2, 2, solid("#d9c08a")).dot(5, y + 5, 2, 2, solid("#d9c08a")).dot(-3, y + 6, 8, 1, solid("#b89a5c"));
    m.next().ball(-7, -53, 4, 4, "#f7f3ec").limb(-7, -55, 2, -7, -60, 0.9, "#f7f3ec").next().slab(3, -57, 10, 9, "#f0a9b4", { corner: 1 }).dot(5, -55, 6, 5, solid("#fff6ea")).dot(7, -53, 2, 2, solid("#e2504a"));
  },
  (m) => {
    // Wire shelf of little things
    m.slab(-9, -58, 2, 58, "#33303d", { corner: 0 }).slab(8, -58, 2, 58, "#33303d", { corner: 0 });
    for (let y = -56; y < 0; y += 4) m.dot(-7, y, 15, 1, solid("#57525f"));
    for (const y of [-39, -20, -1]) m.next().slab(-9, y, 19, 2, "#33303d", { corner: 0 });
    shroom(m, -3, -58, 12, "#c9382f");
    m.next().slab(-6, -47, 6, 8, "#e9d6b0").next().ball(4, -43, 3, 3.6, "#d9604f", { gloss: 1 });
    m.next().slab(-6, -28, 5, 8, "#3f8f96").next().slab(0, -26, 3, 6, "#f0bd38");
    flower(m, 5, -26, 2);
    m.next().ball(-3, -5, 4, 3.6, "#e8776a", { gloss: 1 }).next().limb(4, -2, 2, 4, -9, 0.6, "#5b8a4a");
  },
  (m) => {
    // Desk with a speaker and a clock
    m.slab(-16, -27, 33, 26, "#a8713f", { corner: 1, round: 0.3 }).next().slab(-18, -31, 37, 5, "#c08a50", { corner: 1, gloss: 1 });
    for (let i = 0; i < 11; i++) m.dot(-16 + i * 3, -27, 2, 1, ramp("#a8713f")[1]);
    m.dot(-12, -20, 25, 1, ramp("#a8713f")[1]).dot(-12, -11, 25, 1, ramp("#a8713f")[1]);
    m.next().slab(-15, -49, 10, 19, "#eeeae4", { corner: 2, round: 0.8 }).next().slab(-5, -42, 16, 11, "#26242e", { corner: 1 }).dot(-3, -40, 12, 7, solid("#1d2f52"));
    m.next().slab(12, -40, 3, 10, "#3f8f96").next().slab(4, -33, 9, 3, "#ef8a2e");
  },
  (m) => {
    // The two of them, framed
    m.slab(-13, -19, 27, 19, "#c79a63", { corner: 1, round: 0.25, gloss: 1 }).dot(-11, -17, 23, 15, solid("#fff6e6")).dot(-10, -16, 21, 13, solid("#e4ece8"));
    m.next().ball(-4, -3, 5.4, 4.2, "#3f5a6e", { floor: -4 }).ball(5, -3, 5.4, 4.2, "#33303d", { floor: -4 }).next().ball(-3, -9, 3.4, 3.4, "#ffd0aa").ball(4, -8.6, 3.4, 3.4, "#ffd9bd").next().ball(-3, -11.6, 3.6, 2.1, "#dfb35c").ball(3, -11, 2.6, 2.6, "#c25f32").ball(6, -11, 2.4, 2.6, "#f4cf86");
    m.dot(-10, -16, 2, 2, solid("#ff7f92")).dot(9, -16, 2, 2, solid("#ff7f92"));
  },
];
const furnitureBox = [[-15, -97, 31, 101], [-55, -49, 111, 52], [-20, -58, 41, 61], [-21, -28, 43, 31], [-17, -22, 35, 25], [-15, -18, 32, 21], [-15, -27, 31, 30], [-51, -23, 103, 27], [-51, -28, 104, 32], [-11, -67, 23, 70], [-14, -13, 29, 16], [-16, -32, 35, 35], [-12, -32, 25, 36], [-19, -21, 39, 24], [-20, -63, 41, 66], [-12, -72, 25, 76], [-20, -52, 41, 54], [-15, -21, 31, 24]];
// Where each hangs or stands. The last ones are in front of the others.
const furnitureSpot = [[-58, 246], [3, couchY + 8], [1, 166], [-38, 175], [-2, 99], [-36, 122], [30, 134], [6, couchY - 37], [3, couchY - 13], [78, 150], [-36, 98], [54, 166], [-61, 121], [-58, 155], [76, couchY + 4], [-82, 176], [-78, couchY + 14], [51, 128]];
const furnitureOrder = [12, 10, 5, 3, 2, 4, 6, 17, 11, 9, 15, 14, 1, 8, 7, 0, 13, 16];
const oldRoom = { id: "piece", list: () => save.items };
// Whichever home is on screen: its pieces, where they hang and how they move.
const nest = () => (atFlat() ? flatHome : oldRoom);
const got = (i) => nest().list().includes(i);
// Is there somewhere to sit, and does a lamp burn?
const seated = () => (atFlat() ? got(0) : has(1));
const lampLit = () => lampOn && (atFlat() ? got(15) : has(0));
const lampX = () => (atFlat() ? 77 : -58);
const piece = (i, x, y) => stamp(nest().id + i, x, y, nest().box[i], nest().models[i]);
const piecePicture = (i) => picture("piece" + i, furnitureBox[i], furnitureModels[i]);
// The walls, with everything she has so far, under one lamp.
function room() {
  roomWalls();
  nest().order.forEach(hang);
  roomLight();
}
// Plaster, carpet and rug take a moment to paint, so they're kept.
const shell = { key: "", sheet: null, work: null, seed: 24 };
// One small slice of it. True once it's all there.
function shellStep() {
  const key = [W, H, seated(), atFlat()].join();
  if (shell.key !== key) {
    Object.assign(shell, { key, sheet: document.createElement("canvas"), work: atFlat() ? paintFlat() : paintShell(), seed: 24 });
    shell.sheet.width = W;
    shell.sheet.height = H;
    shell.sheet.getContext("2d").translate(Math.floor(W / 2), 0);
  }
  if (!shell.work) return true;
  const before = [c, seed];
  c = shell.sheet.getContext("2d");
  seed = shell.seed;
  if (shell.work.next().done) shell.work = null;
  shell.seed = seed;
  [c, seed] = before;
  return !shell.work;
}
function roomWalls() {
  while (!shellStep());
  c.drawImage(shell.sheet, -Math.floor(W / 2), 0);
}
// Fills a stretch with a soft, uneven tone. tones run from dark to light.
function* mottled(x0, y0, x1, y1, tones, wide, high, fuzz = 0.3) {
  for (let y = y0; y < y1; y++) {
    if (y % 14 === 0) yield;
    let from = x0, last = -1;
    for (let x = x0; x <= x1; x++) {
      const v = noise(x / wide + 60, y / high) * (1 - fuzz) + noise((x / wide) * 4.3, (y / high) * 4.3 + 20) * fuzz,
        i = x === x1 ? -2 : Math.max(0, Math.min(tones.length - 1, dithered((v - 0.14) * tones.length * 1.12 - 0.5, x, y)));
      if (i === last) continue;
      if (last >= 0) r(from, y, x - from, 1, tones[last]);
      from = x;
      last = i;
    }
  }
}
function* paintShell() {
  const L = Math.ceil(W / 2),
    low = 250;
  // Rolled plaster, brushed on in uneven strokes
  yield* mottled(-L, roomTop, L + 1, low, ["#bdae86", "#c4b58d", wallTone, "#cfc29c"], 24, 13, 0.42);
  for (let i = 0; i < 150; i++) {
    const x = rand() * W - L, y = roomTop + 4 + rand() * (low - roomTop - 14), n = 4 + rand() * 9, up = rand() < 0.5 ? 1 : -1;
    for (let j = 0; j < n; j++) r(x + j, y + Math.round((j / n) ** 2 * 2) * up, 1, 1, i % 2 ? "#d8cca866" : "#a8997266");
  }
  // Ceiling
  yield* mottled(-L, 0, L + 1, roomTop, ["#ab9e7a", "#b1a480", "#b8ab88"], 30, 9);
  for (let y = 0; y < roomTop; y++) r(-L, y, W + 2, 1, "#5a4a3c" + hex2((1 - y / roomTop) * 90));
  r(-L, roomTop, W + 2, 1, "#8f8262");
  r(-L, roomTop + 1, W + 2, 2, "#a89a74");
  for (let i = 0; i < 9; i++) r(-L, roomTop + 3 + i, W + 2, 1, "#4a3c2c" + hex2(46 - i * 5));
  // Carpet: short pile that lies in different directions
  yield* mottled(-L, low - 1, L + 1, H, ["#75594a", "#806454", "#8a6f5c", "#947a66"], 22, 8, 0.45);
  for (let i = 0; i < 2600; i++) {
    const y = low + 1 + rand() ** 0.8 * (H - low), x = rand() * W - L, near = (y - low) / (H - low);
    r(x, y, 1, 1 + near * 2, pick(["#6b5042aa", "#9f8571aa", "#a98f7a88", "#5f463ab0"]));
  }
  // Skirting, with the shadow it throws
  r(-L, low - 8, W + 2, 1, "#8f805f");
  r(-L, low - 7, W + 2, 6, "#efe6d2");
  r(-L, low - 7, W + 2, 1, "#fffaf0");
  r(-L, low - 4, W + 2, 1, "#d8ccb2");
  r(-L, low - 2, W + 2, 1, "#a89a7c");
  for (let i = 0; i < 6; i++) r(-L, low - 1 + i, W + 2, 1, "#2e1c1c" + hex2(96 - i * 16));
  yield* rug(3, 277);
  if (!has(1)) {
    // Until the couch arrives there's a floor cushion and a moving box.
    stamp("floorcushion", 3, 254, [-24, -14, 49, 18], (m) => m.ball(0, -4, 22, 7, "#c9922e", { gloss: 1 }).next().ball(0, -6, 17, 4, "#e0b04c", { soft: 0.7 }));
    stamp("movingbox", 60, 250, [-18, -30, 37, 33], (m) => m.slab(-14, -20, 29, 20, "#c99a63", { round: 0.3 }).dot(-14, -11, 29, 2, solid("#e6c48e")).next().limb(-14, -20, 1.4, -17, -26, 1.2, "#d9ad78").limb(14, -20, 1.4, 17, -26, 1.2, "#d9ad78"));
  }
}
// A round mushroom rug with a deep shaggy pile, lit from the lamp's side.
function* rug(cx, cy) {
  const w = 66, h = 21,
    red = ["#8f2f2a", "#ab3a31", "#c4473a", "#d85a48", "#e8745c"],
    white = ["#c9b7a4", "#dfd0bd", "#f0e4d2", "#fff3e2", "#fffaf0"],
    spots = [[-34, -5, 9, 3], [-9, 8, 10, 3.6], [18, -9, 8, 2.6], [40, 4, 9, 3.2], [5, -3, 5, 1.8], [-24, -13, 5, 1.6], [-46, 6, 5, 2]];
  oval(cx + 2, cy + 4, w + 3, h + 1, "#2a181850");
  for (let y = -h - 2; y <= h + 3; y++) {
    if (y % 6 === 0) yield;
    for (let x = -w - 3; x <= w + 3; x++) {
    // Every tuft hangs a little below where it is rooted.
    const tuft = noise(x * 0.62, y * 0.5 + 7),
      Y = y - tuft * 3.4 + 1.2,
      d = (x / w) ** 2 + (Y / h) ** 2;
    if (d > 1 + (tuft - 0.5) * 0.14) continue;
    const spot = spots.some(([a, b, p, q]) => ((x - a) / p) ** 2 + ((y - b) / (q + 0.8)) ** 2 < 1 + (tuft - 0.5) * 0.25),
      v = 1.7 + (tuft - 0.5) * 3.4 - (x / w) * 0.7 - (Y / h) * 0.5 - (d > 0.86 ? 1 : 0);
    r(cx + x, cy + y, 1, 1, (spot ? white : red)[Math.max(0, Math.min(4, dithered(v, x + 90, y + 40)))]);
    }
  }
}
// Shadows fall away from the lamp, so things near it throw them further aside.
// Things that press into the carpet, and things that hang and throw a shadow
const heavyThings = [1, 14, 16];
const hungThings = [2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 15, 17];
const shadowsOf = new WeakMap();
function silhouette(img) {
  let copy = shadowsOf.get(img);
  if (!copy) {
    copy = document.createElement("canvas");
    copy.width = img.width;
    copy.height = img.height;
    const g = copy.getContext("2d");
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = "#3a2618";
    g.fillRect(0, 0, img.width, img.height);
    shadowsOf.set(img, copy);
  }
  return copy;
}
function hangShadow(i) {
  const { spot, box, hung, heavy } = nest(),
    [x, y] = spot[i];
  if (heavy.includes(i)) {
    // Heavy things press into the carpet.
    const w = Math.round(box[i][2] * 0.48);
    oval(x + 3, y + 1, w + 3, 4, "#2a1c1c38");
    oval(x + 1, y, w, 2, "#2a1c1c60");
  }
  if (!hung.includes(i)) return;
  const img = pieceImage(i);
  if (!img) return;
  const dx = Math.max(-2, Math.min(4, (x - lampX()) / 26 + 1)),
    dy = Math.max(1, Math.min(3, 2 + (y - 160) / 50));
  for (const [k, alpha] of [[1, 0.2], [1.7, 0.12]]) {
    c.globalAlpha = alpha;
    c.drawImage(silhouette(img), Math.round(x + Math.floor(box[i][0]) + dx * k), Math.round(y + Math.floor(box[i][1]) + dy * k));
  }
  c.globalAlpha = 1;
}
// Gets one more thing on the wall ready. False when they all are.
function warmPiece() {
  const { order, hung, id } = nest(),
    i = order.find((k) => got(k) && !models.has(id + k));
  if (i === undefined) return false;
  const img = pieceImage(i);
  if (img && hung.includes(i)) silhouette(img);
  return !!img;
}
function pieceImage(i) {
  if (!models.has(nest().id + i)) {
    const before = c;
    c = nowhere;
    piece(i, 0, 0);
    c = before;
  }
  return models.get(nest().id + i);
}
function hang(i) {
  if (!got(i)) return;
  hangShadow(i);
  piece(i, ...nest().spot[i]);
}
// Light: dim corners, and a warm pool wherever the lamp hangs.
function roomLight() {
  if (atFlat()) return flatLight();
  const L = Math.ceil(W / 2),
    glowing = has(0) && lampOn,
    dark2 = !lampOn,
    shadow = c.createRadialGradient(glowing ? -46 : 0, 165, glowing ? 34 : 50, glowing ? -14 : 0, 180, 190);
  shadow.addColorStop(0, dark2 ? "#8b87ba" : glowing ? "#ffffff" : "#e4d6c4");
  shadow.addColorStop(0.45, dark2 ? "#605d92" : glowing ? "#d9c3a8" : "#bfae9e");
  shadow.addColorStop(1, dark2 ? "#35325c" : glowing ? "#6d5a62" : "#675a6c");
  c.save();
  c.globalCompositeOperation = "multiply";
  r(-L, 0, W + 2, H, shadow);
  c.restore();
  if (glowing) {
    c.save();
    c.globalCompositeOperation = "soft-light";
    shine(-58, 164, 74, "#fff0b0ff");
    c.restore();
    shine(-58, 160, 46, "#ffe6a055");
    // The shade throws a cone up the wall and a pool on the floor
    for (let i = 0; i < 74; i++) {
      const w = 7 + i * 0.42;
      r(-58 - w, 164 + i, w * 2, 1, "#fff0b8" + hex2(34 * (1 - i / 74)));
      if (i < 46) r(-58 - 4 - i * 0.5, 150 - i, 8 + i, 1, "#fff0b8" + hex2(30 * (1 - i / 46)));
    }
    c.save();
    c.scale(1, 0.36);
    shine(-46, 262 / 0.36, 70, "#ffdf9c40");
    c.restore();
  }
}
// ---- A tapped piece really moves. While it does, the room is drawn in three
// parts: what hangs behind it, the piece itself, and what stands in front.
const roomMove = { i: -1, at: -1e4, key: "" };
const moveTime = 950;
// How each one moves: pictures swing on their nail, tall things sway from the
// foot, soft things squash, and heavy things only rattle.
const moveKind = { 2: ["swing", 4], 3: ["swing", 4], 17: ["swing", 3], 4: ["sway", 2.4], 5: ["sway", 2], 6: ["sway", 2], 11: ["sway", 2.4], 7: ["squash", 0.16], 8: ["squash", 0.12], 9: ["sway", 3], 12: ["sway", 4], 13: ["sway", 3], 14: ["rattle", 1], 15: ["sway", 2], 16: ["rattle", 1] };
Object.assign(oldRoom, { models: furnitureModels, box: furnitureBox, spot: furnitureSpot, order: furnitureOrder, hung: hungThings, heavy: heavyThings, kind: moveKind });
function movePiece(i) {
  const { order, id, list, kind } = nest();
  if (!kind[i]) return;
  const key = [id, i, list().join(), W, H, atFlat() && phase()].join("/");
  Object.assign(roomMove, { i, at: performance.now() });
  if (roomMove.key === key) return;
  roomMove.key = key;
  const mine = order.indexOf(i),
    live = [c, shadeNow];
  shadeNow = "";
  for (const [name, draw] of [["under", () => (roomWalls(), order.slice(0, mine).forEach(hang), hangShadow(i))], ["over", () => order.slice(mine + 1).forEach(hang)]]) {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    c = canvas.getContext("2d");
    c.translate(Math.floor(W / 2), 0);
    draw();
    roomMove[name] = canvas;
  }
  [c, shadeNow] = live;
}
function paintMove(now) {
  const k = (now - roomMove.at) / moveTime,
    i = roomMove.i;
  if (k >= 1 || i < 0 || !got(i)) return;
  const left = -Math.floor(W / 2),
    [x, y] = nest().spot[i],
    [bx, by, w, h] = nest().box[i].map((v, n) => (n < 2 ? Math.floor(v) : Math.ceil(v))),
    [kind, much] = nest().kind[i],
    calmDown = (1 - k) ** 1.4,
    beat = Math.sin(k * Math.PI * (kind === "squash" ? 5 : 6)) * calmDown,
    X = Math.round(x) + bx,
    Y = Math.round(y) + by;
  shadeNow = "";
  c.drawImage(roomMove.under, left, 0);
  if (!models.has(nest().id + i)) piece(i, x, y);
  const img = models.get(nest().id + i);
  if (kind === "squash") {
    const tall = snap(h * (1 - beat * much)),
      wide = snap(w * (1 + beat * much * 0.18));
    c.drawImage(img, X - snap((wide - w) / 2), Y + h - tall, wide, tall);
  } else if (kind === "rattle") c.drawImage(img, X + snap(Math.sin(k * 60) * calmDown * much), Y);
  else for (let j = 0; j < h; j++) {
    const lever = kind === "swing" ? j / h : 1 - j / h;
    c.drawImage(img, 0, j, w, 1, X + snap(beat * much * lever), Y + j, w, 1);
  }
  c.drawImage(roomMove.over, left, 0);
  roomLight();
}

// ---- Sitting. On the couch she is either at the edge with her feet hanging, or
// tucked up cross-legged; on the floor always cross-legged.
function sitPose(act, f) {
  const kick = [0, 1, 1.6, 1, 0, 0, 0, 0][f],
    base = { ...rest, sit: 1, footL: [-5.4, 4 - kick, 0], footR: [5.4, 4 - [0, 0, 0, 0, 0, 1, 1.6, 1][f], 0], handL: [-6, -10], handR: [6, -10] };
  if (act === "sip") return { ...base, eyes: "shut", handL: [-5, -14], handR: [6, -21], mug: 1, tip: 0.2 };
  if (act === "juice") return { ...base, eyes: f % 8 < 5 ? "shut" : "open", mouth: "o", handR: [5, -22], juice: 1, turn: 0.15 };
  if (act === "mug") return { ...base, handL: [-4, -13], handR: [4, -13], mug: 1, head: f > 3 ? 1 : 0, turn: 0.2 };
  if (act === "read") return { ...base, sit: 2, eyes: "down", handL: [-7, -13], handR: [7, -13], book: 1, head: f > 3 ? 1 : 0 };
  if (act === "wave") return { ...base, eyes: "happy", mouth: "open", handR: [[15, 17, 18, 17][f % 4], [-31, -30, -28, -30][f % 4]], head: f % 2 };
  if (act === "look") return { ...base, turn: -0.4, head: f > 3 ? 1 : 0 };
  if (act === "lean") return { ...base, sit: 2, eyes: f < 5 ? "happy" : "shut", tip: 1.1, turn: 0.3, head: f > 3 ? 1 : 0, handL: [-5, -11], handR: [4, -11] };
  return { ...base, sit: 2, eyes: "happy", turn: 0.35, head: f > 3 ? 1 : 0, handR: [12, -9 + (f % 4 < 2 ? 0 : 1)] };
}
// Kade, next to her. Mostly he just enjoys the company.
function kadePose(act, f) {
  const base = { ...rest, sit: 1, footL: [-5.4, 4, 0], footR: [5.4, 4, 0], handL: [-6, -10], handR: [6, -10], head: f > 3 ? 1 : 0 };
  if (act === "lean") return { ...base, eyes: f < 5 ? "happy" : "shut", tip: -1.1, turn: -0.3, handL: [-14, -17] };
  if (act === "sip") return { ...base, eyes: "shut", handR: [6, -21], mug: 1 };
  if (act === "mug") return { ...base, turn: -0.35, handL: [-4, -13], handR: [4, -13], mug: 1 };
  if (act === "laugh") return { ...base, turn: -0.25, eyes: "happy", mouth: "open", head: f % 2 };
  if (act === "wave") return { ...base, eyes: "happy", mouth: "open", handR: [[15, 17, 18, 17][f % 4], [-31, -30, -28, -30][f % 4]], head: f % 2 };
  return { ...base, turn: -0.5, eyes: "happy" };
}
// He is either there when she gets home or he isn't; nobody pops in mid-scene.
let kadeHome = false,
  kadeWave = -1e4,
  kadeSays = null,
  homecomings = 0,
  sleptOn = "";
function comeHome() {
  homecomings++;
  kadeSays = null;
  // In their own place he is always there, unless he's covering at the stand.
  kadeHome = !onShift() && (!!save.moved || homecomings === 1 || !!noteToday() || (homecomings > 2 && Math.random() < 0.5));
  // Late in the evening the lights are out already, once a night.
  const night = lateNow() && dayKey(new Date().getHours() < 6 ? -1 : 0);
  if (night && night !== sleptOn) {
    setLights(false);
    dimAt -= 6000;
    sleptOn = night;
  } else if (!night) setLights(true);
}
// Where someone's middle is when they sit. The green couch in the flat stands on the
// floor and is deep: they sit back in it, knees over the edge and feet on the rug.
const seatY = (sit) => (!seated() ? 260 : atFlat() ? (sit === 2 ? 248 : 253) : sit === 2 ? 231 : 235);
const kekeSeat = () => (atFlat() && seated() ? -21 : kadeHome ? -11 : 3);
const kadeSeat = () => (atFlat() && seated() ? 7 : 17);
const betweenThem = () => (kekeSeat() + kadeSeat()) / 2;
const cosyLines = ["Best seat in the house.", "Movie or nap? Or both?", "Lulu took my spot again.", "Juice? I got you the good one.", "I’ll get the lights. In a minute.", "How was the stand today?", "Can we keep the avocado?", "You make the best coffee, you know."];
let cosyNext = Math.floor(Math.random() * cosyLines.length);
const pickOne = (list) => list[cosyNext++ % list.length];
function sitter(id, look, pose, x, blink) {
  const y = seatY(seated() ? pose.sit : 2);
  if (!seated()) pose.sit = 2;
  if (blink && pose.eyes === "open") pose.eyes = "shut";
  // Where the cushion gives under them
  if (atFlat() && seated()) {
    if (pose.sit === 1) for (const foot of ["footL", "footR"]) pose[foot] = [pose[foot][0] * 1.1, pose[foot][1] + 5, 0];
    pose.deep = true;
    sunkIn(x, pose.sit);
  } else oval(x, seated() ? 228 : y - 1, 12, seated() ? 2 : 3, "#1c141c66");
  litBy(x, () => stamp(id + pose.sit, x, y, [-28, -58, 56, 70], (m) => {
    pose.after = (n, p, by) => {
      if (pose.mug) n.next().slab(p.handR[0] - 7, p.handR[1] + by - 6, 7, 7, id[1] === "a" ? "#6f9fc0" : "#e8776a", { corner: 1, gloss: 1 }).dot(p.handR[0] - 6, p.handR[1] + by - 6, 5, 1, solid("#7a4531"));
      if (pose.juice) juiceBox(n, p.handR[0], p.handR[1] + by + 1);
      if (pose.book) n.next().slab(-8, by - 20, 8, 10, "#3f8f96", { corner: 0 }).slab(1, by - 20, 8, 10, "#3f8f96", { corner: 0 }).dot(0, by - 20, 1, 10, solid("#fff6e6"));
    };
    figure(m, look, pose);
  }));
}
let waveAt = -1e4;
function paintRoom(s, dt) {
  const now = performance.now(),
    flat = atFlat(),
    has = (i) => !flat && save.items.includes(i),
    lit = lampLit(),
    footer = floorLine;
  if (flat && !kadeHome && !onShift()) kadeHome = true;
  shadeNow = homeShade();
  paintMove(now);
  paintFrame();
  shadeNow = homeShade();
  if (!lampOn && !flat) ceilingStars(s);
  ceilingFan(dt, now);
  const full = shadeNow;
  shadeNow = "";
  if (has(9)) {
    const [x, y] = furnitureSpot[9],
      on = (Math.floor(s / 4) + signal) % 3,
      tone = ["#ff5a4a", "#ffc23c", "#5fd66a"][on],
      cy = y + [-40, -25, -10][on];
    glow(x, cy, 17, tone + "88");
    oval(x, cy, 4, 4, tone);
    r(x - 2, cy - 2, 2, 1, "#ffffff");
  }
  if (has(10) && lipsOn) {
    const [x, y] = furnitureSpot[10];
    glow(x, y - 5, 24, "#ff6f9a77");
    piece(10, x, y);
  }
  if (has(16)) {
    // The clock on the desk tells the real time.
    const [x, y] = furnitureSpot[16],
      d = new Date();
    const text = ((d.getHours() + 11) % 12) + 1 + ":" + String(d.getMinutes()).padStart(2, "0");
    c.save();
    c.translate(x + 3, y - 39);
    c.scale(0.5, 0.5);
    lettering(text, 0, 0, "#cfe6ff");
    c.restore();
  }
  if (lit) {
    const [x, y] = flat ? [75, 258] : furnitureSpot[0];
    if (!flat) glow(x, y - 78, 30, "#ffe9a866");
    for (let i = 0; i < 5; i++) {
      const k = (s * 0.05 + i / 5) % 1;
      c.globalAlpha = Math.sin(k * Math.PI) * 0.7;
      r(x + Math.sin(i * 4 + k * 5) * 26, y - 70 + k * 60, 1, 1, "#fff3c4");
      c.globalAlpha = 1;
    }
  }
  if (has(14)) {
    const [x, y] = furnitureSpot[14];
    for (let i = 0; i < 3; i++) {
      const k = (s * 0.3 + i / 3) % 1;
      c.globalAlpha = 0.45 * (1 - k);
      r(x - 7 + Math.sin(k * 6 + i) * 3, y - 62 - k * 16, 2, 2, "#ffffff");
      c.globalAlpha = 1;
    }
  }
  if (has(13) && Math.sin(s * 2.4) > 0.7) sparkle(furnitureSpot[13][0] - 4, furnitureSpot[13][1] - 9, "#fff6c8", 2);
  shadeNow = full;
  // Keke, and some evenings Kade beside her
  const f = Math.floor(s * 5) % 8,
    beat = Math.floor(s / 6),
    blink = s % 4.3 < 0.14,
    sipping = (act, off) => (act === "sip" && (s + off) % 6 > 3 ? "mug" : act),
    dim = dozing() ? "sleep" : yawning() ? "yawn" : "",
    stirred = now - stirAt < 1700,
    act = dim || (now - waveAt < 1500 ? "wave" : kadeHome && beat % 4 === 2 ? "lean" : sipping(["mug", "read", "sip", "pet", "juice", "look"][beat % 6], 0));
  const film = watching();
  if (dancing()) {
    // They're up; see below.
  } else if (film) {
    const frame3 = [f > 3, (s % 5 < 1.1) + "" + (s % 2.5 > 1.2), s % 31 < 0.9, f % 2].join();
    sitter(["kadesit", "film", frame3, (s + 2.4) % 5 < 1.1].join(), { ...lookOf(3), offDuty: true }, moviePose(true, f, s), kadeSeat(), s % 5.1 < 0.14);
    sitter(["kekesit", save.apron, "film", frame3].join(), { ...kekeLook(), offDuty: true }, moviePose(false, f, s), kekeSeat(), blink);
    popcorn(Math.round(betweenThem()), seatY(1) - 5);
  } else if (kadeHome) {
    const his = dim || (now - kadeWave < 1500 ? "wave" : beat % 4 === 2 ? "lean" : sipping(["look", "mug", "laugh", "sip", "look"][beat % 5], 2));
    sitter(["kadesit", his, f, dim && stirred, s % 5.1 < 0.14].join(), { ...lookOf(3), offDuty: true }, dim ? (dim === "yawn" ? yawnPose((f + 4) % 8) : sleepPose(-1, f, stirred)) : kadePose(his, f), kadeSeat(), !dim && s % 5.1 < 0.14);
  }
  if (!film && !dancing()) sitter(["kekesit", save.apron, act, f, blink, dim && stirred, kadeHome].join(), { ...kekeLook(), offDuty: true }, dim ? (dim === "yawn" ? yawnPose(f) : sleepPose(kadeHome ? 1 : -0.6, f, false)) : sitPose(act, f), kekeSeat(), !dim && blink);
  if (dim) blanket(s);
  if (dim === "sleep") {
    snores(s, kekeSeat() - 8, seatY(2) - 44, 0);
    if (kadeHome && !stirred) snores(s, kadeSeat() + 5, seatY(2) - 42, 0.5);
  }
  if (kadeHome && !dim && !film && !dancing() && beat % 4 === 2 && s % 6 > 2 && every("leanheart", 2600)) hearts(betweenThem() + 1, seatY(1) - 51, 1);
  if (kadeSays?.until > now) dancing() ? talkBubble(danceSpot()[0] + 8, danceSpot()[1] - 58, kadeSays.text) : talkBubble(kadeSeat(), seatY(1) - 57, kadeSays.text);
  // Lulu curls up beside her.
  lulu.hop = Math.max(0, lulu.hop - dt * 2.4);
  if (running(roomDog(), dt)) dog(chase.x, chase.y, s, lulu.face, "walk", lulu.stride);
  else dog(...roomDog(), s, -1, act === "pet" || (lulu.hop > 0 && !dim) ? "sit" : "nap");
  // The big floor fan, on tall screens.
  if (flat) flatLife(s);
  else if (footer > 300) {
    const x = -62, y = Math.min(332, Math.round(footer) - 8);
    stamp("floorfan", x, y, [-26, -56, 53, 60], (m) => {
      m.ball(0, -2, 14, 3, "#33303d", { gloss: 1 }).next().limb(0, -3, 1.6, 0, -14, 1.6, "#33303d").next().ball(0, -32, 22, 21, "#2b2832").next().ball(0, -32, 19.6, 18.6, "#575260");
    });
    for (let i = 0; i < 4; i++) {
      const a = s * (now < fanFast ? 26 : 9) + (i * tau) / 4;
      line(x, y - 32, x + Math.cos(a) * 15, y - 32 + Math.sin(a) * 14, "#8d8798", 4);
    }
    for (let k = 5; k < 20; k += 4) for (let i = 0; i < 40; i++) r(x + Math.cos((i / 40) * tau) * k * 1.05, y - 32 + Math.sin((i / 40) * tau) * k, 1, 1, "#26232c");
    oval(x, y - 32, 3, 3, "#3b3644");
  }
  if (dancing()) paintDance(s);
  if (film) {
    shadeNow = "";
    screenLight(s);
  }
}
// Five wooden blades seen almost edge-on, all of them above the lights.
let fanTurn = 0,
  fanSpeed = 1.5;
function ceilingFan(dt, now) {
  fanSpeed += ((now < fanFast ? 13 : 1.5) - fanSpeed) * Math.min(1, dt * 1.6);
  fanTurn += fanSpeed * dt;
  // Five blades alike: a fifth of a turn looks like none, and is painted only once.
  const hub = 30,
    step = Math.floor((((fanTurn / tau) * 5) % 1) * 48),
    blades = Array.from({ length: 5 }, (_, i) => ((i + step / 48) * tau) / 5).sort((a, b) => Math.sin(a) - Math.sin(b));
  r(-1, 0, 3, hub - 4, "#4a4038");
  const blade = (a) => {
    const far = Math.sin(a);
    for (let d = 8; d < 47; d++) {
      const wide = d < 13 ? 1 : 2 + Math.round(Math.abs(Math.cos(a)) * 0.6 + (far > 0 ? 0.6 : 0));
      const x = Math.round(Math.cos(a) * d),
        y = Math.round(hub + far * d * 0.13);
      r(x, y, 2, wide, d < 13 ? "#4a4038" : far < 0 ? "#6e5a48" : "#8a705a");
      if (d > 12) r(x, y, 2, 1, far < 0 ? "#816b56" : "#a88b70");
    }
  };
  const back = blades.filter((a) => Math.sin(a) <= 0),
    front = blades.filter((a) => Math.sin(a) > 0);
  cached("fanback" + step, 0, 0, [-49, hub - 8, 100, 18], () => back.forEach(blade));
  stamp("fanhub", 0, hub, [-10, -8, 21, 16], (m) => m.slab(-6, -5, 13, 9, "#5a4d42", { corner: 2, gloss: 1, round: 0.9 }));
  cached("fanfront" + step, 0, 0, [-49, hub - 8, 100, 18], () => front.forEach(blade));
  // At speed the blades smear into a disc.
  if (fanSpeed > 6) for (let j = -5; j <= 5; j++) {
    const w = Math.round(46 * Math.sqrt(1 - (j / 5.6) ** 2));
    c.globalAlpha = Math.min(0.3, (fanSpeed - 6) * 0.05);
    r(-w, hub + j, w * 2, 1, "#a08770");
    c.globalAlpha = 1;
  }
  stamp("fanlights", 0, hub + 4, [-20, -2, 41, 32], (m) => {
    m.slab(-3, 1, 7, 6, "#5a4d42", { corner: 1, gloss: 1 });
    for (const x of [-11, 0, 11]) m.next().limb(x * 0.3, 6, 1, x, 9, 1, "#5a4d42").next().limb(x, 10, 2.4, x * 1.1, 17, 4.4, "#efe9d8", { floor: 19 });
    m.dot(-3, 19, 1, 5, solid("#c9b98a")).dot(4, 19, 1, 4, solid("#c9b98a"));
  });
}
const roomDog = () => atFlat() ? (seated() ? [35, 246] : [44, 262]) : (kadeHome && !has(8) ? [44, 262] : has(8) ? [38, 272] : has(1) ? [30, couchY - 1] : [32, 262]);
// What a tap does. Every piece answers with a hop and its own sound.
function tapRoom(x, y) {
  const now = performance.now(),
    [cx, cy] = chase.on && chase.view ? [chase.x, chase.y] : roomDog();
  if (Math.abs(x - cx) < 14 && y > cy - 24 && y < cy + 6) {
    lulu.hop = 1;
    hearts(cx, cy - 16, 3);
    count("pets");
    sfx.pet();
    return buzz([8, 30, 8]);
  }
  if (dancing() && Math.abs(x - danceSpot()[0]) < 24 && y > danceSpot()[1] - 56 && y < danceSpot()[1] + 6) {
    hearts(danceSpot()[0], danceSpot()[1] - 50, 4);
    sfx.touch("sweet");
    return;
  }
  const top = seatY(1) - 46;
  if (watching() && Math.abs(x - betweenThem()) < 20 && y > top && y < top + 60) tossPopcorn(Math.round(betweenThem()), seatY(1) - 14);
  if (!dancing() && kadeHome && Math.abs(x - kadeSeat()) < 12 && y > top && y < top + 60) {
    kadeWave = stirAt = now;
    const text = noteToday() || pickOne(dozing() ? sleepyLines : watching() ? movieLines : cosyLines);
    if (!(kadeSays?.until > now + 400)) kadeSays = { text, until: now + readingTime(text) + 600 };
    sfx.touch("sweet");
    return buzz(6);
  }
  if (!dancing() && Math.abs(x - kekeSeat()) < 14 && y > top && y < top + 62) {
    waveAt = now;
    hearts(kekeSeat(), top - 2, 2);
    sfx.touch("sweet");
    return;
  }
  if (Math.abs(x) < 20 && y >= 42 && y < 68) {
    setLights(!lampOn);
    return sfx.latch();
  }
  if (y < roomTop && y > 24 && Math.abs(x) < 46) {
    fanFast = now + 4000;
    return sfx.whoosh();
  }
  if (atFlat()) return tapFlat(x, y);
  const hit = [...furnitureOrder].reverse().find((i) => {
    if (!has(i)) return false;
    const [px, py] = furnitureSpot[i],
      [l, t, w, h] = furnitureBox[i];
    return i !== 1 && x > px + l && x < px + l + w && y > py + t && y < py + t + h;
  });
  if (hit === undefined) {
    if (y > 256) dust(x, y, "#d8b8a0"), sfx.touch("pat");
    return;
  }
  if (hit !== 17 || !save.photos.length) movePiece(hit);
  const [px, py] = furnitureSpot[hit],
    [, bt, , bh] = furnitureBox[hit];
  if (hit === 0) setLights(!lampOn);
  else if (hit === 10) lipsOn = !lipsOn;
  else if (hit === 9) signal++;
  if ([0, 9, 10].includes(hit)) sfx.latch();
  else if (hit === 17) {
    nextFrame();
    hearts(px, py - 14, 3);
    sfx.touch("sweet");
  } else if (hit === 7 || hit === 8) {
    // A puff of fluff
    for (let i = 0; i < 5; i++) add("fleck", x + spread(6), y, { vx: spread(18), vy: -14 - Math.random() * 12, g: 22, drag: 1.4, life: 0.9, size: 1 + (i % 2), color: "#fff6ea" });
    sfx.touch("thud");
  } else if (hit === 5 || hit === 6) {
    // The little cars rev up
    for (let i = 0; i < 3; i++) add("puff", px - 12, py - 8, { vx: -12 - i * 5, vy: -5, life: 0.6, wait: i * 0.12, size: 1 });
    sfx.touch("toot");
  } else if (hit === 11) {
    startDance();
    sfx.touch("strum");
    for (let i = 0; i < 3; i++) add("note", px + 4 + i * 5, py - 24, { vx: spread(8), vy: -16, life: 1.2, wait: i * 0.14, color: ["#ffb3c0", "#ffe08a", "#a9dcff"][i] });
  } else if (hit === 13) {
    [[-10, -14], [2, -19], [11, -9], [-3, -8]].forEach(([a, b], i) => add("spark", px + a, py + b, { life: 0.6, wait: i * 0.1, color: "#fff6c8" }));
    sfx.touch("jingle");
  } else if (hit === 14) {
    for (let i = 0; i < 4; i++) add("puff", px - 7 + spread(2), py - 62, { vy: -12 - i * 3, life: 1, wait: i * 0.1, size: 1 });
    sfx.touch("puff");
  } else if (hit === 2 || hit === 3) sfx.touch("knock");
  else {
    if (hit !== 16) flutter("petal", ["#fff4e2", "#f2c39c"], px, py + bt + bh * 0.4, 2);
    sfx.touch(hit === 16 ? "click" : "tink");
  }
  buzz(6);
}
