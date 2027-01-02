// Light, wind and wet ground: what ties the painted scene and the people in it together.

// ---- Edge light. Whoever stands near a lamp gets a thin warm line along the side
// that faces it. Made once per picture, like the shaded copies.
let edgeNow = "";
const edgeSide = { c: [0, 1], l: [1, 1], r: [-1, 1] },
  edgeTone = { warm: ["#ffc584", 0.85, 0.4], gold: ["#ffdca0", 0.7, 0.36], moon: ["#b4c2ff", 0.5, 0.22], earth: ["#a8e0ff", 0.55, 0.2] };
function edgeFor(x) {
  if (home === true) return lampLit() ? (atFlat() ? "warm-r" : "warm-l") : "";
  // Outdoors and in the shop the light hangs overhead, so it stays put as they walk by.
  if (home === "road") return phase() === "night" ? "warm-c" : phase() === "dusk" ? "gold-l" : "";
  if ((underRoof() || home) && !menu) return phase() === "night" ? "warm-c" : "";
  if (airless() || (save.place === 7 && phase() === "dusk")) return "earth-l";
  if (farTown()?.bright) return phase() === "day" ? "gold-l" : "warm-c";
  if (phase() === "night") return save.shop >= 4 ? "warm-c" : "moon-l";
  return phase() === "dusk" ? "gold-l" : "";
}
function litBy(x, draw, flip) {
  const before = edgeNow;
  edgeNow = edgeFor(x);
  if (flip) edgeNow = edgeNow.replace(/[lr]$/, (k) => (k === "l" ? "r" : "l"));
  draw();
  edgeNow = before;
}
// On people who walk, only the outline of head and shoulders catches it. Light on every
// swinging hand and foot would flicker with each step.
function paintRim(g, img) {
  const [tone, side] = edgeNow.split("-"),
    [color, strong, weak] = edgeTone[tone],
    { width: w, height: h } = img,
    data = img.getContext("2d").getImageData(0, 0, w, h).data,
    full = (x, y) => data[(y * w + x) * 4 + 3] > 200;
  let top = 0;
  while (top < h && ![...Array(w).keys()].some((x) => full(x, top))) top++;
  const low = top + (h - top) * 0.46,
    put = (x, y, k) => {
      if (!full(x, y)) return;
      g.globalAlpha = k * Math.min(1, (low - y) / 7);
      g.fillRect(x, y, 1, 1);
    };
  g.fillStyle = color;
  for (let x = 0; x < w; x++) {
    if (side === "l" && x > w * 0.56) break;
    let y = top;
    while (y < low && !full(x, y)) y++;
    if (y < low) put(x, y, strong * 0.72), y + 1 < low && put(x, y + 1, weak * 0.6);
  }
  if (side === "l") for (let y = top + 6; y < low; y++) {
    let x = 0;
    while (x < w && !full(x, y)) x++;
    put(x, y, strong * 0.72);
  }
  g.globalAlpha = 1;
}
function paintEdge(g, img) {
  if (home !== true) return paintRim(g, img);
  const [tone, side] = edgeNow.split("-"),
    [color, strong, weak] = edgeTone[tone],
    [dx, dy] = edgeSide[side];
  for (const [n, alpha] of [[1, strong], [2, weak]]) {
    const line = document.createElement("canvas");
    line.width = img.width;
    line.height = img.height;
    const l = line.getContext("2d");
    l.drawImage(img, 0, 0);
    l.globalCompositeOperation = "destination-out";
    l.drawImage(img, dx * n, dy * n);
    l.globalCompositeOperation = "source-in";
    l.fillStyle = color;
    l.fillRect(0, 0, img.width, img.height);
    g.globalAlpha = alpha;
    g.drawImage(line, 0, 0);
  }
  g.globalAlpha = 1;
}

