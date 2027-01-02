// The first six towns; the rest are in farther.js. Each has a painted backdrop and a little life of its own.
// paintTown() fills the back layer; paintStand() draws your cart over it.
const cycle = [["day", 130], ["dusk", 55], ["night", 95]];
// The first stretch is always a clear day, so there's nothing to squint at.
const settled = () => save.trips > 0 || unlocked("order");
function phase() {
  if (home === "road" && roadSky[roadLook()]) return roadSky[roadLook()];
  if (save.sky !== "auto") return save.sky;
  if (!settled()) return "day";
  let t = (Date.now() / 1000) % cycle.reduce((n, p) => n + p[1], 0);
  for (const [name, length] of cycle) if ((t -= length) < 0) return name;
  return "day";
}
// ---- Brushes
// A sky in clean bands, dithered where they meet.
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function skyFill(day, dusk, night, to = 120) {
  const L = Math.ceil(W / 2),
    stops = { day, dusk, night }[phase()].map((h) => solid(h)),
    steps = 14;
  const mix = (k) => {
    const at = k * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(at)), f = at - i;
    return css([0, 8, 16].reduce((n, b) => n | (Math.round(((stops[i] >> b) & 255) * (1 - f) + ((stops[i + 1] >> b) & 255) * f) << b), 0));
  };
  const colors = Array.from({ length: steps + 1 }, (_, i) => mix(i / steps));
  for (let y = 0; y < Math.min(H, to + 70); y++) {
    const v = Math.min(1, y / to) * steps, i = Math.min(steps, Math.floor(v)), f = v - i;
    r(-L, y, W + 1, 1, colors[i]);
    if (f > 0.55 && i < steps) for (let x = -L; x <= L; x++) if (bayer[(y & 3) * 4 + ((x + 200) & 3)] / 16 < (f - 0.55) * 1.8) r(x, y, 1, 1, colors[i + 1]);
  }
}
function starfield(n, deep = 90) {
  const all = Array.from({ length: n }, () => [rand() * W - W / 2, rand() * deep, pick([cream, "#c9c4ff", "#8f8ac8"])]);
  const paint = () => all.forEach(([x, y, tone]) => r(x, y, 1, 1, tone));
  if (airless()) paint();
  else lights.push(paint);
}
function moonDisc(x, y, size = 10) {
  lights.push(() => paintMoon(x, y, size));
}
function paintMoon(x, y, size) {
  glow(x, y, size * 3, "#ffe2b257");
  stamp("moon" + size, x, y, [-size - 2, -size - 2, size * 2 + 5, size * 2 + 5], (m) => m.ball(0, 0, size, size, "#f3e2c4", { soft: 0.7 }).ball(-size * 0.3, -size * 0.2, 2.4, 2, "#dcc8a8").ball(size * 0.35, size * 0.3, 3, 2.2, "#dcc8a8"), { outline: false });
}
// Billowy clouds, lit from above.
function cloud(x, y, n) {
  const kind = Math.floor(rand() * 4);
  if (!heaven.on) return cloudShape(x, y, n, kind);
  if (!heaven.clouds.length) rememberSky();
  heaven.clouds.push([x, y, n]);
}
function cloudShape(x, y, n, kind, color = { day: "#f4f1ee", dusk: "#ffc9ae", night: "#7a70a8" }[phase()]) {
  const id = ["cloud", n, color, kind].join();
  stamp(id, x, y, [-n * 5 - 16, -26, n * 10 + 32, 34], (m) => {
    for (let i = 0; i < n + 2; i++) {
      const k = i / (n + 1), h = 4 + Math.sin(k * Math.PI) * 7 + Math.sin(i * 2.7 + kind) * 2.6;
      m.ball((k - 0.5) * n * 9, -h * 0.55, 7 + h * 0.35, h, color, { floor: 2, soft: 0.9 });
    }
  }, { outline: false });
}
// Pixel ridgelines. Peaks is a list of [x, y] points.
function ridge(peaks, floor, color, cap, capDepth = 0) {
  for (let k = 1; k < peaks.length; k++) {
    const [x, y] = peaks[k - 1], [X, Y] = peaks[k], down = Y > y;
    for (let i = x; i < X; i++) {
      const top = Math.round(y + ((Y - y) * (i - x)) / (X - x) + (i % 3 === 0 ? 1 : 0));
      r(i, top, 1, floor - top, down ? shade(color, 2) : color);
      r(i, top, 1, 1, shade(color, 4));
      if (cap) {
        const depth = Math.max(0, capDepth - top + ((i * 7) % 5) * 2);
        if (depth) r(i, top, 1, Math.min(depth, floor - top), down ? shade(cap, 2) : cap);
      }
    }
  }
}
// Soft rolling land, like green velvet.
function hill(x, y, w, h, color) {
  for (let i = -w; i <= w; i++) {
    const top = Math.round(y - h * Math.sqrt(Math.max(0, 1 - (i / w) ** 2)));
    r(x + i, top, 1, 200 - top, color);
    r(x + i, top, 1, 2, shade(color, 4));
    if (i > w * 0.35) r(x + i, top + 2, 1, 200 - top, shade(color, 2));
  }
}
// A tree crown: big lobes, then smaller tufts so the edge looks leafy.
function crown(m, x, y, w, h, tones, lobes = 9, spin = 0) {
  for (let i = 0; i < lobes; i++) {
    const a = i * 2.399 + spin, d = Math.sqrt((i + 0.4) / lobes);
    if (i % 3 === 0) m.next();
    m.ball(x + Math.cos(a) * w * d * 0.72, y + Math.sin(a) * h * d * 0.7, w * 0.44, h * 0.42, tones[i % tones.length]);
  }
  for (let i = 0; i < lobes * 3; i++) {
    const a = i * 2.399 + spin, d = Math.sqrt((i + 1) / (lobes * 3));
    m.ball(x + Math.cos(a) * w * d, y - 1 + Math.sin(a) * h * d, 3.6, 2.8, tones[(i * 5) % tones.length], { tilt: a });
  }
}
// Single leaves over a crown: dark ones low down, bright ones where the sun is.
function leaves(m, x, y, w, h, many, low, mid, tip) {
  const tones = [low, mid, tip].map((set) => set.map((t) => solid(t)));
  for (let i = 0; i < many; i++) {
    const a = i * 2.399,
      d = Math.sqrt((i + 0.5) / many) * 0.97,
      u = Math.cos(a) * d,
      v = Math.sin(a) * d,
      sunny = -v * 0.8 - u * 0.5 + (chance(i, many) - 0.5) * 0.9,
      set = tones[sunny > 0.42 ? 2 : sunny > -0.2 ? 1 : 0];
    m.dot(x + u * w, y + v * h, 2, 1, set[i % set.length]).dot(x + u * w + (i & 1), y + v * h - 1, 1, 1, set[(i + 1) % set.length]);
  }
}
const leafy = ["#4e8f58", "#63a557", "#7fb95a"], pinkLeaf = ["#f08ba0", "#f7a3b2", "#ffbdc4"];
function tree(x, y, size, tones = leafy, trunk = "#7d5648") {
  windStamp(["tree", size, tones[0], tones.length].join(), x, y, [-size - 10, -size * 2.6 - 8, size * 2 + 20, size * 2.6 + 12], (m) => {
    m.limb(0, 0, size * 0.17, 1, -size * 1.2, size * 0.1, trunk).limb(0, -size * 0.8, size * 0.09, size * 0.5, -size * 1.4, size * 0.06, trunk).limb(0, -size * 0.7, size * 0.09, -size * 0.5, -size * 1.3, size * 0.06, trunk);
    m.next();
    crown(m, 0, -size * 1.65, size, size * 0.82, tones, 11, size);
    leaves(m, 0, -size * 1.65, size * 0.98, size * 0.84, Math.round(size * 5), [shade(tones[0], 2), tones[0]], [tones[1], shade(tones[1], 4)], [shade(tones[2], 4), shade(tones[2], 5)]);
  }, { grain: 0.1 }, size * 0.075);
}
function hedge(x, y, w, h, tones = leafy, flowers = []) {
  windStamp(["hedge", w, h, tones[0], flowers.length].join(), x, y, [-w - 8, -h - 10, w * 2 + 16, h + 14], (m) => {
    for (let i = 0; i < w / 2.6; i++) {
      const a = -w + i * 5.2;
      m.ball(a, -h * 0.55 + Math.sin(i * 1.9) * 2, 6.5, h * 0.56, tones[i % tones.length]);
    }
    for (let i = 0; i < w * 0.9; i++) m.ball(-w + ((i * 37) % (w * 2)), -h * 0.35 - ((i * 13) % Math.ceil(h * 0.75)), 3, 2.4, tones[(i * 7) % tones.length], { tilt: i });
    for (let i = 0; i < flowers.length * 3; i++) bloom(m, -w + 4 + ((i * 29) % (w * 2 - 6)), -h * 0.4 - ((i * 11) % Math.ceil(h * 0.6)), flowers[i % flowers.length], 0.8);
  }, { grain: 0.08 }, 1.2);
}
// Paving in perspective: rows grow taller towards you.
function paving(top, color, { size = 34, first = 5, grow = 2.1, gap = 1, worn = 0.4 } = {}) {
  const L = Math.ceil(W / 2);
  r(-L, top, W + 1, H, shade(color, 2));
  let y = top, h = first;
  for (let k = 0; y < H; k++) {
    const w = size * (0.8 + k * 0.11);
    for (let i = -Math.ceil(L / w) - 1; i <= L / w + 1; i++) {
      const x = Math.round(i * w + (k % 2 ? w / 2 : 0)), X = Math.round((i + 1) * w + (k % 2 ? w / 2 : 0)), t = rand();
      r(x, y, X - x - gap, h - gap, t < 0.16 ? shade(color, 2) : t > 0.86 ? shade(color, 4) : color);
      if (t < 0.16) r(x + 1, y + 1, X - x - gap - 2, h - gap - 2, "#ffffff14");
      r(x, y, X - x - gap, 1, shade(color, 4));
      if (rand() < worn) r(x + 3 + rand() * (w * 0.6), y + 2 + rand() * Math.max(1, h - 5), 2 + rand() * 4, 1, shade(color, 2));
      if (rand() < worn * 0.4) r(x + rand() * w, y + 1 + rand() * Math.max(1, h - 4), 2, 1, shade(color, 5));
    }
    y += h;
    h = Math.round(h + grow);
  }
}
// A shopfront with an awning and warm windows.
function shopfront(x, w, top, wall, awning, lit) {
  const base = 178;
  box(x, top, w, base - top, wall, shade(wall, 0));
  r(x + 1, top + 1, w - 2, 1, shade(wall, 4));
  r(x + w - 4, top + 2, 3, base - top - 3, shade(wall, 2));
  for (let i = 0; i < w * 0.9; i++) {
    const a = x + 2 + rand() * (w - 9), b = top + 4 + Math.floor((rand() * (base - top - 8)) / 4) * 4;
    r(a, b, 4, 1, shade(wall, rand() < 0.5 ? 2 : 4));
  }
  box(x - 2, top - 4, w + 4, 6, shade(wall, 2), shade(wall, 0));
  r(x - 1, top - 3, w + 2, 1, shade(wall, 4));
  for (let k = 0; k < Math.floor(w / 17); k++) {
    const a = x + 5 + k * 17;
    if (lit) lights.push(() => {
      glow(a + 5, top + 16, 13, "#ffc85c70");
      r(a + 1, top + 10, 4, 13, "#ffe39a");
      r(a + 6, top + 10, 3, 13, "#ffe39a");
    });
    box(a, top + 9, 10, 15, lit ? "#ffdf8a" : "#8fb9c9", shade(wall, 0));
    r(a + 1, top + 10, 8, 3, lit ? "#fff3c4" : "#c4e2ea");
    r(a + 5, top + 10, 1, 13, shade(wall, 0));
    r(a - 1, top + 24, 12, 2, shade(wall, 4));
  }
  const y = base - 38;
  box(x + 4, y + 8, w - 8, 26, lit ? "#ffd27a" : "#5f8796", shade(wall, 0));
  line(x + 8, y + 30, x + 20, y + 12, lit ? "#fff0be" : "#88afbb", 3);
  for (let i = 0; i < w + 2; i++) {
    const stripe = Math.floor(i / 5) % 2 ? "#fff4e2" : awning;
    r(x - 1 + i, y, 1, 9, stripe);
    r(x - 1 + i, y + 9, 1, 1 + (i % 5 === 2 ? 1 : 0), shade(stripe, 2));
    r(x - 1 + i, y, 1, 1, shade(stripe, 4));
  }
}
function lamp(x, y, tall = 60) {
  stamp("lamp" + tall, x, y, [-8, -tall - 14, 17, tall + 17], (m) => {
    m.ball(0, 0, 4, 1.8, "#4a5568").next().limb(0, -1, 1.5, 0, -tall, 1, "#4a5568", { gloss: 1 }).next().slab(-4, -tall - 9, 9, 10, "#ffe9b0", { corner: 1 }).next().slab(-5, -tall - 12, 11, 3, "#4a5568").ball(0, -tall - 12, 2, 2, "#4a5568");
  });
  if (phase() !== "day")
    lights.push(() => {
      glow(x, y - tall - 4, 30, "#ffcf78b0");
      r(x - 3, y - tall - 8, 7, 8, "#fff0b8");
      c.globalAlpha = 0.35;
      oval(x, y + 2, 20, 5, "#ffcf78");
      c.globalAlpha = 1;
    });
}

