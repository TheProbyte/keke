// The places along the road. Each has a back, painted once, a front with what stands nearer
// than the bus, and something that moves. t says how much has been put up there so far, and
// party is true while something is going on. The bus covers the middle from 140 to 236.
const roadGround = 206;
// Two that are always dark and one where the sun never quite sets
const roadSky = { 1: "dusk", 3: "night", 6: "night" };
const tuft = (x, y, tones, tall = 5) => { for (let i = -2; i < 3; i++) line(x, y, x + i * 1.6, y - tall + Math.abs(i), tones[(i + 2) % tones.length]); };
const shadowUnder = (x, y, w) => oval(x, y + 1, w, 2, "#2a162648");

// ---- Toadstool Woods
function toadstool(x, y, size, cap, lit = "#ffe9a8") {
  stamp(["toad", size, cap].join(), x, y, [-size - 4, -size * 2.3 - 4, size * 2 + 9, size * 2.3 + 8], (m) => {
    m.limb(0, 0, size * 0.27, size * 0.06, -size * 1.4, size * 0.17, "#f0dfc4").next().ball(0, -size * 1.36, size * 0.9, size * 0.2, "#e8c8a8");
    for (let i = -4; i < 5; i++) m.limb(0, -size * 1.45, 0.6, i * size * 0.19, -size * 1.26, 0.6, "#c99f82");
    m.next().ball(0, -size * 1.42, size, size * 0.82, cap, { floor: -size * 1.36, gloss: 1 });
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, d = Math.sqrt((i + 0.5) / 9);
      m.next().ball(Math.cos(a) * size * 0.8 * d, -size * 1.8 + Math.sin(a) * size * 0.3 * d, Math.max(1, size * (0.13 - d * 0.05)), Math.max(1, size * (0.1 - d * 0.04)), "#fff4e0");
    }
  });
  if (phase() === "night") lights.push(() => (glow(x, y - size * 1.2, Math.round(size * 1.3), lit + "80"), oval(x, y - Math.round(size * 1.3), Math.round(size * 0.7), Math.max(1, Math.round(size * 0.09)), lit)));
}
function fern(x, y, size, side = 1) {
  stamp(["fern", size, side].join(), x, y, [-size - 4, -size - 4, size * 2 + 8, size + 7], (m) => {
    for (const k of [-0.9, -0.45, 0, 0.45, 0.9]) {
      const X = k * size, Y = -size * (1 - Math.abs(k) * 0.45);
      m.next().limb(0, 0, 0.9, X, Y, 0.5, "#4d8a52");
      for (let i = 2; i < 8; i++) m.limb((X * i) / 8, (Y * i) / 8, 0.8, (X * i) / 8 + 2.4 * side, (Y * i) / 8 + 2, 0.5, i % 2 ? "#6fae5c" : "#5b9a56").limb((X * i) / 8, (Y * i) / 8, 0.8, (X * i) / 8 - 2.4 * side, (Y * i) / 8 + 1, 0.5, "#5b9a56");
    }
  });
}
const woods = {
  back(night, dusk, t) {
    const L = Math.ceil(W / 2);
    skyFill(["#7fc0ae", "#b9dfb6", "#eef2c4"], ["#7a5a9a", "#e08a94", "#ffd2a0"], ["#101c3c", "#1f3d52", "#2f6a5e"], 170);
    if (night) starfield(46, 80), moonDisc(58, 62, 11);
    // Trunks fade into the mist, row behind row.
    for (const [k, tone] of [[0, night ? "#2a4a58" : dusk ? "#b57a92" : "#9ccab0"], [1, night ? "#213a48" : dusk ? "#8f5f82" : "#74ad94"]]) for (let i = 0; i < 8; i++) {
      const x = -L + 6 + i * 25 + k * 11 + chance(i, k) * 9, w = 5 + k * 3 + chance(i, k + 3) * 4;
      for (let y = 0; y < 210; y++) r(x + Math.sin(y * 0.03 + i) * 2 - Math.max(0, y - 170) * 0.09, y, w + Math.max(0, y - 170) * 0.18, 1, y % 9 === i ? shade(tone, 2) : tone);
      for (const j of [40, 78, 112]) line(x + w / 2, j + i * 3, x + (i % 2 ? 16 : -14), j - 14 + i * 3, tone, 2);
    }
    // Leaves hang in from above.
    for (let i = 0; i < 15; i++) hedge(-L + i * 14, 40 + (i % 3) * 7 + Math.abs(i - 7) * 2, 13, 24, night ? ["#1f4a48", "#2a5f52", "#357560"] : ["#3f7f5c", "#579a5c", "#78b45f"]);
    if (t > 4) toadstool(6, 212, 74, "#c9483e");
    toadstool(-66, 206, 34, "#8a5fc0", "#c9a8ff");
    toadstool(68, 208, 30, "#2f9a9a", "#8ff0e0");
    toadstool(34, 200, 19, "#e8913c");
    toadstool(-26, 200, 22, "#d9566a", "#ffb8c8");
    softGround(roadGround, night ? ["#2f5a4c", "#376a54", "#427a58", "#56905e"] : ["#4d8a50", "#5b9a54", "#6dab58", "#86bf66"], 1.2);
    for (let i = 0; i < 40; i++) tuft(((i * 47) % W) - L, 214 + ((i * 31) % 180), ["#7fbf62", "#3f7f4c", "#a4d678"], 3 + (i % 3));
    for (let i = 0; i < 16; i++) toadstool(((i * 67 + 20) % W) - L, 246 + ((i * 53) % 140), 3 + (i % 3), ["#e8913c", "#d9483c", "#8a5fc0"][i % 3]);
  },
  fore(night, dusk, t) {
    const L = Math.ceil(W / 2);
    fern(-L + 6, 300, 26), fern(L - 5, 330, 30, -1), fern(L - 8, 252, 18);
    if (t > 0) for (const x of [-52, -28]) shadowUnder(x, 322, 9), stamp("toadstool-seat", x, 322, [-12, -17, 25, 20], (m) => { m.limb(0, 0, 4, 0, -8, 3, "#f0dfc4").next().ball(0, -8, 10, 6, "#d9483c", { floor: -7, gloss: 1 }); for (const [a, b] of [[-5, -10], [1, -12], [6, -9]]) m.dot(a, b, 2, 2, solid("#fff4e0")); });
    if (t > 1) for (const [x, y] of [[L - 26, 286], [-L + 20, 270], [L - 14, 294]]) {
      shadowUnder(x, y, 5);
      stamp("fireflyjar", x, y, [-7, -16, 15, 19], (m) => m.slab(-5, -12, 11, 12, "#cfeee0", { corner: 2, gloss: 1, round: 0.9 }).next().slab(-4, -15, 9, 4, "#a8683f", { corner: 1 }).dot(-2, -6, 1, 1, solid("#ffe45e")).dot(2, -8, 1, 1, solid("#ffe45e")).dot(0, -3, 1, 1, solid("#fff6b0")));
      lights.push(() => glow(x, y - 6, 15, "#ffe45eb0"));
    }
    if (t > 2) stamp("cuplog", L - 38, 326, [-26, -20, 53, 24], (m) => { m.limb(-19, -5, 6, 19, -5, 6, "#8a5f3c").next().ball(20, -5, 4, 6, "#d9a878").ball(20, -5, 2, 3.4, "#b98350").next().ball(-8, -10, 7, 2, "#6aa858").ball(9, -11, 5, 1.6, "#7fbf62"); for (const x of [-12, 0, 11]) m.next().slab(x - 2, -17, 6, 6, ["#fff6e6", "#ffc8c0", "#c4e6f0"][(x + 12) % 3], { corner: 1, gloss: 1 }); });
    if (t > 3) {
      stamp("redhouse", -L + 24, 256, [-24, -52, 49, 56], (m) => {
        m.slab(-11, -22, 23, 22, "#f4e6c8", { corner: 2, round: 0.8 }).next().slab(-4, -14, 9, 14, "#8a5232", { corner: 3 }).dot(2, -7, 1, 1, solid("#ffd76a")).next().ball(8, -14, 3, 3, "#ffd98a").next().slab(6, -46, 6, 12, "#a8683f").next().ball(0, -21, 21, 21, "#d9483c", { floor: -20, gloss: 1 });
        for (const [a, b, w] of [[-12, -27, 3], [-2, -34, 4], [10, -29, 3], [-17, -22, 2], [17, -23, 2]]) m.next().ball(a, b, w, w * 0.8, "#fff4e0");
      });
      if (night) lights.push(() => (glow(-L + 32, 242, 14, "#ffd070c0"), r(-L + 30, 240, 5, 5, "#fff0b8")));
    }
  },
  live(s, party) {
    const L = W / 2, many = party ? 46 : phase() === "night" ? 20 : 9;
    for (let i = 0; i < many; i++) {
      const x = ((i * 61) % W) - L + Math.sin(s * 0.5 + i * 2.1) * 13, y = 56 + ((i * 47) % 240) + Math.cos(s * 0.7 + i) * 9, on = Math.sin(s * 1.7 + i * 1.9);
      if (on > -0.2) glow(Math.round(x), Math.round(y), 5, "#ffe45e6a"), flake(x, y, 1, 1, on > 0.5 ? "#ffffff" : "#fff29a");
    }
  },
};

