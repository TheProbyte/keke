// The four towns past Cloud Nine: a trampoline park, Mars, a ranch full of rhinestones and
// a town run by a very small dog. Everything that makes them their own is painted here:
// the view, what moves in it, their moment, and what they leave on the stand and the shop.
// The numbers are in data.js and economy.js.

// ---- The trampoline park
const boingTones = ["#ff6fa0", "#ffc22e", "#35c2b4", "#8a72ee", "#ff8a4a", "#4aa8f0"];
// Rows of trampolines, wider and taller towards you, every one with its own soft edge
function trampolines(top, night) {
  const L = Math.ceil(W / 2), rows = [9, 13, 19, 26, 35, 46, 60, 76];
  r(-L, top, W + 1, H, night ? "#332c62" : "#4d5488");
  let y = top;
  rows.forEach((h, k) => {
    const wide = 25 + k * 9.5, off = k % 2 ? wide / 2 : 0;
    for (let i = -Math.ceil(L / wide) - 1; i <= L / wide + 1; i++) {
      const x = Math.round(i * wide + off), X = Math.round((i + 1) * wide + off), tone = boingTones[(((i * 2 + k * 3) % 6) + 6) % 6],
        edge = 2 + Math.floor(k * 0.7), in1 = Math.max(1, Math.round(edge * 0.8)), w = X - x - 1;
      r(x, y, w, h - 1, tone);
      r(x, y, w, 1, shade(tone, 5));
      r(x, y, 1, h - 1, shade(tone, 4));
      r(x + w - 1, y, 1, h - 1, shade(tone, 2));
      r(x, y + h - 2, w, 1, shade(tone, 1));
      // The mat sits a little lower, so its far edge is in shadow
      const a = x + edge, b = y + in1, mw = w - edge * 2, mh = h - 1 - in1 * 2;
      if (mh < 3) { r(a, b, mw, Math.max(2, mh), "#555d92"); continue; }
      r(a, b, mw, mh, "#5d669e");
      r(a, b, mw, 1, "#343a68");
      r(a, b + 1, mw, 1, "#474e82");
      r(a, b + mh - 1, mw, 1, "#7a84bc");
      for (let j = 3; j < mh - 1; j += 3) for (let u = 2 + (j % 2); u < mw - 1; u += 4) r(a + u, b + j, 1, 1, "#6f79b2");
      // A cross in the middle of the bigger ones: jump here
      if (k > 2) for (const [cw, ch] of [[4 + k, 1], [1, 2 + Math.floor(k / 2)]]) r(a + mw / 2 - cw / 2, b + mh / 2 - ch / 2, cw, ch, "#c8d0f4");
      // Springs show between mat and pad
      if (k > 3) for (let u = 3; u < mw - 2; u += 5) r(a + u, b - 1, 1, 2, "#dfe6f6"), r(a + u, b + mh - 1, 1, 2, "#dfe6f6");
    }
    y += h;
  });
}
function bouncyCastle(x, y) {
  stamp("castle", x, y, [-40, -112, 81, 116], (m) => {
    // Two fat towers, a wall of air between them, and points on top
    for (const [a, w, h, tone, roof] of [[-26, 10, 78, "#ff6f91", "#ffc22e"], [24, 10, 66, "#4aa8f0", "#ff8a4a"]]) {
      m.next();
      for (let i = 0; i * 9 < h; i++) m.ball(a, -4 - i * 9, w, 6.4, i % 2 ? shade(tone, 4) : tone, { gloss: 1 });
      m.next();
      for (let i = 0; i < 9; i++) m.ball(a, -h - 2 - i * 2.4, w - i * 1.15, 2.6, roof);
      m.next().ball(a, -h - 25, 2.4, 2.4, "#fff4d8", { gloss: 1 });
    }
    m.next();
    for (let i = 0; i < 5; i++) m.limb(-18, -5 - i * 9, 5, 18, -5 - i * 9, 5, i % 2 ? "#ffd866" : "#ffc22e", { gloss: 0.6 });
    m.next();
    for (let i = 0; i < 4; i++) m.ball(-14 + i * 9.4, -51, 4.4, 5, "#8a72ee", { gloss: 1 });
    m.next().ball(-1, -9, 9, 13, "#463a78").slab(-10, -9, 19, 10, "#463a78", { corner: 0 });
    m.dot(-28, -50, 4, 7, solid("#7a2f52")).dot(23, -44, 4, 7, solid("#24568a"));
  }, { grain: 0.03 });
}
function bigSlide(x, y) {
  stamp("bigslide", x, y, [-32, -92, 66, 96], (m) => {
    m.slab(8, -72, 20, 72, "#8a72ee", { corner: 4, gloss: 1 });
    for (let i = 0; i < 9; i++) m.dot(11, -64 + i * 7, 14, 2, solid(i % 2 ? "#c9b8ff" : "#6a50d0"));
    // Three lanes, coming down in a long curve
    for (const [o, tone] of [[0, "#35c2b4"], [6, "#ffd866"], [12, "#ff8a4a"]]) {
      m.next();
      for (let i = 0; i < 12; i++) { const k = i / 12, q = (i + 1) / 12, f = (u) => [10 - u * 34 + o * 0.7, -70 + o + (u < 0.8 ? u ** 1.25 * 78 : 59 + (u - 0.8) * 24)]; const [a, b] = f(k), [X, Y] = f(q); m.limb(a, b, 3.4, X, Math.min(-3, Y), 3.4, tone, { gloss: 1 }); }
    }
    m.next().ball(18, -76, 13, 5, "#ff6f91", { gloss: 1 });
    m.next().limb(18, -78, 0.8, 18, -88, 0.8, "#fff4e2").next().slab(19, -89, 9, 6, "#ffc22e", { corner: 0 });
  }, { grain: 0.03 });
}
function boingPark(night, dusk) {
  seed = 616;
  const L = Math.ceil(W / 2);
  skyFill(["#46b6ee", "#9fdcf8", "#fff2d6"], ["#6a50c0", "#ff86a8", "#ffd896"], ["#191240", "#3b2a7c", "#8a52ac"], 150);
  if (night) starfield(70, 90), moonDisc(52, 62, 10);
  else glow(-50, 60, 50, dusk ? "#ffe0a0a0" : "#fff8d890");
  cloud(-50, 48, 3);
  cloud(58, 66, 4);
  cloud(-6, 40, 2);
  // Low hills, and a row of tall nets so nobody bounces away
  hill(-50, 168, 74, 20, night ? "#4a5a86" : "#8fd08a");
  hill(56, 172, 70, 26, night ? "#435280" : "#7ec484");
  for (let x = -L; x <= L; x += 4) for (let y = 116; y < 178; y += 4) r(x + ((y / 4) % 2 ? 2 : 0), y, 1, 1, night ? "#b9b4ff50" : "#ffffff80");
  for (const x of [-L + 2, -48, 48, L - 3]) {
    r(x, 110, 2, 72, "#f4f6fc"), r(x + 2, 110, 1, 72, "#8f9cc4");
    for (let i = 0; i < 10; i++) r(x, 134 + i * 5, 3, 2, boingTones[(i + x + 200) % 6]);
  }
  r(-L, 115, W + 1, 1, "#ffffffc0");
  bigSlide(68, 188);
  bouncyCastle(-60, 188);
  // Flags on a string
  for (let i = 0; i <= W; i++) {
    const x = i - L, y = 74 + Math.round(Math.abs(Math.sin((i / 46) * Math.PI)) * 7);
    r(x, y, 1, 1, "#fff8ea");
    if (i % 8 === 3) for (let j = 0; j < 5; j++) r(x - 2 + j * 0.5, y + 1 + j, 5 - j, 1, boingTones[(i >> 3) % 6]);
  }
  trampolines(186, night);
  // The foam pit at the side
  for (let i = 0; i < 26; i++) {
    const x = L - 5 - ((i * 13) % 20), y = 262 + ((i * 17) % 38), tone = boingTones[i % 6];
    box(x - 4, y - 4, 9, 8, tone, shade(tone, 1)), r(x - 3, y - 3, 7, 2, shade(tone, 5));
  }
  // Socks on a line: nobody jumps without them
  stamp("sockline", -L + 13, 288, [-16, -40, 40, 44], (m) => {
    for (const x of [-10, 18]) m.limb(x, 0, 1.2, x, -34, 1.2, "#f4f6fc");
    m.next().limb(-10, -33, 0.7, 18, -33, 0.7, "#ffd866");
    [["#ff6fa0", -5], ["#35c2b4", 3], ["#ffc22e", 11]].forEach(([tone, x]) => m.next().limb(x, -31, 2, x, -23, 2, tone).limb(x, -22, 2.1, x + 3, -21, 1.8, tone).dot(x - 2, -31, 5, 1, solid("#ffffff")).dot(x, -20, 1, 1, solid("#ffffff")).dot(x + 2, -20, 1, 1, solid("#ffffff")));
  });
  if (night || dusk) lights.push(() => {
    for (const [x, y, tone] of [[-L + 3, 112, "#ff8fc0"], [-47, 112, "#7ff0e0"], [49, 112, "#ffe07a"], [L - 2, 112, "#b8a4ff"], [-86, 82, "#ffe07a"], [-36, 94, "#ffb47a"], [86, 110, "#ffe07a"]]) glow(x, y, 15, tone + "b0"), oval(x, y, 2, 2, "#ffffff");
    // The pads light up in the dark
    if (night) for (const [y, h] of [[227, 26], [253, 35], [288, 46]]) for (let i = -2; i < 3; i++) glow(i * 44 + (h % 2 ? 20 : 0), y + h, 20, boingTones[(i + h + 6) % 6] + "48");
  });
}
// Somebody small in mid-air, arms up on the way up and down on the way down
const jumpers = [["#6a4631", "#f0c39c", "#ff6fa0", -84, 0], ["#e8c070", "#ffd9bd", "#35c2b4", -44, 1.1], ["#2f2630", "#b57a52", "#ffc22e", 45, 2.3], ["#c9643a", "#ffd8c0", "#8a72ee", 82, 3.2]];
function jumper([hair, skin, top, x, at], s, high = 1) {
  const k = ((s * 1.25 + at) % 1.6) / 1.6, up = 4 * k * (1 - k), f = k < 0.12 || k > 0.9 ? 2 : k < 0.5 ? 0 : 1,
    spin = high > 1 && Math.floor((s * 1.25 + at) / 1.6) % 3 === 0 ? 1 : 0;
  c.save();
  c.translate(snap(x), snap(190 - up * 30 * high));
  if (spin && f < 2) c.rotate(Math.round(k * 8) * (Math.PI / 4));
  stamp(["jumper", top, f].join(), 0, 0, [-10, -20, 21, 22], (m) => {
    const legs = f === 2 ? 2 : 5;
    for (const e of [-1, 1]) m.limb(e * 1.4, -legs - 2, 1.5, e * (f ? 1.8 : 3.4), -1, 1.3, "#3f5488");
    m.next().limb(0, -legs - 2, 2.6, 0, -legs - 6, 2.5, top).next();
    for (const e of [-1, 1]) m.limb(e * 2, -legs - 6, 1.1, e * (f ? 6 : 5.4), -legs - (f ? 3 : 11), 1, skin);
    m.next().ball(0, -legs - 10, 3.6, 3.4, skin).next().ball(0, -legs - 12, 3.9, 2.4, hair).dot(-2, -legs - 10, 1, 1, dark).dot(1, -legs - 10, 1, 1, dark);
  });
  c.restore();
}

