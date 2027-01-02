// Keke, Lulu and everyone who comes for coffee. Poses are numbers fed to one
// skeleton, so walking, pouring, sipping and waving all share it.
const dark = solid("#3a2230"),
  glint = solid("#ffffff"),
  tau = Math.PI * 2;

// Extra looks that data.js doesn't need to know about: hair, outfit, second colour.
const looks = [
  ["waves", "flowy"], ["none", "henley"], ["curls", "coat"], ["wavy", "knit"], ["medium", "tee"],
  ["waves", "dress"], ["swept", "shirt"], ["bob", "track"], ["wolf", "scrubs"], ["beard", "coat"],
  ["long", "tee"], ["beard", "coat"], ["buns", "robe"], ["short", "robe"], ["sage", "robe"],
  ["braids", "coat"], ["bigbeard", "tee"], ["long", "dress"], ["short", "suit"], ["none", "suit"], ["none", "metal"],
  ["short", "cardigan"], ["curly", "polo"], ["medium", "dress"], ["medium", "hoodie"], ["waves", "cardigan"], ["short", "flannel"], ["none", "flannel"], ["short", "puffer"], ["mullet", "thrift"],
  ["bobwave", "knit"], ["medium", "cardigan"], ["short", "flannel"], ["waves", "xmas"], ["short", "polo"], ["none", "hoodie"], ["medium", "jacket"],
  ["mullet", "flannel"], ["long", "flowy"], ["long", "thrift"], ["short", "tee"], ["medium", "cardigan"], ["bob", "cardigan"],
  ["none", "shirt"], ["long", "cardigan"],
  ["curly", "plain"], ["pony", "knit"], ["wavy", "plain"], ["swept", "polo"], ["short", "shirt"], ["short", "track"], ["short", "camo"],
];

// Keke's own people. tall: taller or shorter by this much. build: broader.
// slim: narrower. pace: how fast they walk. cane, camera: what they carry.
const friendLooks = {
  0: { tall: 3, jaw: true, lashes: true },
  1: { tall: -3, stubble: "#a3958f", brow: "#75655f", aged: true },
  2: { build: true, silver: "#f4ead2", brow: "#a98f62", aged: true },
  3: { beard: "#c9803f", fullBeard: true, eyes: "#4f9fe0" },
  4: { glasses: true, rim: "#c4dde8" },
  5: {},
  6: { tall: -4, slim: 0.9, pace: 1.35, silver: "#eceaea", brow: "#8d8686", hoops: true, lashes: true, bare: true, aged: true },
  7: { tall: -3, pace: 1.15 },
  8: { tall: 2, dorito: true },
  21: { tall: -1, glasses: true, rim: "#8a6f9c", cane: true, pace: 0.6 },
  22: { glasses: true, rim: "#a3a8b0", stubble: "#b98a68" },
  23: {},
  24: { tall: -3, streak: "#ffeeb0", slim: 0.5, pace: 1.1 },
  25: { glasses: true, rim: "#7a4a2c" },
  26: { glasses: true, rim: "#e6ac2c", stubble: "#a97a5c", camera: true },
  27: { beard: "#77747a", pepper: "#d9d6d8", build: true, bionic: true, brow: "#6b686e" },
  28: { tall: 5 },
  29: { tall: 2, slim: 1.5, lanky: true, lad: true, pace: 1.05, neckphones: true, brow: "#4a2e1c", blush: "#f0b08e" },
  30: { tall: -6, slim: 1, pace: 1.1, lashes: true },
  31: { tall: -2, build: true, wide: 1.8, glasses: true, rim: "#a8546a", silver: "#f6e8c4", brow: "#a98f62", aged: true, wave: true, pace: 0.8 },
  32: { build: true, wide: 0.8, brow: "#7d7a7e", aged: true, stubble: "#b9a79c", pace: 0.8 },
  33: { lashes: true },
  34: { tall: 1, glasses: true, rim: "#2f2b36" },
  35: { build: true, wide: 1.6, glasses: true, rim: "#3f3a44", stubble: "#6a4a36", thinning: "#6a4a36", brow: "#5a3e2c" },
  36: { tall: 2, slim: 0.4, stern: true, brow: "#a98a4c", pace: 0.95 },
  37: { beard: "#241e24", fullBeard: true, poof: true },
  38: { slim: 1.2, lashes: true, lanky: true },
  39: { nosering: true, frizz: true, pace: 1.3, lashes: true },
  40: { stubble: "#4b3a34", sticks: true },
  41: { tall: -4, slim: 0.6, lashes: true },
  42: { tall: 1, slim: 2.2, lanky: true, aged: true, brow: "#6a4a34", lashes: true, pace: 0.8 },
  43: { tall: 4, build: true, wide: 1.7, sides: "#dedad6", glasses: true, rim: "#a39a94", tint: "#7d6a66", brow: "#cfc8c2", aged: true, undershirt: true, pen: true, warm: true, pants: "#39405c", shoes: "#3b3540", pace: 0.85 },
  44: { tall: -1, glasses: true, rim: "#7d3f52", silver: "#cfccd2", brow: "#7f7a80", lashes: true },
  45: { beard: "#573620", fullBeard: true, bushy: true, build: true, bare: true, pants: "#46618f", shoes: "#8a5a34" },
  46: { tall: -4, slim: 1.6, lashes: true, pace: 1.1, pants: "#5a6f96", shoes: "#f4efe6" },
  47: { stache: "#1f1b22", stubble: "#4a3c3a", pants: "#26242c", shoes: "#1d1b22" },
  48: { tall: 2, dorito: true, bare: true, stache: "#5a3822", silver: "#9a6a46", pace: 1.2 },
  49: { tall: 6, goatee: "#2a2329", stubble: "#6b5349" },
  50: { cap: ["#39465c", "#2c3648", "#eef1f4"], earpiece: true, stubble: "#b08a68", pants: "#4a5a7c", shoes: "#f2f2f0" },
  51: { cap: ["#6d7a49", "#4d5835", "#3f472c"], shorts: true, flip: "#3a3f4a", bare: true, pants: "#b59f74" },
};
const paceOf = (id) => friendLooks[id]?.pace || 1;
// Who walks in with whom.
const couples = {};
for (const [a, b] of [[25, 26], [22, 23], [31, 32], [33, 34], [35, 36], [37, 38], [39, 40], [30, 41], [6, 43], [27, 44]]) (couples[a] = b), (couples[b] = a);
const isFriend = (id) => id in friendLooks;

// pose: turn -1..1 (left..right), feet and hands as [x, y], bob and head for
// breathing, tip for leaning, sway for loose hair. back shows them from behind.
const rest = { turn: 0, bob: 0, head: 0, squash: 0, sway: 0, footL: [-4, 0, 0], footR: [4, 0, 0], handL: [-9.5, -11], handR: [9.5, -11], eyes: "open", mouth: "smile", tip: 0 };
// A foot stays planted for half the cycle, sliding back exactly as fast as the
// body moves on, then swings through: heel up, knee through, toe up.
function footfall(u, reach) {
  u -= Math.floor(u);
  if (u < 0.5) return [reach * (1 - 4 * u), 0, 0];
  const v = (u - 0.5) * 2,
    ease = v * v * (3 - 2 * v);
  return [reach * (2 * ease - 1), -Math.sin(v * Math.PI) * 3.6, v < 0.55 ? 1.4 * (1 - v) : -1.2];
}
function walkPose(k, way = -1, { turn = 0.8, facing = "side", reach = 5 } = {}) {
  const l = footfall(k, reach),
    r0 = footfall(k + 0.5, reach),
    swing = Math.cos(k * tau),
    bounce = -1 + Math.cos(2 * k * tau),
    common = { ...rest, bob: bounce, sway: Math.sin(2 * k * tau) * 0.8 };
  if (facing === "side") {
    const hand = (side, sw) => [side * 1.6 + way * sw * 7.4, -13 - Math.max(0, sw) * 2.4 - Math.abs(sw) * 0.6];
    return {
      ...common,
      turn: way * turn,
      tip: way * 0.7,
      sway: -way * (0.8 + Math.abs(swing) * 0.9),
      footL: [way * l[0], l[1], l[2]],
      footR: [way * r0[0], r0[1], r0[2]],
      handL: hand(-1, -swing),
      handR: hand(1, swing),
    };
  }
  // Towards or away from us the feet mostly rise and fall.
  const near = facing === "front" ? 1 : -1,
    foot = (side, f) => [side * 3.8, (f[0] / reach) * 1.4 * near + f[1] * 0.8, 0];
  return {
    ...common,
    back: facing === "back",
    tip: swing * 0.5,
    footL: foot(-1, l),
    footR: foot(1, r0),
    handL: [-10 + Math.max(0, -swing) * 2, -11.4 - near * swing * -1.6],
    handR: [10 - Math.max(0, swing) * 2, -11.4 - near * swing * 1.6],
  };
}
// Breathing: the body settles first and the head follows a beat later.
function idlePose(k) {
  const f = Math.floor((k - Math.floor(k)) * 8);
  const low = f > 2 && f < 7 ? 1 : 0;
  return { ...rest, bob: low, head: f === 3 ? -1 : f === 7 ? 1 : 0, sway: [0, 0.5, 0.5, 0, 0, -0.5, -0.5, 0][f], handL: [-9.8, -11], handR: [9.8, -11] };
}
// Halfway between two poses, so nobody snaps from one to the next.
function blendPose(a, b, k) {
  const out = { ...b };
  for (const [name, to] of Object.entries(b)) {
    const from = a[name];
    if (typeof to === "number" && typeof from === "number") out[name] = from + (to - from) * k;
    else if (Array.isArray(to) && Array.isArray(from)) out[name] = to.map((n, i) => (from[i] ?? n) + (n - (from[i] ?? n)) * k);
    else if (k < 0.5 && from !== undefined) out[name] = from;
  }
  return out;
}

