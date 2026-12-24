// The apartment. When every last thing in Keke's old room has found its place, she
// and Kade move in here, and it starts all over with a bare floor. A green velvet
// couch, a wall full of finds, and the three of them, always. The old room is still
// there to visit. Seen from where the TV stands.
let visiting = false;
const atFlat = () => !!save.moved && !visiting;
const homeShade = () => (!lampOn ? "roomDark" : atFlat() && phase() === "day" ? "" : "room");
const velvet = "#5d6f3c",
  walnut = "#6e4632",
  cord = "#e6d8bf";
// Strands that hang from a stick: x and top, how wide, and how long each one is.
function strands(m, x, y, wide, long, color, point = 1) {
  m.next();
  for (let i = -wide; i <= wide; i++) {
    const len = long * (1 - (Math.abs(i) / (wide + 1)) ** 2 * 0.34 * point) - (i & 1);
    m.dot(x + i, y, 1, len, ramp(color)[i & 1 ? 2 : 3 + ((i >> 1) & 1)]).dot(x + i, y + len - 1, 1, 1, ramp(color)[1]);
  }
}
function palmFan(m, x, y, size, way) {
  m.next().limb(x + way * size * 0.5, y + size * 0.62, 1.1, x + way * size * 0.86, y + size * 1.12, 1, "#b98a5a");
  m.next().ball(x, y, size, size * 0.94, "#dcbd94");
  const [a, b] = [x + way * size * 0.52, y + size * 0.6];
  for (let i = 0; i < 15; i++) {
    const t = -0.5 - (way < 0 ? 0 : Math.PI / 2) + (i / 14 - 0.5) * 2.5 + (way < 0 ? 0 : -0.55) - (way < 0 ? 0.3 : 0);
    for (let d = 3; d < size * 1.75; d += 1) {
      const px = a + Math.cos(t) * d, py = b + Math.sin(t) * d;
      if (((px - x) / size) ** 2 + ((py - y) / (size * 0.94)) ** 2 < 0.84) m.dot(Math.round(px), Math.round(py), 1, 1, ramp("#dcbd94")[i % 2 ? 2 : 4]);
    }
  }
}
function framed3(m, x, y, w, h, wood, inside) {
  m.next().slab(x, y, w, h, wood, { corner: 0, gloss: 1, round: 0.3 }).dot(x + 2, y + 2, w - 4, h - 4, solid(inside));
}
// A little landscape: rows of colour with uneven edges
function scenery(m, x, y, w, rows) {
  let top = y;
  rows.forEach(([h, tones], k) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const lift = Math.round(noise(i * 0.4 + k * 9, k * 5 + x) * 3);
      m.dot(x + i, Math.max(y, top + j - (k ? lift : 0)), 1, 1, solid(tones[Math.floor(noise(i * 0.7 + k, j * 0.8 + x) * tones.length * 0.999)]));
    }
    top += h;
  });
}
const daisy = (m, x, y, size, color, heart = "#f0c04a") => {
  m.next();
  for (let i = 0; i < 6; i++) m.ball(x + Math.cos(i * 1.047) * size, y + Math.sin(i * 1.047) * size, size * 0.62, size * 0.62, color);
  m.ball(x, y, size * 0.6, size * 0.6, heart);
};
// name, cost, note for the shop list, box, spot, model
const flatPieces = [
  ["Green velvet couch", 2, "Big enough for all three", [-84, -64, 169, 67], [-12, 263], (m) => {
    const lit = shade(velvet, 4), low = ramp(velvet)[1];
    for (const x of [-70, -4, 66]) m.slab(x, -4, 4, 4, "#3a2f2a");
    // Three soft back cushions, the middle one a little higher
    for (const [x, y, w] of [[-68, -56, 45], [23, -56, 45], [-23, -60, 46]]) {
      m.next().slab(x, y, w, 36, velvet, { corner: 6, round: 0.8, gloss: 1 });
      // Tufts: a button, and the folds that run from it
      for (const k of [0.3, 0.7]) {
        const bx = Math.round(x + w * k), byy = y + 14;
        m.dot(bx, byy, 2, 2, low).dot(bx, byy - 1, 1, 1, ramp(velvet)[4]);
        for (let i = 1; i < 6; i++) m.dot(bx - i, byy - i, 1, 1, ramp(velvet)[2]).dot(bx + 1 + i, byy - i, 1, 1, ramp(velvet)[2]).dot(bx - i, byy + 1 + i, 1, 1, ramp(velvet)[2]).dot(bx + 1 + i, byy + 1 + i, 1, 1, ramp(velvet)[2]);
      }
    }
    // The shade where the back meets the seat
    m.next().slab(-68, -30, 137, 5, shade(velvet, 1), { corner: 0, round: 0 });
    // Deep seats seen from a little above: a light top, and a rounded front below it
    for (const [x, w] of [[-68, 45], [-23, 46], [23, 45]]) {
      m.next().slab(x, -27, w, 11, lit, { corner: 2, round: 0.25 });
      m.next().slab(x, -18, w, 9, velvet, { corner: 3, round: 0.9 }).dot(x + 2, -18, w - 4, 1, ramp(lit)[4]);
      for (let i = 0; i < 26; i++) m.dot(x + 3 + ((i * 17) % (w - 7)), -26 + ((i * 5) % 7), 3, 1, ramp(lit)[i % 3 ? 2 : 4]);
    }
    m.next().slab(-72, -10, 145, 7, shade(velvet, 2), { corner: 1, round: 0.5 }).dot(-71, -10, 143, 1, low);
    // Rolled arms, in front of it all
    for (const k of [-1, 1]) {
      const x = k * 73;
      m.next().slab(x - 6, -31, 13, 28, velvet, { corner: 3, round: 0.9 }).next().ball(x, -31, 7.4, 6.4, velvet, { gloss: 1 }).next().ball(x, -31, 4, 3.4, shade(velvet, 2)).dot(x, -31, 1, 1, ramp(velvet)[4]);
      for (let i = 0; i < 5; i++) m.dot(x - 3 + i * 2, -23, 1, 17 - (i % 2) * 4, ramp(velvet)[2]);
    }
  }],
  ["Pillow family", 2, "Two pale ones, two green ones", [-68, -24, 128, 26], [-12, 238], (m) => {
    for (const [x, w, tone] of [[-57, 17, "#ddd2c8"], [-41, 15, "#4f6133"], [36, 13, "#4f6133"], [50, 17, "#ddd2c8"]]) {
      m.next().slab(x - w / 2, -18, w, 18, tone, { corner: 3, round: 0.9, gloss: 1 });
      if (w > 15) for (let i = 0; i < 16; i++) m.dot(x - 6 + ((i * 7) % 13), -15 + ((i * 5) % 12), 2, 1, solid(i % 3 ? "#c8b8b0" : "#f0e9e2"));
      else m.dot(x - 4, -13, 7, 1, ramp(tone)[4]).dot(x - 2, -9, 6, 1, ramp(tone)[2]);
    }
  }],
  ["Mushroom pillow", 3, "Red one, mustard one. Lulu’s rival", [-16, -30, 34, 35], [33, 240], (m) => {
    m.limb(5, -2, 3.6, 4, -14, 3, "#efe6d6").next().ball(4, -17, 11, 9, "#c23a34", { floor: -14, gloss: 1 });
    for (const [x, y] of [[-3, -19], [1, -24], [6, -21], [11, -18], [-1, -16], [5, -17]]) m.dot(x, y, 2, 1, solid("#fff4e2"));
    m.next().limb(-4, -1, 3, -4, -9, 2.6, "#e4d8c4").next().ball(-5, -11, 7.4, 6, "#c9932c", { floor: -9, gloss: 1 });
    for (const [x, y] of [[-9, -12], [-5, -15], [-1, -12], [-6, -11]]) m.dot(x, y, 1, 1, solid("#fff4e2"));
    m.dot(4, -7, 1, 5, solid("#6f8f58")).dot(6, -6, 1, 4, solid("#6f8f58")).dot(-5, -5, 1, 4, solid("#c23a34"));
  }],
  ["Palm-leaf fans", 3, "One big, one small", [-22, -22, 142, 48], [-66, 89], (m) => {
    palmFan(m, 0, 0, 17, -1);
    palmFan(m, 102, 3, 11, 1);
  }],
  ["Black fringe", 3, "With a row of wooden beads", [-13, -18, 27, 50], [-35, 87], (m) => {
    m.limb(-9, 0, 0.5, 0, -13, 0.5, "#2b2730").limb(0, -13, 0.5, 9, 0, 0.5, "#2b2730");
    strands(m, 0, 1, 9, 27, "#2e2a35", 0.7);
    m.next().limb(-11, 0, 1.1, 11, 0, 1.1, "#2b2730");
    for (let i = -3; i < 4; i++) m.next().ball(i * 2.3, 5.4 - i * i * 0.42, 1.5, 1.5, "#d6ab78", { gloss: 1 });
  }],
  ["Mushroom scroll", 3, "Painted in soft browns", [-11, -14, 23, 42], [-10, 88], (m) => {
    m.limb(-7, 0, 0.4, 0, -8, 0.4, "#a98b63").limb(0, -8, 0.4, 7, 0, 0.4, "#a98b63").next().slab(-7, 1, 15, 23, "#f7f2e8", { corner: 0, round: 0.1 });
    m.next().slab(-9, -1, 19, 3, walnut, { corner: 0 }).slab(-9, 23, 19, 3, walnut, { corner: 0 });
    m.next().limb(1, 20, 1.6, 0, 10, 1.4, "#e2cba8").ball(0, 9, 5, 4, "#b98a5e", { floor: 11 }).next().limb(-3, 20, 1, -4, 15, 1, "#e2cba8").ball(-4, 14, 2.6, 2.2, "#cfa274", { floor: 15 });
    for (const [x, y, p] of [[5, 15, "#7c9478"], [6, 18, "#7c9478"], [-6, 18, "#7c9478"], [6, 12, "#c97a5e"], [-6, 11, "#c97a5e"], [4, 19, "#c97a5e"]]) m.dot(x, y, 1, 2, solid(p));
  }],
  ["Forest painting", 4, "Dark, old and a bit mysterious", [-20, -17, 41, 34], [-31, 134], (m) => {
    framed3(m, -18, -15, 37, 30, "#54332a", "#2f2d26");
    // Evening light behind a dark wood, and a path that leads in
    scenery(m, -16, -13, 33, [[5, ["#b39a86", "#a88f7c"]], [6, ["#cdae88", "#c0a07e"]], [7, ["#4c5438", "#434b33"]], [8, ["#38402c", "#30382a"]]]);
    for (const [x, h] of [[-14, 14], [-10, 18], [-6, 12], [8, 13], [11, 19], [15, 15]]) for (let j = 0; j < h; j++) {
      const w = Math.floor((j / h) * 3.4 + (j % 3 === 2 ? 1 : 0));
      m.dot(Math.max(-16, x - w), 5 - h + j, Math.min(16, x + w) - Math.max(-16, x - w) + 1, 1, solid(j % 3 ? "#28301f" : "#354028"));
    }
    for (let j = 0; j < 8; j++) m.dot(Math.round(1 + Math.sin(j * 0.7) * 2 - j * 0.4), 5 + j, 2 + Math.round(j * 0.7), 1, solid(j % 2 ? "#a8875a" : "#8f7049"));
    m.dot(1, -4, 3, 3, solid("#f3dba8"));
    for (let x = -18; x < 19; x += 2) m.dot(x, -15, 1, 1, solid("#c9985a")).dot(x, 14, 1, 1, solid("#c9985a"));
  }],
  ["River painting", 4, "Autumn on the far bank", [-16, -17, 33, 34], [6, 135], (m) => {
    framed3(m, -14, -14, 29, 28, "#3a3024", "#7a8f98");
    scenery(m, -12, -12, 25, [[8, ["#a9b4b0", "#c9bfa8", "#8fa0a4", "#d8cbb0"]], [6, ["#5e6f58", "#6f7f5c", "#4b5c50"]], [6, ["#7f97a4", "#a8b8b8", "#5f7a86"]], [4, ["#b5703c", "#8a5a34", "#6a6a3c", "#c98a48"]]]);
    m.dot(5, -9, 5, 7, solid("#3f5140")).dot(4, -7, 7, 4, solid("#4b5f48")).dot(7, -2, 1, 5, solid("#33302a"));
    for (let i = -14; i < 15; i += 2) m.dot(i, -14, 1, 1, solid("#d9b25e")).dot(i, 13, 1, 1, solid("#d9b25e"));
  }],
  ["The old bridge", 4, "Long, quiet, framed in gold", [-19, -11, 39, 22], [-9, 166], (m) => {
    framed3(m, -17, -9, 35, 18, "#c99a4e", "#a9b0aa");
    scenery(m, -15, -7, 31, [[5, ["#c3c6bd", "#b4bab4", "#d3d2c6"]], [5, ["#4f5c4c", "#5d6a55", "#434e44"]], [4, ["#5a5a44", "#6d6a4e", "#7c8a86", "#4b4d3c"]]]);
    for (let i = 0; i < 17; i++) m.dot(-3 + i, 1 - Math.round(Math.sin((i / 16) * Math.PI) * 2.4), 1, 1, solid("#2f2a28"));
    for (const i of [0, 4, 8, 12, 16]) m.dot(-3 + i, 1 - Math.round(Math.sin((i / 16) * Math.PI) * 2.4), 1, 4, solid("#2f2a28"));
  }],
  ["Sage macramé", 4, "Twisted round a ring", [-9, -10, 19, 54], [27, 117], (m) => {
    m.limb(0, -7, 0.5, 0, 0, 0.5, "#a9b096");
    for (let i = 0; i < 26; i++) m.dot(Math.round(Math.cos((i / 26) * tau) * 6), Math.round(6 + Math.sin((i / 26) * tau) * 6), 1, 1, solid("#c9a06a"));
    for (let j = 0; j < 13; j++) {
      const w = Math.round(1 + Math.abs(j - 6) * 0.6);
      m.dot(-w, j, w * 2 + 1, 1, ramp("#8f9c7c")[j % 2 ? 3 : 2]);
    }
    strands(m, 0, 12, 4, 23, "#8f9c7c", 0.2);
  }],
  ["Cream macramés", 5, "A small one, and the big one by the lamp", [-10, -56, 134, 78], [-46, 155], (m) => {
    m.limb(-5, 0, 0.4, 0, -8, 0.4, cord).limb(0, -8, 0.4, 5, 0, 0.4, cord);
    strands(m, 0, 1, 5, 19, cord, 1);
    for (let i = -2; i < 3; i++) m.next().ball(i * 2, 9 - Math.abs(i) * 1.4, 1.2, 1.2, "#d6ab78");
    m.next().limb(-7, 0, 0.9, 7, 0, 0.9, "#c9a06a");
    const [x, y] = [108, -38];
    m.next().limb(x - 9, y, 0.4, x, y - 15, 0.4, cord).limb(x, y - 15, 0.4, x + 9, y, 0.4, cord);
    strands(m, x, y + 1, 11, 42, "#ddcdb2", 1);
    // Knots in a wide V
    for (let j = 0; j < 17; j++) for (let i = -10 + Math.ceil(j * 0.55); i <= 10 - Math.ceil(j * 0.55); i++) if ((i + j) % 3 === 0) m.dot(x + i, y + 2 + j, 1, 1, ramp("#ddcdb2")[4]).dot(x + i, y + 3 + j, 1, 1, ramp("#ddcdb2")[1]);
    m.next().limb(x - 13, y, 1, x + 13, y, 1, "#b98a5a");
  }],
  ["Metal bouquet", 5, "Twelve flowers that never wilt", [-24, -24, 47, 57], [-70, 148], (m) => {
    const heads = [[-13, -8, "#7c2f36"], [-3, -16, "#7fb0a0"], [8, -13, "#7fb0a0"], [-6, -6, "#f3efe6"], [15, -7, "#f3efe6"], [5, -3, "#7c2f36"], [-14, 3, "#3f5670"], [12, 4, "#3f5670"], [-5, 7, "#7fb0a0"], [6, 9, "#d08a3a"], [-15, 12, "#c97a6e"], [-3, 15, "#f3efe6"]];
    for (const [x, y] of heads) m.limb(x, y, 0.5, 6, 18, 0.5, "#3a3a34");
    for (const x of [4, 7, 10, 13]) m.limb(6, 17, 0.5, x, 28, 0.5, "#3a3a34");
    m.next().dot(4, 17, 5, 2, solid("#b9946a")).dot(3, 19, 1, 4, solid("#b9946a")).dot(9, 19, 1, 3, solid("#b9946a"));
    for (const [x, y, p] of heads) daisy(m, x, y, 2.9, p, p === "#f3efe6" ? "#7c2f36" : "#c9a04a");
  }],
  ["Records on the wall", 3, "Three little ones", [-9, -32, 96, 44], [-59, 121], (m) => {
    for (const [x, y, size, label] of [[0, -5, 7, "#e8dcc4"], [79, -23, 4.4, "#f3efe6"]]) {
      m.next().ball(x, y, size, size, "#25222b", { gloss: 1 }).next().ball(x, y, size * 0.4, size * 0.4, label).dot(x, y, 1, 1, dark);
      m.dot(x - size + 2, y - 2, 1, 3, solid("#57525f"));
    }
  }],
  ["Pressed flowers", 4, "Two dark plaques, one iron bunch", [-10, -14, 146, 68], [-81, 121], (m) => {
    for (const [x, y, size] of [[0, 0, 5], [122, 11, 4]]) {
      m.next().limb(x - 3, y - size, 0.4, x, y - size - 5, 0.4, "#2b2730").limb(x, y - size - 5, 0.4, x + 3, y - size, 0.4, "#2b2730").next();
      for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) m.ball(x + a * size * 0.5, y + b * size * 0.5, size * 0.62, size * 0.62, "#2b2730", { gloss: 1 });
      m.dot(x - 2, y - 1, 1, 1, solid("#e8c9b8")).dot(x + 1, y - 2, 1, 1, solid("#e8a898")).dot(x, y + 1, 1, 2, solid("#8aa078")).dot(x + 2, y, 1, 1, solid("#f3e3d0"));
    }
    m.next();
    // Thin iron stems, open enough to see the wall between them
    for (const [x, y] of [[115, 24], [119, 19], [125, 18], [130, 23]]) for (let k = 0; k <= 20; k++) {
      const px = Math.round(123 + (x - 123) * (k / 20) ** 0.8), py = Math.round(42 + ((y - 42) * k) / 20);
      m.dot(px, py, 1, 1, solid("#2b2730"));
      if (k > 8 && k % 5 === 0) m.dot(px - (k % 2), py, 2, 1, solid("#2b2730"));
      if (k === 20) m.dot(px - 1, py - 1, 3, 3, solid("#2b2730")).dot(px, py, 1, 1, solid("#7d7684"));
    }
    m.next().ball(123, 46, 3.4, 4, "#8a6248", { gloss: 1 }).slab(121, 41, 5, 3, "#8a6248");
  }],
  ["Little frames", 3, "Pressed stems and a far-off hill", [-7, -16, 38, 84], [9, 108], (m) => {
    m.limb(-3, -4, 0.4, 0, -12, 0.4, "#a98b63").limb(0, -12, 0.4, 3, -4, 0.4, "#a98b63");
    framed3(m, -5, -5, 11, 15, "#b98a52", "#f3ecd8");
    m.dot(-1, 0, 1, 6, solid("#a9954a")).dot(1, 1, 1, 5, solid("#a9954a")).dot(-2, -1, 2, 2, solid("#e8c95e")).dot(1, 0, 2, 1, solid("#f0d880"));
    m.next().limb(5, 46, 0.4, 5, 50, 0.4, "#a98b63").next().ball(5, 57, 3.6, 5.4, "#ecdcbc", { gloss: 1 }).dot(5, 55, 1, 5, solid("#8a7a4c")).dot(4, 53, 2, 2, solid("#b9774c"));
    framed3(m, 12, 51, 13, 12, "#f6f3ec", "#b9c9d6");
    m.dot(14, 57, 9, 3, solid("#8fa4b4")).dot(16, 56, 4, 1, solid("#8fa4b4"));
  }],
  ["Lamp and candles", 3, "Warm light, flowers in the wax. Tap it", [-16, -88, 33, 91], [75, 258], (m) => {
    for (const x of [-11, 9]) m.slab(x, -34, 2, 34, walnut);
    m.next().slab(-13, -38, 27, 5, walnut, { corner: 1, gloss: 1 });
    // Green glass, a white drum
    m.next().ball(-1, -43, 4, 5, "#8fae84", { gloss: 1 }).ball(-1, -50, 2.6, 3, "#a9c49c", { gloss: 1 }).limb(-1, -52, 0.8, -1, -60, 0.8, "#c9a86a");
    m.next();
    for (let i = 0; i < 18; i++) m.slab(-10 - i * 0.08, -76 + i, 19 + i * 0.16, 1, "#f3ece0", { corner: 0, round: 0.7, level: i < 1 || i > 16 ? 2 : 3 });
    for (let i = -8; i < 9; i += 3) m.dot(i, -75, 1, 16, solid("#e6dbc8"));
    m.dot(-10, -60, 21, 1, solid("#d9c9ae")).next().dot(-1, -78, 1, 2, solid("#c9a86a"));
    for (const x of [8, 12]) {
      m.next().slab(x - 1, -42, 4, 4, "#7fae90", { gloss: 1 }).next().limb(x + 0.5, -43, 0.9, x + 0.5, -55, 0.7, "#fff3d8");
      for (let i = 0; i < 4; i++) m.dot(x + (i % 2), -45 - i * 3, 1, 1, solid(["#e8a83a", "#d9743a"][i % 2]));
    }
  }],
  ["Fluffy white rug", 3, "Lulu approves", [-76, -20, 153, 42], [-4, 283], (m) => {
    // Long wool: rows of tufts that overlap, light on top and shaded at their feet
    m.ball(0, 1, 73, 19, "#e6ddcf", { soft: 0.4 });
    for (let j = -16; j < 18; j += 2) {
      const half = 70 * Math.sqrt(Math.max(0, 1 - (j / 18) ** 2));
      for (let x = -half + ((j & 2) ? 2 : 0); x < half; x += 4) {
        const n = noise(x * 0.21 + 40, j * 0.4 + 7), X = Math.round(x + n * 2);
        m.dot(X, j, 3, 2, solid(n > 0.5 ? "#fffaf0" : n > 0.34 ? "#f7f1e6" : "#efe7da"));
        if ((x * 7 + j * 3) % 5 < 1.6) m.dot(X + 1, j + 2, 2, 1, solid("#d9cebd"));
      }
      // Loose ends round the rim
      for (const k of [-1, 1]) m.dot(Math.round(k * (half + 1 + ((j * 7) & 1))), j, 2, 1, solid(j > 6 ? "#d8ccba" : "#f3ebde"));
    }
  }],
  ["Coffee table", 5, "Dark oak, jars and sunflowers", [-32, -40, 65, 43], [-4, 312], (m) => {
    for (const [a, b] of [[-19, -23], [18, 22]]) m.limb(a, -13, 1.6, b, 0, 1.3, "#4a2e24");
    m.next().slab(-20, -7, 41, 3, "#54352a", { corner: 1 });
    m.next().ball(0, -13, 30, 5.4, "#6a4433", { gloss: 1 }).next().ball(0, -15, 29, 4.4, "#8a5c46", { gloss: 1 });
    // Grain follows the oval
    for (const [k, tone] of [[0.82, "#9c6c53"], [0.6, "#764b39"], [0.4, "#9c6c53"]]) for (let i = 0; i < 60; i++) if (i % 5) m.dot(Math.round(Math.cos((i / 60) * tau) * 27 * k), Math.round(-15 + Math.sin((i / 60) * tau) * 3.8 * k), 1, 1, solid(tone));
    m.next().slab(-19, -23, 7, 8, "#cfe3e0", { corner: 1, gloss: 1 }).dot(-18, -19, 5, 3, solid("#c9a06a")).next().slab(-10, -21, 5, 6, "#cfe3e0", { corner: 1, gloss: 1 }).dot(-9, -18, 3, 2, solid("#8a4f38"));
    m.next().slab(3, -24, 11, 9, "#cbb08a", { corner: 2, round: 0.9 }).dot(3, -20, 11, 1, solid("#a58860"));
    for (const [x, y] of [[2, -29], [9, -33], [15, -28]]) m.next().limb(8, -24, 0.6, x, y, 0.6, "#5b8a4a"), daisy(m, x, y, 2.8, "#f2b92e", "#5a3626");
  }],
  ["Record player", 6, "On its own shelf. Tap to pick a song", [-21, -42, 43, 45], [-67, 318], (m) => {
    for (const k of [-16, 14]) m.slab(k, -4, 2, 4, "#3a2f2a");
    m.next().slab(-19, -24, 39, 21, "#8a5a3c", { corner: 1, round: 0.3 }).dot(-17, -22, 35, 17, solid("#3a2620")).dot(0, -22, 1, 17, solid("#8a5a3c"));
    for (let i = 0; i < 16; i++) if (i !== 8) m.dot(-16 + i * 2, -20 + ((i * 3) % 4), 1, 15 - ((i * 3) % 4), solid(["#d9574f", "#f0b93a", "#e9e2d6", "#5494b6", "#7fb95a", "#e88fb4", "#c9a07c"][i % 7]));
    m.next().slab(-17, -30, 35, 6, "#c98a56", { corner: 1, gloss: 1 }).next().ball(-4, -31, 11, 3, "#1f1c25", { gloss: 1 }).dot(-5, -32, 3, 1, solid("#e2504a"));
    m.next().limb(13, -31, 0.9, 12, -36, 0.9, "#d3d8de").limb(12, -36, 0.8, 3, -32, 0.8, "#d3d8de");
  }],
  ["Blanket basket", 4, "One fluffy, one from the road", [-19, -32, 39, 35], [70, 316], (m) => {
    m.ball(-4, -21, 11, 7, "#b7a08c").next().ball(6, -21, 9, 7, "#8a3a34").next();
    // Zigzags on the woven one
    for (let i = 0; i < 9; i++) m.dot(1 + i, -24 + [0, 1, 2, 1, 0, 1, 2, 1, 0][i], 1, 2, solid("#e8c98a")).dot(1 + i, -20 + [0, 1, 2, 1, 0, 1, 2, 1, 0][i], 1, 1, solid("#33413c"));
    for (let i = 0; i < 12; i++) m.dot(-13 + ((i * 5) % 15), -25 + ((i * 3) % 7), 2, 1, solid(i % 2 ? "#d3c0ac" : "#9a836f"));
    m.next().slab(-15, -18, 31, 18, "#c79a62", { corner: 4, round: 0.9 });
    for (let j = -15; j < -1; j += 3) for (let i = -13; i < 15; i += 3) m.dot(i + (j % 2 ? 1 : 0), j, 2, 1, ramp("#c79a62")[1]).dot(i + (j % 2 ? 1 : 0), j - 1, 2, 1, ramp("#c79a62")[4]);
    m.next().slab(-16, -20, 33, 3, "#a97b45", { corner: 1, gloss: 1 });
  }],
  ["Trailing vines", 2, "They’ve claimed both corners", [-94, -4, 188, 62], [0, 66], (m) => {
    // Heart-shaped leaves on thin stems, smaller towards the tip
    for (const s of [-1, 1]) for (let k = 3; k >= 0; k--) {
      const x0 = s * (89 - k * 7), long = [50, 34, 23, 13][k], at = (y) => x0 + Math.sin(y * 0.16 + k * 2) * 2.6;
      m.next();
      for (let y = 0; y < long; y++) m.dot(Math.round(at(y)), y - 2, 1, 1, solid("#4a6a3a"));
      for (let y = 0, i = 0; y < long; y += 4.4, i++) {
        const way = (i + k) % 2 ? 1 : -1, size = 3.1 - (y / long) * 1.2, x = at(y) + way * 2.4, tone = ["#3f6f42", "#568a4c", "#6b9d54"][(i * 2 + k) % 3];
        m.next().ball(x - 1.2, y, size * 0.72, size * 0.72, tone).ball(x + 1.2, y, size * 0.72, size * 0.72, tone).limb(x, y + 0.6, size * 0.8, x + way * 0.8, y + size * 1.3, 0.4, tone).dot(Math.round(x), Math.round(y), 1, Math.round(size), ramp(tone)[4]);
      }
    }
  }],
];
// Furthest back first
const flatOrder = [16, 20, 12, 14, 13, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 15, 2, 17, 18, 19];
const flatHome = {
  id: "flat",
  list: () => save.flat,
  models: flatPieces.map((p) => p[5]),
  box: flatPieces.map((p) => p[3]),
  spot: flatPieces.map((p) => p[4]),
  order: flatOrder,
  hung: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
  heavy: [0, 15, 17, 18, 19],
  kind: { 1: ["squash", 0.14], 2: ["squash", 0.16], 3: ["swing", 2], 4: ["swing", 4], 5: ["swing", 4], 6: ["swing", 2], 7: ["swing", 2], 8: ["swing", 2], 9: ["swing", 4], 10: ["swing", 3], 11: ["swing", 2], 12: ["swing", 1.4], 13: ["swing", 2], 14: ["swing", 2], 15: ["rattle", 1], 17: ["rattle", 1], 18: ["rattle", 1], 19: ["squash", 0.1], 20: ["swing", 4] },
};
const flatPicture = (i) => picture("flat" + i, flatPieces[i][3], flatPieces[i][5]);
// White walls with a bit of texture, a corner, and a dark wooden floor
function* paintFlat() {
  const L = Math.ceil(W / 2),
    low = 250,
    corner = 55;
  // Smooth plaster: broad soft clouds, and here and there the stroke of a trowel
  yield* mottled(-L, roomTop, corner, low, ["#e2dcd0", "#e7e1d6", "#ebe6dc"], 34, 26, 0.16);
  yield* mottled(corner, roomTop, L + 1, low, ["#d3ccbd", "#d8d2c4", "#ddd7ca"], 34, 26, 0.16);
  for (let i = 0; i < 70; i++) {
    const x = rand() * W - L, y = roomTop + 8 + rand() * (low - roomTop - 24), n = 4 + rand() * 7, up = rand() > 0.5 ? 1 : -1;
    for (let k = 0; k < n; k++) r(x + k, y + Math.round((k / n) * 2 * up), 1, 1, "#fffdf6" + (k > 1 && k < n - 2 ? "70" : "38")), r(x + k, y + 1 + Math.round((k / n) * 2 * up), 1, 1, "#b3a99622");
  }
  // Corners hold a little shade
  for (let i = 0; i < 16; i++) r(-L, low - 10 - i, W + 2, 1, "#6a5a4a" + hex2(20 - i * 1.2));
  r(corner, roomTop, 1, low - roomTop, "#b5ab98");
  for (let i = 0; i < 12; i++) r(corner + 1 + i, roomTop, 1, low - roomTop, "#6a5a4a" + hex2(36 - i * 3)), r(corner - 1 - i, roomTop, 1, low - roomTop, "#6a5a4a" + hex2(Math.max(0, 14 - i * 2)));
  yield* mottled(-L, 0, L + 1, roomTop, ["#d2cec7", "#d7d3cc", "#dbd8d1"], 40, 18, 0.1);
  for (let y = 0; y < roomTop; y++) r(-L, y, W + 2, 1, "#5a5560" + hex2((1 - y / roomTop) * 70));
  // Crown moulding
  r(-L, roomTop - 4, W + 2, 4, "#f1ede4");
  r(-L, roomTop - 4, W + 2, 1, "#fffdf6");
  r(-L, roomTop - 1, W + 2, 1, "#c4bcad");
  for (let i = 0; i < 9; i++) r(-L, roomTop + i, W + 2, 1, "#5a4c3c" + hex2(40 - i * 5));
  // Boards, each its own piece
  let y = low, h = 7;
  for (let k = 0; y < H; k++) {
    for (let x = -L - ((k * 61) % 96); x < L; x += 96) {
      const t = rand(), tone = ["#64473a", "#6a4b3d", "#704f40", "#765444"][Math.floor(t * 4)];
      r(x, y, 95, h, tone);
      r(x, y, 95, 1, shade(tone, 4));
      r(x + 95, y, 1, h, "#46312a");
      // Long, quiet grain, and now and then a knot
      for (let i = 0; i < 2 + h / 5; i++) {
        const gx = x + 3 + rand() * 60, gy = y + 2 + Math.floor(rand() * Math.max(1, h - 4)), n = 14 + rand() * 22;
        r(gx, gy, n, 1, shade(tone, 2) + "90");
        r(gx + 5, gy + 1, n * 0.5, 1, shade(tone, 4) + "50");
      }
      if (h > 9 && t * 97 % 1 > 0.6) {
        const kx = x + 20 + rand() * 50, ky = y + h * 0.5;
        oval(kx, ky, 4, 2, shade(tone, 2) + "b0");
        oval(kx, ky, 2, 1, shade(tone, 1));
      }
    }
    r(-L, y + h - 1, W + 2, 1, "#46312a");
    y += h;
    h = Math.round(h + 1.3);
    if (k % 3 === 0) yield;
  }
  r(-L, low - 9, W + 2, 1, "#b3aa98");
  r(-L, low - 8, W + 2, 8, "#fbf8f0");
  r(-L, low - 4, W + 2, 1, "#ddd6c8");
  r(-L, low - 1, W + 2, 1, "#a59c8c");
  for (let i = 0; i < 6; i++) r(-L, low + i, W + 2, 1, "#1e1414" + hex2(100 - i * 17));
}
// Daylight from a window behind us by day; after dark it is all up to the lamp.
function flatLight() {
  const L = Math.ceil(W / 2),
    sky = phase(),
    glowing = lampLit(),
    [near, mid, far] = !lampOn ? ["#8b87ba", "#605d92", "#35325c"] : sky === "day" ? ["#ffffff", "#f6f0e8", "#cfc4bc"] : sky === "dusk" ? ["#fff0dc", "#f2cfb0", "#a98486"] : glowing ? ["#fff2dc", "#cdb09c", "#5f5268"] : ["#c9bcc4", "#a294a8", "#5a506c"],
    lampy = glowing && sky !== "day",
    light = c.createRadialGradient(lampy ? 62 : -10, 170, 40, lampy ? 24 : 0, 185, 200);
  [near, mid, far].forEach((tone, i) => light.addColorStop([0, 0.5, 1][i], tone));
  c.save();
  c.globalCompositeOperation = "multiply";
  r(-L, 0, W + 2, H, light);
  c.restore();
  if (lampOn && sky !== "night") {
    // The window's shape lies across the wall and the floor
    for (const x of [-64, -36]) for (let j = 0; j < 82; j++) r(x + j * 0.42, 92 + j, 23, 1, (sky === "day" ? "#fff8dc" : "#ffc48a") + hex2(38 * Math.sin((j / 82) * Math.PI)));
    for (let j = 0; j < 60; j++) r(-52 + j * 0.5, 262 + j, 62, 1, (sky === "day" ? "#fff4d0" : "#ffb87a") + hex2(26 * Math.sin((j / 60) * Math.PI)));
  }
  if (!glowing) return;
  const x = 75, strong = sky === "day" ? 0.45 : 1;
  c.save();
  c.globalCompositeOperation = "soft-light";
  shine(x, 190, 80, "#fff0b0" + hex2(255 * strong));
  c.restore();
  shine(x, 190, 40, "#ffe6a0" + hex2(96 * strong));
  for (let i = 0; i < 40; i++) r(x - 10 - i * 0.35, 181 - i, 20 + i * 0.7, 1, "#fff0b8" + hex2(46 * strong * (1 - i / 40)));
}
// Someone's weight on the couch: the cushion dips, and they shade the back and the edge
function sunkIn(x, sit) {
  const dent = "#1f2a14";
  for (let i = 0; i < 3; i++) oval(x + 3, 226, 14 - i * 3, 13 - i * 3, dent + "20");
  oval(x, 243, 17, 4, dent + "48");
  oval(x, 244, 13, 3, dent + "70");
  for (const k of [-1, 1]) r(x + k * 17 - 2, 239, 4, 1, "#c9d796a0"), r(x + k * 19 - 1, 240, 3, 1, "#c9d79660");
  if (sit !== 1) return;
  // Under the knees, and where the feet stand
  for (const k of [-5.4, 5.4]) r(Math.round(x + k) - 4, 249, 9, 11, dent + "58");
  oval(x, 263, 12, 2, "#1e141450");
}
// What moves in here: candle flames, and dust in the light
function flatLife(s) {
  if (got(15) && lampOn) for (const x of [83, 87]) {
    const up = Math.sin(s * 9 + x) > 0 ? 1 : 0;
    r(x, 201 - up, 1, 2 + up, "#ffd76a");
    r(x, 202, 1, 1, "#ff9a4a");
    glow(x, 201, 9, "#ffd88a50");
  }
}
// The picture under the finger decides, not the box around it.
function pieceAt(x, y) {
  return [...flatOrder].reverse().find((i) => {
    if (i === 16 || !got(i)) return false;
    const [px, py] = flatHome.spot[i],
      [l, t, w, h] = flatHome.box[i];
    if (x < px + l - 2 || x > px + l + w + 2 || y < py + t - 2 || y > py + t + h + 2) return false;
    const img = pieceImage(i);
    if (!img) return false;
    const at = img.getContext("2d").getImageData(Math.round(x - px - Math.floor(l)) - 2, Math.round(y - py - Math.floor(t)) - 2, 5, 5).data;
    for (let k = 3; k < at.length; k += 4) if (at[k] > 90) return true;
    return false;
  });
}
function tapFlat(x, y) {
  const hit = pieceAt(x, y);
  if (hit === undefined || hit === 0) {
    if (hit === 0) sfx.touch("pat");
    else if (y > 252) dust(x, y, "#f0e2d0"), sfx.touch("pat");
    return;
  }
  if (hit === 18) return startFun("needle");
  movePiece(hit);
  const [px, py] = flatHome.spot[hit];
  if (hit === 15) setLights(!lampOn), sfx.latch();
  else if (hit === 1 || hit === 2 || hit === 19) {
    for (let i = 0; i < 5; i++) add("fleck", x + spread(6), y, { vx: spread(18), vy: -14 - Math.random() * 12, g: 22, drag: 1.4, life: 0.9, size: 1 + (i % 2), color: "#fff6ea" });
    sfx.touch("thud");
  } else if (hit === 12) {
    for (let i = 0; i < 3; i++) add("note", x + i * 5, y - 6, { vx: spread(8), vy: -16, life: 1.2, wait: i * 0.14, color: ["#ffb3c0", "#ffe08a", "#a9dcff"][i] });
    sfx.touch("strum");
  } else if (hit === 20) flutter("leaf", ["#568a4c", "#77a95a"], x, y, 3), sfx.touch("rustle");
  else if ([4, 9, 10].includes(hit)) sfx.touch("rustle");
  else if (hit === 11 || hit === 17) flutter("petal", ["#7fb0a0", "#d08a3a", "#f3efe6"], x, y, 3), sfx.touch("tink");
  else sfx.touch("knock");
  buzz(6);
}
// ---- Moving in, and going back for a look
const oldRoomDone = () => save.items.length >= furniture.length;
function moveIn() {
  if (!oldRoomDone() || save.moved) return;
  sfx.travel();
  veil("OUR PLACE", "A bare floor, and all the time in the world", () => {
    save.moved = 1;
    visiting = false;
    kadeHome = !onShift();
    persist();
    page();
    showVisit();
    confetti(0, 120, 30, 140);
    sfx.fanfare();
  });
}
function visitRoom() {
  visiting = !visiting;
  roomMove.i = -1;
  sfx.click();
  paintLayers(true);
  showVisit();
}
function showVisit() {
  const b = $("#visit");
  b.hidden = home !== true || !save.moved;
  setText(b, visiting ? "‹ Apartment" : "Old room ›");
  b.onclick = visitRoom;
}
