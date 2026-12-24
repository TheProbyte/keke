// Inside Origin Coffee. The street windows look onto whichever town you're in.
const pickup = -52,
  register = 52;
const view = document.createElement("canvas");
function paintView() {
  view.width = W;
  view.height = H;
  const before = c;
  c = view.getContext("2d");
  c.translate(Math.floor(W / 2), 0);
  paintTown();
  c = before;
}
function bricks(x, y, w, h, color) {
  r(x, y, w, h, shade(color, 1));
  for (let j = 0; j < h; j += 5)
    for (let a = x - ((j / 5) % 2) * 5; a < x + w; a += 10) {
      const left = Math.max(x, a), right = Math.min(x + w, a + 9), b = Math.min(4, h - j), t = rand();
      if (right <= left) continue;
      r(left, y + j, right - left, b, t < 0.2 ? shade(color, 2) : t > 0.85 ? shade(color, 4) : color);
      r(left, y + j, right - left, 1, shade(color, 4));
    }
}
function pendant(x, y) {
  r(x, 0, 1, y - 12, inkTone);
  stamp("pendant", x, y, [-13, -15, 27, 20], (m) => m.ball(0, 0, 3.4, 3.4, "#ffe9a0", { gloss: 1 }).next().ball(0, 0, 10, 9, "#3f5f5a", { floor: -1, gloss: 1 }).slab(-10, -2, 21, 2, "#d9a24e").next().slab(-1, -12, 3, 4, "#d9a24e"));
  glow(x, y + 3, 34, phase() === "day" ? "#ffd78a55" : "#ffc968a0");
}
function interior() {
  paintView();
  const L = Math.ceil(W / 2),
    night = phase() === "night",
    gold = save.cafe >= 6;
  seed = 84;
  // Ceiling: oak slats and beams
  r(-L, 0, W + 2, 66, "#4a3440");
  for (let x = -L; x < L; x += 7) {
    r(x, 0, 6, 62, x % 2 ? "#a5684a" : "#99603f");
    r(x, 0, 1, 62, "#c4835c");
  }
  for (let y = 0; y < 62; y++) if (y < 40) r(-L, y, W + 2, 1, "#3a2230" + Math.round((1 - y / 40) * 120).toString(16).padStart(2, "0"));
  box(-L - 2, 58, W + 6, 8, "#7d4a3c");
  r(-L, 59, W + 2, 1, shade("#7d4a3c", 4));
  // Back wall: a brick pier between two tall windows
  bricks(-L, 66, W + 2, 120, "#c98468");
  for (const s of [-1, 1]) {
    const x = s < 0 ? -L - 2 : 46, w = L - 44;
    box(x - 1, 72, w + 4, 78, "#4a5568", shade("#4a5568", 0));
    c.drawImage(view, x + 1 + Math.floor(W / 2), 78, w, 74, x + 1, 74, w, 74);
    r(x + 1, 98, w, 2, "#4a5568");
    r(x + 1, 98, w, 1, "#8792a8");
    for (let k = 1; k < 3; k++) r(x + (k * w) / 3, 74, 2, 74, "#4a5568");
    line(x + 6, 96, x + 20, 76, "#ffffff48", 2);
    box(x - 3, 149, w + 8, 5, "#e9d8c0", shade("#a8683f", 0));
  }
  // The name over the bar
  dropShadow(-42, 70, 85, 23, 3);
  box(-42, 70, 85, 23, gold ? "#d99a3c" : "#3b3644", gold ? shade("#d99a3c", 0) : "#e2b36a");
  r(-40, 71, 81, 1, gold ? "#ffe9a0" : "#575064");
  c.save();
  c.translate(0, 75);
  c.scale(2, 2);
  lettering("ORIGIN", 0, 0, gold ? "#fffbe0" : "#ffe6a8", gold ? "#8a4f24" : undefined);
  c.restore();
  if (gold) for (let i = 0; i < 9; i++) for (const y of [71, 91]) r(-39 + i * 9.6, y, 2, 1, "#fff6c8");
  // Back shelf: beans on the left, syrups on the right
  for (let i = 0; i < 6; i++) r(-41 + i, 131 + i, 87 - i, 1, "#2a1626" + ["5a", "4a", "3a", "2a", "1a", "0c"][i]);
  box(-43, 127, 87, 4, "#a8683f", shade("#a8683f", 0));
  r(-42, 128, 85, 1, shade("#a8683f", 4));
  const back = [1, 3, 7].filter(owned);
  back.forEach((id, i) => machine(id, [-27, 0, 27][i], 126, 0.85));
  if (save.cafe >= 2) for (let i = 0; i < 5; i++) stamp("wallbean" + i, -L + 9 + i * 8, 149, [-5, -20, 10, 22], (m) => m.slab(-3, -14, 7, 14, ["#c98a4f", "#7a4531", "#a5b36a", "#d9a05a", "#8a4f38"][i], { gloss: 1, round: 0.9 }).next().slab(-3, -17, 7, 4, "#fff6e6").dot(-1, -8, 3, 3, solid("#fff6e6")));
  if (save.cafe >= 5) for (let i = 0; i < 5; i++) stamp("syrup" + i, 54 + i * 8, 149, [-5, -22, 10, 24], (m) => m.slab(-2, -13, 6, 13, ["#e8726a", "#f0b93a", "#8fc46a", "#b58af0", "#e88fb4"][i], { gloss: 1, round: 0.9 }).next().slab(-1, -17, 4, 4, "#e9f3f5").next().slab(-1, -20, 4, 3, inkTone));
  // Floor: warm boards running towards the door
  const board = night ? "#9a6a5c" : "#d39a70";
  let y = 184, h = 6;
  for (let k = 0; y < H; k++) {
    r(-L, y, W + 2, h, board);
    r(-L, y, W + 2, 1, shade(board, 4));
    r(-L, y + h - 1, W + 2, 1, shade(board, 1));
    // Every plank is its own piece of wood
    for (let x = -L + ((k * 41) % 58) - 58; x < L; x += 58) {
      const t = rand(), at = Math.max(-L, x + 1), wide = Math.min(L, x + 58) - at;
      if (t < 0.6) r(at, y + 1, wide, h - 2, t < 0.3 ? "#5a2a1a14" : "#fff0c816");
      if (h > 8) for (let j = 0, g = y + 3 + rand() * (h - 7), bend = rand() * 6; j < 40; j++) r(at + 5 + j, g + Math.sin(j * 0.12 + bend) * 1.2, 1, 1, shade(board, 2));
    }
    for (let i = 0; i < 5; i++) r(rand() * W - L, y + 2 + rand() * Math.max(1, h - 4), 8 + rand() * 16, 1, shade(board, 2));
    for (let x = -L + ((k * 41) % 58); x < L; x += 58) {
      r(x, y, 1, h, shade(board, 1));
      if (h > 8) for (const d of [-3, 3]) r(x + d, y + 3, 1, 1, shade(board, 0));
    }
    y += h;
    h = Math.round(h + 1.4);
  }
  // Window light lies across the floor
  for (let i = 0; i < 2; i++) for (let y = 214; y < H; y++) r((i ? 34 : -78) - (y - 214) * 0.35, y, 38, 1, night ? "#8fb0ff16" : "#fff3c03c");
  for (const [x, by] of [[-L + 9, 214], [L - 9, 214]]) floorPlant(x, by);
  if (save.cafe >= 3) for (const s of [-1, 1]) for (const [x, len] of [[s * 80, 30], [s * 62, 22]]) hanging(x, 66, len);
  // The bar
  for (let i = 0; i < 6; i++) r(-88 + i * 2, 206 + i, 177 - i * 4, 1, "#3a22303c");
  box(-86, barTop, 173, 35, "#c98350", shade("#c98350", 0));
  for (let x = -85; x < 86; x += 6) {
    r(x, barTop + 5, 5, 29, x % 4 ? "#c98350" : "#bf7a49");
    r(x, barTop + 5, 1, 29, shade("#c98350", 4));
    r(x + 5, barTop + 5, 1, 29, shade("#c98350", 1));
  }
  for (let i = 0; i < 5; i++) r(-85, barTop + 9 + i, 171, 1, "#3a2230" + ["66", "50", "38", "22", "10"][i]);
  r(-85, barTop + 31, 171, 3, shade("#a8683f", 1));
  box(-89, barTop - 1, 179, 11, "#d9c8b4", shade("#a8683f", 0));
  // Pale stone, polished, with a few long veins
  ["#d8c9b8", "#e6dacb", "#efe5d8", "#f3eadf", "#f6eee4", "#faf4eb"].forEach((tone, i) => r(-88, barTop + i, 177, 1, tone));
  for (let i = 0; i < 26; i++) r(-86 + rand() * 172, barTop + 1 + rand() * 4, 3 + rand() * 4, 1, "#d6c6b3");
  for (const [x0, way] of [[-70, 1], [-18, -1], [30, 1], [62, 1]]) for (let j = 0; j < 6; j++) r(x0 + way * j * 3, barTop + j, 3, 1, "#c4b09a70");
  r(-88, barTop + 6, 177, 1, save.cafe >= 4 ? "#ffd9a8" : "#fffdf8");
  r(-88, barTop + 7, 177, 1, save.cafe >= 4 ? "#e39a5c" : "#d3c2ad");
  r(-88, barTop + 8, 177, 1, save.cafe >= 4 ? "#b9653a" : "#b8a48e");
  for (const [x, label] of [[pickup, "PICKUP"], [register, "ORDER"]]) {
    dropShadow(x - 21, barTop + 12, 43, 14);
    box(x - 21, barTop + 12, 43, 14, "#3b3644", "#e2b36a");
    lettering(label, x, barTop + 15, "#ffe6a8");
  }
  if (night) {
    c.save();
    c.globalCompositeOperation = "multiply";
    r(-L, 0, W + 2, H, "#c9a8c4");
    c.restore();
  }
  for (const x of [-60, -21, 21, 60]) pendant(x, 48);
}
function floorPlant(x, y) {
  stamp("floorplant", x, y, [-17, -46, 35, 49], (m) => {
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.3, len = 24 - Math.abs(i - 4) * 2.4;
      if (i % 3 === 0) m.next();
      m.limb(0, -13, 1, Math.cos(a) * len * 0.55, -13 + Math.sin(a) * len, 3.6, ["#4f8a55", "#6aa85a", "#7fb95a"][i % 3]);
    }
    m.next().slab(-7, -13, 15, 13, "#f0dcc0", { corner: 2, round: 0.9 }).next().slab(-8, -14, 17, 3, "#fff0d8", { corner: 1 }).dot(-7, -6, 15, 1, solid("#d98a6a"));
  });
}
function hanging(x, y, len) {
  r(x, y, 1, 10, inkTone);
  stamp("hanging" + len, x, y + 14, [-12, -8, 25, len + 14], (m) => {
    for (let k = 0; k < 5; k++) for (let i = 0; i < len / 3 - Math.abs(k - 2) * 2; i++) m.ball(-7 + k * 3.6 + Math.sin(i + k) * 1.2, 2 + i * 3, 2.4, 2, ["#4f8a55", "#6aa85a", "#8cc062"][(i + k) % 3], { tilt: k });
    m.next().slab(-8, -5, 17, 8, "#cf7a52", { corner: 2, round: 0.9 });
  });
}
// The live part of the shop, on top of the baked room.
function originFrame(s, t) {
  c.save();
  c.beginPath();
  c.rect(-W, 60, W * 2, barTop - 60);
  c.clip();
  if (owned(9)) machineLive(9, 79, barTop + 1 + hopOf("m9"), 0.9, s);
  if (save.staff) helper(36, s, barTop + 12 + hopOf("hunter") + shiftUp() * 46);
  kadeWorks(s, barTop + 12);
  barista(0, s, barTop + 15);
  c.restore();
  const y = barBase,
    beat = (i) => (save.timers[i] < 0.12 ? -1 : 0) + hopOf("m" + i),
    big = owned(6) ? 6 : 5;
  setDown(0, barTop + 1, 18);
  if (save.staff) setDown(36, barTop + 1, 15);
  if (owned(4)) setDown(-60, y, 16), machineLive(4, -60, y + hopOf("m4"), 0.74, s);
  if (save.cafe >= 1) setDown(-77, y, 22);
  if (save.cafe >= 1) stamp("pastries", -77, y, [-13, -27, 27, 30], (m) => {
    m.slab(-11, -23, 23, 24, "#dcecf0", { corner: 2, gloss: 1, round: 0.4 });
    for (const k of [-13, -3]) {
      m.next().slab(-10, k, 21, 2, "#a8683f", { corner: 0 });
      for (let i = 0; i < 3; i++) m.next().ball(-7 + i * 7, k - 3, 3, 2.4, ["#d9924a", "#8a4f38", "#f0a9b4"][(i + (k > -9 ? 1 : 0)) % 3], { gloss: 1 });
    }
    m.dot(-9, -21, 1, 18, glint);
  });
  if (owned(big)) setDown(-32, y, 31), machineLive(big, -32, y + beat(big), 0.84, s);
  dripStand(20, y, s);
  tipJar();
  vase();
  // Card reader
  setDown(69, y, 13);
  stamp("till", 69, y, [-10, -20, 21, 23], (m) => m.slab(-6, -3, 13, 4, inkTone).next().slab(-1, -8, 3, 6, inkTone).next().slab(-8, -18, 17, 12, "#4a4458", { corner: 1 }).next().slab(-6, -16, 13, 8, "#7cc4b8", { corner: 0, gloss: 1 }).dot(-4, -14, 7, 1, glint).dot(-4, -12, 4, 1, glint).dot(3, -11, 3, 2, solid("#ffd649")));
  if (owned(8)) setDown(56, y, 12), machineLive(8, 56, y + beat(8), 0.72, s);
  for (let i = 0; i < 2; i++) {
    const k = (s * 0.5 + i * 0.5) % 1;
    c.globalAlpha = 0.5 * Math.sin(k * Math.PI);
    r(-34 + i * 8 + Math.sin(k * 7 + i) * 2, y - 34 - k * 12, 1, 3, "#ffffff");
    c.globalAlpha = 1;
  }
  Object.keys(save.stock).slice(0, 2).forEach((name, i) => {
    if (inTheAir(name)) return;
    setDown(pickup - 5 + i * 10, barFront, 7);
    cup(name, pickup - 5 + i * 10, barFront + hopOf("cups", 2));
    if (hot(name)) wisp(pickup - 5 + i * 10, y - 14, s);
  });
}
