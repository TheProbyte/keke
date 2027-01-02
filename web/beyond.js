// The second half of the towns in yonder.js: the valley, the trail, and then up and away.

// ================ Downtown Fresno
function palm(x, y, h, lean2 = 0) {
  windStamp(["palm", h, lean2].join(), x, y, [-26 + Math.min(0, lean2), -h - 18, 54 + Math.abs(lean2), h + 22], (m) => {
    for (let i = 0; i < h / 4; i++) { const k = i / (h / 4), X = lean2 * k * k; m.slab(X - 1.6 + k * 0.5, -i * 4 - 4, 4 - k, 4, i % 2 ? "#a8805c" : "#8f6a4c", { corner: 0, round: 0.8 }); }
    for (let i = 0; i < 9; i++) { const a = -Math.PI * (i / 8) * 1.24 + 0.38, X = lean2, Y = -h; if (i % 3 === 0) m.next(); for (let j = 0; j < 6; j++) m.limb(X + Math.cos(a) * j * 3.4, Y + Math.sin(a) * j * 2.4 + j * j * 0.24, 2 - j * 0.2, X + Math.cos(a) * (j + 1) * 3.4, Y + Math.sin(a) * (j + 1) * 2.4 + (j + 1) ** 2 * 0.24, 1.8 - j * 0.22, ["#4f8f52", "#6aa858", "#8cc060"][i % 3]); }
  }, undefined, 2, 150);
}
function oldWaterTower(x, y, night, dusk) {
  // Round, brick, with a hat on: it hasn't held water for a very long time
  stamp("fresnotower", x, y, [-26, -124, 53, 128], (m) => {
    const wall = "#e4cba4", roof = "#9a4f3c";
    m.slab(-15, -76, 31, 76, wall, { corner: 0, round: 0.95 });
    for (let i = 0; i < 60; i++) m.dot(-13 + ((i * 11) % 26), -74 + ((i * 17) % 72), 3, 1, solid(i % 2 ? "#cfae84" : "#f0dcba"));
    for (const [a, b] of [[-7, -62], [6, -62], [-7, -40], [6, -40], [-7, -18]]) m.next().slab(a - 2, b - 5, 5, 9, "#6a4a44", { corner: 1, round: 0 }).dot(a - 1, b - 4, 3, 7, solid("#8fb8c4"));
    m.next().slab(3, -14, 8, 14, "#6a4a44", { corner: 2, round: 0.2 });
    m.next().slab(-19, -84, 39, 9, "#f0dcba", { corner: 1, round: 0.9 }); for (let i = 0; i < 9; i++) m.dot(-17 + i * 4.2, -77, 2, 3, solid("#a8805c"));
    m.next(); for (let i = 0; i < 26; i++) { const w = 2 + i * 0.72; m.slab(-w, -110 + i, w * 2 + 1, 1, i % 4 === 3 ? shade(roof, 2) : roof, { corner: 0, round: 0.8 }); }
    for (const e of [-9, 9]) m.next().slab(e - 2, -95, 5, 7, "#f0dcba", { corner: 1 }).dot(e - 1, -93, 3, 4, solid("#6a4a44"));
    m.next().slab(-3, -116, 7, 7, "#f0dcba", { corner: 0, round: 0.9 }).next().ball(0, -117, 4, 2.6, roof).limb(0, -118, 0.7, 0, -123, 0.5, "#6a4a44");
  }, { grain: 0.05 });
  if (night || dusk) lights.push(() => { for (const [a, b] of [[-7, -62], [6, -62], [-7, -40], [6, -40], [-7, -18]]) glow(x + a, y + b, 8, "#ffcf7a90"), r(x + a - 1, y + b - 4, 3, 7, "#ffe6a0"); glow(x, y - 88, 26, "#ffc87a70"); });
}
function towerTheatre(x, y, lit) {
  stamp("towertheatre", x, y, [-40, -136, 78, 140], (m) => {
    const wall = "#f2dcc0";
    m.slab(-34, -52, 68, 52, wall, { corner: 2, round: 0.3 }); for (let i = 0; i < 3; i++) m.dot(-34, -46 + i * 4, 68, 1, solid("#d88a70"));
    // The tower that gave the whole neighborhood its name
    for (const [w, top, h] of [[9, -92, 42], [6.5, -108, 18], [4, -120, 14]]) { m.next().slab(-w, top, w * 2 + 1, h, wall, { corner: 2, round: 0.6, gloss: 1 }); for (const e of [-1, 0, 1]) m.dot(e * w * 0.55, top + 3, 1, h - 5, solid("#d88a70")); }
    m.next().ball(0, -124, 3.6, 3.6, "#8fe0d8", { gloss: 1 }).limb(0, -127, 0.6, 0, -134, 0.4, "#8a7a80");
    // Marquee
    m.next().slab(-37, -30, 74, 13, "#c8413a", { corner: 4, round: 0.4 }).next().slab(-33, -28, 66, 9, "#fff8e4", { corner: 2, round: 0 });
    m.next().slab(-20, -16, 41, 16, "#5a3a44", { corner: 0, round: 0 }); for (const a of [-16, -6, 4, 14]) m.dot(a, -14, 5, 14, solid("#8fc4cc"));
    m.next().slab(-31, -15, 8, 12, "#8a5a4c", { corner: 0 }).slab(24, -15, 8, 12, "#8a5a4c", { corner: 0 }).dot(-29, -13, 4, 8, solid("#ffd06a")).dot(26, -13, 4, 8, solid("#7fd8d0"));
  });
  lettering("TOWER", x, y - 27, "#3a2a3c");
  if (lit) lights.push(() => {
    for (const [a, t] of [[-9, "#ff6f8f"], [0, "#7ff0e0"], [9, "#ff6f8f"]]) { glow(x + a, y - 74, 15, t + "60"); r(x + a, y - 90, 1, 38, t); }
    for (const a of [-3, 3]) r(x + a, y - 106, 1, 16, "#ffe08a");
    glow(x, y - 124, 20, "#8ff0e8c0"), oval(x, y - 124, 3, 3, "#eafffc");
    r(x - 36, y - 31, 72, 1, "#ff8f6a"), r(x - 36, y - 17, 72, 1, "#ff8f6a"), glow(x, y - 24, 46, "#ffd08a80"), r(x - 33, y - 28, 66, 9, "#fff4cc"), lettering("TOWER", x, y - 27, "#8a2f3c");
  });
}
function fresno(night, dusk) {
  seed = 1885;
  const L = Math.ceil(W / 2);
  skyFill(["#4f9fe4", "#a4d4f0", "#fbeccb"], ["#5a3f98", "#ff6f6a", "#ffc86a"], ["#15143f", "#3a2c6c", "#8a4f80"], 150);
  if (night) starfield(80, 90), moonDisc(-8, 58, 9);
  else if (dusk) glow(0, 126, 90, "#ffdc8ad0"), oval(0, 132, 14, 14, "#fff0a8");
  else glow(10, 60, 40, "#fffbe0b0");
  cloud(-20, 50, 3), cloud(24, 66, 2);
  // On a clear day you can see the Sierra from right here
  const peak = night ? "#4f4c84" : dusk ? "#a8608c" : "#a0b8d4";
  ridge([[-L, 134], [-76, 124], [-60, 130], [-38, 116], [-22, 128], [-4, 118], [12, 126], [30, 114], [48, 128], [66, 119], [L + 1, 131]], 180, peak, night ? "#8a88c4" : dusk ? "#f4b8b0" : "#f6f8fc", 128);
  for (let i = 0; i < 6; i++) r(-L, 140 + i * 3, W + 1, 3, (night ? "#6a4a80" : dusk ? "#ffb07a" : "#f4e8cc") + hex2(36 + i * 18));
  // Orchards, in rows, all the way to the foot of them
  for (let k = 0; k < 4; k++) for (let x = -L - 4; x < L + 6; x += 6 + k * 2) oval(x + (k % 2) * 4, 152 + k * 6, 3 + k, 2 + k * 0.8, shade(night ? "#3f5a58" : dusk ? "#7a7a4c" : "#7aa858", 2 + (k % 3)));
  for (const [x, w, top, wall] of [[-34, 22, 138, "#c98a6a"], [-12, 20, 146, "#8fb4b0"], [8, 20, 140, "#e0b47c"]]) {
    box(x, top, w, 50, wall, shade(wall, 0)), r(x - 1, top - 2, w + 2, 3, shade(wall, 4));
    for (let y = top + 6; y < 176; y += 12) for (let X = x + 3; X < x + w - 5; X += 7) r(X, y, 4, 7, night || dusk ? "#ffdf94" : "#9cc8d0"), r(X, y + 7, 4, 1, shade(wall, 5));
  }
  palm(-86, 190, 104, 5), palm(-30, 188, 66, -4), palm(22, 188, 78, 4), palm(88, 192, 116, -6);
  oldWaterTower(-62, 188, night, dusk);
  towerTheatre(56, 188, night || dusk);
  // Warm brick, and a street out front
  r(-L, 184, W + 1, 24, "#6a5c62"), r(-L, 184, W + 1, 1, "#a8949a");
  for (let x = -L; x < L; x += 18) r(x, 196, 10, 1, "#ffd86a");
  paving(211, "#dba684", { size: 30, first: 7, grow: 2, gap: 1, worn: 0.3 });
  r(-L, 207, W + 1, 4, "#f0dcc4"), r(-L, 207, W + 1, 1, "#fff6ea"), r(-L, 211, W + 1, 1, "#9a6c5c");
  // From the farms: oranges, grapes, peaches
  const fruitBox = (x, y, tone, tone2, n) => stamp(["fruitbox", tone].join(), x, y, [-18, -28, 37, 31], (m) => {
    for (let i = 0; i < n; i++) m.ball(-11 + ((i * 7) % 23), -14 - ((i * 5) % 7) * (1 - Math.abs(((i * 7) % 23) - 11) / 16), 3.3, 3.1, i % 3 ? tone : tone2, { gloss: 1 });
    m.next().slab(-15, -12, 31, 12, "#c99a64", { corner: 1, round: 0.2 }); for (const q of [-8, -4]) m.dot(-15, q, 31, 1, solid("#9a6c3f")); m.next().slab(-7, -10, 15, 7, "#fff4e0", { corner: 0, round: 0 }).next().ball(0, -7, 2.4, 2.2, tone);
  });
  fruitBox(-L + 17, 288, "#ff9a2c", "#ffb64a", 17), fruitBox(-L + 33, 310, "#8a5ac0", "#a87ad8", 19), fruitBox(-L + 7, 312, "#ff9f7a", "#ffc08a", 15);
  if (night || dusk) lights.push(() => { for (const x of [-28, -6, 14]) glow(x, 158, 14, "#ffcf7a70"); });
}
const carTones = ["#3fb0b0", "#e2564a", "#f2c04a", "#8a72d8"];
function cruiser(x, y, face, tone, s, hop = 0) {
  const f = Math.floor(s * 8) % 2, tip = Math.round(hop * 3);
  sunShadow(x, y, 54, 7);
  c.save(), c.translate(snap(x), snap(y - hop * 3)), c.scale(face, 1);
  if (tip) c.rotate(-tip * 0.03);
  stamp(["cruiser", tone, f].join(), 0, 0, [-38, -30, 77, 34], (m) => {
    // Long, low, a lot of chrome, and fins
    m.slab(-33, -14, 66, 11, tone, { corner: 3, gloss: 1, round: 0.7 }).next().limb(-33, -14, 1.8, -24, -17, 2.6, tone, { gloss: 1 }).next().slab(-17, -24, 30, 11, tone, { corner: 5, gloss: 1, round: 0.6 });
    m.next().slab(-14, -22, 12, 8, "#bfe8f0", { corner: 1, round: 0.2 }).slab(0, -22, 10, 8, "#bfe8f0", { corner: 1, round: 0.2 }).dot(-13, -21, 4, 1, glint).dot(1, -21, 4, 1, glint);
    m.dot(-31, -9, 62, 1, solid("#fff6ea")).dot(-31, -8, 62, 1, solid("#d8d4dc")).dot(-34, -13, 2, 3, solid("#ff5f5f"));
    m.next().slab(29, -8, 8, 4, "#dfe4ea", { corner: 1, gloss: 1 }).next().ball(32, -11, 2.6, 2.6, "#fff6c8", { gloss: 1 }).next().slab(-37, -7, 7, 4, "#dfe4ea", { corner: 1, gloss: 1 });
    for (const k of [-20, 20]) m.next().ball(k, -4, 5.8, 5.8, "#33303c").next().ball(k, -4, 3.8, 3.8, "#fff8ee").next().ball(k, -4, 2, 2, "#c9ced6").dot(k + (f ? 1 : -1), -5, 1, 1, dark);
  });
  c.restore();
}
newTown({
  paint: fresno,
  life(s, now) {
    const night2 = momentOn(), L = W / 2;
    if (night2) { const gone = momentAge(); for (let i = 0; i < 4; i++) { const x = -L - 50 + gone * 19 - i * 86; if (Math.abs(x) < L + 50) cruiser(x, 206, 1, carTones[i], s, Math.max(0, Math.sin(gone * 5 + i * 1.4))); } }
    else { const x = ((s * 15) % (W + 420)) - L - 50; if (x < L + 50) cruiser(x, 206, 1, carTones[Math.floor((s * 15) / (W + 420)) % 4], s); }
    // The neon on the tower goes up, and up, and up
    if (now !== "day" || night2) for (const a of [-9, 0, 9]) for (let i = 0; i < 2; i++) { const k = (s * 0.6 + i * 0.5) % 1; flake(56 + a, 136 - k * 36, 1, 4, "#ffffff"); }
    cruiser(L - 36, 311, -1, "#3fb0b0", 0, night2 ? Math.max(0, Math.sin(momentAge() * 6)) : 0);
  },
  window: (s, gone) => cruiser(((gone * 16) % 150) - 75, 188, 1, carTones[1], s, Math.max(0, Math.sin(gone * 5))),
  spark: (x, y) => Math.random() < 0.5 ? add("note", x, y + 40, { vy: -15, life: 1.6, color: "#ffe08a" }) : add("spark", x, y, { vy: -8, life: 1.2, color: ["#ff8fa8", "#8ff0e8", "#ffe08a"][Math.floor(Math.random() * 3)] }),
  top: (m, x, y) => m.ball(x - 2, y - 3, 3, 3, "#8a5ac0", { gloss: 1 }).ball(x + 2, y - 3, 3, 3, "#a87ad8", { gloss: 1 }).next().ball(x, y - 6, 3, 3, "#8a5ac0", { gloss: 1 }).dot(x, y - 10, 1, 2, solid("#6a8a44")).dot(x + 1, y - 10, 3, 1, solid("#7fb95a")),
  topper: (m, grand) => { m.slab(-5, -12, 11, 14, grand ? "#ffe08a" : "#e4cba4", { corner: 0, round: 0.9 }).next(); for (let i = 0; i < 9; i++) m.slab(-1 - i * 0.9, -22 + i, 3 + i * 1.8, 1, grand ? "#e0a02c" : "#9a4f3c", { corner: 0, round: 0.8 }); m.dot(-2, -8, 1, 3, solid("#6a4a44")).dot(2, -8, 1, 3, solid("#6a4a44")).dot(0, -24, 1, 2, solid("#6a4a44")); },
  keepsake: (m) => { m.dot(0, 0, 1, 8, solid("#8a6a44")).next(); for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - j; i++) m.ball(-4.5 + i * 3 + j * 1.5, 11 + j * 3, 2.2, 2.2, (i + j) % 2 ? "#8a5ac0" : "#a87ad8", { gloss: 1 }); m.dot(1, 8, 4, 1, solid("#7fb95a")).next().ball(0, 27, 3.4, 3.2, "#ff9a2c", { gloss: 1 }); },
  mural(y, hills) {
    r(-85, y, 171, 24, "#ff9a7a"), r(-85, y + 9, 171, 15, "#ffc07a"), oval(-4, y + 12, 8, 8, "#fff0a8");
    hills([[13, 2, 0.12, 0, "#c8708c", "#ffe0dc"], [18, 1, 0.07, 1, "#8fa858"]]);
    r(-34, y + 6, 8, 16, "#e4cba4"); for (let i = 0; i < 5; i++) r(-31 - i, y + 1 + i, 3 + i * 2, 1, "#9a4f3c");
    for (const x of [-56, 22, 52]) { r(x, y + 6, 2, 16, "#8f6a4c"); for (const [a, b] of [[-6, 2], [-4, 0], [3, 0], [6, 2]]) r(x + a - 1, y + 4 + b, 5, 1, "#4f8f52"); }
  },
  touch(x, y, say) {
    const L = W / 2;
    if (x > L - 72 && y > 280 && y < 314) return count("honks"), steam(L - 4, 306, 2), say("bell");
    if (x < -L + 50 && y > 262 && y < 314) { for (let i = 0; i < 4; i++) add("spark", x, y, { vx: spread(20), vy: -20, life: 0.6, color: ["#ff9a2c", "#a87ad8", "#ffc08a"][i % 3] }); return say("pat"); }
  },
  finish: { paint: "#c8413a", metal: "#f4e2c8", dark: "#4f3440", rail: "#3fb0b0" },
  wall: "#3f8a8c", tan: "#f6dcb8", oak: "#c8674c", leaves: ["#4f8f52", "#6aa858", "#8cc060"], dust: "#f0cdb4",
  song: { bpm: 74, chords: [[45, 61, 64, 68, 71], [50, 61, 66, 69, 73], [47, 62, 66, 69, 73], [52, 62, 68, 71, 73]], lead: [71, 73, 76, 78, 80, 81] },
});