// ---- Mars
function glassDome(x, y, s) {
  glow(x, y - 6, s * 1.7, "#ffe0a050");
  stamp("marsplants" + s, x, y, [-s - 2, -s - 4, s * 2 + 5, s + 8], (m) => {
    crown(m, -s * 0.3, -5, s * 0.42, 6, leafy, 6, 1);
    crown(m, s * 0.36, -4, s * 0.34, 5, leafy, 5, 2);
    // Coffee, of all things, does well here
    for (let i = 0; i < s * 0.7; i++) m.dot(-s * 0.6 + ((i * 11) % Math.ceil(s * 1.2)), -3 - ((i * 7) % 7), 2, 2, solid("#e4503f"));
  });
  for (let i = 0; i <= s; i++) {
    const w = Math.sqrt(s * s - i * i);
    r(x - w, y - i, w * 2, 1, "#d8f0f050");
    r(x - w, y - i, 1, 1, "#ffffff"), r(x + w, y - i, 1, 1, "#d8b8b0");
  }
  for (const k of [-0.5, 0, 0.5]) for (let i = 0; i <= s; i++) r(x + k * Math.sqrt(s * s - i * i), y - i, 1, 1, "#fff4ea78");
  line(x - s * 0.62, y - s * 0.4, x - s * 0.3, y - s * 0.8, "#ffffffd0", 2);
  box(x - s - 3, y, s * 2 + 7, 7, "#f3e6da", "#6a3a34");
  r(x - s - 2, y + 1, s * 2 + 5, 1, "#ffffff");
  for (let i = -s + 2; i < s; i += 7) pane(x + i, y + 3, 3, 2);
}
function rocketShip(x, y, tone = "#e4573f") {
  stamp("rocket" + tone, x, y, [-20, -88, 41, 92], (m) => {
    for (const e of [-1, 1]) m.next().limb(e * 7, -20, 3, e * 14, -3, 2.2, tone, { gloss: 1 });
    m.next().slab(-5, -8, 11, 7, "#5a5668", { corner: 1 });
    m.next();
    for (let i = 0; i < 14; i++) m.ball(0, -12 - i * 4, 9.6 - Math.max(0, i - 8) * 0.9, 5, "#fbf6f0", { gloss: 1 });
    m.next();
    for (let i = 0; i < 6; i++) m.ball(0, -65 - i * 3, 5.2 - i * 0.9, 3, tone, { gloss: 1 });
    m.next().ball(0, -46, 4.6, 4.6, "#c9a46a").next().ball(0, -46, 3.2, 3.2, "#8fdcf0", { gloss: 1 });
    m.dot(-9, -26, 19, 2, solid(tone)).dot(-9, -22, 19, 1, solid(tone));
    // A cup where the flag would go
    m.next().slab(-3, -36, 6, 6, "#a8683f", { corner: 1 }).dot(3, -35, 2, 1, solid("#a8683f")).dot(4, -34, 1, 2, solid("#a8683f")).dot(-3, -36, 6, 1, solid("#fff4e2"));
  });
}
function mars(night, dusk) {
  seed = 407;
  const L = Math.ceil(W / 2);
  // Butter-colored by day, and the evenings are blue
  skyFill(["#c4794e", "#e6ab7c", "#fbdcb8"], ["#2f3050", "#5f7ea8", "#bfe2f2"], ["#100a22", "#2f1838", "#77394a"], 150);
  if (night) {
    glow(56, 74, 60, "#a8506050");
    starfield(150, 140);
    lights.push(() => {
      // Two small moons, one of them more of a potato, and home as a blue star
      stamp("phobos", -44, 66, [-9, -8, 19, 17], (m) => m.ball(0, 0, 7, 5.2, "#c9a890", { tilt: 0.4 }).ball(-3, -1, 2, 1.6, "#a5846e").ball(3, 2, 1.6, 1.2, "#a5846e"), { outline: false });
      stamp("deimos", 64, 92, [-5, -5, 11, 11], (m) => m.ball(0, 0, 3.4, 3, "#e0c8b0"), { outline: false });
      glow(-74, 96, 9, "#8fd0ffc0"), sparkle(-74, 96, "#bfe6ff", 1);
    });
  } else if (dusk) glow(-54, 104, 62, "#d8f4ffcc"), glow(-54, 104, 26, "#ffffffd0"), oval(-54, 104, 4, 4, "#ffffff");
  else glow(-48, 66, 40, "#fff6e0a0"), oval(-48, 66, 5, 5, "#fffaf0");
  // The biggest volcano there is, then flat-topped mountains in front of it
  const far = night ? "#5a3048" : dusk ? "#5a6284" : "#c88464", mid = night ? "#6a3340" : dusk ? "#7a5a70" : "#b9643f";
  for (let i = -70; i <= 70; i++) { const top = 146 - Math.round(44 * (1 - Math.abs(i / 70) ** 1.5)) + (Math.abs(i) < 9 ? 3 - Math.round(Math.abs(i) / 4) : 0); r(38 + i, top, 1, 180 - top, i > 8 ? shade(far, 2) : far), r(38 + i, top, 1, 1, shade(far, 4)); }
  for (const [x, w, top] of [[-78, 30, 116], [-34, 17, 134], [84, 22, 122]]) for (let y = top; y < 180; y++) {
    const half = w * 0.62 + (y - top) * 0.32 + (y - top > 12 ? 4 : 0), band = Math.floor((y - top) / 5) % 3, tone = [mid, shade(mid, 4), shade(mid, 2)][band];
    r(x - half, y, half * 2, 1, tone), r(x + half * 0.4, y, half * 0.6, 1, shade(tone, 2));
    if (y === top) r(x - half, y, half * 2, 1, shade(mid, 5));
  }
  rocketShip(L - 13, 186);
  glassDome(-L + 18, 178, 21);
  // Red sand in long ripples
  const dust = "#d2744a";
  softGround(182, ["#b95d3a", "#c56842", dust, "#dd865a", "#e8996c"]);
  r(-L, 182, W + 1, 1, shade(dust, 5));
  for (let k = 0; k < 15; k++) {
    const y = 192 + k * k * 0.7 + k * 5;
    for (let x = -L; x <= L; x++) { const h = Math.sin(x * (0.09 - k * 0.003) + k * 2.1) * (1 + k * 0.2); if (noise(x / 20 + k * 7, k) > 0.42) r(x, y + h, 1, 1, "#eeab7e"), r(x, y + h + 1, 1, 1 + (k > 7 ? 1 : 0), "#ad5434"); }
  }
  for (const [x, y, w, h] of [[-26, 296, 15, 5], [L - 12, 250, 14, 5]]) {
    oval(x + 1, y + 2, w + 4, h + 3, shade(dust, 2)), oval(x, y, w + 3, h + 2, shade(dust, 5)), oval(x, y, w, h, shade(dust, 1)), oval(x + 2, y + 2, w - 4, Math.max(1, h - 3), shade(dust, 2));
  }
  for (let i = 0; i < 34; i++) {
    const y = 190 + rand() * (H - 196), x = rand() * W - L, n = 1 + Math.floor(rand() * (1.4 + (y - 178) / 46));
    r(x + 1, y + n, n + 3, 1, shade(dust, 1)), r(x, y, n + 1, n, shade("#a8502f", 3)), r(x, y, n, 1, "#eeb48c");
  }
  // Wheels were here, and a flag that says who's open
  for (let i = 0; i < 46; i++) for (const o of [0, 8]) r(-L + 22 + i * 3, 284 + i * 0.6 + o - Math.sin(i * 0.12) * 7, 2, 1, i % 2 ? "#a8502f" : "#b95d3a");
  stamp("marsflag", L - 12, 300, [-26, -46, 32, 49], (m) => m.ball(0, 0, 5, 1.8, "#b95d3a").next().limb(0, -1, 0.9, 0, -42, 0.9, "#f4ece4").next().slab(-22, -42, 22, 15, "#35a8a0", { corner: 0, round: 0.6 }).dot(-15, -38, 6, 6, glint).dot(-9, -37, 2, 1, glint).dot(-8, -36, 1, 2, glint).dot(-16, -31, 8, 1, glint));
  if (night || dusk) lights.push(() => {
    glow(-L + 18, 170, 30, "#ffdf98a0"), glow(L - 13, 140, 13, "#ffdf98b0"), oval(L - 13, 140, 3, 3, "#fff2c4");
    glow(L - 13, 100, 9, "#ff7f6fc0");
  });
}
// The one who was here first. Only ever has a look round the edge of the crater.
function martian(s) {
  const k = (s % 13) / 13, up = k < 0.08 ? k / 0.08 : k < 0.42 ? 1 : k < 0.5 ? (0.5 - k) / 0.08 : 0;
  if (!up) return;
  const look = k < 0.2 ? -1 : k < 0.32 ? 1 : 0, blink = k > 0.34 && k < 0.36;
  c.save();
  c.beginPath(), c.rect(-60, 240, 70, 57), c.clip();
  stamp(["martian", look, blink].join(), -26, snap(312 - up * 16), [-13, -26, 27, 30], (m) => {
    for (const e of [-1, 1]) m.limb(e * 3, -14, 0.9, e * 6, -21, 0.8, "#7fc85a").next().ball(e * 6, -22, 1.8, 1.8, "#ffe06a", { gloss: 1 }).next();
    m.ball(0, -7, 9.4, 8.4, "#8fdc66", { gloss: 1 }).next().ball(0, 3, 6, 5, "#7fc85a").next();
    for (const e of [-1, 1]) blink ? m.dot(e * 4 - 1, -8, 3, 1, dark) : m.ball(e * 4, -8, 3, 3.4, "#ffffff").dot(e * 4 - 1 + look, -9, 2, 3, dark);
    m.dot(-2, -3, 5, 1, solid("#3f7a34")).dot(-7, -5, 2, 1, solid("#ffa8a0")).dot(6, -5, 2, 1, solid("#ffa8a0"));
  });
  c.restore();
}