// Whatever glows is drawn after the night falls over the scene.
let lights = [];
const towns = [plaza, harbor, blossomHill, village, moonBase, cloudNine];
function paintTown() {
  const night = phase() === "night",
    dusk = phase() === "dusk";
  lights = [];
  panes = [];
  if (heaven.on) newSky();
  if (heaven.on) (swaying.back.length = 0), (planting = "back");
  towns[save.place](night, dusk);
  planting = "";
  openSky();
  if (seasonal()) settledGround();
  findGlass();
  if (save.place !== 4 && !farTown()?.bright) {
    // Evenings on Mars are blue.
    if (dusk) r(-W, 0, W * 2, H, save.place === 7 ? "#4a7ac83a" : "#ff7a3c26");
    if (night) nightfall(c);
  }
  for (const light of lights) light();
}
// Deep blue shadows rather than a grey wash.
function nightfall(ctx, over = "multiply") {
  ctx.save();
  ctx.globalCompositeOperation = over;
  ctx.fillStyle = "#7f78cc";
  ctx.fillRect(-W, 0, W * 2, H);
  ctx.restore();
}

// Where it all began: the white pop-up in front of the church, between the
// olive trees and the pergola.
function plaza(night, dusk) {
  seed = 942;
  const L = Math.ceil(W / 2),
    roof = "#4d4a4c",
    steel = "#6d7782",
    wall = "#c3c0b8",
    wing = "#a9a99c";
  skyFill(["#3f8fe0", "#6fb4f0", "#b9e0f7"], ["#6a6fc4", "#ff9d8a", "#ffdca6"], ["#1f1f52", "#5d4b8c", "#b9738f"]);
  if (night) {
    starfield(50, 52);
    moonDisc(-56, 34, 8);
  } else {
    if (dusk) glow(-20, 50, 56, "#ffdf9a99");
    cloud(-50, 44, 4);
  }
  // The long low hall behind, under one dark roofline
  r(-L, 56, W + 1, 130, wall);
  for (let x = -L; x < 60; x++) {
    const y = 49 - Math.round((x + L) * 0.03);
    r(x, y, 1, 11, roof);
    r(x, y, 1, 1, shade(roof, 4));
    r(x, y + 8, 1, 3, shade(roof, 1));
    r(x, y + 11, 1, 3, shade(wall, 2));
  }
  for (const x of [-60, -14, 32]) r(x, 60, 1, 60, shade(wall, 2));
  for (let y = 60; y < 132; y++) for (let x = -L; x < 50; x += 2) {
    const v = noise(x * 0.05, y * 0.16) + (y % 9 === 0 ? -0.12 : 0);
    if (v < 0.36) r(x, y, 2, 1, "#b7b4ab");
    else if (v > 0.66) r(x, y, 2, 1, "#cdcac2");
  }
  for (let y = 68; y < 130; y += 18) for (let x = -L + 4; x < 50; x += 23) r(x, y, 1, 1, "#9d9a91");
  // Rain has left its marks under the roof
  for (let i = 0; i < 14; i++) {
    const x = rand() * (L + 50) - L, n = 6 + rand() * 18;
    for (let j = 0; j < n; j++) r(x, 60 + j, 1, 1, "#8f8c8440");
  }
  r(-L, 132, W + 1, 54, "#2f3640");
  for (const x of [-86, -70, -54, -38, 26]) pane(x, 68, 10, 11, wall);
  // The near wing, with its deep eave
  r(50, 66, L, 120, wing);
  for (let i = 0; i < 70; i++) r(51 + rand() * L, 74 + rand() * 108, 2 + rand() * 4, 1, shade(wing, rand() < 0.5 ? 2 : 4));
  r(50, 66, 5, 120, shade(wing, 2));
  r(50, 104, L, 1, shade(wing, 1));
  r(50, 105, L, 1, shade(wing, 4));
  r(68, 66, 1, 120, shade(wing, 2));
  for (let i = 0; i < 18; i++) {
    r(43 + i * 0.4, 54 + i, L, 1, i < 2 ? shade(roof, 4) : roof);
    if (i > 12) r(50, 54 + i, L, 1, shade(roof, 1));
  }
  for (const x of [57, 72, 86]) pane(x, 80, 8, 14, wing);
  // Cedar entrance
  r(82, 112, L, 74, "#3a3038");
  for (let y = 113; y < 184; y += 5) {
    const t = ["#8a5238", "#7d4830", "#9a6040"][Math.floor(rand() * 3)];
    r(83, y, L, 4, t);
    r(83, y, L, 1, shade(t, 4));
  }
  // Floodlight on the roof
  r(61, 42, 2, 13, steel);
  r(61, 42, 1, 13, shade(steel, 4));
  stamp("flood", 62, 40, [-11, -9, 22, 16], (m) => m.limb(-5, 1, 3, 5, -2, 3, "#4d525c").next().limb(-4, 2, 1.8, 5, -1, 1.8, "#e9ece6", { gloss: 1 }));
  if (night || dusk) lights.push(() => {
    glow(60, 42, 34, "#ffe398a0");
    line(57, 41, 66, 38, "#fff6d0", 3);
  });
  // Pergola: flat slats over one long raking beam
  for (let i = 0; i < 8; i++) {
    const y = 42 + i * 7, x = 88 - i * 3.4;
    r(x, y, L, 4, steel);
    r(x, y, L, 1, shade(steel, 4));
    r(x, y + 3, L, 1, shade(steel, 1));
  }
  line(74, 98, 74 + 34, 98 - 62, shade(steel, 0), 6);
  line(75, 98, 75 + 34, 98 - 62, "#59626d", 4);
  r(70, 98, L, 7, shade(steel, 1));
  r(70, 98, L, 1, shade(steel, 4));
  r(72, 105, 5, 80, shade(steel, 1));
  r(73, 105, 3, 80, "#7f909e");
  r(73, 105, 1, 80, shade(steel, 4));
  box(62, 118, 7, 6, "#8e8f86", shade(wing, 0));
  // Olive trees, bronzed at the tips
  const low = ["#2b4634", "#345239", "#3e6040"], mid = ["#4c6d3c", "#5f8040", "#728f43"], tip = ["#8fa647", "#a9b550", "#c29a52"];
  for (const [x, size, up] of [[-L - 2, 36, 20], [-58, 34, 14], [-26, 35, 17], [8, 32, 10], [36, 27, 8]]) {
    windStamp("olive" + size + up, x, 186, [-size - 16, -size * 3.8 - 20, size * 2 + 32, size * 3.8 + 26], (m) => {
      m.limb(0, 2, 2.6, 2, -40, 2, "#5a443c").limb(1, -14, 2, -size * 0.45, -52, 1.4, "#5a443c").limb(1, -10, 2, size * 0.4, -50, 1.4, "#5a443c").next();
      crown(m, 0, -size * 1.5 - up, size, size * 0.72, low, 13, size);
      m.next();
      crown(m, -1, -size * 2.05 - up, size * 0.95, size * 0.5, mid, 11, size * 2);
      for (let i = 0; i < 26; i++) {
        const a = -Math.PI * (0.06 + 0.88 * ((i * 7) % 26) / 26), d = 0.72 + ((i * 5) % 7) / 16;
        m.ball(Math.cos(a) * size * 0.95 * d, -size * 2.05 - up + Math.sin(a) * size * 0.6 * d, 3.2, 2.4, tip[i % 3], { tilt: a });
      }
      leaves(m, 0, -size * 1.75 - up, size * 1.02, size * 0.95, Math.round(size * 5), low, mid, tip);
    }, { grain: 0.16 }, 2.6, 159);
  }
  // Deep shade and a couple of bins under the branches
  for (let y = 160; y < 184; y++) r(-L, y, L + 48, 1, "#161c22" + Math.min(110, (y - 160) * 6).toString(16).padStart(2, "0"));
  for (const x of [-88, -76]) stamp("bin", x, 186, [-7, -19, 15, 21], (m) => m.slab(-5, -14, 11, 14, "#343a44", { round: 0.9 }).next().slab(-6, -16, 13, 3, "#4a525e").dot(-3, -12, 1, 10, solid("#20242c")).dot(0, -12, 1, 10, solid("#20242c")).dot(3, -12, 1, 10, solid("#20242c")));
  // Pale concrete
  const slab = "#ddd4c5";
  // Years of weather: broad pale and dark patches under fine grit
  softGround(183, ["#cabfae", "#d3c9b9", "#dad1c2", slab, "#e4dccf"], 0.9);
  for (let i = 0; i < W * 4; i++) r(rand() * W - L, 184 + rand() * (H - 184), 1 + rand() * 2, 1, pick(["#e9e2d6", "#c6baa8", "#cfc4b3", "#f0eadf"]));
  // Poured in bays. Moss and olive leaves settle in the joints.
  const joints = [[188, 0], [206, 0], [238, 2], [292, 4], [372, 6]],
    seams = [-150, -72, 12, 78];
  for (const [y, tilt] of joints) for (let x = -L; x <= L; x++) {
    const at = y + Math.round((x / L) * tilt),
      worn = noise(x * 0.12, y);
    r(x, at - 1, 1, 1, "#efe8dc");
    r(x, at, 1, 1, worn > 0.42 ? "#a39684" : "#b8ac9a");
    if (worn > 0.7) r(x, at + 1, 1, 1, "#b8ac9a");
    if (noise(x * 0.09 + 50, y * 0.7) > 0.63) {
      r(x, at, 1, 1, pick(["#7f9258", "#93a566", "#6d8050"]));
      if (rand() < 0.5) r(x, at - 1, 1, 1, "#a7b676");
      if (rand() < 0.2) r(x, at + 1, 1, 1, "#7f9258");
    }
  }
  for (const x of seams) for (let y = 184; y < H; y++) {
    const at = Math.round(x + (x * 1.1 * (y - 184)) / (H - 184));
    r(at, y, 1, 1, "#ab9f8d");
    r(at + 1, y, 1, 1, "#ece4d7");
    if (noise(y * 0.11, x) > 0.66) r(at, y, 1, 1, "#849659");
  }
  // Hairline cracks that wander and fork
  for (const [x0, y0, n, way] of [[-64, 214, 34, 1], [34, 246, 40, -1], [-22, 300, 46, 1], [66, 306, 30, 1], [-84, 268, 26, 1]]) {
    let x = x0, y = y0;
    for (let i = 0; i < n; i++) {
      r(x, y, 1, 1, i % 7 === 6 ? "#c3b7a5" : "#a89b89");
      if (rand() < 0.6) r(x, y + 1, 1, 1, "#ebe4d8");
      if (i === n >> 1) for (let k = 0, X = x, Y = y; k < 9; k++) r((X += way), (Y += rand() < 0.4 ? 1 : 0), 1, 1, "#b8ab99");
      x += way * (rand() < 0.75 ? 1 : 0);
      y += rand() < 0.55 ? 1 : 0;
    }
  }
  r(-L, 183, W + 1, 2, "#8c8378");
  // Slatted sunlight from the pergola
  if (!night) {
    for (let k = 0; k < 12; k++) for (let x = 62 + k * 3; x <= L; x++) r(x, 214 + k * 7 + Math.round((x - 62) * 0.1), 1, 4, "#39424f58");
    for (let k = 0; k < 3; k++) for (let y = 212; y < 300; y++) r(74 + k * 13 + (y - 212) * 0.35, y, 3, 1, "#39424f48");
  }
  // Drain cover
  oval(52, 284, 13, 4, "#a39d92");
  oval(52, 283, 12, 4, "#c4beb2");
  for (let i = -8; i <= 8; i += 4) r(52 + i, 281, 2, 1, "#a39d92"), r(50 + i, 284, 2, 1, "#a39d92");
  hedge(-L - 3, 330, 15, 16, leafy, ["#fff4d8", "#ff9a99"]);
  hedge(L + 4, 334, 15, 16, leafy, ["#ffce65", "#ff9a99"]);
  // Olive leaves blown up against the edges, each with a dark side
  for (let i = 0; i < 44; i++) {
    const edge = (rand() < 0.5 ? -1 : 1) * (L - rand() ** 2 * L * 0.8), y = 192 + rand() * 140, t = pick(["#c29a52", "#a9b550", "#7f9446", "#b98a4a"]);
    r(edge, y + 1, 3, 1, "#6b5a4840");
    r(edge, y, 2, 1, t);
    r(edge + 1, y - 1, 1, 1, shade(t, 4));
  }
}