// ================ Kissing Booth Gate
const gateWood = "#a8714a";
// Two posts as thick as trees and a beam across. Everybody who goes up the trail walks
// through it, and nobody goes through without a kiss.
function bigGate(L) {
  const beam = (x, y, w, h, flat) => {
    box(x, y, w, h, gateWood, "#4f3428");
    if (flat) { r(x + 1, y + 1, w - 2, 1, "#dca878"), r(x + 1, y + h - 3, w - 2, 2, "#7f5238"); for (let i = 0; i < w / 3; i++) r(x + 2 + rand() * (w - 22), y + 3 + rand() * (h - 7), 8 + rand() * 14, 1, rand() < 0.6 ? "#8f5f40" : "#bd8459"); }
    else { r(x + 1, y + 1, 2, h - 2, "#dca878"), r(x + w - 4, y + 1, 3, h - 2, "#7f5238"); for (let i = 0; i < h / 5; i++) r(x + 2 + rand() * (w - 5), y + 3 + rand() * (h - 24), 1, 8 + rand() * 14, rand() < 0.6 ? "#8f5f40" : "#bd8459"); }
  };
  beam(-L - 2, 54, 13, 150), beam(L - 11, 54, 13, 150);
  beam(-L - 4, 41, W + 8, 14, true);
  for (const e of [-1, 1]) { for (let i = 0; i < 16; i++) { const x = e * (L - 12 - i), y = 71 - i; r(Math.min(x, x), y, 1, 6, "#8f5f40"), r(x, y, 1, 1, "#dca878"), r(x, y + 5, 1, 1, "#4f3428"); } for (const y of [45, 50]) r(e * (L - 5) - 1, y, 2, 2, "#4a4650"); }
}
function oak(x, y, k) {
  windStamp(["oak", k].join(), x, y, [-34 * k - 4, -48 * k - 4, 68 * k + 8, 52 * k + 6], (m) => {
    m.limb(0, 0, 3.6 * k, 1 * k, -16 * k, 2.8 * k, "#6a4e40").limb(0, -13 * k, 2.2 * k, -14 * k, -26 * k, 1.5 * k, "#6a4e40").limb(0, -13 * k, 2.2 * k, 15 * k, -25 * k, 1.5 * k, "#6a4e40").next();
    crown(m, 0, -30 * k, 28 * k, 13 * k, ["#4a6a3c", "#5f8248", "#7a9a54"], 11, 3);
  }, { grain: 0.12 }, 1.4 * k, 184);
}
function kissingGate(night, dusk) {
  seed = 1402;
  const L = Math.ceil(W / 2);
  skyFill(["#4a9fe8", "#a8d8f4", "#fdf2d2"], ["#6a4fa4", "#ff8a78", "#ffd684"], ["#14193f", "#373672", "#8a6590"], 150);
  if (night) starfield(110, 110), moonDisc(-26, 74, 10);
  else if (dusk) glow(-8, 116, 80, "#ffe69ad0"), oval(-8, 120, 12, 12, "#fff4b8");
  cloud(-38, 76, 3), cloud(30, 68, 4);
  // Gold hills, one fold behind another, and the river cutting between them
  const gold = (k) => night ? ["#5a5484", "#6a5f80", "#7a6a7c", "#857474"][k] : dusk ? ["#c88a90", "#d89a7c", "#dca468", "#cf9a58"][k] : ["#b4c0a4", "#d4c47c", "#e0c46c", "#d8b85c"][k];
  ridge([[-L, 122], [-60, 108], [-34, 120], [-6, 110], [24, 118], [56, 104], [L + 1, 120]], 180, night ? "#4a4c80" : dusk ? "#a8708c" : "#9cb4cc");
  for (const [k, list] of [[0, [[-54, 140, 60, 24], [44, 138, 62, 28]]], [1, [[-74, 160, 56, 30], [70, 158, 60, 34]]], [2, [[-30, 176, 48, 22], [36, 178, 52, 26]]]]) for (const [x, y, w, h] of list) { hill(x, y, w, h, gold(k)); for (let i = 0; i < w * 0.9; i++) { const a = rand() * 1.7 - 0.85, b = y - h * Math.sqrt(1 - a * a) + 3 + rand() * 14; r(x + a * w, b, 2, 1, shade(gold(k), rand() < 0.5 ? 2 : 5)); } }
  for (const [x, y, k] of [[-64, 138, 0.34], [-46, 134, 0.3], [58, 128, 0.36], [30, 134, 0.3], [74, 138, 0.42], [-22, 158, 0.42], [20, 160, 0.5], [-58, 158, 0.56], [50, 162, 0.5]]) oak(x, y, k);
  for (let y = 150; y < 186; y++) { const k = (y - 150) / 36, x = Math.sin(y * 0.13) * 5 - 4, w = 2 + k * 15; r(x - w / 2 - 1, y, w + 2, 1, "#c9b088"), r(x - w / 2, y, w, 1, night ? "#5f7cb4" : dusk ? "#f0b090" : "#6cbcd8"); if (y % 3 === 0) r(x - w / 4, y, w / 3, 1, "#ffffffb0"); }
  meadow(182, night ? ["#7a7258", "#847a5e", "#8f8464", "#998d6c", "#a39674"] : ["#c8b054", "#d4bc60", "#dec870", "#e6d282", "#ecdb94"], ["#b89a44", "#e8d484", "#f2e4a4", "#a8a04c", "#8fa852"], 620);
  trail(184, 76, ["#a8825a", "#dbb88a", "#cba676", "#ecd0a6"]);
  // Poppies and lupine on both sides
  for (let i = 0; i < 120; i++) { const e = i % 2 ? 1 : -1, y = 190 + rand() * 122, x = e * (48 + (y - 190) * 0.1 + rand() * 46); i % 3 ? poppy(x, y) : lupine(x, y); }
  bigGate(L);
  // Names and hearts, cut into the posts by everyone who was ever here
  for (const [x, y] of [[-L + 3, 92], [L - 6, 112], [-L + 3, 148], [L - 6, 164]]) heartCut(x, y);
  // On the beam: lips, and where it goes
  for (const [x, word] of [[-28, "KISS"], [28, "HERE"]]) box(x - 16, 57, 32, 15, "#8f5a3c", "#4f3428"), r(x - 15, 58, 30, 1, "#c98a5c"), r(x - 11, 54, 1, 4, "#4a4650"), r(x + 10, 54, 1, 4, "#4a4650"), lettering(word, x, 61, "#ffe6c0");
  // The bottom corners: a bench with a view, and the trail marker
  stamp("trailbench", -L + 24, 306, [-27, -30, 55, 33], (m) => { for (const k of [-18, 18]) m.limb(k, 0, 1.8, k, -13, 1.8, "#7a5038").limb(k, -13, 1.5, k - 1, -26, 1.4, "#7a5038"); for (const [y, h] of [[-27, 4], [-21, 4], [-14, 4]]) m.next().slab(-23, y, 47, h, gateWood, { corner: 1, round: 0.4 }); m.next().slab(-6, -19, 11, 9, "#4f8a8c", { corner: 3, round: 0.7 }).dot(-5, -16, 9, 1, solid("#8fd0c8")).next().slab(7, -20, 5, 6, "#fff6e6", { corner: 1, gloss: 1 }).dot(7, -18, 5, 2, solid("#a8683f")); });
  stamp("trailpost", L - 20, 308, [-20, -56, 41, 60], (m) => {
    m.limb(0, 0, 2.4, 0, -48, 2.2, "#8a5f40").next();
    for (const [y, e, t] of [[-46, 1, "#e0b078"], [-34, -1, "#d49c68"]]) { m.next().slab(e > 0 ? -11 : -16, y, 27, 9, t, { corner: 1, round: 0.2 }); for (let i = 0; i < 5; i++) m.dot(e > 0 ? 16 + i : -17 - i, y + i * 0.9, 1, 9 - i * 1.8, solid(t)); m.dot(e > 0 ? -7 : -11, y + 4, 14, 1, solid("#7a4a30")); }
    m.next().ball(-2.2, -20, 2.6, 2.4, "#e2506a").ball(2.2, -20, 2.6, 2.4, "#e2506a").limb(0, -19, 3, 0, -15, 0.7, "#e2506a");
  });
  if (night || dusk) lights.push(() => { for (const e of [-1, 1]) glow(e * 28, 64, 24, "#ffce7a80"), lettering(e < 0 ? "KISS" : "HERE", e * 28, 61, "#fff0cc"); });
}
function heartCut(x, y) {
  for (const [a, b, w] of [[0, 0, 1], [2, 0, 1], [-1, 1, 5], [0, 2, 3], [1, 3, 1]]) r(x + a, y + b, w, 1, "#5f3a28");
  r(x - 1, y + 6, 5, 1, "#6f4630"), r(x - 1, y + 8, 4, 1, "#6f4630");
}
function poppy(x, y, big = 0) {
  x = Math.round(x), y = Math.round(y);
  r(x, y, 1, 3, "#7f9a48"), r(x - 1 - big, y - 2, 3 + big * 2, 2 + big, "#ff9a2c"), r(x - 1 - big, y - 2, 1 + big, 1, "#ffc25a"), r(x, y - 1, 1, 1, "#e0641c");
}
function lupine(x, y) { x = Math.round(x), y = Math.round(y); r(x, y, 1, 3, "#7f9a68"); for (let i = 0; i < 5; i++) r(x - (i < 3 ? 1 : 0), y - 1 - i, i < 3 ? 3 : 1, 1, i % 2 ? "#8a7ae0" : "#b0a0f4"); }
function doe(x, y, face, s, small = 1) {
  const graze = Math.sin(s * 0.5 + x * 0.01) > 0.2 ? 1 : 0, ear = s % 3.1 < 0.2 ? 1 : 0;
  c.save(), c.translate(snap(x), snap(y)), c.scale(face * small, small);
  stamp(["doe", graze, ear].join(), 0, 0, [-16, -34, 36, 37], (m) => {
    const coat = "#c08a58";
    for (const a of [-8, -5, 6, 9]) m.limb(a, -10, 1.5, a, -1, 1, "#a06c40");
    m.next().limb(-6, -14, 5, 7, -14, 4.6, coat).next().ball(-11, -16, 1.8, 2.4, "#fff6ea"); for (const [a, b] of [[-6, -17], [-2, -18], [2, -16], [-4, -14]]) m.dot(a, b, 1, 1, solid("#f6dcb8"));
    const [hx, hy] = graze ? [14, -6] : [13, -27];
    m.next().limb(9, -16, 2.8, hx - 1, hy, 2.2, coat).next().ball(hx + 1, hy, 3.6, 2.8, coat, { tilt: graze ? 0.6 : 0.1 }).dot(hx + 4, hy, 2, 1, dark).dot(hx + 1, hy - 1, 1, 1, dark).next().limb(hx - 1, hy - 3, 1.2, hx - 3 - ear, hy - 6, 0.7, coat).limb(hx + 1, hy - 3, 1.2, hx + 2 + ear, hy - 7, 0.7, coat);
  });
  c.restore();
}
newTown({
  paint: kissingGate,
  life(s, now) {
    const bloom2 = momentOn(), L = W / 2;
    doe(-34 + Math.sin(s * 0.06) * 10, 180, 1, s, 1), doe(46, 176, -1, s + 4, 0.8);
    if (bloom2) {
      // Every hillside goes orange at once
      const gone = momentAge(), up = Math.min(1, gone / 4) * Math.min(1, momentLeft() / 2500);
      for (let i = 0; i < 150; i++) {
        if ((i * 37) % 150 > up * 150) continue;
        const back = i % 3, x = ((i * 53) % W) - L, y = back === 0 ? 130 + ((i * 17) % 46) : 192 + ((i * 29) % 118);
        if (back && Math.abs(x) < 46) continue;
        if (back) poppy(x, y - (Math.sin(s * 2 + i) > 0.6 ? 1 : 0), 1); else flake(x, y, 2, 1, i % 2 ? "#ff9a2c" : "#ffb64a");
      }
    }
    if (now !== "night") for (let i = 0; i < (bloom2 ? 4 : 2); i++) butterfly(((s * (7 + i) + i * 50) % (W + 80)) - L - 30, (i % 2 ? 236 : 120) + Math.sin(s * 1.6 + i) * 10, s + i, ["#ffb02c", "#ffffff", "#b0a0f4", "#ff8fa8"][i]);
  },
  // Little kisses, now and then, right under the frame
  front(s) {
    for (let i = 0; i < (momentOn() ? 7 : 2); i++) { const k = (s * 0.14 + i * 0.37) % 1, x = -60 + ((i * 47) % 120) + Math.sin(s + i * 2) * 5; if (k < 0.8) { c.globalAlpha = Math.sin((k / 0.8) * Math.PI); lips(x, 120 - k * 56); c.globalAlpha = 1; } }
  },
  window: (s) => { for (let i = 0; i < 26; i++) poppy(-36 + ((i * 29) % 78), 152 + ((i * 13) % 34), 1); for (let i = 0; i < 3; i++) lips(-20 + i * 18, 140 - ((s * 9 + i * 14) % 30)); },
  spark: (x, y) => add("heart", x, y + 60, { vy: -16, life: 1.5 }),
  top: (m, x, y) => m.ball(x - 2, y - 5, 2.8, 2.6, "#e2506a", { gloss: 1 }).ball(x + 2, y - 5, 2.8, 2.6, "#e2506a", { gloss: 1 }).limb(x, y - 4, 3.2, x, y + 1, 0.8, "#e2506a"),
  topper: (m, grand) => { const t = grand ? "#ffd05a" : gateWood; m.slab(-9, -16, 3, 18, t, { corner: 0 }).slab(7, -16, 3, 18, t, { corner: 0 }).next().slab(-11, -19, 23, 4, t, { corner: 0 }).next().ball(-2, -11, 2.6, 2.4, "#e2506a", { gloss: 1 }).ball(2, -11, 2.6, 2.4, "#e2506a", { gloss: 1 }).limb(0, -10, 3, 0, -6, 0.7, "#e2506a"); },
  keepsake: (m) => { m.dot(0, 0, 1, 7, solid("#c9a070")).next().slab(-6, 7, 13, 2, gateWood, { corner: 0 }).slab(-6, 7, 2, 13, gateWood, { corner: 0 }).slab(5, 7, 2, 13, gateWood, { corner: 0 }).next().ball(-1.4, 13, 2, 1.9, "#e2506a", { gloss: 1 }).ball(1.6, 13, 2, 1.9, "#e2506a", { gloss: 1 }).limb(0, 14, 2.2, 0, 17, 0.6, "#e2506a").next().ball(0, 26, 3, 2.6, "#ff9a2c", { gloss: 1 }).dot(0, 20, 1, 4, solid("#7f9a48")); },
  mural(y, hills) {
    r(-85, y, 171, 24, "#bfe4f6"), oval(36, y + 7, 5, 5, "#fff0b0");
    hills([[11, 3, 0.05, 0, "#d4c47c"], [16, 2, 0.07, 2, "#e0c46c"], [20, 1, 0.1, 1, "#d8b85c"]]);
    r(-13, y + 4, 3, 20, "#8f5f40"), r(11, y + 4, 3, 20, "#8f5f40"), r(-16, y + 2, 33, 3, gateWood);
    for (let i = 0; i < 24; i++) r(-82 + ((i * 41) % 166), y + 18 + (i % 4), 2, 1, i % 3 ? "#ff9a2c" : "#9a8ae8");
    lips(0, y + 12);
  },
  touch(x, y, say) {
    const L = W / 2;
    if (Math.abs(x) > L - 14 && y > 54 && y < 204 || (y > 38 && y < 60)) { count("kisses"); hearts(x, y - 4, 4); return say("knock"); }
    if (Math.abs(x) > 50 && y > 190) return flutter("petal", ["#ff9a2c", "#b0a0f4", "#ffc25a"], x, y, 4), say("rustle");
  },
  finish: { paint: "#e08a2c", metal: "#f2e4c4", dark: "#5f4030", rail: "#8a7ae0" },
  wall: "#8a9a5c", tan: "#f4e4bc", oak: "#a8714a", leaves: ["#5f8248", "#7a9a54", "#a4b868"], dust: "#e8d09c",
  song: { bpm: 70, chords: [[48, 64, 67, 71, 74], [41, 60, 64, 69, 72], [45, 60, 64, 67, 71], [43, 59, 62, 67, 69]], lead: [71, 72, 74, 76, 79, 83] },
});
function lips(x, y) {
  x = Math.round(x), y = Math.round(y);
  for (const [a, b, w, t] of [[-3, 0, 2, "#ff6f8f"], [2, 0, 2, "#ff6f8f"], [-4, 1, 9, "#e2405f"], [-5, 2, 11, "#a82840"], [-4, 3, 9, "#ff6f8f"], [-2, 4, 5, "#e2405f"]]) r(x + a, y + b, w, 1, t);
}