// ---- The ranch
function discoBall(x, y, R, s) {
  for (let j = -R; j <= R; j++) {
    const w = Math.sqrt(R * R - j * j);
    for (let i = -Math.floor(w); i <= w; i++) {
      const row = Math.floor((j + R) / 4), u = Math.asin(Math.max(-1, Math.min(1, i / (w || 1)))) + s * 0.6, tile = Math.floor(u * R * 0.36),
        seam = Math.floor((u - 1 / Math.max(3, w)) * R * 0.36) !== tile || (j + R) % 4 === 3, v = ((tile * 37 + row * 53) % 7 + 7) % 7;
      r(x + i, y + j, 1, 1, seam ? "#b294cc" : ["#fff6ff", "#ffc4e2", "#e4d0f8", "#ffffff", "#f4a0cc", "#c9e4fa", "#d8b8ec"][v]);
    }
  }
}
function cactusPink(x, y, tall) {
  stamp("ranchcactus" + tall, x, y, [-15, -tall - 8, 31, tall + 11], (m) => {
    m.ball(1, 0, 8, 2, "#c98a94").next().limb(0, 0, 4.4, 0, -tall, 4, "#5fae8a", { gloss: 0.5 }).next().limb(-3, -tall * 0.4, 2.8, -9, -tall * 0.45, 2.8, "#5fae8a").limb(-9, -tall * 0.45, 2.8, -9, -tall * 0.72, 2.6, "#5fae8a").next().limb(3, -tall * 0.55, 2.8, 9, -tall * 0.6, 2.8, "#5fae8a").limb(9, -tall * 0.6, 2.8, 9, -tall * 0.84, 2.6, "#5fae8a");
    for (let i = 3; i < tall; i += 4) m.dot(-1, -i, 1, 2, solid("#d8f4d8")).dot(2, -i - 2, 1, 1, solid("#3f8a68"));
    m.next();
    for (const [a, b] of [[0, -tall - 3], [-9, -tall * 0.72 - 3], [9, -tall * 0.84 - 3]]) for (let k = 0; k < 5; k++) m.ball(a + Math.cos(k * 1.257) * 2, b + Math.sin(k * 1.257) * 1.6, 1.5, 1.4, "#ff7fb8");
  });
}
function cowboyBoot(m, x, y, k, tone, trim) {
  m.next().limb(x, y - 22 * k, 6 * k, x, y - 8 * k, 5 * k, tone, { gloss: 1 }).limb(x, y - 5 * k, 4.6 * k, x + 11 * k, y - 3.4 * k, 3 * k, tone, { gloss: 1 }).next().slab(x - 5 * k, y - 3 * k, 5 * k, 4 * k, trim, { corner: 0 }).dot(x - 1 * k, y - 0.6 * k, 14 * k, 1, solid(trim));
  m.next().ball(x, y - 28 * k, 6.4 * k, 2 * k, trim);
}
// Hers, more or less: pink, wide, and covered in sparkle
function cowboyHat(m, x, y, k, tone = "#ff8fc0", band = "#fff2f8") {
  m.next().ball(x, y, 13 * k, 3.2 * k, tone, { gloss: 1 }).limb(x - 10 * k, y - 1 * k, 1.6 * k, x - 13 * k, y - 4 * k, 1.2 * k, tone).limb(x + 10 * k, y - 1 * k, 1.6 * k, x + 13 * k, y - 4 * k, 1.2 * k, tone);
  m.next().ball(x - 2.4 * k, y - 6 * k, 5 * k, 5.6 * k, tone, { gloss: 1, floor: y }).ball(x + 2.4 * k, y - 6 * k, 5 * k, 5.6 * k, tone, { gloss: 1, floor: y }).dot(x - 6 * k, y - 3 * k, 12 * k, Math.max(1, Math.round(1.6 * k)), solid(band));
  for (let i = 0; i < 8; i++) m.dot(x - 9 * k + ((i * 7) % 18) * k, y - ((i * 5) % 9) * k, 1, 1, glint);
}
function ranch(night, dusk) {
  seed = 1012;
  const L = Math.ceil(W / 2);
  skyFill(["#ff9ec4", "#ffc9d6", "#fff0dc"], ["#7a3a9c", "#ff6a9c", "#ffcf8a"], ["#1d0f3a", "#4a206c", "#b0568e"], 150);
  if (night) starfield(120, 120), moonDisc(50, 74, 12);
  else glow(52, 88, 60, dusk ? "#ffe49ad0" : "#fffbe6c0"), oval(52, 88, 11, 11, dusk ? "#ffe9a8" : "#fffdf2");
  cloud(54, 48, 4);
  cloud(-74, 60, 2);
  const far = night ? "#6a3f86" : dusk ? "#b0568e" : "#e8a0c0", near = night ? "#5a3474" : dusk ? "#94467e" : "#d484aa";
  for (const [x, w, top, tone] of [[-20, 34, 122, far], [40, 20, 112, far], [-76, 24, 134, near], [76, 26, 130, near]]) for (let y = top; y < 180; y++) {
    const half = w * 0.6 + (y - top) * 0.3 + (y - top > 9 ? 3 : 0), v = shade(tone, Math.floor((y - top) / 4) % 2 ? 3 : 4);
    r(x - half, y, half * 2, 1, v), r(x + half * 0.45, y, half * 0.55, 1, shade(tone, 2));
  }
  // The barn: pink, white trim, a heart over the door
  stamp("pinkbarn", -61, 188, [-34, -80, 69, 84], (m) => {
    m.slab(-24, -44, 49, 44, "#f0699f", { corner: 0, round: 0.2 });
    for (let i = 0; i < 9; i++) m.dot(-22 + i * 5.4, -43, 1, 42, solid("#cf4f86"));
    m.next();
    for (let i = 0; i < 24; i++) { const w = i < 12 ? 7 + i * 1.3 : 22.5 + (i - 12) * 0.45; m.slab(-w, -70 + i, w * 2 + 1, 1, i % 4 ? "#f0699f" : "#de5a90", { corner: 0, round: 0.2 }); }
    m.next();
    for (const e of [-1, 1]) m.limb(0, -72, 2, e * 20, -58, 2, "#fffaf4").limb(e * 20, -58, 2, e * 28, -44, 2, "#fffaf4");
    m.next().slab(-11, -27, 23, 27, "#fffaf4", { corner: 0 }).next().slab(-9, -25, 19, 25, "#d9568c", { corner: 0 }).dot(0, -25, 1, 25, solid("#fffaf4"));
    for (let i = 0; i < 9; i++) m.dot(-9 + i, -24 + i * 2.6, 1, 2, solid("#fffaf4")).dot(9 - i, -24 + i * 2.6, 1, 2, solid("#fffaf4"));
    m.next().ball(-3, -51, 4, 3.8, "#fffaf4").ball(3, -51, 4, 3.8, "#fffaf4").limb(0, -49, 4.6, 0, -44, 1, "#fffaf4");
  });
  // A white fence with bulbs on it
  for (let i = 0; i < 12; i++) { const x = -L + 6 + i * 16; r(x, 174, 3, 15, "#fffaf4"), r(x + 2, 174, 1, 15, "#d8b4c8"), r(x, 173, 3, 1, "#ffffff"); }
  for (const y of [177, 183]) r(-L, y, W + 1, 2, "#fffaf4"), r(-L, y + 2, W + 1, 1, "#d8a8c0");
  cactusPink(L - 28, 192, 38);
  // Pale sand with something in it that glitters
  softGround(189, ["#e3aa9c", "#edb9a8", "#f4c7b4", "#f9d4c0", "#fde0ce"]);
  r(-L, 189, W + 1, 1, "#fff0e2");
  for (let i = 0; i < 90; i++) { const x = rand() * W - L, y = 193 + rand() * (H - 196); r(x, y, rand() < 0.3 ? 2 : 1, 1, pick(["#ffffff", "#ff8fc0", "#fff2b8", "#d8a4f0"])); }
  for (let i = 0; i < 40; i++) { const x = rand() * W - L, y = 194 + rand() * (H - 198); r(x, y + 1, 3, 1, "#cf9284"), r(x, y, 2, 1, "#fbe4d4"); }
  // Boots that somebody planted flowers in, and hay for the pony
  stamp("bootpots", -L + 13, 296, [-14, -48, 40, 52], (m) => {
    cowboyBoot(m, 0, 0, 1, "#b06fd8", "#ffe6a0");
    m.dot(-3, -18, 2, 2, solid("#ffe6a0")).dot(1, -14, 2, 2, solid("#ffe6a0"));
    m.next();
    for (let i = 0; i < 9; i++) m.ball(-7 + ((i * 5) % 14), -32 - ((i * 7) % 9), 3, 2.6, leafy[i % 3], { tilt: i });
    for (const [x, y, t] of [[-5, -37, "#ff7fb8"], [3, -41, "#ffd76a"], [7, -34, "#ffffff"]]) bloom(m, x, y, t, 1);
  });
  stamp("haybale", L - 52, 312, [-26, -44, 48, 48], (m) => {
    m.slab(-20, -18, 36, 18, "#f0c060", { corner: 3, round: 0.5 });
    for (let i = 0; i < 26; i++) m.dot(-18 + ((i * 11) % 32), -16 + ((i * 7) % 15), 3, 1, solid(i % 2 ? "#d9a03f" : "#ffdf94"));
    m.dot(-10, -18, 2, 18, solid("#ff7fb8")).dot(6, -18, 2, 18, solid("#ff7fb8"));
  });
  if (night || dusk) lights.push(() => {
    for (let i = 0; i < 12; i++) { const x = -L + 7 + i * 16; glow(x, 171, 9, ["#ffd98ab0", "#ff9fd0b0"][i % 2]), r(x, 170, 2, 2, "#fff6d8"); }
    glow(-61, 172, 22, "#ffcf8a90"), glow(-61, 138, 12, "#fff0f8a0");
  });
}
const discoAt = [-72, 90];