function figure(m, look, pose) {
  const { hair, skin, top, trim, pants, style, outfit, extra } = look,
    p = { ...rest, ...pose },
    t = p.turn,
    side = t < 0 ? -1 : 1,
    open = 1 - Math.abs(t) * 0.78,
    profile = Math.abs(t) >= 0.6,
    slim = look.slim || 0;
  // sit 1: on an edge, thighs towards us and lower legs hanging down in front.
  // sit 2: cross-legged. Either way the hips stay put and the legs fold.
  const tall = p.sit ? 0 : look.tall || 0,
    // Whole pixels only: in between, the shading on every curl would boil.
    by = Math.round(p.bob) - tall,
    hx = Math.round((p.tip * 2 + t * 1.2) * 2) / 2,
    hy = by - 36 + Math.round(p.head);
  const metalBody = outfit === "metal";
  const long = ["dress", "robe"].includes(outfit),
    bare = look.bare || ["scrubs", "thrift"].includes(outfit),
    sleeve = outfit === "overalls" ? trim : top;
  // Turning left brings the right shoulder nearer to us, and the other way round.
  const far = side;
  const leg = (k) => {
    const [x, y, pitch = 0] = k < 0 ? p.footL : p.footR;
    if (p.sit === 2) return void m.next().limb(k * 4, by - 10, 3.6, k * 10.5, by - 6.4, 3.3, pants).next().limb(k * 10, by - 5.4, 3, k * 1, by - 3.6, 2.6, pants).ball(-k * 2.4, by - 3, 2.6, 2, look.shoes);
    if (p.sit === 1 && p.deep) {
      // Sitting back in something deep: thighs come towards us, knees over the edge,
      // shins fall away into the shade and the feet stand on the floor.
      m.next().limb(x - k * 0.4, by - 4, 2.7, x, y - 3, 2.2, shade(pants, 2));
      m.next().limb(k * 3.8, by - 12.5, 4, k * 6.4, by - 7.4, 4.3, pants, { level: 4 }).ball(k * 6.4, by - 7, 4.4, 3.8, pants, { gloss: 1 });
      return void m.next().ball(x + k * 0.8, y - 1.6, 3.4, 2.3, look.shoes, { gloss: 1 });
    }
    if (p.sit) m.next().limb(k * 4.2, by - 11, 3.8, k * 5.4, by - 7.6, 3.7, pants, { level: 4 }).next().limb(k * 5.4, by - 6.4, 3, x, y - 3, 2.4, pants);
    else if (look.bionic) {
      // One leg of his own, and one of polished steel with a dark foot.
      if (k < 0) m.next().reach(k * 3.4 * open, by - 13, x, y - 3, 6, profile ? -side * 0.7 : 0.12, 3, 2.5, pants);
      else {
        const lift = y - 3;
        m.next().limb(k * 3.4 * open, by - 13, 1.7, x, lift, 1.2, "#cfdae6", { gloss: 1 }).next().ball(x, lift - 2.4, 2.2, 1.5, "#58637a", { gloss: 1 }).dot(x - 0.5, lift - 3, 1, 1, solid("#7fe8ff")).dot(x - 1, lift + 0.4, 3, 1, solid("#58637a"));
        return void m.next().limb(x - (profile ? side * 0.8 : 0.4), y - 1.3, 1.5, x + (profile ? side * 2.4 : 1.2), y - 1.2, 1.4, "#58637a", { gloss: 1 });
      }
    } else if (look.shorts) {
      const hip = k * 3.4 * open;
      m.next().reach(hip, by - 13, x, y - 3, 6 + tall * 0.5, profile ? -side * 0.7 : -k * 0.12, 2.5, 2, skin);
      m.next().limb(hip, by - 13, 3.4, hip + (x - hip) * 0.5 + (profile ? side * 0.8 : 0), by - 13 + (y + 10 - by) * 0.52, 3.3, pants);
    } else m.next().reach(k * 3.4 * open, by - 13, x, y - 3, 6 + tall * 0.5, profile ? -side * 0.7 : -k * 0.12, look.dorito || look.lanky ? 2.4 : 3, look.dorito || look.lanky ? 1.9 : 2.5, pants);
    if (look.flip) {
      // Bare feet on a thin sole, and the strap
      if (profile) m.next().limb(x - side * 0.8, y - 2.4, 1.6, x + side * 2.4, y - 2, 1.4, skin).dot(Math.min(x - side * 2, x + side * 3), y - 1, 6, 1, solid(look.flip)).dot(x + side, y - 3, 1, 2, solid(look.flip));
      else m.next().limb(x - k * 0.2, y - 2.4, 1.8, x + k * 0.8, y - 2, 1.8, skin).dot(x - 2, y - 1, 5, 1, solid(look.flip)).dot(x - 1, y - 3, 1, 1, solid(look.flip)).dot(x + 1, y - 3, 1, 1, solid(look.flip));
    } else if (profile) m.limb(x - side * 0.8, y - 1.8 - Math.max(0, pitch), 2.2, x + side * 2.2, y - 1.5 + Math.min(0, pitch), 2.1, look.shoes);
    else m.limb(x - k * 0.2, y - 1.8, 2.3, x + k * 0.8, y - 1.5, 2.2, look.shoes);
    // Jeans are turned up once at the ankle.
    if (jeans && !p.sit && !profile) m.dot(x - 2, y - 5, 4, 1, ramp(pants)[4]);
  };
  const arm = (k) => {
    const goal = k < 0 ? p.handL : p.handR,
      len = look.build ? 6.3 : 5.9,
      sx = k * (look.dorito ? 10.6 : look.build ? 8 + (look.wide || 0) * 0.5 : 6.4 - slim) * open,
      sy = by - 22.5;
    // Hands never stretch further than the arm.
    const dx = goal[0] - sx,
      dy = goal[1] + by - sy,
      d = Math.max(0.01, Math.hypot(dx, dy)),
      fit = Math.min(1, (len * 2 + 0.8) / d),
      X = sx + dx * fit,
      Y = sy + dy * fit;
    // Of the two ways an elbow could go, take the one a person's would: down and
    // out when they face us, down and behind them when they are side-on.
    const want = profile ? -side : k,
      bend = (-dy / d) * want + (dx / d) * 0.9 >= 0 ? 1 : -1;
    const thick = look.dorito ? 3.4 : 3 - slim * 0.5,
      woven = cloth && sleeve === top ? { weave: cloth } : undefined;
    if (!bare) return void m.next().reach(sx, sy, X, Y, len, bend * 0.9, thick, outfit === "flowy" || outfit === "puffer" ? 3.7 : 2.4 - slim * 0.2, sleeve, woven).ball(X, Y, 2.5, 2.4, skin);
    // Sleeves that stop at the elbow: the same arm, in two pieces.
    const gone = Math.hypot(X - sx, Y - sy) || 0.01,
      half = Math.min(gone / 2, len - 0.01),
      out = Math.sqrt(len * len - half * half) * bend * 0.9,
      ex = (sx + X) / 2 - ((Y - sy) / gone) * out,
      ey = (sy + Y) / 2 + ((X - sx) / gone) * out,
      along = (q) => [Math.round(ex + (X - ex) * q), Math.round(ey + (Y - ey) * q)];
    m.next().limb(sx, sy, thick * 0.8, ex, ey, thick * 0.84, skin).limb(ex, ey, thick * 0.84, X, Y, thick * 0.74, skin).ball(X, Y, 2.5, 2.4, skin);
    m.next().limb(sx, sy, thick, sx + (ex - sx) * 0.62, sy + (ey - sy) * 0.62, thick + 0.2, sleeve, woven);
    if (style !== "keke" || p.back) return;
    const [ax, ay] = along(0.45), [bx, by3] = along(1);
    if (k < 0) {
      // A little bus on the forearm, and a swallow on the hand
      m.dot(ax - 1, ay - 1, 3, 1, solid("#f3e6cf")).dot(ax - 1, ay, 3, 1, solid("#3f8f86")).dot(ax - 1, ay + 1, 1, 1, solid("#4a3a40")).dot(ax + 1, ay + 1, 1, 1, solid("#4a3a40"));
      m.dot(bx - 1, by3 - 1, 1, 1, solid("#4b4658")).dot(bx + 1, by3 - 1, 1, 1, solid("#4b4658")).dot(bx, by3, 1, 2, solid("#4b4658"));
    } else m.dot(ax - 1, ay - 1, 3, 1, solid("#d2493f")).dot(ax, ay - 1, 1, 1, solid("#fff1e4")).dot(ax, ay, 1, 1, solid("#e9d6bd")).dot(ax + (side < 0 ? 1 : -1), ay + 2, 1, 1, solid("#5d7f55"));
  };
  // What the clothes are made of, and which way they pull with each step.
  const cloth = { knit: "knit", xmas: "knit", cardigan: "knit", hoodie: "jersey", flannel: "plaid", coat: "wool", puffer: "", scrubs: "", suit: "", metal: "", track: "" }[outfit] ?? "jersey",
    // Side-on the folds hang one way, or they would blink with every step.
    pull = profile ? side : Math.max(-1, Math.min(1, Math.round((p.footL[1] - p.footR[1]) / 1.5) || Math.round(p.sway * 0.7))),
    [jr, jg, jb] = [1, 3, 5].map((n) => parseInt(pants.slice(n, n + 2), 16)),
    jeans = jb > jr + 8 && jb >= jg && !["suit", "metal"].includes(outfit);
  const dressIn = (from) => {
    for (const q of m.parts.slice(from)) {
      if (q.kind === 3 || q.weave) continue;
      if (q.color === top && cloth) Object.assign(q, { weave: cloth, crease: { at: [by - 12, by - 17], lean: pull, mid: p.tip * 0.5, wide: 3 } });
      else if (q.color === pants && !p.sit) Object.assign(q, { weave: jeans ? "denim" : "jersey" });
      else if (q.color === look.apron && look.apron) Object.assign(q, { weave: "jersey", crease: { at: [by - 9, by - 12], lean: pull, mid: t * 2, wide: 3 } });
    }
  };
  if (p.behind) p.behind(m, p, by);
  const undressed = m.parts.length;
  // ---- behind the head
  const back = (fn) => {
    m.next();
    fn();
  };
  if (["long", "braids"].includes(style)) back(() => m.limb(hx - t * 4, hy + 2, 12.5, hx - t * 5 + p.sway, hy + 16, style === "long" ? 9.5 : 7, hair));
  if (style === "mullet" && look.lad) back(() => {
    // Short at the sides; only the neck gets the long part, thin and a bit scraggly.
    const bx = hx - t * 8;
    m.limb(bx, hy + 4, 7.5, bx + p.sway * 0.6, hy + 12, 5, hair);
    for (const k of [-1, 0, 1]) m.limb(bx + k * 3.4, hy + 11, 2.2, bx + k * 5 + p.sway, hy + 16 - Math.abs(k) * 2, 0.7, hair);
  });
  else if (style === "mullet") back(() => m.limb(hx - t * 6, hy + 5, 10.5, hx - t * 8 + p.sway, hy + 14, 7.5, hair).ball(hx - t * 8 - 5 + p.sway, hy + 17, 3, 3.4, hair).ball(hx - t * 8 + 5 + p.sway, hy + 17, 3, 3.4, hair).ball(hx - t * 8 + p.sway, hy + 18, 3.4, 3.4, hair));
  if (style === "curls") back(() => {
    const bx = hx - t * 5;
    m.limb(bx, hy, 12.5, bx, hy + 9, 10, hair);
    for (const k of [-1, 1]) for (let i = 0; i < 5; i++) m.ball(bx + k * [12.5, 13.6, 13.4, 12, 8.4][i] + p.sway * i * 0.2, hy - 7 + i * 5, 4.1, 3.9, hair);
  });
  if (style === "perm") back(() => {
    for (let i = 0; i < 9; i++) m.ball(hx - t * 3 + Math.cos(Math.PI * (0.9 + i * 0.15)) * 12.6, hy + 1 + Math.sin(Math.PI * (0.9 + i * 0.15)) * 11, 3.6, 3.5, hair);
  });
  // Shaggy layers: short on top, flicking out at the neck.
  if (style === "wolf") back(() => {
    const bx = hx - t * 5;
    m.limb(bx, hy, 12.6, bx, hy + 5, 9.8, hair);
    for (const k of [-1, 1]) m.limb(bx + k * 9, hy + 3, 4, bx + k * 13.6 + p.sway * 0.6, hy + 10, 0.9, hair).limb(bx + k * 5, hy + 7, 4, bx + k * 8 + p.sway * 0.6, hy + 14.5, 0.9, hair);
  });
  if (style === "medium") back(() => m.limb(hx - t * 4, hy, 12.6, hx - t * 4.5 + p.sway * 0.6, hy + 9, 11, hair, { floor: hy + 15 }));
  // Long and wavy: lobes swing out and in on the way down.
  if (style === "waves") back(() => {
    const bx = hx - t * 5;
    m.limb(bx, hy + 2, 12, bx + p.sway, hy + 15, 9, hair);
    // From the side, only the lock behind her shows.
    for (const k of [-1, 1]) if (Math.abs(t) < 0.4 || k !== side) for (let i = 0; i < 4; i++) m.ball(bx + k * [11, 9.4, 10.6, 7.6][i] + p.sway * i * 0.35, hy + 3 + i * 5.4, 4, 3.8, hair);
  });
  // To the jaw, all soft waves
  if (style === "bobwave") back(() => {
    const bx = hx - t * 4.6;
    m.limb(bx, hy + 1, 12.4, bx + p.sway * 0.5, hy + 7, 10.6, hair, { floor: hy + 13 });
    for (const k of [-1, 1]) if (Math.abs(t) < 0.4 || k !== side) for (let i = 0; i < 3; i++) m.ball(bx + k * [12, 13, 11.4][i] + p.sway * i * 0.3, hy + 1 + i * 4.4, 3.4, 3.2, hair);
  });
  // A ponytail: straight down behind from the side, over one shoulder from the front
  if (style === "pony") back(() => {
    const near = Math.abs(t) < 0.4,
      [ax, ay] = near ? [hx + 8, hy - 9] : [hx - side * 12, hy - 6];
    m.limb(ax, ay, 3.4, ax + (near ? 6 : -side * 3.4) + p.sway * 0.4, ay + 7, 3.5, hair).limb(ax + (near ? 6 : -side * 3.4) + p.sway * 0.4, ay + 7, 3.4, ax + (near ? 5 : -side * 1.6) + p.sway, ay + 19, 1, hair).next().ball(ax + (near ? 1.6 : -side), ay + 1, 2.2, 2.4, top);
  });
  if (style === "puff") back(() => m.ball(hx - t * 6 + 3, hy - 13, 8.5, 7.5, hair));
  if (style === "buns") back(() => m.ball(hx - 10 - t, hy - 10, 5.5, 5.5, hair).ball(hx + 10 - t, hy - 10, 5.5, 5.5, hair));
  if (style === "granny" || extra === "bun") back(() => m.ball(hx - t * 7, hy - 14, 6, 5.5, hair));
  // Tied up low for work, at the nape
  if (look.work) back(() => {
    const at = Math.abs(t) < 0.3 ? [hx + 9, hy + 9] : [hx - side * 14, hy + 5];
    m.ball(at[0], at[1], 4.8, 5, hair).limb(at[0], at[1] + 2, 2, at[0] - side * 2 + p.sway * 0.4, at[1] + 7, 0.8, hair).next().limb(at[0] + side * 3, at[1] - 3, 1, at[0] + side * 3.4, at[1] + 2, 1, look.apron);
  });
  if (extra === "fox") {
    const sway = Math.sin(p.k * tau || 0) * 2;
    back(() => m.limb(-side * 4, by - 13, 3, -side * 14, by - 20 + sway, 6, hair).ball(-side * 16, by - 24 + sway, 4, 5, "#fff6ea"));
  }
  if (profile) arm(far);
  leg(far);
  leg(-far);
  // ---- body
  m.next();
  if (long) m.limb(0, by - 21, 6, 0, by - 11, outfit === "robe" ? 8.2 : 9, top, { floor: by - 6 }).slab(-9, by - 8, 19, 3, trim, { corner: 1 });
  else if (outfit === "flowy") {
    // A loose blouse: it hangs from the shoulders and swings at the hem.
    m.limb(p.tip, by - 21, 6.4 - (profile ? 0.8 : 0), p.sway * 0.8, by - 12, 8.6 - (profile ? 1 : 0), top, { floor: by - 8 });
    const stitch = solid(trim), wide = profile ? 5 : 7;
    for (let x = -wide; x <= wide; x += 2) m.dot(x + p.sway * 0.8, by - 9 + ((x + 8) % 4 ? 0 : -1), 1, 1, stitch);
    m.dot(t * 3 - 1, by - 24, 3, 2, solid(skin)).dot(t * 3, by - 22, 1, 2, solid(skin)).dot(t * 3 - 2, by - 22, 1, 1, stitch).dot(t * 3 + 2, by - 22, 1, 1, stitch).dot(t * 3 - 1, by - 20, 1, 1, stitch).dot(t * 3 + 1, by - 20, 1, 1, stitch).dot(t * 3, by - 18, 1, 1, stitch);
  } else if (look.dorito) m.limb(p.tip - 4.6 * open, by - 22, 5.6, 0, by - 13, 4.4, top, { floor: by - 10 }).limb(p.tip + 4.6 * open, by - 22, 5.6, 0, by - 13, 4.4, top, { floor: by - 10 });
  else m.limb(p.tip, by - 21, (look.build ? 7.8 : 6.2 - slim) + (look.wide || 0) * 0.6 - (profile ? 0.8 : 0), 0, by - 14, (look.build ? 8.8 : 6.8 - slim) + (look.wide || 0) - (profile ? 0.8 : 0) + p.squash * 0.3, top, { floor: by - 10 });
  if (outfit === "overalls") m.next().slab(-5 + t * 2, by - 20, 11, 13, top, { corner: 2 }).dot(-4 + t * 2, by - 19, 2, 2, solid(trim)).dot(3 + t * 2, by - 19, 2, 2, solid(trim));
  if (outfit === "coat") {
    m.dot(t * 3, by - 24, 1, 16, ramp(top)[1]);
    for (const y of [-19, -15]) m.dot(t * 3 + 2, by + y, 1, 1, solid(trim));
    m.next().limb(-5 + t, by - 25, 2.4, 5 + t, by - 25, 2.4, trim);
  }
  if (outfit === "puffer") {
    // Fat quilted rolls, a tall collar and a zip.
    const wide = profile ? 4.2 : 5.6;
    for (let i = 3; i >= 0; i--) m.next().limb(-wide + t, by - 22 + i * 4, 3, wide + t, by - 22 + i * 4, 3, top, { gloss: i === 0 ? 1 : 0 });
    m.next().limb(-4.6 + t, by - 26, 2.3, 4.6 + t, by - 26, 2.3, top).dot(Math.round(t * 4), by - 26, 1, 18, solid(trim));
  }
  if (outfit === "camo") for (const [x, y, w, h, tone] of [[-8, -23, 5, 3, 0], [1, -24, 5, 2, 1], [6, -20, 4, 4, 0], [-3, -20, 5, 3, 1], [-9, -17, 4, 3, 1], [1, -16, 6, 3, 0], [-5, -14, 5, 3, 0], [6, -13, 4, 2, 1], [-1, -12, 3, 2, 1]])
    m.dot(x + t * 2, by + y, w, h, solid([trim, "#a39a6b"][tone]), top).dot(x + 1 + t * 2, by + y - 1, w - 2, h + 2, solid([trim, "#a39a6b"][tone]), top);
  if (outfit === "hoodie") m.next().limb(-6 + t, by - 25, 2.6, 6 + t, by - 25, 2.6, top).dot(-2 + t * 3, by - 23, 1, 4, solid(trim)).dot(2 + t * 3, by - 23, 1, 4, solid(trim)).slab(-5 + t * 2, by - 14, 11, 4, top, { level: 2 });
  if (outfit === "shirt" && !p.back) {
    // Fine stripes, buttons down the front, an open collar and a pocket
    const mid = Math.round(t * 3), wide = look.build ? 11 : 8, faint = look.pen ? ramp(top)[4] : solid(trim);
    for (let x = -wide; x <= wide; x += 2) if (x !== mid) m.dot(x, by - 23, 1, 14, faint, top);
    m.dot(mid, by - 23, 1, 14, ramp(top)[look.pen ? 2 : 4], top);
    for (const y of [-20, -17, -14]) m.dot(mid, by + y, 1, 1, look.pen ? glint : solid(trim), top);
    m.next().dot(mid - 1, by - 25, 3, 3, solid(look.undershirt ? "#ffffff" : skin)).dot(mid, by - 22, 1, 1, solid(look.undershirt ? "#ffffff" : skin));
    m.next().limb(-4.4 + t, by - 25.6, 1.7, mid - 2, by - 22.6, 1, top).limb(4.4 + t, by - 25.6, 1.7, mid + 2, by - 22.6, 1, top);
    if (look.pen && !profile) m.dot(mid + 4, by - 19, 4, 1, ramp(top)[1]).dot(mid + 5, by - 22, 1, 3, solid("#d8dde4")).dot(mid + 5, by - 20, 1, 1, solid("#d24a55"));
  }
  if (outfit === "scrubs" && !p.back) {
    // A plain V-neck with a chest pocket and a badge
    const mid = Math.round(t * 3), seam = ramp(top)[1], open2 = profile ? 1 : 2;
    m.dot(mid - open2, by - 26, open2 * 2 + 1, 1, solid(skin)).dot(mid - 1, by - 25, 3, 1, solid(skin)).dot(mid, by - 24, 1, 2, solid(skin));
    for (let i = 0; i < 4; i++) m.dot(mid - 3 + i, by - 26 + i, 1, 1, solid(trim)).dot(mid + 3 - i, by - 26 + i, 1, 1, solid(trim));
    if (!profile) m.dot(mid + 3, by - 20, 4, 1, solid(trim)).dot(mid + 3, by - 19, 1, 3, seam).dot(mid + 6, by - 19, 1, 3, seam).dot(mid + 3, by - 16, 4, 1, seam);
    m.dot(mid - 5, by - 21, 2, 3, glint, top).dot(mid - 5, by - 20, 1, 1, solid("#e2574f"), top);
    m.dot(-9, by - 12, 19, 1, seam, top);
  }
  if (look.neckphones && !p.back) m.next().limb(-6 + t * 2, by - 25, 1.2, 6 + t * 2, by - 25, 1.2, "#3f3b57").next().ball(-6.4 + t * 2, by - 23, 2.6, 3, "#e9785a", { gloss: 1 }).ball(6.4 + t * 2, by - 23, 2.6, 3, "#e9785a", { gloss: 1 });
  if (outfit === "thrift" && !p.back) {
    // A soft old tee: three faded stripes over the chest and a ringer collar
    ["#f0c75e", trim, "#4f8f8a"].forEach((tone, i) => m.dot(-9, by - 20 + i * 2, 19, 1, solid(tone), top));
    m.next().limb(-3.6 + t, by - 25.6, 1.4, 3.6 + t, by - 25.6, 1.4, trim);
  }
  if (outfit === "xmas" && !p.back) {
    // Snow, a row of trees and a red-and-white hem
    const mid = Math.round(t * 2);
    for (let x = -9; x < 10; x++) m.dot(x, by - 22, 1, 1, solid((x + 20) % 3 ? "#fff6ea" : "#3f7a4c"), top).dot(x, by - 13, 1, 1, solid((x + 20) % 2 ? "#fff6ea" : "#3f7a4c"), top);
    for (const x of [-5, 0, 5]) m.dot(mid + x, by - 20, 1, 1, solid("#ffd76a"), top).dot(mid + x, by - 19, 1, 1, solid("#3f7a4c"), top).dot(mid + x - 1, by - 18, 3, 1, solid("#3f7a4c"), top).dot(mid + x - 1, by - 17, 3, 1, solid("#5a9a5e"), top).dot(mid + x, by - 16, 1, 1, solid("#6a4632"), top);
    m.next().limb(-4 + t, by - 25.4, 2, 4 + t, by - 25.4, 2, trim);
  }
  if (outfit === "work" && !p.back) m.next().limb(-4 + t, by - 25.4, 1.7, 4 + t, by - 25.4, 1.7, trim);
  if (outfit === "tee") m.dot(-7, by - 18, 15, 2, solid(trim), top).dot(-7, by - 14, 15, 1, solid(trim), top);
  if (["knit", "flannel", "polo", "cardigan", "jacket", "track"].includes(outfit) && !p.back) {
    const tone = solid(trim),
      deep = ramp(top)[1],
      half = Math.round((profile ? 4 : 6) - slim),
      mid = Math.round(t * 3);
    if (outfit === "knit") {
      // Two bands of little diamonds around a plain stripe.
      for (let x = -half; x <= half; x++) {
        const k = Math.abs(((x + 12) % 4) - 2);
        m.dot(x, by - 21 + k, 1, 1, tone);
        if (x & 1) m.dot(x, by - 17, 1, 1, solid("#e8a05a"));
        m.dot(x, by - 15 + (2 - k), 1, 1, tone);
      }
      m.next().limb(-4 + t, by - 25.5, 1.9, 4 + t, by - 25.5, 1.9, top);
    } else if (outfit === "flannel") {
      for (let y = -23; y < -11; y++) for (let x = -half; x <= half; x++) {
        const a = (x + 12) % 4 === 0, b = (y + 24) % 4 === 0;
        if (a || b) m.dot(x, by + y, 1, 1, a && b ? tone : deep);
      }
      m.dot(mid, by - 24, 1, 13, tone).next().limb(-4 + t, by - 25, 1.8, t * 3, by - 23, 1.2, top).limb(4 + t, by - 25, 1.8, t * 3, by - 23, 1.2, top);
    } else if (outfit === "polo") {
      m.next().limb(-4 + t, by - 25, 2, t * 3 - 1, by - 23, 1.2, trim).limb(4 + t, by - 25, 2, t * 3 + 1, by - 23, 1.2, trim);
      m.dot(mid, by - 22, 1, 4, deep).dot(mid, by - 21, 1, 1, tone).dot(mid, by - 19, 1, 1, tone).dot(-half, by - 11, half * 2 + 1, 1, deep);
    } else if (outfit === "cardigan") {
      m.dot(mid - 1, by - 24, 3, 13, tone);
      for (const y of [-21, -18, -15]) m.dot(mid + 2, by + y, 1, 1, solid("#8a5a3c"));
      m.dot(mid - 2, by - 24, 1, 13, deep).next().limb(-4 + t, by - 25.4, 1.8, 4 + t, by - 25.4, 1.8, trim);
    } else if (outfit === "jacket") {
      m.dot(mid - 2, by - 25, 5, 14, tone).dot(mid - 3, by - 24, 1, 13, deep).dot(mid + 3, by - 24, 1, 13, deep);
      m.dot(mid - 1, by - 21, 1, 1, solid("#e6b84a")).dot(mid, by - 20, 1, 1, solid("#e6b84a")).dot(mid + 1, by - 21, 1, 1, solid("#e6b84a"));
      m.next().limb(-6 + t, by - 26, 2, mid - 3, by - 21, 1.2, top).limb(6 + t, by - 26, 2, mid + 3, by - 21, 1.2, top);
    } else {
      m.dot(mid, by - 24, 1, 14, tone).next().limb(-4 + t, by - 25.5, 2, 4 + t, by - 25.5, 2, trim);
      for (const k of [-1, 1]) m.dot(k * (half - 1), by - 22, 1, 10, tone);
    }
  }
  if (look.camera && !p.back && !p.shooting) {
    const cx = Math.round(t * 5);
    m.dot(cx - 4, by - 24, 1, 5, dark).dot(cx + 4, by - 24, 1, 5, dark);
    m.next().slab(cx - 3, by - 19, 7, 5, "#3b3644", { corner: 1, gloss: 1 }).next().ball(cx, by - 17, 1.8, 1.8, "#8fa9bd", { gloss: 1 }).dot(cx + 1, by - 20, 2, 1, solid("#d9dde6"));
  }
  if (outfit === "dress") m.next().limb(-4 + t, by - 25.5, 2, 4 + t, by - 25.5, 2, trim);
  if (outfit === "robe") m.next().slab(-7, by - 16, 15, 4, trim).dot(t * 2, by - 25, 1, 9, solid(trim));
  if (outfit === "suit" || metalBody) m.next().slab(-4 + t * 2, by - 20, 9, 7, trim).dot(-2 + t * 2, by - 18, 2, 2, solid("#ff7f6a")).dot(2 + t * 2, by - 18, 2, 2, solid("#7dffd0"));
  if (outfit === "henley" && !p.back) {
    // Waffle knit, an open collar and a row of buttons.
    for (let y = -24; y < -11; y += 3) for (let x = -8; x < 9; x += 4) m.dot(x + (y % 2 ? 2 : 0), by + y, 2, 1, ramp(top)[2], top);
    m.next().limb(-5 + t * 2, by - 25, 2, t * 3, by - 21.5, 1.5, trim).limb(5 + t * 2, by - 25, 2, t * 3, by - 21.5, 1.5, trim);
    m.dot(-1 + t * 3, by - 25, 3, 2, solid(skin)).dot(t * 3, by - 23, 1, 1, solid(skin));
    m.dot(t * 3, by - 21, 1, 1, dark);
  }
  if (look.apron && p.back) {
    // Apron strings, tied in a bow.
    const tie = ramp(look.apron)[2];
    m.next().dot(-8, by - 17, 17, 2, tie).dot(-3, by - 19, 2, 2, tie).dot(2, by - 19, 2, 2, tie).dot(-2, by - 15, 1, 4, tie).dot(2, by - 15, 1, 4, tie);
  } else if (look.apron && !look.offDuty) {
    m.next().slab(-7 + t * 2, by - 19, 15, 13, look.apron, { corner: 2 });
    m.dot(-6 + t * 2, by - 23, 2, 5, ramp(look.apron)[2]).dot(5 + t * 2, by - 23, 2, 5, ramp(look.apron)[2]);
    m.dot(-3 + t * 2, by - 14, 7, 1, ramp(look.apron)[1]);
    // A towel over the shoulder that isn't pouring
    if (look.towel) m.next().slab((profile ? -side * 2 : 5) - 2, by - 26, 5, 12, "#fbf6ea", { corner: 1 }).dot((profile ? -side * 2 : 5) - 2, by - 17, 5, 1, solid("#c9a58a"));
    m.dot(-1 + t * 2, by - 17, 1, 1, solid(look.apronTrim)).dot(1 + t * 2, by - 17, 1, 1, solid(look.apronTrim)).dot(-1 + t * 2, by - 16, 3, 1, solid(look.apronTrim)).dot(t * 2, by - 15, 1, 1, solid(look.apronTrim));
  }
  dressIn(undressed);
  // ---- head
  if (p.back && style === "keke") {
    // From behind, her blonde side is on our right.
    const sw = p.sway;
    m.next().ball(hx, hy - 0.5, 14, 13, look.hair2, { west: Math.round(hx) }).ball(hx, hy - 0.5, 14, 13, hair, { east: Math.round(hx) - 1 });
    m.next().limb(hx - 9, hy + 6, 4.6, hx - 7 + sw, hy + 13, 2, hair).limb(hx - 3, hy + 8, 4.6, hx - 2 + sw, hy + 14, 1.8, hair);
    m.next().limb(hx + 9, hy + 6, 4.6, hx + 7 + sw, hy + 13, 2, look.hair2).limb(hx + 3, hy + 8, 4.6, hx + 2 + sw, hy + 14, 1.8, look.hair2);
  } else if (extra === "robot") {
    m.next().slab(hx - 12, hy - 10, 25, 20, hair, { corner: 4, round: 0.75, gloss: 1 });
    m.next().slab(hx - 9 + t * 3, hy - 6, 19, 12, "#24304c", { corner: 3 });
    const lit = solid("#7dffd0");
    if (p.eyes === "open") for (const e of [-5, 3]) m.dot(hx + e + t * 3, hy - 3, 3, 4, lit);
    else for (const e of [-5, 3]) m.dot(hx + e + t * 3, hy - 1, 3, 1, lit);
    m.dot(hx - 2 + t * 3, hy + 3, 5, 1, lit);
    m.next().limb(hx, hy - 11, 1, hx, hy - 16, 1, "#8c96a8").ball(hx, hy - 17, 2.6, 2.6, "#ff6f61", { gloss: 1 });
    m.next().ball(hx - 13, hy, 2, 4, "#8c96a8").ball(hx + 13, hy, 2, 4, "#8c96a8");
  } else {
    const bald = style === "none" || style === "sage";
    m.next();
    if (style === "keke") {
      // Half blonde, half copper, parted a little off centre.
      const part = Math.round(hx + t * 9 - 1);
      m.ball(hx - t * 2.2, hy - 1, 14, 12.8, look.hair2, { east: part }).ball(hx - t * 2.2, hy - 1, 14, 12.8, hair, { west: part + 1 });
    } else if (look.lad) m.ball(hx - t * 2.2, hy - 1.6, 12.4, 11.6, hair);
    else if (!bald) m.ball(hx - t * 2.2, hy - 1.5, 13.6, 12.6, hair);
    if (extra === "alien") m.ball(hx, hy - 1, 14, 12, skin);
    if (look.jaw) {
      // The same soft face, a touch slimmer towards the chin
      const jx = hx + t * 1.8;
      m.next().ball(jx, hy + 0.2, 11.5 - Math.abs(t) * 0.5, 9.6, skin, { soft: 0.72 }).ball(jx + t * 0.6, hy + 3.4, 9.7, 8, skin, { soft: 0.72 });
    } else m.next().ball(hx + t * 1.8, hy + 1, 11.6 - Math.abs(t) * 0.5, 10.4, skin, { soft: 0.72 });
    if (style === "keke") m.ball(hx + t * 1.8, hy + 4.5, 11.8 - Math.abs(t) * 0.8, 7.4, skin, { soft: 0.6 });
    if (bald && extra !== "alien") m.ball(hx, hy - 2, 12.4, 11.6, skin, { soft: 0.75 });
    if (look.thinning) {
      // What's left of it: a low band round the back, behind the ear and never beside the
      // eyes, and a brave few on top
      const tone = solid(between(skin, look.thinning, 0.62)), few = solid(between(skin, look.thinning, 0.42)), cx = Math.round(hx);
      for (let y = -4; y < 3; y++) for (let x = -12; x <= 12; x++) {
        const e = (x / 12.2) ** 2 + ((y + 2) / 11.6) ** 2, near = Math.abs(t) < 0.2 ? Math.abs(x) > 10.6 : -x * Math.sign(t) > 13.2 - Math.abs(t) * 6.5;
        if (e < 0.98 && near) m.dot(cx + x, hy + y, 1, 1, (x * 2 + y * 3 + 60) % 5 ? tone : few);
      }
      for (const x of [-5, -2, 1, 4]) m.dot(cx + x + Math.round(t * 2), hy - 11 + Math.abs(x + 0.5) * 0.4, 2, 1, few);
    }
    if (look.sides) {
      // Short and white round the sides and the back, and thin over the top
      if (Math.abs(t) < 0.4) for (const k of [-1, 1]) m.next().ball(hx + k * 11.4 + t, hy - 3, 2.3, 4.6, look.sides);
      else m.next().ball(hx - side * 9.6, hy - 2.4, 3.9, 6, look.sides);
      const wisp2 = solid(between(skin, look.sides, 0.55));
      for (const x of [-6, -2, 2, 5]) m.dot(Math.round(hx + x + t * 2), Math.round(hy - 13 + Math.abs(x) * 0.36), 3, 1, wisp2);
    }
    // The ear on the near side.
    if (["short", "beard", "bigbeard", "messy", "sage", "mullet", "wavy", "swept", "curly", "pony"].includes(style) || bald) if (extra !== "alien") {
      if (Math.abs(t) < 0.4) m.ball(hx - 12, hy + 2, 2, 2.6, skin).ball(hx + 12, hy + 2, 2, 2.6, skin);
      else m.ball(hx - side * 8, hy + 2, 2.2, 2.8, skin);
    }
    if (look.stubble) {
      // Scruff: a soft shadow with a few darker hairs. A tight checkerboard would
      // turn inside out every time the head bobs.
      const cx = Math.round(hx + t * 1.8),
        soft = solid(between(skin, look.stubble, 0.5)), hairs = solid(between(skin, look.stubble, 0.82));
      for (let y = 5; y < 11; y++) for (let x = -11; x <= 11; x++) {
        const edge = (x / 9.6) ** 2 + ((y - 1) / 9.6) ** 2;
        if (edge < 1 && (edge > 0.62 || y > 7)) m.dot(cx + x, hy + y, 1, 1, (x * 2 + y * 3 + 40) % 7 ? soft : hairs);
      }
    }
    face(m, hx + t * 5, hy + 1, look, p);
    if (look.fullBeard) {
      // From one sideburn, along the jaw, to the other
      const near = Math.abs(t) < 0.4;
      m.next().ball(hx + t * 3, hy + 9, 9.8, 3.3, look.beard);
      for (const k of [-1, 1]) if (near || k === -side) m.limb(hx + (near ? k * 10.8 : -side * 5.4), hy, 1.4, hx + (near ? k * 9.4 : -side * 4.6) + t, hy + 5, 2, look.beard).limb(hx + (near ? k * 9.4 : -side * 4.6) + t, hy + 5, 2.2, hx + (near ? k * 6 : -side * 1) + t, hy + 9, 3, look.beard);
      m.dot(hx + t * 5.6 - 3, hy + 5, 6, 1, solid(look.beard)).dot(hx + t * 5.6 - 1, hy + 7, 3, 1, dark);
    } else if (look.beard) m.next().ball(hx + t * 4, hy + 8.6, 8.4, 2.9, look.beard, { floor: hy + 11 }).ball(hx + t * 5 - 6.4, hy + 6.8, 2, 2.2, look.beard).ball(hx + t * 5 + 6.4, hy + 6.8, 2, 2.2, look.beard).dot(hx + t * 5.6 - 2, hy + 5, 5, 1, solid(look.beard));
    if (look.pepper) {
      const bx = Math.round(hx + t * 4), salt = solid(look.pepper), dark3 = ramp(look.beard)[1];
      for (let i = 0; i < 15; i++) m.dot(bx - 7 + i, hy + 7 + ((i * 5) % 4) * 1.1, 1, 1, i % 3 ? salt : dark3);
    }
    if (look.bushy) m.next().ball(hx + t * 4, hy + 11, 7.4, 3.6, look.beard).dot(hx + t * 5.6 - 1, hy + 7, 3, 1, dark);
    if (look.goatee) m.next().ball(hx + t * 5, hy + 10, 3.8, 2.4, look.goatee).dot(hx + t * 5.6 - 3, hy + 5, 6, 1, solid(look.goatee)).dot(hx + t * 5.6 - 4, hy + 6, 1, 3, solid(look.goatee)).dot(hx + t * 5.6 + 3, hy + 6, 1, 3, solid(look.goatee));
    if (look.stache) {
      const sx = Math.round(hx + t * 5.6), sy = Math.round(hy + 6), tone = solid(look.stache);
      m.dot(sx - 3, sy - 1, 7, 1, tone).dot(sx - 4, sy, 1, 1, tone).dot(sx + 4, sy, 1, 1, tone);
    }
    if (style === "beard" || style === "bigbeard" || style === "sage") {
      const big = style === "bigbeard" ? 1.5 : 0;
      m.next().ball(hx + t * 4, hy + 9.5 + big, 8 + big, 4.2 + big, hair).ball(hx + t * 5 - 3, hy + 6.4, 3.4, 1.6, hair).ball(hx + t * 5 + 3, hy + 6.4, 3.4, 1.6, hair);
      if (style === "sage") m.limb(hx + t * 4, hy + 11, 3.6, hx + t * 4, hy + 18, 1.6, hair);
    }
    if (look.earpiece) {
      // In his ear for Sunday morning, with the little coil down the neck
      const ex = Math.round(hx + (Math.abs(t) < 0.4 ? 12 : -side * 8));
      m.next().dot(ex - 1, hy + 1, 2, 3, solid("#2f3440"));
      for (let i = 0; i < 6; i++) m.dot(ex - (Math.abs(t) < 0.4 ? 1 : 0) + (i % 2), hy + 4 + i, 1, 1, solid("#f4f7fb"));
    }
    if (look.hoops) for (const k of [-1, 1]) if (Math.abs(t) < 0.4 || k === -side) m.dot(Math.round(hx + (Math.abs(t) < 0.4 ? k * 12 : k * 8)), hy + 5, 1, 2, solid("#f2c14e"));
    if (look.nosering) m.dot(Math.round(hx + t * 5.6) + 1, hy + 5, 1, 1, solid("#ffd35a"));
    if (style === "keke") {
      kekeHair(m, hx, hy, t, side, look, p.sway);
      m.next();
      kekeGlasses(m, hx + t * 5, hy + 1, t, 5 - Math.abs(t) * 0.6, look.dim);
    }
    else fringe(m, hx, hy, t, side, hair, style, look, p.sway);
  }
  hat(m, hx, hy, t, side, look, p);
  if (style === "braids") m.next().limb(hx - 11, hy + 6, 3, hx - 11 + p.sway, hy + 18, 2.4, hair).limb(hx + 11, hy + 6, 3, hx + 11 + p.sway, hy + 18, 2.4, hair).dot(hx - 13, hy + 17, 4, 2, solid(trim)).dot(hx + 10, hy + 17, 4, 2, solid(trim));
  // ---- in front
  if (p.item) p.item(m, p, by);
  if (!profile) arm(far);
  arm(-far);
  // A little round patch on her arm.
  if (style === "keke" && !p.back && !profile) {
    const ax = Math.round(9 * open), ay = Math.round(by - 23);
    m.dot(ax, ay, 3, 3, solid("#f4f1ee")).dot(ax + 1, ay + 1, 1, 1, solid("#9aa3ad"));
  }
  if (look.baby && !p.back) babyInSling(m, p, by);
  if (p.after) p.after(m, p, by);
}
const between = (a, b, k) => "#" + [1, 3, 5].map((i) => hex2(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k)).join("");
function face(m, x, y, look, p) {
  const t = p.turn,
    line = look.extra === "alien" ? solid("#1c1836") : dark,
    gap = 5 - Math.abs(t) * 0.6;
  for (const k of [-1, 1]) {
    const thin = Math.abs(t) > 0.5 && Math.sign(t) === k,
      ex = Math.round(x + k * gap - 1),
      ey = Math.round(y - 2),
      w = thin ? 2 : 3;
    if (look.extra === "alien") {
      if (p.eyes === "open") m.ball(ex + 1, ey + 2, 3.6, 4.4, "#241d48", { gloss: 1, tilt: k * 0.4 }).dot(ex, ey - 1, 2, 2, glint);
      else m.dot(ex - 2, ey + 2, 6, 1, line);
    } else if (p.eyes === "happy") m.dot(ex, ey + 1, 1, 2, line).dot(ex + 1, ey, w - 2 || 1, 1, line).dot(ex + w - 1, ey + 1, 1, 2, line);
    else if (p.eyes === "shut") m.dot(ex, ey + 2, w, 1, line);
    else {
      const down = p.eyes === "down" ? 1 : 0;
      m.dot(ex, ey + down, w, 4 - down, line).dot(ex, ey + down, 1, 1 + (down ? 0 : 1), glint).dot(ex + w - 1, ey + 3, 1, 1, solid("#8f5b52"));
      if (look.lashes && !thin) m.dot(k < 0 ? ex - 1 : ex + w, ey, 1, 1, line);
      if (look.eyes) m.dot(ex, ey + 2, w, 2, solid(look.eyes)).dot(ex + 1, ey + 2, 1, 1, line);
    }
    // Eyebrows go up when they're pleased and down when they concentrate.
    if (!["alien", "robot"].includes(look.extra)) {
      const up = p.mouth === "open" || p.mouth === "o" || p.eyes === "happy" ? 1 : p.eyes === "down" ? -1 : 0,
        by2 = ey - 2 - up - (look.glasses || look.style === "keke" ? 1 : 0),
        tone = look.brow ? solid(look.brow) : ramp(look.beard || look.stubble || look.hair)[1];
      look.stern ? m.dot(ex, by2 + 1, w, 1, tone).dot(k < 0 ? ex - 1 : ex + w, by2, 1, 1, tone) : m.dot(ex, by2, w, 1, tone).dot(k < 0 ? ex - 1 : ex + w, by2 + 1, 1, 1, tone);
      if (look.lad) m.dot(ex, by2 - 1, w, 1, tone);
    }
    if (look.extra !== "alien") m.dot(x + k * (gap + 2.4) - 1, y + 3, thin ? 2 : 3, 2, solid(look.blush));
  }
  const mx = Math.round(x + t * 0.6),
    my = Math.round(y + (look.style === "keke" ? 6 : 5));
  if (look.style === "keke") {
    // Small gold rings, and a proper grin.
    m.dot(mx - 1, my - 3, 1, 1, solid("#f2b63c")).dot(mx + 1, my - 3, 1, 1, solid("#f2b63c"));
    if (p.mouth !== "o") {
      const w = p.mouth === "open" ? 3 : 2;
      m.dot(mx - w - 1, my - 1, 1, 1, dark).dot(mx + w + 1, my - 1, 1, 1, dark);
      m.dot(mx - w, my, w * 2 + 1, 1, solid("#ffffff")).dot(mx - w, my + 1, w * 2 + 1, 1, solid(p.mouth === "open" ? "#d9545c" : "#a8434a"));
      if (p.mouth === "open") m.dot(mx - w + 1, my + 2, w * 2 - 1, 1, solid("#f08a86"));
      return;
    }
  }
  if (look.stern) m.dot(mx - 1, my, 3, 1, dark);
  else if (p.mouth === "open") m.dot(mx - 1, my, 3, 2, dark).dot(mx - 1, my + 1, 3, 1, solid("#f07a78"));
  else if (p.mouth === "o") m.dot(mx, my, 2, 2, dark);
  else if (look.warm) m.dot(mx - 3, my - 1, 1, 1, dark).dot(mx - 2, my, 1, 1, dark).dot(mx - 1, my + 1, 3, 1, dark).dot(mx + 2, my, 1, 1, dark).dot(mx + 3, my - 1, 1, 1, dark);
  else {
    const lip = look.lashes ? solid("#c4525c") : dark;
    m.dot(mx - 1, my, 1, 1, lip).dot(mx, my + 1, 1, 1, lip).dot(mx + 1, my, 1, 1, lip);
  }
  if (look.aged) {
    // Years of smiling: beside the eyes, round the mouth, and across a high forehead
    const line = ramp(look.skin)[2];
    for (const k of [-1, 1]) {
      const thin = Math.abs(t) > 0.5 && Math.sign(t) === k;
      if (!thin) m.dot(x + k * (gap + 3), y, 2, 1, line);
      m.dot(x + k * gap - 1, y + 2, 2, 1, line).dot(mx + k * 3, my - 1, 1, 1, line).dot(mx + k * 4, my, 1, 1, line);
    }
    if (look.style === "none") m.dot(mx - 3, y - 8, 6, 1, line);
  }
  if (look.glasses) for (const k of [-1, 1]) {
    const g = Math.round(x + k * gap - 2), rim = solid(look.rim || "#7a5a86");
    // A hint of shade in the top of the lens; the eyes stay easy to see.
    if (look.tint) m.dot(g, y - 2, 1, 2, solid(between(look.skin, look.tint, 0.5))).dot(g + 4, y - 2, 1, 2, solid(between(look.skin, look.tint, 0.5)));
    m.dot(g, y - 3, 5, 1, rim).dot(g, y + 2, 5, 1, rim).dot(g - 1, y - 2, 1, 4, rim).dot(g + 5, y - 2, 1, 4, rim);
  }
  if (look.dim && look.extra !== "shades") {
    for (const k of [-1, 1]) m.dot(Math.round(x + k * gap - 2), y - 2, 5, 4, solid("#3a3050")).dot(Math.round(x + k * gap - 2) - (look.glasses ? 0 : 1), y - 2, look.glasses ? 5 : 7, 2, solid("#3a3050")).dot(Math.round(x + k * gap - 1), y - 2, 2, 1, solid("#a898d8"));
    m.dot(x - 2, y - 2, 4, 1, solid("#3a3050"));
  }
}
// Big olive frames.
function kekeGlasses(m, x, y, t, gap, dim) {
  const rim = solid("#575a44"),
    lit = solid("#8b8f6c");
  for (const k of [-1, 1]) {
    const thin = Math.abs(t) > 0.5 && Math.sign(t) === k,
      w = thin ? 5 : 7,
      g = Math.round(x + k * (gap + 0.4) - w / 2);
    if (dim) m.dot(g, y - 3, w, 6, solid("#3a3a48")).dot(g + 1, y - 3, 2, 1, solid("#a8b0c8"));
    m.dot(g, y - 4, w, 1, lit).dot(g + 1, y + 3, w - 2, 1, rim).dot(g, y + 2, 1, 1, rim).dot(g + w - 1, y + 2, 1, 1, rim).dot(g - 1, y - 4, 1, 6, rim).dot(g + w, y - 4, 1, 6, rim);
    m.dot(k < 0 ? g - 1 : g + w, y - 4, 1, 1, glint);
  }
  m.dot(x - 1, y - 3, 3, 1, lit);
}
function kekeHair(m, x, y, t, side, look, sway = 0) {
  const f = x + t * 3.2,
    part = Math.round(f - 1),
    near = Math.abs(t) > 0.4,
    { hair, hair2 } = look;
  // Wispy bangs fall both ways from the parting.
  m.next().ball(f - 6, y - 8.4, 7.4, 4.4, hair2, { tilt: -0.4, east: part }).limb(f - 3, y - 8, 2.6, f - 5, y - 4, 1, hair2).limb(f - 7, y - 7, 2.8, f - 9.5, y - 2.5, 1.1, hair2);
  m.next().ball(f + 5, y - 8.6, 8, 4.4, hair, { tilt: 0.36, west: part }).limb(f + 2, y - 8, 2.4, f + 2.5, y - 4.4, 0.9, hair).limb(f + 6, y - 8, 2.8, f + 8.5, y - 3, 1.2, hair);
  // Loose strands frame the face down to the shoulders.
  if (look.work) {
    // Only a few wisps come loose.
    if (!near || side > 0) m.next().limb(x - 12 + t * 1.5, y - 4, 2.4, x - 11.6 + t * 2 + sway * 0.4, y + 6, 0.8, hair2);
    if (!near || side < 0) m.next().limb(x + 12 + t * 1.5, y - 4, 2.4, x + 11.6 + t * 2 + sway * 0.4, y + 6, 0.8, hair);
    return;
  }
  if (!near || side > 0) m.next().limb(x - 12.4 + t * 1.5, y - 4, 2.8, x - 12 + t * 2, y + 8, 2.2, hair2).limb(x - 12 + t * 2, y + 8, 2.2, x - 9.6 + t * 2 + sway, y + 14, 0.9, hair2);
  if (!near || side < 0) m.next().limb(x + 12.4 + t * 1.5, y - 4, 2.8, x + 12 + t * 2, y + 8, 2.2, hair).limb(x + 12 + t * 2, y + 8, 2.2, x + 9.6 + t * 2 + sway, y + 14, 0.9, hair);
}
function fringe(m, x, y, t, side, hair, style, look = {}, sway = 0) {
  if (style === "none" || style === "sage") return;
  const f = x + t * 3.2;
  m.next();
  if (style === "perm") {
    for (const [a, b, s] of [[-12, -3, 3.2], [-10, -8, 3.6], [-5, -11, 3.8], [0.5, -12.4, 3.8], [6, -11, 3.8], [10.5, -7.6, 3.6], [12.4, -2.4, 3.2], [-6, -7.4, 3], [0, -8.6, 3], [6, -7.2, 3]]) m.next().ball(f + a, y + b, s, s * 0.94, hair, { gloss: 1 });
    return;
  }
  if (style === "swept") {
    // Set every week: brushed up and back off the forehead, full on top, short at the neck
    for (const [a, b, w, h, tilt] of [[-9.6, -5.4, 4.2, 4.8, -0.3], [9.8, -5.4, 4.2, 4.8, 0.3], [-5.6, -10.4, 6.6, 5, -0.5], [6, -10.6, 6.6, 5, 0.42], [0.4, -12.6, 7.4, 4.8, 0]]) m.next().ball(f + a, y + b, w, h, hair, { tilt });
    m.next();
    for (const [a, b, X, Y] of [[-7, -7.4, -4.6, -13], [-1.6, -8.4, -0.6, -15], [4, -8, 4.6, -14]]) m.limb(f + a, y + b, 0.7, f + X, y + Y, 0.9, look.silver);
    return;
  }
  if (style === "wolf") {
    m.ball(f, y - 9.4, 11.4, 5, hair);
    for (const [a, b, X, Y] of [[-6, -9, -12, 2], [-4, -9, -6.4, -2.6], [1, -9, 0, -4], [5, -9, 6.6, -2.8], [7, -9, 12.6, 2.4]]) m.limb(f + a, y + b, 3.8, f + X, y + Y, 1, hair);
    m.limb(x + 1, y - 11.6, 3.4, x + 6, y - 14.6, 1.2, hair);
    return;
  }
  if (look.lad) {
    // Pushed forward, a little uneven, with the sides cut close
    for (const [a, b, X, Y, w] of [[-6, -9, -9, -4.4, 3.4], [-2, -10, -4, -4, 3.6], [3, -10, 2, -5, 3.6], [7, -9, 8, -4.6, 3.2]]) m.limb(f + a, y + b, w, f + X, y + Y, 1.2, hair);
    m.limb(x + 1, y - 12, 2.2, x + 5, y - 14.4, 1, hair);
    // The party at the back shows on both sides of the neck
    if (Math.abs(t) > 0.4) {
      // Side-on: cropped above the ear, and the ear itself
      m.next().ball(x - side * 6.6, y + 1.6, 2.4, 3, look.skin).dot(Math.round(x - side * 6.6), y + 1, 1, 2, ramp(look.skin)[2]).dot(Math.round(x - side * 4), y - 1, 2, 3, solid(between(look.skin, hair, 0.7)));
    } else for (const k of [-1, 1]) m.next().limb(x + k * 9, y + 7, 1.4, x + k * 9 + sway * 0.6, y + 10.6, 1.5, hair).limb(x + k * 9 + sway * 0.6, y + 10.6, 1.4, x + k * 10 + sway, y + 12.4, 0.7, hair);
    return;
  }
  if (look.poof) {
    // Big, springy and black, short at the sides and long at the neck
    for (const [a, b, s] of [[-11, -7, 4.2], [-7, -11.4, 4.8], [-1, -13.4, 5.2], [5.6, -12.4, 5], [10.6, -8, 4.4], [-5, -8, 3.8], [2, -8.8, 3.8], [7.6, -6.6, 3.2]]) m.next().ball(f + a, y + b, s, s * 0.92, hair);
    for (const k of [-1, 1]) if (Math.abs(t) < 0.3 || side === -k) for (let i = 0; i < 3; i++) m.next().ball(x + k * [11.4, 12, 10.4][i] + sway * i * 0.3, y + 6 + i * 4.4, 3.2, 3, hair);
    return;
  }
  if (style === "bobwave") {
    const near = Math.abs(t) > 0.4;
    m.ball(f - 5, y - 8, 7.6, 4.6, hair, { tilt: -0.4 }).ball(f + 6, y - 8, 7, 4.4, hair, { tilt: 0.45 });
    for (const k of [-1, 1]) if (!near || side === -k) {
      const lx = x + k * 11.8 + t * 1.5;
      m.next().limb(lx - k * 0.6, y - 5, 2.5, lx + k * 1.4, y + 1, 2.6, hair).limb(lx + k * 1.4, y + 1, 2.6, lx - k * 0.6 + sway * 0.4, y + 7, 2.4, hair).limb(lx - k * 0.6 + sway * 0.4, y + 7, 2.2, lx + k * 1.8 + sway * 0.6, y + 10, 0.9, hair);
    }
    return;
  }
  if (style === "curly" || style === "puff") {
    for (const [a, b, s] of [[-10, -6, 4.5], [-5, -9.5, 5], [1, -10.5, 5], [7, -9, 5], [11, -5, 4]]) m.ball(f + a, y + b, s, s * 0.9, hair);
    return;
  }
  if (style === "messy") {
    for (const [a, b, X, Y] of [[-4, -9, -11, -3], [0, -10, -4, -3], [4, -10, 4, -4], [8, -8, 12, -3]]) m.limb(f + a, y + b, 4.4, f + X, y + Y, 1.6, hair);
    m.limb(x + 3, y - 11, 3, x + 8, y - 16, 1, hair);
    return;
  }
  if (style === "curls") {
    for (const [a, b, s] of [[-11, -4, 3.8], [-9, -9, 4.4], [-4, -11.6, 4.6], [2, -12, 4.6], [8, -10, 4.6], [11.4, -5, 3.8], [-5, -7, 3.6], [1, -8, 3.6], [6.4, -6.6, 3.4]]) m.next().ball(f + a, y + b, s, s * 0.92, look.silver && [-9, 6.4].includes(a) ? look.silver : hair);
    const near = Math.abs(t) > 0.4;
    for (const k of [-1, 1]) if (!near || side === -k) for (let i = 0; i < 3; i++) m.next().ball(x + k * [12.6, 13, 11.8][i] + t * 1.5 + sway * i * 0.2, y + 1 + i * 5, 3.3, 3.2, look.silver && i === 1 ? look.silver : hair);
    return;
  }
  if (style === "wavy") {
    for (const [a, b, s] of [[-10, -6, 3.6], [-6, -9, 4.6], [0, -10.5, 4.8], [6, -9.6, 4.8], [10.5, -6, 3.8]]) m.ball(f + a, y + b, s + 0.8, s * 0.8, hair, { tilt: -0.5 });
    m.limb(x + 1, y - 12, 2.6, x + 6, y - 15, 1.2, hair);
    return;
  }
  if (look.frizz) {
    // Never brushed, never sorry
    for (const [a, b, X, Y] of [[-10, -6, -13.6, -8], [10, -7, 13.6, -9.4], [-12, 0, -15.4, 0], [12, 1, 15.4, 0.4], [-12, 9, -15.6, 11], [12, 9, 15.4, 11.6], [2, -13, 5, -15.4]]) m.limb(x + a, y + b, 2.6, x + X + sway * 0.6, y + Y, 1, hair);
  }
  // A side-swept fringe with a parting.
  m.ball(f - 6, y - 7.5, 7, 4.8, hair, { tilt: -0.45 }).ball(f + 5.5, y - 8, 7.6, 4.6, hair, { tilt: 0.4 });
  // Business in front, party over the shoulders.
  if (style === "mullet") for (const k of [-1, 1]) if (Math.abs(t) < 0.3 || side === -k) m.next().limb(x + k * 10.4, y + 6, 1.8, x + k * 9.6 + sway, y + 14, 2.9, hair).limb(x + k * 9.6 + sway, y + 14, 2.8, x + k * 11.6 + sway, y + 17, 1.1, hair);
  if (style === "medium" || style === "waves") {
    // Front locks to the shoulders, straight or in waves. One can be dyed.
    const near = Math.abs(t) > 0.4;
    for (const k of [-1, 1]) if (!near || side === -k) {
      const lx = x + k * 12 + t * 1.5, tone = hair;
      m.next();
      if (look.wave) {
        // Nearly straight, with one soft bend and a silver strand
        m.limb(lx, y - 5, 2.8, lx + k * 1.4, y + 3, 2.7, tone).limb(lx + k * 1.4, y + 3, 2.7, lx - k * 0.4 + sway * 0.4, y + 12, 2.2, tone);
        m.next().limb(lx + k * 0.4, y - 4, 0.8, lx + k * 1.8, y + 3, 0.8, look.silver).limb(lx + k * 1.8, y + 3, 0.8, lx + sway * 0.4, y + 10, 0.6, look.silver);
      } else if (style === "medium") m.limb(lx, y - 5, 2.6, lx - k * 0.4 + sway * 0.4, y + 11, 2.2, tone);
      else m.limb(lx - k, y - 6, 2.4, lx + k * 0.8, y + 1, 2.6, tone).limb(lx + k * 0.8, y + 1, 2.6, lx - k * 1.4 + sway * 0.5, y + 8, 2.5, tone).limb(lx - k * 1.4 + sway * 0.5, y + 8, 2.5, lx + k * 0.6 + sway, y + 15, 1.6, tone);
    }
    if (look.streak && !(near && side > 0)) {
      const at = x + 12 + t * 1.5;
      m.next().limb(f + 5, y - 11, 0.9, f + 10.5, y - 6, 1.2, look.streak);
      if (style === "medium") m.limb(at - 0.4, y - 5, 1.2, at - 0.8 + sway * 0.4, y + 11, 1.1, look.streak);
      else m.limb(at - 0.6, y - 5, 1.2, at + 1, y + 1, 1.2, look.streak).limb(at + 1, y + 1, 1.2, at - 1.2 + sway * 0.5, y + 8, 1.1, look.streak).limb(at - 1.2 + sway * 0.5, y + 8, 1.1, at + 0.6 + sway, y + 15, 0.7, look.streak);
    }
    return;
  }
  if (style !== "short" && style !== "pony" && style !== "beard" && style !== "bigbeard" && style !== "mullet") {
    const near = Math.abs(t) > 0.4;
    if (!near || side > 0) m.limb(x - 11.5 + t * 1.5, y - 4, 2.6, x - 11 + t * 1.5, y + 7, 1.7, hair);
    if (!near || side < 0) m.limb(x + 11.5 + t * 1.5, y - 4, 2.6, x + 11 + t * 1.5, y + 7, 1.7, hair);
  }
}
function bloom(m, x, y, color, size = 1) {
  m.next();
  for (let i = 0; i < 5; i++) m.ball(x + Math.cos(i * 1.257 - 1.57) * 2.2 * size, y + Math.sin(i * 1.257 - 1.57) * 2.2 * size, 1.7 * size, 1.7 * size, color);
  m.dot(x, y, 1, 1, solid("#ffc648"));
}
function hat(m, x, y, t, side, look, p) {
  const { extra, top, trim, hair } = look,
    f = x + t * 2;
  m.next();
  if (extra === "santa") {
    // It flops over to one side
    m.ball(x, y - 9.4, 12.6, 8, "#cf3a3c", { floor: y - 7 }).limb(x, y - 13, 6, x + side * 9, y - 15, 3, "#cf3a3c").limb(x + side * 9, y - 15, 3, x + side * 14, y - 8, 1.8, "#cf3a3c");
    m.next().limb(x - 11 + t, y - 7.6, 2.5, x + 11 + t, y - 7.6, 2.5, "#fffaf2").next().ball(x + side * 14.4, y - 5.6, 3, 3, "#fffaf2");
  } else if (extra === "flowers") {
    bloom(m, x - 8 - t * 3, y - 8, "#fff4d8");
    bloom(m, x - 3 - t * 3, y - 11, "#ff9572");
  } else if (extra === "bun") bloom(m, x - 8 - t * 3, y - 9, trim);
  else if (extra === "beanie") {
    m.ball(x, y - 8, 13, 8.6, top).next().limb(x - 11 + t, y - 6, 2.7, x + 11 + t, y - 6, 2.7, trim).next().ball(x - t * 2, y - 17, 3.4, 3.2, trim);
    for (let i = -10; i < 11; i += 4) m.dot(x + i + t, y - 7, 1, 3, ramp(trim)[2]);
  } else if (look.cap) {
    // A ball cap: facing us the bill comes forward, side-on it sticks out
    const [crown, bill, badge] = look.cap;
    m.ball(x, y - 7.4, 13, 8.8, crown, { floor: y - 4 }).next();
    if (Math.abs(t) < 0.45) m.ball(x + t * 5, y - 4.6, 10.4, 2.6, bill, { gloss: 1 }).dot(Math.round(x + t * 5) - 2, y - 12, 5, 3, solid(badge));
    else m.ball(x + side * 11.6, y - 4.8, 8, 2.1, bill).dot(Math.round(x + side * 6) - 1, y - 12, 3, 3, solid(badge));
    m.dot(x, y - 16, 2, 1, solid(bill));
  } else if (extra === "cap") {
    m.ball(x, y - 8, 13, 8.4, top).next().ball(x + side * 10, y - 5, 9, 2.4, trim).dot(f - 2, y - 12, 4, 3, solid(trim));
  } else if (extra === "onward") {
    m.ball(x, y - 7, 13.4, 10, "#2a2833", { gloss: 1, floor: y - 5 }).next();
    if (Math.abs(t) < 0.3) {
      m.limb(x - 9 + t * 4, y - 5, 1.4, x + 9 + t * 4, y - 5, 1.4, "#1d1b25");
      ["111 111 101 111 111 110", "101 101 101 101 101 101", "101 101 111 111 110 101", "111 101 111 101 101 110"].forEach((row, j) => [...row.replace(/ /g, "0")].forEach((bit, i) => bit === "1" && m.dot(Math.round(x + t * 4) - 11 + i, y - 12 + j, 1, 1, glint)));
    } else {
      m.ball(x + side * 11, y - 5.4, 8, 2, "#1d1b25");
      // Seen from the side the word folds away round the front.
      for (let i = 0; i < 9; i += 2) m.dot(x + side * 9 - i * side, y - 10, 1, i % 4 ? 3 : 2, glint).dot(x + side * 9 - i * side, y - 8, 1, 1, glint);
    }
  } else if (extra === "shades") {
    for (const k of [-1, 1]) m.slab(f + t * 3 + k * 4.6 - 3, y - 1, 7, 5, "#3d3358", { corner: 1, gloss: 1 }).dot(f + t * 3 + k * 4.6 - 2, y, 2, 1, solid("#b9a8e8"));
    m.dot(f + t * 3 - 2, y, 4, 1, solid("#3d3358"));
  } else if (extra === "sunhat") {
    m.ball(x, y - 6, 18, 4, "#f2c879").next().ball(x, y - 10, 10.5, 7.5, "#ffdf95").next().slab(x - 10, y - 8, 21, 3, top);
  } else if (extra === "phones") {
    for (let a = 0; a <= 12; a++) m.ball(x + Math.cos(Math.PI + (a / 12) * Math.PI) * 13.6, y + Math.sin(Math.PI + (a / 12) * Math.PI) * 14, 1.4, 1.4, "#4a4466");
    if (Math.abs(t) < 0.4) m.next().ball(x - 13, y + 1, 3.2, 4.8, "#ff8f5e").ball(x + 13, y + 1, 3.2, 4.8, "#ff8f5e");
    else m.next().ball(x - side * 7, y + 1, 4, 5, "#ff8f5e", { gloss: 1 });
  } else if (extra === "beret") m.ball(x - 2, y - 10, 13, 5.4, "#d1495b", { tilt: -0.16 }).next().limb(x - 3, y - 15, 1, x - 2, y - 17, 1, "#d1495b");
  else if (extra === "sailor") m.slab(x - 10, y - 17, 21, 9, "#ffffff", { corner: 3 }).next().slab(x - 12 + t, y - 10, 25, 4, "#33568f").next().ball(f, y - 13, 2, 2, "#ffcb76");
  else if (extra === "fox") {
    for (const k of [-1, 1]) m.next().limb(x + k * 8 - t, y - 9, 4.4, x + k * 10 - t, y - 18, 1.2, hair).limb(x + k * 8 - t, y - 9, 2, x + k * 9.4 - t, y - 14, 0.8, "#ffd9c0");
    for (const k of [-1, 1]) m.dot(f + t * 3 + k * 8 - 1, y + 5, 3, 1, solid("#d8483f"));
  } else if (extra === "crown") {
    m.slab(x - 10 + t, y - 11, 21, 4, "#d6f4ff", { gloss: 1 });
    for (const [k, h] of [[-8, 5], [-3, 8], [3, 8], [8, 5]]) m.limb(x + k + t, y - 10, 1.8, x + k + t, y - 11 - h, 0.7, "#a9e4ff", { gloss: 1 });
  } else if (extra === "helmet") {
    m.next().limb(x - 7, y + 12, 3, x + 7, y + 12, 3, "#e8e8f0");
    p.glass = true;
  } else if (extra === "alien") {
    for (const k of [-1, 1]) m.limb(x + k * 5, y - 11, 1, x + k * 9, y - 18, 1, hair).ball(x + k * 9, y - 19, 2.6, 2.6, "#ffe45e", { gloss: 1 });
  }
}
const lookCache = {};
function lookOf(id) {
  if (lookCache[id]) return lookCache[id];
  if (id === "critic") return (lookCache[id] = { hair: "#4a3f4c", skin: "#eab88f", top: "#33303d", trim: "#e2504a", pants: "#33303d", shoes: "#2a2430", style: "beard", outfit: "coat", extra: "beret", glasses: true, blush: "#ff9d8c" });
  if (id === "santa") return (lookCache[id] = { hair: "#f4f1ee", skin: "#ffcfb4", top: "#cf3a3c", trim: "#fffaf2", pants: "#cf3a3c", shoes: "#2f2a30", style: "bigbeard", outfit: "coat", extra: "santa", build: true, wide: 2.4, glasses: true, rim: "#e0b34a", brow: "#e6e2de", blush: "#ff8f7c" });
  const [, hair, , skin, top, trim, extra] = regulars[id],
    [style, outfit] = looks[id],
    more = friendLooks[id],
    glasses = !!more?.glasses;
  return (lookCache[id] = {
    hair, skin, top, trim, extra, style, outfit, glasses,
    pants: outfit === "scrubs" ? top : outfit === "suit" ? "#d6d6e6" : outfit === "metal" ? "#8c96a8" : ["#51486e", "#5a6a94", "#6b4a56", "#4d6a66"][id % 4],
    shoes: ["#f4ead8", "#7a4a3a", "#e4705c", "#3e3a58"][id % 4],
    blush: ["#a86144", "#b87850", "#a86a44", "#8a5236", "#653a2a"].includes(skin) ? "#d9705c" : "#ff9d8c",
    ...more, glasses,
    baby: kids.some((k) => k.carried && k.of === id),
  });
}
const guestArea = [-24, -64, 48, 68];
// The bubble helmet needs see-through glass, so it is painted over the sprite.
function visor(x, y) {
  c.globalAlpha = 0.28;
  oval(x, y, 15, 14, "#bfe6ff");
  c.globalAlpha = 1;
  for (let i = 0; i < 56; i++) {
    const a = (i / 56) * tau;
    r(x + Math.cos(a) * 15.4, y + Math.sin(a) * 14.6, 1, 1, "#f2f6ff");
  }
  line(x - 9, y - 6, x - 5, y - 10, "#ffffff", 2);
}
function cupInHand(m, x, y, color, lift = 0) {
  const i = drinkColors.indexOf(color),
    Y = y - lift,
    px = (dx, dy, w, h, hex) => m.dot(x + dx, Y + dy, w, h, solid(hex));
  m.next();
  if (color === "beer") {
    // A proper mug, with a head on it
    m.limb(x + 5, Y - 7, 0.9, x + 5, Y - 3, 0.9, "#d8e6ea").next().slab(x - 3, Y - 9, 8, 10, "#e8a52e", { corner: 1, gloss: 1 }).dot(x - 1, Y - 6, 1, 5, solid("#ffd77a")).dot(x + 2, Y - 6, 1, 5, solid("#ffd77a"));
    m.next().ball(x - 1.4, Y - 9.4, 2.4, 2, "#fffaf0").ball(x + 2, Y - 9.8, 2.8, 2.2, "#fffaf0");
    return;
  }
  if (i === 4 || i === 8 || i === 7) {
    // See-through cups: what's in them shows.
    const [low, mid, high] = i === 4 ? ["#3a2019", "#6b3d2c", "#b07848"] : i === 8 ? ["#c9506f", "#ee92a8", "#ffd3da"] : ["#fff6e6", "#b9d889", "#6fa84c"];
    m.limb(x + 1, Y - 9, 0.6, x + 2, Y - 13, 0.6, i === 7 ? "#f2e2c0" : "#ff8f86").next().slab(x - 3, Y - 9, 7, 9, "#e2f3f7", { corner: 1 });
    px(-2, -3, 5, 2, low); px(-2, -5, 5, 2, mid); px(-2, -7, 5, 2, high);
    if (i !== 7) px(-1, -7, 2, 2, "#f4fcff"), px(1, -5, 2, 2, "#d6eef5");
    px(-3, -8, 1, 7, "#ffffff");
  } else if (i === 5 || i === 3) {
    m.limb(x + 4, Y - 5, 0.8, x + 4, Y - 3, 0.8, i === 3 ? "#d96a50" : "#fff6e6").next().slab(x - 3, Y - 7, 7, 7, i === 3 ? "#d96a50" : "#fff6e6", { corner: 1, round: 0.8 });
    px(-2, -7, 5, 1, "#4a2a20"); px(-1, -7, 3, 1, "#d99a55");
  } else if (i === 6) {
    m.limb(x + 5, Y - 6, 0.8, x + 5, Y - 3, 0.8, "#fff6e6").next().slab(x - 4, Y - 8, 9, 8, "#fff6e6", { corner: 1, round: 0.8 });
    px(-3, -8, 7, 2, "#c98a52"); px(-1, -8, 3, 1, "#fff8ea"); px(0, -7, 1, 1, "#fff8ea");
  } else if (i === 1) {
    m.slab(x - 3, Y - 9, 7, 9, "#dfeef2", { corner: 1 });
    px(-2, -6, 5, 5, "#5a3226"); px(-2, -8, 5, 2, "#d9ab72"); px(-3, -4, 7, 2, color);
  } else {
    m.slab(x - 3, Y - 9, 7, 9, i === 9 ? "#e8cfa4" : "#fff6e6", { corner: 1 }).dot(x - 3, Y - 6, 7, 3, solid(color)).next().slab(x - 4, Y - 10, 9, 2, i === 2 ? "#fff6e6" : "#7a4a3c", { corner: 1 });
    if (i === 9) px(0, -5, 1, 1, "#5a3226");
  }
}
// An umbrella on a tilted shaft that runs from the hand, behind the head, to the
// middle of the canopy. stage: 1 still furled, 2 opening, 3 open.
const canopyMid = [-4, -55];
function brollyShaft(m, [hx, hy], stage, color) {
  const [cx, cy] = canopyMid;
  // A crook below the hand, then the shaft.
  m.limb(hx + 0.6, hy + 5, 0.9, hx + 2.6, hy + 6.5, 0.9, "#8a5a3c").limb(hx, hy, 0.9, hx + 0.6, hy + 5, 0.9, "#8a5a3c");
  m.next().limb(hx, hy, 0.7, cx, cy - (stage === 3 ? 6 : 0), 0.7, "#c3a27e");
  if (stage === 1) m.next().limb(hx + 1, hy - 8, 3, cx, cy, 1.2, color);
  m.next();
}
function brollyTop(m, stage, color, trim) {
  if (stage < 2) return;
  const [cx, cy] = canopyMid,
    wide = stage === 3 ? 19 : 11,
    tall = stage === 3 ? 15 : 18,
    ribs = [-1, -0.8, -0.31, 0.31, 0.8, 1].map((k) => k * wide),
    lean = (x) => cy - x * 0.08;
  // The far side of the cloth, seen under the rim.
  m.next();
  for (let x = 2 - wide; x < wide - 1; x++) m.slab(cx + x, lean(x) - 4, 1, 4, color, { corner: 0, round: 0, level: 1 });
  m.next();
  for (let x = -wide; x <= wide; x++) {
    let panel = ribs.findIndex((edge) => x < edge) - 1;
    if (panel < 0) panel = 4;
    const along = (x - ribs[panel]) / (ribs[panel + 1] - ribs[panel]),
      foot = lean(x) - Math.sin(Math.max(0, Math.min(1, along)) * Math.PI) * 2.6,
      head = lean(x) - tall * Math.sqrt(Math.max(0, 1 - (x / (wide + 0.8)) ** 2)),
      cloth = panel % 2 ? trim : color,
      side = x < -wide * 0.55 ? 3 : x < wide * 0.25 ? 4 : x < wide * 0.7 ? 3 : 2;
    m.slab(cx + x, head, 1, Math.max(1, foot - head), cloth, { corner: 0, round: 0, level: side });
    // Light along the crown, shade along the hem, a stitched rib between panels.
    if (Math.abs(x) < wide * 0.6) m.slab(cx + x, head, 1, 1, cloth, { corner: 0, round: 0, level: 5 });
    m.slab(cx + x, foot - 1, 1, 1, cloth, { corner: 0, round: 0, level: Math.max(1, side - 1) });
    if (along < 1 / (ribs[panel + 1] - ribs[panel]) && Math.abs(x) < wide) m.slab(cx + x, head + 1, 1, Math.max(1, foot - head - 1), cloth, { corner: 0, round: 0, level: side - 1 });
  }
  m.next().limb(cx, lean(0) - tall, 0.8, cx, lean(0) - tall - 3, 0.6, "#c3a27e");
}
// mode: walk, idle, look, order, happy, sip
function guest(id, x, y, mode, k, { holding = null, treat = "", way = -1, seconds = 0, brolly = 0, flowers = 0 } = {}) {
  c.save();
  c.translate(snap(x), snap(y));
  const look = lookOf(id),
    n = +id || 0,
    blink = (seconds + n * 0.7) % 3.7 < 0.14;
  // The hand on our side of them once they turn to walk.
  const near = way < 0 ? "handR" : "handL";
  let pose, slot, feet = 0, lift = 0;
  if (mode === "walk") {
    // One picture for every pixel walked.
    const at = k * stepLength,
      f = ((Math.floor(at) % stepLength) + stepLength) % stepLength;
    pose = walkPose(f / stepLength, way);
    feet = snap(x - way * (at - Math.floor(at))) - snap(x);
    // A cup travels level in front of them, with a sip on the way.
    const sipping = holding && k % 4 > 1.6 && k % 4 < 2.5;
    if (holding) pose[near] = sipping ? [way * 9, -23] : [way * (brolly ? 6 : 9), brolly ? -12.5 : -14.5];
    // Nothing in front of the baby
    if (look.baby && holding) pose[near] = sipping ? pose[near] : [way * 13, -15];
    if (sipping) pose.eyes = "shut";
    slot = "w" + f + way + (sipping ? "s" : "");
  } else if (mode === "happy") {
    // Dip, hop with the cup held high, land soft.
    const f = Math.min(7, Math.floor(k * 8)),
      jump = 7.4 * Math.sin(Math.PI * Math.max(0, Math.min(1, (k - 0.22) / 0.54))),
      dip = [1, 2, 0, 0, 0, 0, 2, 1][f],
      up = [-22, -20, -31, -34, -34, -32, -27, -24][f];
    pose = { ...rest, eyes: "happy", mouth: "open", bob: dip, head: f === 6 ? 1 : 0, sway: [0, 0, -1, 0, 1, 1, 0, 0][f], handL: [-13 - (f > 1 && f < 6 ? 1 : 0), up + 5], handR: [13 + (f > 1 && f < 6 ? 2 : 0), up], footL: [f > 1 && f < 6 ? -5 : -4, 0], footR: [f > 1 && f < 6 ? 5 : 4, 0] };
    lift = snap(jump);
    slot = "h" + f;
  } else if (mode === "order") {
    const f = Math.floor(k * 4) % 4;
    pose = { ...idlePose(0), turn: 0.35, mouth: f % 2 ? "open" : "smile", handR: [14, -26 - (f % 2) * 2] };
    slot = "o" + (f % 2);
  } else if (mode === "pat") {
    pose = patPose(k);
    slot = "pat" + (Math.floor(k * 8) % 8);
  } else if (mode === "sip") {
    pose = { ...rest, turn: -0.4, eyes: "shut", mouth: "smile", handL: [-9, -25] };
    slot = "s";
  } else {
    const f = Math.floor(k * 6 + n * 3) % 8,
      gaze = mode === "look" ? [-0.5, 0, 0.5][Math.floor(seconds * 0.4 + n) % 3] : 0;
    pose = { ...idlePose(f / 8), turn: gaze };
    slot = "i" + f + gaze;
    const habit = !holding && !brolly && !flowers && habitOf(id, seconds),
      air = habit ? 0 : Math.round(breeze(x) * 3);
    if (air) {
      // Hair and hems go with the breeze.
      pose = { ...idlePose(f > 3 ? 0.5 : 0), turn: gaze, sway: air * 1.1 };
      slot = "a" + (f > 3) + gaze + air;
    }
    if (habit) {
      pose = { ...rest, ...habit.pose };
      slot = "q" + habit.f;
    }
  }
  if (blink && pose.eyes === "open") {
    pose.eyes = "shut";
    slot += "b";
  }
  if (holding) {
    slot += holding;
    const color = holding === "Beer" ? "beer" : drinkColors[stations.findIndex((s) => s[1] === holding)] || "#b9693e",
      hand = mode === "walk" ? near : "handR";
    const month = monthlyNamed(holding);
    pose.after = (m, p, by) => (month ? monthlySmall(m, p[hand][0], p[hand][1] + by + 1, month) : cupInHand(m, p[hand][0], p[hand][1] + by + 1, color));
  }
  // A cookie or a burrito goes in the other hand.
  if (treat && !brolly && !look.cane && !look.baby) {
    slot += treat;
    const hand = mode === "walk" ? (near === "handL" ? "handR" : "handL") : "handL",
      drinkToo = pose.after;
    if (mode === "walk") pose[hand] = [way * 2, -12];
    pose.after = (m, p, by) => {
      drinkToo?.(m, p, by);
      const [x, y] = [p[hand][0], p[hand][1] + by - 2];
      if (treat === "burrito") burrito(m, x, y, 0.9);
      else m.next().ball(x, y, 3.6, 3.2, "#d99a52", { gloss: 1 }).dot(x - 2, y - 1, 1, 1, solid("#5a3427")).dot(x + 1, y - 2, 1, 1, solid("#5a3427")).dot(x, y + 1, 1, 1, solid("#5a3427"));
    };
  }
  // Flowers are carried at his side, where they don't hide his face.
  if (flowers) {
    slot += "f" + flowers;
    const side = mode === "walk" ? way : 1;
    pose[mode === "walk" ? near : "handR"] = [side * 11, -13];
    pose.after = (m, p, by) => wrapped(m, side * 12, by - 15, flowers - 1, side);
  }
  // One hand for the umbrella, wherever they are and whatever else they carry.
  if (brolly) {
    slot += "u" + brolly;
    pose.handL = [-13, -19 - (pose.bob || 0) * 0.5];
    const drinkToo = pose.after;
    pose.behind = (m, p, by) => brollyShaft(m, [p.handL[0], p.handL[1] + by], brolly, look.top);
    pose.after = (m, p, by) => {
      drinkToo?.(m, p, by);
      brollyTop(m, brolly, look.top, look.trim);
    };
  }
  // A cane goes in the free hand, and stands on the ground.
  if (look.cane && !brolly && mode !== "happy") {
    const lead = mode === "walk" ? way : -1,
      swing = mode === "walk" ? Math.sin(k * tau) * 2 : 0;
    pose.handL = [mode === "walk" ? lead * 11 + swing : -13, -13];
    pose.item = (m, p, by) => m.next().limb(p.handL[0] - 2, p.handL[1] + by - 2, 1.1, p.handL[0] + 1, p.handL[1] + by - 2.4, 1.2, "#b8743f").limb(p.handL[0], p.handL[1] + by - 2, 1, p.handL[0] + lead * 2, -0.5, 1, "#b8743f");
    slot += "c" + Math.round(swing);
  }
  pose.k = k;
  // Everyone bounds along on the Moon, a little on Mars, and on trampolines most of all.
  const floaty = { 4: 9, 6: momentOn() ? 15 : 10, 7: 5, 16: 3, 17: 11 }[save.place];
  if (floaty && !home && !(save.place === 6 && inside()) && mode === "walk") lift = snap(Math.abs(Math.sin(k * Math.PI)) * floaty);
  const body = () => stamp("g" + id + slot + (glare() ? "g" : ""), 0, 0, brolly ? [-34, -80, 62, 84] : guestArea, (m) => figure(m, dimmed(look), pose), undefined, feet);
  if (floorPass !== "body") sunShadow(0, 0, 20, 14), mirrored(body, lift);
  if (floorPass === "mirror") return c.restore();
  c.translate(0, -lift);
  litBy(x, body);
  if (look.extra === "helmet") visor(pose.turn * 1.2, -36 + Math.round(pose.bob));
  if (holding && hot(holding) && mode === "walk" && pose[near][1] > -20) wisp(pose[near][0], pose[near][1] - 8, seconds, 11);
  // Drops bouncing off the top.
  if (brolly === 3) for (let i = 0; i < 3; i++) {
    const q = (seconds * 2.3 + i / 3 + n * 0.17) % 1,
      sx = -4 + Math.sin(i * 2.4 + Math.floor(seconds * 2.3 + i / 3) * 1.7) * 13;
    r(sx, -71 + Math.abs(sx + 4) * 0.4 - Math.sin(q * Math.PI) * 4, 1, 1, "#e6f5ff");
  }
  c.restore();
}