function harbor(night, dusk) {
  seed = 311;
  const L = Math.ceil(W / 2);
  skyFill(["#4fa9e8", "#a6dcf5", "#fff1da"], ["#5a5fb8", "#ff8f7d", "#ffd98f"], ["#141b47", "#33427f", "#6f77b4"], 118);
  if (night) {
    starfield(80, 95);
    moonDisc(-48, 48, 9);
  } else {
    if (dusk) {
      glow(-34, 104, 62, "#fff0a8cc");
      oval(-34, 106, 13, 13, "#fff3b8");
    }
    cloud(-56, 64, 5);
    cloud(26, 48, 4);
  }
  hill(-L + 4, 122, 52, 24, night ? "#2c4a5c" : "#7fb596");
  hill(-L - 8, 124, 40, 15, night ? "#24404f" : "#5f9c7e");
  for (let i = 0; i < 6; i++) {
    const x = -L + 2 + i * 9, y = 108 + (i % 2) * 3 + i, roof = pick(["#d9604f", "#3f7c94", "#c9853f"]);
    box(x, y, 8, 9, pick(["#fff2dd", "#f6c7a8", "#f0dfb8"]), "#7c5a55");
    for (let k = 0; k < 4; k++) r(x - 1 + k, y - k, 10 - k * 2, 1, shade(roof, k > 1 ? 4 : 3));
    pane(x + 2, y + 3, 2, 3);
    pane(x + 5, y + 3, 2, 3);
  }
  // Lighthouse on its rock
  stamp("rock", 68, 124, [-26, -20, 54, 24], (m) => m.ball(-8, 0, 14, 10, "#8d8290").next().ball(8, 2, 17, 12, "#9d929c").next().ball(-1, 2, 10, 6, "#80758a"), { grain: 0.14 });
  stamp("lighthouse", 68, 114, [-12, -56, 25, 58], (m) => {
    for (let i = 0; i < 32; i++) m.slab(-7 + Math.floor(i / 8), -i, 15 - Math.floor(i / 8) * 2, 1, Math.floor(i / 8) % 2 ? "#e05a4c" : "#fff7ea", { corner: 0, round: 0.95 });
    m.next().slab(-6, -35, 13, 3, "#4a5568").next().slab(-3, -43, 7, 8, "#ffe9a0", { gloss: 1 }).next();
    for (let i = 0; i < 5; i++) m.slab(-5 + i, -44 - i, 11 - i * 2, 1, "#e05a4c", { corner: 0 });
  });
  // Sea in bands, with a sparkle path
  const [far, near] = night ? ["#33508c", "#1c3565"] : dusk ? ["#f0a184", "#4f6fa8"] : ["#74cfe6", "#2f86b8"];
  const a = solid(far), b = solid(near);
  for (let y = 119; y < 188; y++) {
    const k = Math.floor(((y - 119) / 68) * 9) / 9;
    r(-L, y, W + 1, 1, css([0, 8, 16].reduce((n, s) => n | (Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k) << s), 0)));
  }
  r(-L, 119, W + 1, 1, "#ffffff90");
  for (let i = 0; i < 90; i++) {
    const y = 122 + rand() * 60, w = 3 + ((y - 119) / 8) * rand();
    const x = rand() * W - L;
    r(x, y, w, 1, "#ffffff48");
    r(x + 1, y + 1, w - 1, 1, "#12406a30");
  }
  // Pier rail
  for (let x = -L - 6; x < L; x += 28) stamp("pile", x, 188, [-5, -36, 11, 38], (m) => m.slab(-3, -31, 7, 32, "#9b6c55", { round: 0.95, corner: 0 }).next().slab(-4, -34, 9, 4, "#e0bd8e", { corner: 1 }));
  for (const y of [164, 175]) {
    r(-L, y, W + 1, 4, shade("#9b6c55", 0));
    r(-L, y + 1, W + 1, 2, "#b98563");
    r(-L, y + 1, W + 1, 1, "#e0b389");
  }
  let y = 184, h = 6;
  for (let k = 0; y < H; k++) {
    const tone = pick(["#d3a578", "#c9986c", "#dcb188"]);
    r(-L, y, W + 1, h, tone);
    r(-L, y, W + 1, 1, shade(tone, 4));
    r(-L, y + h - 1, W + 1, 1, shade(tone, 1));
    for (let i = 0; i < 7; i++) r(rand() * W - L, y + 2 + rand() * Math.max(1, h - 5), 8 + rand() * 18, 1, shade(tone, 2));
    if (h > 8 && rand() < 0.42) {
      // Now and then a small knot, with the grain bending past it
      const x = rand() * W - L, m = Math.round(y + h * (0.35 + rand() * 0.3));
      for (let j = -11; j <= 11; j++) r(x + j, m - Math.round(2.4 * Math.exp(-((j / 4) ** 2))), 1, 1, shade(tone, 2));
      r(x - 2, m, 4, 1, shade(tone, 1));
      r(x - 1, m + 1, 3, 1, shade(tone, 2));
    }
    for (let i = 0; i < 4; i++) r(rand() * W - L, y + 1 + rand() * 2, 5 + rand() * 12, 1, shade(tone, 5));
    for (let x = -L + ((k * 37) % 62); x < L; x += 62) {
      r(x, y, 1, h, shade(tone, 1));
      for (const d of [-3, 3]) r(x + d, y + 3, 1, 1, shade(tone, 0));
    }
    y += h;
    h = Math.round(h + 1.3);
  }
  // Bollards, crates, a lifebuoy
  for (const s of [-1, 1]) stamp("bollard", s * (L - 7), 312, [-9, -28, 19, 31], (m) => m.slab(-6, -22, 13, 23, "#6b7488", { round: 0.95, corner: 2, gloss: 1 }).next().ball(0, -23, 8, 4, "#8792a8", { gloss: 1 }).next().limb(-5, -11, 1.8, 5, -9, 1.8, "#f1dfb9").limb(-5, -8, 1.8, 5, -6, 1.8, "#f1dfb9"));
  stamp("buoy", -L + 9, 176, [-12, -12, 25, 25], (m) => {
    for (let i = 0; i < 24; i++) m.ball(Math.cos((i / 24) * tau) * 7, Math.sin((i / 24) * tau) * 7, 3.2, 3.2, Math.floor(i / 3) % 2 ? "#e05a4c" : "#fff7ea");
  });
  for (const [x, by] of [[L - 25, 206], [L - 9, 209]]) crate(x, by);
}
function crate(x, y) {
  stamp("crate", x, y, [-10, -18, 20, 20], (m) => {
    m.slab(-8, -16, 16, 16, "#b98052", { round: 0.3, corner: 0 });
    for (const k of [-11, -6]) m.dot(-7, k, 14, 1, ramp("#b98052")[1]);
    m.next().slab(-8, -16, 3, 16, "#d09a68", { corner: 0, round: 0.2 }).slab(5, -16, 3, 16, "#d09a68", { corner: 0, round: 0.2 });
  });
}