// ---- A town run by a small dog
const pupFur = [
  { coat: "#4a3a3a", light: "#e0a878", tan: "#c98a58", nose: "#241a22" },
  { coat: "#fff2dc", light: "#ffffff", tan: "#f0d4b0", nose: "#4a3038" },
  { coat: "#c9875a", light: "#f6dcbc", tan: "#a8683f", nose: "#33222a" },
  { coat: "#a8a0ac", light: "#eee8ee", tan: "#8a8292", nose: "#2b2430" },
];
const pupWool = [["", 0, "#ff7fa8", "#ffffff"], ["", 0, "#4a9ad8", "#ffe07a"], ["", 0, "", ""], ["", 0, "#ffc22e", "#e4573f"]];
function pup(n, x, y, face, s, mood = "walk") {
  const f = mood === "walk" ? (Math.floor(s * 22 + n * 3) & 15) / 2 : Math.floor(s * 3 + n * 2) & 7;
  sunShadow(x, y, 17, 6);
  c.save();
  c.translate(snap(x), snap(y));
  c.scale(face, 1);
  stamp(["pup", n, mood, f].join(), 0, 0, [-20, -34, 44, 37], (m) => dogModel(m, mood, f, mood === "sit", pupFur[n], pupWool[n]));
  c.restore();
}
function dogHouse(x, y, wall, roof, extra) {
  stamp(["doghouse", wall, roof, extra].join(), x, y, [-26, -58, 53, 62], (m) => {
    m.slab(-17, -30, 35, 30, wall, { corner: 0, round: 0.2 });
    for (let i = 1; i < 6; i++) m.dot(-17, -30 + i * 5, 35, 1, solid(shade(wall, 2)));
    m.next().ball(0, -13, 8.4, 9, "#4a3040").slab(-8, -13, 17, 13, "#4a3040", { corner: 0 });
    m.next();
    for (let i = 0; i < 19; i++) m.slab(-3 - i * 1.05, -49 + i, 7 + i * 2.1, 1, i % 5 === 4 ? shade(roof, 2) : roof, { corner: 0, round: 0.2 });
    m.next().slab(-24, -31, 49, 3, "#fffaf0", { corner: 1 });
    // A bone over the door
    m.next().limb(-5, -26, 1.6, 5, -26, 1.6, "#fffaf0").ball(-6, -27.4, 1.9, 1.7, "#fffaf0").ball(-6, -24.6, 1.9, 1.7, "#fffaf0").ball(6, -27.4, 1.9, 1.7, "#fffaf0").ball(6, -24.6, 1.9, 1.7, "#fffaf0");
    if (extra) m.next().slab(9, -56, 6, 13, "#c9705a", { corner: 0 }).dot(8, -57, 8, 2, solid("#fffaf0"));
  }, { grain: 0.03 });
}
function goldenLulu(x, y) {
  stamp("mayor", x, y, [-24, -72, 48, 76], (m) => {
    dogModel(m, "sit", 0, false, { coat: "#f2bd3a", light: "#ffdf80", tan: "#d99a2c", nose: "#8a5a1c", ear: "#f2bd3a" }, ["", 0, "", ""]);
    m.resize(1.5);
    for (const p of m.parts) for (const k of ["y", "Y", "floor"]) if (typeof p[k] === "number") p[k] -= 20;
    m.next().slab(-13, -20, 28, 6, "#d9d4e0", { corner: 1, gloss: 1 }).next().slab(-10, -15, 22, 14, "#c4bece", { corner: 0 }).next().slab(-14, -3, 30, 5, "#d9d4e0", { corner: 1 });
    m.next().slab(-8, -13, 18, 8, "#8a5a3c", { corner: 1 }).dot(-6, -11, 14, 1, solid("#ffdf80")).dot(-4, -8, 10, 1, solid("#ffdf80"));
  });
}
function luluLand(night, dusk) {
  seed = 777;
  const L = Math.ceil(W / 2);
  skyFill(["#5cbcf0", "#b2e2f8", "#fff4d8"], ["#7a5ab8", "#ff9f94", "#ffe0a0"], ["#171a48", "#3a3a80", "#8a6aa8"], 140);
  if (night) starfield(80, 90), moonDisc(58, 54, 10);
  else if (dusk) glow(54, 96, 54, "#ffeab0b0");
  cloud(42, 46, 3);
  cloud(-20, 56, 2);
  // Her name in big white letters up on the hill, as it should be
  hill(-62, 146, 60, 44, night ? "#3f6468" : "#86c47e");
  hill(62, 152, 72, 38, night ? "#38585e" : "#76b878");
  for (let i = 0; i < 4; i++) {
    const x = -87 + i * 12, y = 90 - [0, 2, 2, 0][i], bars = i % 2 ? [[0, 0, 3, 14], [6, 0, 3, 14], [1, 11, 7, 4]] : [[0, 0, 3, 15], [0, 11, 8, 4]];
    r(x + 1, y + 14, 1, 8, "#a89078"), r(x + 7, y + 14, 1, 8, "#a89078");
    for (const [a, b, w, h] of bars) r(x + a - 1, y + b - 1, w + 2, h + 2, "#4f7a66");
    for (const [a, b, w, h] of bars) r(x + a, y + b, w, h, "#ffffff"), r(x + a + w - 1, y + b, 1, h, "#d4dfe6");
  }
  hill(0, 170, 100, 22, night ? "#3b5f5a" : "#98d084");
  // Houses, each the right size for its owner
  dogHouse(-68, 186, "#ffe2b0", "#e4705c", 1);
  dogHouse(-32, 180, "#cfe6f4", "#5a8ac8", 0);
  dogHouse(36, 180, "#f8cfdc", "#9a72c8", 0);
  // Lawn and a sandy path with prints all over it
  r(-L, 185, W + 1, H, "#8fca72");
  r(-L, 185, W + 1, 1, "#b8e494");
  for (let i = 0; i < 520; i++) { const x = rand() * W - L, y = 187 + rand() * (H - 189), t = pick(["#7ab860", "#a5da86", "#c0e898"]); r(x, y, 1, 3, t), r(x + 1, y + 1, 1, 2, t); }
  for (let y = 188; y < H; y++) {
    const half = 62 + (y - 188) * 0.13 + Math.sin(y * 0.13) * 2.4 + Math.sin(y * 0.047) * 3;
    r(-half - 1, y, half * 2 + 3, 1, "#c99a68"), r(-half, y, half * 2 + 1, 1, "#f0d6a8");
    for (let i = 0; i < 4; i++) r(-half + rand() * half * 2, y, 2 + rand() * 2, 1, pick(["#e4c592", "#f8e4c0"]));
  }
  const print = (x, y, k) => { oval(x, y, 2 + k, 1.6 + k * 0.6, "#d2a874"); for (const d of [-3, 0, 3]) oval(x + d * (0.8 + k * 0.3), y - 3 - k * 1.2 - (d ? 0 : 1), 1, 1, "#d2a874"); };
  for (let i = 0; i < 17; i++) { const k = i / 16; print(-44 + i * 6.2 + (i % 2) * 3, 214 + k * 92 + (i % 2) * 5, k); }
  for (let i = 0; i < 9; i++) print(48 - i * 7 + (i % 2) * 3, 262 + i * 6 + (i % 2) * 4, 0.7);
  // A fence made of bones
  for (const e of [-1, 1]) for (let i = 0; i < 2; i++) stamp("bonepost", e * (L - 6 - i * 13), 200 + i, [-5, -20, 11, 23], (m) => m.limb(0, -2, 1.8, 0, -13, 1.8, "#fff8ea").ball(-2, -15, 2.4, 2.2, "#fff8ea").ball(2, -15, 2.4, 2.2, "#fff8ea"));
  // The mayor, in gold. A hydrant and a very full bowl
  goldenLulu(L - 19, 306);
  stamp("hydrant", -L + 10, 268, [-10, -28, 21, 31], (m) => m.slab(-5, -16, 11, 16, "#ff6f91", { corner: 1, gloss: 1 }).next().ball(0, -17, 6, 4.6, "#ff6f91", { gloss: 1 }).next().ball(0, -22, 2, 2, "#ffd76a").next().ball(-6, -11, 2.4, 2.4, "#ffd76a").ball(6, -11, 2.4, 2.4, "#ffd76a").next().slab(-7, -3, 15, 4, "#e0527a", { corner: 1 }));
  stamp("bigbowl", -L + 15, 306, [-17, -20, 35, 24], (m) => { for (let i = 0; i < 15; i++) m.ball(-9 + ((i * 5) % 19), -10 - ((i * 7) % 5), 2.4, 2, ["#b0793f", "#c98f58", "#9a6432"][i % 3]); m.next().slab(-14, -9, 29, 10, "#4a9ad8", { corner: 3, gloss: 1, round: 0.8 }).next().limb(-4, -4, 1.1, 4, -4, 1.1, "#fff8ea").ball(-5, -5, 1.4, 1.2, "#fff8ea").ball(-5, -3, 1.4, 1.2, "#fff8ea").ball(5, -5, 1.4, 1.2, "#fff8ea").ball(5, -3, 1.4, 1.2, "#fff8ea"); });
  for (const [x, y] of [[-L + 38, 300], [L - 42, 264]]) stamp("tennisball", x, y, [-4, -7, 9, 9], (m) => m.ball(0, -3, 3, 3, "#d8f04a", { gloss: 1 }).dot(-2, -3, 2, 1, solid("#ffffff")).dot(1, -4, 1, 2, solid("#ffffff")));
  hedge(-L + 4, 236, 11, 15, leafy, ["#ff9ab8", "#fff4d8"]);
  if (night || dusk) lights.push(() => {
    for (const [x, y] of [[-68, 173], [-32, 167], [36, 167]]) glow(x, y, 20, "#ffd07ab0"), oval(x, y, 7, 8, "#ffe29a"), r(x - 7, y, 15, 12, "#ffe29a");
    glow(L - 19, 268, 26, "#ffe09a80");
  });
}
towns.push(boingPark, mars, ranch, luluLand);