// ---- Keke
// At the stand she wears her waffle henley with the sleeves pushed up. In the shop
// it's the green tee, hair tied low and a towel over her shoulder.
const kekeLook = (wearing = save.apron, work = indoors()) => {
  const [, , apron, trim] = aprons[wearing];
  return {
    hair: "#c25f32", hair2: "#f4cf86", skin: "#ffd9bd", pants: "#4a4458", shoes: "#c9573f", style: "keke", extra: "keke", build: 1, blush: "#ff9a90", apron, apronTrim: trim, bare: true,
    ...(work ? { top: "#6d7d52", trim: "#56653f", outfit: "work", work, towel: true } : { top: "#8f845c", trim: "#756b48", outfit: "henley" }),
  };
};
// How a new apron or sweater would look on them.
const apronPicture = (i) => picture("apron" + i, [-17, -54, 35, 53], (m) => figure(m, kekeLook(i), { ...rest, turn: 0.12, eyes: "happy", handL: [-12, -15], handR: [10, -17] }));
const sweaterPicture = (i) => picture("sweater" + i, [-19, -33, 40, 35], (m) => dogModel(m, "sit", 0, true, lulusFur, sweaters[i]));
const kettles = ["#a9b4c4", "#7fb0c8", "#d98a5a", "#e8766a", "#8f7bd0", "#58b09a", "#f0b93a", "#f6f0ff"];
const hatBase = hat;
hat = function (m, x, y, t, side, look, p) {
  if (look.extra !== "keke") return hatBase(m, x, y, t, side, look, p);
  // A messy bun, tied in the colour of today's apron.
  if (look.work) return;
  const bx = x + 2 - t * 6;
  m.next().ball(bx, y - 14.6, 5.4, 4.2, look.hair).ball(bx, y - 14.6, 5.4, 4.2, look.hair2, { east: Math.round(bx) - 1 }).limb(bx - 3, y - 13, 1.4, bx + 3, y - 16, 1.4, look.hair).next().ball(bx, y - 11.4, 4, 1.4, look.apron);
};
let lastPress = -1e4,
  lastSale = -1e4,
  lastCheer = -1e4,
  lastHello = -1e4,
  lastOops = -1e4;
