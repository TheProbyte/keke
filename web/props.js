// Machines, the counter and the canopy. Menus show the same machine models.
const steelTone = "#b7c3d0", inkTone = "#3f3547";
// k: how far along it is, 0 to 7. beat: which part of a stir or a turn.
function machineModel(m, id, k = -1, beat = 0) {
  const full = k < 0 ? 1 : (k + 1) / 8;
  if (id === 0) {
    // Drip: a stout little box with a warm glass jug.
    m.slab(-10, -4, 21, 5, "#6b5566").next().slab(-10, -26, 6, 23, "#d8694f").next().slab(-10, -29, 21, 9, "#ea7f60", { corner: 2, gloss: 1 });
    m.next().ball(3, -8, 6.4, 5.6, "#cfe6ea", { gloss: 1 }).next().ball(3, -4.2 - full * 2.4, 3.8 + full * 1.6, 0.8 + full * 2.8, "#7a4531").next().slab(-1, -15, 9, 2, inkTone).next().limb(9, -11, 1, 10, -6, 1, inkTone);
    m.dot(1, -19, 4, 2, ramp(inkTone)[2]).dot(-7, -26, 3, 2, solid("#fff4d8")).dot(-2, -26, 2, 2, solid("#ffd649"));
  } else if (id === 1) {
    m.ball(0, 0, 8, 2, "#8a5a45").next().slab(-6, -20, 12, 20, "#d5edf0", { corner: 1, gloss: 1, round: 0.9 }).next().slab(-5, -13, 10, 12, k < 0 || k > 4 ? "#6f3f2e" : k > 2 ? "#85523a" : "#a06c49", { corner: 1, round: 0.9 });
    // The plunger goes down for the last part.
    const down = k > 6 ? 5 : k > 5 ? 2 : 0;
    if (down) m.dot(-5, -18 + down, 10, 1, ramp(steelTone)[2]).dot(0, -20, 1, down + 2, ramp(steelTone)[3]);
    m.next().slab(-7, -23, 14, 4, steelTone, { corner: 1, gloss: 1 }).next().limb(0, -24, 0.8, 0, -29 + down, 0.8, steelTone).ball(0, -30 + down, 2.2, 2, inkTone, { gloss: 1 });
    m.next().limb(7, -18, 1.3, 11, -14, 1.3, inkTone).limb(11, -14, 1.3, 10, -6, 1.3, inkTone).limb(10, -6, 1.3, 7, -5, 1.3, inkTone);
    m.dot(-6, -10, 12, 1, ramp(steelTone)[2]).dot(-4, -19, 1, 15, glint);
  } else if (id === 2) {
    // Pour-over bar: a brass rail with two cones.
    for (const x of [-12, 12]) m.next().limb(x, 0, 1.1, x, -24, 1.1, "#d9a24e", { gloss: 1 });
    m.next().slab(-14, -24, 29, 3, "#a8683f", { gloss: 1 }).next().slab(-14, -1, 29, 3, "#a8683f");
    for (const x of [-6, 6]) {
      m.next();
      for (let i = 0; i < 7; i++) m.slab(x - 5 + i * 0.6, -29 + i, 11 - i * 1.2, 1, "#fff6e6", { corner: 0, level: i < 2 ? 4 : i > 4 ? 2 : 3 });
      m.next().ball(x, -6, 4.8, 5, "#d5edf0", { gloss: 1 }).next().ball(x, -2.6 - full * 1.8, 2.8 + full * 1.2, 0.8 + full * 2.2, "#7a4531").dot(x, -20, 1, k < 0 ? 9 : 2, solid("#8a4f38"));
    }
  } else if (id === 3) {
    // Moka pot on a tiny blue flame.
    m.slab(-9, -3, 19, 4, inkTone).next();
    for (let i = 0; i < 11; i++) m.slab(-7 + i * 0.25, -14 + i, 14 - i * 0.5, 1, steelTone, { corner: 0, round: 0.9, gloss: 1 });
    m.next();
    for (let i = 0; i < 11; i++) m.slab(-5 - (i < 3 ? 1 : 0) - i * 0.12, -16 - i, 10 + i * 0.5, 1, steelTone, { corner: 0, round: 0.9, gloss: 1 });
    m.next().slab(-6, -17, 13, 3, "#8a93a4").next().limb(-6, -26, 1.2, -9, -27, 0.7, steelTone).next().ball(1, -28 - (k > 5 ? k - 5 : 0) * 0.7, 6, 2, steelTone, { gloss: 1, tilt: k > 6 ? -0.12 : 0 }).next().ball(1, -31 - (k > 5 ? k - 5 : 0) * 0.7, 1.8, 1.8, "#d8694f", { gloss: 1 });
    m.next().limb(7, -25, 1.3, 12, -23, 1.3, inkTone).limb(12, -23, 1.3, 11, -14, 1.3, inkTone);
  } else if (id === 4) {
    // Cold brew tower: ice up top, a coil, a jug.
    for (const x of [-8, 8]) m.next().limb(x, 0, 1.2, x, -42, 1.2, "#8a5a45");
    m.next().slab(-10, -45, 21, 3, "#a8683f").next().slab(-10, -26, 21, 2, "#a8683f").next().slab(-10, -2, 21, 4, "#a8683f");
    m.next().slab(-5, -41, 11, 14, "#cdeefa", { corner: 2, gloss: 1, round: 0.9 }).dot(-3, -34, 3, 3, glint).dot(1, -32, 3, 3, solid("#e6f8ff")).dot(-1, -38, 3, 3, solid("#eafaff"));
    m.next().slab(-3, -24, 7, 8, "#7a4531", { round: 0.9 }).dot(0, -16, 1, k < 0 ? 4 : 1, solid("#7a4531"));
    m.next().ball(0, -7, 6, 5.6, "#cdeefa", { gloss: 1 }).next().ball(0, -3.4 - full * 2, 3.6 + full * 1.4, 0.8 + full * 2.8, "#4f2f2c");
  } else if (id === 5 || id === 6) {
    // The little Breville, and the La Marzocco: two groups and a gauge.
    const w = id === 5 ? 13 : 20, body = id === 5 ? "#c9d2dc" : "#8b919c";
    for (const x of [-w + 3, w - 4]) m.slab(x, -2, 3, 3, inkTone, { corner: 0 });
    m.next().slab(-w, -9, w * 2 + 1, 8, body, { corner: 1, gloss: 1 }).next().slab(-w + 2, -21, w * 2 - 3, 14, "#4c4254", { corner: 0, round: 0.3 }).next().slab(-w, -32, w * 2 + 1, 12, body, { corner: 2, gloss: 1 });
    m.next().slab(-w + 1, -35, w * 2 - 1, 4, "#e8edf2", { corner: 1, gloss: 1 });
    m.dot(-w + 2, -8, w * 2 - 3, 1, ramp(inkTone)[1]);
    for (const x of id === 5 ? [0] : [-9, 8]) {
      m.next().slab(x - 3, -21, 7, 4, steelTone, { gloss: 1 }).next().limb(x + 3, -18, 1.3, x + 8, -17, 1.3, "#7a4a3c");
      // It pours for the middle part, and the cup shows it.
      if (k < 0 || (k > 1 && k < 6)) m.dot(x - 1, -17, 1, 4, solid("#9a5a35")).dot(x + 1, -17, 1, 4, solid("#9a5a35"));
      m.next().slab(x - 3, -13, 7, 5, "#fff6e6", { corner: 1 });
      if (k > 2) m.dot(x - 2, -13, 5, 1, solid(k > 5 ? "#e6bd8a" : "#9a5a35"));
    }
    if (id === 5) m.next().ball(-6, -26, 3, 3, "#fff6e6").dot(...(k > 1 && k < 6 ? [-6, -26, 3, 1] : [-6, -28, 1, 3]), solid("#d8694f")).dot(2, -27, 2, 2, solid(k > 1 && k < 6 ? "#fff0a0" : "#c9a33c")).dot(6, -27, 2, 2, solid(k > 1 && k < 6 ? "#5f9a58" : "#a8f07f"));
    else {
      m.next().ball(0, -26, 4, 4, "#fff6e6").dot(...(k > 1 && k < 6 ? [0, -26, 4, 1] : k === 1 || k === 6 ? [1, -28, 2, 2] : [0, -29, 1, 4]), solid("#d8694f"));
      const pull = k > 1 && k < 6;
      for (const x of [-15, -11, 10, 14]) m.dot(x, -27, 2, 2, solid(x < 0 ? (pull ? "#fff0a0" : "#c9a33c") : pull ? "#5f9a58" : "#a8f07f"));
      for (let i = 0; i < 4; i++) m.next().slab(-15 + i * 8, -40, 6, 5, "#fff6e6", { corner: 1 });
    }
    m.next().limb(w, -20, 0.9, w + 3, -10, 0.9, "#eef3f7", { gloss: 1 });
  } else if (id === 7) {
    // Matcha: bowl, whisk, tin.
    m.slab(-13, -2, 27, 4, "#8a5a45").next().slab(4, -17, 9, 16, "#5f9a58", { corner: 1, gloss: 1 }).next().slab(3, -19, 11, 4, "#e6d9b8").dot(6, -11, 5, 5, solid("#fff6e6")).dot(8, -10, 2, 3, solid("#5f9a58"));
    const stir = beat ? [-3, 0, 3, 0][beat - 1] : 0;
    m.next().limb(-4 + stir, -11, 2.4, (beat ? -2 : 1) + stir * 0.6, -22, 1.6, "#e2bf82");
    m.next().ball(-5, -6, 8, 6, "#6f5a86", { floor: 0, gloss: 1 }).next().ball(-5, -10, 7, 2.2, "#a8d86a");
    if (beat) m.dot(-9 + beat * 2, -11, 2, 1, solid("#dff5b0")).dot(-3 - beat, -10, 2, 1, solid("#dff5b0"));
  } else if (id === 8) {
    m.slab(-9, -2, 19, 4, "#6b4a3c").next().limb(8, -2, 1.1, 8, -38, 1.1, "#d9a24e", { gloss: 1 }).next().limb(8, -20, 1, 2, -20, 1, "#d9a24e");
    m.next().ball(-1, -11, 6.4, 6.4, "#d5edf7", { gloss: 1 }).next();
    // Up into the top glass with the heat, and down again through the filter
    const low = k < 0 ? 0.75 : [1, 0.85, 0.6, 0.35, 0.2, 0.35, 0.7, 1][k],
      up = Math.round((k < 0 ? 0.6 : 1.1 - low) * 11);
    m.ball(-1, -6.6 - low * 2.6, 3.4 + low * 1.9, 0.8 + low * 3.2, "#b0483f").next().slab(-2, -21, 3, 5, "#d5edf7").next().slab(-7, -36, 13, 15, "#d5edf7", { corner: 3, gloss: 1, round: 0.9 });
    if (up > 1) m.next().slab(-6, -22 - up, 11, up, "#c9584a", { round: 0.9 });
  } else if (id === 9) {
    m.slab(-13, -4, 27, 5, inkTone).next().slab(3, -50, 5, 18, "#c9834e", { gloss: 1, round: 0.9, corner: 0 }).next().ball(0, -19, 14.5, 14.5, "#d07a48", { gloss: 1 }).next().ball(-1, -19, 9.5, 9.5, "#f0a566").next().ball(-1, -19, 7.6, 7.6, "#4d2a22");
    for (let i = 0; i < 9; i++) m.dot(-1.5 + Math.cos(i * 0.7 + beat * 0.7) * (2 + (i % 3) * 2), -19.5 + Math.sin(i * 0.7 + beat * 0.7) * (2 + (i % 3) * 2), 2, 2, solid(i % 2 ? "#9a5338" : "#c98a4f"));
    m.next();
    for (let i = 0; i < 7; i++) m.slab(-10 + i * 0.7, -41 + i, 13 - i * 1.4, 1, steelTone, { corner: 0, level: i < 2 ? 4 : 3 });
  } else if (id === "kettle") kettle(m, [6, -9], 0, -1, kettles[Math.min(save.kettle + 1, kettles.length - 1)]);
  else if (id === "sign") signModel(m);
  if (typeof id === "number") dressMachine(m, id);
}
const machineArea = [-24, -53, 48, 58];
const machine = (id, x, y, size = 1, k = -1, beat = 0) => stamp(["machine", id, size, k, beat, id === "kettle" ? save.kettle : finishKey(id)].join(), x, y, machineArea, (m) => {
  machineModel(m, id, k, beat);
  if (size !== 1) m.resize(size);
});
// Menu pictures are cropped to whatever the model covers.
const machineBox = { 0: [-13, -32, 27, 36], 1: [-13, -34, 27, 38], 2: [-17, -32, 35, 37], 3: [-14, -34, 28, 38], 4: [-14, -48, 28, 52], 5: [-18, -38, 36, 42], 6: [-23, -43, 47, 48], 7: [-17, -26, 34, 30], 8: [-12, -41, 25, 45], 9: [-17, -53, 34, 57], kettle: [-15, -17, 29, 18], helper: [-17, -57, 34, 36], destiny: [-17, -57, 34, 36], sign: [-16, -37, 35, 41] };
// The same picture mid-brew, for the list of machines
function machineFrame(i) {
  const k = Math.min(7, Math.floor((save.timers[i] / stations[i][2]) * 8)),
    beat = i === 7 ? (k > 3 && k < 7 ? 1 + (Math.floor(performance.now() / 140) % 4) : 0) : i === 9 ? Math.floor(performance.now() / 170) % 9 : 0,
    id = ["mf", i, k, beat, finishKey(i)].join();
  if (!pictures[id]) picture(id, machineBox[i], (m) => machineModel(m, i, i === 9 || i === 7 ? 0 : k, beat));
  return pictures[id];
}
const machinePicture = (id) => picture("m" + id + (id === "kettle" ? save.kettle : "." + finishKey(id)), machineBox[id], (m) => machineModel(m, id));
// The hanging sandwich board: a bent tube frame and one honey-coloured plank.
// A little chalkboard on the pavement: a wooden A-frame with a cup drawn on it.
const chalkWords = {
  OPEN: ["111 111 111 101", "101 101 100 111", "101 111 110 111", "101 100 100 101", "111 100 111 101"],
  SALE: ["111 111 100 111", "100 101 100 100", "111 111 100 110", "001 101 100 100", "111 101 111 111"],
  FAIR: ["111 111 111 110", "100 101 010 101", "110 111 010 110", "100 101 010 101", "100 101 111 101"],
  LIVE: ["100 111 101 111", "100 010 101 100", "100 010 101 110", "100 010 101 100", "111 111 010 111"],
};
const chalkWord = () => ({ market: "SALE", fair: "FAIR", music: "LIVE" })[today()] || "OPEN";
const chalkboard = () => stamp("signboard" + chalkWord() + (special()?.[0] || ""), -71, 241, [-16, -37, 35, 41], signModel);
function signModel(m) {
  const wood = "#b87a4a", chalk = solid("#fff4dc"), pink = solid("#ffb3a0");
  // The back leg, then the board.
  m.limb(8, -30, 1.3, 15, -1, 1.3, "#7d4f37").next();
  m.limb(-10, -5, 1.4, -11, 1, 1.4, wood).limb(10, -5, 1.4, 11, 1, 1.4, wood);
  m.next().slab(-12, -33, 25, 30, wood, { corner: 2, round: 0.3 });
  m.next().slab(-10, -31, 21, 26, "#3d4a48", { corner: 1, round: 0, level: 2 });
  // Steam, cup, saucer; this month's drink goes in the cup
  m.dot(-3, -29, 1, 2, chalk).dot(-2, -27, 1, 1, chalk).dot(1, -29, 1, 2, chalk).dot(2, -27, 1, 1, chalk);
  const now = special();
  m.dot(-5, -25, 10, 2, now ? solid(now[2]) : chalk).dot(-5, -23, 10, 2, now ? solid(shade(now[1], 4)) : chalk).dot(-4, -21, 8, 1, chalk).dot(-3, -20, 6, 1, chalk);
  m.dot(5, -24, 2, 1, chalk).dot(7, -23, 1, 1, chalk).dot(5, -22, 2, 1, chalk).dot(-1, -23, 1, 1, pink).dot(1, -23, 1, 1, pink).dot(-1, -22, 3, 1, pink).dot(0, -21, 1, 1, pink);
  m.dot(-7, -18, 14, 1, chalk);
  chalkWords[chalkWord()].forEach((row, y) => [...row].forEach((bit, x) => bit === "1" && m.dot(-7 + x, -14 + y, 1, 1, chalk)));
  m.dot(-7, -7, 15, 1, pink);
}
// ---- Surfaces
// Boards with grain, a lit top edge and a shadow under each.
function planks(x, y, w, h, color, size = 6) {
  const tone = [1, 2, 3, 4].map((i) => shade(color, i));
  for (let j = 0; j < h; j += size) {
    const b = Math.min(size, h - j);
    r(x, y + j, w, b, tone[2]);
    r(x, y + j, w, 1, tone[3]);
    r(x, y + j + b - 1, w, 1, tone[0]);
    for (let i = 0; i < w / 9; i++) {
      const a = x + 1 + rand() * (w - 10);
      r(a, y + j + 2 + Math.floor(rand() * Math.max(1, b - 4)), 3 + rand() * 7, 1, tone[1]);
    }
    if (rand() < 0.5) {
      const a = x + 6 + rand() * (w - 14);
      r(a, y + j + 2, 3, 2, tone[1]);
      r(a + 1, y + j + 2, 1, 1, tone[0]);
    }
  }
}
function planter(x, y, wide = 15) {
  windStamp("planter" + wide, x, y, [-16, -26, 33, 29], (m) => {
    for (let i = 0; i < 13; i++) m.ball(Math.sin(i * 2.4) * wide * 0.42, -12 - ((i * 5) % 9), 4.2, 3.6, ["#4f8a55", "#6aa85a", "#8cc062"][i % 3], { tilt: i });
    for (const [a, b, p] of [[-5, -18, "#ff9a99"], [4, -20, "#fff4d8"], [7, -13, "#ffce65"], [-1, -13, "#ff9a99"]]) bloom(m, a, b, p, 0.9);
    m.next().slab(-wide / 2, -9, wide, 9, "#cf7a52", { corner: 1, round: 0.8 }).next().slab(-wide / 2 - 1, -11, wide + 2, 3, "#e0946a", { corner: 1 });
  }, undefined, 1.4, y - 11);
}