// ---- The hours of the day. Mornings start soft and pink with sun between the
// roofs, and the last stretch before dusk turns gold and long-shadowed.
function hours() {
  if (save.sky !== "auto" || !settled()) return { morning: 0, late: 0 };
  const t = (Date.now() / 1000) % cycle.reduce((n, p) => n + p[1], 0),
    ease = (k) => k * k * (3 - 2 * k);
  return { morning: t < 38 ? ease(1 - t / 38) : 0, late: t > 86 && t < cycle[0][1] ? ease((t - 86) / (cycle[0][1] - 86)) : 0 };
}
const shadowReach = () => {
  if (phase() === "dusk") return 1.6;
  const { morning, late } = hours();
  return 0.8 + 0.8 * Math.max(morning, late);
};
let beamSheet = null;
function sunbeams() {
  if (beamSheet?.width === W) return beamSheet;
  beamSheet = document.createElement("canvas");
  beamSheet.width = W;
  beamSheet.height = 320;
  const before = c;
  c = beamSheet.getContext("2d");
  for (let y = 0; y < 320; y++) for (let x = 0; x < W; x++) {
    const u = x + y * 0.62,
      ray = noise(u * 0.045, 3) * 0.7 + noise(u * 0.13, 8) * 0.3,
      v = Math.min(1, Math.max(0, ray - 0.46) * 4.5) * (1 - y / 320) * (1 - x / W / 1.6),
      // A few clean steps, so it stays pixel art without the speckle
      step = Math.round(v * 6) / 6;
    if (step) r(x, y, 1, 1, "#fff0c4" + hex2(255 * step));
  }
  c = before;
  return beamSheet;
}
function daylight() {
  if (underRoof() || airless() || farTown()?.bright || phase() !== "day") return;
  const { morning, late } = hours();
  if (morning) {
    r(-W, 0, W * 2, H, "#ffb98a" + hex2(34 * morning));
    c.globalAlpha = 0.4 * morning * (raining() ? 0.3 : 1);
    c.drawImage(sunbeams(), -Math.floor(W / 2), 0);
    c.globalAlpha = 1;
  }
  if (late) r(-W, 0, W * 2, H, "#ff9440" + hex2(40 * late));
}
const hex2 = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
// Dust turning over in the light: in the shop's sunbeams, and round her lamp.
function motes(s) {
  const lamp = home === true;
  if (lamp ? !lampLit() : !underRoof() || phase() !== "day") return;
  for (let i = 0; i < (lamp ? 9 : 20); i++) {
    const life = (s * (0.05 + (i % 4) * 0.012) + i * 0.37) % 1,
      sway = Math.sin(s * 0.5 + i * 2.1) * 5,
      y = lamp ? 160 + ((i * 29) % 60) - life * 26 : 208 + ((i * 37) % 118) - life * 22,
      x = lamp ? lampX() * 0.9 + ((i * 23) % 56) - 26 + sway : (i % 2 ? 34 : -78) - (y - 214) * 0.35 + ((i * 13) % 34) + sway;
    c.globalAlpha = Math.sin(life * Math.PI) * (0.45 + 0.4 * Math.sin(s * 1.4 + i * 3));
    if (c.globalAlpha > 0.04) flake(x, y, 1, 1, "#fff6d8");
  }
  c.globalAlpha = 1;
}