// Gooseneck kettle, hanging from the hand that holds it. way: where it pours.
function kettle(m, [hx, hy], tilt, way, color) {
  const s = Math.sin(tilt), co = Math.cos(tilt),
    x = hx + way * 6.4 * co, y = hy + 6.4 * s,
    at = (a, b) => [x + way * (a * co - b * s), y + a * s + b * co];
  m.next().limb(...at(6, 2), 1.5, ...at(7, -10.5), 1.1, color).limb(...at(7, -10.5), 1.1, ...at(9.5, -11.5), 0.9, color);
  m.next().ball(x, y, 6.6, 5.4, color, { gloss: 1, tilt: way * tilt }).next().ball(...at(0, -5.6), 1.9, 1.5, "#5a3d48");
  m.next().limb(...at(-5, -3), 1.2, ...at(-7.5, -1), 1.1, "#5a3d48").limb(...at(-7.5, -1), 1.1, ...at(-5, 4), 1.1, "#5a3d48");
}
// The dripper stands to her right at the cart and to her left in the shop.
const pourWay = () => (indoors() ? 1 : -1);
// She keeps pouring between taps, so her arm never goes up and down with them.
const tapPour = () => pouring || performance.now() - lastPress < 1500;
// Which pose Keke is in right now. She reacts to you before anything else.
function kekePose(now, s) {
  const sold = (now - lastSale) / 1000,
    cheer = (now - lastCheer) / 1000,
    hello = (now - lastHello) / 1000;
  if (now - lastOops < 1300 && !pouring) return ["oops", Math.floor((now - lastOops) / 160) % 2];
  if (cheer < 1.15) return ["cheer", Math.floor(cheer * 9) % 4];
  if (hello < 0.9 && !pouring) return ["wave", Math.floor(hello * 8) % 4];
  if (tapPour()) return ["pour", Math.floor(s * 0.7) % 2];
  if (sold < 0.7) return ["hand", sold < 0.5 ? 0 : 1];
  const w = s % 19;
  if (w > 13 && w < 15.4) return ["wipe", Math.floor(w * 7) % 6];
  if (w > 5 && w < 7) return s % 95 < 19 ? ["juice", Math.floor(w * 4) % 4] : ["glance", 0];
  return ["idle", Math.floor(s * 5) % 8];
}
function kekeAct(kind, f) {
  if (kind === "pour") {
    // Side-on, like at a real bar: the near arm holds the kettle still and the other
    // steadies the stand. Taps change the water, never the arm. f is only a breath.
    const way = pourWay(),
      lift = [way * 9.2, -30.5],
      other = [way * 8, -17];
    return { ...rest, turn: way * 0.72, eyes: "down", mouth: "smile", head: f, handL: way < 0 ? other : lift, handR: way < 0 ? lift : other, tilt: 0.16, kettle: 1 };
  }
  if (kind === "hand") return { ...rest, turn: 0.25, mouth: "open", eyes: "happy", tip: 0.4, handL: [-10, -14], handR: f ? [12, -16] : [14, -20], cup: f ? 0 : 1 };
  if (kind === "wipe") {
    const x = [3, 7, 11, 14, 11, 7][f];
    return { ...rest, turn: 0.15 + x * 0.015, eyes: "down", tip: x * 0.04, handL: [-10, -14], handR: [x, -17], cloth: 1 };
  }
  if (kind === "wave") return { ...rest, turn: 0.2, eyes: "happy", mouth: "open", head: f % 2, handL: [-10, -14], handR: [[15, 17, 18, 17][f], [-33, -32, -30, -32][f]] };
  if (kind === "juice") return { ...rest, turn: 0.2, eyes: f % 4 < 3 ? "shut" : "open", mouth: "o", handL: [-10, -14], handR: [6, -22 - (f % 4 === 1 ? 1 : 0)], juice: 1 };
  if (kind === "cheer") return { ...rest, eyes: "happy", mouth: "open", bob: [1, -3, -4, -2][f], sway: [0, -1, 0, 1][f], handL: [-15, [-27, -32, -34, -32][f]], handR: [15, [-27, -32, -34, -32][f]] };
  if (kind === "oops") return { ...rest, eyes: "shut", mouth: "o", head: 1, tip: f ? 0.5 : -0.5, handL: [-12, -26], handR: [12, -26] };
  if (kind === "glance") return { ...rest, turn: 0.4, handL: [-10, -14], handR: [10, -14] };
  return { ...idlePose(f / 8), handL: [-10, -14], handR: [10, -14] };
}
function kekeModel(m, kind, f, eyes, from, k = 1, air = 0) {
  let pose = kekeAct(kind, f);
  if (air) pose = { ...pose, sway: (pose.sway || 0) + air };
  if (from) pose = blendPose(kekeAct(...from), pose, k);
  if (eyes && pose.eyes === "open") pose.eyes = "shut";
  const way = pourWay(),
    metalColor = kettles[Math.min(save.kettle || 0, kettles.length - 1)];
  if (pose.kettle) pose.item = (n, p, by) => {
    const hand = way < 0 ? p.handR : p.handL;
    kettle(n, [hand[0], hand[1] + by], p.tilt, way, metalColor);
  };
  if (pose.cup) pose.after = (n, p, by) => cupInHand(n, p.handR[0], p.handR[1] + by + 1, "#8a4f38");
  if (pose.juice) pose.after = (n, p, by) => juiceBox(n, p.handR[0], p.handR[1] + by + 1);
  if (pose.cloth) pose.after = (n, p, by) => n.next().slab(p.handR[0] - 4, p.handR[1] + by + 1, 9, 4, "#fff4e2", { corner: 1 }).dot(p.handR[0] - 3, p.handR[1] + by + 3, 7, 1, solid("#f09a8c"));
  figure(m, dimmed(kekeLook()), pose);
}
// Three in-between drawings carry her from one thing to the next.
const acting = { now: ["idle", 0], from: null, at: -1e4 };
function barista(x, s, floor = 180) {
  const now = performance.now(),
    next = kekePose(now, s);
  if (next[0] !== acting.now[0]) Object.assign(acting, { from: acting.now, at: now });
  acting.now = next;
  const tween = Math.floor((now - acting.at) / 45),
    from = tween < 3 && acting.from,
    blink = !from && s % 4.3 < 0.14,
    [kind, f] = next,
    air = kind === "idle" && !from ? Math.round(breeze(x) * 2) : 0;
  litBy(0, () => stamp(["keke", save.apron, save.kettle, indoors(), kind, f, blink, air, glare() ? "g" : "", from ? from + "/" + tween : ""].join(), x, floor, [-34, -60, 68, 62], (m) =>
    kekeModel(m, kind, f, blink, from, [0.3, 0.6, 0.85][tween], air)));
}
// ---- Drinks
const shortCups = ["Espresso", "Moka", "Flat White"];
function drinkModel(m, name) {
  if (monthlyNamed(name)) return monthlyCup(m, monthlyNamed(name));
  if (name === "Beer") return cupInHand(m, 0, 1, "beer");
  const i = Math.max(0, stations.findIndex((s) => s[1] === name)),
    color = drinkColors[i],
    px = (x, y, w, h, hex) => m.dot(x, y, w, h, solid(hex)),
    saucer = (hex, w = 10) => m.ball(0, 0, w, 2.4, hex).next(),
    // The top of a drink seen at an angle, one ring inside another
    top = (y, w, h, rim, inside) => m.next().ball(0, y, w, h, rim, { level: 4 }).next().ball(0, y + 0.2, w - 1.2, h - 0.7, inside, { level: 3 }),
    glass = (x, y, w, h) => m.next().slab(x, y, w, h, "#dcf1f6", { corner: 2, gloss: 1 }),
    ice = (x, y) => (px(x, y, 4, 4, "#cfeaf4"), px(x, y, 3, 1, "#ffffff"), px(x, y, 1, 3, "#f2fbff"));
  if (i === 0) {
    // A round diner mug, black to the brim
    m.limb(7, -10, 1.3, 9.4, -7.5, 1.3, "#fff6e6").limb(9.4, -7.5, 1.3, 7, -3.5, 1.3, "#fff6e6");
    m.next().slab(-7, -13, 14, 14, "#fff6e6", { corner: 2, round: 0.8 });
    px(-7, -5, 14, 1, color); px(-7, -3, 14, 1, color);
    top(-13, 7, 2.6, "#fffaf0", "#3a201a");
    px(-4, -14, 4, 1, "#7a4a34");
  } else if (i === 1) {
    // Straight glass with a thick tan head
    glass(-6, -17, 13, 18);
    px(-5, -12, 11, 11, "#4a281e"); px(-5, -5, 11, 4, "#5f3526"); px(3, -11, 1, 8, "#7d4a34");
    px(-5, -15, 11, 3, "#d9ab72"); px(-5, -16, 11, 1, "#f3d3a0"); px(-3, -14, 2, 1, "#f3d3a0"); px(2, -13, 1, 1, "#f3d3a0"); px(-1, -12, 3, 1, "#a8713f");
    px(-6, -7, 13, 3, color); px(-6, -7, 13, 1, "#c49ad6");
    px(-4, -15, 1, 12, "#ffffff");
  } else if (i === 2) {
    // A little glass server with a wooden collar
    m.limb(0, -10, 3, 0, -16, 5.6, "#dcf1f6", { floor: 1 }).ball(0, -4.5, 8, 5.6, "#dcf1f6", { gloss: 1, floor: 0 });
    m.next().ball(0, -3.4, 6.6, 4, "#8a4a30", { floor: 0 });
    px(-5, -6, 11, 1, "#c98a5a"); px(-6, -5, 1, 3, "#ffffff");
    m.next().slab(-4, -12, 9, 3, "#c98a52", { corner: 1 }); px(0, -9, 1, 2, "#5496b6"); px(-1, -11, 3, 1, "#5496b6");
  } else if (i === 3) {
    saucer("#f1d9b4");
    m.limb(6, -8, 1.2, 9, -6.5, 1.2, "#d96a50").limb(9, -6.5, 1.2, 6, -3.5, 1.2, "#d96a50").next().slab(-6, -10, 13, 10, "#d96a50", { corner: 3, round: 0.8 });
    px(-5, -4, 11, 1, "#ffe0b8");
    top(-10, 6.4, 2.4, "#f0917a", "#3a1f18");
    px(-4, -11, 8, 1, "#b9713c"); px(-3, -9, 2, 1, "#b9713c");
  } else if (i === 4) {
    // Dark at the bottom, amber where the ice is
    m.limb(2, -16, 0.8, 5, -22, 0.8, "#ff8f86");
    glass(-6, -17, 13, 18);
    px(-5, -4, 11, 4, "#2e1914"); px(-5, -7, 11, 3, "#4a281e"); px(-5, -10, 11, 3, "#7d4a30"); px(-5, -13, 11, 3, "#b57a45"); px(-5, -14, 11, 1, "#e2b57c");
    ice(-4, -14); ice(1, -12); ice(-3, -9);
    px(5, -11, 1, 1, "#ffffff"); px(5, -7, 1, 1, "#ffffff"); px(-6, -9, 1, 1, "#ffffff"); px(-5, -16, 1, 13, "#ffffff");
  } else if (i === 5) {
    // A shot in glass, so the layers show, and a spoon beside it
    saucer("#fff6e6");
    glass(-5, -12, 11, 12);
    px(-4, -5, 9, 4, "#2e1712"); px(-4, -7, 9, 2, "#6b3420"); px(-4, -9, 9, 2, "#c27a38"); px(-4, -10, 9, 1, "#f0bd72"); px(-2, -9, 1, 1, "#f0bd72"); px(2, -8, 1, 1, "#e8a85c");
    px(-4, -11, 1, 9, "#ffffff");
    px(7, -2, 1, 1, "#b9c3d0"); px(8, -3, 1, 1, "#dfe6ee"); px(9, -4, 2, 1, "#dfe6ee");
  } else if (i === 6) {
    // A wide cup tipped towards us, with a leaf poured into it
    saucer("#f6e7d0", 11);
    m.limb(8, -8, 1.3, 10.4, -6.5, 1.2, "#fff6e6").limb(10.4, -6.5, 1.2, 7, -3, 1.2, "#fff6e6").next().ball(0, -7, 9, 7.4, "#fff6e6", { floor: 0 });
    top(-10, 9, 5, "#fffaf0", "#c08048");
    for (const [y, w] of [[-13, 1], [-12, 5], [-11, 3], [-10, 7], [-9, 3], [-8, 5], [-7, 1]]) px(-(w >> 1), y, w, 1, "#fff6e4");
    px(0, -12, 1, 5, "#c08048");
  } else if (i === 7) {
    // A tea bowl with a head of fine green foam
    m.slab(-4, -2, 9, 3, "#7a6a72", { corner: 1 }).next().ball(0, -8, 9.4, 7.6, "#8d7a86", { floor: -1, gloss: 1 });
    px(-8, -6, 3, 1, "#c9b7bd"); px(3, -4, 4, 1, "#6a5963");
    top(-10, 9, 4.2, "#a594a0", "#8cc25a");
    for (const [x, y] of [[-5, -11], [-2, -12], [1, -9], [4, -11], [5, -10], [-3, -9]]) px(x, y, 1, 1, "#d4eda4");
    px(-1, -11, 3, 1, "#c3e58e"); px(0, -10, 2, 1, "#5f9a40");
  } else if (i === 8) {
    // A stemmed glass, pink fading up to pale, with a blossom on top
    m.ball(0, 0, 6, 1.6, "#dcf1f6").next().limb(0, -5, 1, 0, -1, 1, "#dcf1f6").next().ball(0, -11, 7.6, 7.4, "#dcf1f6", { gloss: 1 });
    m.next().ball(0, -10, 6.2, 5.6, "#e0708f", { level: 3 });
    px(-6, -11, 13, 2, "#f09ab0"); px(-6, -13, 12, 2, "#fbc3cd"); px(-5, -15, 11, 2, "#ffe3e4");
    ice(-4, -13); ice(1, -11);
    px(3, -17, 3, 1, "#ffb3c4"); px(2, -16, 5, 1, "#ffd3da"); px(3, -15, 3, 1, "#ffb3c4"); px(4, -16, 1, 1, "#ffd766");
    px(-6, -13, 1, 4, "#ffffff");
  } else {
    // To go: kraft sleeve with a bean on it and a dark lid
    m.limb(0, -14, 6.4, 0, -2, 5, "#fff6e6", { floor: 0 }).next().slab(-6, -11, 13, 7, "#c99a5c", { corner: 0, round: 0.8 });
    for (let x = -5; x < 6; x += 2) px(x, -11, 1, 7, "#b98748");
    m.next().ball(0, -7.5, 2.8, 2.3, "#5a3226", { tilt: 0.5 }).dot(0, -9, 1, 2, solid("#e8cfa4")).dot(-1, -7, 1, 2, solid("#e8cfa4"));
    m.next().slab(-7, -17, 15, 3, "#7a4a3c", { corner: 1 }).slab(-6, -19, 13, 2, "#7a4a3c", { corner: 1 }).dot(2, -19, 2, 1, dark);
  }
}
const drinkArea = [-12, -24, 25, 28];
// The same drinks at the size people carry them, for the counter.
function cupModel(m, name) {
  if (shortCups.includes(name)) m.ball(0, 0, 5, 1.2, "#f6e7d0");
  cupInHand(m, 0, shortCups.includes(name) ? 0 : 1, drinkColors[Math.max(0, stations.findIndex((s) => s[1] === name))]);
}
const cup = (name, x, y) => stamp("cup" + name, x, y, [-8, -16, 17, 20], (m) => cupModel(m, name));
const drink = (name, x, y) => stamp("drink" + name, x, y, drinkArea, (m) => drinkModel(m, name));
// A picture of any model for the menus.
const pictures = {};
function picture(id, area, build, cls = "pic") {
  if (!pictures[id]) {
    const m = new Model();
    build(m);
    pictures[id] = m.render(area).toDataURL();
  }
  return '<img alt="" class="' + cls + '" src="' + pictures[id] + '">';
}
function portrait(id, known = true) {
  return picture("p" + id + known, [-17, -57, 34, 36], (m) => {
    figure(m, lookOf(id), { ...rest, turn: 0.15 });
    if (!known) for (const p of m.parts) p.color = p.kind === 3 ? 0 : "#c9a07c";
    if (!known) m.parts = m.parts.filter((p) => p.kind !== 3);
  }, "portrait");
}
// What the first in line would like, in a small bubble by their head
function speech(x, y, name) {
  const light = shadeNow;
  shadeNow = "";
  stamp("wish" + name, x, y, [-14, -26, 29, 32], (m) => {
    m.slab(-11, -23, 23, 21, "#fffaf0", { corner: 5, round: 0.2 }).limb(-4, -4, 2.4, -7, 2, 0.8, "#fffaf0");
    const cup = new Model();
    drinkModel(cup, name);
    for (const p of cup.resize(0.72).parts) {
      p.y -= 7;
      if (p.kind === 1) p.Y -= 7;
      if (p.group) p.group += 1;
      m.parts.push(p);
    }
  });
  shadeNow = light;
}