// ---- Sunset Drive-In
function oldCar(x, y, color, way = 1) {
  shadowUnder(x, y, 27);
  stamp(["oldcar", color, way].join(), x, y, [-32, -28, 65, 32], (m) => {
    const w = way;
    m.slab(-27, -14, 55, 10, color, { corner: 4, gloss: 1 }).next().ball(-20 * w, -13, 9, 4, color, { gloss: 1 }).next().slab(-13, -23, 25, 10, "#cfeaf0", { corner: 3, gloss: 1 }).slab(-13, -25, 25, 3, color, { corner: 2, gloss: 1 }).slab(-1, -23, 2, 10, color);
    m.next().slab(-28, -7, 57, 2, "#e8edf2", { corner: 0 }).dot(24 * w, -13, 3, 3, solid("#fff4b0")).dot(-27 * w, -13, 2, 4, solid("#ff5a4a"));
    for (const k of [-16, 16]) m.next().ball(k, -4, 5, 5, "#2f2838").next().ball(k, -4, 2.6, 2.6, "#e8edf2", { gloss: 1 });
  });
}
function cactus(x, y, tall) {
  stamp("cactus" + tall, x, y, [-13, -tall - 6, 27, tall + 10], (m) => {
    m.limb(0, 0, 4, 0, -tall, 3.6, "#5a9a62").limb(-9, -tall * 0.5, 2.2, -9, -tall * 0.75, 2.2, "#5a9a62").limb(0, -tall * 0.45, 2, -9, -tall * 0.5, 2.2, "#5a9a62").limb(9, -tall * 0.35, 2.2, 9, -tall * 0.62, 2.2, "#5a9a62").limb(0, -tall * 0.32, 2, 9, -tall * 0.35, 2.2, "#5a9a62");
    for (let i = 3; i < tall; i += 4) m.dot(-1, -i, 1, 2, solid("#a4d08a")).dot(2, -i - 1, 1, 1, solid("#3f7a4c"));
    m.next().ball(0, -tall - 3, 2.6, 2, "#ff8fa8", { gloss: 1 });
  });
}
const screenBox = [-56, 54, 113, 68];
const drivein = {
  back(night, dusk, t) {
    const L = Math.ceil(W / 2);
    skyFill(["#5a4a9a", "#e27a8c", "#ffcf8a"], ["#4a3f92", "#e06f8a", "#ffc47a"], ["#1a1a4a", "#5a3f8a", "#c46a8a"], 165);
    seed = 77, starfield(60, 70);
    glow(-60, 160, 60, "#ffe0a0b0");
    oval(-60, 164, 17, 17, "#fff0b0");
    ridge([[-L, 148], [-70, 146], [-64, 132], [-40, 131], [-34, 150], [8, 154], [40, 150], [46, 124], [74, 123], [80, 146], [L + 2, 148]], 206, "#b5566a", "#d9788a", 0);
    ridge([[-L, 168], [-50, 160], [-10, 172], [30, 162], [70, 170], [L + 2, 164]], 206, "#8f4a68");
    // The screen on its legs
    const [x, y, w, h] = screenBox;
    for (const k of [-44, 0, 44]) line(k, y + h, k + 5, 200, "#4a3a4c", 3), line(k, 180, k + 16, y + h + 6, "#4a3a4c", 1);
    dropShadow(x - 4, y - 4, w + 8, h + 8, 3);
    box(x - 4, y - 4, w + 8, h + 8, "#f4ead8", "#4a3a4c");
    r(x, y, w, h, "#fbf4e2");
    softGround(roadGround, ["#a8644c", "#b9755a", "#c98a68", "#d9a07a"], 0.8);
    // The lane the bus stands in
    for (let y_ = 226; y_ < 262; y_++) r(-L, y_, W + 1, 1, y_ === 226 || y_ === 261 ? "#7a5a5c" : (y_ * 7) % 5 ? "#6a5260" : "#64505c");
    for (let i = -4; i < 5; i++) r(i * 24 - 6, 252, 12, 2, "#ffd98a");
    for (let i = 0; i < 26; i++) r(((i * 71) % W) - L, 266 + ((i * 41) % 130), 3 + (i % 3), 2, i % 2 ? "#8f5242" : "#e0b08a");
    if (t > 4) {
      // The marquee, taller than anything
      stamp("marquee", L - 17, 214, [-22, -174, 45, 178], (m) => {
        m.limb(-6, 0, 2, -6, -140, 2, "#4a3a4c").limb(6, 0, 2, 6, -140, 2, "#4a3a4c").next().slab(-11, -168, 23, 74, "#d8394a", { corner: 4, gloss: 1 }).next().slab(-9, -165, 19, 68, "#3a2f48", { corner: 3 });
        for (let i = 0; i < 9; i++) m.dot(-11, -164 + i * 8, 2, 2, solid(i % 2 ? "#ffe45e" : "#fff6d8")).dot(10, -164 + i * 8, 2, 2, solid(i % 2 ? "#fff6d8" : "#ffe45e"));
      });
      lights.push(() => { [..."ORIGIN"].forEach((k, i) => lettering(k, L - 17, 50 + i * 11, ["#ffe45e", "#ff9ac0"][i % 2])); glow(L - 17, 82, 40, "#ff7a9a50"); });
    }
  },
  fore(night, dusk, t) {
    const L = Math.ceil(W / 2);
    oldCar(-L + 8, 306, "#5aa9b8");
    if (t > 0) cactus(-L + 10, 262, 26), cactus(L - 9, 272, 20), cactus(L - 22, 276, 12);
    if (t > 1) {
      stamp("neonarrow", -L + 35, 330, [-20, -42, 41, 45], (m) => { m.limb(-6, 0, 1.4, -6, -26, 1.4, "#4a3a4c").limb(6, 0, 1.4, 6, -26, 1.4, "#4a3a4c").next().slab(-16, -40, 27, 15, "#3a2f48", { corner: 2 }).next(); for (let i = 0; i < 9; i++) m.slab(10 + i, -43 + 1 + i, 1, Math.max(1, 19 - i * 2), "#3a2f48", { corner: 0 }); });
      lights.push(() => { for (let i = 0; i < 9; i++) r(-L + 21 + i * 3, 297, 2, 2, "#ffe45e"), r(-L + 21 + i * 3, 293, 2, 1, "#ff7ab0"), r(-L + 21 + i * 3, 302, 2, 1, "#ff7ab0"); glow(-L + 35, 298, 22, "#ff7ab070"); });
    }
    if (t > 2) stamp("popcart", L - 24, 330, [-18, -46, 37, 50], (m) => {
      m.slab(-12, -22, 25, 18, "#d8394a", { corner: 1, gloss: 1 }).dot(-10, -20, 3, 14, solid("#fff4e4")).dot(-3, -20, 3, 14, solid("#fff4e4")).dot(4, -20, 3, 14, solid("#fff4e4")).next().slab(-11, -38, 23, 16, "#d5edf0", { corner: 1, gloss: 1 });
      for (let i = 0; i < 16; i++) m.next().ball(-8 + ((i * 7) % 18), -26 - (i % 3) * 2.4, 2, 1.8, i % 2 ? "#fff6d0" : "#ffe9a0");
      m.next().slab(-14, -42, 29, 5, "#d8394a", { corner: 2, gloss: 1 }).next().ball(-7, -3, 4, 4, "#ffd76a").ball(8, -3, 4, 4, "#ffd76a");
    });
    if (t > 3) oldCar(20, 336, "#f28fb0", -1);
  },
  live(s, party) {
    const [x, y, w, h] = screenBox, T = s % 36;
    c.save();
    c.beginPath(), c.rect(x, y, w, h), c.clip();
    const flick = Math.floor(s * 12) % 7 ? 0 : 1;
    if (T < 4) {
      // Three, two, one
      r(x, y, w, h, "#e9dfc8"), r(x, y + h / 2, w, 1, "#4a3a4c"), r(x + w / 2, y, 1, h, "#4a3a4c");
      for (let a = 0; a < (T % 1.34) / 1.34 * tau; a += 0.05) r(x + w / 2 + Math.sin(a) * 26, y + h / 2 - Math.cos(a) * 26, 2, 2, "#4a3a4c");
      c.save(), c.translate(x + w / 2, y + h / 2 - 10), c.scale(3, 3), lettering(String(3 - Math.min(2, Math.floor(T / 1.34))), 0, 0, "#4a3a4c"), c.restore();
    } else if (T < 20) {
      // Lulu runs after a cookie that rolls away.
      r(x, y, w, h, "#8fd0e8"), r(x, y + 48, w, 20, "#8fc76a"), oval(x + 92, y + 14, 8, 8, "#fff0b0");
      for (let i = 0; i < 6; i++) r(x + ((((i * 27 - s * 34) % 140) + 140) % 140) - 12, y + 50 + (i % 2) * 5, 9, 2, "#6fae58"), oval(x + ((((i * 31 - s * 9) % 160) + 160) % 160) - 16, y + 8 + (i % 3) * 6, 7, 2, "#ffffff");
      const run = Math.sin(T * 1.1) * 12;
      dog(x + 36 + run, y + 58, s, 1, "walk", s * 3), oval(x + 84 + run * 0.6, y + 54, 5, 5, "#c98a4a"), r(x + 82 + run * 0.6 + Math.sin(s * 9) * 2, y + 53 + Math.cos(s * 9) * 2, 2, 2, "#5a3427");
    } else {
      // A slow one: a cup and its steam under the moon, and two hearts
      r(x, y, w, h, "#3a3f78"), oval(x + 88, y + 17, 9, 9, "#ffe9b8");
      for (let i = 0; i < 12; i++) r(x + ((i * 37) % w), y + ((i * 23) % 40), 1, 1, "#ffffff");
      r(x, y + 54, w, 14, "#6a4a5c"), oval(x + 50, y + 55, 17, 3, "#c4b0c0"), r(x + 38, y + 34, 25, 20, "#fff6e6"), r(x + 62, y + 39, 6, 2, "#fff6e6"), r(x + 66, y + 39, 2, 9, "#fff6e6"), r(x + 62, y + 47, 6, 2, "#fff6e6"), r(x + 40, y + 35, 21, 2, "#7a4531");
      wisp(x + 46, y + 32, s, 16), wisp(x + 55, y + 32, s + 2, 14);
      const up = ((T - 20) * 3.4) % 30;
      c.globalAlpha = 1 - up / 30, r(x + 48, y + 26 - up, 2, 2, "#ff7a8a"), r(x + 51, y + 26 - up, 2, 2, "#ff7a8a"), r(x + 48, y + 28 - up, 5, 1, "#ff7a8a"), r(x + 49, y + 29 - up, 3, 1, "#ff7a8a"), c.globalAlpha = 1;
    }
    if (flick) r(x, y, w, h, "#ffffff18");
    c.restore();
    // The beam from the booth, and stars when it's a big night
    c.globalAlpha = 0.09 + (party ? 0.08 : 0);
    for (let i = 0; i < 12; i++) r(x + i * 1.5, y + h - 2 + i * 7, w - i * 3, 7, "#fff6d0");
    c.globalAlpha = 1;
    if (party) for (let i = 0; i < 12; i++) r(x - 4 + ((i * 10 + Math.floor(s * 6) * 5) % (w + 6)), y - 6, 2, 2, "#ffe45e");
  },
};