// ---- Wind. One breeze for everything: it comes by about twice a minute, and
// moves from left to right through leaves, flags, flowers and hair.
let airTime = 0;
function gust(x = 0) {
  if (home || underRoof() || airless()) return 0;
  const k = Math.max(0, Math.cos(airTime * 0.23 - x * 0.006)) ** 4 * (0.8 + 0.2 * Math.sin(airTime * 5.2 - x * 0.05));
  return k;
}
// The same breeze without its flutter, for people: a pose that keeps changing its mind looks like a flicker.
const breeze = (x) => (home || underRoof() || airless() ? 0 : Math.max(0, Math.cos(airTime * 0.23 - x * 0.006)) ** 4);
const swaying = { back: [], front: [] };
let planting = "";
// Painted into the scene once, and again on top whenever the air moves it.
// amp: how far the loose end goes. cut: nothing below this line moves.
function windStamp(id, x, y, area, build, options, amp = 1.8, cut = 1e4) {
  stamp(id, x, y, area, build, options);
  if (planting) swaying[planting].push({ img: models.get(id), x: Math.round(x), y: Math.round(y), area: area.map((v, i) => (i < 2 ? Math.floor(v) : Math.ceil(v))), amp, cut });
}
// The moving copy is cut out of the finished picture, so when the air starts to
// move nothing changes its light or steps in front of anything.
function cutOut(item, layer) {
  const [left, top, w, h] = item.area,
    copy = document.createElement("canvas");
  copy.width = w;
  copy.height = h;
  const g = copy.getContext("2d");
  g.drawImage(item.img, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.drawImage(layer, -(item.x + left + Math.floor(W / 2)), -(item.y + top));
  item.of = layer;
  return (item.lit = copy);
}
function blow(which) {
  c.globalAlpha = layers.fade;
  for (const item of swaying[which]) {
    const { x, y, area: [left, top, w, h], amp, cut } = item,
      push = gust(x) * amp;
    // Still air: what's painted underneath is right already.
    if (!snap(push)) continue;
    const tall = Math.min(h, cut - y - top),
      lit = item.of === layers[which] ? item.lit : cutOut(item, layers[which]),
      // Always the same thin bands, each a hair behind the one above, so a crown
      // leans over smoothly and never jumps in slabs.
      step = Math.max(3, Math.ceil(tall / 24));
    let from = 0;
    while (from < tall) {
      const off = (n) => snap(push * (1 - n / tall)),
        at = off(from);
      let to = from + step;
      while (to < tall && off(to) === at) to += step;
      to = Math.min(tall, to);
      if (at) c.drawImage(lit, 0, from, w, to - from, x + left + at, y + top + from, w, to - from);
      from = to;
    }
  }
  c.globalAlpha = 1;
}
function bunting() {
  if (save.shop < 10) return;
  for (let i = 0; i < 13; i++) {
    const x = -72 + i * 12,
      y = 114 + Math.round(Math.abs(Math.sin(i * 0.8)) * 3),
      k = i % 3,
      g = gust(x),
      f = Math.round(g * 3 + Math.sin(airTime * (2 + g * 5) - i * 0.9) * (0.5 + g));
    stamp("flag" + k + f, x, y, [-9, -1, 20, 10], (m) => {
      const flag = ["#ffce65", "#ff9a99", "#85c8ba"][k];
      for (let j = 0; j < 7; j++) m.slab(Math.round(-4 + j / 2 + f * j * 0.16), Math.round(j - Math.max(0, Math.abs(f) - 1) * j * 0.09), 8 - j, 1, flag, { corner: 0, level: j < 2 ? 4 : f && j % 3 === 0 ? 2 : 3 });
    }, { outline: false });
  }
}

// ---- After rain. The ground turns dark and shiny: the stand, its lamps and
// everybody standing on it show in it upside down.
let wetNow = 0;
function wetGround(s) {
  if (!wetNow) return;
  const top = 212,
    left = -Math.floor(W / 2),
    sky = phase();
  r(-W, top, W * 2, H - top, "#24324e" + hex2(46 * wetNow));
  if (layers.front) {
    c.save();
    c.translate(0, top * 2);
    c.scale(1, -1);
    for (let y = 0; y < 60; y += 10) {
      c.globalAlpha = 0.32 * wetNow * (1 - y / 60);
      c.drawImage(layers.front, 0, top - y - 10, W, 10, left + snap(Math.sin(s * 1.1 + y * 0.21) * y * 0.012), top - y - 10, W, 10);
    }
    c.restore();
  }
  // Long broken streaks under every light
  if (sky === "day") return;
  const lamps = save.shop >= 4 ? [-70, -47, -23, 0, 23, 47, 70] : [];
  if (save.shop >= 11) lamps.push(-86, 86);
  for (const x of lamps) for (let j = 0; j < 13; j++) {
    const wide = 2 + ((j * 7 + Math.round(x)) & 3);
    c.globalAlpha = wetNow * 0.42 * (1 - j / 13);
    flake(x - wide / 2 + Math.sin(s * 1.6 + j * 0.9 + x) * (0.6 + j * 0.09), top + 4 + j * 6, wide, 2, "#ffca74");
  }
  c.globalAlpha = 1;
}
// Water moves slowly: it's kept on a small sheet, renewed twenty times a second.
const pool = { sheet: document.createElement("canvas"), at: 0 };
function water(s) {
  if (!wetNow) return;
  const top = 212,
    L = Math.floor(W / 2),
    now = performance.now();
  if (pool.sheet.width !== W || pool.sheet.height !== H - top) Object.assign(pool, { at: 0 }), Object.assign(pool.sheet, { width: W, height: H - top });
  if (now - pool.at > 48 || layers.fade < 1) {
    const before = [c, fine];
    pool.at = now;
    c = pool.sheet.getContext("2d");
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);
    c.setTransform(1, 0, 0, 1, L, -top);
    fine = 1;
    wetGround(s);
    puddles(s);
    [c, fine] = before;
  }
  c.drawImage(pool.sheet, -L, top);
}
// Draws what stands here once more, upside down below its feet. It thins out evenly and
// is gone before the face, so nothing is ever cut in half. lift: how high they're off the ground.
let mirrorNow = 0;
function mirrored(draw, lift = 0) {
  // The shop has a polished floor, so everybody shows in it a little.
  mirrorNow = home ? 0 : onRoof() ? 0 : inside() ? 0.62 : wetNow;
  if (!mirrorNow) return;
  c.save();
  c.translate(0, lift + 1);
  draw();
  c.restore();
  mirrorNow = 0;
}
const reflections = new WeakMap();
function reflect(img, x, y, [left, top, w], feet) {
  let sheet = reflections.get(img);
  const long = Math.min(26, Math.round(-top * 0.42));
  if (!sheet) {
    reflections.set(img, (sheet = document.createElement("canvas")));
    sheet.width = w;
    sheet.height = long;
    const g = sheet.getContext("2d");
    for (let k = 0; k < long; k++) {
      g.globalAlpha = 0.42 * (1 - k / long) ** 1.3;
      g.drawImage(img, 0, -top - k, w, 1, 0, k, w, 1);
    }
  }
  const before = c.globalAlpha;
  c.globalAlpha = before * mirrorNow;
  if (feet) {
    c.drawImage(sheet, 0, 0, w, 5, snap(x) + left + feet, snap(y), w, 5);
    c.drawImage(sheet, 0, 5, w, long - 5, snap(x) + left, snap(y) + 5, w, long - 5);
  } else c.drawImage(sheet, snap(x) + left, snap(y));
  c.globalAlpha = before;
}
// The queue is drawn twice over: first everything that lies on the floor, then everybody.
let floorPass = "";
// Puddles gather in the low spots and dry from the rim inwards.
const puddleSpots = [[-14, 272, 23, 5], [53, 299, 29, 7], [-73, 262, 16, 4], [2, 311, 20, 5], [80, 251, 13, 3]];
function puddleEdge(px, w, h, j, side) {
  const y = j / (h + 0.6),
    body = Math.sqrt(Math.max(0, 1 - y * y));
  return px + side * w * body * (0.72 + 0.5 * noise(j * 0.33 + px, side * 5 + 9)) + (noise(j * 0.22, px) - 0.5) * w * 0.3;
}
function puddles(s) {
  if (!wetNow) return;
  const sky = phase(),
    left = Math.floor(W / 2),
    tone = { day: "#8fc0e6", dusk: "#e59f98", night: "#2b3170" }[sky],
    deepTone = { day: "#6fa3cf", dusk: "#b7708a", night: "#1d2256" }[sky];
  for (const [px, py, wide, high] of puddleSpots) {
    const w = wide * (0.35 + 0.65 * wetNow),
      h = Math.max(1, Math.round(high * wetNow));
    for (let j = -h; j <= h; j++) {
      const y = py + j,
        a = Math.round(puddleEdge(px, w, h, j, -1)),
        b = Math.round(puddleEdge(px, w, h, j, 1));
      if (b - a < 2) continue;
      r(a - 1, y, b - a + 2, 1, "#2a24383a");
      r(a, y, b - a, 1, j < -h * 0.3 ? deepTone : tone);
      // The stand and the sky above it, swaying in slow bands
      const from = Math.round(424 - y - j * 0.6),
        sway = Math.sin(s * 1.2 + j * 0.7) * 0.9;
      c.globalAlpha = sky === "night" ? 0.6 : 0.3;
      for (const layer of [layers.back, layers.front]) if (layer) c.drawImage(layer, a + left + Math.round(sway), from, b - a, 1, a, y, b - a, 1);
      c.globalAlpha = 1;
      if (j === h) r(a + 1, y, b - a - 2, 1, "#ffffff9c");
      else r(b - 2, y, 1, 1, "#ffffff60");
    }
    // Slow glints on the surface
    for (let i = 0; i < 2; i++) {
      const at = Math.sin(s * 0.4 + px + i * 2.6) * w * 0.45;
      flake(px + at, py - 1 + i * 2, 5 - i * 2, 1, "#ffffff80");
    }
    if (raining()) for (let i = 0; i < 3; i++) {
      const q = s * 1.1 + i / 3 + px * 0.13,
        k = q % 1,
        turn = Math.floor(q);
      ripple(px + (chance(turn, i + py) - 0.5) * w, py + (chance(turn, i + px) - 0.5) * h, 1 + k * 6, 1 - k);
    }
  }
}
// A ring on water, seen at a low angle.
function ripple(x, y, size, alpha) {
  c.globalAlpha = alpha * 0.85;
  const n = Math.max(6, Math.round(size * 3));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * tau;
    flake(x + Math.cos(a) * size, y + Math.sin(a) * size * 0.34, 1, 1, Math.sin(a) > 0 ? "#ffffff" : "#dcecff");
  }
  c.globalAlpha = 1;
}
function rainfall(s, force) {
  const L = W / 2,
    lean = 0.12 + gust(0) * 0.16;
  c.globalAlpha = force;
  r(-L - 1, 0, W + 2, H, "#23365a2e");
  // Far, middle and near
  for (const [many, fast, long, tone] of [[34, 170, 4, "#bcd6f04d"], [30, 250, 7, "#d5ecff80"], [12, 340, 11, "#f0f8ffa8"]]) for (let i = 0; i < many; i++) {
    const y = (s * (fast + (i % 7) * 16) + i * 83) % (H + 24) - 12,
      x = ((i * 59 + long * 7 - y * lean + W * 9) % W) - L;
    for (let j = 0; j < long; j += 5) flake(x - j * lean, y + j, 1, Math.min(5, long - j), tone);
  }
  // It drips off the front of the tent
  for (let i = 0; i < 9; i++) {
    const q = s * 0.9 + i * 0.41, k = q % 1, x = -70 + i * 17.4;
    if (k < 0.8) flake(x, 113 + (k / 0.8) ** 2 * 98, 1, 2 + k * 3, "#e6f4ffc0");
    else ripple(x, 212, 1 + (k - 0.8) * 16, 1 - (k - 0.8) * 5);
  }
  for (let i = 0; i < 18; i++) {
    const q = s * 2 + i * 0.37, k = q % 1, turn = Math.floor(q),
      x = ((i * 97 + turn * 41) % W) - L,
      y = 200 + ((i * 53 + turn * 29) % 130);
    if (k < 0.3) {
      flake(x, y - 1 - k * 5, 1, 1, "#f4faff");
      flake(x - 1 - k * 5, y - k * 6, 1, 1, "#e8f6ffb0");
      flake(x + 1 + k * 5, y - k * 6, 1, 1, "#e8f6ffb0");
    } else if (k < 0.6) ripple(x, y, 1 + (k - 0.3) * 9, (0.6 - k) * 2);
  }
  c.globalAlpha = 1;
}
