// Five towns. Each has a painted backdrop and a little life of its own.
// paintTown() fills the back layer; paintStand() draws your cart over it.
const cycle = [["day", 130], ["dusk", 55], ["night", 95]];
function phase() {
  if (save.sky !== "auto") return save.sky;
  let t = (Date.now() / 1000) % cycle.reduce((n, p) => n + p[1], 0);
  for (const [name, length] of cycle) if ((t -= length) < 0) return name;
  return "day";
}
function skyFill(day, dusk, night, to = 110) {
  const L = Math.ceil(W / 2),
    g = c.createLinearGradient(0, 0, 0, to),
    stops = { day, dusk, night }[phase()];
  stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
  r(-L, 0, W + 1, H, g);
}
function starfield(n, deep = 90) {
  for (let i = 0; i < n; i++)
    r(rand() * W - W / 2, rand() * deep, 1, 1, pick([cream, "#c9c4ff", "#ffffff"]));
}
function moonDisc(x, y, size = 10) {
  glow(x, y, size * 3, "#ffe2b257");
  oval(x, y, size, size, "#fff6dc");
  oval(x - 3, y - 2, 2, 2, "#ecdcc0");
  oval(x + 3, y + 3, 3, 2, "#ecdcc0");
}
// Pixel ridgelines. Peaks is a list of [x, y] points.
function ridge(peaks, floor, color, cap, capDepth = 0) {
  for (let k = 1; k < peaks.length; k++) {
    const [x, y] = peaks[k - 1],
      [X, Y] = peaks[k];
    for (let i = x; i < X; i++) {
      const top = Math.round(y + ((Y - y) * (i - x)) / (X - x) + (i % 3 === 0 ? 1 : 0));
      r(i, top, 1, floor - top, color);
      if (cap) {
        const depth = Math.max(0, capDepth - top + ((i * 7) % 5) * 2);
        if (depth) r(i, top, 1, Math.min(depth, floor - top), cap);
      }
    }
  }
}
const towns = [plaza, harbor, blossomHill, village, moonBase];
function paintTown() {
  const night = phase() === "night",
    dusk = phase() === "dusk";
  towns[save.place](night, dusk);
  if (save.place === 4) return;
  if (dusk) r(-W, 0, W * 2, H, "#ff7a3c26");
  if (night) r(-W, 0, W * 2, H, "#211a5880");
}

const metal = "#363847",
  slate = "#58606b",
  white = "#fffefa";
function plaza(night, dusk) {
  seed = 942;
  skyFill(["#5bacee", "#cbefff"], ["#6a6fc4", "#ff9d8a", "#ffd9a0"], ["#202051", "#bb7290"], 100);
  if (night) {
    starfield(W * 0.38, 75);
    moonDisc(54, 31);
  } else {
    if (dusk) glow(-30, 78, 60, "#ffdf9a99");
    cloud(-76, 46, 8);
    cloud(26, 32, 5);
    cloud(-10, 65, 9);
  }
  const L = Math.ceil(W / 2);
  // Two recessed shopfronts, cedar door and steel pergola.
  r(-L, 66, W + 1, 118, "#ccc4b2");
  r(-L, 62, W + 1, 7, metal);
  r(-L, 69, W + 1, 5, "#8c8785");
  r(-L, 105, W + 1, 79, "#374353");
  for (let x = -L; x < L; x += 38) {
    r(x, 106, 4, 78, "#252634");
    r(x + 4, 109, 33, 26, "#53636a");
    line(x + 8, 133, x + 22, 111, "#61727b", 2);
  }
  r(42, 66, L, 118, "#9b9790");
  r(45, 83, 19, 101, "#c9c1b3");
  r(64, 83, 4, 101, "#797579");
  r(68, 94, L, 90, metal);
  for (let i = 0; i < 24; i++)
    r(72, 98 + i * 3, L, 3, pick(["#875643", "#634239", "#714536"]));
  r(76, 132, 2, 25, "#dbb782");
  for (let x = 77; x < L + 50; x += 12) {
    line(x, 54, x - 23, 83, metal, 5);
    line(x, 54, x - 23, 83, slate, 2);
  }
  r(51, 80, L, 5, metal);
  r(51, 80, L, 1, "#99a4a1");
  // Sunlit street trees
  for (let x = -L - 12; x < 20; x += 48) {
    line(x, 184, x - 2, 94, "#473739", 8);
    line(x, 161, x + 23, 104, "#483936", 5);
    line(x, 151, x - 26, 112, "#493839", 4);
    for (let j = 0; j < 18; j++) {
      let y = 126 - j * 4;
      leaves(
        x + rand() * 53 - 24,
        y,
        18,
        12,
        j < 9
          ? ["#213c40", "#264b44", "#356257", "#4c7860"]
          : ["#386152", "#518054", "#86ad4d", "#cadb68"],
      );
    }
  }
  // Concrete paving and perspective joints
  r(-L, 182, W + 1, H, "#e7cfaf");
  for (let y of [188, 208, 235, 273, 326, 398]) {
    r(-L, y, W + 1, 1, "#bea98d");
    r(-L, y + 1, W + 1, 1, "#fae3c5");
  }
  for (let x = -L - 100; x < L + 100; x += 54)
    line(x, 182, x * 2.5, H, "#c2ad99");
  for (let i = 0; i < W * 5; i++)
    r(
      rand() * W - L,
      183 + rand() * (H - 183),
      rand() * 3,
      1,
      pick(["#f3e1bc", "#d6bfaa"]),
    );
  for (let x = 55; x < L + 100; x += 12)
    line(x, 184, x + 76, 275, "#47516455", 6);
  for (let y of [190, 222, 257]) r(57 + (y - 184) * 0.8, y, L, 4, "#41506136");
  for (let i = 0; i < 440; i++) {
    let x = rand() * W - L,
      y = 186 + rand() * (H - 186);
    if (x < -63 + Math.sin(y * 0.1) * 12 || Math.abs(x) > L - 16)
      oval(x, y, Math.floor(rand() * 11) + 1, 2, "#47405b14");
  }
  for (let y = 0; y < 41; y++)
    r(-60 - y * 0.5, y + 181, 128 + y * 0.48, 1, "#3e425149");
  // Planted edges and falling leaves
  for (let side of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      let x = Math.max(85, L + 5 - i * 2);
      leaves(side * x, 265 + i * 12, 16, 9, green);
      for (let j = 0; j < 6; j++)
        flower(
          side * (x + rand() * 24 - 12),
          262 + i * 12 + rand() * 8,
          pick([sun, cream, pink]),
        );
    }
  }
  for (let i = 0; i < W * 0.32; i++)
    r(
      rand() * W - L,
      215 + rand() * 125,
      2,
      1,
      pick(["#e2ad70", "#f9e6ab", "#bbac67"]),
    );
  // Greenery and the edge of the pergola shadow.
  for (let side of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const x = side * (L + rand() * 10 - 3);
      leaves(x, 270 + i * 12, 12, 7, green);
      for (let j = 0; j < 4; j++)
        flower(
          x + rand() * 15 - 8,
          270 + i * 12 + rand() * 6,
          pick([cream, pink, sun]),
        );
    }
  }
  // Flood light and evening lamps
  r(39, 46, 2, 17, slate);
  box(33, 41, 14, 8, night ? cream : "#b6b7ad", metal);
  if (save.shop < 2 && !save.rank)
    for (let x = -L; x < L; x += 20) leaves(x, 173, 12, 9, green);
}