// The sun sits high on the left, so shadows fall forward and to the right: short by
// day, long at sunset, and only a soft pool under your feet at night.
function sunShadow(x, y, w, tall = 10) {
  const now = phase();
  if (indoors() || now === "night") return oval(x, y, Math.round(w * 0.55), 2, "#1c143044");
  const long = Math.round(tall * (c.live ? shadowReach() : now === "dusk" ? 1.5 : 0.8));
  oval(x, y, Math.round(w * 0.55), 2, "#3a223038");
  for (let i = 0; i < long; i++) r(Math.round(x - w / 2 + i * 1.1), y + i, Math.max(2, Math.round(w * (1 - (i / long) * 0.45))), 1, "#3a2230" + ["2c", "26", "1c", "10"][Math.floor((i / long) * 4)]);
}
// Something hanging in front of a wall
function dropShadow(x, y, w, h, far = 2) {
  r(x + far, y + h, w, far, "#2a162650");
  r(x + w, y + far, far, h - far, "#2a162650");
}
// ---- The stand. It starts as the white pop-up tent on the plaza, and every
// renovation makes it a little more of a festival.
const barTop = 172;
// The counter has a top you can see: things stand on it at barBase, at the back,
// or barFront, nearer to us. Each presses a soft shadow into the wood.
const barBase = barTop + 3,
  barFront = barTop + 5;
