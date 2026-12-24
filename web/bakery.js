// The bakery next door: a second counter, one swipe to the left. Brady minds the oven,
// Mikayla rolls and Gabby decorates, by the clock and without a break. The counting is in
// economy.js; what they learn adds to all sales.
const bakeryOpen = () => unlocked("bakery");
const atBakery = () => home === "bakery";
const bakers = ["brady", "mikayla", "gabby"],
  bakerSpots = [["brady", -23], ["mikayla", 18], ["gabby", 63]];

// ---- What comes out of the oven, about 16 by 14 pixels, standing on y = 0
const bakeArt = [
  (m) => { for (const [x, y] of [[-4, -3], [4, -3], [0, -7]]) m.next().ball(x, y, 4.4, 3.2, "#d99a52", { gloss: 1 }).dot(x - 2, y - 1, 1, 1, solid("#5a3427")).dot(x + 1, y - 2, 1, 1, solid("#5a3427")).dot(x + 1, y + 1, 1, 1, solid("#5a3427")); },
  (m) => m.slab(-5, -6, 10, 6, "#e8c79a", { corner: 1 }).dot(-3, -5, 1, 5, solid("#c99a64")).dot(0, -5, 1, 5, solid("#c99a64")).dot(3, -5, 1, 5, solid("#c99a64")).next().ball(0, -8, 6.6, 4.2, "#b9743f", { gloss: 1 }).dot(-3, -9, 2, 2, solid("#4a5fa8")).dot(2, -8, 2, 2, solid("#4a5fa8")).dot(0, -11, 2, 1, solid("#4a5fa8")),
  (m) => m.limb(-8, -2, 1.6, -4, -5, 3, "#d58a3c").limb(8, -2, 1.6, 4, -5, 3, "#d58a3c").next().ball(-3, -5, 3.4, 4, "#e8a24e", { gloss: 1 }).next().ball(3, -5, 3.4, 4, "#e8a24e", { gloss: 1 }).next().ball(0, -6, 3.2, 4.6, "#f0b45e", { gloss: 1 }),
  (m) => m.ball(0, -5, 7, 5, "#d9954e", { gloss: 1 }).next().ball(0, -6, 5, 3.4, "#8a4f2c").next().ball(0, -6, 3.2, 2.2, "#e3a862").dot(-5, -8, 5, 1, solid("#fff8ec")).dot(0, -9, 4, 1, solid("#fff8ec")).dot(3, -7, 3, 1, solid("#fff8ec")).dot(-4, -7, 1, 3, solid("#fff8ec")).dot(4, -6, 1, 3, solid("#fff8ec")),
  (m) => { for (const [x, y, color] of [[-4, 0, "#f59ab2"], [4, 0, "#9fd4a8"], [0, -6, "#c3a4ea"]]) m.next().ball(x, y - 1.4, 4, 1.8, color, { gloss: 1 }).next().ball(x, y - 3, 3.6, 1, "#fff6e6").next().ball(x, y - 5, 4, 2, color, { gloss: 1 }); },
  (m) => { m.slab(-7, -4, 14, 4, "#d9954e", { corner: 1 }).next().ball(0, -5, 7, 2.4, "#ffe9b0").next(); for (const [x, y, color] of [[-4, -6, "#e2504a"], [0, -7, "#6a78c8"], [4, -6, "#e2504a"], [-2, -8, "#8ac05a"], [2, -8, "#e2504a"]]) m.next().ball(x, y, 2, 1.9, color, { gloss: 1 }); },
  (m) => { m.slab(-7, -4, 14, 4, "#b9c0c6", { corner: 2 }).next().ball(0, -5, 8, 4, "#e0a052", { gloss: 1 }); for (let x = -5; x < 6; x += 3) m.dot(x, -8 + Math.abs(x) * 0.3, 1, 4, solid("#b0412f")); m.dot(-6, -5, 12, 1, solid("#f4c27c")).dot(-4, -7, 8, 1, solid("#f4c27c")); },
  (m) => m.slab(-8, -5, 16, 5, "#fff3e4", { corner: 1, gloss: 1 }).dot(-8, -5, 16, 1, solid("#f59ab2")).next().slab(-5, -10, 10, 5, "#ffd3de", { corner: 1, gloss: 1 }).dot(-5, -10, 10, 1, solid("#ffffff")).next().slab(-1, -14, 2, 4, "#8fc4ee", { corner: 0 }).dot(0, -16, 1, 2, solid("#ffb02e")).dot(-6, -3, 2, 1, solid("#8fc4ee")).dot(0, -3, 2, 1, solid("#ffce65")).dot(4, -3, 2, 1, solid("#9fd4a8")),
];
const toolArt = (m) => m.limb(-7, 0, 1.4, 7, -12, 1.4, "#a8683f").next().limb(-4, -2.6, 3, 4, -9.4, 3, "#e3b27a", { gloss: 1 });
const bakePicture = (i, known = true) => picture("bake" + i + known, [-10, -18, 21, 20], (m) => {
  (i === "tool" ? toolArt : bakeArt[i])(m);
  if (!known) for (const p of m.parts) p.color = p.kind === 3 ? 0 : "#c9a07c";
});