function harbor(night, dusk) {
  seed = 311;
  const L = Math.ceil(W / 2);
  skyFill(["#4fa9e8", "#bfeaff", "#fff3dc"], ["#5a5fb8", "#ff8f7d", "#ffd98f"], ["#141b47", "#4d5a9a"], 118);
  if (night) {
    starfield(60, 95);
    moonDisc(-48, 40, 9);
  } else {
    if (dusk) {
      glow(-34, 104, 62, "#fff0a8cc");
      oval(-34, 106, 13, 13, "#fff3b8");
    }
    cloud(-70, 58, 7);
    cloud(40, 42, 8);
    cloud(4, 74, 5);
  }
  // Headland, village and lighthouse
  ridge([[-L, 104], [-70, 97], [-48, 106], [-30, 114], [-18, 118]], 122, night ? "#2c4a5c" : "#6fa38c");
  ridge([[-L, 110], [-66, 105], [-40, 115]], 122, night ? "#24404f" : "#558b78");
  for (let i = 0; i < 6; i++) {
    const x = -L + 5 + i * 8, y = 107 + (i % 2) * 2 + i;
    box(x, y, 7, 6, pick(["#fff2dd", "#f6c7a8", "#f0dfb8"]), "#7c5a55");
    r(x, y - 2, 7, 2, pick(["#d9604f", "#3f7c94", "#c9853f"]));
    r(x + 2, y + 2, 2, 2, night ? sun : "#5c7f94");
  }
  ridge([[48, 116], [60, 108], [78, 106], [L + 2, 111]], 124, "#776d70", "#9a8f8d", 112);
  for (let i = 0; i < 30; i++) {
    const w = 6 - Math.floor(i / 9);
    r(68 - w, 106 - i, w * 2, 1, Math.floor(i / 7) % 2 ? "#dc5648" : "#fff7ea");
    r(68 + w - 3, 106 - i, 3, 1, "#7a40503d");
  }
  box(62, 66, 13, 11, "#ffe9a0", "#37435a");
  r(61, 76, 15, 2, "#37435a");
  r(65, 63, 7, 3, "#dc5648");
  r(67, 60, 3, 3, "#dc5648");
  // Sea
  const sea = c.createLinearGradient(0, 118, 0, 186);
  const [far, near] = night ? ["#33508c", "#1c3565"] : dusk ? ["#f0a184", "#4f6fa8"] : ["#6cc7e6", "#2b7fb4"];
  sea.addColorStop(0, far);
  sea.addColorStop(1, near);
  r(-L, 119, W + 1, 70, sea);
  r(-L, 119, W + 1, 1, "#ffffff70");
  for (let i = 0; i < 150; i++) {
    const y = 121 + rand() * 62;
    r(rand() * W - L, y, 2 + ((y - 119) / 9) * rand(), 1, pick(["#ffffff40", "#ffffff22", "#1a4f7a30"]));
  }
  // Pier: rail, then weathered planks
  for (let x = -L - 4; x < L; x += 26) {
    r(x, 158, 5, 30, "#5d4144");
    r(x, 158, 2, 30, "#a47a62");
    box(x - 1, 155, 7, 5, "#d7b48c", "#5d4144");
  }
  for (let y of [163, 173]) {
    r(-L, y, W + 1, 3, "#7c564c");
    r(-L, y, W + 1, 1, "#c29a78");
  }
  r(-L, 183, W + 1, H, "#c99a6f");
  let y = 183;
  for (let k = 0; y < H; k++) {
    const h = 6 + Math.floor(k * 0.75);
    r(-L, y, W + 1, h, pick(["#cfa277", "#c4946a", "#d8ad82", "#c99a6f"]));
    r(-L, y, W + 1, 1, "#ecc89c");
    r(-L, y + h - 1, W + 1, 1, "#8d6150");
    for (let i = 0; i < 5; i++) {
      const x = rand() * W - L;
      r(x, y + 2, 6 + rand() * 14, 1, "#a8785580");
    }
    for (let x = -L + ((k * 37) % 60); x < L; x += 60) {
      r(x, y, 1, h, "#8d6150");
      r(x + 2, y + 2, 1, 1, "#6c4a44");
      r(x - 2, y + 2, 1, 1, "#6c4a44");
    }
    y += h;
  }
  // Rope, crates, a lifebuoy and a pot of thrift
  for (let s of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const x = s * (L - 5), by = 236 + k * 44;
      oval(x, by + 2, 7, 3, "#50333440");
      box(x - 4, by - 20, 9, 22, "#8c6353", "#4f3438");
      r(x - 2, by - 19, 2, 20, "#c29a78");
      box(x - 5, by - 23, 11, 5, "#d7b48c", "#4f3438");
      if (k < 2) for (let i = 0; i < 44; i += 2) r(x + s * Math.sin((i / 44) * Math.PI) * -5, by - 14 + i, 2, 2, i % 4 ? "#f1dfb9" : "#cbaa80");
    }
  }
  oval(-L + 6, 206, 9, 9, "#4f3438");
  oval(-L + 6, 206, 8, 8, "#fff7ea");
  for (let a = 0; a < 4; a++) oval(-L + 6 + [0, 6, 0, -6][a], 206 + [-6, 0, 6, 0][a], 2, 2, "#dc5648");
  oval(-L + 6, 206, 3, 3, "#c99a6f");
  for (const [x, by] of [[L - 24, 196], [L - 13, 200]]) {
    box(x, by - 12, 14, 13, "#b98052", "#4f3438");
    r(x + 1, by - 8, 12, 1, "#7c564c");
    r(x + 1, by - 4, 12, 1, "#7c564c");
  }
}

