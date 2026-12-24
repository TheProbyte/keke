// The cup you pour into, seen from above: a wooden board with the gauge let into it,
// a glazed saucer, and coffee that is worked out pixel by pixel as the milk goes in.
const cupSize = 27, // the coffee's radius when the cup is full
  boardSize = 54;
const easeIn = (k) => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k));

// ---- Latte art. Each is a shape in a circle of radius 1; more than 0 is milk.
// How large a heart has to be to reach this point. Its tip points down.
function heartAt(u, v) {
  let low = 0.02, high = 4;
  for (let i = 0; i < 14; i++) {
    const k = (low + high) / 2, x = u / k, y = -v / k + 0.12, q = x * x + y * y - 1;
    if (q * q * q - x * x * y * y * y < 0) high = k;
    else low = k;
  }
  return high;
}
const inOval = (u, v, x, y, w, h) => ((u - x) / w) ** 2 + ((v - y) / h) ** 2 < 1;
function nearLine(u, v, points) {
  for (let i = 1; i < points.length; i++) {
    const [x, y, a] = points[i - 1], [X, Y, b] = points[i],
      k = Math.max(0, Math.min(1, ((u - x) * (X - x) + (v - y) * (Y - y)) / ((X - x) ** 2 + (Y - y) ** 2)));
    if (Math.hypot(u - x - (X - x) * k, v - y - (Y - y) * k) < a + (b - a) * k) return true;
  }
  return false;
}
const lattes = [
  ["Heart", (u, v) => {
    const k = heartAt(u, v + 0.05) / 0.64;
    return k < 1 && !(k > 0.74 && k < 0.84) && !(k > 0.44 && k < 0.55);
  }],
  ["Tulip", (u, v) => {
    // Three cupped petals, one inside the other, and a little heart on top
    if (heartAt(u, v + 0.5) < 0.24) return true;
    if (Math.abs(u) < 0.04 && v > 0.6 && v < 0.88) return true;
    return [[0.02, 0.4], [0.3, 0.54], [0.56, 0.62]].some(([low, wide]) => {
      const bend = (u / wide) ** 2,
        under = low + 0.12 - bend * 0.52,
        over = under - 0.21 * (1 - bend * 0.75);
      return Math.abs(u) < wide && v < under && v > over;
    });
  }],
  ["Rosetta", (u, v) => {
    if (heartAt(u, v + 0.62) < 0.2) return true;
    const k = (v + 0.62) / 1.4,
      wide = k > 0 && k < 1 ? 0.7 * Math.sin(Math.PI * k ** 0.8) ** 0.75 : 0;
    if (Math.abs(u) < 0.035) return v > -0.5 && v < 0.86;
    return Math.abs(u) < wide && Math.sin((v + Math.abs(u) * 0.62) * 27) > -0.25;
  }],
  ["Star", (u, v) => {
    // Plump, with soft points and a smaller one poured inside it
    const a = Math.atan2(u, -v - 0.02),
      d = Math.hypot(u, v + 0.02) / (0.6 + 0.17 * Math.cos(a * 5));
    return d < 1 && !(d > 0.66 && d < 0.79);
  }],
  ["Swan", (u, v) => {
    if (inOval(u, v, -0.42, -0.6, 0.045, 0.045)) return false;
    if (nearLine(u, v, [[-0.45, -0.58, 0.12], [-0.28, -0.6, 0.1], [-0.2, -0.42, 0.08], [-0.34, -0.12, 0.08], [-0.42, 0.14, 0.1], [-0.3, 0.36, 0.13]]) || nearLine(u, v, [[-0.5, -0.56, 0.08], [-0.68, -0.48, 0.03]])) return true;
    // The wing is half a rosetta
    if (u > -0.3 && inOval(u, v, 0.14, 0.14, 0.56, 0.42) && v < 0.32) return Math.sin((v * 0.75 - u * 0.62) * 30) > -0.35;
    if (inOval(u, v, 0.08, 0.36, 0.52, 0.18)) return true;
    return Math.abs(v - 0.7 - Math.sin(u * 9) * 0.03) < 0.035 && Math.abs(u) < 0.5;
  }],
  ["Lulu", (u, v) => {
    // Eyes, nose and the insides of her ears stay coffee
    const U = Math.abs(u);
    if (inOval(U, v, 0.22, 0.14, 0.085, 0.1)) return inOval(U, v, 0.2, 0.1, 0.035, 0.04);
    if (inOval(u, v, 0, 0.4, 0.09, 0.06) || (U < 0.13 && Math.abs(v - 0.53 + U * 0.35) < 0.025)) return false;
    if (nearLine(U, v, [[0.4, -0.28, 0.1], [0.6, -0.58, 0.03]])) return false;
    return nearLine(U, v, [[0.32, -0.12, 0.24], [0.64, -0.66, 0.07]]) || inOval(u, v, 0, 0.1, 0.5, 0.44) || inOval(u, v, 0, 0.4, 0.27, 0.28);
  }],
  ["Mushroom", (u, v) => {
    for (const [x, y, w] of [[-0.3, -0.28, 0.13], [0.12, -0.44, 0.12], [0.38, -0.14, 0.1], [-0.02, -0.14, 0.08]]) if (inOval(u, v, x, y, w, w * 0.85)) return false;
    if (v < 0.06 && inOval(u, v, 0, 0.04, 0.68, 0.72)) return true;
    if (v > 0.12 && nearLine(u, v, [[0, 0.16, 0.17], [0.02, 0.6, 0.23]])) return !(v < 0.24 && Math.sin(u * 34) > 0.5);
    return Math.abs(v - 0.1) < 0.03 && Math.abs(u) < 0.56;
  }],
  ["Sunflower", (u, v) => {
    const a = Math.atan2(v, u), d = Math.hypot(u, v);
    if (d < 0.24) return Math.sin(u * 32) * Math.sin(v * 32) > 0.35;
    if (d < 0.31) return false;
    const petal = (shift, far) => d < far * (0.62 + 0.38 * Math.abs(Math.cos(a * 5 + shift)) ** 0.7);
    return petal(0, 0.56) || (petal(tau / 4, 0.8) && !petal(0, 0.63));
  }],
];
// Drawn once each, softened at the edges, and looked up from then on.
const artSide = 72,
  artMaps = [];