// ---- The room. Same building, warmer: tiles, brick and a wooden counter with a long
// glass case in it.
const bakeKey = () => save.bakery.lv.map((n) => (n ? 1 + (n >= 10) + (n >= 25) : 0)).join("") + save.bakery.tools;
function bakeryRoom() {
  const L = Math.ceil(W / 2),
    night = phase() === "night";
  seed = 311;
  // Beams under a pale ceiling
  for (let y = 0; y < 62; y++) r(-L, y, W + 2, 1, ["#6a4636", "#7a5340", "#855c47"][Math.min(2, Math.floor(y / 21 + (y % 2) * 0.4))]);
  for (let x = -L + 10; x < L; x += 38) box(x, -2, 9, 64, "#5a3a2e", "#3f2820"), r(x + 1, 0, 1, 60, "#8a6250");
  for (let i = 0; i < 6; i++) r(-L, 56 + i, W + 2, 1, "#2a1a16" + hex2(20 + i * 18));
  paintedWall(-L, W + 2, "#f3dcc2");
  // White tiles behind the bakers
  for (let y = 104; y < 176; y += 9) for (let x = -L - (((y - 104) / 9) & 1) * 7; x < L; x += 14) {
    const tone = rand();
    r(x, y, 13, 8, tone > 0.86 ? "#e4f0ee" : tone < 0.12 ? "#fff4ec" : "#f7f6f0");
    r(x, y, 13, 1, "#ffffff");
    r(x, y + 7, 13, 1, "#d9d3c8");
  }
  r(-L, 101, W + 2, 3, "#c9785e");
  r(-L, 101, W + 2, 1, "#e39a80");
  // The name, in the same hand as next door
  dropShadow(-8, 69, 93, 23, 3);
  box(-8, 69, 93, 23, "#2f3439", "#e2b36a");
  r(-6, 70, 89, 1, "#4d555c");
  c.save();
  c.translate(39, 74);
  c.scale(2, 2);
  lettering("BAKERY", 0, 0, "#ffe6a8");
  c.restore();
  brickOven(-54, 172);
  // Shelves fill up as they learn
  for (const [y, from] of [[116, 0], [140, 4]]) {
    wallShelf(2, y, 86);
    for (let k = 0; k < 4; k++) {
      const i = from + k, n = save.bakery.lv[i];
      if (n) stamp("bakeshelf" + i, 13 + k * 21, y - 1, [-11, -18, 23, 20], bakeArt[i]);
      else stamp("jar" + (i % 3), 13 + k * 21, y - 1, [-6, -14, 13, 16], (m) => m.slab(-4, -9, 9, 9, ["#f4ead8", "#e3cfae", "#d8b98c"][i % 3], { gloss: 1, round: 0.8 }).next().slab(-4, -12, 9, 3, "#a8683f", { corner: 1 }));
    }
  }
  tiledFloor(L, night);
  // The counter: painted wood round a case of glass
  const wood = "#d98f86";
  for (let i = 0; i < 6; i++) r(-90 + i * 2, 208 + i, 181 - i * 4, 1, "#3a231a50");
  box(-88, barTop, 177, 38, wood, shade(wood, 0));
  for (let x = -87; x < 88; x += 8) r(x, barTop + 6, 1, 31, shade(wood, 1)), r(x + 1, barTop + 6, 1, 31, shade(wood, 4));
  box(-83, barTop + 11, 167, 23, "#4a3a3c", "#6b4a3c");
  for (let y = 0; y < 21; y++) r(-82, barTop + 12 + y, 165, 1, ["#ffe9c4", "#ffe2b4", "#f8d6a4", "#eec892"][Math.floor(y / 5.4)]);
  r(-82, barTop + 30, 165, 3, "#c9b9a4");
  r(-82, barTop + 30, 165, 1, "#fff6e6");
  bakes.forEach((_, i) => {
    const x = -72 + i * 20.6,
      n = save.bakery.lv[i];
    if (!n) return void lettering("?", x, barTop + 19, "#c49a68");
    // A tray holds more as they get better at it.
    if (n >= 25) stamp("bakecase" + i, x + 4, barTop + 28, [-11, -18, 23, 20], bakeArt[i]);
    if (n >= 10) stamp("bakecase" + i, x - 3, barTop + 29, [-11, -18, 23, 20], bakeArt[i]);
    stamp("bakecase" + i, x + (n >= 10 ? 2 : 0), barTop + 30, [-11, -18, 23, 20], bakeArt[i]);
  });
  for (let i = 1; i < 8; i++) r(Math.round(-82 + i * 20.6), barTop + 12, 1, 21, "#8a6a58");
  for (const x of [-70, -14, 48]) line(x, barTop + 31, x + 14, barTop + 13, "#ffffff48", 2);
  r(-82, barTop + 12, 165, 1, "#ffffffa0");
  box(-91, barTop - 1, 183, 11, save.bakery.tools ? "#e9e4dc" : "#c79a68", "#8a6250");
  (save.bakery.tools ? ["#d9d3ca", "#e4dfd6", "#ece8e0", "#f4f1ea", "#f8f6f1", "#fffdf8"] : ["#b98350", "#c48f5c", "#cc9a68", "#d4a474", "#dcae80", "#e6bc90"]).forEach((tone, i) => r(-90, barTop + i, 181, 1, tone));
  r(-90, barTop + 6, 181, 1, "#ffffff");
  r(-90, barTop + 7, 181, 2, save.bakery.tools ? "#c9c2b6" : "#a06c43");
  // Flour sacks and a basket of baguettes
  stamp("flour", -L + 14, 256, [-16, -34, 33, 37], (m) => {
    m.slab(-13, -20, 17, 20, "#e9d6b4", { corner: 4, round: 0.8 }).next().slab(-1, -25, 15, 25, "#f4e6c8", { corner: 4, round: 0.8 }).next().ball(6, -27, 4, 3, "#f4e6c8").dot(3, -25, 7, 1, solid("#b98a5a"));
    m.dot(3, -15, 7, 1, solid("#c9785e")).dot(4, -12, 5, 1, solid("#c9785e")).dot(-10, -11, 7, 1, solid("#a8845a"));
  });
  stamp("baguettes", L - 15, 260, [-14, -46, 29, 49], (m) => {
    for (const [x, y, t] of [[-5, -36, -3], [0, -42, 1], [6, -38, 4]]) m.next().limb(x, -8, 3, x + t, y, 2.6, "#dba055", { gloss: 1 }).dot(x + t * 0.4 - 1, y + 9, 3, 1, solid("#f6d29a")).dot(x + t * 0.3 - 1, y + 15, 3, 1, solid("#f6d29a"));
    m.next().slab(-11, -18, 23, 18, "#b98350", { corner: 3, round: 0.8 });
    for (let y = -16; y < -1; y += 4) for (let x = -10; x < 11; x += 4) m.dot(x + ((y / 4) & 1) * 2, y, 2, 1, solid("#8f5f38"));
    m.next().slab(-12, -20, 25, 3, "#cf9a62", { corner: 1 });
  });
  oval(-14, 246, 36, 9, "#5a342a30");
  oval(-14, 244, 36, 9, "#c9574c");
  oval(-14, 244, 32, 7, "#f1d9b4");
  oval(-14, 244, 28, 6, "#c9574c");
  teaTable(-L + 40, 326);
  if (night) {
    c.save();
    c.globalCompositeOperation = "multiply";
    r(-L, 0, W + 2, H, "#c4aec8");
    c.restore();
  }
  for (const x of [-20, 24, 66]) stamp("bakelamp", x, 50, [-11, -52, 23, 62], (m) => m.dot(0, -50, 1, 42, solid("#3f2820")).ball(0, 1, 3, 3, "#ffe9a0", { gloss: 1 }).next().ball(0, 0, 9, 8, "#c9574c", { floor: -1, gloss: 1 }).slab(-9, -2, 19, 2, "#e07a6a").next().slab(-1, -10, 3, 4, "#8a5f35")), glow(x, 54, 34, phase() === "day" ? "#ffd78a50" : "#ffc968a0");
}
function tiledFloor(L, night) {
  const tones = night ? ["#a08a84", "#927268"] : ["#eddcc8", "#dfb6a2"];
  for (let y = 186; y < H; y++) {
    const row = Math.floor(Math.sqrt((y - 180) * 3.4) * 0.92);
    for (let x = -L; x < L; x++) {
      const tone = tones[(Math.floor((x + 400) / 17) + row) & 1],
        seam = (x + 400) % 17 === 0;
      r(x, y, 1, 1, seam ? shade(tone, 2) : noise(x / 5, y / 3) > 0.84 ? shade(tone, 4) : tone);
    }
  }
}
// Two stools and a cloth, for whoever stays
function teaTable(x, y) {
  oval(x, y + 1, 34, 7, "#5a342a38");
  for (const k of [-27, 27]) stamp("bakestool", x + k, y + 1, [-10, -20, 21, 23], (m) => m.limb(-5, -13, 1.3, -7, -1, 1.2, "#8a5f3c").limb(5, -13, 1.3, 7, -1, 1.2, "#8a5f3c").limb(0, -13, 1.3, 0, 0, 1.2, "#8a5f3c").next().ball(0, -14, 8, 3, "#c9574c", { gloss: 0.5 }));
  stamp("teatable", x, y, [-24, -52, 49, 56], (m) => {
    m.limb(0, -24, 2.4, 0, -3, 2.2, "#8a5f3c").limb(-9, 0, 1.6, 0, -5, 1.6, "#8a5f3c").limb(9, 0, 1.6, 0, -5, 1.6, "#8a5f3c").next();
    m.slab(-20, -25, 41, 10, "#fff6ea", { corner: 4, round: 0.6 });
    for (let i = -18; i < 19; i += 6) m.dot(i, -21, 3, 6, solid("#e79a8e"));
    m.next().ball(0, -26, 21, 5, "#fffaf0");
    // A jug of flowers, a cup and half a cookie
    m.next().slab(-13, -36, 8, 10, "#8fc4d8", { corner: 2, gloss: 1 }).next();
    for (const [a, b, color] of [[-13, -42, "#ff9a99"], [-8, -45, "#ffce65"], [-4, -41, "#ff9a99"]]) m.limb(-9, -36, 0.7, a, b, 0.7, "#5a8a52").next().ball(a, b, 3, 2.7, color, { gloss: 1 }).dot(a, b, 1, 1, solid("#fff6d8"));
    m.next().ball(6, -27, 6, 1.8, "#e9edf0").next().slab(3, -33, 7, 6, "#ffffff", { corner: 2, gloss: 1 }).next().ball(6, -33, 3, 1, "#7a4531").next().ball(15, -28, 2.6, 1.6, "#d99a52");
  });
}
// Brick, with a door you can see the fire through. The stone one is bigger.
function brickOven(x, y) {
  const wide = save.bakery.tools >= 2 ? 34 : 29,
    tall = save.bakery.tools >= 5 ? 92 : 82,
    stone = save.bakery.tools >= 5;
  dropShadow(x - wide, y - tall + 14, wide * 2, tall - 14, 4);
  for (let j = 0; j < tall; j++) {
    const half = Math.round(j < 24 ? wide * Math.sqrt(1 - ((24 - j) / 24) ** 2 * 0.86) : wide);
    for (let i = -half; i <= half; i++) {
      const row = Math.floor(j / 5), seam = j % 5 === 4 || (i + 60 + (row & 1) * 5) % 10 === 0,
        n = noise(Math.floor((i + 60 + (row & 1) * 5) / 10) * 3.1, row * 2.3);
      r(x + i, y - tall + j, 1, 1, seam ? (stone ? "#9a9288" : "#e0b08c") : stone ? ["#c9c2b6", "#bab2a4", "#d6d0c4"][Math.floor(n * 2.99)] : ["#b8604a", "#c97458", "#a85242"][Math.floor(n * 2.99)]);
    }
    r(x - half - 1, y - tall + j, 1, 1, "#5a2f28");
    r(x + half + 1, y - tall + j, 1, 1, "#5a2f28");
  }
  // The chimney goes up through the ceiling.
  for (let j = 0; j < y - tall + 4; j++) r(x - 11, j, 23, 1, j % 5 === 4 ? (stone ? "#9a9288" : "#d9a684") : stone ? "#bab2a4" : j % 10 < 5 ? "#b8604a" : "#b05844"), r(x - 12, j, 1, 1, "#5a2f28"), r(x + 12, j, 1, 1, "#5a2f28");
  // The mouth
  for (let j = 0; j < 27; j++) {
    const half = Math.round(j < 14 ? 19 * Math.sqrt(1 - ((14 - j) / 14) ** 2) : 19);
    r(x - half - 3, y - 62 + j, half * 2 + 7, 1, stone ? "#8a8276" : "#e6c09a");
    r(x - half, y - 60 + j, half * 2 + 1, 1, "#33201e");
  }
  r(x - 23, y - 34, 47, 4, "#8d979d");
  r(x - 23, y - 34, 47, 1, "#d5dcdf");
}