function blossomHill(night, dusk) {
  seed = 77;
  const L = Math.ceil(W / 2);
  skyFill(["#7cc4f2", "#ffe3ec", "#fff4e6"], ["#7a68b8", "#ff9fa8", "#ffe0b0"], ["#1f1a4d", "#6a4f94"], 130);
  if (night) {
    starfield(70, 90);
    moonDisc(58, 36, 11);
  } else {
    if (dusk) glow(44, 96, 50, "#ffe9b0aa");
    cloud(-60, 44, 7);
    cloud(58, 60, 5);
  }
  // The mountain
  const base = night ? "#3f3f78" : dusk ? "#7a6aa8" : "#7f9fd0";
  for (let i = 0; i < 82; i++) {
    const w = Math.round(6 + 74 * (i / 82) ** 1.35);
    r(28 - w, 62 + i, w * 2, 1, base);
    r(28 + w * 0.25, 62 + i, w * 0.75, 1, "#2f3a7030");
    if (i < 27 + ((i * 5) % 4)) {
      const teeth = i > 17 ? Math.round((i - 17) * 1.6) : 0;
      for (let x = -w; x < w; x++) if (!teeth || ((x + 200) % 11) > teeth * 0.7) r(28 + x, 62 + i, 1, 1, x > w * 0.3 ? "#d5ddf2" : "#ffffff");
    }
  }
  for (let y of [118, 126]) for (let x = -L; x < L; x += 3) r(x, y + Math.sin(x * 0.09 + y) * 2, 3, 2, "#ffffff55");
  ridge([[-L, 128], [-60, 119], [-20, 130], [20, 126], [60, 121], [L + 2, 130]], 186, night ? "#3b5a5c" : "#8cba84");
  ridge([[-L, 142], [-40, 136], [10, 145], [50, 137], [L + 2, 142]], 186, night ? "#2f4b4f" : "#6da06f");
  // Tea rows
  for (let k = 0; k < 6; k++) for (let x = -L; x < L; x += 5) oval(x, 150 + k * 6 + Math.sin(x * 0.04 + k) * 2, 3, 2, k % 2 ? "#4f8a5a" : "#7bb466");
  // Torii gate
  const red = "#d8483f", deep = "#97303a";
  for (const x of [54, 80]) {
    box(x, 118, 6, 68, red, deep);
    r(x + 1, 119, 1, 66, "#ff8a74");
    box(x - 1, 180, 8, 6, "#4b3b46", "#33283a");
  }
  box(50, 126, 40, 5, red, deep);
  box(45, 108, 50, 7, red, deep);
  r(43, 105, 54, 4, "#3d3040");
  r(43, 105, 54, 1, "#6d5a70");
  box(67, 114, 6, 12, "#f6d680", deep);
  // Ground: grass and a stone path
  r(-L, 183, W + 1, H, "#95c46c");
  for (let i = 0; i < 700; i++) r(rand() * W - L, 184 + rand() * (H - 184), 1, 2, pick(["#7fb05c", "#abd57e", "#c3e491"]));
  for (let y = 183; y < H; y++) {
    const w = 62 + (y - 183) * 0.16;
    r(-w, y, w * 2, 1, "#d9cdbf");
  }
  for (let k = 0, y = 186; y < H; k++, y += 12 + k)
    for (let x = -66 + ((k % 2) * 16); x < 62; x += 32) {
      const w = 26 + Math.floor(rand() * 4);
      box(x, y, w, 9 + k, pick(["#e9dfd0", "#e2d5c6", "#efe6da"]), "#b9aa9e");
      r(x + 2, y + 1, w - 4, 1, "#fffaf0");
    }
  // Lanterns, trees, fallen petals
  for (let s of [-1, 1]) {
    const x = s * (L - 10);
    box(x - 4, 222, 9, 14, "#a8a2a8", "#5f5866");
    box(x - 7, 210, 15, 12, night || dusk ? "#ffe59a" : "#d6cfd0", "#5f5866");
    r(x, 211, 1, 10, "#5f5866");
    r(x - 9, 207, 19, 4, "#78707c");
    r(x - 6, 204, 13, 3, "#8d8590");
    box(x - 7, 235, 15, 5, "#8d8590", "#5f5866");
    if (night || dusk) glow(x, 216, 24, "#ffd78a99");
  }
  for (const [x, up] of [[-L + 8, 0], [L - 2, 8]]) {
    line(x, 188, x + 3, 92 + up, "#5d3b46", 7);
    line(x + 3, 140, x + (x < 0 ? 26 : -22), 100, "#5d3b46", 4);
    for (let j = 0; j < 15; j++) leaves(x + rand() * 54 - 27, 118 + up - j * 4, 17, 10, blossom);
  }
  for (let i = 0; i < 170; i++) r(rand() * W - L, 188 + rand() * (H - 190), 2, 1, pick(["#ffb3bd", "#ff97a8", "#ffd8dc"]));
}