function blossomHill(night, dusk) {
  seed = 77;
  const L = Math.ceil(W / 2);
  skyFill(["#7cc4f2", "#d3e6f6", "#ffeef0"], ["#7a68b8", "#ff9fa8", "#ffe0b0"], ["#1f1a4d", "#4b3f86", "#9a70a8"], 130);
  if (night) {
    starfield(80, 90);
    moonDisc(-50, 50, 11);
  } else {
    if (dusk) glow(44, 96, 50, "#ffe9b0aa");
    cloud(-54, 50, 4);
    cloud(62, 72, 3);
  }
  // The mountain
  const base = night ? "#3f3f78" : dusk ? "#7a6aa8" : "#8aa8d8";
  mountain(24, 48, 98, (i) => 5 + 84 * (i / 98) ** 1.35, base, 30, 2);
  for (const y of [120, 128]) for (let x = -L; x < L; x += 2) r(x, y + Math.sin(x * 0.09 + y) * 2, 2, 3, "#ffffff50");
  hill(-60, 150, 62, 24, night ? "#3b5a5c" : "#9cc98e");
  hill(58, 154, 70, 26, night ? "#355357" : "#86b97e");
  for (let k = 0; k < 6; k++) for (let x = -L; x < L; x += 6) {
    const y = 156 + k * 5 + Math.sin(x * 0.04 + k) * 2, t = k % 2 ? "#5b9a62" : "#74b069";
    oval(x, y, 3, 2, shade(t, 2));
    r(x - 2, y - 2, 4, 2, t);
    r(x - 1, y - 2, 2, 1, shade(t, 4));
  }
  // Torii gate
  stamp("torii", 66, 188, [-32, -90, 65, 93], (m) => {
    for (const x of [-15, 15]) m.next().limb(x, -2, 3.4, x * 0.93, -70, 3, "#dd4f44").next().slab(x - 5, -7, 11, 8, "#4b3f52", { round: 0.8 });
    m.next().slab(-20, -60, 41, 5, "#dd4f44", { corner: 0 }).next().slab(-4, -70, 9, 12, "#f6d680", { corner: 0 });
    m.next();
    for (let x = -27; x <= 27; x++) m.slab(x, -76 - Math.round((x / 27) ** 2 * 3), 1, 6, "#dd4f44", { corner: 0, round: 0 });
    m.next();
    for (let x = -29; x <= 29; x++) m.slab(x, -80 - Math.round((x / 27) ** 2 * 3), 1, 4, "#4b3f52", { corner: 0, round: 0 });
  });
  // Grass and a stone path
  r(-L, 184, W + 1, H, "#93c46e");
  for (let i = 0; i < 520; i++) {
    const x = rand() * W - L, y = 186 + rand() * (H - 188), t = pick(["#7fb260", "#abd884", "#c6e79a"]);
    r(x, y, 1, 3, t);
    r(x + 1, y + 1, 1, 2, t);
  }
  let y = 185, h = 7;
  for (let k = 0; y < H; k++) {
    const half = 60 + (y - 185) * 0.16;
    for (let x = -half + (k % 2) * 9 - 6; x < half - 8; ) {
      const w = 19 + rand() * 15, t = pick(["#ddd2c6", "#d3c8be", "#e6dccf"]);
      box(x, y, Math.min(w, half - x), h, t, shade(t, 1));
      r(x + 2, y + 1, Math.min(w, half - x) - 4, 1, shade(t, 5));
      r(x + 2, y + h - 2, Math.min(w, half - x) - 4, 1, shade(t, 2));
      if (rand() < 0.4) r(x + 4 + rand() * 8, y + 3, 3, 1, shade(t, 2));
      // Speckles, a crack here and there, moss creeping in at the corners
      for (let i = 0; i < w / 5; i++) r(x + 2 + rand() * (w - 5), y + 2 + rand() * Math.max(1, h - 5), 1, 1, shade(t, rand() < 0.5 ? 2 : 5));
      if (h > 9 && rand() < 0.22) for (let i = 0, cx = x + 5 + rand() * 8; i < h - 4; i++) r((cx += rand() * 2 - 0.8), y + 2 + i, 1, 1, shade(t, 1));
      if (rand() < 0.5) for (let i = 0; i < 4; i++) r(x + rand() * 5, y + h - 1 - rand() * 3, 2, 1, pick(["#7fb260", "#9cc97a", "#6a9d54"]));
      x += w + 2;
    }
    y += h + 2;
    h = Math.round(h + 1.4);
  }
  tree(-L + 14, 190, 32, pinkLeaf, "#6d4650");
  tree(L + 2, 192, 28, pinkLeaf, "#6d4650");
  for (const s of [-1, 1]) {
    const x = s * (L - 9);
    stamp("lantern", x, 318, [-14, -44, 29, 47], (m) => m.slab(-8, -5, 17, 6, "#a19aa8", { round: 0.7 }).next().slab(-4, -18, 9, 14, "#b3acb8", { round: 0.9 }).next().slab(-7, -31, 15, 13, "#fff0bd", { corner: 1 }).dot(-1, -31, 2, 13, ramp("#8a8292")[2]).dot(-7, -25, 15, 1, ramp("#8a8292")[2]).next().ball(0, -32, 12, 4, "#8a8292").next().ball(0, -37, 4, 4, "#8a8292"));
    if (night || dusk) lights.push(() => {
      glow(x, 293, 28, "#ffcf78b0");
      r(x - 6, 288, 5, 11, "#fff0b8");
      r(x + 1, 288, 5, 11, "#fff0b8");
    });
  }
  for (let i = 0; i < 90; i++) r(rand() * W - L, 190 + rand() * (H - 192), 2, 1, pick(["#ffb3bd", "#ff97a8", "#ffd8dc"]));
}

