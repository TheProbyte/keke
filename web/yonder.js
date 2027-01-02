// More towns, further on. Each one is a single object with everything that makes it its own:
// the view, what moves in it, its moment, and what it leaves on the machines, the stand and
// the shop. The facts about them (prices, drinks, know-how, finds) are in data.js.
const yonder = [];
const yonderFirst = 10;
const farTown = (place = save.place) => yonder[place - yonderFirst];
// Out there no wind blows and nothing ever gets lighter or darker
const airless = () => save.place === 4 || !!farTown()?.dark;
// The Sun isn't a place for bare eyes
const glare = () => !!farTown()?.shades && !home && !underRoof();
const dimmed = (look) => (glare() ? { ...look, dim: true } : look);
function newTown(town) {
  yonder.push(town);
  towns.push(town.paint);
  farLife.push(town.life);
  farTops.push(town.top);
  farToppers.push(town.topper);
  farKeepsakes.push(town.keepsake);
  farMurals.push(town.mural);
}
// Seconds since the moment began, out of 25
const momentAge = () => 25 - momentLeft() / 1000;
// Rock with a grain that runs downwards: top(x) gives the edge
function granite(x0, x1, top, base, tone, { lit = 0, dark2 = 0 } = {}) {
  const tones = [1, 2, 3, 4, 5].map((i) => shade(tone, i));
  for (let x = x0; x <= x1; x++) {
    const t = Math.round(top(x));
    let from = t, last = -1;
    for (let y = t; y <= base; y++) {
      const v = noise(x * 0.34, y * 0.045) * 0.7 + noise(x * 0.9 + 40, y * 0.16) * 0.3, side = (lit - x) * 0.012 + dark2,
        i = Math.max(0, Math.min(4, dithered(2.2 + side + (v - 0.5) * 4.4, x, y)));
      if (y === base || (i !== last && last >= 0)) r(x, from, 1, y - from + (y === base ? 1 : 0), tones[last < 0 ? i : last]), (from = y);
      last = i;
    }
    r(x, t, 1, 1, tones[4]);
  }
}
// Grass that gets longer and thicker towards us
function meadow(top, tones, blades, n = 520) {
  const L = Math.ceil(W / 2);
  softGround(top, tones);
  for (let i = 0; i < n; i++) {
    const k = rand(), y = top + 2 + k * k * (H - top - 4), h = 1 + Math.floor(k * 3), x = rand() * W - L, t = pick(blades);
    r(x, y - h, 1, h + 1, t), r(x + 1, y - h + 1, 1, h, shade(t, 2));
  }
}
function trail(top, wide, tones, wobble = 1) {
  for (let y = top; y < H; y++) {
    const half = wide * (0.45 + ((y - top) / 130) * 0.62) + Math.sin(y * 0.13) * 2.4 * wobble, mid = Math.sin(y * 0.03) * 4 * wobble;
    r(mid - half - 1, y, half * 2 + 3, 1, tones[0]), r(mid - half, y, half * 2 + 1, 1, tones[1]);
    for (let i = 0; i < 4; i++) r(mid - half + rand() * (half * 2 - 4), y, 2 + rand() * 3, 1, tones[2 + (i & 1)]);
  }
}
const boulder = (x, y, w, h, tone = "#a8a4a4") => stamp(["boulder", w, h, tone].join(), x, y, [-w - 3, -h * 2 - 3, w * 2 + 7, h * 2 + 6], (m) => m.ball(0, -h * 0.5, w, h, tone, { floor: 1 }).next().ball(-w * 0.4, -h * 0.7, w * 0.5, h * 0.6, shade(tone, 4), { tilt: 0.3 }).dot(w * 0.2, -h * 0.5, 3, 1, solid(shade(tone, 1))).dot(-w * 0.1, -h * 0.2, 4, 1, solid(shade(tone, 1))), { grain: 0.14 });