function setDown(x, y, w) {
  const left = Math.round(x - w / 2);
  r(left, y - 1, w + 2, 1, "#3a182270");
  r(left + 1, y, w + 3, 1, "#3a182258");
  r(left + 4, y + 1, w + 1, 1, "#3a182226");
}
const footprint = [20, 17, 27, 18, 22, 37, 37, 20, 17, 20];
const barHalf = () => (save.shop >= 3 ? 67 : 53);
const tentHalf = 74;
function queueRail(s, brass) {
  const a = s * 38, b = s * 66,
    post = brass ? "#e2b36a" : "#3a3c4e";
  for (let i = 0; i <= 28; i++) {
    const y = brass ? 192 + Math.sin((i / 28) * Math.PI) * 5 : 193;
    r(a + s * i, y, 2, 2, brass ? (i % 4 < 2 ? "#c94f55" : "#e8726a") : "#33344a");
    if (!brass) r(a + s * i, y, 2, 1, "#5b5e78");
  }
  for (const x of [a, b]) sunShadow(x, 219, 6, 15);
  for (const x of [a, b]) stamp("post" + brass, x, 219, [-7, -33, 15, 36], (m) => m.ball(0, 0, 5.5, 1.8, brass ? "#8a6a4a" : "#3a3c4e").next().limb(0, -1, 1.2, 0, -27, 1.2, post, { gloss: 1 }).next().ball(0, -29, 2.4, 2.2, brass ? "#ffd98a" : "#4a4d66", { gloss: 1 }));
}
// Stacked stone veneer, long and thin.
function veneer(x, y, w, h) {
  for (let j = 0; j < h; j += 3)
    for (let a = x; a < x + w; ) {
      const size = Math.min(x + w - a, 5 + Math.floor(rand() * 14)), t = pick(["#a8a098", "#949192", "#bcb4aa", "#b0a99f"]), b = Math.min(3, h - j);
      r(a, y + j, size, b, t);
      r(a, y + j, size - 1, 1, shade(t, 4));
      if (b > 2) r(a, y + j + 2, size, 1, shade(t, 1));
      a += size;
    }
}
function paintStand() {
  swaying.front.length = 0;
  planting = "front";
  seed = 1204;
  const night = phase() === "night",
    half = barHalf(),
    trim = canopy[save.rank],
    metal = "#4a5568",
    glory = save.shop >= 12;
  // The tent's shadow on the ground
  for (let i = 0; i < 26; i++) r(-tentHalf - 2 - i * 0.5, 190 + i, tentHalf * 2 + 6 + i * 0.4, 1, "#3a22302c");
  for (const x of [-tentHalf + 2, tentHalf - 2]) sunShadow(x, 213, 5, 16);
  sunShadow(85, 211, 24, 14);
  sunShadow(0, 210, barHalf() * 2, 9);
  // Shade under the canvas, so whoever stands there stands out
  if (!night && !menu) for (let y = 112; y < barTop; y++) r(-53, y, 106, 1, "#2f2038" + Math.round(150 - (y - 112) * 0.7).toString(16).padStart(2, "0"));
  // Back legs, underside and braces
  for (const x of [-54, 51]) {
    r(x, 112, 3, 90, "#b4bacc");
    r(x + 1, 112, 1, 90, "#f4f6fb");
  }
  for (let i = 0; i < 13; i++) r(-tentHalf + 2 + i * 2, 112 + i, tentHalf * 2 - 3 - i * 4, 1, i < 5 ? "#9298a8" : "#a9aebb");
  for (const s of [-1, 1]) {
    line(0, 122, s * 68, 112, "#ffffff", 2);
    line(0, 111, s * 46, 122, "#dfe3ea", 2);
    line(s * 70, 114, s * 53, 130, "#eef0f4", 2);
  }
  dropShadow(-19, 122, 72, 45, 3);
  if (save.shop >= 9) {
    // Hand-lettered chalkboard
    box(-19, 122, 72, 45, "#3b3644", "#e2b36a");
    lettering("Origin", 34, 126, "#ffe6a8");
    for (let j = 0; j < 8; j++) {
      r(20, 138 + j * 3, 15 + ((j * 5) % 7), 1, j % 3 ? "#fff4d8" : "#ff9a99");
      r(44, 138 + j * 3, 5, 1, "#ffce65");
    }
  } else {
    // The printed banner
    box(-19, 122, 72, 45, "#f8f3e6", metal);
    r(-18, 123, 70, 1, "#ffffff");
    lettering("Origin", 34, 126, "#3a3c4e");
    for (let j = 0; j < 8; j++) {
      r(20, 138 + j * 3, 15 + ((j * 5) % 7), 1, "#5d6570");
      r(44, 138 + j * 3, 5, 1, "#5d6570");
    }
  }
  // The canvas roof shades whatever hangs right under it.
  for (let i = 0; i < 12; i++) r(-53, 124 + i, 107, 1, "#2a1626" + ["48", "3c", "30", "24", "18", "0c"][i >> 1]);
  if (save.shop >= 5) {
    box(41, 131, 30, 4, "#a8683f", shade("#a8683f", 0));
    r(42, 132, 28, 1, shade("#a8683f", 4));
    for (let i = 0; i < 3; i++) stamp("jar" + i, 47 + i * 9, 131, [-5, -13, 10, 14], (m) => m.slab(-3, -9, 7, 9, ["#c98a4f", "#7a4531", "#a5b36a"][i], { gloss: 1, round: 0.9 }).next().slab(-4, -11, 9, 3, "#fff6e6"));
  }
  paintRack();
  // Front legs and the canvas
  for (const x of [-tentHalf, tentHalf - 4]) {
    box(x, 112, 5, 100, "#c3c8d6", shade("#8a93a4", 1));
    r(x + 1, 112, 1, 98, "#ffffff");
    for (const y of [130, 168, 196]) r(x, y, 5, 2, metal);
    oval(x + 2, 212, 5, 2, metal);
  }
  paintCanopy(trim, save.shop >= 6, glory);
  // Two counters on wheels, later joined by wooden wings
  if (save.shop >= 3) {
    box(-half, barTop + 2, half * 2 + 1, 31, "#a8683f", shade("#a8683f", 0));
    planks(-half + 1, barTop + 5, half * 2 - 1, 27, "#c98350", 6);
  }
  for (const x of [-52, 1]) {
    for (const dx of [4, 42]) box(x + dx, 204, 7, 6, "#3a3c4e");
    box(x, barTop + 3, 52, 32, "#8d8890", metal);
    veneer(x + 1, barTop + 6, 50, 28);
  }
  // Under the edge of the counter
  for (let i = 0; i < 7; i++) r(-half + 1, barTop + 9 + i, half * 2 - 1, 1, "#2a1626" + ["70", "5c", "46", "34", "24", "16", "0a"][i]);
  const top = "#a55a38";
  box(-half - 2, barTop - 1, half * 2 + 5, 11, top, ink);
  // The oiled top, darker at the back where people lean on it
  ["#b9713f", "#cc8448", "#d89052", "#dd9656", "#e09b5a", "#e6a463"].forEach((tone, i) => r(-half - 1, barTop + i, half * 2 + 3, 1, tone));
  for (let i = 0; i < 46; i++) {
    const x = Math.round((chance(i, 71) - 0.5) * half * 2), n = 4 + Math.round(chance(i, 72) * 11);
    r(Math.max(-half - 1, x - n / 2), barTop + (i % 6), Math.min(n, half - x + 1), 1, i % 3 ? "#a35f3438" : "#ffd7974a");
  }
  // Its front edge
  r(-half - 1, barTop + 6, half * 2 + 3, 1, "#ffcf8f");
  r(-half - 1, barTop + 7, half * 2 + 3, 1, "#b7653b");
  r(-half - 1, barTop + 8, half * 2 + 3, 1, shade(top, 2));
  r(0, barTop, 1, 9, "#7c412c70");
  dropShadow(-19, barTop + 11, 39, 15);
  box(-19, barTop + 11, 39, 15, "#34343d", "#e8ce9e");
  r(-18, barTop + 12, 37, 1, "#575064");
  lettering("Origin", 0, barTop + 14, cream);
  // The white poster stand with its photo and two leaflet racks
  box(77, 138, 17, 69, "#f8f6f2", metal);
  r(78, 139, 1, 67, "#ffffff");
  r(92, 139, 1, 67, "#d3d6de");
  box(79, 141, 13, 27, "#4b5a6c", metal);
  r(80, 142, 11, 8, "#8fa9bd");
  r(80, 150, 11, 6, "#c9b9a4");
  r(80, 156, 11, 11, "#3b4048");
  for (let i = 0; i < 4; i++) r(81 + i * 3, 146 + (i % 2), 2, 5, "#e9e3d8");
  r(82, 158, 7, 1, "#ffffff");
  r(81, 161, 9, 1, "#ffffff");
  for (const x of [79, 86]) {
    box(x, 172, 6, 8, "#3a3c4e");
    r(x + 1, 171, 4, 2, "#aebccb");
  }
  box(73, 206, 24, 5, "#eceae6", metal);
  // Coolers tucked beside the counter
  if (save.shop < 3) {
    box(-70, 190, 14, 13, "#3f7fb0", "#22384e");
    r(-69, 190, 12, 4, "#f1f4f6");
    box(-66, 180, 10, 10, "#f3f4f2", metal);
    r(-65, 184, 8, 1, "#c9ced6");
  }
  if (save.shop >= 1) for (const s of [-1, 1]) {
    sunShadow(s * (half - 6), 211, 15, 12);
    planter(s * (half - 6), 211, 15);
  }
  for (const s of [-1, 1]) queueRail(s, save.shop >= 7);
  if (save.shop >= 8) for (const s of [-1, 1]) {
    const x = s * 62;
    r(x, 113, 1, 8, inkTone);
    windStamp("basket", x, 129, [-13, -12, 27, 27], (m) => {
      for (let i = 0; i < 12; i++) m.ball(Math.sin(i * 2.1) * 8, -4 + ((i * 5) % 11), 3.6, 3.4, ["#4f8a55", "#6aa85a", "#8cc062"][i % 3]);
      for (const [a, b, p] of [[-6, 0, "#ff9a99"], [4, -4, "#fff4d8"], [7, 4, "#ff9a99"], [-1, 5, "#ffce65"]]) bloom(m, a, b, p, 0.9);
    }, undefined, 0.9);
  }
  sunShadow(-69, 240, 25, 18);
  chalkboard();
  dressStand();
  if (phase() === "dusk") tintLayer("#ff7a3c26");
  if (night) {
    duskOver();
    // Lamplight spills onto the paving.
    if (save.shop >= 4) {
      c.save();
      c.scale(1, 0.34);
      shine(0, 236 / 0.34, 88, "#ffb85a5c");
      if (save.shop >= 11) for (const x of [-84, 84]) shine(x, 226 / 0.34, 46, "#ff9f5a55");
      c.restore();
    }
    lettering("Origin", 0, barTop + 14, "#ffe6a8");
  }
  if (save.shop >= 11) for (const [x, y, t] of [[-86, 96, "#ff9a78"], [86, 96, "#ffce65"], [-84, 122, "#ffce65"]]) {
    r(x, y - 14, 1, 8, inkTone);
    if (phase() !== "day") glow(x, y, 24, "#ffb45ca0");
    stamp("paper" + t, x, y, [-9, -11, 18, 22], (m) => {
      m.ball(0, 0, 6.5, 7, t, { gloss: 1 });
      for (const k of [-4, 0, 4]) m.dot(-6, k, 13, 1, ramp(t)[2]);
      m.next().slab(-3, -8, 7, 2, inkTone).slab(-3, 7, 7, 2, inkTone);
    });
  }
  if (save.shop >= 4) for (let i = 0; i <= 12; i++) {
    const x = -70 + i * 11.7, y = 114 + Math.round(Math.sin(((i % 4) / 4) * Math.PI) * 4);
    r(x, y - 2, 1, 2, inkTone);
    if (phase() !== "day") glow(x, y + 1, 15, "#ffc957a0");
    oval(x, y + 1, 1, 2, "#ffb53c");
    r(x, y, 1, 2, "#fff6c8");
  }
  planting = "";
}
// White pop-up canvas pulled to a peak. Later it gets stripes and scallops.
function paintCanopy(trim, striped, glory) {
  const color = townCloth[save.place] || (trim === "#fffbee" ? "#f0a08a" : trim),
    cloth = "#f7f9fd",
    edge = shade("#8a93a4", 1);
  for (let y = 0; y < 39; y++) {
    const w = Math.round(2 + (tentHalf - 1) * (y / 38) ** 1.5);
    for (let x = -w; x <= w; x++) {
      const u = x / w;
      let tone = cloth;
      if (striped) {
        const k = ((u + 1) / 2) * 11, fold = k % 1;
        tone = shade(Math.floor(k) % 2 ? cloth : color, fold < 0.12 || u > 0.72 ? 2 : fold > 0.3 && fold < 0.5 ? 4 : 3);
      } else if (u < -0.66) tone = "#dde4ee";
      else if (u > 0.82) tone = "#d6deea";
      else if (u > 0.26 && u < 0.44) tone = "#e4ebf5";
      else if (u > 0.44) tone = "#eff3f9";
      if (!striped && y > 6 && (Math.abs(u + 0.64) < 0.6 / w || Math.abs(u - 0.62) < 0.6 / w) && y % 3) tone = "#c6cfdd";
      r(x, 62 + y, 1, 1, tone);
    }
    r(-w - 1, 62 + y, 1, 1, edge);
    r(w + 1, 62 + y, 1, 1, edge);
  }
  r(-2, 61, 5, 1, edge);
  if (striped) {
    const n = 11, size = (tentHalf * 2 + 4) / n;
    for (let i = 0; i < n; i++) {
      const t = i % 2 ? cloth : color, a = -tentHalf - 2 + i * size;
      for (let x = 0; x < size; x++) {
        const drop = 9 + Math.round(Math.sqrt(Math.max(0, 1 - ((x - size / 2 + 0.5) / (size / 2)) ** 2)) * 5);
        r(a + x, 100, 1, drop, shade(t, x < 1 ? 2 : 3));
        r(a + x, 100, 1, 1, shade(t, 1));
        r(a + x, 100 + drop, 1, 1, ink);
      }
    }
  } else {
    box(-tentHalf - 1, 100, tentHalf * 2 + 3, 13, "#fcfdff", edge);
    r(-tentHalf, 109, tentHalf * 2 + 1, 3, "#d6dbe4");
    r(-tentHalf, 110, tentHalf * 2 + 1, 1, save.rank ? trim : "#eef0f4");
    // Soft creases where the canvas is tied down
    for (const x of [-50, -24, 3, 29, 54]) r(x, 102, 1, 7, "#e4e9f1");
  }
  if (glory) {
    box(-27, 83, 55, 18, "#d99a3c", shade("#d99a3c", 0));
    r(-26, 84, 53, 1, "#ffe9a0");
    lettering("ORIGIN", 0, 88, "#fff6d0", "#8a4f24");
    for (let i = 0; i <= 6; i++) for (const y of [82, 100]) {
      const x = -25 + i * 8;
      if (phase() !== "day") glow(x, y, 8, "#ffd06a88");
      r(x, y, 2, 2, "#fff6c8");
    }
  }
  if (save.shop >= 2)
    // Garlands along the front edge
    for (const s of [-1, 1]) stamp("garland" + s, s * 58, 102, [-19, -9, 38, 24], (m) => {
      for (let i = 0; i < 22; i++) m.ball(-14 + (i % 11) * 2.8, Math.sin(i * 2.2) * 2.4 + ((i % 11) - 5) * s * 0.35, 2.8, 2.4, leafy[i % 3], { tilt: i });
      for (let i = 0; i < 5; i++) bloom(m, -12 + i * 6, Math.sin(i * 1.7) * 2.4, ["#ff9a99", "#fff4d8", "#ffce65"][i % 3], 0.9);
    });
  townTopper(calm ? 0 : airTime);
  for (let j = 0; j < save.rank; j++) stamp("rankstar", (j - (save.rank - 1) / 2) * 13, 77, [-9, -9, 18, 18], (m) => iconModels.star(m, "#ffc93c"));
}
// Night over a see-through layer: darken it, then cut it back to its shape.
function duskOver() {
  const copy = document.createElement("canvas");
  copy.width = c.canvas.width;
  copy.height = c.canvas.height;
  copy.getContext("2d").drawImage(c.canvas, 0, 0);
  nightfall(c);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "destination-in";
  c.drawImage(copy, 0, 0);
  c.restore();
  // Lamplight pools under the canopy.
  c.save();
  c.globalCompositeOperation = "source-atop";
  glow(0, 168, 80, "#ffb45c66");
  c.restore();
}
function tintLayer(color) {
  c.save();
  c.globalCompositeOperation = "source-atop";
  r(-W, 0, W * 2, H, color);
  c.restore();
}