// ---- Coral Café
function coral(x, y, size, color) {
  stamp(["coral", size, color].join(), x, y, [-size - 4, -size * 1.5 - 4, size * 2 + 8, size * 1.5 + 7], (m) => {
    const grow = (a, b, dir, long, w, deep) => {
      const X = a + Math.sin(dir) * long, Y = b - Math.cos(dir) * long;
      m.limb(a, b, w, X, Y, w * 0.75, color, { gloss: 1 });
      if (deep) for (const k of [-0.55, 0.1, 0.6]) grow(X, Y, dir + k + deep * 0.05, long * 0.68, w * 0.72, deep - 1);
      else m.ball(X, Y, w, w, shade(color, 4));
    };
    grow(0, 0, 0, size * 0.5, size * 0.13, 2);
  });
}
const reef = {
  back(night, dusk, t) {
    const L = Math.ceil(W / 2);
    skyFill(["#7fe0ea", "#3fb0d0", "#2a86b8"], ["#8ad0d8", "#4a90c0", "#3a62a4"], ["#1c4a8a", "#17366e", "#122a58"], 190);
    // Light falls in from above.
    c.globalAlpha = night ? 0.07 : 0.2;
    for (let k = 0; k < 6; k++) for (let y = 0; y < 206; y++) r(-L + 6 + k * 34 - y * 0.28, y, 8 + (k % 3) * 5 + y * 0.05, 1, "#eaffff");
    c.globalAlpha = 1;
    const far = night ? "#1d3f78" : "#3a93bd";
    hill(-60, 208, 60, 66, far), hill(50, 208, 70, 52, far), hill(0, 208, 50, 34, shade(far, 2));
    if (t > 4) stamp("shipwreck", 12, 176, [-74, -112, 150, 124], (m) => {
      const hull = "#7a5a4c";
      for (let i = 0; i < 40; i++) m.slab(-62 + i * 0.7, -34 + i, 112 - i * 1.5, 1, i % 8 === 7 ? "#5a4038" : hull, { corner: 0, round: 0.7 });
      m.next().slab(24, -56, 34, 24, "#8a6a58", { corner: 1 }).slab(22, -60, 38, 5, "#9a7a64").next();
      for (const x of [32, 45]) m.ball(x, -44, 3.6, 3.6, "#d9a24e").next().ball(x, -44, 2.2, 2.2, "#2a4a68").next();
      m.limb(-14, -34, 3, -22, -104, 2, "#6a4c40").limb(-48, -76, 1.4, 14, -86, 1.4, "#6a4c40").next();
      for (let i = 0; i < 26; i++) m.slab(-43 + i * 0.4, -74 + i, 48 - i * 0.9 - (i > 18 ? (i % 3) * 4 : 0), 1, i % 9 === 4 ? "#b9b09a" : "#d9d0b8", { corner: 0, level: i < 3 ? 4 : 3 });
      for (const x of [-46, -28, -8, 10]) m.next().ball(x, -14, 3.4, 3.4, "#2a3a50");
      m.next().ball(-54, -30, 5, 3, "#5fae78").ball(40, -61, 6, 2.4, "#5fae78").ball(-20, 2, 7, 3, "#5fae78");
    });
    coral(-74, 210, 40, "#ff8f7a"), coral(72, 210, 34, "#f2b04e"), coral(-44, 206, 26, "#c98ae0"), coral(44, 206, 24, "#ff7aa0");
    softGround(roadGround, night ? ["#7a86a4", "#8a94ac", "#9aa2b4", "#b0b4c0"] : ["#d9c79a", "#e4d3a8", "#eddfb8", "#f7ecce"], 0.9);
    c.globalAlpha = 0.24;
    for (let i = 0; i < 34; i++) { const x = ((i * 53) % W) - L, y = 212 + ((i * 37) % 180); for (let k = 0; k < 14; k++) r(x + k, y + Math.sin(k * 0.6 + i) * 2, 1, 1, "#ffffff"); }
    c.globalAlpha = 1;
    for (let i = 0; i < 13; i++) {
      const x = ((i * 71 + 9) % W) - L, y = 246 + ((i * 47) % 146);
      if (i % 3 === 0) stamp("starfish" + (i % 2), x, y, [-6, -6, 13, 13], (m) => { for (let k = 0; k < 5; k++) m.limb(0, 0, 1.8, Math.cos(k * 1.257 - 1.57) * 5, Math.sin(k * 1.257 - 1.57) * 4, 0.9, i % 2 ? "#ff8f6a" : "#f2b04e"); });
      else stamp("shell" + (i % 3), x, y, [-5, -5, 11, 9], (m) => m.ball(0, 0, 4, 3, ["", "#ffd0dc", "#fff4e0"][i % 3], { floor: 2 }).dot(-1, -2, 1, 4, solid("#d9a0a8")).dot(1, -2, 1, 4, solid("#d9a0a8")));
    }
  },
  fore(night, dusk, t) {
    const L = Math.ceil(W / 2);
    coral(-L + 6, 318, 24, "#ff7aa0"), coral(L - 4, 286, 22, "#c98ae0");
    if (t > 0) for (const [x, tone] of [[-52, "#ffc4d2"], [-24, "#c4e6f4"]]) shadowUnder(x, 326, 12), stamp("shellseat" + tone, x, 326, [-15, -24, 31, 27], (m) => { m.ball(0, -10, 13, 12, tone, { gloss: 1, floor: -3 }); for (let i = -2; i < 3; i++) m.next().limb(i, -5, 0.8, i * 4.6, -18 + Math.abs(i) * 2, 0.8, shade(tone, 2)); m.next().ball(0, -4, 11, 4, "#fff6ee"); });
    if (t > 1) for (const [x, y, tone] of [[-L + 22, 262, "#a86ad8"], [L - 24, 262, "#ff8a5a"]]) stamp("seafan" + tone, x, y, [-19, -40, 39, 43], (m) => { for (let i = -4; i < 5; i++) { const X = i * 4, Y = -34 + Math.abs(i) * 3.4; m.limb(0, 0, 1.4, X, Y, 0.8, tone); for (let k = 3; k < 8; k++) m.limb((X * k) / 8, (Y * k) / 8, 0.7, (X * k) / 8 + 3, (Y * k) / 8 - 3, 0.6, shade(tone, 4)); } });
    if (t > 3) stamp("chest", L - 26, 322, [-19, -30, 39, 34], (m) => {
      m.ball(0, -17, 15, 10, "#8a5232", { floor: -17, gloss: 1 }).slab(-1, -27, 4, 11, brassy).next().ball(0, -15, 13, 5, "#f2bd3a", { gloss: 1 });
      for (const [a, b, tone] of [[-8, -17, "#ff6277"], [6, -18, "#6fc4dc"], [0, -19, "#fff6e6"], [-3, -16, "#ffe45e"]]) m.next().ball(a, b, 2, 2, tone, { gloss: 1 });
      m.next().slab(-15, -13, 31, 13, "#a8683f", { corner: 1, gloss: 1 }).slab(-1, -13, 4, 13, brassy).next().slab(-1, -11, 4, 4, "#fff0b0");
    });
  },
  live(s, party, t) {
    const L = W / 2;
    // A school of little ones that turn together
    for (let i = 0; i < 11; i++) {
      const way = Math.cos(s * 0.16) > 0 ? 1 : -1, x = Math.sin(s * 0.16) * 84 + Math.sin(i * 2.3) * 17, y = 84 + Math.cos(s * 0.5) * 9 + Math.cos(i * 3.1) * 12 + Math.sin(s * 3 + i) * 1;
      flake(x, y, 4, 2, "#ffb23c"), flake(x + (way > 0 ? -2 : 4), y - (Math.floor(s * 6 + i) & 1), 2, 3, "#ff8f4a"), flake(x + (way > 0 ? 3 : 0), y, 1, 1, "#3a2230");
    }
    for (const [x, y, n] of [[-L + 5, 250, 0], [L - 10, 244, 1], [-L + 16, 232, 2]]) for (let j = 0; j < 46; j++) flake(x + Math.sin(j * 0.13 - s * 1.3 + n) * (j * 0.09), y - j, 3 - (j > 30 ? 1 : 0), 1, j % 7 < 3 ? "#3f9a6a" : "#58b478");
    for (let i = 0; i < 9; i++) { const k = (s * 0.13 + i / 9) % 1, x = ((i * 47) % W) - L + Math.sin(s * 2 + i) * 3; oval(x, 240 - k * 200, 1 + (i % 2), 1 + (i % 2), "#dffaff90"); }
    if (t > 2) for (let i = 0; i < 4; i++) {
      const x = [-70, 66, -36, 38][i] + Math.sin(s * 0.4 + i) * 5, y = [112, 100, 74, 66][i] + Math.sin(s * 0.9 + i * 2) * 5, f = Math.floor(s * 3 + i) % 4;
      glow(Math.round(x), Math.round(y), 18, ["#ff9ad070", "#8ff0ff70"][i % 2]);
      stamp(["jelly", i % 2, f].join(), x, y, [-9, -10, 19, 30], (m) => { for (let k = -2; k < 3; k++) for (let j = 0; j < 5; j++) m.dot(k * 3 + Math.round(Math.sin(j + f * 1.57 + k) * 1), 1 + j * 3, 1, 3, solid(i % 2 ? "#bff4ff" : "#ffc4e4")); m.ball(0, 0, 7 + (f & 1), 6.6 - (f & 1), i % 2 ? "#8fe4f4" : "#ff9ad0", { floor: 1, gloss: 1 }); });
    }
    // Over the roof they go. During whale song a whole family.
    for (let i = 0; i < (party ? 3 : 1); i++) {
      const k = ((s * (party ? 0.045 : 0.022) + i * 0.13) % 1) * (W + 170) - W / 2 - 85, y = 74 + i * 25 + Math.sin(s * 0.6 + i) * 5, f = Math.floor(s * 1.6 + i) % 4, z = i ? 0.6 : 1;
      stamp(["seawhale", f, z].join(), k, y, [-46, -24, 93, 48], (m) => { const w = [0, -3, 0, 3][f]; m.limb(-22, -1, 5, -34, w, 2, "#5a86b8").ball(-37, w - 4, 6, 2.6, "#5a86b8", { tilt: 0.6 }).ball(-37, w + 4, 6, 2.6, "#5a86b8", { tilt: -0.6 }).next().ball(2, 0, 29, 13, "#6a98c8", { gloss: 1 }).next().ball(8, 6, 21, 7, "#dcebf4", { floor: 12 }).next().ball(2, 11 + w * 0.5, 9, 3, "#5a86b8", { tilt: 0.5 }).dot(22, -2, 2, 2, dark).dot(18, 3, 8, 1, solid("#4a6a94")).dot(20, 1, 2, 1, solid("#ff9ab0")); m.resize(z); });
    }
  },
};