// ---- What moves out there, behind the stand
const farLife = [
  (s, now) => {
    const wild = momentOn();
    for (const j of jumpers) jumper(j, s * (wild ? 1.25 : 1), wild ? 1.7 : 1);
    // A ball that never comes to rest
    const k = (s * 0.55) % 1;
    oval(-20 + Math.sin(s * 0.3) * 30, 178 - 4 * k * (1 - k) * 26, 4, 4, "#ff8a4a"), r(-22 + Math.sin(s * 0.3) * 30, 176 - 4 * k * (1 - k) * 26, 2, 2, "#ffe0c0");
    if (now === "night" || wild) for (let i = 0; i < 3; i++) glow(Math.sin(s * 0.5 + i * 2.1) * 80, 120 + Math.cos(s * 0.7 + i) * 20, 28, boingTones[(i * 2 + Math.floor(s / 3)) % 6] + "38");
  },
  (s, now) => {
    if (now === "night") {
      const f = (s % 9) / 0.8;
      if (f < 1) for (let i = 0; i < 10; i++) r(60 - f * 90 + i * 2, 44 + f * 34 - i, 2, 1, i < 3 ? "#ffffff" : "#ffc8a888");
    }
    // A little whirlwind wandering along the horizon
    const x = ((s * 5) % (W + 60)) - W / 2 - 30;
    for (let i = 0; i < 22; i++) { const w = 2 + i * 0.35; c.globalAlpha = 0.5 - i * 0.017; flake(x + Math.sin(s * 5 + i * 0.5) * (1 + i * 0.12) - w / 2, 180 - i * 1.6, w, 2, "#f4c49a"); }
    c.globalAlpha = 1;
    paintSupply(s);
    martian(s);
  },
  (s, now) => {
    const [x, y] = discoAt, wild = momentOn();
    r(x, 0, 1, y - 13, "#d8c4e4");
    if (now !== "day" || wild) glow(x, y, 36, "#ffd8f0a0");
    discoBall(x, y, 12, Math.floor(s * 4) / 4 * (wild ? 2 : 1));
    if (Math.sin(s * 2.3) > 0.5) sparkle(x - 5, y - 6, "#ffffff", 2);
    if (Math.sin(s * 1.9 + 2) > 0.6) sparkle(x + 6, y + 3, "#ffffff", 1);
    // Spots of light all over the yard
    if (now !== "day" || wild) for (let i = 0; i < 12; i++) {
      const a = s * (wild ? 0.7 : 0.25) + i * 0.524;
      c.globalAlpha = 0.34;
      oval(Math.cos(a) * 82, 226 + Math.sin(a * 1.3 + i) * 74, 5, 2.4, ["#ff9fd4", "#fff0a8", "#b8e4ff", "#d8b4ff"][i % 4]);
    }
    c.globalAlpha = 1;
    // Something round and pink rolls by
    const tx = ((s * 14) % (W + 260)) - W / 2 - 20, hop = Math.abs(Math.sin(s * 3.4)) * 6;
    afloat(tx, 196 - hop, () => { for (let i = 0; i < 9; i++) { const a = i * 0.7 + s * 4; line(Math.cos(a) * 5, Math.sin(a) * 5, Math.cos(a + 2.2) * 5, Math.sin(a + 2.2) * 5, i % 2 ? "#e07aa4" : "#c9628e"); } });
    ranchPony(s);
  },
  (s, now) => {
    if (!momentOn()) {
      // Somebody trots past, somebody has a rest by the houses
      const lap = W + 150, a = (s * 24) % lap;
      pup(0, a - W / 2 - 24, 197, 1, s);
      const b = (s * 17 + 60) % (lap * 1.4);
      pup(1, W / 2 + 24 - b, 203, -1, s);
    }
    if (now !== "night" && !raining()) butterfly(((s * 8) % (W + 120)) - W / 2 - 30, 152 + Math.sin(s * 1.6) * 9, s, "#ffc22e");
  },
];
// A white pony that got hold of the hat, and won't give it back
function ranchPony(s) {
  const chew = Math.floor(s * 2.4) % 2, flick = s % 7 < 0.3 ? 1 : 0, wag = Math.round(Math.sin(s * 1.7) * 2), x = W / 2 - 22;
  sunShadow(x, 306, 34, 9);
  stamp(["pony", chew, flick, wag].join(), x, 306, [-30, -62, 62, 66], (m) => {
    // Tail, then the legs on the far side
    for (let i = 0; i < 5; i++) m.ball(17 + Math.min(5, i * 2) + (i > 2 ? wag * 0.6 : 0), -22 + i * 4, 3.2, 3.6, i % 2 ? "#ff8fc0" : "#ffb4d6");
    m.next().limb(-6, -13, 2.6, -6, -2, 2, "#e4d4d8").limb(13, -13, 2.6, 13, -2, 2, "#e4d4d8").next();
    m.limb(-6, -19, 7.4, 11, -19, 7.8, "#fffaf6").next().limb(-10, -13, 2.8, -10, -2, 2.2, "#fffaf6").limb(9, -13, 2.8, 9, -2, 2.2, "#fffaf6");
    for (const a of [-10, 9]) m.next().slab(a - 3, -3, 6, 4, "#c98ab4", { corner: 1 });
    // Neck and head, looking left with something in its mouth
    m.next().limb(-9, -22, 5.4, -14, -36, 4.6, "#fffaf6").next().limb(-14, -38, 5.4, -22, -33 + chew * 0.6, 3.6, "#fffaf6").next().ball(-23, -32 + chew * 0.6, 3.6, 3, "#ffd0d4");
    m.dot(-25, -33, 1, 1, dark).dot(-17, -39, 2, 3, dark).dot(-17, -39, 1, 1, glint).dot(-16, -34, 3, 1, solid("#ffc0cc"));
    m.dot(-28, -30 + chew, 5, 1, solid("#e8b850")).dot(-27, -29 + chew, 3, 1, solid("#d9a03f"));
    m.next();
    for (let i = 0; i < 6; i++) m.ball(-8 + i * 0.9, -40 + i * 4, 3, 3.2, i % 2 ? "#ff8fc0" : "#ffb4d6");
    m.next().limb(-10, -42, 1.8, -8 + flick, -47, 0.9, "#fffaf6");
    cowboyHat(m, -14, -43, 0.72);
  });
}
// A rocket from home with the good cups: down it comes, stands a while and is off again
const supplyAt = -77;
function paintSupply(s) {
  if (!momentOn()) return;
  const gone = 25 - momentLeft() / 1000, land = Math.min(1, gone / 7), leave = Math.max(0, (gone - 21) / 4),
    y = 184 - (1 - land) ** 2 * 230 - leave ** 2 * 260, burn = land < 1 || leave > 0;
  if (burn) {
    for (let i = 0; i < 9; i++) { const w = 6 - i * 0.6 + Math.sin(s * 30 + i) * 1.4; oval(supplyAt, y + 2 + i * 3, Math.max(1, w), 3, i < 3 ? "#fff6c8" : i < 6 ? "#ffc24a" : "#ff7a3c"); }
    glow(supplyAt, y + 8, 30, "#ffb04a90");
    if (land > 0.55 || leave) for (let i = 0; i < 8; i++) { const a = (s * 1.4 + i / 8) % 1; c.globalAlpha = 0.5 * (1 - a); oval(supplyAt + (i % 2 ? 1 : -1) * (6 + a * 30), 186 - a * 7, 4 + a * 6, 3 + a * 3, "#f0c8a8"); }
    c.globalAlpha = 1;
  }
  rocketShip(supplyAt, snap(y), "#35a8a0");
}
// In front of everybody: dust on Mars, glitter at the ranch, and the zoomies
function townDust(s) {
  if (farTown()) return void farTown().front?.(s);
  const L = W / 2;
  if (save.place === 7) for (let i = 0; i < 12; i++) {
    const x = ((s * (26 + (i % 4) * 9) + i * 47) % (W + 30)) - L - 15, y = 70 + ((i * 67) % 240) + Math.sin(s + i) * 4;
    flake(x, y, 3 + (i % 3), 1, "#ffdcb870");
  }
  if (save.place === 8) for (let i = 0; i < 12; i++) {
    const k = Math.sin(s * 2.2 + i * 2.4), y = (s * (6 + (i % 3) * 2) + i * 53) % (H * 0.8), x = ((i * 37 + Math.sin(s * 0.5 + i) * 9 + W * 3) % W) - L;
    if (k > 0.2) flake(x, y, k > 0.8 ? 2 : 1, 1, ["#ffffff", "#ffd0e8", "#fff0b0"][i % 3]);
  }
  zoomies(s);
}
// All of them, at once, for no reason at all
function zoomies(s) {
  if (save.place !== 9 || !momentOn() || underRoof() || menu || home) return;
  const gone = 25 - momentLeft() / 1000;
  for (let i = 0; i < 7; i++) {
    const lap = W + 150, run = gone * (78 + (i % 3) * 9) - i * 27, turn = Math.floor(run / lap);
    if (run < 0) continue;
    const way = turn % 2 ? -1 : 1, x = way * (run - turn * lap - lap / 2);
    pup(i % 4, x, 294 + ((i * 11) % 19) - Math.abs(Math.sin(gone * 9 + i)) * 3, way, s * 1.5 + i);
    if (Math.floor(gone * 9 + i) % 3 === 0) oval(x - way * 15, 296 + ((i * 11) % 19), 3, 1.6, "#fff4dc90");
  }
}
// The moment as seen from inside, through the big window
function farWindow(s) {
  if (save.place < 6 || !momentOn()) return;
  const L = Math.ceil(W / 2), gone = 25 - momentLeft() / 1000;
  c.save();
  c.beginPath(), c.rect(-L, 72, L - 50, 80), c.clip();
  c.translate(-L + 22, -38);
  if (farTown()) farTown().window(s, gone);
  if (save.place === 6) for (const [k, x] of [[0, -12], [2, 10]]) jumper([...jumpers[k].slice(0, 3), x, k], s, 1.7);
  if (save.place === 7) c.translate(-supplyAt, 0), paintSupply(s);
  if (save.place === 8) discoBall(0, 132, 11, s);
  if (save.place === 9) for (let i = 0; i < 4; i++) { const run = (gone * 40 + i * 31) % 124; pup(i, run - 62, 186, 1, s + i); }
  c.restore();
}
// Sparks while it lasts
function farMoment(x) {
  if (farTown()) return void farTown().spark(x, 70 + Math.random() * 70);
  const y = 70 + Math.random() * 70;
  if (save.place === 6) add("spark", x, y + 60, { vy: -26, life: 1.3, color: boingTones[Math.floor(Math.random() * 6)] });
  else if (save.place === 7) add("fleck", x, y, { vy: 14, vx: 10, life: 1.6, size: 1, color: ["#ffe0a8", "#ffb87a", "#ffffff"][Math.floor(Math.random() * 3)] });
  else if (save.place === 8) Math.random() < 0.4 ? add("note", x, y + 30, { vy: -14, life: 1.6, color: ["#ff8fc8", "#fff0a8"][Math.floor(Math.random() * 2)] }) : add("spark", x, y, { vy: 10, life: 1.5, color: ["#ffffff", "#ff9fd4", "#ffe9a0"][Math.floor(Math.random() * 3)] });
  else if (Math.random() < 0.5) add("heart", x, y + 40, { vy: -14, life: 1.4 });
}