// Keke's own dripper: a cone sitting on a glass that every tap fills by a fifth.
function dripStand(x, y, s) {
  const level = save.brew / tapsPerCup,
    flowing = tapPour() && performance.now() - acting.at > 110;
  setDown(x, y, 19);
  y += hopOf("drip", 2);
  stamp("dripstand", x, y, [-13, -6, 26, 9], (m) => m.slab(-9, -2, 19, 3, "#a8683f", { gloss: 1 }));
  stamp("tapcup" + save.brew, x, y - 2, [-10, -18, 21, 19], (m) => {
    m.slab(-5, -8, 11, 8, "#e3f3f4", { corner: 1, gloss: 1, round: 0.6 }).next().limb(6, -6, 1, 8, -4, 1, "#e3f3f4").limb(8, -4, 1, 6, -2, 1, "#e3f3f4");
    const h = Math.round(level * 7);
    if (h) m.next().slab(-4, -h, 9, h, "#8a4f38", { corner: 0, round: 0.6 }).dot(-4, -h, 9, 1, solid("#d9a274"));
    m.dot(-3, -7, 1, 5, glint);
    m.next();
    for (let i = 0; i < 6; i++) m.slab(-7 + i * 0.9, -15 + i, 15 - i * 1.8, 1, "#fff6e6", { corner: 0, level: i < 1 ? 5 : i < 3 ? 4 : i > 4 ? 2 : 3 });
    m.next().slab(-6, -9, 13, 1, "#d9a24e", { corner: 0 });
  });
  // The more coffee in the glass, the more it steams.
  if (level > 0.3) wisp(x, y - 18, s, 7 + Math.round(level * 8));
  if (!flowing) return;
  // Water into the cone, coffee into the glass.
  // The faster the taps, the fuller the stream.
  const rich = pouring ? 1 : Math.min(2, Math.floor(tapRate() / 2.6));
  r(x, y - 26, 1 + (rich > 0), 10, "#cdebf5");
  if (rich > 1) r(x + 1, y - 26 + (Math.floor(s * 20) % 8), 1, 2, "#ffffff");
  // The grounds bloom while she pours.
  r(x - 4, y - 16, 9, 1, "#8a5a3c");
  r(x - 3 + (Math.floor(s * 9) % 3) * 2, y - 17, 2, 1, "#c99a6c");
  r(x + (Math.floor(s * 18) % 2), y - 19, 1, 3, "#eaf9ff");
  const top = Math.max(1, 7 - Math.round(level * 7));
  r(x, y - 9, 1, top, "#8a4f38");
  if (Math.floor(s * 16) % 2) r(x - 1, y - 10 + top, 3, 1, "#d9a274");
}
// The live part of the cart: people, machines, steam.
const mainMachine = () => [6, 5, 3, 0].find(owned);
const puffs = Array(10).fill(0);
// Where the dripper stands, and where Hunter works.
const dripX = () => (inside() ? 26 : kekeX() - 26),
  hunterX = () => (inside() ? 46 : 15);