function pine(x, y, h, snowy = true) {
  // Only the big ones in front move; the far ones have a hill in front of them.
  (h > 40 ? windStamp : stamp)("pine" + h, x, y, [-h * 0.42 - 3, -h * 1.35, h * 0.84 + 7, h * 1.35 + 4], (m) => {
    m.limb(0, 0, 2, 0, -5, 2, "#6a4a42");
    for (let k = 0; k < 4; k++) {
      const w = h * (0.38 - k * 0.075), cy = -6 - k * h * 0.27;
      m.next();
      for (let i = 0; i < h * 0.34; i++) m.slab(-w * (1 - i / (h * 0.34)), cy - i, Math.max(1, w * 2 * (1 - i / (h * 0.34))), 1, "#3f7a72", { corner: 0, round: 0.85 });
      if (snowy) for (let i = Math.floor(h * 0.1); i < h * 0.34; i++) m.slab(-w * (1 - i / (h * 0.34)), cy - i, Math.max(1, w * 1.3 * (1 - i / (h * 0.34))), 1, "#f1f7fd", { corner: 0, round: 0.4 });
    }
  }, undefined, 1.6, 183);
}
function cabin(x, y, w, wall) {
  const h = 28;
  for (let i = 4; i < h; i += 5) {
    box(x, y - h + i - 4, w, 6, wall, shade(wall, 0));
    r(x + 1, y - h + i - 3, w - 2, 1, shade(wall, 4));
    r(x + 1, y - h + i, w - 2, 1, shade(wall, 2));
  }
  r(x + w - 10, y - h - 20, 7, 14, "#7d5d66");
  r(x + w - 11, y - h - 21, 9, 3, "#ffffff");
  for (let i = 0; i < 16; i++) {
    const a = x - 6 + i * 0.9, b = w + 12 - i * 1.8;
    r(a, y - h - i, b, 1, i < 1 ? "#54405a" : i < 4 ? "#c3d6ea" : "#ffffff");
    if (i > 3) r(a + b * 0.7, y - h - i, b * 0.3, 1, "#dfeaf6");
  }
  for (const dx of [6, w - 15]) {
    pane(x + dx + 1, y - 19, 8, 8, "#7d5d66");
    r(x + dx - 1, y - 10, 12, 2, "#ffffff");
  }
}
function village(night, dusk) {
  seed = 505;
  const L = Math.ceil(W / 2);
  skyFill(["#8fc4e8", "#cfe6f4", "#fdf3ee"], ["#6b6db5", "#f3a1a6", "#ffe2bd"], ["#101c40", "#1f3563", "#4a6fa0"]);
  if (night) starfield(100, 100);
  else {
    if (dusk) glow(20, 98, 60, "#ffe7b8aa");
    cloud(-48, 48, 4);
    cloud(50, 58, 4);
  }
  const far = night ? "#4b5c8c" : dusk ? "#a99ac8" : "#a9bfdf";
  for (const [x, top, slope, k] of [[-86, 84, 0.95, 3], [44, 82, 1, 4], [4, 78, 0.9, 5], [82, 76, 0.85, 6]]) mountain(x, top, 82, (i) => 1 + i * slope, shade(far, 4), 22, k);
  for (const [x, top, slope, k] of [[-58, 66, 0.72, 7], [62, 62, 0.7, 8], [-16, 70, 0.7, 9]]) mountain(x, top, 96, (i) => 1 + i * slope, far, 34, k);
  hill(-50, 150, 70, 34, night ? "#4f6698" : "#cfdfef");
  hill(56, 152, 76, 32, night ? "#4a6090" : "#c4d7eb");
  for (let i = 0; i < 9; i++) pine(-L + 4 + i * 23, 160 + (i % 2) * 5, [22, 28, 25][i % 3]);
  hill(0, 178, 130, 14, night ? "#aabbd8" : "#e6f0f9");
  cabin(-L - 9, 184, 44, "#b8674e");
  cabin(L - 33, 183, 42, "#8b739c");
  pine(-42, 188, 44);
  pine(47, 187, 50);
  // Snow in soft drifts, with a trodden path down the middle
  softGround(184, ["#c3d6ea", "#d5e3f1", "#e5eef7", "#f1f6fc", "#ffffff"], 0.8);
  for (let y = 186; y < H; y++) {
    const w = 58 + noise(y * 0.06, 4) * 12 + (y - 186) * 0.12,
      l = Math.round(-w + noise(y * 0.13, 8) * 5),
      R = Math.round(w - noise(y * 0.13, 12) * 5);
    r(l, y, R - l, 1, "#b9cfe63a");
    r(l, y, 2, 1, "#aac3dd");
    r(l - 2, y, 2, 1, "#ffffff");
    r(R - 2, y, 2, 1, "#ffffff");
    r(R, y, 2, 1, "#c3d6ea");
  }
  // One line of boot prints, wandering up to the counter
  for (let k = 0, y = 200; y < H - 8; k++, y += 8 + k * 0.6) {
    const big = 1 + (y - 184) / 150, side = k % 2 ? 1 : -1,
      px = Math.round(22 + Math.sin(k * 0.42) * 12 + side * 3 * big);
    for (let j = 0; j < 4 * big; j++) r(px - (j > big && j < 3 * big ? 0 : 1), y + j, 2 + (j > 2.4 * big ? 1 : 2) * (big > 1.5 ? 1 : 0), 1, "#b4cae2");
    r(px - 1, y, 3, 1, "#a3bcd9");
    r(px - 1, y + Math.ceil(4 * big), 3, 1, "#ffffff");
  }
  for (let i = 0; i < 46; i++) r(rand() * W - L, 190 + rand() * (H - 192), 1, 1, "#ffffff");
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    stamp("drift", s * (L + 2 - i * 2), 232 + i * 48, [-26, -15, 52, 20], (m) => m.ball(-8, 0, 15, 9, "#eef5fc", { soft: 0.8 }).ball(8, 1, 14, 11, "#eef5fc", { soft: 0.8 }), { outline: false });
    if (i === 1) stamp("holly", s * (L - 6), 274, [-12, -10, 24, 14], (m) => {
      for (let k = 0; k < 6; k++) m.ball(-6 + k * 2.4, -2 - (k % 2) * 3, 3.4, 2, "#3f7f5f", { tilt: k });
      m.next().ball(-2, -4, 1.7, 1.7, "#e0444f").ball(2, -5, 1.7, 1.7, "#e0444f").ball(1, -2, 1.7, 1.7, "#e0444f");
    });
  }
  // A snowman, obviously
  stamp("snowman", L - 15, 226, [-16, -54, 33, 57], (m) => {
    m.ball(0, -9, 11, 10, "#eef4fb").next().limb(-6, -23, 0.8, -14, -28, 0.8, "#6a4a42").limb(7, -23, 0.8, 14, -30, 0.8, "#6a4a42").next().ball(0, -23, 8, 7.4, "#f4f8fd").next().ball(0, -35, 6.6, 6.2, "#f7fafe");
    m.dot(-3, -37, 2, 2, dark).dot(2, -37, 2, 2, dark).dot(-1, -23, 2, 2, dark).dot(-1, -19, 2, 2, dark);
    m.next().limb(0, -34, 1.4, -6, -33, 0.7, "#f08a3c").next().limb(-6, -30, 2, 6, -30, 2, "#e0444f").limb(5, -30, 2, 6, -22, 1.8, "#e0444f");
    m.next().slab(-8, -42, 17, 3, "#454062").slab(-5, -50, 11, 9, "#454062").dot(-5, -44, 11, 2, solid("#e0444f"));
  });
}