// ---- Everything that moves there
const bakePulse = { at: -1e9, combo: 0, taps: 0 };
const bakeDog = () => [-14, 244];
function paintBakery(s, dt) {
  const now = performance.now();
  ovenFire(-54, 172, s);
  c.save();
  c.beginPath();
  c.rect(-W, 60, W * 2, barTop - 58);
  c.clip();
  for (const [who, x] of bakerSpots) baker(who, x, s);
  c.restore();
  // Dough, bowl and the cake they're working on stand on the counter.
  doughOn(s);
  shopper(s, dt);
  if (running(bakeDog(), dt)) dog(chase.x, chase.y, s, lulu.face, "walk", lulu.stride);
  else dog(...bakeDog(), s, s % 14 < 7 ? 1 : -1, "sit");
  if (now - bakePulse.at > 500) bakePulse.combo = 0;
}
function ovenFire(x, y, s) {
  const lit = 0.75 + Math.sin(s * 7) * 0.1 + Math.sin(s * 11.3) * 0.07;
  for (let i = 0; i < 9; i++) {
    const h = 6 + 4 * Math.sin(s * (5 + (i % 3)) + i * 1.9);
    for (const [tone, k, w] of [["#e2562e", 1, 4], ["#ff9a3c", 0.68, 3], ["#ffe08a", 0.36, 2]]) r(x - 15 + i * 3.6 - w / 2, y - 34 - h * k, w, h * k, tone);
  }
  glow(x, y - 42, 34, "#ff9a40" + hex2(110 * lit));
  // Two trays go in and out by turns.
  const at = save.bakery.lv.findLastIndex((n) => n > 0);
  if (at >= 0) stamp("bakecase" + (at - (Math.floor(s / 7) % Math.min(3, at + 1))), x, y - 35, [-11, -18, 23, 20], bakeArt[at - (Math.floor(s / 7) % Math.min(3, at + 1))]);
}
function baker(id, x, s) {
  const { look } = crew.find((w) => w.id === id),
    f = Math.floor(s * 6 + x) % 8,
    a = (f / 8) * tau,
    cheer = performance.now() - bakePulse.at < 260,
    rest_ = (s + x) % 13 > 10,
    blink = (s + x * 0.1) % 4.1 < 0.14;
  let pose;
  if (id === "brady") pose = { turn: 0.24, eyes: rest_ ? "open" : "down", handL: [-4, -19], handR: [10, -20 + Math.sin(a)], after: (m) => m.next().limb(12, -14, 1.1, -19 + Math.cos(a) * 2, -31, 1.1, "#b98350").next().slab(-30 + Math.cos(a) * 2, -35, 12, 3, "#d9b07a", { corner: 1 }) };
  else if (id === "mikayla") pose = { eyes: rest_ ? "happy" : "down", bob: f % 4 === 1 ? 1 : 0, handL: [-9, -17 + Math.sin(a) * 1.6], handR: [9, -17 + Math.sin(a) * 1.6] };
  else pose = { turn: -0.2, eyes: rest_ ? "happy" : "down", head: f % 4 === 2 ? 1 : 0, handL: [-9, -16], handR: [3 + Math.cos(a) * 3, -22 + Math.sin(a)], after: (m, p) => m.next().limb(p.handR[0] + 1, p.handR[1] - 5, 3, p.handR[0] - 2, p.handR[1] + 2, 0.8, "#fff6e6").dot(p.handR[0] - 1, p.handR[1] - 7, 4, 1, solid("#f59ab2")) };
  if (cheer) pose = { ...pose, mouth: "open", eyes: "happy" };
  if (blink && (pose.eyes || "open") === "open") pose.eyes = "shut";
  litBy(x, () => stamp(["baker", id, f, rest_, cheer, blink].join(), x, barTop + 12 + hopOf(id), [-34, -64, 66, 66], (m) => figure(m, look, { ...rest, mouth: "smile", ...pose })));
}
function doughOn(s) {
  const f = Math.floor(s * 6 + 2) % 8,
    roll = Math.sin((f / 8) * tau) * 1.6,
    y = barTop + 3;
  setDown(18, y, 26);
  stamp(["dough", f].join(), 18, y, [-19, -10, 39, 13], (m) => m.ball(0, -1, 13 + Math.abs(roll), 2.4, "#f6e2bc", { gloss: 1 }).next().limb(-9, -4 + roll * 0.7, 2.2, 9, -4 + roll * 0.7, 2.2, "#c98f58", { gloss: 1 }).next().limb(-14, -4 + roll * 0.7, 1, 14, -4 + roll * 0.7, 1, "#8f5f38"));
  setDown(53, y, 17);
  stamp("workcake" + (Math.floor(s / 9) % 3), 53, y, [-12, -18, 25, 20], (m) => m.slab(-10, -2, 21, 2, "#c9ced6", { corner: 0 }).next().slab(-8, -9, 17, 7, ["#ffd3de", "#fff3e4", "#c9ecd8"][Math.floor(s / 9) % 3], { corner: 2, gloss: 1 }).dot(-8, -9, 17, 1, solid("#ffffff")).dot(-6, -10, 2, 2, solid("#e2504a")).dot(-1, -10, 2, 2, solid("#e2504a")));
  setDown(-72, y, 14);
  stamp("mixbowl", -72, y, [-10, -16, 21, 18], (m) => m.limb(3, -7, 1, 8, -14, 0.9, "#b98350").next().ball(0, -5, 8, 6, "#8fc4d8", { floor: 5, gloss: 1 }).next().ball(0, -8, 7.4, 1.8, "#fff0cf"));
  // Something warm on the way up from the oven
  for (let i = 0; i < 3; i++) {
    const k = (s * 0.35 + i / 3) % 1;
    c.globalAlpha = 0.4 * Math.sin(k * Math.PI);
    r(-62 + i * 8 + Math.sin(k * 6 + i) * 2, 108 - k * 16, 1, 4, "#ffffff");
    c.globalAlpha = 1;
  }
}