// ================ Yosemite
const fallAt = -58;
function yosemite(night, dusk) {
  seed = 1864;
  const L = Math.ceil(W / 2), rock = night ? "#8e8aa6" : dusk ? "#d8a08a" : "#b3b1b2", near = night ? "#807c9c" : dusk ? "#c98f80" : "#a3a1a4";
  skyFill(["#3f97e4", "#8fcbf2", "#e4f3f4"], ["#5a5cb0", "#f2937c", "#ffd99a"], ["#12173f", "#2f3a74", "#6a68a4"], 140);
  if (night) starfield(130, 120), moonDisc(8, 62, 8);
  else if (dusk) glow(0, 112, 60, "#ffe2a0a0");
  cloud(-8, 58, 3), cloud(40, 44, 2);
  // The high country, far away and still white
  ridge([[-44, 128], [-30, 112], [-18, 122], [-6, 106], [8, 120], [20, 110], [36, 126]], 180, night ? "#5c6496" : dusk ? "#a888a8" : "#8fa9c8", night ? "#9aa0cc" : "#f4f6fa", 124);
  // The big wall on the left, with the waterfall coming over it
  granite(-L, -30, (x) => (x < -74 ? 74 + (x + 74) * 0.06 : x < -50 ? 76 + (x + 74) * 0.3 : x < -42 ? 84 + (x + 50) * 1.6 : 97 + (x + 42) * 3.4) + noise(x * 0.5, 2) * 3, 186, near, { lit: -80 });
  for (let y = 84; y < 180; y++) { const w = 2 + (y - 84) * 0.03 + noise(y * 0.4, 9) * 2; r(fallAt - w / 2, y, w, 1, y % 3 ? "#eaf4fa" : "#ffffff"); }
  for (let i = 0; i < 12; i++) oval(fallAt - 10 + i * 2, 176 + (i % 3) * 2, 5, 3, "#f2f8fc70");
  // Half Dome: straight down on one side, round on the other
  granite(2, L, (x) => x < 22 ? 152 - (x - 2) * 0.9 : x < 25 ? 134 - (x - 21) * 17 : x < 37 ? 66 - Math.sin(((x - 25) / 12) * 1.57) * 7 : 59 + ((x - 37) / 52) ** 2.1 * 84, 186, rock, { lit: 30 });
  for (let y = 70; y < 150; y++) { const w = 10 + (y - 70) * 0.03; r(25, y, w, 1, (night ? "#ffffff" : "#fff6ec") + (y % 2 ? "30" : "24")); if (y % 7 < 2) r(27 + (y % 5), y, 1, 5, shade(rock, 1) + "90"); }
  // Forest at its feet
  firs(154, 12, 7, night ? "#3f5a68" : dusk ? "#6a6a68" : "#5d8a78"), firs(166, 18, 9, night ? "#32505a" : dusk ? "#50605a" : "#44755f"), firs(178, 24, 12, night ? "#284450" : dusk ? "#3c5148" : "#2f5f4a");
  // One of the giants, much too big to fit
  const bark = "#a65f42";
  for (let x = 0; x < 13; x++) { const X = L - 11 + x; for (let y = 0; y < 206; y++) { const flare = y > 176 ? ((y - 176) / 30) ** 2 * 7 : 0, v = noise(x * 1.1, y * 0.06) + (x < 3 ? 0.25 : x > 9 ? -0.3 : 0); if (x === 0 && flare) r(X - flare, y, flare + 1, 1, shade(bark, 3)); r(X, y, 1, 1, shade(bark, Math.max(1, Math.min(5, Math.floor(1.2 + v * 4))))); } }
  r(L - 12, 0, 1, 178, shade(bark, 0));
  meadow(186, ["#8fa84e", "#9db856", "#aec764", "#bdd272", "#c9dc80"], ["#7d9a48", "#b9d070", "#d6dc84", "#94ae52"]);
  r(-L, 186, W + 1, 1, "#d0e08c");
  trail(190, 84, ["#a8895c", "#d9bd8c", "#cbab78", "#e6cf9f"]);
  for (let i = 0; i < 34; i++) { const e = i % 2 ? 1 : -1, y = 200 + rand() * 108, x = e * (64 + rand() * 27); bud(x, y, pick(["#8a72e0", "#ffcf4a", "#ffffff", "#f08ab0"])); }
  boulder(-L + 10, 226, 12, 8), boulder(L - 20, 232, 9, 6), boulder(-L + 44, 312, 10, 6);
  // Somebody camps here
  stamp("yosetent", -L + 20, 304, [-26, -40, 54, 44], (m) => {
    for (let i = 0; i < 32; i++) m.slab(-3 - i * 0.66, -34 + i, 7 + i * 1.32, 1, "#e88a34", { corner: 0, round: 0.5 });
    m.next();
    for (let i = 0; i < 26; i++) m.slab(-1 - i * 0.3, -28 + i, 3 + i * 0.6, 1, "#5a3a3c", { corner: 0, round: 0 });
    m.next().limb(-1, -29, 1.4, -9, -3, 2.4, "#f6b05c").limb(2, -29, 1.4, 10, -3, 2.4, "#f6b05c").dot(0, -37, 1, 4, solid("#5a3a3c"));
  });
  if (night || dusk) lights.push(() => glow(-L + 20, 290, 26, "#ffd08a80"));
}
// A row of firs, one behind the other, each a little different
function firs(y, h, gap, tone) {
  const L = Math.ceil(W / 2);
  r(-L, y + 2, W + 1, 60, tone);
  for (let x = -L - 4; x < L + gap; x += gap * (0.7 + rand() * 0.6)) {
    const tall = h * (0.75 + rand() * 0.6);
    for (let i = 0; i < tall + 6; i++) { const w = Math.min(gap * 0.7, 0.4 + i * 0.24 + (i % 4) * 0.5); r(x - w, y - tall + i, w * 2 + 1, 1, tone), r(x - w, y - tall + i, w * 0.9, 1, shade(tone, 4)); }
  }
}
function bud(x, y, tone) {
  x = Math.round(x), y = Math.round(y);
  r(x, y, 1, 3, "#6a8a44"), r(x - 1, y - 1, 3, 1, tone), r(x, y - 2, 1, 3, tone), r(x, y - 1, 1, 1, "#fff2b0");
}
function yoseBear(s) {
  const x = W / 2 - 22, chew = Math.floor(s * 3) % 2, look = s % 9 < 1.4 ? 1 : 0, blink = s % 4.3 < 0.14;
  sunShadow(x, 308, 36, 9);
  stamp(["yosebear", chew, look, blink].join(), x, 308, [-22, -48, 46, 52], (m) => {
    const fur = "#8a5a3c", light = "#b9855c";
    for (const e of [-1, 1]) m.limb(e * 9, -4, 5, e * 14, -2, 4.4, fur).next().ball(e * 15, -3, 3.4, 3.4, light).next();
    m.ball(0, -14, 14, 14, fur).next().ball(0, -11, 8.6, 9.4, light).next();
    m.limb(11, -20, 4, 7, -19, 3.4, fur).next();
    // The croissant
    m.ball(0, -19 - chew, 6.4, 3, "#e8a44c", { gloss: 1 }).dot(-4, -20 - chew, 1, 3, solid("#b06f28")).dot(0, -21 - chew, 1, 3, solid("#b06f28")).dot(4, -20 - chew, 1, 3, solid("#b06f28")).next();
    m.limb(-11, -20, 4, -6, -18, 3.4, fur).next();
    for (const e of [-1, 1]) m.ball(e * 8, -41, 3.8, 3.6, fur).ball(e * 8, -41, 1.9, 1.8, light);
    m.next().ball(0, -32, 11.4, 10, fur).next().ball(look, -28, 5.6, 4.6 + chew * 0.4, light).next().ball(look, -31, 2.2, 1.6, "#33222a");
    for (const e of [-1, 1]) m.dot(e * 5 - (e > 0 ? 0 : 1) + look, blink ? -33 : -35, 2, blink ? 1 : 3, dark), blink || m.dot(e * 5 - (e > 0 ? 0 : 1) + look, -35, 1, 1, glint);
  });
}
newTown({
  paint: yosemite,
  life(s, now) {
    const fire = momentOn();
    // The water never stops falling, and for a few minutes a year it's on fire
    for (let i = 0; i < 20; i++) { const k = (s * 0.5 + i / 20) % 1, y = 84 + k * k * 92; flake(fallAt - 2 + ((i * 7) % 5), y, 1, 4 + k * 6, fire ? (i % 2 ? "#ffd06a" : "#ff8a3c") : i % 2 ? "#ffffff" : "#c4e0f0"); }
    for (let i = 0; i < 4; i++) { const k = (s * 0.3 + i / 4) % 1; c.globalAlpha = 0.4 * (1 - k); oval(fallAt + (i - 1.5) * 7 * (1 + k), 176 - k * 8, 6 + k * 4, 3 + k * 2, fire ? "#ffb870" : "#ffffff"); }
    c.globalAlpha = 1;
    if (fire) glow(fallAt, 120, 46, "#ff8a3c90"), glow(fallAt, 168, 40, "#ffb04a80");
    if (now !== "night") add2birds(s);
    yoseBear(s);
  },
  window: (s, gone) => { for (let i = 0; i < 16; i++) { const k = (s * 0.6 + i / 16) % 1; r(-3 + ((i * 7) % 6), 112 + k * 80, 1, 7, i % 2 ? "#ffd06a" : "#ff8a3c"); } glow(0, 140, 34, "#ff8a3c80"); },
  spark: (x, y) => add("spark", x, y + 20, { vy: -16, life: 1.3, color: ["#ffb04a", "#ff8a3c", "#ffe08a"][Math.floor(Math.random() * 3)] }),
  top: (m, x, y) => { for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) m.slab(x - 1 - i * (1.5 - k * 0.35), y - 9 + k * 3 - 3 + i, 3 + i * (3 - k * 0.7) * 1, 1, "#4f8a5c", { corner: 0 }); m.dot(x, y - 1, 1, 2, solid("#8a5a3c")); },
  topper: (m, grand) => m.ball(0, -7, 11, 11, grand ? "#ffd05a" : "#b3b1b2", { floor: 1 }).next().slab(-12, -20, 7, 22, grand ? "#fff0b0" : "#dedbd8", { corner: 1, round: 0.3 }),
  keepsake: (m) => m.dot(0, 0, 1, 6, solid("#e4cfa4")).next().slab(-6, 6, 13, 15, "#a8683f", { corner: 1 }).slab(-5, 7, 11, 13, "#bfe2f4", { corner: 0, round: 0 }).next().ball(1, 18, 5, 7, "#b3b1b2", { floor: 20 }).dot(-5, 18, 11, 2, solid("#4f8a5c")).next().ball(0, 27, 2.6, 2.6, "#e8b23c", { gloss: 1 }),
  mural(y, hills) {
    r(-85, y, 171, 24, "#a9d8f4");
    for (let x = -12; x < 26; x++) { const t = x < -6 ? 17 : 4 + ((x + 4) / 30) ** 2 * 16; r(x, y + t, 1, 24, x < 0 ? "#dcd8d4" : "#b3b1b2"), r(x, y + t, 1, 1, "#ffffff"); }
    hills([[17, 1, 0.3, 0, "#5f9a5c"], [20, 1, 0.1, 2, "#aec764"]]);
    for (let i = 0; i < 22; i++) { const x = -82 + i * 8; for (let j = 0; j < 8; j++) r(x - j * 0.35, y + 11 + j, 1 + j * 0.7, 1, "#3f7a5c"); }
  },
  touch(x, y, say) {
    const L = W / 2;
    if (x > L - 42 && y > 260 && y < 312) return count("bears"), hearts(L - 22, 268, 2), say("pat");
    if (Math.abs(x - fallAt) < 14 && y > 80 && y < 184) { for (let i = 0; i < 5; i++) add("fleck", fallAt, y, { vx: spread(26), vy: -16, g: 90, life: 0.6, color: "#e4f4ff" }); return say("splash"); }
  },
  finish: { paint: "#4f8a5c", metal: "#e6e0d2", dark: "#4a3830", rail: "#e0a048" },
  wall: "#5f8258", tan: "#e6d8bc", oak: "#a8704a", leaves: ["#3f7a4c", "#5a9a54", "#8ab862"], dust: "#d6c08a",
  song: { bpm: 72, chords: [[43, 62, 67, 71, 74], [48, 60, 64, 67, 76], [40, 59, 64, 67, 71], [50, 62, 66, 69, 74]], lead: [74, 76, 79, 81, 83, 86] },
});
// A pair of birds, high up and in no hurry
function add2birds(s) {
  for (const o of [0, 1]) { const x = ((s * 9 + o * 9) % (W + 120)) - W / 2 - 40, y = 92 + o * 5 + Math.sin(s * 0.7 + o) * 4, f = Math.floor(s * 5 + o) % 4 < 2; flake(x, y, 2, 1, "#4a4458"), flake(x - 3, y - (f ? 1 : -1), 3, 1, "#4a4458"), flake(x + 2, y - (f ? 1 : -1), 3, 1, "#4a4458"); }
}