function artMap(i) {
  if (artMaps[i]) return artMaps[i];
  const map = (artMaps[i] = new Float32Array(artSide * artSide)),
    shape = lattes[i][1];
  for (let y = 0; y < artSide; y++) for (let x = 0; x < artSide; x++) {
    let n = 0;
    for (const a of [-0.3, 0.3]) for (const b of [-0.3, 0.3]) n += shape(((x + 0.5 + a) / artSide) * 2 - 1, ((y + 0.5 + b) / artSide) * 2 - 1) ? 0.25 : 0;
    map[y * artSide + x] = n;
  }
  return map;
}

// ---- Board, saucer and cup. These don't change, so they're painted once.
const woodTones = ["#4a2a22", "#613a2a", "#7a4c34", "#8f5d3e", "#a5714b", "#bd8a5f"],
  glazeTones = ["#3f6d62", "#548577", "#6a9d8b", "#83b5a0", "#9fcbb5", "#c0e2cf", "#e4f6ea"],
  clayTones = ["#b08f78", "#cdb199", "#e2cdb5", "#f1e2cd", "#fbf1e1", "#fffaf0", "#ffffff"];
let cupSet = null;
function crockery() {
  if (cupSet) return cupSet;
  const n = boardSize + 4;
  cupSet = document.createElement("canvas");
  cupSet.width = cupSet.height = n * 2 + 1;
  const before = c;
  c = cupSet.getContext("2d");
  c.translate(n, n);
  const tone = (set, v, x, y, near = 0.55) => {
    // Clean steps, with a little dither only right where two of them meet
    const low = Math.floor(v), part = v - low,
      up = part > 0.5 + (((x + y) & 1) - 0.5) * near * 0.5;
    return set[Math.max(0, Math.min(set.length - 1, low + (up ? 1 : 0)))];
  };
  for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
    const d = Math.hypot(x, y),
      // How much this side faces the light, up and to the left
      sun = d ? (-x * 0.55 - y * 0.83) / d : 0;
    if (d > boardSize + 0.4) continue;
    if (d > boardSize - 0.8) {
      r(x, y, 1, 1, "#2e1a1c");
      continue;
    }
    if (d > 40.2) {
      // Walnut: long grain that bends round two knots
      let bend = y + noise(x * 0.035, y * 0.05) * 13;
      for (const [kx, ky] of [[-34, 27], [30, -34]]) {
        const near = Math.hypot(x - kx, (y - ky) * 1.7);
        bend += Math.sign(y - ky || 1) * 7 * Math.exp(-near / 7);
      }
      const grain = noise(x * 0.05 + 9, bend * 0.62) * 2.4 + noise(x * 0.12, bend * 2.1) * 1.5;
      let v = 0.7 + grain + (d > boardSize - 2.6 ? sun * 1.7 : 0);
      if (noise(x * 0.09 + 40, bend * 1.7 + 11) > 0.79) v -= 1.4;
      r(x, y, 1, 1, tone(woodTones, v, x, y));
      // The saucer's shadow
      const shade2 = Math.hypot(x - 2.5, y - 3.5);
      if (shade2 < 41.5) r(x, y, 1, 1, "#24121899");
      continue;
    }
    if (d > 39) {
      r(x, y, 1, 1, "#2f4a48");
      continue;
    }
    // Saucer: a raised lip, a slope, and the well the cup stands in
    const spin = noise(x * 0.16 + 70, y * 0.16);
    let v = d > 37 ? 4.1 + sun * 1.9 : d > 35.6 ? 2.2 + sun * 0.5 : 3.1 - sun * 1.15 + Math.sin(d * 2.3) * 0.32;
    v += (spin - 0.5) * 1.1;
    let color = tone(glazeTones, v, x, y);
    // Iron speckles, and the bare clay showing where the glaze ran thin
    const fleck = chance(x * 3 + 7, y * 5 + 3);
    if (fleck > 0.972) color = "#3d5650";
    else if (fleck < 0.018) color = "#dff2e4";
    if (d > 38 && noise(x * 0.3, y * 0.3 + 30) > 0.62) color = "#a98a6c";
    r(x, y, 1, 1, color);
  }
  // Light pooling on the glaze
  for (let i = -9; i <= 9; i++) {
    const a = -2.15 + i * 0.026;
    r(Math.round(Math.cos(a) * 36.4), Math.round(Math.sin(a) * 36.4), 1, 1, "#f4fff8");
  }
  // Two beans that got away
  for (const [x, y, turn] of [[-27, 23, 0.6], [-22, 29, -0.5]]) stamp("lostbean" + turn, x, y, [-5, -5, 11, 11], (m) => m.ball(0, 0, 3.5, 2.5, "#6b3d28", { tilt: turn, gloss: 1 }).dot(-1, Math.round(-turn), 1, 1, solid("#34190f")).dot(0, 0, 1, 1, solid("#34190f")).dot(1, Math.round(turn), 1, 1, solid("#34190f")));
  // The cup's shadow, then the cup: handle, wall and rim
  for (let y = -34; y <= 40; y++) for (let x = -34; x <= 40; x++) {
    const d = Math.hypot(x, y);
    if (d > 30 && d < 39 && Math.hypot(x - 3.5, y - 5) < 32.5) r(x, y, 1, 1, "#1c3a3a80");
  }
  stamp("cup handle", 0, 0, [18, 8, 34, 34], (m) => m.limb(22, 16, 4.8, 28.6, 20.8, 4.2, "#f1e2cd", { gloss: 1 }).next().limb(24, 15.4, 0.8, 29, 19, 0.8, "#ffffff", { level: 5 }));
  for (let y = -33; y <= 33; y++) for (let x = -33; x <= 33; x++) {
    const d = Math.hypot(x, y),
      sun = d ? (-x * 0.55 - y * 0.83) / d : 0;
    if (d > 32.4) continue;
    if (d > 31.3) {
      r(x, y, 1, 1, "#5c3a34");
      continue;
    }
    // The wall falls away outside the rim; the rim itself is round
    let v = d > 29.6 ? 2.3 + sun * 1.6 : 4.4 + sun * 1.3 * (d > 28.4 ? 1 : -0.6);
    if (d < cupSize + 0.4) v = 1.6;
    let color = tone(clayTones, v, x, y);
    if (d > 29.2 && d <= 30.2) color = sun > 0.35 ? "#f0c27a" : sun > -0.4 ? "#c98a4a" : "#93592f";
    else if (chance(x * 7 + 1, y * 3 + 9) > 0.965) color = "#b98d6a";
    r(x, y, 1, 1, color);
  }
  c = before;
  return cupSet;
}

