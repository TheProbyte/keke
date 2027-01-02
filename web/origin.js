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
function pendant(x, y) {
  const woven = save.decor >= 8;
  r(x, 0, 1, y - 10, "#1d2126");
  if (woven) stamp("rattan", x, y, [-14, -14, 29, 22], (m) => {
    m.ball(0, 1, 3.4, 3.4, "#ffe9a0", { gloss: 1 }).next().ball(0, 1, 12, 11, "#d9ae72", { floor: 0 });
    for (let j = -8; j < 0; j += 2) for (let i = -10; i < 11; i += 3) if (Math.abs(i) < 11 + j * 0.5) m.dot(i + ((j / 2) & 1), j, 1, 1, solid("#a97b45"));
    m.next().slab(-12, -1, 25, 2, "#c4945a").next().slab(-1, -12, 3, 3, "#8a5f35");
  });
  else stamp("pendant", x, y, [-13, -15, 27, 20], (m) => m.ball(0, 0, 3.4, 3.4, "#ffe9a0", { gloss: 1 }).next().ball(0, 0, 10, 9, "#33383d", { floor: -1, gloss: 1 }).slab(-10, -2, 21, 2, "#4a5157").next().slab(-1, -12, 3, 4, "#4a5157"));
  glow(x, y + 3, 34, phase() === "day" ? "#ffd78a48" : "#ffc968a0");
}
// ---- What the big window looks out on. At home in the plaza it is all trees and
// open sky; in other towns it is the town.
function garden(x, y, w, h) {
  const sky = { day: ["#a9d8ee", "#bfe3ef", "#d6eeee", "#eaf6ea"], dusk: ["#c78fb4", "#eaa3a3", "#f7bd92", "#fbd8a0"], night: ["#232c54", "#2c3866", "#384777", "#475a86"] }[phase()],
    tree = { day: ["#4d7f4c", "#5f9654", "#79ad5c", "#97c46d"], dusk: ["#5f5a4a", "#7c6d4c", "#a08552", "#c9a45f"], night: ["#1d3440", "#254249", "#2f5151", "#3b615a"] }[phase()],
    far = { day: "#9cc3a4", dusk: "#b98f8c", night: "#2c4260" }[phase()];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i += 2) r(x + i, y + j, 2, 1, sky[Math.min(3, Math.floor((j / h) * 5 + ((i / 2 + j) % 2) * 0.35))]);
  // Clouds, or stars
  if (phase() === "night") for (let i = 0; i < 9; i++) r(x + ((i * 31) % w), y + ((i * 13) % 34), 1, 1, "#e9ecff");
  else for (const [a, b, n] of [[8, 13, 15], [27, 24, 20], [50, 9, 17]]) if (a < w) for (const [k, l] of [[0, 1], [-2, 0.6], [2, 0.8]]) r(x + a + (n - n * l) / 2, y + b + k, Math.min(n * l, w - a - (n - n * l) / 2), 2, k > 0 ? "#ffffffa0" : "#ffffffd8");
  for (let i = 0; i < w; i++) {
    const top = h * 0.55 + Math.sin(i * 0.12 + 1) * 4 + noise(i * 0.3, 4) * 4;
    r(x + i, y + top, 1, h - top, far);
  }
  // Two rows of leafy crowns, light on top
  for (const [row, size, tone] of [[0.72, 10, 1], [0.94, 13, 0]]) for (let k = -1; k * size < w + size; k++) {
    const cx = k * size * 1.15 + tone * 5, cy = h * row + noise(k * 1.7, row * 9) * 7;
    for (let j = -size; j <= size; j++) for (let i = -size; i <= size; i++) {
      const n = noise((i + k * 40) * 0.34, (j + row * 70) * 0.34), px = Math.round(cx + i), py = Math.round(cy + j);
      if (px < 0 || px >= w || py >= h || py < 0 || i * i + j * j * 1.2 > (size - n * 4) ** 2) continue;
      r(x + px, y + py, 1, 1, tree[Math.max(0, Math.min(3, Math.floor(1.5 + tone * 0.7 - (i + j * 1.5) / size + (n - 0.5) * 2.6)))]);
    }
  }
}
function bigWindow(x, y, w, h) {
  dropShadow(x - 2, y - 2, w + 4, h + 6, 2);
  r(x - 2, y - 2, w + 4, h + 4, "#23282d");
  if (save.place) c.drawImage(view, x + Math.floor(W / 2), y + 4, w, h, x, y, w, h);
  else garden(x, y, w, h);
  // Slim black bars, and the light sliding over the glass
  for (let k = 0; k < 3; k++) line(x + 5 + k * 5, y + 30 - k * 3, x + 25 + k * 5, y + 4 - k * 3, "#ffffff30", 2);
  r(x, y + 25, w, 2, "#23282d");
  r(x + Math.round(w / 2), y, 2, h, "#23282d");
  r(x - 2, y - 2, w + 4, 1, "#4d555c");
  r(x - 4, y + h + 1, w + 8, 4, "#e9ddc8");
  r(x - 4, y + h + 5, w + 8, 1, "#8f7a5c");
}
// Flat paint, only a breath of roller texture so it stays quiet behind everybody.
function paintedWall(x, w, color) {
  r(x, 62, w, 124, color);
  for (let i = 0; i < w * 2; i++) r(x + rand() * w, 62 + rand() * 122, 1, 1 + rand() * 2, i % 2 ? shade(color, 4) + "26" : shade(color, 2) + "30");
  for (let i = 0; i < 10; i++) r(x, 62 + i, w, 1, "#1d2126" + hex2(70 - i * 7));
}
function ceiling(L) {
  // Dark and open: ducts, pipes and a track of little spots
  for (let y = 0; y < 62; y++) r(-L, y, W + 2, 1, ["#24282d", "#282d32", "#2c3237", "#31373c"][Math.min(3, Math.floor(y / 15.5 + (y % 2) * 0.3))]);
  for (let x = -L + 14; x < L; x += 34) {
    r(x, 0, 5, 58, "#1e2226");
    r(x, 0, 1, 58, "#3d444a");
  }
  r(-L, 11, W + 2, 1, "#4d555c");
  r(-L, 12, W + 2, 2, "#191c20");
  if (save.decor >= 5) {
    // Oak slats float under it, over the bar
    const oak = "#c08a56";
    dropShadow(-74, 34, 149, 22, 3);
    r(-74, 34, 149, 22, shade(oak, 0));
    for (let x = -73; x < 74; x += 6) {
      const t = rand();
      r(x, 34, 5, 21, t < 0.3 ? shade(oak, 2) : t > 0.75 ? shade(oak, 4) : oak);
      r(x, 34, 1, 21, shade(oak, 4));
      if (t > 0.4) r(x + 2 + (t > 0.7 ? 1 : 0), 36 + t * 6, 1, 9, shade(oak, 2));
    }
    r(-74, 55, 149, 2, shade(oak, 1));
    r(-74, 55, 149, 1, "#e6b67e");
  } else {
    // A fat silver duct with its seams
    const tones = ["#8d979d", "#c3cbcf", "#aab3b8", "#8d979d", "#727c83", "#59626a"];
    for (let j = 0; j < 17; j++) r(-L, 30 + j, W + 2, 1, tones[Math.min(5, j < 2 ? 0 : j < 5 ? 1 : 2 + Math.floor((j - 5) / 3.4))]);
    for (let x = -L + 6; x < L; x += 26) r(x, 30, 1, 17, "#4d555c"), r(x + 1, 30, 1, 17, "#d5dcdf80");
    for (let j = 0; j < 5; j++) r(-L, 47 + j, W + 2, 1, "#0f1215" + hex2(90 - j * 17));
  }
  r(-L, 58, W + 2, 4, "#1b1f23");
  r(-L, 58, W + 2, 1, "#464e55");
}
// Poured concrete, polished until the room shows in it.
function concrete(L, night) {
  const top = 184, tones = night ? ["#767980", "#7c7f86", "#82858c", "#888b92"] : ["#b3b2ab", "#b9b8b1", "#bfbeb7", "#c6c5be"];
  for (let y = top; y < H; y++) for (let x = -L, from = x, last = -1; x <= L; x++) {
    const v = noise(x / 26 + 9, y / 11) * 0.62 + noise(x / 7, y / 4 + 30) * 0.38, i = x === L ? -2 : Math.max(0, Math.min(3, dithered((v - 0.2) * 5.2 - 0.6, x, y)));
    if (i === last) continue;
    if (last >= 0) r(from, y, x - from, 1, tones[last]);
    from = x;
    last = i;
  }
  // Long saw cuts, closer together further away
  for (const y of [222, 258, 312, 384]) r(-L, y, W + 2, 1, "#5d5f6470"), r(-L, y + 1, W + 2, 1, "#ffffff30");
  for (const k of [-1.5, -0.5, 0.5, 1.5]) for (let y = 206; y < H; y++) r(k * (62 + (y - 206) * 0.3), y, 1, 1, "#5d5f6460");
}
// Everything above the floor, upside down in the polish: the counter, the window, the lamps.
function polish(L, night) {
  const source = c.canvas, left = -Math.floor(W / 2);
  c.save();
  for (let j = 0; j < 34; j++) {
    c.globalAlpha = 0.3 * (1 - j / 34);
    c.drawImage(source, 0, 205 - j, W, 1, left + Math.round(Math.sin(j * 0.9) * 0.6), 207 + j, W, 1);
  }
  c.restore();
  for (const [x, w, tone, strong] of [[-68, 20, night ? "#8fb0ff" : "#f4fbff", night ? 20 : 74], [-21, 5, "#fff0c8", 64], [21, 5, "#fff0c8", 64], [60, 5, "#fff0c8", 64]])
    for (let y = 212; y < H; y++) {
      const fade = Math.min(1, (y - 212) / 16) * Math.max(0.12, 1 - (y - 212) / 150), wide = w * (0.8 + noise(y * 0.3, x) * 0.5);
      r(x - wide, y, wide * 2, 1, tone + hex2(strong * fade * 0.55));
      r(x - wide * 0.5, y, wide, 1, tone + hex2(strong * fade * 0.6));
    }
}
// ---- Every town leaves its mark on the shop: the wall behind the bar, something
// hung in the window, the mural and the trees.
const townWall = ["#7d9270", "#6f97a6", "#b98a92", "#8c5a52", "#5f5c8c", "#6f8fc4", "#5a6fc0", "#a8553e", "#c96a94", "#5a9c8c"];
function keepsake(x, y) {
  if (!save.place) return;
  stamp("keepsake" + save.place, x, y, [-8, -1, 17, 34], [
    null,
    // Harbor: a string of shells and a starfish
    (m) => {
      m.dot(0, 0, 1, 24, solid("#e9ddc8")).next().ball(0, 6, 3.2, 2.6, "#fff0dc", { gloss: 1 }).dot(-1, 5, 1, 3, solid("#e0b890")).dot(1, 5, 1, 3, solid("#e0b890")).next().ball(0, 13, 2.6, 2.4, "#ffb9a4", { gloss: 1 }).next();
      for (let i = 0; i < 5; i++) m.limb(0, 23, 2.2, Math.sin((i * tau) / 5) * 5, 23 - Math.cos((i * tau) / 5) * 5, 1.1, "#f08a5c");
    },
    // Blossom Hill: a paper lantern with a tassel
    (m) => m.dot(0, 0, 1, 7, solid("#7a4a3a")).slab(-2, 6, 5, 2, "#7a4a3a", { corner: 0 }).next().ball(0, 14, 6, 6.6, "#ff9fb4", { gloss: 1 }).dot(-5, 12, 11, 1, solid("#e37f98")).dot(-5, 16, 11, 1, solid("#e37f98")).next().slab(-2, 20, 5, 2, "#7a4a3a", { corner: 0 }).dot(0, 22, 1, 7, solid("#ffce65")),
    // Snowglow: a straw star and a bell
    (m) => {
      m.dot(0, 0, 1, 20, solid("#c9573f"));
      for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; m.limb(-Math.cos(a) * 6, 9 - Math.sin(a) * 6, 0.9, Math.cos(a) * 6, 9 + Math.sin(a) * 6, 0.9, "#ffe2a0"); }
      m.next().ball(0, 9, 1.7, 1.7, "#e2504a").next().ball(0, 22, 3.6, 4, "#ffc93c", { gloss: 1, floor: 24 }).slab(-4, 24, 9, 2, "#e0a52e", { corner: 0 }).dot(0, 26, 1, 2, solid("#8a5a24"));
    },
    // The moon: a tiny solar system
    (m) => m.dot(0, 0, 1, 28, solid("#c9ced6")).next().ball(0, 6, 3.6, 3.6, "#ffce65", { gloss: 1 }).next().ball(0, 15, 2.8, 2.8, "#6fb7e0", { gloss: 1 }).dot(-1, 14, 2, 1, solid("#7fc27a")).next().ball(0, 25, 3.4, 3.4, "#e9a06a", { gloss: 1 }).next().dot(-6, 25, 13, 1, solid("#ffe6c0")),
    // Cloud Nine: a cloud raining small stars
    (m) => {
      m.dot(0, 0, 1, 8, solid("#e9ddc8")).next().ball(0, 10, 5, 3.4, "#ffffff").ball(-4, 11.4, 3.4, 2.6, "#ffffff").ball(4, 11.4, 3.4, 2.6, "#ffffff");
      for (const [x, y, tone] of [[-4, 19, "#ffd76a"], [0, 25, "#8fc8ff"], [4, 21, "#ffb3c6"]]) m.dot(x, 14, 1, y - 14, solid("#d9e4f4")).next().ball(x, y, 1.8, 1.8, tone, { gloss: 1 });
    },
    ...farKeepsakes,
  ][save.place]);
}
function interior() {
  paintView();
  const L = Math.ceil(W / 2),
    night = phase() === "night",
    gold = save.cafe >= 6,
    green = townWall[save.place] ?? farTown().wall,
    tan = ["#d3b98f", "#dcdfd6", "#ecd2cb", "#c39c80", "#a5a2c6", "#e6e2ee", "#f4e4b4", "#e8c8a8", "#f8dfe2", "#f4e8c8"][save.place] ?? farTown().tan;
  seed = 84;
  ceiling(L);
  // Two flat colours and one big window
  paintedWall(-L, W + 2, tan);
  paintedWall(-43, 88, green);
  r(-44, 62, 1, 124, shade(green, 1));
  r(45, 62, 1, 124, shade(green, 1));
  bigWindow(-L, 72, L - 49, 80);
  keepsake(-57, 74);
  if (save.decor >= 10) neonCup(-70, 112);
  // The name over the bar
  dropShadow(-40, 69, 81, 23, 3);
  box(-40, 69, 81, 23, gold ? "#d99a3c" : "#2f3439", gold ? shade("#d99a3c", 0) : "#e2b36a");
  r(-38, 70, 77, 1, gold ? "#ffe9a0" : "#4d555c");
  c.save();
  c.translate(0, 74);
  c.scale(2, 2);
  lettering("ORIGIN", 0, 0, gold ? "#fffbe0" : "#ffe6a8", gold ? "#8a4f24" : undefined);
  c.restore();
  if (gold) for (let i = 0; i < 9; i++) for (const y of [70, 90]) r(-37 + i * 9.2, y, 2, 1, "#fff6c8");
  // One long shelf behind the bar for the smaller machines
  const back = [1, 3, 7].filter(owned);
  if (back.length) wallShelf(-41, 127, 83);
  back.forEach((id, i) => machine(id, [-27, 0, 27][i], 126, 0.85));
  // Two on the right: jars above, the kitchen below
  if (save.cafe >= 2) {
    wallShelf(49, 97, 40);
    for (let i = 0; i < 3; i++) stamp("wallbean" + i, 54 + i * 7, 96, [-5, -20, 10, 22], (m) => m.slab(-3, -13, 6, 13, ["#c98a4f", "#7a4531", "#a5b36a"][i], { gloss: 1, round: 0.9 }).next().slab(-3, -15, 6, 3, "#fff6e6").dot(-1, -7, 3, 3, solid("#fff6e6")));
  }
  if (save.cafe >= 5) for (let i = 0; i < 2; i++) stamp("syrup" + i, 77 + i * 7, 96, [-5, -22, 10, 24], (m) => m.slab(-2, -12, 5, 12, ["#e8726a", "#f0b93a"][i], { gloss: 1, round: 0.9 }).next().slab(-1, -16, 3, 4, "#e9f3f5").next().slab(-1, -19, 4, 3, inkTone));
  if (save.decor >= 1) wallShelf(49, 129, 40), cookieOven(60, 128);
  if (save.decor >= 2) burritoGrill(80, 128);
  concrete(L, night);
  if (save.cafe >= 3) hanging(-83, 58, 22), hanging(82, 52, 7);
  if (save.decor < 3) for (const s of [-1, 1]) floorPlant(s * (L - 8), 214);
  shopBar();
  if (save.decor >= 3) for (const s of [-1, 1]) pottedTree(s * (L - 1), 224);
  polish(L, night);
  if (night) {
    c.save();
    c.globalCompositeOperation = "multiply";
    r(-L, 0, W + 2, H, "#c4aec8");
    c.restore();
  }
  for (const x of [-60, -21, 21, 60]) pendant(x, 48);
  if (save.decor >= 10) glow(-70, 104, 22, night ? "#ff7fae80" : "#ff9fc040");
}
// The bar itself, in the shop and up on the roof
function shopBar() {
  // The bar: oak slats under one long pale stone
  const oak = ["#c79a68", "#6f9fb6", "#dd9ca6", "#8f5a45", "#8a82c4", "#e6cfa4", "#f0a648", "#a8604c", "#f0a4be", "#d8a866"][save.place] ?? farTown().oak;
  for (let i = 0; i < 6; i++) r(-88 + i * 2, 206 + i, 177 - i * 4, 1, "#23202a50");
  box(-86, barTop, 173, 35, oak, shade(oak, 0));
  for (let x = -85; x < 86; x += 4) {
    r(x, barTop + 5, 3, 29, x % 8 ? oak : shade(oak, 4));
    r(x + 3, barTop + 5, 1, 29, shade(oak, 1));
  }
  if (save.decor >= 7) mural();
  for (let i = 0; i < 5; i++) r(-85, barTop + 9 + i, 171, 1, "#2a2230" + ["66", "50", "38", "22", "10"][i]);
  r(-85, barTop + 31, 171, 3, "#4a4238");
  box(-89, barTop - 1, 179, 11, "#d9d2c4", "#6f6a60");
  ["#d3cec2", "#e0dcd1", "#e9e6dc", "#efece4", "#f3f1ea", "#f8f6f1"].forEach((tone, i) => r(-88, barTop + i, 177, 1, tone));
  for (let i = 0; i < 22; i++) r(-86 + rand() * 172, barTop + 1 + rand() * 4, 3 + rand() * 4, 1, "#d2ccbf");
  for (const [x0, way] of [[-70, 1], [-18, -1], [30, 1], [62, 1]]) for (let j = 0; j < 6; j++) r(x0 + way * j * 3, barTop + j, 3, 1, "#b9b1a060");
  r(-88, barTop + 6, 177, 1, save.cafe >= 4 ? "#ffd9a8" : "#ffffff");
  r(-88, barTop + 7, 177, 1, save.cafe >= 4 ? "#e39a5c" : "#d2ccc0");
  r(-88, barTop + 8, 177, 1, save.cafe >= 4 ? "#b9653a" : "#a9a294");
  for (const [x, label] of [[pickup, "PICKUP"], [register, "ORDER"]]) {
    dropShadow(x - 21, barTop + 12, 43, 14);
    box(x - 21, barTop + 12, 43, 14, "#2f3439", "#e2b36a");
    lettering(label, x, barTop + 15, "#ffe6a8");
  }
}
// What stands along the front, on a layer of its own so people walk behind it.
function shopFront(canvas) {
  const L = Math.ceil(W / 2),
    front = Math.min(H - 6, Math.max(296, Math.round(floorLine) - 5));
  if (save.decor >= 4) recordCorner(-L + 17, front - 4);
  if (save.decor >= 6) readingNook(L - 19, front - 2);
  if (save.decor >= 9) longTable(0, front);
  if (phase() === "night") {
    const shape = document.createElement("canvas");
    shape.width = W;
    shape.height = H;
    shape.getContext("2d").drawImage(canvas, 0, 0);
    c.save();
    c.globalCompositeOperation = "multiply";
    r(-W, 0, W * 2, H, "#c4aec8");
    c.globalCompositeOperation = "destination-in";
    c.drawImage(shape, -Math.floor(W / 2), 0);
    c.restore();
  }
  if (save.decor >= 6) glow(L - 6, front - 42, 20, "#ffe2a060");
}
function wallShelf(x, y, w) {
  const wood = "#b07a4a";
  for (let i = 0; i < 5; i++) r(x + 2 + i, y + 4 + i, w - i, 1, "#1d2126" + ["58", "44", "30", "1e", "10"][i]);
  box(x, y, w, 4, wood, shade(wood, 0));
  r(x + 1, y + 1, w - 2, 1, shade(wood, 4));
}
// ---- The comforts
function cookieModel(m) {
  m.slab(-10, -19, 21, 19, "#c9d1d4", { corner: 2, gloss: 1, round: 0.4 }).next().slab(-8, -13, 17, 10, "#3a2a2c", { corner: 1, round: 0 });
  m.dot(-7, -12, 15, 8, solid("#7a3f2a")).dot(-7, -6, 15, 1, solid("#d9d2c4")).dot(-7, -12, 15, 2, solid("#ffb35c"));
  for (const x of [-5, 0, 5]) m.next().ball(x, -8, 2.2, 1.6, "#d99a52").dot(x, -9, 1, 1, solid("#5a3427"));
  m.next().slab(-8, -17, 17, 2, "#8d979d", { corner: 0 }).dot(-7, -17, 2, 2, solid("#e2504a")).dot(-3, -17, 2, 2, solid("#ffce65")).dot(4, -17, 4, 2, solid("#22303a"));
}
const cookieOven = (x, y) => (glow(x, y - 8, 15, "#ffb35c50"), stamp("cookieoven", x, y, [-13, -22, 27, 24], cookieModel));
function burritoModel(m) {
  m.slab(-9, -6, 19, 6, "#5b646b", { corner: 1, gloss: 1 }).dot(-6, -3, 2, 2, solid("#e2504a")).dot(3, -3, 2, 2, solid("#e2504a")).next().slab(-10, -8, 21, 3, "#33383d", { corner: 0 });
  burrito(m, -4, -10);
  burrito(m, 5, -10);
}
// Foil at one end, egg and greens peeking out of the other
function burrito(m, x, y, size = 1) {
  m.next().ball(x, y, 5 * size, 2.4 * size, "#ecc98f", { gloss: 1, tilt: -0.12 }).next().ball(x - 2.6 * size, y + 0.3, 2.8 * size, 2.5 * size, "#cfd7dc", { gloss: 1 });
  m.dot(x + 1, y - 1, 1, 1, solid("#b9814a")).dot(x + 3 * size, y, 1, 1, solid("#b9814a")).dot(x + 4 * size, y - 2, 1, 2, solid("#ffd23f")).dot(x + 4 * size, y, 1, 1, solid("#7fb95a"));
}
const burritoGrill = (x, y) => stamp("burritogrill", x, y, [-13, -16, 27, 18], burritoModel);
function pottedTree(x, y) {
  oval(x, y, 11, 3, "#23202a60");
  // Blossom on the hill, fairy lights in the snow, and something that glows on the moon
  const at = save.place,
    leaves = [["#4d8550", "#639d58", "#86b963"], ["#4f8a6a", "#6aa87c", "#93c795"], ["#d9708f", "#f294ae", "#ffc0cf"], ["#2f6b50", "#3f8060", "#5a9c78"], ["#4a7fa8", "#5fb0b8", "#8fe0cc"], ["#8ab8e8", "#b4d6f8", "#eaf4ff"],
      ["#35a89c", "#4fc4a8", "#a0e4b8"], ["#7a8a4a", "#98a85a", "#c4c47a"], ["#d86aa4", "#f08cc0", "#ffc4e0"], ["#5a9a50", "#78b85c", "#a4d878"]][at] ?? farTown(at).leaves;
  stamp("pottedtree" + at, x, y, [-22, -64, 45, 67], (m) => {
    m.limb(0, -12, 1.7, 0, -34, 1.3, "#8a6244");
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4, far = 5 + (i % 5) * 2.4;
      if (i % 3 === 0) m.next();
      m.ball(Math.cos(a) * far, -38 + Math.sin(a) * far * 1.25, 5.4, 4.2, leaves[i % 3], { tilt: a, gloss: i % 2 });
    }
    if (at === 1) for (const [a, b] of [[-8, -40], [5, -47], [9, -33], [-3, -30]]) m.next().ball(a, b, 2.2, 2.2, "#ffd23f", { gloss: 1 });
    if (at === 3) for (let i = 0; i < 9; i++) m.dot(-11 + ((i * 7) % 23), -51 + ((i * 11) % 27), 2, 2, solid(["#ffd86a", "#ff8a7a", "#fff6e0"][i % 3]));
    if (at === 6) for (const [i, [a, b]] of [[-9, -42], [6, -48], [9, -34], [-2, -29]].entries()) m.next().ball(a, b, 2.6, 2.6, boingTones[i], { gloss: 1 });
    if (at === 7) for (const [a, b] of [[-8, -40], [6, -47], [9, -33], [-3, -30], [0, -40]]) m.next().ball(a, b, 1.9, 1.7, "#e4503f", { gloss: 1 });
    if (at === 8) for (let i = 0; i < 10; i++) m.dot(-11 + ((i * 7) % 23), -51 + ((i * 11) % 27), 2, 2, solid(["#ffffff", "#fff0b0", "#e8d0ff"][i % 3]));
    if (at === 9) for (const [a, b] of [[-8, -41], [6, -47], [7, -32]]) m.next().ball(a, b, 2.3, 2.3, "#d8f04a", { gloss: 1 }).dot(a - 1, b, 2, 1, solid("#ffffff"));
    m.next().slab(-8, -14, 17, 14, "#cbb08a", { corner: 2, round: 0.9 });
    for (let j = -11; j < -1; j += 3) for (let i = -7; i < 8; i += 2) m.dot(i + ((j / 3) & 1), j, 1, 1, solid("#a58860"));
    m.next().slab(-9, -15, 19, 3, "#e0c7a0", { corner: 1 });
  });
}
function recordCorner(x, y) {
  oval(x, y, 17, 3, "#23202a60");
  stamp("recordcorner", x, y, [-18, -36, 37, 39], (m) => {
    for (const k of [-13, 12]) m.slab(k, -4, 2, 4, "#3a2f2a");
    m.next().slab(-16, -20, 33, 17, "#a8713f", { corner: 1, round: 0.3 }).dot(-14, -18, 29, 13, solid("#4a3326"));
    for (let i = 0; i < 14; i++) m.dot(-13 + i * 2, -17 + (i % 3), 1, 12 - (i % 3), solid(["#e2504a", "#f0b93a", "#e9e2d6", "#5494b6", "#7fb95a", "#e88fb4"][i % 6]));
    m.next().slab(-13, -25, 27, 5, "#e9ddc8", { corner: 1, gloss: 1 }).next().ball(-3, -26, 9, 2.6, "#1f1c25", { gloss: 1 }).dot(-4, -27, 3, 1, solid("#e2504a"));
    m.next().limb(10, -26, 0.8, 9, -30, 0.8, "#c9ced6").limb(9, -30, 0.7, 2, -27, 0.7, "#c9ced6");
  });
}
function readingNook(x, y) {
  oval(x - 2, y, 21, 3, "#23202a60");
  stamp("readingnook", x, y, [-24, -50, 45, 53], (m) => {
    // Lamp behind, chair, and a book left open
    m.limb(13, -2, 1, 13, -40, 1, "#33383d").next();
    for (let i = 0; i < 9; i++) m.slab(8 - i * 0.6, -48 + i, 10 + i * 1.2, 1, "#f3e3c4", { corner: 0, level: i > 6 ? 4 : 3 });
    for (const k of [-15, 7]) m.next().limb(k, -4, 1, k - 1, 0, 0.9, "#8a5f35");
    m.next().slab(-16, -31, 24, 24, "#5f7f58", { corner: 5, round: 0.8, gloss: 1 }).next().slab(-20, -18, 7, 14, "#6d8f64", { corner: 3, round: 0.9 }).slab(5, -18, 7, 14, "#6d8f64", { corner: 3, round: 0.9 });
    m.next().slab(-14, -14, 20, 9, "#79a06e", { corner: 3, round: 0.7 }).next().slab(-8, -25, 11, 11, "#e6a24c", { corner: 3, round: 0.8 });
    m.next().slab(-11, -16, 7, 3, "#fff6e6", { corner: 0 }).slab(-4, -16, 7, 3, "#f0e6d2", { corner: 0 }).dot(-4, -16, 1, 3, solid("#c9573f"));
  });
}
function longTable(x, y) {
  oval(x, y, 34, 4, "#23202a60");
  stamp("longtable", x, y, [-36, -34, 73, 37], (m) => {
    for (const k of [-27, 26]) m.limb(k, -14, 1.2, k + (k < 0 ? -2 : 2), 0, 1.1, "#33383d");
    for (const k of [-18, 1, 20]) m.next().slab(k - 5, -9, 11, 3, "#d9ae72", { corner: 1 }).next().limb(k - 3, -6, 0.8, k - 4, 1, 0.8, "#33383d").limb(k + 3, -6, 0.8, k + 4, 1, 0.8, "#33383d");
    m.next().slab(-33, -19, 67, 5, "#b9824e", { corner: 1, gloss: 1, round: 0.4 }).dot(-30, -18, 26, 1, ramp("#b9824e")[4]).dot(6, -17, 20, 1, ramp("#b9824e")[2]);
    // Somebody's laptop, two cups and wildflowers in a jar
    m.next().slab(-25, -28, 13, 9, "#c9ced6", { corner: 1 }).dot(-24, -27, 11, 7, solid("#7fc4d4")).dot(-22, -25, 6, 1, glint);
    m.next().slab(-7, -24, 6, 5, "#fff6e6", { corner: 1, gloss: 1 }).dot(-6, -24, 4, 1, solid("#7a4531"));
    m.next().slab(6, -25, 6, 6, "#cfe3e4", { corner: 1, gloss: 1 });
    for (const [a, b, p] of [[5, -31, "#ff9a99"], [9, -33, "#ffce65"], [12, -29, "#fff4d8"]]) m.next().limb(9, -24, 0.6, a, b, 0.6, "#6aa85a").next().ball(a, b, 2.2, 2, p);
    m.next().slab(20, -23, 8, 4, "#e88f6a", { corner: 1, gloss: 1 }).dot(21, -23, 6, 1, solid("#ffd9b0"));
  });
}
function mural() {
  // Soft hills and a sun, rolling all the way along
  c.save();
  c.beginPath();
  c.rect(-85, barTop + 9, 171, 22);
  c.clip();
  if (save.place) {
    townMural();
    return c.restore();
  }
  r(-85, barTop + 5, 171, 29, "#f0dcb8");
  oval(2, barTop + 22, 13, 13, "#f0a860");
  oval(2, barTop + 22, 10, 10, "#f7c27a");
  for (const [base, high, wave, at, tone] of [[17, 5, 0.05, 0, "#c9a07c"], [21, 5, 0.062, 2, "#9db287"], [26, 4, 0.05, 4.4, "#6f8f68"]])
    for (let x = -85; x < 86; x++) {
      const top = barTop + base + Math.round(Math.sin(x * wave + at) * high);
      r(x, top, 1, 40, tone);
      r(x, top, 1, 1, shade(tone, 4));
    }
  for (let i = 0; i < 15; i++) {
    const x = -82 + i * 11.7, y = barTop + 27 + (i % 3);
    r(x, y - 3, 1, 5, "#4f6e4c");
    r(x - 1, y - 5, 3, 3, ["#ff9a99", "#fff4d8", "#ffce65"][i % 3]);
    r(x, y - 4, 1, 1, "#d9743a");
  }
  c.restore();
}
function neonCup(x, y) {
  const lit = "#ff9fc4", core = "#fff0f6";
  for (const [tone, d] of [["#5a2a44", 1], [lit, 0]]) {
    for (const [a, b, w, h] of [[-8, -9, 15, 1], [-8, -9, 1, 7], [6, -9, 1, 7], [-7, -2, 1, 2], [5, -2, 1, 2], [-6, 0, 11, 1], [7, -8, 3, 1], [10, -7, 1, 3], [7, -4, 3, 1], [-9, 3, 17, 1]]) r(x + a + d, y + b + d, w, h, tone);
    for (const k of [-4, 0, 4]) for (let j = 0; j < 7; j++) r(x + k - 1 + (j % 4 < 2 ? 0 : 1) + d, y - 12 - j + d, 1, 1, d ? tone : "#a9f0e4");
  }
  r(x - 6, y - 9, 4, 1, core);
  r(x - 4, y, 4, 1, core);
}
// The same bar front, painted by somebody from this town
function townMural() {
  const y = barTop + 9,
    hills = (list) => {
      for (const [base, high, wave, at, tone, top] of list) for (let x = -85; x < 86; x++) {
        const t = y + base + Math.round(Math.sin(x * wave + at) * high);
        r(x, t, 1, 40, tone);
        r(x, t, 1, top ? 2 : 1, top || shade(tone, 4));
      }
    };
  if (save.place === 1) {
    r(-85, y, 171, 24, "#cfe9ee");
    oval(-32, y + 6, 5, 5, "#ffd98a");
    hills([[11, 1, 0.3, 0, "#6fb3cc"]]);
    for (const [x, sail] of [[-4, "#ffffff"], [18, "#f08a5c"]]) {
      for (let i = 0; i < 8; i++) r(x + 1, y + 2 + i, 1 + i * 0.7, 1, sail), r(x - 1 - i * 0.5, y + 2 + i, i * 0.5, 1, "#ffe9c8");
      r(x, y + 1, 1, 11, "#7a4a3a");
      for (let i = 0; i < 3; i++) r(x - 5 + i, y + 11 + i, 12 - i * 2, 1, "#a5532f");
    }
    hills([[15, 1, 0.35, 2, "#4d93b4", "#d9f0f4"], [19, 1, 0.3, 4, "#357a9e", "#a8d8e4"]]);
  } else if (save.place === 2) {
    r(-85, y, 171, 24, "#fbe3e0");
    hills([[12, 4, 0.05, 0, "#e9b8c4"], [16, 4, 0.062, 2, "#a9c08a"], [20, 2, 0.05, 4, "#86a870"]]);
    for (const x of [-24, 2, 26]) {
      r(x, y + 10, 2, 11, "#7a4a3a");
      for (const [a, b, s] of [[-5, 10, 4], [6, 9, 4], [0, 6, 6]]) oval(x + a, y + b, s, s * 0.7, "#f294ae"), oval(x + a - 1, y + b - 1, s * 0.6, s * 0.4, "#ffc4d2");
    }
    for (let i = 0; i < 22; i++) r(-83 + ((i * 37) % 168), y + 3 + ((i * 11) % 18), 2, 1, "#ff9fb4");
  } else if (save.place === 3) {
    r(-85, y, 171, 24, "#b9d3e6");
    hills([[11, 5, 0.11, 0, "#8aa8c6", "#ffffff"], [18, 2, 0.06, 2, "#f1f7fb"]]);
    for (const x of [-30, -20, 8, 24, 32]) for (let i = 0; i < 12; i++) {
      const w = 1 + Math.floor((i % 4) + i / 3);
      r(x - w, y + 7 + i, w * 2 + 1, 1, i % 4 ? "#3f7a5c" : "#ffffff");
    }
    // A cabin with the light on
    r(-9, y + 13, 11, 8, "#a5603c");
    for (let i = 0; i < 5; i++) r(-5 - i * 1.6, y + 9 + i, 3 + i * 3.2, 1, "#ffffff");
    r(-6, y + 16, 3, 3, "#ffd86a");
  } else if (save.place === 5) {
    r(-85, y, 171, 24, "#a9d8f6");
    ["#ff9f9f", "#ffd08a", "#fff2a0", "#aee6a8", "#a0d0ff"].forEach((tone, i) => { for (let a = 0.05; a < 3.1; a += 0.03) r(-4 + Math.cos(a) * (34 - i), y + 26 - Math.sin(a) * (24 - i), 2, 1, tone); });
    for (const [x, tone] of [[-52, "#ff8f7a"], [46, "#c5a8f0"]]) oval(x, y + 7, 5, 6, tone), oval(x, y + 7, 2, 6, "#fff2dc"), r(x - 1, y + 14, 3, 2, "#a8683f");
    hills([[17, 3, 0.2, 0, "#e4f0fc", "#ffffff"], [20, 2, 0.26, 2, "#ffffff"]]);
  } else if (save.place > 5) farMurals[save.place - 6](y, hills);
  else {
    r(-85, y, 171, 24, "#2c2858");
    for (let i = 0; i < 40; i++) r(-84 + ((i * 53) % 170), y + ((i * 7) % 17), 1, 1, ["#ffffff", "#ffe6a8", "#b9b4ff"][i % 3]);
    oval(-2, y + 8, 7, 7, "#f0a868");
    oval(-4, y + 6, 4, 3, "#ffc994");
    r(-14, y + 8, 25, 1, "#ffe6c0");
    oval(27, y + 6, 4, 4, "#6fb7e0");
    r(25, y + 5, 3, 2, "#7fc27a");
    hills([[18, 1, 0.08, 1, "#a9a0cc"]]);
    for (const x of [-60, -24, 14, 44]) oval(x, y + 21, 5, 1, "#8078ac");
  }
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
  if (save.place === 5 && momentOn() && underRoof()) {
    const L = Math.ceil(W / 2);
    c.save();
    c.beginPath();
    c.rect(-L, 72, L - 50, 80);
    c.clip();
    paintWhale(s, 112);
    c.restore();
  }
  if (underRoof()) farWindow(s);
  if (owned(9)) machineLive(9, 79, barTop + 1 + hopOf("m9"), 0.9, s);
  barHand(46, s, barTop + 12 + shiftUp() * 46);
  kadeWorks(s, barTop + 12);
  barista(0, s, barTop + 15);
  c.restore();
  const y = barBase,
    beat = (i) => (save.timers[i] < 0.12 ? -1 : 0) + hopOf("m" + i),
    big = owned(6) ? 6 : 5;
  setDown(0, barTop + 1, 18);
  if (save.staff) setDown(46, barTop + 1, 15);
  if (owned(4)) setDown(-60, y, 16), machineLive(4, -60, y + hopOf("m4"), 0.74, s);
  if (save.cafe >= 1) setDown(-77, y, 22);
  const baked = Math.min(2, save.decor);
  if (save.cafe >= 1) stamp("pastries" + baked, -77, y, [-13, -27, 27, 30], (m) => {
    m.slab(-11, -23, 23, 24, "#dcecf0", { corner: 2, gloss: 1, round: 0.4 });
    for (const k of [-13, -3]) {
      m.next().slab(-10, k, 21, 2, "#a8683f", { corner: 0 });
      // Cookies on top and burritos below, once the kitchen makes them
      if (k < -9 && baked) for (let i = 0; i < 4; i++) m.next().ball(-8 + i * 5, k - 2, 2.6, 2.2, "#d99a52", { gloss: 1 }).dot(-9 + i * 5, k - 3, 1, 1, solid("#5a3427")).dot(-7 + i * 5, k - 2, 1, 1, solid("#5a3427"));
      else if (k > -9 && baked > 1) for (const i of [-5, 6]) burrito(m, i, k - 3);
      else for (let i = 0; i < 3; i++) m.next().ball(-7 + i * 7, k - 3, 3, 2.4, ["#d9924a", "#8a4f38", "#f0a9b4"][(i + (k > -9 ? 1 : 0)) % 3], { gloss: 1 });
    }
    m.dot(-9, -21, 1, 18, glint);
  });
  if (owned(big)) setDown(-32, y, 31), machineLive(big, -32, y + beat(big), 0.84, s);
  dripStand(26, y, s);
  tipJar();
  vase();
  // Card reader
  setDown(79, y, 13);
  stamp("till", 79, y, [-10, -20, 21, 23], (m) => m.slab(-6, -3, 13, 4, inkTone).next().slab(-1, -8, 3, 6, inkTone).next().slab(-8, -18, 17, 12, "#4a4458", { corner: 1 }).next().slab(-6, -16, 13, 8, "#7cc4b8", { corner: 0, gloss: 1 }).dot(-4, -14, 7, 1, glint).dot(-4, -12, 4, 1, glint).dot(3, -11, 3, 2, solid("#ffd649")));
  if (owned(8)) setDown(64, y, 12), machineLive(8, 64, y + beat(8), 0.72, s);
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