// ---- Somebody picking something out. Never one who stands in line next door.
const browsing = { id: -1, x: 0, step: 0, wait: 0, treat: "", out: false };
const browser = () => (browsing.id >= 0 ? [browsing.id] : []);
function shopper(s, dt) {
  const b = browsing,
    edge = W / 2 + 20;
  if (b.id < 0) {
    b.greeted = false;
    b.cheer = -1e9;
    if ((b.wait -= dt) > 0) return;
    const free = Object.keys(save.visits).map(Number).filter((id) => !retired(id) && ![3, 42].includes(id) && id !== driving() && couples[id] === undefined && !kidsOf(id).length && ![...waiting, ...leaving].some((p) => p.id === id));
    if (!free.length) return void (b.wait = 5);
    Object.assign(b, { id: free[Math.floor(Math.random() * free.length)], x: edge, step: 0, wait: 6 + Math.random() * 5, out: false });
  }
  const goal = b.out ? edge : 34,
    d = goal - b.x,
    go = Math.min(Math.abs(d), dt * 26);
  if (cheering(b)) return guest(b.id, b.x, 258, "happy", Math.max(0, performance.now() - b.cheer) / 700, { seconds: s, treat: b.out ? "cookie" : "", holding: b.out ? "Black Coffee" : null });
  if (go > 0.01) {
    b.x += Math.sign(d) * go;
    b.step += go / 26;
    guest(b.id, b.x, 258, "walk", b.step, { seconds: s, way: Math.sign(d), treat: b.out ? "cookie" : "", holding: b.out ? "Black Coffee" : null });
    return;
  }
  if (b.out) return void Object.assign(b, { id: -1, wait: 5 + Math.random() * 6 });
  guest(b.id, b.x, 258, "idle", s, { seconds: s });
  if ((b.wait -= dt) > 0) return;
  b.out = true;
  if (!slide) hearts(b.x, 205, 3);
}