function pine(x, y, h) {
  r(x - 1, y - 4, 3, 5, "#5a3d3c");
  for (let i = 0; i < h; i++) {
    const w = Math.round(((i % 9) + 3 + i * 0.42) * 0.72);
    r(x - w, y - 4 - h + i, w * 2 + 1, 1, i % 9 > 6 ? "#23494f" : "#34686a");
    if (i % 9 < 3) r(x - w, y - 4 - h + i, w * 2 + 1 - (i % 9), 1, "#f4fbff");
  }
}
function cabin(x, y, w, wall, lit) {
  const h = 26;
  box(x, y - h, w, h, wall, "#46303c");
  for (let i = 4; i < h; i += 5) r(x + 1, y - h + i, w - 2, 1, "#00000028");
  for (let i = 0; i < 14; i++) r(x - 5 + i * 0.9, y - h - i, w + 10 - i * 1.8, 1, i < 1 ? "#46303c" : i < 4 ? "#b9d0e4" : "#ffffff");
  r(x + w - 9, y - h - 18, 6, 12, "#6d5059");
  r(x + w - 10, y - h - 19, 8, 3, "#ffffff");
  for (const dx of [5, w - 14]) {
    if (lit) glow(x + dx + 4, y - 14, 15, "#ffc85c99");
    box(x + dx, y - 19, 9, 9, lit ? "#ffdf7d" : "#a9d4e6", "#46303c");
    r(x + dx + 4, y - 18, 1, 7, "#46303c");
    r(x + dx - 1, y - 10, 11, 2, "#ffffff");
  }
}
function village(night, dusk) {
  seed = 505;
  const L = Math.ceil(W / 2);
  skyFill(["#8fc4e8", "#e2f3fb", "#fdf3ee"], ["#6b6db5", "#f3a1a6", "#ffe2bd"], ["#101c40", "#28467a"], 120);
  if (night) starfield(90, 100);
  else {
    if (dusk) glow(20, 98, 60, "#ffe7b8aa");
    cloud(-50, 40, 6);
    cloud(48, 54, 7);
  }
  ridge([[-L, 92], [-74, 70], [-52, 94], [-30, 62], [-6, 98], [16, 76], [38, 100], [62, 66], [L + 2, 94]], 160, night ? "#4b5c8c" : "#93acd0", "#ffffff", 88);
  ridge([[-L, 118], [-62, 104], [-26, 120], [14, 108], [52, 121], [L + 2, 106]], 170, night ? "#4f6698" : "#c4d8ec");
  for (let i = 0; i < 22; i++) pine(-L + i * 9 + rand() * 5, 148 + rand() * 8, 20 + Math.floor(rand() * 16));
  r(-L, 152, W + 1, 40, "#eaf4fb");
  cabin(-L - 9, 171, 44, "#a8604a", night || dusk);
  cabin(L - 33, 169, 42, "#7f6a8e", night || dusk);
  pine(-44, 176, 38);
  pine(48, 174, 44);
  // Trodden snow
  r(-L, 180, W + 1, H, "#f1f8fd");
  for (let y = 182; y < H; y++) {
    const w = 60 + Math.sin(y * 0.07) * 5 + (y - 182) * 0.12;
    r(-w, y, w * 2, 1, "#dde9f3");
    r(-w, y, 2, 1, "#c2d5e6");
    r(w - 2, y, 2, 1, "#ffffff");
  }
  for (let i = 0; i < 260; i++) r(rand() * W - L, 184 + rand() * (H - 184), 1 + rand() * 4, 1, pick(["#ffffff", "#c9dbea", "#d6e5f0"]));
  for (let i = 0; i < 46; i++) {
    const y = 196 + rand() * (H - 200), x = rand() * 90 - 45;
    r(x, y, 3, 2, "#bdd0e2");
    r(x, y + 2, 3, 1, "#ffffff");
  }
  for (let s of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const x = s * (L + 2 - (i % 3) * 4), y = 214 + i * 20;
      oval(x, y, 17, 8, "#d3e3f0");
      oval(x, y - 2, 16, 7, "#ffffff");
      if (i % 3 === 1) {
        for (let k = 0; k < 7; k++) r(x - s * (6 + rand() * 9), y - 5 - rand() * 6, 2, 2, "#d9434f");
        for (let k = 0; k < 6; k++) r(x - s * (5 + rand() * 10), y - 4 - rand() * 5, 3, 1, "#3c7a5c");
      }
    }
  // A snowman, obviously
  const x = L - 15;
  oval(x, 214, 9, 3, "#b9cee0");
  oval(x, 206, 8, 8, "#c9dcea");
  oval(x - 1, 205, 7, 7, "#ffffff");
  oval(x, 193, 6, 6, "#c9dcea");
  oval(x - 1, 192, 5, 5, "#ffffff");
  r(x - 3, 191, 1, 2, ink);
  r(x + 1, 191, 1, 2, ink);
  r(x - 1, 193, 4, 1, "#f08a3c");
  r(x - 6, 197, 11, 2, "#d9434f");
  r(x - 5, 185, 10, 2, "#3b3650");
  r(x - 3, 179, 6, 6, "#3b3650");
}