// ---- Lantern Night Market
function paperLantern(x, y, tone = "#e8483c", size = 1, sway = 0) {
  glow(Math.round(x), Math.round(y), Math.round(17 * size), "#ff8a4a70");
  stamp(["lantern", tone, size].join(), x + sway, y, [-9, -11, 19, 25], (m) => { m.slab(-3, -8, 7, 2, "#d9a24e").slab(-3, 6, 7, 2, "#d9a24e").next().ball(0, 0, 7, 6.6, tone, { gloss: 1 }).dot(-4, -4, 1, 8, solid(shade(tone, 4))).dot(0, -5, 1, 10, solid("#ffd98a")).dot(4, -4, 1, 8, solid(shade(tone, 4))).dot(0, 8, 1, 4, solid("#ffd76a")); m.resize(size); });
}
const market = {
  back(night, dusk, t) {
    const L = Math.ceil(W / 2);
    seed = 505;
    skyFill(["#241f52", "#4a3a7a", "#8a5a8a"], ["#241f52", "#4a3a7a", "#8a5a8a"], ["#171840", "#3a3070", "#80527f"], 150);
    // Houses stacked up on both sides, every window lit
    for (const [x, w, top, wall] of [[-L, 34, 62, "#5a4a7a"], [-60, 30, 84, "#4a4470"], [-32, 26, 70, "#574a80"], [-8, 32, 92, "#4a4070"], [22, 26, 74, "#5a4a7c"], [46, 28, 88, "#4c4474"], [72, 30, 58, "#5e4c7e"]]) {
      box(x, top, w, 150, wall, shade(wall, 0));
      for (let i = -3; i < w + 3; i++) r(x + i, top - 3 - (i < 2 || i > w - 3 ? 2 : 0), 1, 5, i % 3 ? "#2f2a50" : "#453c6a");
      for (let y = top + 9; y < 190; y += 17) for (let a = x + 5; a < x + w - 7; a += 11) {
        const on = rand(), tone = on < 0.62 ? pick(["#ffd98a", "#ffc46a", "#ffe9b0"]) : on < 0.75 ? "#ff9ab0" : "#3a3560";
        r(a - 1, y - 1, 8, 10, shade(wall, 1)), r(a, y, 6, 8, tone), r(a + 3, y, 1, 8, shade(wall, 1));
        if (on < 0.75) lights.push(() => (r(a, y, 3, 8, tone), r(a + 4, y, 2, 8, tone)));
      }
    }
    // Signs that glow, one above another
    for (const [x, y, tall, tone, k] of [[-74, 96, 34, "#ff5a7a", 0], [-41, 104, 28, "#5ae0d0", 1], [29, 100, 30, "#ffd24a", 2], [66, 92, 36, "#7ab0ff", 3]]) lights.push(() => {
      glow(x, y + tall / 2, 24, tone + "70"), box(x - 6, y, 12, tall, "#231c40", tone);
      if (k === 0) for (let i = 0; i < 4; i++) oval(x, y + 6 + i * 7, 3 - (i % 2), 2, tone);
      else if (k === 1) r(x - 3, y + 6, 6, 5, tone), r(x + 3, y + 7, 2, 2, tone), r(x - 2, y + 15, 1, 8, tone), r(x + 1, y + 14, 1, 9, tone);
      else if (k === 2) for (let i = 0; i < 3; i++) r(x - 3, y + 6 + i * 8, 7, 1, tone), r(x, y + 5 + i * 8, 1, 6, tone);
      else for (let i = 0; i < 4; i++) r(x - 3 + (i % 2) * 2, y + 5 + i * 7, 5, 4, tone);
    });
    const string = (y, sag, from) => { for (let x = -L; x <= L; x++) r(x, y + sag * (1 - (x / L) ** 2), 1, 1, "#2a2348"); for (let i = 0; i < 7; i++) { const x = -L + 14 + i * 27; if (i % 2 === from || t > 3) lights.push(() => paperLantern(x, Math.round(y + sag * (1 - (x / L) ** 2)) + 10, ["#e8483c", "#f2a03c", "#e8607a"][i % 3], 0.8)); } };
    string(56, 12, 0), string(96, 14, 1);
    if (t > 3) string(76, 13, 0);
    // Wet stones, with everything above shining in them
    paving(roadGround, "#4a4468", { size: 26, worn: 0.3 });
    lights.push(() => { c.globalAlpha = 0.26; for (let i = 0; i < 30; i++) { const x = ((i * 59) % W) - L, y = 214 + ((i * 43) % 170), tone = ["#ffb05a", "#ff6a7a", "#5ae0d0", "#ffd24a", "#7ab0ff"][i % 5]; for (let j = 0; j < 14; j++) r(x + Math.sin(j * 1.3 + i) * 2, y + j, 5 - Math.abs(j - 7) * 0.4, 1, tone); } c.globalAlpha = 1; });
  },
  fore(night, dusk, t) {
    const L = Math.ceil(W / 2);
    if (t > 0) for (const [x, y, a, b] of [[-L + 14, 326, "#e8607a", "#fff4e4"], [L - 10, 300, "#5aa9b8", "#fff4e4"], [-L + 40, 336, "#f2b04e", "#d8584a"]]) stamp("parasol" + a, x, y, [-24, -26, 49, 30], (m) => { m.limb(-12, 0, 1, 0, -12, 1, "#8a5a3c").next().ball(3, -11, 19, 12, a, { gloss: 1, tilt: -0.24 }).next().ball(3, -11, 13, 8, b, { tilt: -0.24 }).next().ball(3, -11, 8, 5, a, { tilt: -0.24 }); for (let i = 0; i < 8; i++) m.dot(3 + Math.cos(i * 0.785) * 15, -11 + Math.sin(i * 0.785) * 9, 1, 1, solid("#7a4a3c")); });
    if (t > 2) {
      stamp("dumpcart", L - 25, 268, [-24, -52, 49, 56], (m) => {
        for (const x of [-18, 18]) m.limb(x, -14, 1.2, x, -42, 1.2, "#8a5232");
        m.next().slab(-20, -18, 41, 15, "#a8483c", { corner: 1, gloss: 1 }).dot(-17, -13, 35, 1, solid("#ffd76a")).next().slab(-22, -21, 45, 4, "#c98350", { corner: 1 });
        for (const [x, n] of [[-10, 3], [7, 2]]) for (let i = 0; i < n; i++) m.next().slab(x - 7, -26 - i * 5, 15, 5, "#e2bf82", { corner: 1, gloss: 1 }).dot(x - 6, -24 - i * 5, 13, 1, solid("#a87a4c"));
        for (const x of [2, 7, 12]) m.next().ball(x, -32, 2.4, 2, "#fff6ea");
        m.next().slab(-23, -46, 47, 6, "#d8483c", { corner: 2, gloss: 1 }); for (let i = -20; i < 22; i += 8) m.dot(i, -46, 4, 7, solid("#fff0dc"));
        m.next().ball(-12, -2, 4, 4, "#5a4038").ball(12, -2, 4, 4, "#5a4038");
      });
      lights.push(() => glow(L - 25, 238, 26, "#ffb86a80"));
    }
  },
  live(s, party, t) {
    const L = W / 2;
    if (t > 1) {
      const f = Math.floor(s * 2.4) % 4, up = [0, 3, 5, 3][f];
      shadowUnder(-L + 18, 270, 10);
      stamp("luckycat" + f, -L + 18, 270, [-14, -34, 29, 37], (m) => {
        m.ball(0, -8, 10, 8, "#fffaf2", { gloss: 1 }).next().ball(0, -20, 9, 8, "#fffaf2", { gloss: 1 }).limb(-6, -25, 2.4, -7, -30, 1, "#fffaf2").limb(6, -25, 2.4, 7, -30, 1, "#fffaf2").next().limb(9, -9, 2.6, 11, -16 - up, 3, "#fffaf2");
        m.dot(-5, -21, 2, 1, dark).dot(4, -21, 2, 1, dark).dot(-1, -18, 2, 1, solid("#ff8a8a")).dot(-7, -28, 1, 2, solid("#ffb0b0")).dot(7, -28, 1, 2, solid("#ffb0b0")).dot(-7, -13, 15, 2, solid("#d8394a")).next().ball(0, -10, 2, 2, "#ffd24a", { gloss: 1 }).next().ball(0, -5, 4, 3.4, "#f2bd3a", { gloss: 1 });
      });
    }
    if (t > 2) wisp(L - 34, 240, s, 16), wisp(L - 18, 244, s + 3, 14);
    // The dragon goes round and round above the roofs.
    if (t > 4) {
      const at = (k) => [Math.sin(k * 0.55) * 66, 104 + Math.sin(k * 1.1) * 17];
      for (let i = 13; i >= 0; i--) {
        const [x, y] = at(s * 0.7 - i * 0.16);
        if (i) stamp("dragonbit" + (i % 2) + (i > 9), x, y, [-8, -8, 17, 17], (m) => { const z = i > 9 ? 3.4 : 5.6; m.ball(0, 0, z, z, i % 2 ? "#e8483c" : "#f2a03c", { gloss: 1 }).next().ball(0, -z + 1, 1.6, 1.6, "#ffe08a"); });
        else { const way = at(s * 0.7 + 0.1)[0] > x ? 1 : -1; glow(Math.round(x), Math.round(y), 20, "#ff9a4a60"); stamp("dragonhead" + way, x, y, [-15, -14, 31, 28], (m) => m.ball(0, 0, 8, 7, "#e8483c", { gloss: 1 }).ball(7 * way, 2, 5, 4, "#f2a03c", { gloss: 1 }).next().limb(-3 * way, -6, 1.4, -9 * way, -11, 0.8, "#ffe08a").limb(1 * way, -6, 1.4, -4 * way, -12, 0.8, "#ffe08a").next().ball(2 * way, -2, 2.4, 2.4, "#ffffff").dot(2 * way, -2, 1, 1, dark).dot(9 * way, 5, 1, 2, glint).next().limb(-6 * way, 4, 1.6, -10 * way, 8, 0.8, "#ffd76a")); }
      }
    }
    if (party) for (let i = 0; i < 14; i++) { const k = (s * 0.07 + i / 14) % 1, x = ((i * 53) % W) - L + Math.sin(s * 0.8 + i) * 7; c.globalAlpha = Math.min(1, (1 - k) * 3); paperLantern(x, 250 - k * 240, ["#f2a03c", "#e8607a"][i % 2], 0.6); c.globalAlpha = 1; }
    softRain(s, 0.75);
  },
};
function softRain(s, force) {
  const L = W / 2;
  c.globalAlpha = force;
  for (const [many, fast, long, tone] of [[22, 170, 4, "#bcd6f04d"], [18, 260, 7, "#d5ecff80"]]) for (let i = 0; i < many; i++) flake(((i * 59 + long * 7 + W * 9) % W) - L, (s * (fast + (i % 7) * 16) + i * 83) % (H + 24) - 12, 1, long, tone);
  for (let i = 0; i < 10; i++) { const q = s * 1.6 + i * 0.37, k = q % 1; if (k < 0.5) ripple(((i * 97 + Math.floor(q) * 41) % W) - L, 244 + ((i * 53 + Math.floor(q) * 29) % 110), 1 + k * 8, 0.8 - k * 1.6); }
  c.globalAlpha = 1;
}