// ---- What changes: the gauge and the coffee, as plain pixels
const liveSide = boardSize * 2 + 1,
  cremaTones = ["#2a130f", "#3d1d15", "#57301f", "#74452b", "#94603a", "#b27c4c", "#cf9b63", "#e6bd86"].map(solid),
  milkTones = ["#dcb583", "#f0d9b4", "#fbeedb", "#fffaf0", "#ffffff"].map(solid),
  gaugeTones = {
    wait: ["#a08166", "#cdb394", "#e6d2b4", "#f3e5cc"],
    good: ["#2f7a3a", "#4fa845", "#6fcb52", "#a5ea74"],
    hit: ["#7fae2f", "#c0ea5a", "#e4ff94", "#ffffff"],
    full: ["#b9651f", "#ee9a2c", "#ffc24a", "#ffe594"],
    late: ["#7c3029", "#a94a3c", "#c9614e", "#dd8068"],
  };
for (const k in gaugeTones) gaugeTones[k] = gaugeTones[k].map(solid);
let live = null;
function liveCup() {
  if (live) return live;
  const canvas = document.createElement("canvas"),
    band = [],
    pool = [];
  canvas.width = canvas.height = liveSide;
  for (let y = -boardSize; y <= boardSize; y++) for (let x = -boardSize; x <= boardSize; x++) {
    const d = Math.hypot(x, y),
      at = (y + boardSize) * liveSide + x + boardSize;
    if (d > 42.2 && d < 50.6) band.push([at, (Math.atan2(x, -y) / tau + 1) % 1, d - 42.2, x, y]);
    if (d < cupSize + 0.4) pool.push([at, x, y, d]);
  }
  const g = canvas.getContext("2d"),
    data = g.createImageData(liveSide, liveSide);
  return (live = { canvas, g, data, out: new Uint32Array(data.data.buffer), band, pool });
}
const inkRing = solid("#2e1a1c");
function paintGauge(out, band, progress, [from, to], s) {
  for (const [at, k, across, x, y] of band) {
    if (across < 1 || across > 7.4) {
      out[at] = inkRing;
      continue;
    }
    const on = k <= progress,
      good = k >= from && k <= to,
      set = gaugeTones[good ? (on ? "hit" : "good") : on ? "full" : k > to ? "late" : "wait"],
      // Rounded like a tube: brightest just off the middle
      up = (-x * 0.55 - y * 0.83) / 46;
    let v = across < 2 || across > 6.4 ? 0 : across < 3 ? (up > 0 ? 1 : 2) : across > 5.4 ? (up > 0 ? 2 : 1) : 2;
    if (across > 3 && across < 5.2 && (on || good) && Math.sin(k * 74 - s * (on ? 7 : 2.4)) > 0.72) v = 3;
    // What's too late is scored across, so it reads without its colour
    if (!good && !on && k > to && (x + y + 200) % 5 === 0) v = Math.max(0, v - 1);
    if (!good && !on && k <= to && (Math.round(k * 200) % 10 === 0) && across < 4) v = 0;
    out[at] = set[v];
    // White ends on the green
    if (across > 1.6 && across < 6.8 && (Math.abs(k - from) < 0.0042 || Math.abs(k - to) < 0.0042)) out[at] = milkTones[4];
  }
}
// progress: how much is in. over: how far past the green it ran. hit: where the milk lands.
function paintCoffee(out, pool, map, { progress, over, hit, force, spin }, s) {
  const fill = easeIn(progress / 0.62),
    size = cupSize - 4.6 + 4.9 * fill,
    sink = 2.2 * (1 - fill),
    form = easeIn((progress - 0.24) / 0.34),
    grow = easeIn((progress - 0.14) / 0.3) * 0.62,
    melt = Math.min(1, over * 3.4),
    warm = 0.7 + 2.9 * easeIn(progress / 0.55);
  for (const [at, x, y0, d0] of pool) {
    const y = y0 - sink,
      d = Math.hypot(x, y) / size;
    if (d > 1) {
      // The inside of the cup, still showing above the coffee
      const lit = (x * 0.55 + y0 * 0.83) / cupSize;
      out[at] = milkTones[d < 1.05 ? 0 : lit > 0.45 ? 3 : lit > -0.25 ? 2 : 1];
      if (lit < -0.55 || d < 1.03) out[at] = cremaTones[lit < -0.5 ? 5 : 6];
      continue;
    }
    const far = Math.hypot(x - hit[0], y0 - hit[1]),
      wave = force ? Math.sin(far * 1.05 - s * 17) * Math.exp(-far * 0.13) * force : Math.sin(d * 13 - s * 5) * 0.12,
      // Everything turns slowly, the middle more than the edge
      a = spin * (1.25 - d),
      co = Math.cos(a), si = Math.sin(a),
      X = x * co - y * si, Y = x * si + y * co,
      cloud = noise(X * 0.13 + 30, Y * 0.13 + 30),
      thread = noise(X * 0.42 + 9, Y * 0.42 + cloud * 5);
    // Crema: marbled, with gold gathering against the cup
    let v = warm + (cloud - 0.5) * 3.1 + (thread - 0.5) * 2 + wave * 0.9 + (d > 0.86 ? (d - 0.86) * 9 : 0);
    if (thread > 0.73) v += 0.9;
    // Milk: first a pale cloud under the stream, then it finds its shape
    const drift = (1 - form) * 0.2 + melt * 0.42,
      other = melt ? noise(X * 0.12 + 80, Y * 0.12 + 5) : thread,
      u = x / size + (cloud - 0.5) * drift + (wave * 0.35) / size,
      w = y / size + (other - 0.5) * drift + (wave * 0.35) / size,
      mx = Math.floor((u * 0.5 + 0.5) * artSide),
      my = Math.floor((w * 0.5 + 0.5) * artSide),
      drawn = mx >= 0 && my >= 0 && mx < artSide && my < artSide ? map[my * artSide + mx] : 0,
      blob = grow > 0.02 ? Math.max(0, Math.min(1, (grow - Math.hypot(u, w) * (1 + (cloud - 0.5) * 0.8)) * 6 + 0.5)) : 0,
      shown = easeIn((grow * 1.75 - Math.hypot(u, w)) * 5 + 0.5),
      milk = (blob * (1 - form) + drawn * form * shown) * (1 - melt * 0.28);
    let tone;
    if (milk > 0.6) tone = milkTones[Math.max(1, Math.min(4, Math.round(3 + wave * 1.3 + (cloud - 0.5) * 1.6 - (d > 0.8 ? 0.4 : 0))))];
    else if (milk > 0.36) tone = milkTones[1];
    else if (milk > 0.14) tone = milkTones[0];
    else {
      v = Math.max(0, Math.min(7, Math.round(v)));
      tone = cremaTones[v];
    }
    // The rim's shadow above, and daylight lying on the surface
    const top = (-x * 0.55 - y * 0.83) / size;
    if (d > 0.93 && top > 0.35) tone = cremaTones[milk > 0.36 ? 6 : 1];
    else if (d > 0.76 && d < 0.83 && top > 0.7) tone = milk > 0.36 ? milkTones[4] : cremaTones[7];
    else if (d > 0.88 && d < 0.93 && top < -0.78 && milk < 0.36) tone = cremaTones[6];
    out[at] = tone;
  }
}
// Fine foam that rides round with the crema
function paintFoam(x, y, spin, size) {
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + spin * (0.35 + (i % 3) * 0.08),
      d = size * (0.78 + (i % 3) * 0.07),
      px = Math.round(x + Math.cos(a) * d), py = Math.round(y + Math.sin(a) * d);
    r(px, py, i % 4 ? 1 : 2, i % 4 ? 1 : 2, "#f0d2a0");
    r(px, py, 1, 1, "#fff6e0");
  }
}