function moonBase(night, dusk) {
  seed = 1969;
  const L = Math.ceil(W / 2);
  const g = c.createLinearGradient(0, 0, 0, 170);
  g.addColorStop(0, night ? "#05061a" : "#0c0d2b");
  g.addColorStop(1, dusk ? "#6b3f7c" : night ? "#1c1b45" : "#3b3372");
  r(-L, 0, W + 1, H, g);
  glow(50, 70, 70, "#7a4fd04d");
  glow(-20, 120, 60, "#3f8fd040");
  starfield(210, 160);
  for (let i = 0; i < 9; i++) sparkle(rand() * W - L, rand() * 130, "#dcd8ff", 1);
  // Earth, with a slice of night
  glow(-46, 84, 46, "#6fc0ff70");
  oval(-46, 84, 23, 23, "#2f7fd0");
  c.save();
  c.beginPath();
  c.arc(-45.5, 84.5, 22.5, 0, 7);
  c.clip();
  for (const [x, y, w, h] of [[-58, 74, 8, 6], [-52, 80, 6, 5], [-40, 92, 9, 7], [-36, 72, 7, 3], [-60, 96, 5, 4]]) {
    oval(x, y, w, h, "#4f9a57");
    oval(x - 1, y - 1, w - 2, h - 2, "#83c46b");
  }
  for (const [x, y, w] of [[-56, 70, 14], [-44, 82, 18], [-62, 90, 12], [-38, 100, 14], [-50, 64, 9]]) r(x, y, w, 2, "#ffffffcc");
  oval(-28, 90, 21, 25, "#0b153c70");
  c.restore();
  // Grey hills and a glass colony
  ridge([[-L, 146], [-70, 136], [-40, 149], [-10, 141], [24, 150], [60, 138], [L + 2, 147]], 190, "#5c5880", "#8683a8", 143);
  for (const [x, y, s] of [[60, 160, 20], [-72, 162, 15]]) {
    glow(x, y - 6, s * 1.6, "#ffd98a55");
    for (let i = 0; i <= s; i++) {
      const w = Math.sqrt(s * s - i * i);
      r(x - w, y - i, w * 2, 1, i % 6 === 5 ? "#dfe8ff" : "#7fc4e877");
    }
    leaves(x - 3, y - 5, s * 0.5, 4, green);
    leaves(x + 5, y - 4, s * 0.35, 3, green);
    line(x - s * 0.6, y - s * 0.4, x - s * 0.2, y - s * 0.85, "#ffffffb0", 2);
    r(x - s - 1, y, s * 2 + 3, 5, "#c9c6dc");
    r(x - s - 1, y + 4, s * 2 + 3, 2, "#6d6a90");
  }
  // Dust and craters
  r(-L, 176, W + 1, H, "#a5a2bf");
  for (let y = 176; y < H; y += 3) r(-L, y, W + 1, 1, y % 2 ? "#b1aecb" : "#9c98b7");
  for (let i = 0; i < 420; i++) r(rand() * W - L, 178 + rand() * (H - 178), 1 + rand() * 3, 1, pick(["#c9c7dd", "#8b87a8", "#bbb8d2"]));
  for (const [x, y, w, h] of [[-L + 8, 226, 17, 6], [L - 8, 262, 20, 8], [-L + 14, 312, 22, 9], [L - 22, 206, 9, 3], [-24, 282, 14, 5], [38, 334, 19, 8], [-62, 192, 8, 2]]) {
    oval(x, y + 1, w + 2, h + 1, "#cfcde2");
    oval(x, y, w, h, "#7d799c");
    oval(x + 2, y + 1, w - 3, h - 2, "#918dae");
  }
  for (let i = 0; i < 16; i++) {
    const y = 214 + i * 6, x = -40 + i * 3 + (i % 2) * 6;
    r(x, y, 4, 2, "#85819f");
  }
  // Flag and rover
  r(L - 14, 176, 2, 38, "#e8e8f4");
  box(L - 34, 176, 21, 14, "#e8724d", "#6b3046");
  sprite(cup, L - 28, 179);
  box(-L + 2, 246, 22, 7, "#e6e4f2", "#4a4668");
  box(-L + 6, 238, 11, 8, "#7fc4e8", "#4a4668");
  r(-L + 18, 230, 1, 16, "#e6e4f2");
  oval(-L + 18, 230, 3, 1, "#ffcb76");
  for (const x of [5, 12, 20]) {
    oval(-L + x, 254, 3, 3, "#4a4668");
    oval(-L + x, 254, 1, 1, "#c9c7dd");
  }
}