// ---- Vinyl Valley: hills with grooves in them
function recordHill(x, y, R, tone, label) {
  const squash = 0.62;
  for (let a = -R; a <= R; a++) {
    const top = Math.sqrt(Math.max(0, R * R - a * a)) * squash;
    for (let j = 0; j < top; j++) {
      const d = Math.hypot(a, j / squash);
      r(x + a, y - j, 1, 1, d < R * 0.09 ? "#fff4dc" : d < R * 0.32 ? (d > R * 0.29 ? shade(label, 2) : label) : Math.floor(d) % 4 === 0 ? shade(tone, 2) : (a * 0.8 - j) % 46 > 38 && d % 9 < 6 ? shade(tone, 4) : tone);
    }
    r(x + a, y - Math.round(top), 1, 1, shade(tone, 5));
  }
}
const vinyl = {
  back(night, dusk, t) {
    const L = Math.ceil(W / 2);
    skyFill(["#7ad0e8", "#f7c8dc", "#ffe6b8"], ["#7a4ab0", "#f0809a", "#ffc88a"], ["#1c1748", "#4a2f80", "#b0508a"], 160);
    if (night) starfield(70, 90);
    // A sun with bands across it
    for (let i = -26; i < 27; i++) if (!(i > 2 && (i + 40) % 6 < Math.floor((i + 8) / 9))) { const w = Math.round(26 * Math.sqrt(1 - (i / 27) ** 2)); r(-w - 4, 96 + i, w * 2, 1, css(solid(["#ffe58a", "#ffc46a", "#ff9a7a", "#ff7a9a"][Math.min(3, Math.floor((i + 26) / 13))]))); }
    cloud(-58, 66, 3), cloud(62, 80, 3);
    recordHill(-66, 206, 78, night ? "#3f3a72" : "#6a5fa8", "#f2a03c");
    recordHill(76, 206, 66, night ? "#2f5470" : "#4a9aa8", "#ff7a9a");
    recordHill(6, 208, 52, night ? "#5a3a6a" : "#a85f98", "#ffe08a");
    if (t > 4) {
      stamp("bigstage", 0, 150, [-66, -104, 133, 108], (m) => {
        for (const x of [-58, 56]) { m.limb(x, 0, 2, x, -88, 2, "#8a90a8").limb(x + 5, 0, 1, x + 5, -88, 1, "#a9b0c4"); for (let y = -84; y < 0; y += 8) m.dot(x, y, 5, 1, solid("#cfd4e2")); }
        m.next().slab(-64, -96, 129, 10, "#4a3a7a", { corner: 2, gloss: 1 }).next().slab(-52, -86, 105, 64, "#3a2f62", { corner: 1, round: 0.2 });
        for (let i = 0; i < 9; i++) m.next().slab(-50 + i * 11.6, -86, 9, 14 + Math.abs(i - 4) * 4, "#d8486a", { corner: 2, gloss: 1 });
        for (let i = 0; i < 12; i++) m.dot(-58 + i * 10.6, -91, 3, 3, solid(["#ffe45e", "#ff9ac0", "#8ff0ff"][i % 3]));
      });
      c.save(), c.translate(0, 84), c.scale(2, 2), lettering("ORIGIN", 0, 0, "#ffe6a8"), c.restore();
    }
    softGround(roadGround, night ? ["#3f6a5c", "#4a7a62", "#5a8a68", "#6f9e74"] : ["#6aa85c", "#7ab862", "#8cc66c", "#a6d880"], 1);
    for (let k = 1; k < 7; k++) for (let a = 0.05; a < 3.1; a += 0.012) { const R = k * 34; r(Math.cos(a) * R, 206 + Math.sin(a) * R * 0.75, 1, 1, "#ffffff22"); }
    for (let i = 0; i < 30; i++) { const x = ((i * 67) % W) - L, y = 246 + ((i * 41) % 150); r(x - 1, y, 3, 1, ["#ff9ac0", "#ffe45e", "#ffffff"][i % 3]), r(x, y - 1, 1, 3, ["#ff9ac0", "#ffe45e", "#ffffff"][i % 3]); }
  },
  fore(night, dusk, t) {
    const L = Math.ceil(W / 2);
    if (t > 0) for (const [x, y, a] of [[-40, 324, "#e4705c"], [52, 334, "#4a9ac0"]]) { for (let j = 0; j < 17; j++) for (let i = -23 - j * 0.5; i < 23 + j * 0.5; i++) r(x + i, y - 12 + j, 1, 1, (Math.floor((i + 60) / 5) + Math.floor(j / 4)) % 2 ? a : "#fff4e4"); stamp("basket", x + 10, y - 2, [-9, -14, 19, 16], (m) => m.limb(-6, -6, 0.9, 0, -12, 0.9, "#8a5f38").limb(0, -12, 0.9, 6, -6, 0.9, "#8a5f38").next().slab(-7, -7, 15, 8, "#c98f58", { corner: 2 }).dot(-6, -4, 13, 1, solid("#8f5f38"))); }
    if (t > 1) stamp("crates", -L + 15, 270, [-16, -34, 33, 37], (m) => { for (const [y, tone] of [[0, "#c98350"], [-15, "#b8743f"]]) { for (let i = 0; i < 6; i++) m.next().slab(-11 + i * 4, y - 18, 3, 12, ["#ff7a9a", "#ffe08a", "#6fc4dc", "#8ac07a", "#f2a03c", "#b58af0"][(i + (y ? 2 : 0)) % 6], { corner: 0 }); m.next().slab(-13, y - 12, 27, 12, tone, { corner: 1, gloss: 1 }).dot(-11, y - 7, 23, 1, solid("#7a4a2c")); } });
    if (t > 2) for (const [x, y] of [[L - 14, 270], [-L + 12, 312]]) stamp("speakers", x, y, [-14, -52, 29, 56], (m) => { for (const k of [0, -26]) { m.next().slab(-12, k - 25, 25, 25, "#3a3444", { corner: 1, gloss: 1 }).next().ball(0, k - 10, 8, 8, "#1f1c28").next().ball(0, k - 10, 5, 5, "#6a627a", { gloss: 1 }).next().ball(0, k - 20, 2.6, 2.6, "#8a8296"); } });
  },
  live(s, party, t) {
    const L = W / 2;
    if (t > 4 || party) for (let i = 0; i < (party ? 6 : 3); i++) {
      const x = -50 + i * (party ? 20 : 50), a = Math.sin(s * (party ? 1.4 : 0.5) + i * 1.7) * 0.5, tone = ["#ff9ac0", "#8ff0ff", "#ffe45e"][i % 3];
      c.globalAlpha = 0.17;
      for (let j = 0; j < 62; j++) r(x + a * j - j * 0.06, 116 - j, 3 + j * 0.13, 1, tone);
      c.globalAlpha = 1;
    }
    if (t > 3) {
      const f = Math.floor(s * 5) % 4;
      line(48, 40, 48, 62, "#cfd4e2"), glow(48, 72, 24, "#ffffff50");
      stamp("mirrorball" + f, 48, 72, [-11, -12, 23, 23], (m) => { m.ball(0, 0, 9.6, 9.6, "#b9c4d8", { gloss: 1 }); for (let y = -7; y < 8; y += 3) for (let x = -8; x < 9; x += 3) if (x * x + y * y < 76) m.dot(x, y, 2, 2, solid(["#ffffff", "#8fa4c4", "#d8e2f0", "#ffc4e4"][(x + y * 2 + f + 40) % 4])); });
      for (let i = 0; i < 12; i++) { const a = s * 0.4 + i * 0.524; flake(Math.cos(a) * L * 0.95, 200 + Math.sin(a * 2 + i) * 74, 2, 1, "#ffffffa0"); }
    }
    for (let i = 0; i < (party ? 12 : 4); i++) {
      const k = (s * 0.16 + i / (party ? 12 : 4)) % 1, x = ((i * 61 + 20) % W) - L + Math.sin(s * 2 + i) * 6, y = 210 - k * 150, tone = ["#ff7a9a", "#6a5fc0", "#f2a03c"][i % 3];
      c.globalAlpha = Math.sin(k * Math.PI), flake(x, y, 3, 2, tone), flake(x + 2, y - 6, 1, 7, tone), flake(x + 3, y - 6, 2, 2, tone), c.globalAlpha = 1;
    }
  },
};