// ---- Lulu trots about, tilts her head, naps, and accepts pets.
const lulu = { x: -22, y: 226, to: -22, face: -1, mood: "sit", until: 4, hop: 0, stride: 0, tired: false, inBed: false };
// Where Lulu may wander: clear of the sandwich board outside, and between the
// PICKUP and ORDER signs indoors.
const dogRange = () => (inside() ? [-11, 11] : [save.staff > 1 ? -20 : -34, -4]);
function moveDog(dt, s) {
  if (chase.on && !chase.view) {
    const spot = [dogRange()[0] + 6, inside() ? 220 : 226];
    if (running(spot, dt)) return void Object.assign(lulu, { x: chase.x, y: chase.y, mood: "walk" });
    Object.assign(lulu, { x: spot[0], to: spot[0], y: spot[1], mood: "sit", until: s + 5 });
  }
  if (luluDigs(dt) || luluCares(dt, s)) return void (lulu.hop = Math.max(0, lulu.hop - dt * 2.4));
  const [from, to] = dogRange();
  // Coming back from wherever she was, she walks; she doesn't jump.
  if (lulu.mood === "walk" && (lulu.x < from - 1 || lulu.x > to + 1)) return void trot([lulu.x < from ? from + 1 : to - 1, inside() ? 220 : 226], dt * 40);
  lulu.x = Math.max(from, Math.min(to, lulu.x));
  lulu.to = Math.max(from, Math.min(to, lulu.to));
  lulu.hop = Math.max(0, lulu.hop - dt * 2.4);
  if (lulu.mood === "walk") {
    const d = lulu.to - lulu.x,
      go = Math.min(Math.abs(d), dt * 15);
    lulu.face = d > 0 ? 1 : -1;
    lulu.x += Math.sign(d) * go;
    lulu.stride += go / 15;
    if (Math.abs(d) < 1 && lulu.tired) Object.assign(lulu, { mood: "nap", tired: false, inBed: true, until: s + 14 + Math.random() * 16 });
    else if (Math.abs(d) < 1) Object.assign(lulu, { mood: "sit", until: s + 5 + Math.random() * 8 });
  } else if (s > lulu.until) {
    // She sleeps in her bed, and sleepier at night.
    const roll = Math.random() + (phase() === "night" ? 0.15 : 0);
    if (roll < 0.4 || lulu.inBed) Object.assign(lulu, { mood: "walk", inBed: false, to: from + Math.random() * (to - from) });
    else if (roll < 0.52) Object.assign(lulu, { mood: "scratch", until: s + 1.8 });
    else if (roll < 0.62) Object.assign(lulu, { mood: "stretch", until: s + 2.2 });
    else if (roll < 0.76) Object.assign(lulu, { mood: "wash", until: s + 4 });
    else Object.assign(lulu, { mood: "walk", tired: true, to: bedSpot()[0] });
  }
  const [, bedY] = bedSpot(),
    want = lulu.inBed ? bedY - 2 : lulu.tired && Math.abs(lulu.to - lulu.x) < 5 ? bedY : inside() ? 220 : 226;
  lulu.y += Math.sign(want - lulu.y) * Math.min(Math.abs(want - lulu.y), dt * 24);
}
// A small cream dog, mostly Chihuahua: big ears, a neat pointed nose,
// thin legs and a curled tail. Sweaters go over the top.
const lulusFur = { coat: "#f2dcb4", light: "#fff6e2", tan: "#d9ab72", nose: "#3a2a30" };
function dogModel(m, mood, f, happy, fur = lulusFur, sweater = sweaters[save.coat]) {
  const { coat, light, tan, nose } = fur,
    [, , wool, trim] = sweater,
    k = (f / 8) * tau,
    dark2 = solid(nose),
    head = (x, y, eyes, tilt = 0, tongue = false) => {
      // Ears first: tall, wide at the base, pink inside.
      m.next();
      for (const e of [-1, 1]) {
        const ex = x + e * 4 + tilt, ey = y - 3 + e * tilt * 0.6;
        m.limb(ex, ey, 3.5, ex + e * 4.4, ey - 7.4, 1.1, fur.ear || coat);
      }
      m.next();
      for (const e of [-1, 1]) m.limb(x + e * 4.7 + tilt, y - 5 + e * tilt * 0.6, 1.6, x + e * 7.3 + tilt, y - 8.6 + e * tilt * 0.6, 0.6, "#f2a99a");
      m.next().ball(x, y, 6.6, 5.9, coat).ball(x + 1.4, y + 2.6, 3.6, 2.6, light);
      // The muzzle comes towards us, with the nose at its tip.
      m.next().limb(x + 2, y + 1.6, 2.7, x + 5.4, y + 2.4, 1.8, light);
      m.dot(x + 5, y + 1, 2, 2, dark2).dot(x + 5, y + 1, 1, 1, solid("#7d6a70"));
      if (tongue) m.dot(x + 3, y + 4, 3, 1, solid("#8a4a4a")).dot(x + 3, y + 5, 2, 1 + (f % 2), solid("#ff8a92"));
      else m.dot(x + 3.4, y + 4, 2, 1, solid("#a87a62"));
      for (const e of [-3, 2]) {
        if (eyes) m.dot(x + e, y - 2, 2, 3, dark2).dot(x + e, y - 2, 1, 1, glint);
        else m.dot(x + e - 0.5, y - 0.5, 3, 1, dark2);
      }
      m.dot(x - 3, y - 4, 2, 1, solid(tan)).dot(x + 2, y - 4, 2, 1, solid(tan));
    },
    collar = (x, y) => m.dot(x - 3, y, 6, 1, solid("#3f8f96")).dot(x + 1, y + 1, 1, 1, solid("#ffd25e"));
  if (mood === "nap") {
    // Curled up tight, nose on the paws.
    const b = Math.sin(k) * 0.5;
    m.ball(-1, -4.4 - b, 9.4, 4.8 + b, coat);
    if (wool) m.next().ball(-2, -5 - b, 7, 4.4 + b, wool).dot(-6, -4, 9, 1, solid(trim));
    m.next().limb(-9, -2.4, 1.5, 0, -0.8, 1.2, tan).limb(4, -1, 1.5, 10, -0.8, 1.3, light);
    head(6, -5, false);
  } else if (mood === "walk") {
    // Quick little trotting steps
    const leg = (x, a, color) => m.limb(x, -7, 1.7, x + Math.sin(k + a) * 3.4, -1 - Math.max(0, Math.cos(k + a)) * 2.6, 1.1, color),
      up = Math.sin(k * 2) * 0.6;
    m.limb(-7, -10, 1.4, -11, -14, 1.2, coat).limb(-11, -14, 1.2, -8 + Math.sin(k * 2), -17.6, 0.9, light).next();
    leg(4, Math.PI, tan);
    leg(-5, 0, tan);
    m.next().limb(-5, -9 + up, 3.7, 4, -9.4 - up, 4.2, coat).ball(3, -7, 3, 2.2, light);
    if (wool) m.next().limb(-3, -9.4 + up, 4, 3, -9.8 - up, 4.4, wool).dot(-5, -8, 1, 3, solid(trim)).dot(6, -9, 1, 3, solid(trim));
    m.next();
    leg(5, 0, coat);
    leg(-4, Math.PI, coat);
    m.next().limb(5, -11, 2.6, 7, -14, 2.6, coat);
    head(8, -18 + Math.round(up), true);
    collar(6, -13);
  } else if (mood === "stretch") {
    // Front down, bottom up, tail going
    const low = f < 1 || f > 6 ? 0.4 : 1,
      wag = Math.sin(k * 2) * 2;
    m.limb(-7, -11, 1.4, -10, -16, 1.2, coat).limb(-10, -16, 1.2, -9 + wag, -20, 0.9, light).next();
    m.limb(-6, -10, 2.2, -6, -1, 1.2, tan).limb(-3, -10, 2.2, -3, -1, 1.3, coat).next();
    m.limb(-5, -10, 3.8, 4, -9 + low * 3.6, 3.6, coat);
    if (wool) m.next().limb(-3, -10, 4, 2, -9 + low * 3, 4, wool).dot(3, -9 + low * 2, 1, 4, solid(trim));
    m.next().limb(4, -6 + low * 2, 1.7, 11, -0.8, 1.2, coat).limb(3, -5 + low * 2, 1.6, 9, -1, 1.2, light);
    head(8, -15 + low * 4, false, 0, true);
    collar(5, -11 + low * 4);
  } else if (mood === "scratch") {
    // One hind foot, very busy behind the ear
    const kick = f % 2 ? 2 : -1;
    m.limb(-5, -2, 1.5, -10, -3, 1.3, coat).limb(-10, -3, 1.3, -12, -8, 0.9, light);
    m.next().ball(-2.4, -4.4, 5.4, 5, coat).limb(-1, -7, 4.4, 1, -11, 3.6, coat).ball(2, -8, 2.4, 4, light);
    if (wool) m.next().limb(-1, -7.4, 4.8, 1, -10.6, 3.9, wool).dot(-5, -4, 8, 1, solid(trim));
    m.next().limb(1, -6, 1.5, 1.4, -1, 1.2, coat);
    head(0.6, -17.4, false, -1.2, true);
    collar(1, -12);
    m.next().limb(-4, -5, 2, -9, -8 - kick * 0.4, 1.7, coat).limb(-9, -8 - kick * 0.4, 1.6, -6 + kick * 0.6, -14 - kick, 1.2, coat).ball(-5.5 + kick * 0.6, -14.6 - kick, 1.5, 1.4, light);
  } else {
    // Sitting up straight. "wash" is a tilt of the head and a pant.
    const wag = Math.sin(k * (happy || mood === "wash" ? 2 : 1)) * 2.4,
      curious = mood === "wash";
    m.limb(-5, -2, 1.5, -10, -4, 1.3, coat).limb(-10, -4, 1.3, -11 + wag, -10, 0.9, light);
    m.next().ball(-2.4, -4.4, 5.4, 5, coat).limb(-1, -7, 4.4, 1.6, -12, 3.5, coat).ball(2.4, -8, 2.4, 4, light);
    if (wool) m.next().limb(-1, -7.4, 4.8, 1.4, -11.4, 3.9, wool).dot(-5, -4, 8, 1, solid(trim)).dot(-1, -14, 5, 1, solid(trim));
    m.next().limb(0.4, -6, 1.5, 0.6, -1, 1.2, coat).limb(4, -6, 1.5, 4.6, -1, 1.2, coat).next().ball(-3, -1.2, 3.4, 1.6, coat);
    m.dot(1, -1, 2, 1, solid(light)).dot(5, -1, 2, 1, solid(light));
    head(1.6, -18.4, !happy, curious ? (f % 8 < 5 ? 1.4 : 0.6) : 0, curious || happy);
    collar(1.6, -13);
  }
}
function dog(x, y, s = 0, face = 1, mood = "sit", stride = 0) {
  if (!lulu.inBed) sunShadow(x, y, 19, 7);
  const happy = lulu.hop > 0 || lulu.glad > performance.now(),
    f = mood === "walk" ? (Math.floor(stride * 16) & 15) / 2 : Math.floor(s * (mood === "scratch" ? 11 : mood === "wash" || mood === "stretch" ? 6 : happy ? 9 : 3)) & 7;
  c.save();
  c.translate(snap(x), snap(y - Math.sin(lulu.hop * Math.PI) * 9));
  c.scale(face, 1);
  const body = () => stamp(["dog", save.coat, mood, f, happy].join(), 0, 0, [-20, -34, 44, 37], (m) => dogModel(m, mood, f, happy));
  if (!lulu.inBed) mirrored(body);
  litBy(x, body, face < 0);
  c.restore();
  if (mood === "nap") {
    const k = (s * 0.4) % 1;
    c.globalAlpha = Math.sin(k * Math.PI);
    lettering("z", x + face * 9 + k * 5, y - 18 - k * 10, cream, ink);
    c.globalAlpha = 1;
  }
}