// ================ The Sun
// Bright enough that it's never really dark; the nights are just when it turns red.
function theSun(night, dusk) {
  seed = 5778;
  const L = Math.ceil(W / 2), hot = night ? ["#3a0c1c", "#8f2420", "#e8622c"] : dusk ? ["#8f2030", "#f0602c", "#ffc24a"] : ["#ff9a2c", "#ffc84a", "#fff4b4"];
  skyFill(hot, hot, hot, 150);
  if (night) for (let i = 0; i < 90; i++) r(rand() * W - L, rand() * 90, 1, 1, pick(["#ffe0b0", "#ff9a6a", "#ffffff"]));
  const line1 = night ? "#ff8a3c" : dusk ? "#ffc04a" : "#ff9a2c", core = night ? "#ffd07a" : dusk ? "#fff0a8" : "#ffffe4";
  // Loops of fire as big as planets, standing on the horizon
  for (const [x, w, h, n] of [[-62, 24, 84, 4], [58, 30, 104, 5], [6, 44, 62, 3]]) {
    glow(x, 184 - h * 0.6, w * 2, line1 + "60");
    for (let q = 0; q < n; q++) for (let i = 0; i <= 90; i++) { const a = (i / 90) * Math.PI, k = 1 - q * 0.17, X = x - Math.cos(a) * w * k, Y = 184 - Math.sin(a) ** 0.8 * h * k; r(X - 1, Y, 3, 2, q % 2 ? line1 : core), r(X, Y + 2, 1, 1 + (i % 4 === 0 ? 2 : 0), line1); }
  }
  for (let i = 0; i < 26; i++) { const x = -L + i * 7.4, h = 8 + rand() * 22; for (let j = 0; j < h; j++) r(x - (1 - j / h) * 3 + Math.sin(j * 0.3 + i) * 2, 186 - j, (1 - j / h) * 6 + 1, 1, j > h * 0.6 ? line1 : core); }
  // The surface: grains of bright fire with dark seams in between
  const tones = night ? ["#a82c1c", "#d8481f", "#f4742c", "#ff9a3c", "#ffc25a"] : dusk ? ["#e0501c", "#f4742a", "#ff9a34", "#ffbc4a", "#ffdc74"] : ["#f47a1c", "#ff9a2c", "#ffb63c", "#ffd058", "#ffe88c"];
  for (let y = 184; y < H; y++) { const k = 5 + (y - 184) * 0.13; for (let x = -L; x <= L; x += 2) { const v = noise(x / k + 30, y / (k * 0.55)), e = Math.abs(v - 0.5) * 2, i = Math.max(0, Math.min(4, dithered(e * 5.4 + noise(x / 3, y / 2) * 0.9 - 0.2, x, y))); r(x, y, 2, 1, tones[i]); } }
  r(-L, 184, W + 1, 1, core);
  // Where people walk it's cooler: big dark plates, edges still glowing
  for (let k = 0; k < 7; k++) for (let i = -2; i < 3; i++) {
    const y = 190 + k * k * 1.7 + k * 9, w = 25 + k * 2.6, h = 6 + k * 2.1, x = i * (w + 5) + (k % 2 ? w / 2 : 0) + rand() * 3;
    if (Math.abs(x) - w / 2 > 72 + k * 3) continue;
    r(x - w / 2 + 1, y - 1, w - 2, h + 3, "#ffe08a"), r(x - w / 2 - 1, y + 1, w + 2, h - 1, "#ffe08a"), r(x - w / 2 + 1, y, w - 2, h + 1, "#6f4038"), r(x - w / 2, y + 1, w, h - 1, "#6f4038"), r(x - w / 2 + 2, y + 1, w - 4, h - 3, "#8a5448"), r(x - w / 2 + 2, y + 1, w - 5, 1, "#b0766a");
    for (let j = 0; j < 4; j++) r(x - w / 2 + 4 + rand() * (w - 10), y + 2 + rand() * (h - 5), 3, 1, rand() < 0.5 ? "#9c6456" : "#74463c");
  }
  // What you need here: ice, and the biggest bottle of sunscreen anybody makes
  stamp("iceblocks", -L + 21, 308, [-25, -46, 50, 50], (m) => {
    m.ball(0, 0, 22, 3.4, "#8fdcf4", { gloss: 1 });
    for (const [x, y, k] of [[-9, -1, 15], [9, -1, 14], [-1, -15, 14]]) { m.next().slab(x - k / 2, y - k, k, k, "#bff0ff", { corner: 2, gloss: 1, round: 0.3 }).dot(x - k / 2 + 2, y - k + 2, k - 7, 1, glint).dot(x - k / 2 + 2, y - k + 3, 1, 5, glint).dot(x + 1, y - 5, 4, 1, solid("#8fd4ee")); }
    m.next().limb(-1, -30, 0.8, -1, -38, 0.8, "#a8704a").next().slab(-1, -43, 14, 7, "#fff8ea", { corner: 0, round: 0.2 }).dot(1, -41, 9, 1, solid("#4aa8d8")).dot(1, -39, 6, 1, solid("#4aa8d8"));
  });
  stamp("sunscreen", L - 19, 308, [-18, -66, 37, 70], (m) => {
    m.slab(-13, -46, 27, 46, "#fff6e6", { corner: 5, gloss: 1, round: 0.8 }).next().slab(-13, -36, 27, 22, "#ffb02c", { corner: 0, round: 0.8 }).next().ball(0, -25, 6, 6, "#fff4b4").next(); for (let i = 0; i < 8; i++) { const a = i * 0.785; m.dot(Math.cos(a) * 8.6, -25 + Math.sin(a) * 8.6, 2, 2, solid("#fff4b4")); }
    m.dot(-3, -27, 3, 2, dark).dot(1, -27, 3, 2, dark).dot(-3, -27, 6, 1, dark).dot(-2, -23, 4, 1, solid("#c8641c"));
    m.next().slab(-7, -56, 15, 11, "#4aa8d8", { corner: 2, gloss: 1, round: 0.8 }).dot(-8, -9, 17, 1, solid("#d8b088")).dot(-5, -6, 11, 1, solid("#d8b088"));
  });
}
newTown({
  paint: theSun, bright: true, shades: true,
  life(s, now) {
    const L = W / 2, flare = momentOn();
    // Fire running along the loops
    for (const [x, w, h, n, v] of [[-62, 24, 84, 5, 0.1], [58, 30, 104, 6, 0.08], [6, 44, 62, 5, 0.12]]) for (let i = 0; i < n; i++) { const a = ((s * v * (flare ? 3 : 1) + i / n) % 1) * Math.PI, X = x - Math.cos(a) * w, Y = 184 - Math.sin(a) ** 0.8 * h; oval(X, Y, 3, 2, "#fffbe0"), glow(X, Y, 10, "#ffe08ac0"); }
    if (flare) {
      const gone = momentAge(), k = Math.min(1, gone / 3) * Math.min(1, momentLeft() / 3000);
      for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI, R = 1 + Math.sin(s * 3 + i) * 0.03, X = -Math.cos(a) * 84 * R, Y = 186 - Math.sin(a) ** 0.9 * 138 * k * R; oval(X, Y, 5, 4, i % 2 ? "#ffd04a" : "#ff8a2c"), oval(X, Y, 2, 2, "#fffbe0"); }
      glow(0, 110, 90, "#ffb04a60");
    }
    for (let i = 0; i < 7; i++) { const k = (s * 0.5 + i * 0.37) % 1, x = ((i * 53) % W) - L, y = 200 + ((i * 41) % 110); if (Math.abs(x) > 62) oval(x, y - k * 3, 1 + k * 3, 1 + k * 2, k > 0.8 ? "#fffbe0" : "#ffdc74"); }
    const drip = (s * 0.8) % 1; flake(-L + 34, 290 + drip * 16, 1, 3, "#8fdcf4");
  },
  front(s) { for (let i = 0; i < 16; i++) { const k = (s * (0.12 + (i % 4) * 0.03) + i * 0.137) % 1, x = ((i * 37) % W) - W / 2 + Math.sin(s * 1.5 + i) * 6; flake(x, 300 - k * 260, k > 0.6 ? 1 : 2, 1, i % 2 ? "#fff4b0" : "#ffb04a"); } },
  window: (s) => { glow(0, 150, 50, "#ffb04ac0"); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI; oval(-Math.cos(a) * 34, 190 - Math.sin(a) * (54 + Math.sin(s * 3 + i) * 3), 4, 3, i % 2 ? "#ffd04a" : "#ff8a2c"); } },
  spark: (x, y) => add("spark", x, y + 40, { vy: -24, life: 1.1, color: ["#ffe08a", "#ff9a3c", "#fffbe0"][Math.floor(Math.random() * 3)] }),
  top: (m, x, y) => { for (let i = 0; i < 8; i++) { const a = i * 0.785; m.limb(x + Math.cos(a) * 3.4, y - 4 + Math.sin(a) * 3.4, 1, x + Math.cos(a) * 6, y - 4 + Math.sin(a) * 6, 0.5, "#ff9a2c"); } m.next().ball(x, y - 4, 3.6, 3.6, "#ffd84a", { gloss: 1 }).dot(x - 3, y - 5, 3, 2, dark).dot(x + 1, y - 5, 3, 2, dark).dot(x - 3, y - 5, 6, 1, dark); },
  topper: (m, grand) => { for (let i = 0; i < 10; i++) { const a = i * 0.628; m.limb(Math.cos(a) * 7, -12 + Math.sin(a) * 7, 1.8, Math.cos(a) * 12, -12 + Math.sin(a) * 12, 0.6, i % 2 ? "#ff8a2c" : "#ffb02c"); } m.next().ball(0, -12, 7.6, 7.6, grand ? "#fff0a0" : "#ffd84a", { gloss: 1 }).dot(-6, -14, 5, 3, dark).dot(1, -14, 5, 3, dark).dot(-6, -14, 12, 1, dark).dot(-3, -8, 6, 1, solid("#c8641c")); },
  keepsake: (m) => { m.dot(0, 0, 1, 9, solid("#e9d8c8")).next(); for (let i = 0; i < 8; i++) { const a = i * 0.785; m.limb(Math.cos(a) * 4, 15 + Math.sin(a) * 4, 1, Math.cos(a) * 7, 15 + Math.sin(a) * 7, 0.6, "#ff9a2c"); } m.next().ball(0, 15, 4.6, 4.6, "#ffd84a", { gloss: 1 }).dot(-4, 14, 3, 2, dark).dot(1, 14, 3, 2, dark).dot(-4, 14, 8, 1, dark).dot(0, 22, 1, 4, solid("#e9d8c8")).next().slab(-3, 25, 7, 6, "#bff0ff", { corner: 1, gloss: 1 }); },
  mural(y, hills) {
    r(-85, y, 171, 24, "#ff9a2c"), r(-85, y, 171, 8, "#ff7a24");
    for (let i = 0; i < 18; i++) { const a = i * 0.35; line(0, y + 24, Math.cos(a) * 90, y + 24 - Math.abs(Math.sin(a)) * 60, "#ffc04a", 2); }
    oval(0, y + 24, 20, 17, "#fff0a0"), r(-10, y + 14, 8, 4, "#3a2230"), r(3, y + 14, 8, 4, "#3a2230"), r(-10, y + 14, 20, 1, "#3a2230");
  },
  touch(x, y, say) {
    const L = W / 2;
    if (x > L - 36 && y > 240 && y < 312) { count("creams"); for (let i = 0; i < 5; i++) add("fleck", L - 19, 250, { vx: spread(16), vy: -26, g: 90, life: 0.8, size: 2, color: "#fffaf0" }); return say("splash"); }
    if (x < -L + 44 && y > 262 && y < 312) return sparks(-L + 20, 284, 5, "#d8f8ff"), say("glow");
  },
  finish: { paint: "#ff9a1f", metal: "#fff2c8", dark: "#6a2c28", rail: "#4aa8d8" },
  wall: "#d8622c", tan: "#ffe4a8", oak: "#8a4438", leaves: ["#d8641c", "#ff9a2c", "#ffd45a"], dust: "#ffd88a",
  song: { bpm: 84, chords: [[50, 62, 66, 69, 73], [43, 62, 66, 71, 74], [45, 61, 64, 69, 71], [47, 62, 66, 69, 74]], lead: [73, 74, 76, 78, 81, 85] },
});