// ---- Sunflower Sea
function sunflower(x, y, tall, face = 5) {
  stamp(["sunflower", tall, face].join(), x, y, [-face - 5, -tall - face - 4, face * 2 + 11, tall + face + 7], (m) => {
    m.limb(0, 0, 1.2, 0, -tall, 1, "#5a9a48").limb(0, -tall * 0.35, 1.8, face, -tall * 0.5, 0.8, "#6fae52").limb(0, -tall * 0.5, 1.8, -face, -tall * 0.66, 0.8, "#6fae52").next();
    for (let i = 0; i < 12; i++) m.ball(Math.cos(i * 0.524) * face, -tall + Math.sin(i * 0.524) * face * 0.9, face * 0.42, face * 0.34, i % 2 ? "#ffc93c" : "#ffb02e", { tilt: i * 0.524 });
    m.next().ball(0, -tall, face * 0.58, face * 0.54, "#7a4a2c").dot(-1, -tall - 1, 1, 1, solid("#a8683f")).dot(1, -tall + 1, 1, 1, solid("#a8683f"));
  });
}
const flowers = {
  back(night, dusk, t) {
    const L = Math.ceil(W / 2);
    skyFill(["#5ab4ee", "#a8dcf6", "#fff2cf"], ["#7a68c0", "#ff9a86", "#ffe0a0"], ["#171c4c", "#2f4480", "#6a7ab0"], 160);
    if (night) starfield(90, 110), moonDisc(-54, 66, 13);
    else glow(-52, 70, 62, "#fff2b0b0"), oval(-52, 70, 12, 12, "#fffbe0");
    cloud(-10, 58, 4), cloud(64, 78, 3), cloud(-74, 104, 3);
    hill(-70, 208, 74, 72, night ? "#5a6a4a" : "#a8b84a"), hill(66, 208, 84, 82, night ? "#6a6a44" : "#d0bc42"), hill(-6, 208, 90, 50, night ? "#7a7040" : "#eec83c");
    // Rows and rows of them, down to dots
    for (let row = 0; row < 17; row++) { const y = 142 + row * 3.9; for (let i = 0; i < 40; i++) { const x = -L + ((i * 11 + row * 5.3) % (W + 8)); if (y > 208 - 50 * Math.sqrt(Math.max(0, 1 - ((x + 6) / 90) ** 2)) + 4 || y > 170) r(x, y, 2 + row * 0.12, 2, i % 3 ? "#ffd23c" : "#ffb52e"), r(x + 1, y + 1, 1, 1, "#8a5230"); } }
    if (t > 4) stamp("windmill", 62, 180, [-26, -96, 53, 100], (m) => {
      for (let i = 0; i < 66; i++) m.slab(-10 - i * 0.12, -66 + i, 21 + i * 0.24, 1, "#fff4e4", { corner: 0, round: 0.8 });
      m.next().ball(0, -66, 13, 12, "#c9583f", { floor: -64, gloss: 1 }).next().slab(-5, -20, 11, 20, "#8a5232", { corner: 4 }).next().slab(-4, -46, 9, 9, "#8fc4d8", { corner: 1, gloss: 1 }).dot(0, -46, 1, 9, solid("#8a5232"));
    });
    softGround(roadGround, night ? ["#4a6a44", "#567a4a", "#648a50", "#7a9e5c"] : ["#7ab050", "#8abe56", "#9ccb60", "#b6dc78"], 1);
    // A worn path to the hatch
    for (let y = 236; y < H; y++) { const w = 26 + (y - 236) * 0.22; for (let x = -w; x < w; x++) if (noise(x / 5 + 30, y / 4) > 0.3 + (Math.abs(x) / w) ** 4 * 0.7) r(x, y, 1, 1, noise(x / 3, y / 2) > 0.6 ? "#e4c998" : "#d4b684"); }
    for (let i = 0; i < 9; i++) sunflower(-L + 4 + i * 3.4 - (i % 2) * 2, 232 + i * 2, 24 + (i % 4) * 5), sunflower(L - 3 - i * 3, 234 + i * 2, 22 + (i % 3) * 6);
  },
  fore(night, dusk, t) {
    const L = Math.ceil(W / 2);
    if (t > 0) for (const x of [-54, -26]) shadowUnder(x, 326, 13), stamp("hay", x, 326, [-15, -18, 31, 21], (m) => { m.slab(-13, -15, 27, 15, "#e6bc52", { corner: 3, gloss: 1 }).dot(-6, -15, 1, 15, solid("#b98a30")).dot(6, -15, 1, 15, solid("#b98a30")); for (let i = 0; i < 16; i++) m.dot(-11 + ((i * 7) % 23), -13 + ((i * 5) % 12), 3, 1, solid(i % 2 ? "#f7dc8a" : "#c99a3c")); });
    if (t > 1) for (const [x, y, tone] of [[L - 14, 282, "#fff4e4"], [L - 34, 292, "#c4e0f0"]]) shadowUnder(x, y, 9), stamp("beehive" + tone, x, y, [-11, -30, 23, 33], (m) => m.limb(-6, 0, 1, -6, -5, 1, "#8a5f38").limb(7, 0, 1, 7, -5, 1, "#8a5f38").next().slab(-8, -14, 17, 10, tone, { corner: 1, gloss: 1 }).dot(-2, -7, 5, 1, dark).next().slab(-8, -23, 17, 9, "#ffd98a", { corner: 1, gloss: 1 }).next().slab(-10, -27, 21, 4, "#a8b4c0", { corner: 1, gloss: 1 }));
    if (t > 2) stamp("flowerarch", -L + 26, 276, [-28, -66, 57, 70], (m) => { for (let i = 0; i <= 22; i++) { const a = (i / 22) * Math.PI, x = -Math.cos(a) * 19, y = -30 - Math.sin(a) * 26; m.ball(x, y, 4, 4, i % 2 ? "#5a9a52" : "#74b45e"); } for (const x of [-19, 19]) for (let y = -30; y < 0; y += 5) m.ball(x + ((y / 5) % 2), y + 2, 3.4, 3.6, "#5a9a52"); for (let i = 0; i < 26; i++) { const k = i / 25, a = k * Math.PI; bloom(m, i % 3 === 1 ? (i % 2 ? -19 : 19) : -Math.cos(a) * 19, i % 3 === 1 ? -4 - ((i * 7) % 26) : -30 - Math.sin(a) * 26, ["#ffd23c", "#ffffff", "#ff9a99"][i % 3], 0.9); } });
    for (const [x, y, k] of [[-L + 3, 336, 24], [L - 2, 340, 28], [L - 14, 346, 20], [-L + 12, 346, 18]]) sunflower(x, y, k, 7);
  },
  live(s, party, t) {
    const L = W / 2;
    for (let i = 0; i < 3; i++) { const x = ((i * 74 + s * (1.6 + i * 0.5) + 30) % (W + 70)) - L - 35, y = 84 - i * 13 + Math.sin(s * 0.5 + i * 2) * 4; hotAirBalloon(x, y, [13, 9, 7][i], ["#ff8f7a", "#6fb4d8", "#b58af0"][i], ["#fff2dc", "#ffe08a", "#ffffff"][i]); }
    if (t > 4) { const f = Math.floor(s * 9) % 12; stamp("sails" + f, 62, 116, [-32, -32, 65, 65], (m) => { for (let k = 0; k < 4; k++) { const a = (f / 12) * (tau / 4) + (k * tau) / 4, C = Math.cos(a), S = Math.sin(a); for (let j = 8; j < 29; j += 1) m.limb(C * j, S * j, 0.8, C * j - S * 6, S * j + C * 6, 0.8, j % 5 ? "#fffaf0" : "#d9b98c"); m.next().limb(0, 0, 1.3, C * 30, S * 30, 1, "#8a5f38").next(); } m.ball(0, 0, 2.6, 2.6, "#8a5f38"); }); }
    if (t > 3) {
      // The swing under its own little tree
      const x = L - 20, y = 340, a = Math.sin(s * 1.5) * 7;
      stamp("swingtree", x, y, [-22, -66, 45, 70], (m) => { m.limb(13, 0, 3.4, 11, -44, 2.4, "#8a5f3c").limb(11, -42, 2, -14, -48, 1.6, "#8a5f3c").next(); crown(m, 2, -52, 19, 11, leafy, 9, 3); });
      for (const k of [-8, 2]) line(x + k, y - 44, x + k + a, y - 12, "#c9a070");
      r(x - 9 + a, y - 12, 13, 2, "#a8683f");
    }
    for (let i = 0; i < 3; i++) butterflyAt(Math.sin(s * 0.3 + i * 2) * 74, 262 + Math.cos(s * 0.5 + i * 3) * 36, s + i, ["#ff9ab0", "#ffffff", "#8fc4ee"][i]);
    if (party) {
      c.globalAlpha = 0.14 + Math.sin(s) * 0.03, r(-L - 1, 0, W + 2, H, "#ffb03c"), c.globalAlpha = 0.12;
      for (let k = 0; k < 5; k++) for (let y = 60; y < 330; y += 6) r(-60 + k * 26 + (y - 60) * (0.2 + k * 0.16), y, 9 + y * 0.04, 6, "#fff2a0");
      c.globalAlpha = 1;
    }
  },
};

