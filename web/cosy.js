// Small sweet things: Kade's flowers, Lulu running after her, and lights out at home.

// ---- Flowers. Every other day or so Kade brings a bunch to the stand. They stand
// on the counter until the day after, when they start to droop, then they're gone.
const bunches = [
  ["#ff8fa3", "#ffc2cc", "#e2566c"],
  ["#ffc93c", "#ffb02e", "#ffe08a"],
  ["#e2504a", "#fff4dc", "#ff8f86"],
  ["#b79be8", "#fff8ea", "#8fb6ee"],
];
const flowerLines = ["These are for you, beautiful.", "Saw these. Thought of you.", "Flowers for my favorite barista.", "They’re pretty. You’re prettier.", "No reason. Just because."];
const dayNumber = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
// How many days old the bunch on the counter is
const flowerAge = () => (save.flowers.day ? dayNumber() - save.flowers.day : 1e9);
const flowersOut = () => flowerAge() >= 0 && flowerAge() < 2;
// Not in the first minute, and only from a Kade she has already met.
const flowersDue = () =>
  flowerAge() !== 0 && (!!noteToday() || (save.visits[3] > 0 && guestClock > 50 && stat("kinds") > 1 && (!save.flowers.day || flowerAge() >= 2)));
function bunch(m, x, y, kind, droop = 0) {
  const tones = bunches[kind % bunches.length],
    heads = [[-4.6, -9], [4.6, -9.4], [0, -13], [-2.4, -6.6], [2.8, -6.4]];
  for (const [a, b] of heads) m.limb(x, y, 0.8, x + a * (1 + droop * 0.25), y + b + droop * 3, 0.8, "#5a9150");
  heads.forEach(([a, b], i) => {
    const hx = x + a * (1 + droop * 0.25), hy = y + b + droop * 3, tone = tones[i % 3];
    m.next().ball(hx, hy, 2.9, 2.7, tone, { gloss: 1 });
    m.dot(hx - 0.5, hy - 0.5, 1, 1, solid(kind === 1 ? "#7a4a2f" : "#ffe9a0"));
  });
}
// In his hand, wrapped in paper: stems below, leaves round the rim, blooms on top
function wrapped(m, x, y, kind, lean) {
  const tones = bunches[kind % bunches.length];
  m.next().limb(x, y + 1, 1.2, x - lean * 1.4, y + 6, 0.9, "#5a9150");
  m.next();
  for (const [a, b] of [[-6.4, -6], [6.4, -6], [-3, -11], [4, -11]]) m.ball(x + a + lean, y + b, 2.2, 1.7, "#6aa85a");
  m.next();
  for (let i = 0; i < 8; i++) m.slab(x - 5.4 + i * 0.6 + lean * (1 - i / 8), y - 6 + i, 11.6 - i * 1.2, 1, i === 5 ? "#e2566c" : "#e9cfa4", { corner: 0, round: 0.7 });
  [[-4, -7], [4, -7], [0, -11.4], [-3.4, -11], [3.6, -10.8], [0, -7.4]].forEach(([a, b], i) => {
    m.next().ball(x + a + lean, y + b, 2.7, 2.5, tones[i % 3], { gloss: 1 });
    m.dot(x + a + lean - 0.5, y + b - 0.5, 1, 1, solid(kind === 1 ? "#7a4a2f" : "#ffe9a0"));
  });
}
// Beside her dripper while there's room on the counter. Later on they go on top of
// the poster stand or the pastry case, so they never hide a machine or a face.
const vaseSpot = () => (inside() ? (save.cafe >= 1 ? [-77, barBase - 23] : [39, barFront]) : racked().length || save.staff ? [85, 139] : [-46, barBase + 1]);
function vase() {
  if (!flowersOut()) return;
  const [x, y] = vaseSpot(),
    old = flowerAge(),
    kind = save.flowers.kind;
  setDown(x, y, 7);
  stamp("vase" + kind + old, x, y + hopOf("vase", 2), [-9, -27, 19, 30], (m) => {
    bunch(m, 0, -8, kind, old);
    m.next().slab(-3, -9, 7, 9, "#8fc0d8", { corner: 2, gloss: 1, round: 0.8 }).dot(-3, -7, 7, 1, solid("#e2566c"));
  });
}
function giveFlowers(person) {
  save.flowers = { day: dayNumber(), kind: person.flowers - 1 };
  person.flowers = 0;
  const [x, y] = vaseSpot(),
    tones = bunches[save.flowers.kind];
  lastCheer = performance.now();
  nudge("vase");
  if (home || menu || panel) return;
  // Hearts rise from the counter, clear of what he's saying.
  hearts(x, y - 26, 3);
  flutter("petal", tones, x, y - 16, 4);
  sfx.touch("sweet");
}