function moonBase(night, dusk) {
  seed = 1969;
  const L = Math.ceil(W / 2);
  skyFill(["#0c0d2b", "#23205a", "#46397c"], ["#0f0d30", "#3b2a66", "#7a4a84"], ["#05061a", "#14143c", "#28255a"], 160);
  glow(50, 70, 70, "#7a4fd04d");
  glow(-20, 120, 60, "#3f8fd040");
  starfield(190, 150);
  for (let i = 0; i < 9; i++) sparkle(rand() * W - L, rand() * 130, "#dcd8ff", 1);
  // Earth, with a slice of night
  glow(-46, 84, 46, "#6fc0ff70");
  stamp("earth", -46, 84, [-26, -26, 53, 53], (m) => {
    m.ball(0, 0, 24, 24, "#3b8fdc", { soft: 0.92 });
    for (const [x, y, w, h, t] of [[-11, -9, 8, 6, 0.3], [-5, -4, 6, 5, 0], [7, 8, 8, 7, 0.4], [9, -11, 7, 3, 0], [-13, 10, 5, 4, 0]]) m.ball(x, y, w, h, "#6cbf63", { tilt: t });
    for (const [x, y, w] of [[-8, -15, 9], [3, -1, 11], [-14, 5, 7], [6, 16, 8]]) m.ball(x, y, w, 1.4, "#f4faff", { level: 4 });
  }, { outline: false });
  ridge([[-L, 146], [-70, 136], [-40, 149], [-10, 141], [24, 150], [60, 138], [L + 2, 147]], 190, "#6a658f");
  // Glass colony
  for (const [x, y, s] of [[60, 166, 22], [-70, 168, 17]]) {
    glow(x, y - 6, s * 1.6, "#ffd98a55");
    stamp("domeplants" + s, x, y, [-26, -24, 53, 28], (m) => crown(m, -2, -6, s * 0.6, 6, leafy, 6, 1));
    for (let i = 0; i <= s; i++) {
      const w = Math.sqrt(s * s - i * i);
      r(x - w, y - i, w * 2, 1, "#9fd8f055");
      r(x - w, y - i, 1, 1, "#e6f6ff");
      r(x + w, y - i, 1, 1, "#a9b9e0");
    }
    for (const k of [-0.5, 0, 0.5]) for (let i = 0; i <= s; i++) r(x + k * Math.sqrt(s * s - i * i), y - i, 1, 1, "#dfe8ff70");
    line(x - s * 0.62, y - s * 0.4, x - s * 0.3, y - s * 0.8, "#ffffffc0", 2);
    box(x - s - 3, y, s * 2 + 7, 7, "#d3d0e6", "#57527a");
    r(x - s - 2, y + 1, s * 2 + 5, 1, "#ffffff");
    for (let i = -s + 2; i < s; i += 7) pane(x + i, y + 3, 3, 2);
  }
  // Dust and craters
  const dust = "#aaa6c6";
  softGround(178, ["#9a95b8", "#a29dbf", dust, "#b1adcc", "#bab6d3"]);
  r(-L, 178, W + 1, 1, shade(dust, 5));
  for (const [x, y, w, h] of [[-60, 196, 8, 2], [L - 24, 212, 9, 3], [-L + 10, 232, 17, 6], [L - 8, 268, 20, 8], [-20, 292, 14, 5], [-L + 16, 316, 22, 9], [40, 342, 19, 8]]) {
    // Raised rim, a wall in shadow on the sun's side, light on the far one
    oval(x + 1, y + 2, w + 4, h + 3, shade(dust, 2));
    oval(x, y, w + 3, h + 2, shade(dust, 4));
    oval(x - 1, y - 1, w + 1, h + 1, shade(dust, 5));
    oval(x, y, w, h, shade(dust, 0));
    oval(x + 1, y + 1, w - 1, h - 1, shade(dust, 1));
    oval(x + 2, y + 2, w - 4, Math.max(1, h - 3), shade(dust, 2));
    for (let i = 0; i < w; i++) r(x + w * 0.25 + rand() * w * 0.6, y + h * 0.3 + rand() * h * 0.5, 2, 1, dust);
    for (let i = 0; i < 7; i++) {
      const a = rand() * tau, d = 1.25 + rand() * 0.5;
      r(x + Math.cos(a) * w * d, y + Math.sin(a) * h * d + 1, 2, 1, shade(dust, rand() < 0.5 ? 5 : 1));
    }
  }
  // Stones, each with its own shadow
  for (let i = 0; i < 26; i++) {
    const y = 188 + rand() * (H - 194), x = rand() * W - L, n = 1 + Math.floor(rand() * (1 + (y - 178) / 60));
    r(x + 1, y + n, n + 3, 1, shade(dust, 0));
    r(x, y, n + 1, n, shade(dust, 3));
    r(x, y, n, 1, shade(dust, 5));
  }
  // The rover's tracks
  for (let i = 0; i < 40; i++) for (const o of [0, 9]) r(-L + 30 + i * 3 + o * 0.4, 262 + i * 1.6 + o, 2, 1, i % 2 ? "#8f8aae" : "#9a95b8");
  // Flag and rover
  stamp("flag", L - 13, 220, [-26, -46, 32, 49], (m) => m.ball(0, 0, 4, 1.6, "#8b87a8").next().limb(0, -1, 0.9, 0, -42, 0.9, "#e8e8f4").next().slab(-22, -42, 22, 15, "#e8724d", { corner: 0, round: 0.6 }).dot(-16, -38, 7, 5, glint).dot(-9, -37, 2, 1, glint).dot(-8, -36, 1, 2, glint).dot(-15, -33, 5, 1, glint));
  stamp("rover", -L + 18, 262, [-18, -34, 37, 38], (m) => {
    for (const x of [-9, 0, 9]) m.next().ball(x, -3, 4, 4, "#57527a").ball(x, -3, 1.6, 1.6, "#d3d0e6");
    m.next().slab(-13, -13, 27, 8, "#f0eef8", { round: 0.7, corner: 2 }).next().slab(-8, -21, 14, 9, "#8fd0ec", { corner: 2, gloss: 1 }).next().limb(10, -13, 0.8, 10, -26, 0.8, "#d3d0e6").next().ball(10, -28, 5, 2, "#ffcb76", { tilt: -0.5 });
    m.dot(-10, -10, 5, 2, solid("#e8724d"));
  });
}