// ---- On the machines
const farTops = [
  // A ball that landed there
  (m, x, y) => m.ball(x, y - 2, 3.4, 3.4, "#ff6fa0", { gloss: 1 }).dot(x - 3, y - 2, 7, 1, solid("#fff4d8")).dot(x, y - 5, 1, 7, solid("#fff4d8")),
  // A small rocket
  (m, x, y) => m.limb(x, y, 2.2, x, y - 5, 2, "#fbf6f0", { gloss: 1 }).next().ball(x, y - 8, 1.6, 2, "#e4573f").limb(x - 2, y - 1, 1, x - 4, y + 1, 0.8, "#e4573f").limb(x + 2, y - 1, 1, x + 4, y + 1, 0.8, "#e4573f").dot(x, y - 4, 1, 2, solid("#4aa8d8")),
  // Her hat, in small
  (m, x, y) => cowboyHat(m, x, y, 0.55),
  // Two ears
  (m, x, y) => { for (const e of [-1, 1]) m.next().limb(x + e * 3, y + 1, 2.2, x + e * 5, y - 5, 0.8, "#f0cfa0").next().limb(x + e * 3.2, y, 1, x + e * 4.6, y - 4, 0.5, "#f2a99a"); },
];
// ---- On the peak of the canopy
const farToppers = [
  (m, grand, metal) => {
    m.limb(0, 1, 1, 0, -6, 1, metal);
    for (let i = 0; i < 4; i++) m.next().ball(0, -4 - i * 2.4, 4, 1.1, i % 2 ? "#ffffff" : metal);
    m.next(), iconModels.star(m, grand ? "#ffc93c" : "#ff8fb4"), m.parts.slice(-5).forEach((p) => { for (const k of ["y", "Y"]) if (typeof p[k] === "number") p[k] -= 18; });
  },
  (m, grand, metal) => {
    m.limb(-6, 1, 1, 0, -6, 1, metal).limb(6, 1, 1, 0, -6, 1, metal).next().limb(0, -5, 3.6, 0, -15, 3.2, grand ? "#ffd86a" : "#fbf6f0", { gloss: 1 }).next().ball(0, -19, 2.8, 3.6, "#e4573f", { gloss: 1 }).next().ball(0, -12, 1.8, 1.8, "#8fdcf0", { gloss: 1 }).next().limb(-3, -6, 1.6, -7, -2, 1, "#e4573f").limb(3, -6, 1.6, 7, -2, 1, "#e4573f");
  },
  (m, grand) => (m.limb(0, 1, 1.4, 0, -4, 1.4, "#b98a5a"), cowboyHat(m, 0, -5, 0.95, grand ? "#ffd05a" : "#ff8fc0", grand ? "#ffffff" : "#fff2f8")),
  (m, grand) => {
    const coat = grand ? "#ffd05a" : "#f0cfa0";
    for (const e of [-1, 1]) m.next().limb(e * 5, 1, 4.4, e * 9.4, -13, 1.4, coat).next().limb(e * 5.4, -1, 2.2, e * 8.8, -10, 0.8, "#f2a99a");
  },
];
// ---- In the shop's window
const farKeepsakes = [
  // Two socks with grips on
  (m) => { m.dot(-6, 0, 13, 1, solid("#fff4e2")); for (const [x, t] of [[-4, "#ff6fa0"], [4, "#35c2b4"]]) m.next().limb(x, 3, 2.4, x, 13, 2.4, t).limb(x, 15, 2.6, x + 3, 17, 2, t).dot(x - 2, 3, 5, 2, solid("#ffffff")).dot(x, 18, 1, 1, solid("#ffffff")).dot(x + 2, 18, 1, 1, solid("#ffffff")); },
  // A rocket on a string, going round a red planet
  (m) => m.dot(0, 0, 1, 26, solid("#e9d8c8")).next().limb(0, 8, 2.4, 0, 14, 2.2, "#fbf6f0", { gloss: 1 }).next().ball(0, 5, 1.8, 2.4, "#e4573f").limb(-2, 14, 1, -4, 17, 0.8, "#e4573f").limb(2, 14, 1, 4, 17, 0.8, "#e4573f").next().ball(0, 25, 4.4, 4.4, "#d2744a", { gloss: 1 }).dot(-3, 24, 4, 1, solid("#a8502f")).dot(1, 27, 2, 1, solid("#a8502f")),
  // A small mirror ball and a horseshoe
  (m) => {
    m.dot(0, 0, 1, 6, solid("#e9d8e8")).next().ball(0, 10, 5, 5, "#e4c4ea", { gloss: 1 });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) m.dot(-4 + i * 2 + (j % 2), 7 + j * 2, 1, 1, solid((i + j) % 2 ? "#ffffff" : "#ff9fd0"));
    m.dot(0, 15, 1, 6, solid("#e9d8e8")).next().limb(-3, 28, 1.3, -3.6, 23, 1.3, "#f2bd3a").limb(-3.6, 23, 1.3, 0, 20.4, 1.3, "#f2bd3a").limb(0, 20.4, 1.3, 3.6, 23, 1.3, "#f2bd3a").limb(3.6, 23, 1.3, 3, 28, 1.3, "#f2bd3a");
  },
  // A bone and a name tag
  (m) => m.dot(0, 0, 1, 7, solid("#e4573f")).next().limb(-4, 9, 1.6, 4, 9, 1.6, "#fff8ea").ball(-5, 7.6, 2, 1.8, "#fff8ea").ball(-5, 10.6, 2, 1.8, "#fff8ea").ball(5, 7.6, 2, 1.8, "#fff8ea").ball(5, 10.6, 2, 1.8, "#fff8ea").dot(0, 11, 1, 8, solid("#e4573f")).next().ball(0, 23, 4.6, 4.6, "#f2bd3a", { gloss: 1 }).dot(-1, 21, 1, 4, solid("#8a5a24")).dot(-1, 25, 3, 1, solid("#8a5a24")),
];
// ---- Along the front of the bar
const farMurals = [
  (y, hills) => {
    r(-85, y, 171, 24, "#a9e0f6");
    hills([[17, 1, 0.1, 0, "#8fd08a"]]);
    for (let i = 0; i < 10; i++) r(-85 + i * 18, y + 20, 17, 4, boingTones[i % 6]), r(-82 + i * 18, y + 21, 11, 2, "#5d669e");
    [[-46, 9], [-22, 4], [4, 11], [28, 5], [50, 9]].forEach(([x, h], i) => { oval(x, y + h - 2, 2, 2, "#ffd9bd"), r(x - 1, y + h, 3, 4, boingTones[(i * 2) % 6]), r(x - 4, y + h - 2 + (i % 2) * 3, 3, 1, "#ffd9bd"), r(x + 2, y + h - 2 + (i % 2) * 3, 3, 1, "#ffd9bd"), r(x - 2, y + h + 4, 2, 2, "#3f5488"), r(x + 1, y + h + 4, 2, 2, "#3f5488"); });
  },
  (y, hills) => {
    r(-85, y, 171, 24, "#f4c79c");
    oval(-34, y + 6, 4, 4, "#fffaf0");
    hills([[12, 4, 0.045, 1, "#d98a62"], [17, 2, 0.08, 3, "#c4643e", "#eeab7e"], [21, 1, 0.12, 0, "#b9562f"]]);
    for (let i = 0; i < 9; i++) r(21 - Math.min(2, i * 0.6), y + 4 + i, 1 + Math.min(5, i * 1.2), 1, i < 3 ? "#e4573f" : "#fffaf4");
    r(18, y + 13, 2, 3, "#e4573f"), r(25, y + 13, 2, 3, "#e4573f");
    for (let i = 0; i < 7; i++) { const w = Math.sqrt(49 - i * i); r(-8 - w, y + 18 - i, w * 2, 1, "#d8f4f0"); }
    r(-11, y + 14, 6, 4, "#63a557");
  },
  (y, hills) => {
    r(-85, y, 171, 24, "#ffc4da");
    oval(-30, y + 9, 7, 7, "#fff0b8");
    hills([[15, 2, 0.06, 0, "#e08ab0"], [20, 1, 0.09, 2, "#f6cfb8", "#fff0e2"]]);
    for (const x of [-50, 34]) r(x, y + 8, 3, 13, "#5fae8a"), r(x - 4, y + 11, 2, 5, "#5fae8a"), r(x - 3, y + 15, 4, 2, "#5fae8a"), r(x + 5, y + 10, 2, 5, "#5fae8a"), r(x + 2, y + 13, 4, 2, "#5fae8a"), r(x, y + 6, 3, 2, "#ff5f9f");
    r(-6, y + 13, 25, 2, "#ff5fa4"), r(1, y + 6, 11, 7, "#ff5fa4"), r(1, y + 11, 11, 1, "#ffffff"), r(-8, y + 11, 3, 2, "#ff5fa4"), r(18, y + 11, 3, 2, "#ff5fa4");
    for (let i = 0; i < 18; i++) r(-82 + ((i * 41) % 166), y + 2 + ((i * 7) % 16), 1, 1, "#ffffff");
  },
  (y, hills) => {
    r(-85, y, 171, 24, "#bfe8f8");
    hills([[14, 3, 0.05, 0, "#98d084", "#c0ec9c"], [19, 1, 0.08, 2, "#7ab860"]]);
    // A parade of ears
    ["#4a3a3a", "#fff2dc", "#c9875a", "#a8a0ac", "#f0cfa0"].forEach((t, i) => { const x = -46 + i * 21, b = y + 21; r(x - 5, b - 7, 9, 4, t), r(x - 5, b - 3, 1, 3, t), r(x + 2, b - 3, 1, 3, t), r(x + 2, b - 11, 6, 5, t), r(x + 2, b - 14, 2, 3, t), r(x + 6, b - 14, 2, 3, t), r(x - 7, b - 9, 2, 3, t), r(x + 6, b - 9, 1, 1, "#241a22"); });
  },
];

// ---- What answers to a tap out there
function touchFar(x, y, say) {
  if (farTown()) return farTown().touch?.(x, y, say);
  const L = W / 2;
  if (save.place === 6 && y > 100 && y < 190 && Math.abs(x) > 40) {
    for (let i = 0; i < 5; i++) add("spark", x + spread(12), y, { vx: spread(16), vy: -18, life: 0.8, color: boingTones[i] });
    return say("pat");
  }
  if (save.place === 7 && x > L - 28 && y > 98 && y < 190) return steam(L - 13, 188, 4), say("puff");
  if (save.place === 8 && Math.hypot(x - discoAt[0], y - discoAt[1]) < 18) {
    count("discos");
    for (let i = 0; i < 10; i++) add("spark", discoAt[0], discoAt[1], { vx: Math.cos(i * 0.63) * 34, vy: Math.sin(i * 0.63) * 34, life: 0.8, color: ["#ffffff", "#ff9fd4", "#fff0a8", "#b8e4ff"][i % 4] });
    return say("glow");
  }
  if (save.place === 9 && x > L - 38 && y > 232 && y < 310) {
    count("mayor");
    hearts(L - 19, 246, 3);
    return gleam(L - 34, 252, 28, 34), say("glow");
  }
}