// ---- Your own two hands. Every tap bakes a little, holding too.
function bakeOnce(x, y) {
  count("taps");
  tapRate(1);
  gainTreats(bakeTap());
  bakePulse.at = performance.now();
  const known = Math.max(0, save.bakery.lv.findLastIndex((n) => n > 0));
  if (++bakePulse.taps % 4 === 0 && bits.length < 50) add("treat", x, y - 6, { vx: spread(40), vy: -90 - Math.random() * 40, g: 230, life: 0.9, kindOf: Math.floor(Math.random() * (known + 1)) });
  for (let i = 0; i < 4; i++) add("fleck", x + spread(8), y + spread(5), { vx: spread(50), vy: -30 - Math.random() * 40, g: 120, life: 0.45, size: 1 + (i & 1), color: ["#fffdf6", "#f6e2bc", "#ffe9c4"][i % 3] });
}
function tapBakery(x, y) {
  const now = performance.now();
  comboAt = now;
  if (Math.abs(x - bakeDog()[0]) < 15 && Math.abs(y - 232) < 16) petDog();
  // Whoever is there notices, as at the stand. Tapping on and on in one place is only baking.
  const again = lastTaps.some((p) => now - p[2] < 700 && Math.hypot(p[0] - x, p[1] - y) < 26);
  lastTaps = [...lastTaps.filter((p) => now - p[2] < 700), [x, y, now]];
  if (!again) {
    const who = bakerSpots.find(([, at]) => Math.abs(x - at) < 14 && y > barTop - 46 && y < barTop + 2);
    if (browsing.id >= 0 && Math.abs(x - browsing.x) < 17 && y > 198 && y < 272) sayHello(browsing);
    else if (who) nudge(who[0]), noticed(who[1], barTop - 24, 3), sfx.pop();
  }
  bakeOnce(x, y);
  if (now - (bakePulse.said || 0) > 160) (bakePulse.said = now), sfx.tap(++bakePulse.combo);
  buzz(tapBuzz);
}