const kekeX = () => (save.staff ? -12 : -1);
const bigX = () => (save.staff ? 45 : 38);
const bigSize = () => (mainMachine() === 6 ? 0.84 : 0.9);
// Only the big machine and her dripper stand on the counter. The others each get
// their own spot on a rack behind it, so you can tell them apart.
const rack = { 2: [-52, 0, 0.8], 1: [-60, 26, 0.68], 3: [-43, 26, 0.68], 7: [-60, 50, 0.6], 4: [-43, 50, 0.42] };
const racked = () => Object.keys(rack).filter((i) => owned(+i) && +i !== mainMachine());
function paintRack() {
  if (!racked().some((i) => rack[i][1])) return;
  const high = racked().some((i) => rack[i][1] > 40) ? 74 : 50,
    y = barTop - high;
  box(-70, y, 37, high + 4, "#a8683f", shade("#a8683f", 0));
  r(-68, y + 2, 33, high, "#f3e2c6");
  r(-68, y + 2, 33, 1, "#d9bf9a");
  for (const k of high > 60 ? [24, 48] : [24]) {
    r(-69, barTop - k, 35, 3, "#c98350");
    r(-69, barTop - k, 35, 1, "#e8b080");
    r(-68, barTop - k + 3, 33, 1, "#cdb18a");
  }
}
function machinesOn(y, s) {
  const big = mainMachine(),
    // A machine hops as it finishes a batch, so you can see what earns.
    beat = (i) => (save.timers[i] < 0.12 && s > 1 ? -1 : 0) + hopOf("m" + i);
  const put = (i, x, up = 0, size = 1, y = barBase) => {
    if (up) y = barTop + 1;
    setDown(x, y - up, Math.round(footprint[i] * size));
    machineLive(i, x, y - up + beat(i), size, s);
    if (save.timers[i] < 0.1 && performance.now() - puffs[i] > 900) {
      puffs[i] = performance.now();
      if (!home && !menu) {
        steam(x, y - up - 30 * size, 2);
        if (i >= 5 && !panel) sfx.hiss();
      }
    }
  };
  for (const i of racked()) put(+i, ...rack[i]);
  if (big !== undefined) put(big, bigX(), 0, bigSize());
  // Steam curls off the warm machine all day.
  if (big !== undefined) for (let i = 0; i < 2; i++) {
    const k = (s * 0.5 + i * 0.5) % 1;
    c.globalAlpha = 0.5 * Math.sin(k * Math.PI);
    r(bigX() - 1 + Math.sin(k * 7 + i) * 2, y - 28 - k * 12, 1, 3, "#ffffff");
    c.globalAlpha = 1;
  }
}
function paintCart(s) {
  c.save();
  c.beginPath();
  c.rect(-W, 100, W * 2, barTop - 100);
  c.clip();
  // Side by side on the same ground: Keke makes room when help arrives.
  barHand(15, s, barTop + 12 + shiftUp() * 46);
  kadeWorks(s, barTop + 12);
  barista(kekeX(), s, barTop + 15);
  c.restore();
  setDown(kekeX(), barTop + 1, 18);
  if (save.staff) setDown(15, barTop + 1, 15);
  machinesOn(barBase, s);
  dripStand(dripX(), barBase, s);
  tipJar();
  vase();
  readyCups(s);
}
// Finished cups wait on the counter until somebody collects them.
function readyCups(s) {
  const all = Object.entries(save.stock);
  all.slice(0, 2).forEach(([name], i) => {
    if (inTheAir(name)) return;
    setDown(kekeX() + 17 + i * 9, barFront, 7);
    cup(name, kekeX() + 17 + i * 9, barFront + hopOf("cups", 2));
    if (hot(name)) wisp(kekeX() + 17 + i * 9, barTop - 13, s, 8);
  });
}
// ---- Small pictures for the upgrade list
const bottle = (m, x, color) => m.next().slab(x - 3, -13, 7, 13, color, { gloss: 1, round: 0.9 }).next().slab(x - 1, -17, 3, 4, "#fff6e6");
const upgradeModels = {
  shop5(m) {
    for (const x of [-11, 11]) m.limb(x, 0, 0.9, x, -16, 0.9, "#d8dde6");
    m.next();
    for (let i = 0; i < 7; i++) m.slab(-14 + i * 4, -26 + Math.abs(3 - i) * 1.6, 4, 14 - Math.abs(3 - i) * 1.6, i % 2 ? "#fff8ea" : "#f0a08a", { corner: 0, round: 0.3 }).ball(-12 + i * 4, -12, 2, 2, i % 2 ? "#fff8ea" : "#f0a08a");
  },
  shop2: (m) => m.slab(-14, -13, 29, 13, "#c98350", { corner: 0, round: 0.3 }).dot(-13, -8, 27, 1, ramp("#c98350")[1]).dot(-13, -4, 27, 1, ramp("#c98350")[1]).next().slab(-16, -17, 33, 4, "#e2a468", { gloss: 1 }),
  shop0(m) {
    for (let i = 0; i < 9; i++) m.ball(Math.sin(i * 2.4) * 7, -13 - ((i * 5) % 8), 4, 3.6, leafy[i % 3]);
    for (const [a, b, p] of [[-5, -18, "#ff9a99"], [4, -19, "#fff4d8"], [6, -12, "#ffce65"]]) bloom(m, a, b, p, 0.9);
    m.next().slab(-7, -10, 15, 10, "#cf7a52", { corner: 1, round: 0.8 }).next().slab(-8, -12, 17, 3, "#e0946a");
  },
  shop8(m) {
    m.slab(-13, -24, 27, 22, "#8a5a45", { round: 0.2 }).next().slab(-11, -22, 23, 18, "#3b3644", { corner: 0, round: 0.1 }).dot(-6, -20, 13, 2, solid("#ffce65"));
    for (let i = 0; i < 4; i++) m.dot(-9, -16 + i * 3, 9 + ((i * 3) % 5), 1, solid("#fff4d8")).dot(6, -16 + i * 3, 4, 1, solid("#ff9a99"));
  },
  shop4(m) {
    for (const [i, x] of [-9, 0, 9].entries()) m.next().slab(x - 3, -12, 8, 12, ["#c98a4f", "#7a4531", "#a5b36a"][i], { gloss: 1, round: 0.9 }).next().slab(x - 4, -15, 10, 4, "#fff6e6");
    m.next().slab(-15, 0, 31, 3, "#a8683f");
  },
  shop3(m) {
    m.limb(-14, -16, 0.7, 0, -11, 0.7, inkTone).limb(0, -11, 0.7, 14, -16, 0.7, inkTone);
    for (const [x, y] of [[-10, -9], [0, -5], [10, -9]]) m.next().ball(x, y, 3.4, 4.2, "#ffc94a", { gloss: 1 }).next().slab(x - 1, y - 6, 3, 3, inkTone);
  },
  shop6(m) {
    m.limb(-10, -15, 1.3, 0, -9, 1.5, "#d9504f").limb(0, -9, 1.5, 10, -15, 1.3, "#d9504f");
    for (const x of [-10, 10]) m.next().ball(x, 0, 4, 1.6, "#8a6a4a").next().limb(x, -1, 1.2, x, -18, 1.2, "#e2b36a", { gloss: 1 }).next().ball(x, -20, 2.4, 2.4, "#ffd98a", { gloss: 1 });
  },
  shop7(m) {
    m.limb(0, -28, 0.7, 0, -18, 0.7, inkTone).next();
    for (let i = 0; i < 12; i++) m.ball(Math.sin(i * 2.1) * 9, -14 + ((i * 5) % 12), 4, 3.6, leafy[i % 3]);
    for (const [a, b, p] of [[-6, -10, "#ff9a99"], [5, -13, "#fff4d8"], [7, -5, "#ff9a99"], [-2, -4, "#ffce65"]]) bloom(m, a, b, p, 1);
  },
  shop9(m) {
    m.limb(-15, -16, 0.7, 15, -16, 0.7, inkTone);
    for (let i = 0; i < 3; i++) {
      m.next();
      for (let j = 0; j < 9; j++) m.slab(-14 + i * 10 + j * 0.5, -15 + j, 9 - j, 1, ["#ffce65", "#ff9a99", "#85c8ba"][i], { corner: 0, round: 0.4 });
    }
  },
  open(m) {
    m.slab(-14, -20, 29, 20, "#c98468", { corner: 0, round: 0.3 }).next().slab(-16, -25, 33, 6, "#3b3644").dot(-8, -23, 17, 2, solid("#ffce65"));
    m.next().slab(-11, -13, 11, 13, "#7d4a3c", { corner: 0 }).dot(-9, -11, 7, 6, solid("#ffdf8a")).next().slab(3, -13, 10, 8, "#ffdf8a", { corner: 0, gloss: 1 });
  },
  cafe0: (m) => m.ball(0, -4, 12, 5, "#d9924a", { gloss: 1 }).next().ball(-6, -6, 5, 5, "#e0a05a", { tilt: 0.4 }).next().ball(6, -6, 5, 5, "#e0a05a", { tilt: -0.4 }).next().ball(0, -8, 5, 5.4, "#eab56c", { gloss: 1 }),
  cafe1: (m) => upgradeModels.shop4(m),
  cafe2: (m) => upgradeModels.shop7(m),
  cafe3: (m) => m.slab(-14, -8, 29, 8, "#c98350").next().slab(-16, -13, 33, 6, "#d07a48", { gloss: 1 }),
  cafe4: (m) => bottle(bottle(bottle(m, -9, "#e8726a"), 0, "#f0b93a"), 9, "#8fc46a"),
  cafe5: (m) => m.slab(-15, -17, 31, 16, "#d99a3c", { gloss: 1, round: 0.4 }).dot(-9, -12, 19, 2, solid("#fffbe0")).dot(-9, -8, 13, 2, solid("#fffbe0")),
  decor0: (m) => cookieModel(m),
  decor1: (m) => (burrito(m, 1, -14, 2), burrito(m, -2, -5, 2)),
  decor2(m) {
    m.limb(0, -8, 1.4, 0, -16, 1.2, "#8a6244");
    for (let i = 0; i < 11; i++) m.ball(Math.sin(i * 2.4) * 8, -18 + Math.cos(i * 2.4) * 5, 4.4, 3.4, ["#4d8550", "#639d58", "#86b963"][i % 3], { tilt: i });
    m.next().slab(-6, -9, 13, 9, "#cbb08a", { corner: 2, round: 0.9 });
  },
  decor3: (m) => m.ball(0, -12, 13, 12, "#1f1c25", { gloss: 1 }).next().ball(0, -12, 4.4, 4, "#e2504a").dot(0, -12, 1, 1, dark),
  decor4(m) {
    for (let i = 0; i < 6; i++) m.next().slab(-15 + i * 5, -20, 4, 17, ["#c08a56", "#b07a4a", "#cf9a64"][i % 3], { corner: 0, round: 0.5 });
  },
  decor5(m) {
    for (const k of [-10, 9]) m.limb(k, -3, 1.2, k, 0, 1.1, "#8a5f35");
    m.next().slab(-11, -25, 23, 20, "#5f7f58", { corner: 5, round: 0.8, gloss: 1 }).next().slab(-15, -15, 7, 12, "#6d8f64", { corner: 3 }).slab(9, -15, 7, 12, "#6d8f64", { corner: 3 }).next().slab(-5, -18, 11, 10, "#e6a24c", { corner: 3, round: 0.8 });
  },
  decor6(m) {
    m.slab(-15, -23, 31, 23, "#f0dcb8", { corner: 1, round: 0.2 }).next().ball(2, -14, 6, 6, "#f0a860").next().ball(-8, -1, 14, 9, "#9db287", { floor: 0 }).next().ball(9, 0, 13, 8, "#6f8f68", { floor: 0 });
  },
  decor7(m) {
    m.limb(0, -27, 0.7, 0, -20, 0.7, inkTone).next().ball(0, -8, 3, 3, "#ffe9a0").next().ball(0, -8, 14, 12, "#d9ae72", { floor: -9 });
    for (let j = -17; j < -9; j += 2) for (let i = -11; i < 12; i += 3) if (Math.abs(i) < 26 + j) m.dot(i, j, 1, 1, solid("#a97b45"));
  },
  decor8(m) {
    for (const k of [-13, 12]) m.limb(k, -12, 1.2, k + (k < 0 ? -1 : 1), 0, 1.1, "#33383d");
    m.next().slab(-16, -16, 33, 5, "#b9824e", { corner: 1, gloss: 1 }).next().slab(-10, -21, 6, 5, "#fff6e6", { corner: 1 }).next().slab(4, -22, 6, 6, "#cfe3e4", { corner: 1 }).next().ball(7, -25, 3, 2.6, "#ff9a99");
  },
  decor9(m) {
    const lit = "#ff9fc4";
    for (const [a, b, X, Y] of [[-9, -14, 7, -14], [-9, -14, -6, -2], [-6, -2, 4, -2], [4, -2, 7, -14], [7, -12, 12, -10], [12, -10, 6, -6]]) m.limb(a, b, 0.9, X, Y, 0.9, lit, { gloss: 1 });
    for (const k of [-4, 2]) m.limb(k, -18, 0.8, k + 1, -24, 0.8, "#a9f0e4");
  },
  // A finger resting in a golden ring
  grip(m) {
    for (let i = 0; i < 16; i++) m.ball(Math.cos((i / 16) * tau) * 13, -12 + Math.sin((i / 16) * tau) * 12, 1.8, 1.8, "#ffce65", { gloss: 1 });
    m.next().slab(-3, -15, 7, 15, "#ffd4b8", { corner: 3, round: 0.9, gloss: 1 }).next().slab(-7, -5, 15, 8, "#ffd4b8", { corner: 3, round: 0.9 }).dot(-1, -14, 3, 3, solid("#fff0e4"));
  },
  rank: (m) => iconModels.star(m, "#ffc93c"),
  shop1(m) {
    for (let i = 0; i < 22; i++) m.ball(-14 + (i % 11) * 2.8, -12 + Math.sin(i * 2.2) * 2.4 + (((i % 11) - 5) ** 2) * -0.25, 3, 2.6, leafy[i % 3], { tilt: i });
    for (let i = 0; i < 5; i++) bloom(m, -12 + i * 6, -11 - (i - 2) ** 2 * 1.2, ["#ff9a99", "#fff4d8", "#ffce65"][i % 3], 1);
  },
  shop10: (m) => {
    for (const [x, y, t] of [[-7, -15, "#ff9a78"], [7, -10, "#ffce65"]]) m.next().ball(x, y, 6.5, 7, t, { gloss: 1 }).dot(x - 6, y, 13, 1, ramp(t)[2]).dot(x - 5, y - 4, 11, 1, ramp(t)[2]).dot(x - 5, y + 4, 11, 1, ramp(t)[2]).next().slab(x - 3, y - 8, 7, 2, inkTone).slab(x - 3, y + 7, 7, 2, inkTone);
  },
  shop11: (m) => upgradeModels.cafe5(m),
  // Up on the roof
  terrace: (m) => { m.slab(-15, -6, 31, 6, roofWood, { corner: 0 }); for (let i = 0; i < 4; i++) m.dot(-14 + i * 8, -6, 1, 6, solid("#8a5f48")); for (const x of [-13, 13]) m.next().limb(x, -6, 1.1, x, -25, 1.1, "#8a5f48"); m.next().slab(-15, -14, 31, 2, "#e0b088", { corner: 0 }); for (let i = 0; i < 6; i++) m.dot(-12 + i * 5, -12, 1, 6, solid("#8d8290")); for (let i = 0; i < 5; i++) m.next().ball(-9 + i * 4.6, -23 + (i % 4 ? 2.5 : 1), 1.8, 1.8, "#ffdf8a", { gloss: 1 }); },
  roof0: (m) => { for (let i = 0; i < 12; i++) m.limb(-16 + i * 2.7, -20 + Math.sin((i / 12) * Math.PI) * 8, 0.5, -13.3 + i * 2.7, -20 + Math.sin(((i + 1) / 12) * Math.PI) * 8, 0.5, "#3b2c38"); for (let i = 0; i < 5; i++) m.next().ball(-12 + i * 6, -14 + Math.sin(((i + 0.7) / 5) * Math.PI) * 7, 2.8, 3.2, "#ffdf8a", { gloss: 1 }); },
  roof1: (m) => { for (let i = 0; i < 16; i++) m.ball(-13 + ((i * 7) % 27), -10 - ((i * 5) % 7), 3.6, 3, leafy[i % 3], { tilt: i }); for (const [x, y, t] of [[-10, -17, "#ff7f9c"], [-1, -20, "#fff4d8"], [9, -16, "#ffce65"]]) bloom(m, x, y, t, 1.3); m.next().slab(-15, -8, 31, 8, "#a8683f", { corner: 1 }); },
  roof2: (m) => { const t = townCloth[save.place] || "#f0a08a"; for (let i = 0; i < 30; i++) m.slab(-15 + i, -24 + i * 0.35, 1, Math.max(1, 20 - i * 0.66), Math.floor(i / 5) % 2 ? "#fff6e6" : t, { corner: 0, round: 0.3 }); m.next().limb(-15, 0, 1.2, -15, -26, 1.2, "#8a5f48").limb(15, 0, 1.2, 15, -15, 1.2, "#8a5f48"); },
  roof3: (m) => { for (let i = 0; i < 7; i++) m.ball(-12 + i * 4, -4, 3.4, 3.6, i % 2 ? "#9a94a2" : "#837d8c"); m.next().ball(0, -12, 6, 8, "#ff7a3c").next().ball(0, -11, 4, 6, "#ffbe4a").next().ball(0, -9, 2, 4, "#fff0a0"); },
  roof4: (m) => { m.limb(0, -8, 1.4, 0, -16, 1.2, "#8a6244").next(); for (let i = 0; i < 11; i++) m.ball(Math.cos(i * 2.4) * (3 + (i % 4) * 2), -19 + Math.sin(i * 2.4) * (3 + (i % 4) * 1.5), 3.8, 3.2, leafy[i % 3], { tilt: i }); m.next().slab(-6, -9, 13, 9, "#cbb08a", { corner: 2, round: 0.9 }); },
  roof5: (m) => { const t = townCloth[save.place] || "#e88f6a"; m.slab(-15, -19, 31, 12, "#b98a5a", { corner: 4 }).next().slab(-12, -17, 12, 9, "#fff4e2", { corner: 3 }).slab(1, -17, 12, 9, "#fff4e2", { corner: 3 }).next().slab(-5, -16, 8, 8, t, { corner: 2 }).next().slab(-16, -9, 33, 6, "#f6e6cc", { corner: 2 }).next().slab(-15, -3, 31, 3, "#96693f", { corner: 0 }); },
  roof6: (m) => { for (const k of [-7, 0, 7]) m.limb(0, -13, 1, k, 0, 0.9, "#8a5f48"); m.next().limb(-10, -12, 2.4, 3, -18, 3, "#e9e4f0", { gloss: 1 }).next().limb(3, -18, 3.4, 10, -22, 4, "#c98a3c", { gloss: 1 }).dot(11, -25, 2, 4, solid("#a8e4ff")); },
  roof7: (m) => { m.slab(-16, -18, 33, 1, "#3b3240").slab(-16, -4, 33, 1, "#3b3240"); for (const [a, b, w, h] of [[-13, -17, 11, 3], [-13, -17, 3, 13], [-5, -17, 3, 13], [-13, -7, 11, 3], [5, -17, 8, 3], [7, -17, 3, 13], [5, -7, 8, 3]]) m.next().slab(a, b, w, h, "#ffd06a", { corner: 0, gloss: 1 }); },
};
function upgradePicture(id) {
  if (id === "kettle") return machinePicture("kettle");
  if (id === "staff") return crewPicture(Math.min(save.staff, crew.length - 1));
  if (id.startsWith("local")) return localPicture(+id.slice(5));
  if (id.startsWith("recipe")) return drinkPicture(+id.slice(6));
  const k = id === "shop" ? "shop" + save.shop : id === "cafe" ? "cafe" + save.cafe : ["decor", "roof"].includes(id) ? id + save[id] : id,
    area = k === "rank" ? [-9, -9, 18, 18] : [-18, -29, 37, 33];
  return picture("up" + k, area, upgradeModels[k]);
}
const drinkPicture = (i) => picture("drink" + i, [-11, -23, 23, 26], (m) => drinkModel(m, stations[i][1]));