// ---- Cloud Nine: a terrace on a floating island, with more of them all around
function skyIsle(x, y, size, extra) {
  stamp(["skyisle", size, extra].join(), x, y, [-size - 6, -size * 1.5 - 14, size * 2 + 12, size * 2.6 + 22], (m) => {
    // Rock underneath, tapering to a few points
    for (const [a, w, d] of [[0, 0.5, 1.05], [-0.45, 0.34, 0.66], [0.42, 0.36, 0.74]]) m.limb(a * size, 2, size * w, a * size * 0.8, size * d, size * 0.07, "#a98f9e", { floor: size * 1.3 });
    m.next().ball(0, 0, size, size * 0.24, "#8fce7a").ball(-size * 0.3, -1, size * 0.5, size * 0.16, "#a9e08e", { level: 4 });
    for (let i = 0; i < size * 0.7; i++) m.dot(-size * 0.8 + ((i * 37) % Math.ceil(size * 1.6)), size * 0.1 + (i % 3), 1, 2 + (i % 3), solid("#79b968"));
    if (extra === "house") {
      m.next().slab(-size * 0.5, -size * 0.52, size * 0.56, size * 0.5, "#fff4e2", { corner: 0 }).dot(-size * 0.3, -size * 0.28, 3, 5, solid("#8a5a4a")).dot(-size * 0.44, -size * 0.38, 2, 2, solid("#ffd86a"));
      m.next();
      for (let k = 0; k < size * 0.34; k++) m.slab(-size * 0.22 - k - 1, -size * 0.52 - size * 0.34 + k, k * 2 + 2, 1, "#ef8a7a", { corner: 0, round: 0 });
      m.next().limb(size * 0.42, 0, 1.2, size * 0.42, -size * 0.3, 1, "#7d5648").next();
      crown(m, size * 0.42, -size * 0.52, size * 0.32, size * 0.28, leafy, 6, 2);
    } else {
      m.next().limb(0, 0, 1.3, 0, -size * 0.45, 1, "#7d5648").next();
      crown(m, 0, -size * 0.72, size * 0.46, size * 0.4, extra === "pink" ? pinkLeaf : leafy, 7, size);
    }
  }, { grain: 0.06 });
}
function hotAirBalloon(x, y, size, a, b) {
  stamp(["hotair", size, a].join(), x, y, [-size - 3, -size * 1.2 - 3, size * 2 + 7, size * 2.9 + 6], (m) => {
    for (const k of [-1, 1]) m.limb(k * size * 0.42, size * 0.8, 0.5, k * size * 0.2, size * 1.3, 0.5, "#8a6a52");
    m.next();
    for (let i = -size; i <= size; i++) {
      const u = i / size, h = Math.sqrt(Math.max(0, 1 - u * u)), stripe = Math.floor((Math.asin(u) / Math.PI + 0.5) * 7);
      m.slab(i, -h * size * 1.12, 1, h * size * 1.12 + Math.max(0, 1 - Math.abs(u) ** 1.4) * size * 0.98, stripe % 2 ? b : a, { corner: 0, round: 0, level: u < -0.5 ? 3 : u < 0.2 ? 4 : u < 0.7 ? 3 : 2 });
    }
    m.next().slab(-size * 0.24, size * 1.3, size * 0.5, size * 0.36, "#b8824e", { corner: 1 }).dot(-size * 0.24, size * 1.3, size * 0.5, 1, solid("#8a5a35"));
  });
}
function cloudNine(night, dusk) {
  seed = 909;
  const L = Math.ceil(W / 2),
    fluff = night ? "#a9a2d8" : dusk ? "#ffd2c4" : "#ffffff",
    far = night ? "#7a74b4" : dusk ? "#e8a0b4" : "#d8e8f8";
  skyFill(["#58aeee", "#a6d9f7", "#fdeaf3"], ["#6a5ab8", "#f59ab4", "#ffe2b8"], ["#171a48", "#3a3a86", "#8a74b8"], 150);
  if (night) {
    starfield(110, 110);
    moonDisc(-48, 58, 16);
  } else glow(-52, 60, 56, dusk ? "#ffe0a0aa" : "#fff6d08c");
  // A rainbow that never quite leaves
  if (!night) {
    c.globalAlpha = dusk ? 0.3 : 0.5;
    ["#ff8f8f", "#ffc27a", "#fff08a", "#9be39a", "#8fc8ff", "#c4a4f4"].forEach((tone, i) => {
      const R = 104 - i * 2.6;
      for (let a = 0.12; a < 3.03; a += 0.011) r(14 + Math.cos(a) * R, 176 - Math.sin(a) * R, 2, 3, tone);
    });
    c.globalAlpha = 1;
  }
  cloud(50, 42, 4);
  cloud(-70, 84, 3);
  skyIsle(66, 98, 11, "pink");
  skyIsle(-34, 118, 8, "tree");
  // The sea of clouds, row after row
  const bank = (y, n, tone, spread2) => { for (let i = 0; i < n; i++) cloudShape(-L + (i + 0.5) * (W / n) + (chance(i, y) - 0.5) * spread2, y + chance(i, y + 1) * 5, 3 + Math.floor(chance(i, y + 2) * 3), i % 4, tone); };
  bank(142, 5, far, 14);
  skyIsle(-68, 140, 20, "house");
  bank(160, 5, between(far, fluff, 0.5), 16);
  bank(176, 6, fluff, 14);
  r(-L, 178, W + 1, 12, fluff);
  // The terrace: pale stone with grass and little flowers along the sides
  paving(188, "#ddd6e6", { size: 30, worn: 0.3 });
  r(-L, 186, W + 1, 2, "#a99fbc");
  for (const side of [-1, 1]) for (let y = 188; y < H; y++) {
    const w = 9 + (y - 188) * 0.05 + Math.sin(y * 0.21 + side) * 2.6 + Math.sin(y * 0.067) * 3,
      x = side < 0 ? -L : L - Math.round(w);
    r(x, y, Math.round(w) + 1, 1, "#8fce7a");
    r(side < 0 ? x + Math.round(w) : x - 1, y, 1, 1, "#6faa62");
    for (let i = 0; i < 2; i++) r(x + chance(y, i + side) * w, y, 1, 2, pick(["#a9e08e", "#79b968"]));
    if (y % 9 === 0) {
      const fx = x + 2 + chance(y, side + 7) * (w - 4), tone = pick(["#ffffff", "#ffd76a", "#ffb3c6", "#c9b4ff"]);
      r(fx - 1, y, 3, 1, tone), r(fx, y - 1, 1, 3, tone), r(fx, y, 1, 1, "#e9a52c");
    }
  }
  // Clouds spill over the edge here and there
  for (const [x, y, n] of [[-L + 2, 232, 2], [L - 1, 276, 2], [-L + 1, 330, 2]]) cloudShape(x, y, n, 1, fluff);
  // A railing of white posts and rope
  for (let i = 0; i < 9; i++) {
    const x = Math.round(-L + 4 + (i * (W - 8)) / 8);
    if (i) for (let k = 0; k < (W - 8) / 8; k++) r(x - k, 179 + Math.round(Math.sin((k / ((W - 8) / 8)) * Math.PI) * 3), 1, 1, "#c79a6a");
    stamp("skypost", x, 189, [-3, -16, 7, 18], (m) => m.slab(-1, -12, 3, 12, "#fffaf2", { round: 0.8 }).next().ball(0, -13, 2, 2, "#ffd76a", { gloss: 1 }));
  }
  tree(-L + 10, 196, 24, ["#8ab8e8", "#a9d0f6", "#d4e8ff"], "#8a7490");
  // The captain's balloon, tied down for a coffee
  hotAirBalloon(L - 16, 128, 21, "#ff8f7a", "#fff2dc");
  line(L - 16, 164, L - 6, 194, "#8a6a52");
  // Sky mail
  stamp("skymail", -L + 15, 250, [-10, -30, 21, 33], (m) => {
    m.limb(0, 0, 1.4, 0, -14, 1.4, "#8a6a52").next().slab(-7, -24, 14, 11, "#4f7fc0", { corner: 3, gloss: 1 }).dot(-5, -19, 9, 1, solid("#24406a")).next().slab(6, -26, 2, 7, "#ffd76a").slab(7, -26, 4, 3, "#ffd76a");
    m.next().slab(-4, -22, 7, 5, "#fff8ec", { corner: 0 }).dot(-1, -20, 1, 1, solid("#e4705c"));
  });
  if (night || dusk) lights.push(() => {
    for (let i = 1; i < 8; i++) glow(-L + 4 + (i * (W - 8)) / 8, 176, 8, "#ffd98a90");
    glow(L - 16, 146, 16, "#ffb86a80");
    r(-L + 14, 129, 3, 3, "#ffe08a");
  });
}