// ================ Mid Space
function midSpace(night, dusk) {
  seed = 2718;
  const L = Math.ceil(W / 2), dark1 = ["#0a0a26", "#17143f", "#0f1030"];
  for (let y = 0; y < 320; y++) r(-L, y, W + 1, 1, dark1[1]);
  // Clouds of color between the stars. Which ones depends on the hour
  const [a, b, d] = night ? ["#3a5fd8", "#7a3fc0", "#1f8fa8"] : dusk ? ["#e0508c", "#f08a4a", "#7a3fc0"] : ["#2fa8b8", "#5a5fe0", "#c04fa8"], deep = solid(dark1[0]), A = [a, b, d].map(solid);
  const mix = (p, q, k) => [0, 8, 16].reduce((n, z) => n | (Math.round(((p >> z) & 255) * (1 - k) + ((q >> z) & 255) * k) << z), 0);
  for (let y = 0; y < 320; y++) for (let x = -L; x <= L; x += 2) {
    const u = noise(x / 34 + 3, y / 26) * 0.6 + noise(x / 13, y / 10 + 20) * 0.28 + noise(x / 5, y / 4 + 50) * 0.12, v = noise(x / 46 + 60, y / 38 + 9), k = Math.max(0, Math.min(9, dithered((u - 0.44) * 24, x, y))) / 9;
    if (k > 0) r(x, y, 2, 1, css(mix(deep, v < 0.45 ? A[0] : v < 0.58 ? A[1] : A[2], k * 0.72)));
    else r(x, y, 2, 1, dark1[0]);
  }
  for (let i = 0; i < 260; i++) r(rand() * W - L, rand() * 318, 1, 1, pick(["#ffffff", "#c9d8ff", "#ffe8c8", "#8f8ac8", "#8f8ac8"]));
  for (const [x, y] of [[-70, 52], [26, 58], [-16, 96], [82, 120], [-84, 132], [52, 168]]) sparkle(x, y, "#ffffff", 2);
  // One planet with a ring, one that's mostly weather, and home, about that big
  ringPlanet(54, 88), stamp("bandplanet", -66, 128, [-19, -19, 39, 39], (m) => { m.ball(0, 0, 15, 15, "#5fb8a8", { gloss: 0.4 }); for (const [y, t] of [[-9, "#8fe0c8"], [-3, "#3f8f90"], [3, "#a8f0d8"], [8, "#4aa09c"]]) { const w = Math.sqrt(225 - y * y) - 1; m.dot(-w, y, w * 2, 2, solid(t)); } m.next().ball(4, 1, 3.4, 2, "#ffe0b0"); }, { outline: false });
  glow(-16, 66, 7, "#7fc8ffb0"), oval(-16, 66, 2, 2, "#6fb8f0"), r(-16, 65, 1, 1, "#8fdc8a");
  // A raft of glass and steel, with a light round the edge and a long way down
  for (let y = 186; y < 320; y++) {
    const half = Math.min(L + 2, 74 + (y - 186) * 0.2), k = (y - 186) / 130;
    r(-half, y, half * 2 + 1, 1, css(mix(solid("#5a6098"), solid("#a4acd8"), 0.25 + k * 0.6)) + "ee");
    r(-half - 2, y, 2, 1, "#8ff4ff"), r(half + 1, y, 2, 1, "#8ff4ff");
  }
  r(-76, 184, 153, 2, "#8ff4ff"), r(-76, 186, 153, 1, "#4a4f84");
  for (let k = 0, y = 190, h = 9; y < 320; k++, y += h, h *= 1.24) { const half = 74 + (y - 186) * 0.2; r(-half, y, half * 2 + 1, 1, "#5a6098"), r(-half, y + 1, half * 2 + 1, 1, "#d4dcff90"); for (let i = -4; i < 5; i++) { const w = 22 + k * 3.4, x = i * w + (k % 2 ? w / 2 : 0); if (Math.abs(x) < half - 2) r(x, y, 1, h, "#5a6098"), r(x + 1, y, 1, h, "#d4dcff70"); } }
  for (let i = 0; i < 24; i++) { const y = 192 + rand() * 118; line(-60 + rand() * 110, y + 7, -52 + rand() * 110, y, "#ffffff18", 2); }
  for (const e of [-1, 1]) for (const [y, x] of [[196, 76], [240, 85]]) stamp("raftlamp", e * (x - 4), y, [-5, -18, 11, 21], (m) => m.limb(0, 0, 1.4, 0, -11, 1.2, "#4a4f84").next().ball(0, -13, 3, 3, "#c9fbff", { gloss: 1 })), glow(e * (x - 4), y - 13, 15, "#8ff4ffa0");
  // Somebody brought a plant. And an antenna, in case anybody wants to order
  stamp("spaceplant", -L + 17, 308, [-16, -44, 33, 47], (m) => { for (let i = 0; i < 7; i++) { const q = -1.57 + (i - 3) * 0.36; m.limb(0, -14, 1, Math.cos(q) * 12, -14 + Math.sin(q) * 21, 2.8, ["#3f9a78", "#5fc08a", "#8fe0a0"][i % 3]); } m.next().ball(0, -18, 13, 17, "#a8f0ff", { gloss: 1, alpha: 0.3 }); m.parts.pop(); m.next().slab(-8, -12, 17, 12, "#eef1fb", { corner: 2, gloss: 1, round: 0.9 }).dot(-7, -6, 15, 1, solid("#5fd8e8")); });
  stamp("bigdish", L - 21, 308, [-25, -54, 49, 58], (m) => { for (const k of [-8, 8]) m.limb(0, -18, 1.4, k, 0, 1.2, "#8a90b8"); m.next().ball(0, -19, 3.4, 3.4, "#5a6098", { gloss: 1 }).next().ball(-3, -31, 17, 13, "#eef1fb", { tilt: -0.5, gloss: 1 }).next().ball(-5, -33, 12.6, 9, "#b9c0e4", { tilt: -0.5 }).next().limb(-5, -33, 0.8, -15, -45, 0.7, "#5a6098").ball(-15, -46, 2.2, 2.2, "#ff7f9c", { gloss: 1 }); });
}
function ringPlanet(x, y) {
  const ring = (front) => { for (let i = 0; i < 130; i++) { const a = (i / 130) * Math.PI * 2, up = Math.sin(a); if (front ? up < 0 : up >= 0) continue; for (const [R, t] of [[31, "#ffe0b0"], [28, "#d8a07a"], [25, "#fff0d0"]]) r(x + Math.cos(a) * R - up * 3, y + up * R * 0.24 + Math.cos(a) * -6, 2, 1, t); } };
  ring(false);
  stamp("ringplanet", x, y, [-20, -20, 41, 41], (m) => { m.ball(0, 0, 17, 17, "#e89a6a", { gloss: 0.5 }); for (const [q, t] of [[-10, "#f4b88a"], [-5, "#d07f58"], [1, "#ffd0a0"], [7, "#c8704c"]]) { const w = Math.sqrt(289 - q * q) - 1; for (let i = -w; i < w; i += 2) m.dot(i, q - i * 0.2, 2, 2, solid(t)); } }, { outline: false });
  ring(true);
}
function astronaut(x, y, s, turn = 0) {
  const f = Math.floor(s * 1.5) % 4;
  c.save(), c.translate(snap(x), snap(y)), c.rotate(Math.round(turn * 12) / 12);
  stamp("astro" + f, 0, 0, [-16, -18, 34, 38], (m) => {
    const suit = "#f4f4fa";
    m.slab(-8, -6, 5, 14, "#b9c0d8", { corner: 1 }).next().limb(-3, 8, 2.8, -6, 15 - (f % 2), 2.6, suit).limb(3, 8, 2.8, 5 + (f % 2), 15, 2.6, suit).next().ball(0, 2, 6.6, 7.4, suit, { gloss: 0.6 }).next().limb(-5, -1, 2.4, -11, 3 - (f % 3), 2.2, suit).next().ball(0, -9, 7.4, 7, suit, { gloss: 1 }).next().ball(1, -9, 5.4, 4.8, "#3a4484", { gloss: 1 }).dot(-2, -11, 3, 1, glint).dot(2, -8, 2, 1, solid("#ffb870"));
    m.next().limb(5, 0, 2.4, 11, -2, 2.2, suit).next().slab(10, -9, 6, 7, "#a8683f", { corner: 1, gloss: 1 }).dot(10, -9, 6, 1, solid("#fff4e2")).dot(-1, 2, 3, 2, solid("#ff7f6a"));
  });
  c.restore();
}
newTown({
  paint: midSpace, bright: true, dark: true,
  life(s, now) {
    const L = W / 2;
    astronaut(((s * 3.2) % (W + 90)) - L - 40, 112 + Math.sin(s * 0.5) * 12, s, Math.sin(s * 0.3) * 0.7);
    if (Math.sin(s * 2) > 0.7) sparkle(26, 58, "#ffffff", 3);
    if (Math.sin(s * 1.6 + 1) > 0.7) sparkle(-84, 132, "#c9e8ff", 3);
    // Things people have lost: a spoon, a bean, a cup with a wandering orbit of its own
    for (let i = 0; i < 4; i++) { const a = s * 0.16 + i * 1.6, x = Math.cos(a) * 86, y = 150 + Math.sin(a * 1.3) * 26; i % 2 ? (oval(x, y, 2, 1, "#8a5238"), r(x - 1, y, 3, 1, "#5a3226")) : (r(x, y, 4, 4, "#fff6e6"), r(x + 4, y + 1, 1, 2, "#fff6e6"), r(x, y, 4, 1, "#a8683f")); }
    if (momentOn()) {
      const gone = momentAge(), k = gone / 25, x = L + 40 - k * (W + 110), y = 48 + k * 62;
      for (let i = 46; i > 0; i--) { c.globalAlpha = (1 - i / 46) * 0.9; oval(x + i * 2.7, y - i * 1.05 + Math.sin(s * 8 + i * 0.5) * (i * 0.07), 6 - i * 0.1, 4 - i * 0.07, i % 3 ? "#8fe8ff" : "#ffffff"); }
      c.globalAlpha = 1;
      glow(x, y, 34, "#a8f4ffc0"), oval(x, y, 7, 6, "#e4fdff"), oval(x - 1, y - 1, 4, 3, "#ffffff");
    }
  },
  front(s) { for (let i = 0; i < 9; i++) { const x = ((s * (2 + (i % 3)) + i * 31) % (W + 10)) - W / 2, y = 70 + ((i * 59) % 230) + Math.sin(s * 0.6 + i) * 5; flake(x, y, 1, 1, i % 2 ? "#ffffff" : "#8ff4ff"); } },
  window: (s, gone) => { const x = 46 - ((gone * 8) % 100); for (let i = 20; i > 0; i--) c.globalAlpha = 1 - i / 20, oval(x + i * 2, 142 - i * 0.7, 4, 3, "#8fe8ff"); c.globalAlpha = 1, oval(x, 142, 5, 4, "#ffffff"); },
  spark: (x, y) => add("spark", x, y, { vx: -14, vy: 6, life: 1.5, color: ["#ffffff", "#8fe8ff", "#d8b8ff"][Math.floor(Math.random() * 3)] }),
  top: (m, x, y) => { m.ball(x, y - 4, 3.4, 3.4, "#e89a6a", { gloss: 1 }).next().limb(x - 6, y - 2, 0.8, x + 6, y - 6, 0.8, "#ffe8c0"); },
  topper: (m, grand) => { m.limb(0, 1, 1, 0, -4, 1, "#8a90b8").next().ball(0, -12, 7, 7, grand ? "#ffd05a" : "#e89a6a", { gloss: 1 }).next().limb(-12, -8, 1.2, 12, -16, 1.2, "#ffe8c0", { gloss: 1 }); },
  keepsake: (m) => { m.dot(0, 0, 1, 7, solid("#b9c0e4")).next().ball(0, 11, 4, 4, "#e89a6a", { gloss: 1 }).next().limb(-6, 13, 0.8, 6, 9, 0.8, "#ffe8c0").dot(0, 15, 1, 4, solid("#b9c0e4")).next().ball(0, 21, 2.6, 2.6, "#5fb8a8", { gloss: 1 }).dot(0, 24, 1, 3, solid("#b9c0e4")).next(); iconModels.star(m, "#fff0a8"); m.parts.slice(-5).forEach((p) => { for (const k of ["x", "y", "X", "Y", "a", "b"]) if (typeof p[k] === "number") p[k] *= 0.36; for (const k of ["y", "Y"]) if (typeof p[k] === "number") p[k] += 29; }); },
  mural(y) {
    r(-85, y, 171, 24, "#1a1846");
    for (let i = 0; i < 60; i++) r(-84 + ((i * 53) % 170), y + ((i * 7) % 24), 1, 1, ["#ffffff", "#8fe8ff", "#d8b8ff"][i % 3]);
    oval(-3, y + 12, 7, 7, "#e89a6a"), r(-16, y + 12, 27, 1, "#ffe8c0"), r(-13, y + 13, 21, 1, "#d8a07a"); oval(28, y + 7, 4, 4, "#5fb8a8"), oval(-34, y + 16, 3, 3, "#c04fa8");
    for (let i = 0; i < 16; i++) r(44 + i, y + 16 - i * 0.5, 2, 1, "#8fe8ff");
  },
  touch(x, y, say) {
    const L = W / 2;
    if (x > L - 44 && y > 250 && y < 312) { count("signals"); for (let i = 0; i < 3; i++) add("halo", L - 36, 262, { life: 0.7 + i * 0.25, size: 18 + i * 14, color: "#8ff4ff" }); return say("glow"); }
    if (Math.hypot(x - 54, y - 88) < 24) return sparks(54, 88, 8, "#ffe0b0"), say("glow");
  },
  finish: { paint: "#5a4fd0", metal: "#e4e8fb", dark: "#26224c", rail: "#5fe0f0" },
  wall: "#4a4a98", tan: "#c4c4e8", oak: "#5a5494", leaves: ["#3f9a88", "#5fc8a8", "#a0f0d0"], dust: "#b8f4ff",
  song: { bpm: 54, chords: [[41, 60, 64, 67, 71], [40, 59, 64, 67, 71], [45, 60, 64, 67, 74], [38, 57, 64, 65, 72]], lead: [76, 77, 79, 83, 84, 88] },
});
