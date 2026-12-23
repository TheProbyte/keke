// Keke's room above the cart. Furniture is built from parts, like everyone.
function room() {
  paintView();
  const L = Math.ceil(W / 2),
    night = phase() === "night",
    wall = "#ffdcb0";
  seed = 86;
  // Papered wall with a tiny leaf print
  r(-L, 0, W + 2, 190, wall);
  for (let x = -L; x < L; x += 16) r(x, 0, 8, 150, "#ffe4be");
  for (let y = 8; y < 146; y += 14)
    for (let x = -L + ((y / 14) % 2) * 8 + 3; x < L; x += 16) {
      r(x, y, 2, 1, "#f2bf94");
      r(x + 1, y - 1, 1, 3, "#f2bf94");
    }
  for (let y = 0; y < 26; y++) r(-L, y, W + 2, 1, "#9a4a3c" + Math.round((1 - y / 26) * 60).toString(16).padStart(2, "0"));
  // Wainscot
  box(-L - 2, 148, W + 6, 5, "#f7e6cc", "#a86a52");
  for (let x = -L; x < L; x += 12) {
    r(x, 153, 12, 32, "#eccfaa");
    r(x, 153, 1, 32, "#fff3dc");
    r(x + 11, 153, 1, 32, "#cfa580");
  }
  box(-L - 2, 183, W + 6, 6, "#f7e6cc", "#a86a52");
  // Floorboards
  const board = "#d8935f";
  let y = 189, h = 7;
  for (let k = 0; y < H; k++) {
    r(-L, y, W + 2, h, board);
    r(-L, y, W + 2, 1, shade(board, 4));
    r(-L, y + h - 1, W + 2, 1, shade(board, 1));
    for (let i = 0; i < 6; i++) r(rand() * W - L, y + 2 + rand() * Math.max(1, h - 4), 8 + rand() * 16, 1, shade(board, 2));
    for (let x = -L + ((k * 41) % 58); x < L; x += 58) r(x, y, 1, h, shade(board, 1));
    y += h;
    h = Math.round(h + 1.4);
  }
  // The window onto town
  box(-33, 58, 67, 80, "#a8683f", shade("#a8683f", 0));
  c.drawImage(view, Math.floor(W / 2) - 28, 62, 57, 70, -28, 63, 57, 70);
  r(-1, 63, 3, 70, "#c98350");
  r(-28, 95, 57, 3, "#c98350");
  r(-28, 95, 57, 1, "#e8b080");
  line(-22, 90, -12, 68, "#ffffff50", 2);
  line(8, 126, 20, 102, "#ffffff40", 2);
  box(-37, 137, 75, 6, "#e2a468", shade("#a8683f", 0));
  r(-36, 138, 73, 1, "#f7cf98");
  for (const s of [-1, 1]) stamp("curtain" + s, s * 33, 56, [-14, -3, 29, 94], (m) => {
    for (let i = 0; i < 4; i++) m.limb(-7 + i * 5, 0, 3.4, -7 + i * 5 + s * 2, 82 - (i % 2) * 2, 3.8, "#8fc0a4");
    m.next().slab(-11, 48, 23, 4, "#f2c879");
  });
  box(-52, 51, 105, 5, "#a8683f", shade("#a8683f", 0));
  // Bed
  stamp("bed", -53, 214, [-39, -66, 80, 70], (m) => {
    m.slab(-36, -60, 6, 60, "#a8683f", { round: 0.7 }).next().slab(-34, -56, 66, 28, "#c98350", { corner: 6, round: 0.4 }).next().slab(30, -36, 6, 36, "#a8683f", { round: 0.7 });
    m.next().slab(-32, -32, 64, 24, "#fff6e6", { corner: 3 }).next().ball(-20, -33, 11, 7, "#fffaf0", { soft: 0.8 }).next().slab(-8, -36, 40, 30, "#ef9a92", { corner: 4, round: 0.6 }).next().slab(-10, -36, 9, 30, "#fff0dc", { corner: 3 });
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) if ((i + j) % 2) m.slab(1 + i * 8, -33 + j * 8, 7, 7, ["#f7c3a6", "#8fc0a4", "#f2c879"][(i + j * 2) % 3], { corner: 1, round: 0.2 });
    m.next().slab(-34, -9, 68, 7, "#a8683f");
  });
  // Dresser
  stamp("dresser", 46, 212, [-26, -46, 53, 49], (m) => {
    for (const x of [-20, 17]) m.slab(x, -5, 4, 5, "#7d4a3c");
    m.next().slab(-22, -40, 45, 36, "#c98350", { round: 0.3 }).next().slab(-24, -43, 49, 5, "#e2a468", { corner: 1 });
    for (const k of [-36, -20]) for (const x of [-19, 2]) m.next().slab(x, k, 18, 13, "#d99a66", { round: 0.4 }).next().ball(x + 8.5, k + 6, 1.8, 1.8, "#ffd98a", { gloss: 1 });
  });
  stamp("teaset", 36, 170, [-11, -13, 23, 15], (m) => m.ball(-3, -5, 5.4, 4.6, "#8fc0d8", { gloss: 1 }).next().ball(-3, -10, 1.4, 1.2, "#8fc0d8").limb(2, -5, 1.2, 6, -8, 0.8, "#8fc0d8").next().slab(5, -4, 5, 4, "#fff6e6"));
  // Book shelf and a drawing of the cart
  box(48, 116, 38, 4, "#a8683f", shade("#a8683f", 0));
  for (let i = 0; i < 8; i++) {
    const tall = 14 + ((i * 5) % 7), t = ["#d9604f", "#5f9fb0", "#f2c879", "#8a73b8", "#7cab6a"][i % 5];
    box(50 + i * 4, 116 - tall, 5, tall, t, shade(t, 0));
    r(51 + i * 4, 119 - tall, 3, 1, shade(t, 5));
  }
  if (!has(9)) {
    box(-83, 84, 30, 25, "#a8683f", shade("#a8683f", 0));
    r(-81, 86, 26, 21, "#fff6e6");
    r(-76, 97, 16, 7, "#c98350");
    for (let i = 0; i < 6; i++) r(-77 + i * 3, 91, 3, 4, i % 2 ? "#fffbee" : "#f0a08a");
    r(-77, 95, 1, 8, "#8a93a4");
    r(-60, 95, 1, 8, "#8a93a4");
  }
  // Rug
  for (const [w, h, t] of [[74, 25, "#a84f4a"], [71, 23, "#ffe9c8"], [66, 21, "#e07a62"], [44, 14, "#ffe9c8"], [41, 12.5, "#8fc0a4"]]) oval(0, 252, w, Math.round(h), t);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * tau;
    r(Math.cos(a) * 55 - 1, 251 + Math.sin(a) * 17, 3, 2, "#ffd98a");
  }
  if (night) {
    c.save();
    c.globalCompositeOperation = "multiply";
    r(-L, 0, W + 2, H, "#b99cc8");
    c.restore();
  } else {
    for (let y = 196; y < 300; y++) r(-26 - (y - 196) * 0.3, y, 50, 1, "#fff3c028");
  }
  box(-36, 37, 73, 13, "#3b3644", "#e2b36a");
  lettering("Keke’s room", 0, 40, "#ffe6a8");
}
// One model per piece, used in the room and in the shop list.
const furnitureModels = [
  (m) => {
    // Steve
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.42, d = 27 - Math.abs(i - 3) * 2, x = Math.cos(a) * d * 0.62, y = -14 + Math.sin(a) * d;
      m.next().limb(0, -14, 0.9, x, y, 0.8, "#4a7a4e").next().ball(x, y, 7.4, 5.8, ["#5b9a58", "#74b05c", "#4f8a55"][i % 3], { tilt: a + 1.2 });
      m.dot(x - 1, y - 1, 3, 1, ramp("#4f8a55")[1]);
    }
    m.next().slab(-8, -14, 17, 14, "#cf7a52", { corner: 2, round: 0.9 }).next().slab(-9, -15, 19, 4, "#e0946a", { corner: 1 });
  },
  (m) => {
    m.ball(0, -1, 6, 2, "#d9a24e", { gloss: 1 }).next().limb(0, -2, 1.1, 0, -14, 1.1, "#d9a24e").next();
    for (let i = 0; i < 12; i++) m.slab(-5 - i * 0.45, -26 + i, 11 + i * 0.9, 1, "#ffdf95", { corner: 0, round: 0.8 });
  },
  (m) => m.ball(0, -4, 17, 7, "#a86a5c").next().ball(0, -6, 13.5, 4.6, "#ffe9cf", { soft: 0.7 }).next().ball(0, -1, 15, 4, "#c98474"),
  (m) => {
    m.limb(-14, -14, 0.8, 14, -14, 0.8, "#a8683f");
    [[-12, 0], [-6, 8], [0, 2], [6, 11], [12, 4]].forEach(([x, y], k) => {
      m.next().limb(x, -14, 0.5, x, y - 4, 0.5, "#a8683f").next();
      for (let i = 0; i < 5; i++) m.limb(x, y, 2, x + Math.cos(-Math.PI / 2 + (i / 5) * tau) * 4, y + Math.sin(-Math.PI / 2 + (i / 5) * tau) * 4, 0.6, k % 2 ? "#ffd98a" : "#ffc04a");
    });
  },
  (m) => {
    m.slab(-13, -18, 27, 18, "#8a5a45", { corner: 1, round: 0.4 }).next().slab(-10, -14, 21, 11, "#a8683f", { round: 0.3 }).next().slab(-10, -24, 21, 7, "#c98350", { corner: 1 }).next().ball(0, -24, 8, 2.4, inkTone, { gloss: 1 }).ball(0, -24, 2, 1, "#e0503f");
    m.next().limb(7, -23, 1, 9, -32, 1, "#d9a24e").limb(9, -32, 1.2, 4, -38, 2, "#d9a24e").next().ball(0, -41, 10, 9, "#f2b93a", { gloss: 1 }).next().ball(-2, -41, 5.6, 5, "#8a5a24");
  },
  (m) => {
    for (let i = 0; i < 5; i++) m.limb(-14 + i * 6, -10 + Math.abs(2 - i) * -2, 0.6, -8 + i * 6, -10 + Math.abs(1 - i) * -2, 0.6, "#7a5a68").next().ball(-13 + i * 6.5, -6 + Math.abs(2 - i) * -2, 2.4, 3, ["#fff0a0", "#ffa6b0", "#9ceccd"][i % 3], { gloss: 1 }).next();
  },
  (m) => m.ball(0, -8, 18, 10, "#d9684f").next().ball(-1, -15, 12, 6.6, "#e8836a").next().ball(-1, -12, 1.4, 5, "#b04f3c"),
  (m) => {
    m.slab(-17, -12, 35, 12, "#a8683f", { round: 0.3 }).next().slab(-17, -36, 35, 25, "#9fdcec", { corner: 1, round: 0.3, gloss: 1 }).next().slab(-16, -15, 33, 4, "#e6cf98", { corner: 0 });
    for (const [x, h] of [[-12, 9], [-9, 13], [11, 11]]) m.next().limb(x, -15, 1, x + 1, -15 - h, 0.7, "#4f9a57");
    m.next().ball(9, -15, 4, 3, "#b88ac0").next().slab(-17, -37, 35, 3, "#5a5470").dot(-15, -33, 1, 14, glint);
  },
  (m) => {
    m.slab(-13, -58, 27, 58, "#6a4a9f", { corner: 2, round: 0.4 }).next().slab(-11, -56, 23, 9, "#ffcb3f", { corner: 1, gloss: 1 }).dot(-8, -53, 3, 3, solid("#e0503f")).dot(-3, -53, 9, 1, solid("#8a4f24")).dot(-3, -51, 6, 1, solid("#8a4f24"));
    m.next().slab(-10, -44, 21, 17, "#1c2340", { corner: 1, round: 0.2 }).next().slab(-14, -26, 29, 7, "#8a68c4", { corner: 1 }).next().limb(-7, -26, 0.8, -7, -31, 0.8, "#d3d0e6").ball(-7, -32, 2, 2, "#e0503f", { gloss: 1 });
    m.dot(2, -24, 2, 2, solid("#ffcb3f")).dot(6, -24, 2, 2, solid("#7dffd0")).dot(-5, -13, 11, 2, solid("#3a2a5c"));
  },
  (m) => {
    m.slab(-17, -30, 35, 29, "#a8683f", { round: 0.2 }).next().slab(-15, -28, 31, 25, "#8fd3f0", { corner: 0, round: 0.1 });
    for (const [x, y, w, h] of [[-8, -20, 5, 4], [4, -18, 5, 6], [-6, -10, 3, 4], [11, -9, 3, 3]]) m.ball(x, y, w, h, "#7ab459");
    for (const [x, y] of [[-8, -21], [4, -16], [-6, -11]]) m.dot(x, y, 2, 2, solid("#e0503f"));
  },
  (m) => {
    for (const x of [-10, 10, 0]) m.next().limb(0, -22, 1.2, x, 0, 1, "#7a5a68");
    m.next().limb(11, -20, 3, -13, -37, 5, "#4f6fae", { gloss: 1 }).next().limb(-10, -35, 5.4, -14, -38, 5.4, "#d9a24e", { gloss: 1 }).next().limb(11, -20, 2.4, 14, -18, 2, inkTone);
  },
  (m) => {
    m.limb(0, -24, 0.6, 0, -8, 0.6, inkTone).next().ball(0, 0, 9, 9, "#a9b4d8", { gloss: 1 });
    for (let i = 0; i < 20; i++) m.dot(-7 + (i % 5) * 3, -6 + Math.floor(i / 5) * 4, 2, 2, solid(["#ffffff", "#c9b6ff", "#ffb6d0", "#a8e6ff"][(i * 3) % 4]));
  },
];
const furnitureBox = [[-21, -46, 42, 48], [-13, -30, 27, 33], [-19, -13, 38, 17], [-18, -17, 37, 34], [-15, -52, 31, 54], [-18, -17, 36, 20], [-20, -24, 40, 27], [-19, -39, 39, 41], [-16, -60, 33, 62], [-19, -32, 39, 33], [-22, -45, 40, 47], [-11, -26, 23, 37]];
const piece = (i, x, y) => stamp("piece" + i, x, y, furnitureBox[i], furnitureModels[i]);
const piecePicture = (i) => picture("piece" + i, furnitureBox[i], furnitureModels[i]);