// Things that move between the backdrop and the cart.
// Showers come round now and then; on a rainy day they last most of it. In
// winter it snows instead.
const rainFrom = () => (today() === "rain" ? 110 : 350);
const showery = () => settled() && !inside() && save.place < 3 && (today() === "rain" || season() !== "winter" || save.place > 1);
const raining = () => showery() && Date.now() / 1000 % 430 > rainFrom();
function townLife(s) {
  const L = W / 2,
    now = phase(),
    night = now === "night";
  windows();
  if (save.place > 5) return farLife[save.place - 6](s, now);
  if (save.place === 0) {
    if (!night && !raining()) {
      // One butterfly, and now and then a pigeon crossing the rooftops.
      butterfly(((s * 7) % (W + 160)) - L - 30, 150 + Math.sin(s * 1.7) * 10, s, "#ff9fc0");
      gull(((s * 13) % (W + 420)) - L - 20, 78 + Math.sin(s) * 4, s);
    }
  } else if (save.place === 1) {
    paintFerry(s);
    for (let i = 0; i < 16; i++) {
      const x = ((i * 61 + s * (3 + (i % 3))) % W) - L,
        y = 123 + ((i * 17) % 52);
      if (Math.sin(s * 2 + i * 9) > 0) r(x, y, 3 + (i % 4), 1, night ? "#fff0b888" : "#ffffffcc");
    }
    for (const [k, y, size, sail] of [[4, 130, 1, "#ffffff"], [2.4, 142, 1.5, "#ff9a80"]]) {
      const x = ((s * k + y * 9) % (W + 40)) - L - 20,
        by = Math.round(y + Math.sin(s * 1.6 + y));
      for (let i = 0; i < 13 * size; i++) r(x, by - 13 * size + i, i * 0.55, 1, sail);
      for (let i = 0; i < 10 * size; i++) r(x - 1 - i * 0.4, by - 10 * size + i, i * 0.4, 1, cream);
      r(x - 6 * size, by, 13 * size, 2 * size, "#74423e");
      r(x - 5 * size, by + 2 * size, 11 * size, 1, "#ffffff90");
    }
    if (!night) for (let i = 0; i < 3; i++) gull(((s * (9 + i * 3) + i * 70) % (W + 40)) - L - 20, 64 + i * 13 + Math.sin(s + i) * 5, s + i);
    if (now !== "day") {
      const a = Math.sin(s * 0.7);
      glow(68, 71, 20, "#fff3a8cc");
      c.globalAlpha = 0.25;
      for (let i = 0; i < 110; i += 2) r(68 + (a > 0 ? -i : i) * Math.abs(a), 71 - i * 0.05, 3, 1 + i * 0.12, "#fff6c0");
      c.globalAlpha = 1;
    }
  } else if (save.place === 3) {
    for (let i = 0; i < 7; i++) {
      const y = 132 - ((s * 7 + i * 6) % 40),
        side = i % 2 ? L - 4 : -L + 29;
      c.globalAlpha = 0.6 - (132 - y) / 80;
      oval(side + Math.sin(s + i) * 2 + (132 - y) * 0.15, y, 2 + (132 - y) / 14, 2, "#ffffff");
      c.globalAlpha = 1;
    }
    if (night || momentOn())
      for (let band = 0; band < 3; band++)
        for (let x = -L; x < L; x += 2) {
          const y = 34 + band * 13 + Math.sin(x * 0.045 + s * 0.35 + band * 2) * 9,
            h = 12 + Math.sin(x * 0.13 + s * 0.9 + band) * 6;
          c.globalAlpha = 0.1 + 0.07 * Math.sin(x * 0.07 - s * 0.6);
          r(x, y, 2, h, ["#6effc0", "#5fd8ff", "#c98aff"][band]);
          r(x, y + h * 0.4, 2, h, ["#6effc0", "#5fd8ff", "#c98aff"][band]);
          c.globalAlpha = 1;
        }
  } else if (save.place === 4) {
    for (let i = 0; i < 26; i++) {
      const on = Math.sin(s * 1.5 + i * 7);
      if (on > 0.4) r(((i * 71) % W) - L, (i * 47) % 126, on > 0.8 ? 2 : 1, 1, "#ffffff");
    }
    const f = (s % 11) / 0.9;
    if (f < 1) for (let i = 0; i < 12; i++) r(70 - f * 110 + i * 2, 20 + f * 50 - i, 2, 1, i < 3 ? "#ffffff" : "#c5bcff88");
    const x = ((s * 6) % (W + 90)) - L - 45, y = 48 + Math.sin(s * 1.3) * 5;
    oval(x, y - 3, 5, 4, "#bdf4ff");
    oval(x, y, 11, 3, "#8d88b8");
    oval(x, y - 1, 9, 1, "#d6d2f0");
    for (let i = -1; i < 2; i++) r(x + i * 6, y + 1, 2, 1, Math.sin(s * 6 + i * 2) > 0 ? "#ffd649" : "#ff7f8f");
  } else if (save.place === 5) {
    // Balloons far off, and small birds passing under them
    for (const [i, a, b, size, y] of [[0, "#7cc8f2", "#fff6e6", 7, 66], [1, "#c5a8f0", "#ffe39a", 5, 92], [2, "#8fd0a4", "#fff6e6", 6, 110]]) hotAirBalloon(snap(((s * (1.6 + i * 0.5) + i * 83) % (W + 40)) - L - 20), snap(y + Math.sin(s * 0.5 + i * 2) * 3), size, a, b);
    if (!night) for (let i = 0; i < 2; i++) gull(((s * (10 + i * 3) + i * 90) % (W + 60)) - L - 30, 124 + i * 9 + Math.sin(s + i) * 4, s + i);
  }
}
function gull(X, Y, s) {
  afloat(X, Y, () => gullAt(0, 0, s));
}
function gullAt(x, y, s) {
  const up = Math.round(Math.sin(s * 6) * 2);
  r(x - 1, y, 3, 1, "#ffffff");
  for (const d of [-1, 1]) {
    r(x + d * 3 - 1, y - 1 - up * 0.5, 3, 1, "#ffffff");
    r(x + d * 5 - 1, y - 1 - up, 2, 1, "#5b6478");
  }
}
function butterfly(X, Y, s, color) {
  afloat(X, Y, () => butterflyAt(0, 0, s, color));
}
function butterflyAt(x, y, s, color) {
  const w = Math.abs(Math.sin(s * 11)) > 0.5 ? 3 : 1;
  r(x - w, y - 2, w, 3, color);
  r(x + 1, y - 2, w, 3, color);
  r(x, y - 1, 1, 3, ink);
}
// Falling things, in front of everybody.
function weather(s) {
  const L = W / 2;
  snowfall(s);
  drifting(s);
  if (save.place > 5) townDust(s);
  if (save.place === 3)
    for (let i = 0; i < 46; i++) {
      const size = i % 4 ? 1 : 2,
        y = (s * (14 + (i % 6) * 4) + i * 41) % (H * 0.86),
        x = ((i * 67 + Math.sin(s * 0.8 + i) * 12 + s * 4 + W * 4) % W) - L;
      flake(x, y, size, size, "#ffffff");
    }
  // A feather now and then
  if (save.place === 5) for (let i = 0; i < 7; i++) {
    const y = (s * (7 + (i % 3) * 2) + i * 61) % (H * 0.84),
      x = ((i * 43 + Math.sin(s * 0.7 + i * 2) * 16 + W * 4) % W) - L,
      lean = Math.sin(s * 0.7 + i * 2) > 0 ? 1 : 0;
    flake(x, y, 3, 1, "#ffffff");
    flake(x + (lean ? 2 : -1), y - 1, 2, 1, "#e6edfa");
  }
  if (raining()) {
    const into = (Date.now() / 1000) % 430 - rainFrom(),
      force = Math.max(0, Math.min(1, into / 5, (430 - rainFrom() - into) / 5));
    rainfall(s, force);
  }
}