// ================ Capybara Springs
function capyModel(m, { eyes = 0, orange = 1, fur = "#a8794e", bath = 0 } = {}) {
  const light = "#c89c6c";
  // A loaf with legs, a brick for a face, and not one worry
  if (!bath) for (const x of [-9, -4, 6, 11]) m.limb(x, -6, 2.6, x, -1, 2.2, "#7a5638");
  m.next().limb(-7, -12, 9, 7, -12, 8.6, fur).next().ball(-10, -10, 7, 7.6, fur);
  m.next().limb(10, -18, 7, 17, -18, 5.6, light).next().ball(19, -17, 5, 5, light).next().ball(22, -19, 2.2, 1.8, "#5a3c30");
  for (const e of [5, 11]) m.next().ball(e, -26, 2.2, 2.2, "#7a5638");
  m.dot(13, eyes ? -20 : -21, 3, eyes ? 1 : 2, dark);
  if (!eyes) m.dot(13, -21, 1, 1, glint);
  m.dot(18, -14, 4, 1, solid("#7a5638"));
  if (orange) m.next().ball(9, -29, 4.2, 3.8, "#ff9a2c", { gloss: 1 }).dot(8, -33, 3, 1, solid("#5f9a4c")).dot(9, -34, 1, 1, solid("#7a5638"));
}
function capy(x, y, face, s, o = {}) {
  const eyes = o.awake ? s % 4.7 < 0.16 : (s + x) % 11 > 1.6;
  c.save();
  if (o.bath) { c.beginPath(), c.rect(x - 34, y - 50, 68, 50), c.clip(); }
  c.translate(snap(x), snap(y + (o.bath ? 7 + Math.sin(s * 1.1 + x) * 0.8 : 0)));
  c.scale(face, 1);
  if (o.small) c.scale(o.small, o.small);
  stamp(["capy", +eyes, o.orange ?? 1, o.bath ? 1 : 0].join(), 0, 0, [-20, -38, 46, 41], (m) => capyModel(m, { eyes, orange: o.orange ?? 1, bath: o.bath }));
  c.restore();
  if (o.bath) { c.globalAlpha = 0.7; oval(x + face * 2, y, 19, 2, "#e4fbf6"); c.globalAlpha = 1; }
}
const springPools = [[-60, 288, 44, 19], [68, 250, 30, 12]];
function springPool(x, y, w, h, water) {
  oval(x, y + 2, w + 7, h + 5, "#6f6a70");
  for (let i = 0; i < w * 0.9; i++) {
    const a = (i / Math.floor(w * 0.9)) * Math.PI * 2, n = 4 + ((i * 7) % 4);
    stamp(["poolrock", i % 7, n].join(), x + Math.cos(a) * (w + 3), y + Math.sin(a) * (h + 3) + 3, [-9, -10, 19, 14], (m) => m.ball(0, -2, n + 1.4, n * 0.8, ["#a39ea4", "#8d8890", "#b8b2b4", "#97a08c"][i % 4], { tilt: i, floor: 1 }), { grain: 0.1 });
  }
  oval(x, y, w, h, shade(water, 2)), oval(x, y + 1, w - 2, h - 2, water), oval(x - w * 0.1, y - h * 0.1, w * 0.72, h * 0.6, shade(water, 4));
  for (let i = 0; i < 9; i++) r(x - w * 0.6 + ((i * 17) % Math.floor(w * 1.2)), y - h * 0.5 + ((i * 7) % Math.floor(h)), 5, 1, "#ffffff80");
}
function bamboo(x, y, h, lean2 = 0) {
  for (let i = 0; i < h; i++) { const X = x + lean2 * (i / h) ** 2; r(X, y - i, 3, 1, i % 11 === 0 ? "#3f6a44" : "#7ab45c"), r(X, y - i, 1, 1, i % 11 === 0 ? "#3f6a44" : "#b4dc80"); }
  for (let i = 0; i < 7; i++) { const k = 0.35 + i * 0.1, X = x + lean2 * k ** 2, e = i % 2 ? 1 : -1; for (let j = 0; j < 7; j++) r(X + 1 + e * (1 + j), y - h * k - 3 + Math.abs(j - 2) * 0.8 + (i % 3), 2, 2 - (j > 4 ? 1 : 0), i % 3 ? "#6aa858" : "#8cc46c"); }
}
function springs(night, dusk) {
  seed = 2211;
  const L = Math.ceil(W / 2);
  skyFill(["#7cc4d8", "#b8e2e0", "#f4f0dc"], ["#6a62a8", "#f09a90", "#ffdcae"], ["#16204a", "#33487a", "#7a86ac"], 140);
  if (night) starfield(90, 100), moonDisc(-20, 58, 9);
  else if (dusk) glow(-30, 100, 54, "#ffe6b0b0");
  cloud(-40, 50, 2);
  // Mountain behind mountain, each one paler, with mist lying in between
  for (const [base, h, tone, k] of [[124, 34, night ? "#5f7498" : dusk ? "#c0929c" : "#a4ccc8", 0.045], [146, 30, night ? "#46607e" : dusk ? "#9c7488" : "#78b0a4", 0.06], [168, 24, night ? "#34506a" : dusk ? "#7c6478" : "#568f80", 0.05]]) {
    for (let x = -L; x <= L; x++) { const t = base - h * (0.5 + 0.5 * Math.sin(x * k + base)) - noise(x * 0.3, base) * 5; r(x, t, 1, 190 - t, tone), r(x, t, 1, 1, shade(tone, 4)); }
    for (let i = 0; i < 9; i++) oval(-L + i * 24 + (base % 13), base + 2, 20, 5, "#ffffff" + (night ? "18" : "40"));
  }
  // The bath house: dark timber, paper windows, a roof that turns up at the ends
  stamp("bathhouse", 58, 188, [-42, -92, 85, 96], (m) => {
    m.slab(-27, -50, 55, 50, "#6b4438", { corner: 0, round: 0.1 });
    for (const x of [-22, -6, 10]) { m.next().slab(x, -40, 13, 20, "#fff2d0", { corner: 0, round: 0 }); for (let i = 1; i < 3; i++) m.dot(x + i * 4, -40, 1, 20, solid("#8a5f48")); m.dot(x, -33, 13, 1, solid("#8a5f48")).dot(x, -27, 13, 1, solid("#8a5f48")); }
    for (const [top, half, n] of [[-80, 24, 14], [-60, 37, 12]]) { m.next(); for (let i = 0; i < n; i++) { const w = half * (0.34 + 0.66 * (i / n) ** 0.7); m.slab(-w, top + i, w * 2 + 1, 1, i % 3 === 2 ? "#33565e" : "#4a747c", { corner: 0, round: 0.2 }); } for (const e of [-1, 1]) m.next().limb(e * (half - 3), top + n - 1, 1.4, e * (half + 3), top + n - 5, 1, "#4a747c"); }
    m.next().slab(-14, -67, 29, 8, "#6b4438", { corner: 0 });
    m.next().slab(-12, -19, 25, 9, "#3f6a9a", { corner: 0, round: 0.2 }).dot(-4, -19, 1, 9, solid("#dfeaf6")).dot(4, -19, 1, 9, solid("#dfeaf6"));
  });
  // A pool up on the hillside, for whoever wants the view
  oval(-58, 150, 29, 8, "#77727a"), oval(-58, 149, 26, 6, night ? "#4f9aa8" : "#7fd8d0"), oval(-62, 148, 16, 3, "#b8f0e8");
  for (let i = 0; i < 12; i++) { const x = -84 + i * 4.8; oval(x, 154 + Math.sin((i / 11) * Math.PI) * 3, 4, 3, i % 2 ? "#a39ea4" : "#8d8890"); }
  for (const [x, h, l] of [[-90, 124, 5], [-84, 108, 7], [-78, 92, 4], [88, 112, -6], [83, 90, -4]]) bamboo(x, 190, h, l);
  // Flat stones with moss between them
  paving(186, "#b9b4ac", { size: 38, first: 6, grow: 2.6, gap: 2, worn: 0.3 });
  for (let i = 0; i < 90; i++) { const x = rand() * W - L, y = 190 + rand() * (H - 194); r(x, y, 2 + rand() * 4, 1, pick(["#8fae74", "#7a9c66", "#a8c084"])); }
  for (const p of springPools) springPool(...p, night ? "#4fa0ac" : "#74d0c8");
  // Water through a bamboo pipe, exactly onto somebody's head
  stamp("bamboospout", -L + 6, 292, [-8, -50, 40, 54], (m) => m.limb(0, 0, 2.6, 0, -40, 2.4, "#8a6a44").next().limb(-4, -40, 2.4, 20, -35, 2.2, "#8fc066", { gloss: 1 }).dot(6, -40, 1, 5, solid("#4f7a44")).dot(14, -38, 1, 5, solid("#4f7a44")));
  for (const [x, y] of [[-L + 12, 244], [L - 12, 292]]) stamp("stonelamp", x, y, [-13, -36, 27, 40], (m) => m.slab(-6, -4, 13, 4, "#a8a2a4", { corner: 1 }).next().slab(-3, -16, 7, 13, "#b8b2b4", { corner: 0 }).next().slab(-6, -25, 13, 9, "#a8a2a4", { corner: 1 }).dot(-3, -23, 7, 5, solid("#ffe2a0")).next().ball(0, -26, 10, 4, "#8d8890", { floor: -24 }).next().ball(0, -31, 2, 2, "#a8a2a4"));
  if (night || dusk) lights.push(() => {
    for (const [x, y] of [[-L + 12, 223], [L - 12, 271]]) glow(x, y, 20, "#ffcf7ac0"), r(x - 3, y, 7, 5, "#fff0b8");
    for (const x of [42, 58, 74]) glow(x, 156, 16, "#ffd89090"), r(x - 6, 148, 13, 20, "#ffe6a8b0");
  });
}
newTown({
  paint: springs,
  life(s, now) {
    const soak = momentOn();
    capy(-66, 149, 1, s, { bath: 1, small: 0.62 }), capy(-46, 150, -1, s + 3, { bath: 1, small: 0.62, orange: 0 });
    // Steam off every pool
    for (let i = 0; i < 9; i++) { const [x, y, w] = [[-58, 148, 24], ...springPools][i % 3], k = (s * 0.16 + i / 9) % 1; c.globalAlpha = 0.34 * Math.sin(k * Math.PI); oval(x + Math.sin(s * 0.5 + i * 2) * w * 0.6, y - 4 - k * 34, 6 + k * 7, 3 + k * 3, "#ffffff"); }
    c.globalAlpha = 1;
    for (let i = 0; i < 5; i++) { const k = (s * 1.6 + i / 5) % 1; flake(-W / 2 + 27, 259 + k * 14, 2, 4, i % 2 ? "#ffffff" : "#bff0ec"); }
    capy(-W / 2 + 24, 290, 1, s, { bath: 1 }), capy(-40, 296, -1, s + 5, { bath: 1, orange: soak ? 1 : 0 }), capy(64, 252, -1, s + 2, { bath: 1, small: 0.8 });
    if (soak) { capy(84, 254, -1, s + 7, { bath: 1, small: 0.8 }); for (let i = 0; i < 6; i++) { const a = s * 0.4 + i * 1.05, [x, y, w, h] = springPools[i % 2]; oval(x + Math.cos(a) * w * 0.7, y + Math.sin(a) * h * 0.6, 3, 2, "#ffa83c"), r(x + Math.cos(a) * w * 0.7, y + Math.sin(a) * h * 0.6 - 2, 1, 1, "#5f9a4c"); } }
  },
  // A whole family on its way to the water
  front(s) {
    if (!momentOn()) return;
    const gone = momentAge();
    for (let i = 0; i < 4; i++) { const x = -W / 2 - 30 + gone * 13 - i * 34; if (x > -W / 2 - 34 && x < W / 2 + 34) sunShadow(x, 314, 26, 5), capy(x, 314 - Math.abs(Math.sin(gone * 4 + i)) * 1.4, 1, s + i * 3, { awake: 1, small: i ? 0.7 : 1 }); }
  },
  window: (s, gone) => { for (let i = 0; i < 2; i++) capy(((gone * 9 + i * 40) % 90) - 45, 188, 1, s + i, { awake: 1, small: 0.8 }); },
  spark: (x, y) => add("puff", x, y + 50, { vy: -10, life: 1.6, size: 3, color: "#ffffff" }),
  top: (m, x, y) => m.ball(x, y - 2, 3.6, 3.3, "#ff9a2c", { gloss: 1 }).dot(x - 1, y - 6, 3, 1, solid("#5f9a4c")).dot(x, y - 7, 1, 1, solid("#7a5638")),
  topper: (m, grand) => { m.limb(-5, -4, 5.6, 4, -4, 5.4, grand ? "#ffd05a" : "#a8794e").next().limb(6, -9, 4.4, 10, -9, 3.6, grand ? "#ffe08a" : "#c89c6c").dot(8, -11, 2, 1, dark).next().ball(5, -16, 3, 2.8, "#ff9a2c", { gloss: 1 }); },
  keepsake: (m) => { m.dot(0, 0, 1, 8, solid("#c9573f")).next(); for (let i = 0; i < 3; i++) m.limb(-4 + i * 4, 9, 1.5, -4 + i * 4, 17 + (i % 2) * 3, 1.5, "#8fc066", { gloss: 1 }); m.next().limb(-6, 8, 1, 6, 8, 1, "#8a6a44").next().ball(0, 27, 3.6, 3.4, "#ff9a2c", { gloss: 1 }).dot(-1, 23, 3, 1, solid("#5f9a4c")); },
  mural(y, hills) {
    r(-85, y, 171, 24, "#d6ece4");
    hills([[10, 4, 0.06, 1, "#a4ccc8"], [14, 3, 0.08, 3, "#78b0a4"]]);
    r(-85, y + 15, 171, 9, "#74d0c8"), r(-85, y + 15, 171, 1, "#e4fbf6");
    for (const [x, e] of [[-50, 1], [-20, -1], [6, 1], [36, -1]]) r(x - 7, y + 10, 14, 6, "#a8794e"), r(x + (e > 0 ? 4 : -11), y + 7, 8, 7, "#c89c6c"), r(x + (e > 0 ? 7 : -8), y + 9, 2, 1, "#33222a"), oval(x + e * 5, y + 5, 2, 2, "#ff9a2c");
  },
  touch(x, y, say) {
    for (const [a, b, w, h] of springPools) if (Math.abs(x - a) < w && Math.abs(y - b + 8) < h + 14) { count("capys"), hearts(x, y - 10, 2); for (let i = 0; i < 5; i++) add("fleck", x, b, { vx: spread(24), vy: -22, g: 120, life: 0.5, color: "#dffaf6" }); return say("splash"); }
  },
  finish: { paint: "#d98238", metal: "#e8e2d4", dark: "#4f3a34", rail: "#74c8c0" },
  wall: "#6a8f86", tan: "#efe2c8", oak: "#8a5a44", leaves: ["#c9543c", "#e07a44", "#f4a85c"], dust: "#d6d0c6",
  song: { bpm: 58, chords: [[41, 60, 65, 69, 72], [38, 57, 62, 65, 69], [46, 58, 62, 65, 70], [48, 60, 62, 67, 70]], lead: [69, 72, 74, 77, 79, 81] },
});