// ---- Dreamland
const plush = (id, x, y, area, build) => stamp("plush" + id, x, y, area, build, { grain: 0.05 });
const dreams = {
  back(night, dusk, t) {
    const L = Math.ceil(W / 2);
    seed = 919;
    skyFill(["#2a2466", "#5f4aa8", "#e09ac8"], ["#2a2466", "#5f4aa8", "#e09ac8"], ["#231f5c", "#5442a0", "#d890c4"], 190);
    starfield(120, 130);
    const bank = (y, n, tone) => { for (let i = 0; i < n; i++) cloudShape(-L + (i + 0.5) * (W / n) + (chance(i, y) - 0.5) * 14, y + chance(i, y + 1) * 5, 3 + Math.floor(chance(i, y + 2) * 3), i % 4, tone); };
    bank(150, 5, "#9a86d8");
    if (t > 4) { for (let i = 0; i < 17; i++) { const x = -78 + i * 5.6, y = 168 - i * 6; stamp("cloudstep", x, y, [-9, -5, 19, 11], (m) => m.ball(-3, 0, 4, 2.6, "#fff4ff").ball(2, -1, 5, 3, "#fff4ff").ball(5, 0, 3, 2.2, "#fff4ff"), { outline: false }); } }
    // Plushies as big as houses, peeking over
    plush("bunny", -60, 176, [-36, -96, 73, 100], (m) => { for (const k of [-1, 1]) m.limb(k * 9, -58, 6, k * 13, -86, 5, "#ffd0e0").next().limb(k * 9, -60, 3, k * 13, -84, 2.6, "#ff9ac0").next(); m.ball(0, -12, 28, 26, "#ffd0e0").next().ball(0, -46, 22, 19, "#ffdcea").next().ball(-13, -40, 4, 2.6, "#ff9ac0").ball(13, -40, 4, 2.6, "#ff9ac0").next().ball(0, -42, 2.6, 1.8, "#e0608a"); for (const k of [-9, 6]) m.dot(k, -48, 4, 1, dark).dot(k - 1, -49, 1, 1, dark).dot(k + 4, -49, 1, 1, dark); m.dot(-1, -39, 1, 2, dark).dot(1, -39, 1, 2, dark); });
    if (t > 3) plush("teddy", 56, 178, [-46, -124, 93, 128], (m) => { for (const k of [-1, 1]) m.ball(k * 20, -96, 10, 10, "#c98f5c").next().ball(k * 20, -96, 6, 6, "#f0c494").next(); m.ball(0, -22, 38, 38, "#c98f5c").next().ball(0, -16, 23, 25, "#e8bc88").next().ball(0, -72, 30, 26, "#d29a66").next().ball(0, -62, 13, 9, "#f0cfa4").next().ball(0, -66, 4, 3, "#5a3427", { gloss: 1 }); for (const k of [-15, 10]) m.dot(k, -76, 6, 1, dark).dot(k, -75, 6, 1, dark).dot(k - 1, -77, 1, 1, dark).dot(k + 6, -77, 1, 1, dark); m.dot(0, -62, 1, 4, dark).dot(-2, -58, 5, 1, dark).next().slab(-14, -48, 29, 6, "#ff7a8a", { corner: 2, gloss: 1 }).next().ball(0, -45, 5, 5, "#ff9aa8", { gloss: 1 }); });
    else plush("duck", 60, 178, [-30, -66, 61, 70], (m) => m.ball(0, -10, 26, 22, "#ffe08a").next().ball(-4, -40, 17, 16, "#ffe9a0").next().ball(-20, -37, 7, 3.6, "#ff9a4a", { gloss: 1 }).dot(-13, -43, 4, 1, dark).dot(-1, -43, 4, 1, dark).next().ball(-13, -36, 3, 2, "#ffb08a"));
    bank(180, 6, "#c8b4f0");
    bank(198, 6, "#e8d8fa");
    softGround(roadGround, ["#b8a4e4", "#c8b6ee", "#d8c8f6", "#ecdfff"], 1.1);
    for (let i = 0; i < 15; i++) cloudShape(((i * 61) % W) - L, 250 + ((i * 41) % 140), 2, i % 4, i % 2 ? "#dccff8" : "#f0e6ff");
    lights.push(() => { for (let i = 0; i < 24; i++) sparkle(((i * 73) % W) - L, 216 + ((i * 47) % 170), "#fff6c4", i % 3 ? 0 : 1); });
  },
  fore(night, dusk, t) {
    const L = Math.ceil(W / 2);
    if (t > 0) for (const [x, tone] of [[-54, "#ffc4dc"], [-22, "#c4e0f8"]]) stamp("cloudseat" + tone, x, 326, [-19, -18, 39, 21], (m) => m.ball(0, -5, 15, 5, tone).ball(-7, -9, 7, 5, tone).ball(5, -10, 8, 6, tone).next().ball(0, -12, 7, 2.6, "#ffffff"));
    if (t > 2) stamp("musicbox", L - 24, 300, [-17, -44, 35, 47], (m) => m.slab(-13, -15, 27, 15, "#e08ab4", { corner: 1, gloss: 1 }).dot(-11, -9, 23, 1, solid("#ffd76a")).next().limb(14, -8, 1, 17, -8, 1, brassy).next().ball(0, -15, 12, 2.6, "#fff0f6").next().limb(0, -16, 1, 0, -24, 1, "#ffd8e8").ball(0, -23, 6, 2.6, "#ff9ac0", { gloss: 1 }).next().ball(0, -28, 2.4, 3, "#ffe6d2").ball(0, -32, 3, 3, "#ffdcc4").next().ball(0, -34, 3.2, 2, "#8a5a48").ball(0, -37, 1.6, 1.6, "#8a5a48").next().limb(-2, -29, 0.8, -8, -36, 0.7, "#ffdcc4").limb(2, -29, 0.8, 8, -36, 0.7, "#ffdcc4"));
  },
  live(s, party, t) {
    const L = W / 2, nap = Math.sin(s * 0.9);
    // The moon breathes. It has been asleep for ages.
    glow(22, 74, 56, "#fff0c050");
    stamp("sleepmoon" + (nap > 0 ? 1 : 0), 22, 74 + nap * 1.5, [-27, -30, 55, 58], (m) => { m.ball(0, 0, 23, 23, "#ffe9b0").ball(-9, -11, 4, 3, "#f0d090").ball(12, 13, 3, 2.4, "#f0d090").next().ball(-10, 6, 4, 2.4, "#ffb8a0").ball(10, 6, 4, 2.4, "#ffb8a0"); for (const k of [-10, 5]) m.dot(k, 0, 6, 1, dark).dot(k - 1, -1, 1, 1, dark).dot(k + 6, -1, 1, 1, dark); m.next().ball(0, 9, 2 + (nap > 0 ? 1 : 0), 1.6 + (nap > 0 ? 1 : 0), "#b9705a"); m.next().ball(4, -21, 17, 8, "#8a78d8", { gloss: 1 }).limb(10, -24, 5, 24, -16, 2, "#8a78d8").ball(24, -12, 3, 3, "#ffffff"); });
    for (let i = 0; i < 3; i++) { const k = (s * 0.22 + i / 3) % 1; c.globalAlpha = Math.sin(k * Math.PI), lettering("Z", 48 + k * 22, 66 - k * 26, "#fff6d8"), c.globalAlpha = 1; }
    if (t > 1) {
      // One sheep after another over a fence. Counting them is up to you.
      for (const x of [-L + 14, -L + 26]) r(x, 256, 2, 14, "#fff4ff"); r(-L + 11, 260, 20, 2, "#fff4ff"), r(-L + 11, 265, 20, 2, "#fff4ff");
      const k = (s * 0.3) % 1.5; if (k < 1) { const x = -L - 8 + k * 62, y = 268 - Math.max(0, Math.sin(((k - 0.15) / 0.6) * Math.PI)) * 24 * (k > 0.15 && k < 0.75 ? 1 : 0); stamp("sheep" + (Math.floor(k * 14) & 1), x, y, [-11, -17, 23, 19], (m) => { const f = Math.floor(k * 14) & 1; for (const a of [-4, 4]) m.limb(a, -4, 1.2, a + (f ? 2 : -2), 0, 1, "#4a4058"); m.next().ball(0, -8, 8, 5.6, "#ffffff").ball(-4, -10, 4, 3.6, "#fff4ff").ball(4, -11, 4, 3.6, "#fff4ff").next().ball(8, -10, 3.2, 3.6, "#5a4e6a").dot(8, -11, 1, 1, glint); }); }
    }
    if (party) for (let i = 0; i < 9; i++) { const q = s * 0.55 + i * 0.31, k = q % 1, x = ((i * 53 + Math.floor(q) * 37) % W) - L, y = 40 + ((i * 29) % 60); c.globalAlpha = 1 - k; for (let j = 0; j < 14; j++) flake(x - k * 70 + j, y + k * 60 - j * 0.86, 1, 1, j < 3 ? "#ffffff" : "#ffe9a0"); c.globalAlpha = 1; }
  },
};