function paintStand() {
  seed = 1204;
  const L = Math.ceil(W / 2),
    night = phase() === "night";
  for (let y = 0; y < 41; y++) r(-60 - y * 0.5, y + 181, 128 + y * 0.48, 1, "#3e425149");
  if (save.shop >= 2 || save.rank) {
    // Tensioned white canvas, piping and aluminium braces
    for (let x of [-51, 46, -70, 66]) {
      box(x, 105, 4, 106, "#b4bacc", slate);
      r(x + 1, 109, 1, 99, white);
      for (let y of [124, 167, 193]) r(x, y, 4, 2, slate);
      oval(x + 2, 210, 5, 2, metal);
    }
    for (let s of [-1, 1]) {
      for (let i = 0; i < 12; i++)
        r(s < 0 ? -68 + i * 2 : 0, 109 + i, 69 - i * 2, 1, "#a7aab1");
      line(0, 119, s * 66, 105, white, 2);
      line(s * 67, 108, s * 49, 125, "#ecede8", 2);
      line(0, 107, s * 43, 119, "#e5e5de", 2);
    }
    for (let i = 0; i <= 34; i++) {
      let w = Math.round(2 + 69 * (i / 34) ** 1.58);
      r(-w - 1, 65 + i, 2 * w + 3, 3, "#566375");
      r(-w, 65 + i, 2 * w + 1, 2, white);
      r(-w, 65 + i, w * 0.31, 2, "#e1e7ee");
      r(w * 0.28, 65 + i, w * 0.72, 2, "#e7edf6");
      r(w * 0.45, 65 + i, w * 0.37, 2, "#f5f7fa");
      for (let s of [-1, 1]) r(s * w * 0.63, 65 + i, 1, 2, "#d1d8e4");
    }
    box(-72, 98, 145, 13, "#fbfcfa", slate);
    r(-70, 99, 142, 2, white);
    r(-71, 107, 143, 3, "#d3d8df");
    r(-71, 108, 143, 1, canopy[save.rank]);
    lettering("KEKE’S ORIGIN", 0, 100, metal);
    if (save.rank)
      for (let j = 0; j < save.rank; j++)
        sprite(art.star, (j - (save.rank - 1) / 2) * 11 - 5, 87, {
          p: sun,
          l: wood,
        });
  }
  if (save.shop >= 5) {
    // Printed menu behind the bar
    box(-15, 122, 66, 39, "#f6f1e3", metal);
    lettering("Origin", 2, 129, metal);
    for (let j = 0; j < 6; j++) {
      r(21, 126 + j * 3, 17 + (j % 3) * 2, 1, slate);
      r(44, 126 + j * 3, 4, 1, slate);
    }
    for (let x = -14; x < 34; x += 6) oval(x, 123, 4, 1, green[1]);
  }
  if (save.shop >= 6) {
    // Stone veneer on two separate mobile counters
    for (let x of [-55, 1]) {
      for (let dx of [3, 45]) box(x + dx, 195, 6, 7, metal);
      box(x, 166, 54, 32, slate, metal);
      for (let j = 0; j < 9; j++) {
        let left = x + 1;
        while (left < x + 53) {
          const size = Math.min(x + 53 - left, Math.floor(5 + rand() * 14));
          r(
            left,
            169 + j * 3,
            size,
            3,
            pick(["#9f9791", "#888586", "#b5ada3", "#aba49c"]),
          );
          r(left, 169 + j * 3, size - 1, 1, "#c8c2af");
          r(left, 171 + j * 3, size, 1, "#736c6a");
          left += size;
        }
      }
      box(x - 2, 163, 58, 6, "#834833", ink);
      r(x - 1, 164, 56, 1, "#f3ad69");
    }
  } else {
    let width = save.shop >= 3 ? 57 : 37;
    if (save.shop < 3 && (save.staff || owned(7)))
      box(-58, 163, 24, 6, wood);
    if (save.shop >= 3) box(-2, 192, 4, 9, wood);
    for (let x of [-width + 3, width - 8]) box(x, 184, 6, 18, wood);
    box(-width, 165, width * 2, 28, wood);
    for (let i = 0; i < 4; i++) {
      r(1 - width, 166 + i * 6, width * 2 - 2, 5, "#c88550");
      r(1 - width, 166 + i * 6, width * 2 - 2, 1, "#ffc882");
    }
    box(-width - 2, 163, width * 2 + 4, 6, "#ad5b33");
    r(-width, 164, width * 2, 1, sun);
  }
  if (save.shop >= 3 && save.shop < 6) r(-1, 169, 3, 24, "#714536");
  if (save.shop >= 4) {
    for (let side of [-1, 1]) {
      box(63 * side - 6, 188, 12, 12, "#ce7046");
      garland(63 * side, 184, 24);
    }
  }
  box(-17, 176, 35, 13, "#34343d", "#e8ce9e");
  lettering("Origin", 0, 179, cream);
  if (save.shop >= 7) {
    // A bean shelf comes with the grinders, above the main machine.
    box(-45, 129, 29, 4, wood);
    for (let i = 0; i < 3; i++) {
      const x = -44 + i * 9;
      box(x, 119, 8, 11, [sun, cream, "#8fcabe"][i]);
      r(x, 119, 8, 2, ink);
      oval(x + 4, 125, 2, 2, wood);
      r(x + 4, 124, 1, 3, sun);
    }
  }
  if (save.shop >= 10) {
    // White freestanding poster and dark brochure pockets
    box(70, 132, 18, 66, "#f5f1eb", slate);
    box(71, 135, 16, 26, "#3b414e");
    sprite(cup, 74, 144);
    for (let x of [72, 79]) box(x, 165, 7, 9, metal);
    r(68, 197, 22, 3, "#eae3db");
  }
  if (save.shop >= 9) {
    // A-frame sign and low queue rails leave the serving lane open.
    for (let s of [-1, 1]) {
      const x = s * 35;
      for (let i = 0; i < 28; i++)
        r(x + s * i, 187 + Math.sin(i / 9) * 3, 2, 2, metal);
      for (let a of [x, s * 62]) {
        oval(a, 216, 7, 2, "#343242");
        r(a - 1, 184, 3, 32, metal);
        r(a - 1, 185, 1, 28, "#656777");
        oval(a, 184, 2, 2, "#282733");
      }
    }
  }
  if (save.shop >= 1) {
    line(-59, 200, -68, 236, metal, 2);
    line(-42, 200, -34, 236, metal, 2);
    box(-62, 201, 23, 29, "#ffb749", ink);
    r(-60, 203, 19, 2, "#ffe792");
    sprite(cup, -60, 208, { w: cream }, 2);
  }
  if (save.shop >= 5)
    for (let i = 0; i < 9; i++) {
      const x = -16 + i * 4;
      oval(x, 122, 3, 2, pick(green));
      r(x, 122, 1, rand() * 5, green[1]);
    }
  if (save.shop >= 11)
    for (let x of [-60, 60]) {
      line(x - 6, 111, x, 134, ink);
      line(x + 6, 111, x, 134, ink);
      box(x - 6, 132, 12, 8, wood);
      garland(x, 131, 32);
    }
  if (save.shop >= 12)
    for (let i = 0; i < 13; i++) {
      const x = i * 10 - 60,
        y = 111 + Math.round(Math.cos(x * 0.1) * 2);
      for (let j = 0; j < 9; j++)
        r(x - 4 + j / 2, y + j, 9 - j, 1, [sun, pink, "#85c8ba"][i % 3]);
    }
  if (save.shop >= 8)
    for (let x = -60; x <= 60; x += 15) {
      r(x, 110, 1, 6, ink);
      oval(x, 117, 2, 3, "#fa9c38");
      oval(x, 117, 1, 2, cream);
    }
  if (phase() === "dusk") tintLayer("#ff7a3c26");
  if (night) {
    tintLayer("#211a5880");
    if (save.shop >= 8)
      for (let x = -60; x <= 60; x += 15) {
        r(x, 110, 1, 5, ink);
        oval(x, 115, 2, 2, cream);
        glow(x, 115, 16, "#ffc957a0");
      }
    glow(0, 158, 75, "#ffac4252");
    if (save.shop >= 2 || save.rank) {
      r(-71, 99, 143, 9, "#e9dfcd");
      lettering("KEKE’S ORIGIN", 0, 100, "#342632");
    }
    lettering("Origin", 0, 179, cream);
  }
}
function tintLayer(color) {
  c.save();
  c.globalCompositeOperation = "source-atop";
  r(-W, 0, W * 2, H, color);
  c.restore();
}
function grinder(x) {
  box(x - 5, 142, 11, 22, "#39373f");
  box(x - 6, 135, 13, 10, "#a5b7bc");
  r(x - 5, 139, 11, 4, "#653a2c");
  r(x - 4, 136, 2, 5, "#fff9db");
  r(x - 6, 134, 13, 2, "#2c2534");
  r(x - 3, 147, 7, 4, "#98c2c7");
  r(x - 2, 153, 5, 6, ink);
  r(x - 3, 160, 7, 2, "#a6a8ad");
}