// ================ Carmel-by-the-Sea
// A cypress the wind has been combing for two hundred years
function cypress(x, y, k, way = 1) {
  stamp(["cypress", k, way].join(), x, y, [-44 * k - 4, -56 * k - 4, 88 * k + 8, 60 * k + 8], (m) => {
    const bark = "#8a7468";
    m.limb(0, 0, 3.4 * k, way * 4 * k, -18 * k, 2.6 * k, bark).limb(way * 4 * k, -18 * k, 2.6 * k, -way * 2 * k, -32 * k, 1.8 * k, bark).limb(way * 4 * k, -18 * k, 2 * k, way * 20 * k, -30 * k, 1.3 * k, bark).limb(-way * 1 * k, -28 * k, 1.5 * k, -way * 14 * k, -36 * k, 1 * k, bark);
    for (const [a, b, w, h] of [[-15, -38, 14, 5], [4, -44, 20, 7], [22, -36, 16, 5], [-3, -37, 12, 4]]) { m.next(); for (let i = 0; i < 9; i++) m.ball(way * (a + (((i * 7) % 9) / 8 - 0.5) * w * 1.7) * k, (b - ((i * 5) % 4) * h * 0.22) * k, 6 * k, h * 0.6 * k, ["#2f5f4c", "#3f7558", "#578e62"][i % 3]); }
  }, { grain: 0.12 });
}
function storyCottage(x, y, k = 0) {
  stamp("cottage" + k, x, y, [-36, -78, 73, 82], (m) => {
    const wall = k ? "#f4d8c0" : "#fff2dc", roof = k ? "#7a6a8c" : "#8f6a54";
    m.slab(-23, -36, 47, 36, wall, { corner: 1, round: 0.15 });
    for (let i = 0; i < 16; i++) m.dot(-21 + ((i * 13) % 42), -32 + ((i * 7) % 28), 3, 1, solid(shade(wall, 2)));
    // A roof rolled at the edges like dough
    m.next();
    for (let i = 0; i < 34; i++) { const w = 4 + 27 * (1 - (1 - i / 34) ** 1.7) + Math.sin(i * 0.5) * 0.8; m.slab(-w, -68 + i, w * 2 + 1, 1, i % 4 === 3 ? shade(roof, 2) : roof, { corner: 0, round: 0.7 }); }
    for (const e of [-1, 1]) m.next().ball(e * 29, -34, 4.4, 3.8, roof);
    // Crooked chimney
    m.next().limb(13, -54, 3.6, 16, -72, 3.2, "#b0a08c", { gloss: 0.3 }).dot(12, -62, 3, 1, solid("#8a7c6c")).dot(15, -67, 3, 1, solid("#8a7c6c"));
    // Round door, and windows with too many flowers
    m.next().ball(0, -13, 6.4, 7, k ? "#3f8a8c" : "#c8503c").slab(-6, -13, 13, 13, k ? "#3f8a8c" : "#c8503c", { corner: 0, round: 0.5 }).dot(3, -9, 1, 2, solid("#ffdf8a"));
    for (const e of [-15, 15]) { m.next().slab(e - 5, -24, 10, 10, "#7a5a4c", { corner: 1 }).slab(e - 4, -23, 8, 8, "#a8dcea", { corner: 0, round: 0 }).dot(e, -23, 1, 8, solid("#7a5a4c")).dot(e - 4, -20, 8, 1, solid("#7a5a4c")); m.next(); for (let i = 0; i < 5; i++) m.ball(e - 5 + i * 2.5, -13 + (i % 2), 2, 1.7, ["#ff7f9c", "#6aa85a", "#ffce65"][i % 3]); }
    m.next(); for (let i = 0; i < 9; i++) m.ball(-27 + i * 6.8, -1 - (i % 2) * 2, 4, 3.4, i % 3 ? "#5f9a54" : "#e888b0");
  }, { grain: 0.04 });
}
function carmel(night, dusk) {
  seed = 1916;
  const L = Math.ceil(W / 2);
  skyFill(["#4aa4e0", "#9cd4f0", "#f0f4ea"], ["#5f58a8", "#ff8c78", "#ffd68c"], ["#131b46", "#2f4078", "#6a78ac"], 118);
  if (night) starfield(100, 100), moonDisc(20, 60, 9);
  else if (dusk) glow(6, 108, 70, "#ffe49ad0"), oval(6, 112, 10, 10, "#fff2b8");
  cloud(-4, 48, 3), cloud(54, 62, 2);
  const [sea, deep] = night ? ["#3f5f96", "#22386c"] : dusk ? ["#f0a088", "#5a70a8"] : ["#5cc0d8", "#2878ac"], a = solid(deep), b = solid(sea);
  for (let y = 116; y < 176; y++) { const k = Math.floor(((y - 116) / 60) * 10) / 10; r(-L, y, W + 1, 1, css([0, 8, 16].reduce((n, q) => n | (Math.round(((a >> q) & 255) * (1 - k) + ((b >> q) & 255) * k) << q), 0))); }
  r(-L, 116, W + 1, 1, "#ffffff80");
  for (let i = 0; i < 80; i++) { const y = 119 + rand() * 52; r(rand() * W - L, y, 2 + (y - 116) / 6, 1, rand() < 0.6 ? "#ffffff50" : "#123a6830"); }
  // The point on the right, and the one tree everybody paints
  const rock = night ? "#5a587c" : "#8f857c";
  granite(46, L, (x) => 126 - Math.sin(((x - 46) / 46) * 2.2) * 14 + noise(x * 0.5, 3) * 4, 176, rock, { lit: 60 });
  cypress(70, 116, 0.78, 1);
  for (let i = 0; i < 7; i++) oval(46 + i * 6, 174 + (i % 2), 5, 2, "#ffffffc0");
  granite(-L, -76, (x) => 140 + (x + L) * 0.5 + noise(x * 0.5, 8) * 4, 182, rock, { lit: -90 });
  // Foam, then sand as white as sugar
  softGround(174, night ? ["#c9bfc4", "#d4cace", "#ddd4d6", "#e6dcdc", "#ece4e2"] : ["#e6d9c0", "#f0e5cf", "#f6ecd8", "#faf2e2", "#fdf8ec"]);
  for (let x = -L; x <= L; x++) { const y = 173 + Math.sin(x * 0.11) * 2 + Math.sin(x * 0.043 + 2) * 2; r(x, y, 1, 3, "#ffffff"), r(x, y + 3, 1, 3, "#c9b898a0"); }
  storyCottage(-58, 188), storyCottage(66, 190, 1);
  for (let i = 0; i < 60; i++) { const x = rand() * W - L, y = 196 + rand() * (H - 200); r(x, y, 3 + rand() * 5, 1, "#dfcfb2"), r(x, y + 1, 2 + rand() * 4, 1, "#ffffff"); }
  for (let i = 0; i < 15; i++) { const k = i / 15; oval(-50 + i * 7.4, 216 + k * 84 + (i % 2) * 6, 2 + k, 1 + k, "#d8c6a6"); }
  // Grass on the dunes
  for (const [x, y, n] of [[-L + 7, 222, 12], [L - 6, 226, 12], [-L + 4, 262, 9]]) for (let i = 0; i < n; i++) { const q = (i - n / 2) * 1.5; line(x + q * 0.5, y, x + q * 1.6, y - 12 + Math.abs(q) * 0.7, i % 2 ? "#a8b070" : "#8a9a5c"); }
  // A sandcastle with real ambition
  stamp("sandcastle", L - 25, 308, [-25, -48, 51, 52], (m) => {
    const sand = "#e8cc98";
    m.ball(0, -1, 22, 5, sand).next().slab(-15, -14, 31, 13, sand, { corner: 1, round: 0.4 });
    for (let i = 0; i < 6; i++) m.slab(-15 + i * 5.6, -17, 3, 3, sand, { corner: 0 });
    for (const [x, h, w] of [[-13, 24, 4.6], [13, 20, 4.6], [0, 32, 5.6]]) { m.next().slab(x - w, -h, w * 2, h - 3, sand, { corner: 0, round: 0.9 }); for (let i = 0; i < 3; i++) m.slab(x - w + i * (w * 0.8), -h - 3, w * 0.5, 3, sand, { corner: 0 }); m.dot(x - 1, -h + 6, 2, 4, solid("#a8865c")); }
    m.next().ball(0, -6, 3.4, 4, "#a8865c").slab(-3, -6, 7, 5, "#a8865c", { corner: 0 }).next().limb(0, -34, 0.6, 0, -43, 0.6, "#8a6a4a").next().slab(1, -43, 8, 5, "#ff7f6a", { corner: 0 }).dot(-8, -9, 3, 2, solid("#ffffff")).dot(7, -8, 3, 2, solid("#ffd0d8"));
  }, { grain: 0.12 });
  // Blanket, basket, umbrella
  stamp("beachspot", -L + 22, 308, [-28, -62, 58, 66], (m) => {
    m.slab(-20, -5, 42, 7, "#f4faf8", { corner: 1, round: 0.2 }); for (let i = 0; i < 5; i++) m.dot(-18 + i * 8, -5, 4, 7, solid("#5cb8c8"));
    m.next().limb(-4, -4, 1, -7, -48, 1, "#c9a070").next();
    for (let i = 0; i < 15; i++) { const w = 23 * Math.sqrt(1 - (1 - i / 15) ** 2); for (let j = 0; j < 6; j++) m.slab(-7 - w + (j * w) / 3, -55 + i, w / 3 + 0.6, 1, j % 2 ? "#fff6e6" : "#ff7f6a", { corner: 0, round: 0.2 }); }
    m.next().ball(-7, -56, 1.4, 1.6, "#c9a070").next().slab(7, -13, 14, 10, "#b9824e", { corner: 1, round: 0.5 }).dot(8, -10, 12, 1, solid("#8f5f34")).dot(8, -7, 12, 1, solid("#8f5f34")).next().slab(6, -15, 16, 3, "#d9a464", { corner: 1 });
  });
  if (night || dusk) lights.push(() => { for (const [x, y] of [[-73, 169], [-43, 169], [51, 171], [81, 171]]) glow(x, y, 14, "#ffd07ac0"), r(x - 4, y - 4, 8, 8, "#ffe6a0c0"); });
}
const kiteTones = ["#ff7f6a", "#ffce4a", "#5cb8e0", "#b48af0", "#7fd08a", "#ff9fc4"];
function kite(x, y, i, s) {
  const t = kiteTones[i % 6];
  for (let k = 0; k < 9; k++) { const w = k < 4 ? k * 1.4 : (9 - k) * 1.1; flake(x - w, y - 5 + k, w * 2 + 1, 1, k % 3 === 1 ? "#fff8ea" : t); }
  for (let k = 0; k < 7; k++) flake(x + Math.sin(s * 5 + k * 0.9 + i) * 2, y + 5 + k * 2, 2, 1, kiteTones[(i + k) % 6]);
}
newTown({
  paint: carmel,
  life(s, now) {
    // Waves come in, think about it and go out
    for (let i = 0; i < 3; i++) { const k = (s * 0.11 + i / 3) % 1, y = 142 + k * 32; c.globalAlpha = Math.sin(k * Math.PI) * 0.9; for (let x = -W / 2; x < W / 2; x += 6) { if (x > 34 || x < -30) continue; flake(x, y + Math.sin(x * 0.12 + i * 2) * 1.5, 6, k > 0.7 ? 2 : 1, "#ffffff"); } }
    c.globalAlpha = 1;
    const x = W / 2 + 20 - ((s * 2.2) % (W + 60));
    if (x < 40) { for (let i = 0; i < 11; i++) flake(x, 110 + i, 1 + i * 0.6, 1, "#ffffff"), flake(x - 1 - i * 0.35, 112 + i, i * 0.35, 1, "#ffd8c0"); flake(x - 5, 122, 13, 2, "#a5532f"); }
    if (momentOn()) for (let i = 0; i < 6; i++) { const a = -78 + i * 31, sway = Math.sin(s * 0.8 + i * 1.7) * 9, y = 66 + ((i * 29) % 34) + Math.cos(s * 1.1 + i) * 5; line(a + sway, y + 4, a * 0.8, 190, "#ffffff40"), kite(a + sway, y, i, s); }
    else if (now !== "night") kite(34 + Math.sin(s * 0.7) * 8, 84 + Math.cos(s * 0.9) * 5, 0, s);
    gull(((s * 11) % (W + 160)) - W / 2 - 40, 74 + Math.sin(s * 0.8) * 6, s);
    // Little birds that run from every wave
    const run = Math.sin(s * 0.7), f = Math.floor(s * 12) % 2;
    for (let i = 0; i < 4; i++) { const px = -46 + i * 9 + run * 22, py = 202 + (i % 2) * 4; flake(px, py, 4, 2, "#b0a294"), flake(px + (Math.cos(s * 0.7) > 0 ? 4 : -2), py - 1, 2, 2, "#8a7c70"), flake(px + 1 + f, py + 2, 1, 2, "#4a3c38"); }
  },
  window: (s) => { for (let i = 0; i < 2; i++) kite(-10 + i * 20 + Math.sin(s + i) * 4, 128 + i * 16 + Math.cos(s * 1.3 + i) * 3, i + 1, s); },
  spark: (x, y) => Math.random() < 0.5 && add("spark", x, y, { vx: 16, vy: -4, life: 1.2, color: kiteTones[Math.floor(Math.random() * 6)] }),
  top: (m, x, y) => { for (const [a, b] of [[0, -8], [-4, -4], [4, -4], [-2, 0], [2, 0]]) m.ball(x + a, y + b + 2, 2, 2.4, "#f2b48c", { gloss: 1 }); m.ball(x, y - 2, 2.6, 2.6, "#ffcfa4"); },
  topper: (m, grand) => { m.limb(0, 2, 1.8, 2, -8, 1.4, "#8a7468").limb(2, -8, 1.2, -5, -13, 0.8, "#8a7468"); for (let i = 0; i < 8; i++) m.next().ball(-9 + ((i * 7) % 19), -15 - (i % 3) * 1.6, 4, 2.2, grand ? ["#e0a82c", "#ffd05a", "#ffe89a"][i % 3] : ["#2f5f4c", "#3f7558", "#578e62"][i % 3]); },
  keepsake: (m) => { m.dot(-5, 0, 1, 8, solid("#e4cfa4")).dot(0, 0, 1, 15, solid("#e4cfa4")).dot(5, 0, 1, 6, solid("#e4cfa4")); m.next().ball(-5, 11, 2.8, 3, "#f2b48c", { gloss: 1 }).next().ball(0, 19, 3, 2.6, "#8fd0c8", { gloss: 1 }).next().ball(5, 9, 2.6, 3, "#fff2e0", { gloss: 1 }).dot(0, 22, 1, 5, solid("#e4cfa4")).next().ball(0, 29, 2.2, 2.4, "#ff9f8a", { gloss: 1 }); },
  mural(y, hills) {
    r(-85, y, 171, 24, "#bfe6f4"), oval(-30, y + 7, 5, 5, "#fff0b0");
    hills([[11, 0, 0.1, 0, "#4aa4c4"], [16, 1, 0.3, 2, "#7cd0e0", "#ffffff"], [19, 1, 0.09, 1, "#f6ecd8"]]);
    r(8, y + 8, 2, 11, "#8a7468"); for (const [a, b, w] of [[-2, 7, 6], [9, 4, 9], [18, 7, 7]]) oval(a, y + b, w, 2, "#3f7558");
    for (let i = 0; i < 7; i++) r(-20 - i * 0.8, y + 9 + i, 2 + i * 1.6, 1, "#8f6a54"); r(-25, y + 16, 12, 6, "#fff2dc"), r(-20, y + 18, 3, 4, "#c8503c");
  },
  touch(x, y, say) {
    const L = W / 2;
    if (x > L - 48 && y > 264 && y < 312) return count("castles"), dust(x, y, "#f4dfb4"), say("pat");
    if (y > 120 && y < 176) { for (let i = 0; i < 4; i++) add("fleck", x, y, { vx: spread(20), vy: -20, g: 110, life: 0.5, color: "#eafaff" }); return say("splash"); }
  },
  finish: { paint: "#3f9aa8", metal: "#f6efe0", dark: "#5a4a48", rail: "#ff8f78" },
  wall: "#5f98a0", tan: "#f6ead2", oak: "#d8b48a", leaves: ["#3f7558", "#578e62", "#8cb47c"], dust: "#fff2d8",
  song: { bpm: 76, chords: [[52, 64, 68, 71, 76], [45, 61, 64, 69, 73], [49, 61, 64, 68, 73], [47, 59, 63, 66, 71]], lead: [71, 73, 76, 78, 80, 83] },
});