// ---- Origin Street
const street = {
  back(night, dusk, t) {
    const L = Math.ceil(W / 2), lit = night || dusk;
    seed = 88;
    skyFill(["#62b0ea", "#b4defa", "#fff0dc"], ["#7462bc", "#f8957e", "#ffdca0"], ["#1a1f50", "#3a4a88", "#8a86b4"], 150);
    if (night) starfield(70, 80), moonDisc(-20, 60, 12);
    cloud(-46, 58, 3), cloud(38, 70, 4);
    // The church where it all began, and the olive trees
    stamp("church3", -2, 180, [-32, -128, 65, 132], (m) => { m.slab(-23, -62, 47, 62, "#f7f2e8", { corner: 0, round: 0.3 }).next(); for (let i = 0; i < 24; i++) m.slab(-1 - i * 1.1, -86 + i, 3 + i * 2.2, 1, "#8a94a8", { corner: 0, level: i < 3 ? 4 : 3 }); m.next().slab(-7, -102, 15, 40, "#fffaf2", { corner: 0, round: 0.4 }).next(); for (let i = 0; i < 16; i++) m.slab(-1 - i * 0.6, -118 + i, 3 + i * 1.2, 1, "#7a86a0", { corner: 0 }); m.next().dot(0, -126, 1, 9, solid("#e6b64c")).dot(-2, -123, 5, 1, solid("#e6b64c")).next().ball(0, -92, 4, 5, "#7fa8c4").next().slab(-6, -24, 13, 24, "#8a5a3c", { corner: 4 }); for (const x of [-16, 13]) m.next().slab(x - 1, -44, 6, 18, "#8fb9d0", { corner: 2, gloss: 1 }); });
    for (const [x, w, top, wall, awning] of [[-L - 2, 44, 104, "#e8a08a", "#d8584a"], [L - 40, 44, 98, "#a4c4c0", "#4a8a8a"], [-L + 42, 27, 122, "#f0d29a", "#c9843c"], [L - 67, 27, 118, "#d8b0cc", "#9a5a90"]]) {
      shopfront(x, w, top, wall, awning, lit);
      box(x + 3, 132, w - 6, 9, "#3a3040", "#e2b36a"), lettering(w > 30 ? "ORIGIN" : "♥", x + w / 2, 133, "#ffe6a8");
    }
    if (t > 2) { // Her picture on the side of the house
      const x = L - 20, y = 100; stamp("mural", x, y, [-17, -4, 35, 34], (m) => { m.slab(-16, -3, 33, 31, "#ffd98a", { corner: 0, round: 0 }).next().ball(0, 12, 8, 9, "#ffd0b0").next().ball(0, 6, 9, 6, "#8a5a3c").ball(-7, 13, 3, 8, "#8a5a3c").ball(7, 13, 3, 8, "#8a5a3c").next().slab(-6, 21, 13, 7, "#6f9a7a", { corner: 2 }).dot(-4, 11, 2, 1, dark).dot(3, 11, 2, 1, dark).dot(-1, 15, 3, 1, solid("#d8584a")); });
    }
    if (t > 4) stamp("goldarch", 0, 206, [-86, -166, 173, 170], (m) => { for (const x of [-76, 76]) m.slab(x - 5, -112, 11, 112, "#e6b64c", { gloss: 1, corner: 1 }).next().slab(x - 8, -8, 17, 8, "#c9943c").slab(x - 7, -116, 15, 5, "#ffd76a").next(); for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI; m.ball(-Math.cos(a) * 76, -114 - Math.sin(a) * 40, 4.6, 4.6, "#f2bd3a", { gloss: 1 }); } m.next().slab(-38, -162, 77, 19, "#fffaf0", { corner: 3, gloss: 1 }).next().ball(0, -166, 5, 5, "#ff6277", { gloss: 1 }); });
    if (t > 4) c.save(), c.translate(0, 47), c.scale(2, 2), lettering("ORIGIN", 0, 0, "#b9781c"), c.restore();
    paving(roadGround, night ? "#8a86a4" : "#d9c4ac", { size: 22, worn: 0.5 });
    // Little flags from house to house
    for (const [y, sag] of [[84, 13], [100, 10]]) for (let i = 0; i < 24; i++) { const x = -L + 3 + i * 8, Y = y + sag * (1 - (x / L) ** 2); r(x, Y, 8, 1, "#fff4e4"), [5, 3, 1].forEach((w, j) => r(x + 1 + j, Y + 1 + j * 2, w, 2, ["#ff8f7a", "#ffd76a", "#8fc4b0", "#b9a4e4"][i % 4])); }
  },
  fore(night, dusk, t) {
    const L = Math.ceil(W / 2);
    if (t > 0) for (const x of [-L + 11, L - 11]) shadowUnder(x, 264, 10), stamp("flowerbarrel", x, 264, [-15, -36, 31, 39], (m) => { for (let i = 0; i < 14; i++) m.ball(Math.sin(i * 2.4) * 8, -20 - ((i * 5) % 11), 4, 3.6, leafy[i % 3], { tilt: i }); for (let i = 0; i < 9; i++) bloom(m, Math.sin(i * 1.9) * 9, -19 - ((i * 7) % 13), ["#ff8fa8", "#fff4d8", "#ffce65"][i % 3], 0.9); m.next().slab(-9, -15, 19, 15, "#a8683f", { corner: 2, gloss: 1 }).dot(-9, -12, 19, 1, solid("#6a4a3c")).dot(-9, -4, 19, 1, solid("#6a4a3c")); });
    if (t > 1) lamp(-L + 26, 288, 74), lamp(L - 26, 288, 74);
  },
  live(s, party, t) {
    const L = W / 2;
    if (t > 3) {
      const x = -34, y = 332;
      shadowUnder(x, y, 27);
      stamp("streetfountain", x, y, [-28, -36, 57, 40], (m) => m.ball(0, -4, 25, 6, "#d8d0c4", { gloss: 1 }).next().ball(0, -7, 22, 4.4, "#7fc4e0").next().limb(0, -7, 2.4, 0, -22, 2, "#d8d0c4").ball(0, -22, 11, 3, "#e8e2d8", { gloss: 1 }).next().ball(0, -23, 9, 1.8, "#8fd0ea").next().ball(0, -28, 2.4, 3, "#e6b64c", { gloss: 1 }));
      for (let i = 0; i < 16; i++) { const k = (s * 1.1 + i / 16) % 1, side = i % 2 ? 1 : -1; flake(x + side * (2 + k * 14), y - 30 + k * k * 24 - Math.sin(k * Math.PI) * 7, 1, 2, "#e6f8ff"); }
    }
    if (party) {
      // The parade: three flags and a drum, from one side to the other
      for (let i = 0; i < 6; i++) { const x = ((s * 24 + i * 27) % (W + 170)) - L - 30, id = [2, 37, 5, 40, 28, 41][i]; if (x > L + 24 || ![...roadFolk()].every((k) => k !== id)) continue; guest(id, x, 262 + (i % 2) * 5, "walk", s * 0.9 + i * 0.3, { seconds: s, way: 1 }); flake(x + 9, 262 - 58, 1, 34, "#8a5f38"); for (let j = 0; j < 9; j++) flake(x + 10, 205 + j, 13 - j * 0.6 + Math.sin(s * 7 + j + i) * 2, 1, ["#ff8f7a", "#ffd76a", "#8fc4b0", "#b9a4e4", "#ff9ac0", "#6fc4dc"][i]); }
      if (!calm && Math.random() < 0.12) confetti(spread(L), 60, 5, 40);
    }
  },
};
const roadScenes = [woods, drivein, reef, market, vinyl, flowers, dreams, street];

// ---- What falls or floats at the endless ones
function roadWeather(kind, s) {
  const L = W / 2;
  if (kind === "rain") softRain(s, 0.8);
  else if (kind === "stars" || kind === "fireflies") { const tone = kind === "stars" ? "#ffffff" : "#ffe45e"; for (let i = 0; i < 22; i++) if (Math.sin(s * 1.6 + i * 1.7) > -0.1) flake(((i * 61) % W) - L + Math.sin(s * 0.4 + i) * 8, 60 + ((i * 43) % 260) + Math.cos(s * 0.6 + i) * 6, 1, 1, tone); }
  else if (kind === "snow") for (let i = 0; i < 40; i++) flake(((i * 53 + Math.sin(s * 0.7 + i) * 9 + W * 3) % W) - L, (s * (14 + (i % 5) * 4) + i * 41) % H, 1 + (i % 3 === 0), 1 + (i % 3 === 0), "#ffffff");
  else if (kind === "petals") for (let i = 0; i < 18; i++) speck("petal", ((i * 47 + s * 9 + Math.sin(s + i) * 9 + W * 9) % W) - L, (s * (13 + (i % 4) * 4) + i * 47) % H, Math.floor(s * 2 + i), ["#ffb3c0", "#ffd8de", "#c9b4ff"][i % 3]);
}