// ---- The bar at the top and the buttons
const treatsBox = node("<b>0</b><small></small><i></i>", "counter");
treatsBox.id = "treats";
document.querySelector("header").prepend(treatsBox);
treatsBox.insertAdjacentHTML("afterbegin", icon("bakery"));
const bakeryTab = button("", () => {
  goHome("bakery");
  if (!stat("bakeswipes")) notice("You can swipe left to get here, and right to go back"), count("bakeswipes");
}, "");
bakeryTab.id = "next-door";
bakeryTab.hidden = true;
bakeryTab.setAttribute("aria-label", "The bakery");
bakeryTab.innerHTML = icon("bakery") + "<i hidden></i>";
document.querySelector("#side").append(bakeryTab);
const amountOf = (n) => (n < 1000 ? (n < 10 && n % 1 ? n.toFixed(1) : String(Math.floor(n))) : short(n));
let bakeNext = null,
  bakeShown = "",
  bakeAt = 0;
const priceOf = (i) => (i === "tool" ? bakeTools[save.bakery.tools][1] : bakeCost(i));
const nameOfBake = (i) => (i === "tool" ? bakeTools[save.bakery.tools][0] : bakes[i][0]);
function bakeGives(i) {
  if (i === "tool") {
    const [, , kind, by] = bakeTools[save.bakery.tools];
    return (kind === "all" ? "Everything bakes ×" : "Your taps bake ×") + by;
  }
  const lv = save.bakery.lv[i];
  return !lv ? "Something new! All sales +5%" : (lv + 1) % 10 === 0 ? "All sales +5%" : "+" + amountOf((bakeSpeed(i, lv + 1) - bakeSpeed(i, lv)) * 60) + "/min";
}
function chooseBake() {
  const stale = bakeNext === "tool" ? !bakeTools[save.bakery.tools] : bakeNext === null || save.bakery.lv[bakeNext] >= bakeMost;
  if (!stale && (save.bakery.n >= priceOf(bakeNext) || performance.now() - bakeAt < 6000)) return;
  bakeAt = performance.now();
  bakeNext = nextBake();
}
// True as long as it can go on.
function buyInBakery(i, quiet) {
  const fresh_ = i !== "tool" && !save.bakery.lv[i],
    more = bakeryMult();
  if (!(i === "tool" ? buyTool() : buyBake(i))) return sfx.no(), false;
  const held = isBuying();
  if (!held) sfx.buy(i === "tool" ? 6 : i), buzz(8);
  if (atBakery() && !held) for (let k = 0; k < 5; k++) add("spark", i === "tool" ? spread(50) : -72 + i * 20.6 + spread(8), 196 + spread(6), { vy: -26, life: 0.6, color: "#ffe9a0" });
  if (fresh_ || i === "tool") celebrate(fresh_ ? bakes[i][0] + "! +2 ★" : bakeTools[save.bakery.tools - 1][0] + "!");
  else if (bakeryMult() > more) pop("All sales +5%", 0, 120, "#ffe45e");
  bakeAt = 0;
  bakeNext = null;
  if (!held) hudNow();
  if (!quiet) persist();
  return !fresh_ && i !== "tool";
}
function bakeryDock(f) {
  const next = greenButton("bake-next");
  const all = button(icon("bakery") + "<span>All bakes</span>", () => openPanel("Bakery"), "action rose");
  all.setAttribute("aria-label", "All bakes");
  const row = node("", "actions two");
  row.append(next, all);
  f.append(row);
  bakeShown = "";
  document.documentElement.style.setProperty("--dock", f.offsetHeight + "px");
}
function bakeryHud() {
  setText($("#treats b"), amountOf(save.bakery.n));
  setText($("#treats small"), bakeRate() ? amountOf(bakeRate() * 60) + "/min" : "Tap to bake");
  setText($("#treats i"), "+" + amountOf(bakeTap()) + " a tap");
  const el = $("#bake-next");
  if (!el) return;
  chooseBake();
  el.hidden = bakeNext === null;
  if (bakeNext === null) return;
  const cost = priceOf(bakeNext),
    lv = bakeNext === "tool" ? 0 : save.bakery.lv[bakeNext],
    id = bakeNext + "/" + save.bakery.tools + "/" + lv;
  if (id !== bakeShown) {
    const same = bakeShown.split("/")[0] === String(bakeNext) && lv > 1;
    bakeShown = id;
    if (same) setText(el.querySelector(".tile em"), "lv " + (lv + 1));
    else rollNext(el, bakePicture(bakeNext) + (lv ? "<em>lv " + (lv + 1) + "</em>" : ""));
    setText(el.querySelector("b"), nameOfBake(bakeNext));
    setText(el.querySelector("span em"), bakeGives(bakeNext).replace("Something new! ", "").replace("Everything bakes", "Baking").replace("Your taps bake", "Taps"));
    el.setAttribute("aria-label", "Next up: " + nameOfBake(bakeNext));
  }
  setText(el.querySelector("strong"), amountOf(cost));
  el.disabled = save.bakery.n < cost && buying?.id !== "bake-next";
  fill(el, save.bakery.n, cost);
}
// Whether the tab next to the stand shows a dot
const bakeryCalls = () => {
  const i = nextBake();
  return i !== null && save.bakery.n >= priceOf(i) * (i === "tool" || !save.bakery.lv[i] ? 1 : 4);
};
sheets.Bakery = (list) => {
  list.append(node("", "empty"));
  const top = list.lastChild;
  checks.push(() => {
    const text = "The bakery adds <b>+" + Math.round((bakeryMult() - 1) * 100) + "%</b> to all sales, in every town.";
    if (top.innerHTML !== text) top.innerHTML = text;
  });
  const shop = (i, name) => {
    const row = node('<div class="tile">' + bakePicture(i) + (i === "tool" ? "" : "<em></em>") + "</div><div><b>" + name + "</b><small></small>" + (i === "tool" ? "" : '<div class="bar"><i></i><span></span></div>') + "</div>", "row"),
      b = repeatable(button("", () => {}, "buy"), (held) => {
        if (i !== "tool" && save.bakery.lv[i] >= bakeMost) return false;
        const was = shape(),
          on = buyInBakery(i, held);
        if (panel && shape() !== was) reopen();
        return on;
      });
    b.setAttribute("aria-label", "Bake " + name);
    row.append(b);
    list.append(row);
    checks.push(() => {
      if (i === "tool") setText(row.querySelector("small"), bakeGives(i));
      else {
        const lv = save.bakery.lv[i],
          next = Math.min(bakeMost, (Math.floor(lv / 10) + 1) * 10);
        setText(row.querySelector("em"), String(lv));
        setText(row.querySelector("small"), lv ? amountOf(bakeSpeed(i) * 60) + "/min · all sales +" + Math.round(bakeBonus(i) * 100) + "%" : "Something new! All sales +5%");
        row.querySelector(".bar i").style.width = (lv >= bakeMost ? 100 : (lv % 10) * 10) + "%";
        setText(row.querySelector(".bar span"), lv >= bakeMost ? "Perfect" : "+5% at level " + next);
      }
      const most = i !== "tool" && save.bakery.lv[i] >= bakeMost,
        cost = most ? 0 : priceOf(i);
      setText(b, most ? "Max" : amountOf(cost));
      b.disabled = most || save.bakery.n < cost;
      if (!most) fill(b, save.bakery.n, cost);
    });
  };
  if (bakeTools[save.bakery.tools]) shop("tool", bakeTools[save.bakery.tools][0]);
  bakes.forEach(([name], i) => bakeSeen(i) && shop(i, name));
  const left = bakes.filter((_, i) => !bakeSeen(i)).length;
  if (left) list.append(node('<div class="tile">' + bakePicture(bakes.length - left, false) + "</div><div><b>???</b><small>" + left + " more to learn</small></div>", "row locked"));
};
const shape = () => save.bakery.tools + "/" + save.bakery.lv.filter(Boolean).length;