// ---- Lulu won't be left behind. Whenever the view slides over, she comes running
// in after it.
const chase = { on: false, view: true, x: 0, y: 0, wait: 0 };
function luluFollows(there, way) {
  Object.assign(chase, { on: true, view: there, x: -way * (W / 2 + 16), y: there === true ? 268 : there === "road" ? 300 : there ? 244 : 232, wait: 0.34 });
  lulu.stride = 0;
  if (there !== true) Object.assign(lulu, { inBed: false, tired: false, mood: "sit" });
}
// Runs her towards a spot. True while she is still on her way.
function running([tx, ty], dt) {
  if (!chase.on || chase.view !== home) return false;
  if ((chase.wait -= dt) > 0) return true;
  const d = tx - chase.x,
    go = Math.min(Math.abs(d), dt * 74);
  lulu.face = d > 0 ? 1 : -1;
  chase.x += Math.sign(d) * go;
  lulu.stride += go / 19;
  // The last few steps are a jump up to wherever she sits.
  if (Math.abs(d) < 18) chase.y += (ty - chase.y) * Math.min(1, dt * 9);
  if (Math.abs(tx - chase.x) > 0.5) return true;
  chase.on = false;
  lulu.hop = 0.9;
  return false;
}

// ---- Lights out. Tap the lamp, or the lights under the fan, and everyone drifts
// off. Late at night they are already asleep when she looks in.
let dimAt = -1e9,
  stirAt = -1e9;
const lateNow = () => new Date().getHours() >= 22 || new Date().getHours() < 6;
const dozing = () => home === true && !lampOn && performance.now() - dimAt > 2600;
const yawning = () => home === true && !lampOn && !dozing();
const sleepyLines = ["Shh. She just fell asleep.", "Five more minutes...", "Mmf. Night, beautiful.", "Lulu is snoring again.", "Is it morning? No? Good."];
function setLights(on) {
  if (lampOn === on) return;
  lampOn = on;
  dimAt = performance.now();
  stirAt = -1e9;
  if (kadeSays) kadeSays.until = 0;
  if (on) waveAt = kadeWave = dimAt;
}
const sleepPose = (side, f, awake) => ({
  ...rest, sit: 2, eyes: awake ? "open" : "shut", mouth: "smile", tip: side * 1.3, turn: side * 0.3, head: [0, 0, 0, 1, 1, 1, 1, 0][f],
  handL: [-5, -9], handR: [5, -9],
});
const yawnPose = (f) => ({ ...rest, sit: 2, eyes: "shut", mouth: "open", handL: [-6, -10], handR: [4, -23], head: f > 3 ? -1 : 0 });
// One blanket over everybody's lap, rising a little with their breath
function blanket(s) {
  const y = seatY(2),
    from = kekeSeat() - 13,
    to = (kadeHome ? kadeSeat() : kekeSeat()) + 13,
    up = Math.sin(s * 1.3) > 0 ? 1 : 0;
  stamp(["blanket", kadeHome, up].join(), 0, y, [from - 3, -16, to - from + 7, 20], (m) => {
    m.slab(from, -9 - up, to - from + 1, 11 + up, "#8a6fb8", { corner: 2, round: 0.6 });
    // Knees under it
    for (const k of kadeHome ? [kekeSeat(), kadeSeat()] : [kekeSeat()]) m.ball(k - 6, -7 - up, 6.5, 3.6, "#8a6fb8").ball(k + 6, -7 - up, 6.5, 3.6, "#8a6fb8");
    for (let x = from + 3; x < to - 2; x += 6) for (let k = 0; k < 2; k++) m.dot(x + (k % 2) * 3, -6 + k * 4 - up, 2, 1, solid("#c9b3ea"));
    m.dot(from + 3, -9 - up, to - from - 5, 1, solid("#e6d9f8"));
  });
}
function snores(s, x, y, shift) {
  const k = (s * 0.32 + shift) % 1;
  c.globalAlpha = Math.sin(k * Math.PI) * 0.9;
  lettering("z", Math.round(x + k * 7), Math.round(y - k * 15), cream, ink);
  c.globalAlpha = 1;
}
// Stick-on stars across the ceiling, which only show in the dark
function ceilingStars(s) {
  const show = Math.min(1, (performance.now() - dimAt) / 1800);
  for (let i = 0; i < 26; i++) {
    const x = ((i * 67) % (W - 8)) - W / 2 + 4,
      y = 5 + ((i * 37) % 54);
    c.globalAlpha = show * (0.45 + 0.4 * Math.sin(s * 0.9 + i * 2.1));
    r(x, y, 1, 1, "#eaffc8");
    if (i % 4 === 0) {
      r(x - 1, y, 3, 1, "#d6f5a8");
      r(x, y - 1, 1, 3, "#d6f5a8");
    }
  }
  c.globalAlpha = 1;
}