// ---- The jug, in her hand. lean 0..5: how far it's tipped.
function jug(x, y, lean) {
  stamp("steeljug" + lean, x, y, [-30, -34, 100, 62], (m) => {
    const a = -0.42 - lean * 0.11,
      co = Math.cos(a), si = Math.sin(a),
      // Along the jug: p sideways, q down from the rim. The spout stays put.
      at = (p, q) => [(p + 15) * co - (q + 9) * si - 12, (p + 15) * si + (q + 9) * co],
      limb = (p, q, R, P, Q, S, color, o) => m.limb(...at(p, q), R, ...at(P, Q), S, color, o);
    // Handle behind her fingers
    m.next();
    limb(9, -3, 1.9, 19, -1, 1.9, "#8d99ab", { gloss: 1 });
    limb(19, -1, 1.9, 19, 12, 1.9, "#8d99ab", { gloss: 1 });
    limb(19, 12, 1.9, 10, 15, 1.9, "#8d99ab", { gloss: 1 });
    // Body: narrow neck, round belly, flat foot
    m.next();
    limb(0, -4, 9.6, 0, 6, 11.6, "#b9c5d3", { gloss: 1 });
    limb(0, 6, 11.6, 0, 12, 10.6, "#b9c5d3", { gloss: 1 });
    // Spout
    limb(-6, -5, 5, -14, -9, 1.5, "#cbd5e0", { gloss: 1 });
    // The room in the steel: dark bands and one clean stripe of light
    m.next();
    limb(5.4, -2, 1.3, 6.6, 12, 1.5, "#7d899c", { level: 3 });
    limb(8.6, 1, 0.7, 9.4, 10, 0.8, "#dfe8f0", { level: 4 });
    limb(-5.4, 0, 1.4, -7, 10, 1.6, "#eef4f9", { level: 5 });
    limb(-1.6, 1, 0.6, -1.6, 14, 0.7, "#97a4b6", { level: 3 });
    limb(-8, 15, 0.8, 8, 15.6, 0.8, "#76829a", { level: 2 });
    // Milk inside the mouth
    m.next().ball(...at(-0.6, -9), 9, 3.4, "#8d99ab", { tilt: a }).next().ball(...at(-1.2, -8.8), 7.4, 2.3, "#fffaf0", { tilt: a, level: 4 });
    // Her hand and sleeve
    const [hx, hy] = at(19, 5);
    m.next().limb(hx + 6, hy - 1, 5.6, 70, -24, 8, "#8f845c", { weave: "knit" }).next().limb(hx + 5, hy - 0.6, 5.8, hx + 8.5, hy - 1.9, 5.9, "#756b48");
    m.next().ball(hx + 1, hy, 5.4, 5.2, "#ffd9bd");
    for (const [i, q] of [-1, 3, 7, 11].entries()) m.next().limb(...at(20.5, q), 1.9, ...at(16, q + 0.4), 1.8, "#ffd9bd", { level: i === 3 ? 3 : undefined });
    m.next().limb(...at(18, -3), 1.9, ...at(12, -4), 1.7, "#ffd9bd");
  }, { outline: true });
}
// Gets the next cup ready while nothing's going on. True while there was something to do.
function warmCup() {
  if (!unlocked("pour")) return false;
  const next = Math.floor(stat("perfect") % lattes.length);
  if (!cupSet) return !!crockery();
  if (!artMaps[next]) return !!artMap(next);
  for (let i = 0; i < 6; i++) if (!models.has("steeljug" + i)) {
    const before = c;
    c = nowhere;
    jug(0, 0, i);
    c = before;
    return true;
  }
  return false;
}
// Milk on its way down: it pulls thin, wobbles, and pushes the surface up where it lands.
function milkStream(x, y, X, Y, force, s) {
  const n = Math.round(Y - y);
  for (let j = 0; j <= n; j++) {
    const k = j / n,
      sway = Math.sin(s * 15 + k * 5) * 0.7 * k,
      wide = 1.3 + force * (1.5 - Math.sin(k * Math.PI) * 0.75) + (k > 0.9 ? 1 : 0),
      px = x + (X - x) * k ** 0.62 + sway;
    flake(px - wide - 1, y + j, wide * 2 + 2, 1, "#a8785c");
    flake(px - wide, y + j, wide * 2, 1, "#fff8ea");
    flake(px + wide * 0.35, y + j, wide * 0.65, 1, "#ecd3b2");
    if ((j + Math.floor(s * 60)) % 13 < 5) flake(px - wide * 0.5, y + j, 1, 1, "#ffffff");
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * tau + s * 3;
    flake(X + Math.cos(a) * (3.6 + force), Y + Math.sin(a) * (1.8 + force * 0.5), 2, 1, i % 2 ? "#ffffff" : "#f3dcba");
  }
}
// Over the top: a sheet of it slips off the rim and spreads round the saucer.
let spillSheet = null;
function paintSpill(x, y, age) {
  const run = easeIn(age / 0.55),
    n = boardSize;
  spillSheet ??= document.createElement("canvas");
  spillSheet.width = spillSheet.height = n * 2 + 1;
  const g = spillSheet.getContext("2d"),
    data = g.createImageData(n * 2 + 1, n * 2 + 1),
    out = new Uint32Array(data.data.buffer),
    // How far it has run in this direction: long tongues where it broke over
    reach = (a) => 27 + run * (4 + 17 * Math.max(0, noise(Math.cos(a) * 2.3 + 20, Math.sin(a) * 2.3 + 20) - 0.36) ** 0.6 * 1.25);
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const d = Math.hypot(i, j);
    if (d < 26 || d > n - 2) continue;
    const a = Math.atan2(j, i),
      far = reach(a) + (noise(i * 0.3 + 50, j * 0.3) - 0.5) * 2.4,
      left = far - d;
    if (left < 0) {
      // A soft shadow under its edge
      if (left > -1.6 && j + i > -20) out[(j + n) * (n * 2 + 1) + i + n] = 0x66201012;
      continue;
    }
    const marble = noise(i * 0.1 + 7, j * 0.1 + noise(i * 0.2, j * 0.2) * 2 + age * 0.6),
      sun = (-i * 0.55 - j * 0.83) / d;
    let v = left < 1 ? 1 : 2.7 + marble * 2.4 + (left < 2.6 ? sun * 1.6 : 0);
    if (left > 1.2 && left < 2.4 && sun > 0.2) v = 7;
    out[(j + n) * (n * 2 + 1) + i + n] = marble > 0.5 && marble < 0.54 && left > 2.6 ? milkTones[0] : cremaTones[Math.max(0, Math.min(7, Math.round(v)))];
  }
  g.putImageData(data, 0, 0);
  c.drawImage(spillSheet, x - n, y - n);
}