// Things that move between the backdrop and the cart.
const raining = () => save.place < 3 && Date.now() / 1000 % 430 > 350;
function townLife(s) {
  const L = W / 2,
    now = phase(),
    night = now === "night";
  if (save.place === 0) {
    const x = ((s * 9) % (W + 60)) - L - 30;
    if (!night && !raining()) butterfly(x, 176 + Math.sin(s * 1.7) * 10, s, "#ff9fc0");
  } else if (save.place === 1) {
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
    if (night)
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
  }
}
function gull(x, y, s) {
  const up = Math.round(Math.sin(s * 6) * 2);
  r(x - 1, y, 3, 1, "#ffffff");
  for (const d of [-1, 1]) {
    r(x + d * 3 - 1, y - 1 - up * 0.5, 3, 1, "#ffffff");
    r(x + d * 5 - 1, y - 1 - up, 2, 1, "#5b6478");
  }
}
function butterfly(x, y, s, color) {
  const w = Math.abs(Math.sin(s * 11)) > 0.5 ? 3 : 1;
  r(x - w, y - 2, w, 3, color);
  r(x + 1, y - 2, w, 3, color);
  r(x, y - 1, 1, 3, ink);
}
// Falling things, in front of everybody.
function weather(s) {
  const L = W / 2;
  if (save.place === 2)
    for (let i = 0; i < 26; i++) {
      const y = (s * (13 + (i % 5) * 3) + i * 47) % (H * 0.8),
        x = ((i * 53 + s * 11 + Math.sin(s * 1.4 + i) * 14 + W * 4) % W) - L;
      r(x, y, Math.sin(s * 4 + i) > 0 ? 3 : 2, 2, i % 3 ? "#ffb3c0" : "#ffe0e4");
    }
  else if (save.place === 3)
    for (let i = 0; i < 46; i++) {
      const size = i % 4 ? 1 : 2,
        y = (s * (14 + (i % 6) * 4) + i * 41) % (H * 0.86),
        x = ((i * 67 + Math.sin(s * 0.8 + i) * 12 + s * 4 + W * 4) % W) - L;
      r(x, y, size, size, "#ffffff");
    }
  else if (save.place < 2 && !raining())
    for (let i = 0; i < 6; i++) {
      const a = s + i * 54;
      r(Math.sin(a * 0.6) * 13 + ((i * 137 + s * 6) % W) - L, (a * 11) % 265, 2, 2, "#f9db79");
    }
  if (raining()) {
    const into = (Date.now() / 1000) % 430 - 350,
      force = Math.min(1, into / 5, (80 - into) / 5);
    c.globalAlpha = force;
    r(-L - 1, 0, W + 2, H, "#23365a2e");
    for (let i = 0; i < 60; i++) {
      const y = (s * (240 + (i % 7) * 22) + i * 83) % (H + 20),
        x = ((i * 59 - y * 0.16 + W * 9) % W) - L;
      r(x, y, 1, 6, "#d5ecff99");
    }
    for (let i = 0; i < 22; i++) {
      const k = (s * 2.2 + i * 0.37) % 1,
        turn = Math.floor(s * 2.2 + i * 0.37),
        x = ((i * 97 + turn * 41) % W) - L,
        y = 192 + ((i * 53 + turn * 29) % 120);
      if (k < 0.5) r(x - k * 6, y, 1 + k * 12, 1, "#e8f6ffaa");
    }
    c.globalAlpha = 1;
  }
}
