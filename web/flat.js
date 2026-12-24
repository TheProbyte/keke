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
  ["Green velvet couch", 2, "Big enough for all three", [-80, -58, 164, 63], [-12, 244], (m) => {
    for (const x of [-60, 58]) m.slab(x, -4, 4, 4, "#3a2f2a");
    // Back cushions, a little lower at the sides
    for (const [x, y, w] of [[-75, -48, 46], [31, -48, 40]]) m.next().slab(x, y, w, 30, velvet, { corner: 5, round: 0.6, gloss: 1 });
    m.next().slab(-30, -54, 62, 36, velvet, { corner: 5, round: 0.6, gloss: 1 });
    for (const [x, y] of [[-52, -40], [0, -44], [51, -40]]) m.dot(x, y, 1, 17, ramp(velvet)[2]).dot(x + 1, y + 1, 1, 14, ramp(velvet)[4]);
    for (const [x, y, w] of [[-66, -45, 9], [-20, -51, 12], [12, -50, 9], [40, -45, 8]]) m.dot(x, y, w, 1, ramp(velvet)[4]);
    // Seats and the long base
    for (const x of [-75, -24, 25]) m.next().slab(x, -25, x < 0 && x > -70 ? 49 : x < 0 ? 51 : 46, 12, shade(velvet, 4), { corner: 3, round: 0.7, gloss: 1 });
    m.next().slab(-75, -14, 147, 11, velvet, { corner: 2, round: 0.5 }).dot(-73, -13, 143, 1, ramp(velvet)[1]);
    // Rolled arm
    m.next().ball(74, -24, 6, 7, velvet, { gloss: 1 }).slab(69, -23, 11, 20, velvet, { corner: 2, round: 0.7 }).next().ball(74, -24, 3, 3.6, shade(velvet, 2));
  }],
  ["Pillow family", 2, "Two pale ones, two green ones", [-68, -24, 138, 26], [-12, 222], (m) => {
    for (const [x, w, tone, tilt] of [[-58, 17, "#ddd2c8", -0.14], [-41, 15, "#4f6133", 0.12], [47, 13, "#4f6133", -0.1], [60, 17, "#ddd2c8", 0.14]]) {
      m.next().slab(x - w / 2, -18, w, 17, tone, { corner: 3, round: 0.9, gloss: 1 });
      if (w > 15) for (let i = 0; i < 16; i++) m.dot(x - 6 + ((i * 7) % 13), -15 + ((i * 5) % 11), 2, 1, solid(i % 3 ? "#c8b8b0" : "#f0e9e2"));
      else m.dot(x - 4, -13, 7, 1, ramp(tone)[4]).dot(x - 2, -9, 6, 1, ramp(tone)[2]);
    }
  }],
  ["Mushroom pillow", 3, "Red one, mustard one. Lulu’s rival", [-16, -30, 34, 35], [34, 229], (m) => {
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
    scenery(m, -16, -13, 33, [[11, ["#8a7a70", "#a08a7c", "#75685f", "#b39a86"]], [8, ["#2c3326", "#38402c", "#23291f", "#454c33"]], [7, ["#3a3a28", "#2b2d22", "#6e5a3c", "#8b7048"]]]);
    for (const x of [-10, -5, 9]) m.dot(x, -9, 1, 13, solid("#231f1a")).dot(x - 2, -10, 5, 4, solid("#2c3326")).dot(x - 3, -7, 7, 3, solid("#343c2a"));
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
  ["Lamp and candles", 3, "Warm light, flowers in the wax. Tap it", [-16, -88, 33, 91], [74, 252], (m) => {
    for (const x of [-11, 9]) m.slab(x, -34, 2, 34, walnut);
    m.next().slab(-13, -38, 27, 5, walnut, { corner: 1, gloss: 1 });
    // Green glass, a white drum
    m.next().ball(-1, -43, 4, 5, "#8fae84", { gloss: 1 }).ball(-1, -50, 2.6, 3, "#a9c49c", { gloss: 1 }).limb(-1, -52, 0.8, -1, -60, 0.8, "#c9a86a");
    m.next();
    for (let i = 0; i < 18; i++) m.slab(-10 - i * 0.08, -76 + i, 19 + i * 0.16, 1, "#f3ece0", { corner: 0, round: 0.7, level: i < 1 || i > 16 ? 2 : 3 });
    m.next().dot(-1, -78, 1, 2, solid("#c9a86a"));
    for (const x of [8, 12]) {
      m.next().slab(x - 1, -42, 4, 4, "#7fae90", { gloss: 1 }).next().limb(x + 0.5, -43, 0.9, x + 0.5, -55, 0.7, "#fff3d8");
      for (let i = 0; i < 4; i++) m.dot(x + (i % 2), -45 - i * 3, 1, 1, solid(["#e8a83a", "#d9743a"][i % 2]));
    }
  }],
  ["Fluffy white rug", 3, "Lulu approves", [-72, -20, 145, 41], [-4, 284], (m) => {
    m.ball(0, 0, 69, 17, "#efe8dc", { soft: 1 });
    for (let i = 0; i < 190; i++) {
      const a = i * 2.4, d = Math.sqrt(i / 190);
      m.dot(Math.round(Math.cos(a) * d * 65), Math.round(Math.sin(a) * d * 15), 2, 1, solid(i % 3 ? "#fffaf0" : "#d6cbbb"));
    }
  }],
  ["Coffee table", 5, "Dark oak, jars and sunflowers", [-32, -40, 65, 43], [-4, 312], (m) => {
    for (const [a, b] of [[-19, -23], [18, 22]]) m.limb(a, -13, 1.6, b, 0, 1.3, "#4a2e24");
    m.next().slab(-20, -7, 41, 3, "#54352a", { corner: 1 });
    m.next().ball(0, -13, 30, 5.4, "#6a4433", { gloss: 1 }).next().ball(0, -15, 29, 4.4, "#805440", { gloss: 1 });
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
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
      m.next();
      const x0 = s * (89 - k * 6), long = [46, 30, 20, 11][k];
      for (let i = 0; i < long / 3.4; i++) m.ball(x0 + Math.sin(i * 1.3 + k * 2) * 2.2, i * 3.4, 2.6, 2, ["#3f6f42", "#568a4c", "#77a95a"][(i + k) % 3], { tilt: i });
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
  heavy: [15, 17, 18, 19],
  kind: { 1: ["squash", 0.14], 2: ["squash", 0.16], 3: ["swing", 2], 4: ["swing", 4], 5: ["swing", 4], 6: ["swing", 2], 7: ["swing", 2], 8: ["swing", 2], 9: ["swing", 4], 10: ["swing", 3], 11: ["swing", 2], 12: ["swing", 1.4], 13: ["swing", 2], 14: ["swing", 2], 15: ["rattle", 1], 17: ["rattle", 1], 18: ["rattle", 1], 19: ["squash", 0.1], 20: ["swing", 4] },
};
const flatPicture = (i) => picture("flat" + i, flatPieces[i][3], flatPieces[i][5]);
// White walls with a bit of texture, a corner, and a dark wooden floor
function* paintFlat() {
  const L = Math.ceil(W / 2),
    low = 250,
    corner = 55;
  yield* mottled(-L, roomTop, corner, low, ["#ddd7ca", "#e3ded1", "#e8e3d7", "#eee9de"], 12, 7, 0.6);
  yield* mottled(corner, roomTop, L + 1, low, ["#cfc8b8", "#d5cebf", "#dbd5c7", "#e0dbce"], 12, 7, 0.6);
  for (let i = 0; i < 300; i++) {
    const x = rand() * W - L, y = roomTop + 3 + rand() * (low - roomTop - 12), n = 2 + rand() * 3;
    r(x, y, n, 1, "#fffdf660");
    r(x, y + 1, n, 1, "#b3a99626");
  }
  r(corner, roomTop, 1, low - roomTop, "#b5ab98");
  for (let i = 0; i < 8; i++) r(corner + 1 + i, roomTop, 1, low - roomTop, "#6a5a4a" + hex2(34 - i * 4));
  yield* mottled(-L, 0, L + 1, roomTop, ["#cfcbc4", "#d6d2cb", "#dcd9d2"], 26, 9);
  for (let y = 0; y < roomTop; y++) r(-L, y, W + 2, 1, "#5a5560" + hex2((1 - y / roomTop) * 70));
  r(-L, roomTop, W + 2, 1, "#a9a294");
  for (let i = 0; i < 7; i++) r(-L, roomTop + 1 + i, W + 2, 1, "#5a4c3c" + hex2(34 - i * 5));
  // Boards, each its own piece
  let y = low, h = 7;
  for (let k = 0; y < H; k++) {
    for (let x = -L - ((k * 61) % 96); x < L; x += 96) {
      const t = rand(), tone = ["#5f4336", "#68493a", "#714f3f", "#7a5745"][Math.floor(t * 4)];
      r(x, y, 95, h, tone);
      r(x, y, 95, 1, shade(tone, 4));
      r(x + 95, y, 1, h, "#46312a");
      for (let i = 0; i < 7; i++) r(x + 3 + rand() * 70, y + 2 + rand() * Math.max(1, h - 4), 8 + rand() * 12, 1, shade(tone, 2));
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
  const x = 76, strong = sky === "day" ? 0.45 : 1;
  c.save();
  c.globalCompositeOperation = "soft-light";
  shine(x, 184, 80, "#fff0b0" + hex2(255 * strong));
  c.restore();
  shine(x, 184, 40, "#ffe6a0" + hex2(96 * strong));
  for (let i = 0; i < 40; i++) r(x - 10 - i * 0.35, 176 - i, 20 + i * 0.7, 1, "#fff0b8" + hex2(46 * strong * (1 - i / 40)));
}
// What moves in here: candle flames, and dust in the light
function flatLife(s) {
  if (got(15) && lampOn) for (const x of [82, 86]) {
    const up = Math.sin(s * 9 + x) > 0 ? 1 : 0;
    r(x, 195 - up, 1, 2 + up, "#ffd76a");
    r(x, 196, 1, 1, "#ff9a4a");
    glow(x, 195, 9, "#ffd88a50");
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
  b.hidden = !home || !save.moved;
  setText(b, visiting ? "‹ Apartment" : "Old room ›");
  b.onclick = visitRoom;
}