// ================ New York
function tower(x, w, top, tone, night, { step = 0, gap = 5 } = {}) {
  for (const [a, b, t] of step ? [[x, w, top + step * 2], [x + w * 0.14, w * 0.72, top + step], [x + w * 0.28, w * 0.44, top]] : [[x, w, top]]) {
    r(a, t, b, 190 - t, tone), r(a, t, b, 1, shade(tone, 5)), r(a, t, 1, 190 - t, shade(tone, 4)), r(a + b * 0.68, t + 1, b * 0.32, 190 - t, shade(tone, 2));
  }
  for (let y = top + 4; y < 184; y += gap) for (let X = x + 2; X < x + w - 2; X += 3) {
    const inset = step ? (y < top + step ? w * 0.28 : y < top + step * 2 ? w * 0.14 : 0) : 0;
    if (X < x + inset + 1 || X > x + w - inset - 2) continue;
    const on = rand() < (night ? 0.55 : 0.2);
    if (night && on) { const q = [X, y]; lights.push(() => r(q[0], q[1], 1, 2, rand2(q[0] + q[1]) ? "#ffe49a" : "#ffc87a")); }
    r(X, y, 1, 2, on && !night ? "#fff2c8" : shade(tone, 1));
  }
}
const rand2 = (n) => (Math.round(n) * 7) % 3 > 0;
const cabTone = "#ffc21f";
function taxi(x, y, face, f) {
  c.save();
  c.translate(snap(x), snap(y));
  c.scale(face, 1);
  stamp("taxi" + f, 0, 0, [-28, -26, 57, 30], (m) => {
    m.slab(-24, -13, 48, 10, cabTone, { corner: 3, gloss: 1, round: 0.6 }).next().slab(-14, -21, 27, 10, cabTone, { corner: 4, gloss: 1, round: 0.5 });
    m.next().slab(-11, -19, 10, 7, "#8fd0e8", { corner: 1, round: 0.2 }).slab(1, -19, 9, 7, "#8fd0e8", { corner: 1, round: 0.2 }).dot(-10, -18, 3, 1, glint).dot(2, -18, 3, 1, glint);
    for (let i = 0; i < 11; i++) m.dot(-20 + i * 4, -9 + (i % 2) * 2, 2, 2, solid("#3a3440")), m.dot(-18 + i * 4, -7 - (i % 2) * 2, 2, 2, solid("#3a3440"));
    m.next().slab(-4, -25, 9, 4, "#fff6d8", { corner: 1 }).dot(-2, -24, 5, 1, solid("#3a3440"));
    m.dot(22, -10, 2, 3, solid("#fff2b0")).dot(-24, -10, 1, 3, solid("#e2504a"));
    for (const k of [-15, 14]) m.next().ball(k, -3, 5, 5, "#33303c").next().ball(k, -3, 2.2, 2.2, "#c9ced6").dot(k + (f ? 1 : -1), -4, 1, 1, dark);
  });
  c.restore();
}
function newYork(night, dusk) {
  seed = 1625;
  const L = Math.ceil(W / 2);
  skyFill(["#5aa8e4", "#a8d4ee", "#f2ead8"], ["#5a4c98", "#f4806c", "#ffce84"], ["#0f1438", "#2a2f66", "#5f5290"], 150);
  if (night) starfield(30, 60), moonDisc(-22, 54, 9);
  else if (dusk) glow(0, 120, 70, "#ffd890c0");
  cloud(-30, 46, 3), cloud(30, 60, 2);
  // Far away and pale, then closer and closer
  const haze = night ? "#3a3f74" : dusk ? "#b8808c" : "#a4bcd0", mid = night ? "#4c4470" : dusk ? "#a06470" : "#8a9cb4";
  for (let i = 0; i < 17; i++) { const x = -L + i * 11, t = 104 + ((i * 37) % 30); r(x, t, 10, 90, haze), r(x, t, 10, 1, shade(haze, 4)), r(x + 7, t, 3, 90, shade(haze, 2)); if (i % 4 === 1) r(x + 4, t - 8, 1, 8, haze); }
  // The Empire State Building, as it should be: in the middle of everything
  const grey = night ? "#8a86a8" : dusk ? "#d8a890" : "#c9c4b8";
  tower(38, 34, 84, grey, night, { step: 15, gap: 4 });
  for (const [x, t, w] of [[49, 74, 12], [51, 66, 8], [53, 58, 4]]) r(x, t, w, 12, grey), r(x, t, w, 1, shade(grey, 5)), r(x + w * 0.65, t, w * 0.35, 12, shade(grey, 2));
  r(54.5, 42, 1, 17, "#6a6478"), r(54, 50, 2, 8, grey);
  if (night || dusk) lights.push(() => { r(49, 74, 12, 8, "#ff8fb4b0"), r(51, 66, 8, 8, "#fff0c8c0"), r(53, 58, 4, 8, "#8fc8ffc0"), glow(55, 68, 26, "#ffb0c880"), r(54, 41, 2, 2, "#ff5f5f"); });
  // And the one with the shiny hat
  tower(-76, 23, 94, night ? "#77769a" : "#b0b4bc", night, { gap: 4 });
  for (let i = 0; i < 5; i++) { const w = 21 - i * 4.4, y = 90 - i * 6; for (let j = 0; j < 7; j++) { const q = w * Math.sqrt(1 - (1 - j / 7) ** 2) * 0.5; r(-64.5 - q, y + j, q * 2, 1, ["#dfe6ee", "#c4ced8"][i % 2]); } for (const d of [-0.28, 0, 0.28]) r(-65 + d * w, y + 3, 1, 3, night ? "#ffe8a0" : "#8f98a8"); }
  r(-65, 44, 1, 24, "#dfe6ee");
  tower(-34, 24, 112, mid, night), tower(-6, 19, 98, shade(mid, 2), night), tower(17, 18, 118, mid, night);
  // Brownstones with fire stairs along the street
  for (const [x, w, top, wall] of [[-L - 2, 30, 128, "#a8503f"], [-62, 26, 138, "#c98a5c"], [46, 24, 136, "#8f4a44"], [70, 26, 126, "#b8705a"]]) {
    box(x, top, w, 62, wall, shade(wall, 0)), r(x + 1, top + 1, w - 2, 1, shade(wall, 5));
    for (let i = 0; i < w * 1.1; i++) r(x + 2 + rand() * (w - 7), top + 4 + Math.floor((rand() * 54) / 3) * 3, 3, 1, shade(wall, rand() < 0.5 ? 2 : 4));
    box(x - 1, top - 3, w + 2, 5, shade(wall, 2), shade(wall, 0));
    for (let y = top + 7; y < 176; y += 14) for (let X = x + 4; X < x + w - 6; X += 9) { const on = night || (dusk && rand() < 0.6); r(X - 1, y - 1, 7, 10, shade(wall, 1)), r(X, y, 5, 8, on ? "#ffdf94" : "#9cc4d4"), r(X, y + 4, 5, 1, shade(wall, 1)), r(X - 1, y + 9, 7, 1, shade(wall, 5)); if (on && night) lights.push(() => r(X, y, 5, 8, "#ffe29ad0")); }
    for (let y = top + 18; y < 178; y += 14) { r(x + 3, y, w - 8, 1, "#2f2b38"); for (let X = x + 3; X < x + w - 5; X += 2) r(X, y - 3, 1, 3, "#2f2b3890"); line(x + 5, y + 13, x + w - 9, y + 1, "#2f2b38"); }
  }
  // A water tank on a roof, naturally
  stamp("watertank", -50, 136, [-9, -24, 19, 26], (m) => { for (const k of [-5, 5]) m.limb(k, 0, 0.8, k * 0.8, -7, 0.8, "#4a3a3c"); m.next().slab(-6, -17, 13, 11, "#a8704a", { corner: 0, round: 0.95 }).next(); for (let i = 0; i < 5; i++) m.slab(-1 - i * 1.3, -22 + i, 3 + i * 2.6, 1, "#6a5a60", { corner: 0 }); });
  // Street, curb, sidewalk
  r(-L, 184, W + 1, 26, "#5a5866"), r(-L, 184, W + 1, 1, "#8a8896");
  for (let i = 0; i < 160; i++) r(rand() * W - L, 186 + rand() * 22, 2, 1, rand() < 0.5 ? "#686674" : "#4e4c5a");
  for (let x = -L; x < L; x += 16) r(x, 196, 9, 1, "#ffd86a");
  paving(213, "#c4beb8", { size: 46, first: 12, grow: 3.4, gap: 1, worn: 0.5 });
  r(-L, 209, W + 1, 4, "#e2dcd4"), r(-L, 209, W + 1, 1, "#ffffff"), r(-L, 213, W + 1, 1, "#8f8a8c");
  for (let i = 0; i < 26; i++) oval(rand() * W - L, 222 + rand() * 90, 1 + rand() * 2, 1, "#9a9498");
  // Down to the trains
  stamp("subway", -L + 20, 308, [-24, -70, 50, 74], (m) => {
    for (const x of [-16, 16]) m.limb(x, 0, 1.4, x, -54, 1.2, "#2f5a48").next().ball(x, -60, 5.6, 5.6, "#7fd89a", { gloss: 1 }).next();
    m.slab(-15, -24, 31, 2, "#2f5a48", { corner: 0 }).slab(-15, -4, 31, 2, "#2f5a48", { corner: 0 }); for (let i = 0; i < 9; i++) m.dot(-13 + i * 3.4, -23, 1, 20, solid("#2f5a48"));
    m.next().slab(-13, -42, 27, 13, "#2b2833", { corner: 1, round: 0 }).dot(-11, -40, 23, 1, solid("#fff6ea")); m.next().ball(-7, -34, 3, 3, "#ff8a2c").ball(0, -34, 3, 3, "#ffce2c").ball(7, -34, 3, 3, "#4aa8f0");
  });
  stamp("nyhydrant", L - 11, 268, [-9, -24, 19, 27], (m) => m.slab(-4, -14, 9, 14, "#e2483c", { corner: 1, gloss: 1 }).next().ball(0, -15, 5, 4, "#e2483c", { gloss: 1 }).dot(-1, -21, 3, 3, solid("#fff2e0")).next().ball(-5, -10, 2, 2, "#fff2e0").ball(5, -10, 2, 2, "#fff2e0").next().slab(-6, -3, 13, 4, "#b8342c", { corner: 1 }));
  oval(L - 16, 296, 11, 3, "#6a6672"), oval(L - 16, 296, 9, 2, "#8f8a98"); for (let i = 0; i < 4; i++) r(L - 22 + i * 4, 295, 2, 2, "#5a5866");
  if (night || dusk) lights.push(() => { for (const x of [-16, 16]) glow(-L + 20 + x, 248, 17, "#8fffb4b0"), oval(-L + 20 + x, 248, 4, 4, "#d8ffe4"); });
}
// She's huge, she's full of air, and eight people are holding on
function luluBalloon(s, x, y) {
  for (let i = 0; i < 5; i++) line(x - 22 + i * 11, y - 6, x - 32 + i * 16, 190, "#ffffff70");
  stamp("luluballoon", x, y + Math.sin(s * 1.2) * 2, [-40, -66, 84, 72], (m) => { dogModel(m, "sit", 0, false); m.resize(1.9); });
}
newTown({
  paint: newYork,
  life(s, now) {
    const a = ((s * 34) % (W + 210)) - W / 2 - 40, b = W / 2 + 50 - ((s * 26 + 90) % (W + 260)), f = Math.floor(s * 9) % 2;
    taxi(b, 197, -1, f);
    if (momentOn()) { const gone = momentAge(); luluBalloon(s, -W / 2 - 50 + gone * 11.6, 150); }
    taxi(a, 208, 1, f);
    // Steam, from wherever it is steam comes from
    for (let i = 0; i < 6; i++) { const k = (s * 0.3 + i / 6) % 1; c.globalAlpha = 0.42 * Math.sin(k * Math.PI); oval(W / 2 - 16 + Math.sin(s + i * 2) * 3 - k * 8, 294 - k * 34, 4 + k * 8, 3 + k * 5, "#ffffff"); }
    c.globalAlpha = 1;
    pizzaPigeon(s);
  },
  front(s) {
    if (!momentOn()) return;
    for (let i = 0; i < 46; i++) { const k = (s * (0.1 + (i % 5) * 0.02) + i * 0.137) % 1, x = ((i * 41) % W) - W / 2 + Math.sin(s * 1.6 + i) * 7; flake(x, k * 320, 2, (Math.floor(s * 6 + i) & 1) + 1, kiteTones[i % 6]); }
  },
  window: (s, gone) => { luluBalloon(s, -36 + ((gone * 7) % 90), 186); },
  spark: (x, y) => add("spark", x, y, { vy: 14, life: 1.4, color: kiteTones[Math.floor(Math.random() * 6)] }),
  top: (m, x, y) => { m.slab(x - 1, y - 6, 3, 7, "#8fc8b0", { corner: 0 }).next().ball(x, y - 8, 1.8, 1.8, "#8fc8b0").limb(x + 1, y - 6, 0.8, x + 4, y - 11, 0.8, "#8fc8b0").dot(x + 3, y - 13, 2, 2, solid("#ffce4a")); for (let i = -2; i < 3; i++) m.dot(x + i, y - 10 - (i % 2 ? 0 : 1), 1, 1, solid("#8fc8b0")); },
  topper: (m, grand) => { const t = grand ? "#ffd05a" : "#c9c4b8"; m.slab(-7, -6, 15, 8, t, { corner: 0 }).slab(-5, -12, 11, 7, t, { corner: 0 }).slab(-3, -17, 7, 6, t, { corner: 0 }).limb(0, -17, 0.9, 0, -25, 0.5, "#8a8698"); for (let i = 0; i < 9; i++) m.dot(-5 + (i % 3) * 4, -4 - Math.floor(i / 3) * 5, 1, 2, solid("#fff0b0")); },
  keepsake: (m) => { m.dot(0, 0, 1, 7, solid("#8a8698")).next().slab(-5, 7, 11, 22, "#ffc21f", { corner: 2, gloss: 1 }); for (const [i, t] of ["#e2483c", "#ffe08a", "#5fc08a"].entries()) m.next().ball(0, 11 + i * 7, 2.6, 2.6, t, { gloss: 1 }); },
  mural(y) {
    r(-85, y, 171, 24, "#ffd9a8"), oval(20, y + 9, 7, 7, "#ff9a6a");
    for (let i = 0; i < 26; i++) { const x = -85 + i * 6.7, t = 5 + ((i * 37) % 11); r(x, y + t, 6, 24, i % 2 ? "#5a5a84" : "#484870"); for (let k = 0; k < 4; k++) r(x + 1 + ((k * 3) % 4), y + t + 3 + k * 3, 1, 1, "#ffe08a"); }
    r(-5, y + 2, 9, 22, "#6a6a98"), r(-2, y - 1, 3, 4, "#6a6a98"), r(-85, y + 20, 171, 4, "#3a3850");
    for (const x of [-58, -24, 30, 62]) r(x, y + 17, 11, 4, cabTone), r(x + 3, y + 14, 5, 3, cabTone);
  },
  touch(x, y, say) {
    const L = W / 2;
    if (Math.abs(x - pigeonX()) < 16 && y > 282 && y < 314) return count("pigeons"), flutter("petal", ["#c9ced6", "#8f98a8"], x, y - 6, 4), say("rustle");
    if (x > L - 20 && y > 240 && y < 272) { for (let i = 0; i < 8; i++) add("fleck", L - 11, 254, { vx: -20 - Math.random() * 20, vy: -26 - Math.random() * 20, g: 120, life: 0.8, color: "#d8f2ff" }); return say("splash"); }
  },
  finish: { paint: "#ffb81f", metal: "#dfe4ea", dark: "#2f2c38", rail: "#e2483c" },
  wall: "#a8503f", tan: "#e2d8cc", oak: "#5a4a48", leaves: ["#5a8a4c", "#78a858", "#a8c870"], dust: "#d8d4d0",
  song: { bpm: 88, chords: [[46, 62, 65, 69, 72], [43, 62, 65, 70, 74], [48, 58, 63, 67, 70], [41, 57, 62, 63, 69]], lead: [70, 72, 74, 77, 79, 82] },
});
const pigeonX = () => W / 2 - 38 + Math.sin(performance.now() / 2600) * 9;
function pizzaPigeon(s) {
  const x = pigeonX(), face = Math.cos(performance.now() / 2600) > 0 ? 1 : -1, tug = Math.floor(s * 3.4) % 2;
  sunShadow(x, 309, 16, 5);
  c.save(), c.translate(snap(x), 309), c.scale(-face, 1);
  stamp("pigeon" + tug, 0, 0, [-26, -24, 44, 27], (m) => {
    // Going backwards, and not letting go
    m.limb(-2, -5, 0.8, -3, 0, 0.8, "#e07a5a").limb(3, -5, 0.8, 4, 0, 0.8, "#e07a5a").next().limb(7, -7, 2.4, 14, -5, 1.4, "#5f6a80").next().ball(1, -9, 7.4, 5.4, "#9aa4b8", { tilt: -0.2, gloss: 0.5 }).next().ball(3, -9, 4.6, 3.4, "#7a86a0").dot(4, -7, 5, 1, solid("#4a5468"));
    m.next().limb(-4, -12, 3.2, -6, -16 + tug, 3, "#6a9a8c", { gloss: 1 }).next().ball(-7, -17 + tug, 3.2, 3, "#8a94aa").dot(-8, -18 + tug, 1, 1, solid("#ff8a3c")).dot(-11, -17 + tug, 2, 1, solid("#f0c060"));
    m.next(); for (let i = 0; i < 11; i++) m.slab(-22 + i, -13 + i * 0.5 + tug, 1, 1 + i * 0.62, i > 8 ? "#d99a4c" : "#ffcf5c", { corner: 0, round: 0.3 }); m.dot(-17, -9 + tug, 2, 2, solid("#d8402c")).dot(-14, -6 + tug, 2, 2, solid("#d8402c"));
  });
  c.restore();
}