let targetX = 0, targetY = 262, kx = 0, ky = 262, kStride = 0, kvx = 0, kvy = 0, kTurn = 0, kFacing = "front";
// She picks up speed, slows as she arrives, and turns through a front or back
// view instead of flipping.
function strollRoom(dt) {
  const dx = targetX - kx,
    dy = targetY - ky,
    d = Math.hypot(dx, dy),
    pace = d < 0.8 ? 0 : Math.min(38, 9 + d * 2.6),
    grip = Math.min(1, dt * 8);
  kvx += ((d ? dx / d : 0) * pace - kvx) * grip;
  kvy += ((d ? dy / d : 0) * pace - kvy) * grip;
  const speed = Math.hypot(kvx, kvy),
    moving = speed > 5;
  if (d < 0.8 && speed < 3) kvx = kvy = 0;
  kx += kvx * dt;
  ky += kvy * dt;
  kStride = moving ? kStride + (speed * dt) / 22 : 0;
  if (moving) {
    const sideways = Math.abs(kvx) > Math.abs(kvy) * (kFacing === "side" ? 0.6 : 1);
    kFacing = sideways ? "side" : kvy < 0 ? "back" : "front";
  } else kFacing = "front";
  const goal = kFacing === "side" ? Math.sign(kvx) * 0.8 : 0;
  kTurn += (goal - kTurn) * Math.min(1, dt * 11);
  // Mid-turn she is still partly side-on, whichever way she is heading next.
  return { moving, turn: kTurn, facing: Math.abs(kTurn) > 0.3 ? "side" : kFacing === "side" ? "front" : kFacing };
}
function paintRoom(s, dt) {
  const L = W / 2,
    walk = strollRoom(dt);
  if (has(9)) piece(9, -69, 116);
  if (has(5))
    for (let i = 0; i <= 14; i++) {
      const x = -L + (i * W) / 14, y = 24 + Math.round(Math.abs(Math.sin(i * 1.1)) * 6), on = Math.sin(s * 1.6 + i * 2) > -0.3, t = ["#fff0a0", "#ffa6b0", "#9ceccd"][i % 3];
      line(x, y - 2, x + W / 14, 22 + Math.round(Math.abs(Math.sin((i + 1) * 1.1)) * 6), "#7a5a68");
      if (on) glow(x, y + 1, 11, "#ffd06a77");
      oval(x, y + 1, 1, 2, on ? t : shade(t, 2));
    }
  if (has(3)) piece(3, 62, 58 + Math.round(Math.sin(s)));
  if (has(11)) {
    r(-66, 0, 1, 26, inkTone);
    piece(11, -66, 40);
    for (let i = 0; i < 12; i++) {
      c.globalAlpha = 0.35;
      r(((Math.sin(s * 0.4 + i) * 80 + i * 29 + 400) % W) - L, 60 + ((i * 47) % 210), 4, 3, ["#ffe0f0", "#d6ccff", "#fff6b8"][i % 3]);
      c.globalAlpha = 1;
    }
  }
  if (has(1)) {
    piece(1, 58, 170);
    glow(58, 150, 30, "#ffdf8a66");
  }
  // Whatever stands on the floor is drawn back to front, Keke included.
  const floor = [[0, 80, 226], [4, -72, 262], [7, 68, 268], [2, 38, 296], [6, -36, 292], [8, -76, 326], [10, 74, 326]].filter(([i]) => has(i));
  for (const [i, x, y] of [...floor, [-1, kx, ky]].sort((a, b) => a[2] - b[2])) {
    if (i < 0) {
      kekeWalk(kx, ky, kStride, { ...walk, s });
      continue;
    }
    oval(x, y, Math.round(furnitureBox[i][2] * 0.4), 3, "#3a223040");
    piece(i, x, y);
    if (i === 2) cat(x, y - 6, s, 1, "nap");
    else if (i === 4) {
      r(x + Math.cos(s * 3) * 5, y - 24 + Math.sin(s * 3), 2, 1, cream);
      const k = (s * 0.4) % 1;
      c.globalAlpha = Math.sin(k * Math.PI);
      sprite(art.note, x + 8 + k * 10, y - 56 - k * 16, { p: "#e88fb4" });
      c.globalAlpha = 1;
    } else if (i === 7) {
      for (let f = 0; f < 2; f++) {
        const px = s * (0.5 + f * 0.2) + f * 2, fx = x + Math.sin(px) * 10, way = Math.cos(px) > 0 ? 1 : -1, t = f ? "#ffc04a" : "#ff8f4d";
        oval(fx, y - 28 + f * 7, 3, 1, t);
        r(fx - way * 4, y - 29 + f * 7, 2, 3, shade(t, 2));
        r(fx + way * 2, y - 28 + f * 7, 1, 1, ink);
      }
      r(x + 8, y - 18 - ((s * 5) % 14), 1, 1, "#ffffff");
    } else if (i === 8) {
      r(x - 7 + ((s * 5) % 12), y - 31, 3, 2, "#7dffd0");
      for (let k = 0; k < 4; k++) r(x - 8 + k * 5, y - 41 + (Math.floor(s * 1.5 + k) % 2), 3, 2, "#ff7f8f");
    }
  }
}
