// What a tap does to the world: coins hop into the tip jar, and whatever is under
// the finger answers with a small movement and a quiet sound of its own.

// ---- Hops. Anything drawn live can dip, jump and settle.
const nudged = {};
const nudge = (id) => void (nudged[id] = performance.now());
function hopOf(id, high = 3) {
  const k = (performance.now() - (nudged[id] ?? -1e9)) / 430;
  return k > 1 ? 0 : k < 0.18 ? Math.sin((k / 0.18) * Math.PI) * 1.2 : -Math.sin(((k - 0.18) / 0.82) * Math.PI) * high;
}
// Where a machine stands right now, or nothing if it isn't on show.
function machineSpot(i) {
  if (inside()) {
    const spot = { 9: [79, 1, 30], 4: [-60, 1, 26], 5: [-32, 1, 24], 6: [-32, 1, 24], 8: [56, 1, 20], 1: [-27, -46, 18], 3: [0, -46, 18], 7: [27, -46, 14] }[i];
    return spot && (i !== 5 || !owned(6)) && [spot[0], barTop + spot[1], spot[2]];
  }
  if (i === mainMachine()) return [bigX(), barBase, 24];
  return racked().includes(String(i)) && [rack[i][0], barTop + 1 - rack[i][1], 20 * rack[i][2] + 6];
}
// Something just got better: it hops where it stands, and glints.
function upgraded(id) {
  if (home || menu) return;
  const n = +String(id).replace(/station|recipe/, ""),
    glint = (x, y, wide = 12) => [[-1, -0.6], [0.9, -1], [0.2, 0.3], [-0.7, 0.5]].forEach(([a, b], k) => add("spark", x + a * wide, y + b * 9, { life: 0.55, wait: k * 0.09, color: "#fff3b0" }));
  if (Number.isInteger(n)) {
    nudge("m" + n);
    const spot = machineSpot(n) || [kekeX() - 26, barBase, 18];
    if (!machineSpot(n)) nudge("drip");
    glint(spot[0], spot[1] - spot[2] * 0.6);
    return steam(spot[0], spot[1] - spot[2] - 4, 2);
  }
  if (id === "staff") return nudge("hunter"), nudge("destiny"), glint(save.staff > 1 ? destinySpot()[0] : 15, save.staff > 1 ? destinySpot()[1] - 30 : 140);
  if (["rank", "shop", "cafe", "open"].includes(id)) return [-54, -18, 18, 54].forEach((x) => glint(x, 92, 14));
  nudge(id === "kettle" ? "drip" : "cups");
  nudge("drip");
  glint(kekeX() - 26, 150);
}

// ---- The tip jar. Every tap tosses a coin in; a full jar pours into the total.
const jar = { coins: 0, sent: 0 };
const jarSpot = () => (inside() ? [-13, barFront] : [kekeX() - 13, barFront]);
function tipJar() {
  const [x, y] = jarSpot(),
    level = Math.min(7, Math.ceil((jar.coins / 24) * 7));
  setDown(x, y, 9);
  stamp("jar" + level + "/" + (jar.coins % 2), x, y + hopOf("jar", 2), [-7, -15, 15, 18], (m) => {
    m.slab(-4, -10, 9, 10, "#d6eef0", { corner: 2, gloss: 1, round: 0.6 }).next().slab(-3, -12, 7, 2, "#f3fbfb", { corner: 0 });
    for (let j = 0; j < level; j++) m.dot(-3, -2 - j, 7, 1, solid(j % 2 ? "#ffcf4a" : "#e9a52c"));
    if (level) m.dot(-2 + ((jar.coins * 3) % 5), -2 - level, 2, 1, solid("#fff0a0"));
    m.dot(-1, -6, 1, 1, solid("#ff6277")).dot(1, -6, 1, 1, solid("#ff6277")).dot(-1, -5, 3, 1, solid("#ff6277")).dot(0, -4, 1, 1, solid("#ff6277"));
    m.dot(-3, -9, 1, 5, glint);
  });
}
function tossCoin(x, y, art = "penny") {
  const now = performance.now(),
    to = jarSpot();
  if (now - jar.sent < 120) return;
  jar.sent = now;
  add(art, x, y - 4, {
    vx: (to[0] - x) * 0.9, vy: -70, g: 210, life: 9, homeAt: 0.16, target: [to[0], to[1] - 12],
    done() {
      nudge("jar");
      if (++jar.coins < 24) return;
      jar.coins = 0;
      coinStream([to[0], to[1] - 10], "#cash", 6);
    },
  });
}
// The money line under the total: what just came in, then the usual rate again.
const income = { sum: 0, at: -1e9 };
function gained(amount) {
  const now = performance.now();
  if (now - income.at > 1600) income.sum = 0;
  income.sum += amount;
  income.at = now;
}
const justGained = () => (performance.now() - income.at < 1600 ? income.sum : 0);

// ---- Places to tap. Each answers in its own way; "true" means it made its own
// sound, so the tap note stays quiet. Fast tapping skips all of this.
const flutter = (kind, colors, x, y, n = 4) => {
  for (let i = 0; i < n; i++) add("leaf", x + spread(8), y + spread(4), { vx: spread(16), vy: -14 - Math.random() * 16, g: 34, drag: 1, life: 1.1 + Math.random() * 0.6, shape: kind, color: colors[i % colors.length], turn: Math.floor(Math.random() * 4) });
};
const dust = (x, y, color) => [-1, 1].forEach((k) => add("fleck", x + k * 3, y, { vx: k * 14, vy: -9, g: 30, life: 0.35, color }));
const within = (x, y, a, b, w, h) => x >= a && x <= a + w && y >= b && y <= b + h;
const petalMix = ["#ff9a99", "#fff4d8", "#ffce65"],
  leafMix = ["#6aa85a", "#8cc062", "#4f8a55"];
function touchMachine(x, y) {
  for (const i of [6, 5, 3, 0, 2, 1, 7, 4, 8, 9]) {
    const spot = owned(i) && machineSpot(i);
    if (!spot || Math.abs(x - spot[0]) > spot[2] * 0.55 + 3 || y > spot[1] || y < spot[1] - spot[2] - 8) continue;
    nudge("m" + i);
    steam(spot[0], spot[1] - spot[2] - 4, 2);
    sfx.touch(i > 3 ? "puff" : "tink");
    return true;
  }
}
const waved = { at: -1e9 };
function touchKeke(x, y) {
  const at = inside() ? 0 : kekeX(),
    now = performance.now();
  if (Math.abs(x - at) > 11 || !within(x, y, -99, barTop - 42, 198, 40) || now - waved.at < 3000) return;
  waved.at = lastHello = now;
  hearts(at, barTop - 44, 1);
  sfx.touch("sweet");
  return true;
}
function touchWorld(x, y) {
  if (touchKeke(x, y) || touchMachine(x, y)) return true;
  const say = (sound) => (sfx.touch(sound), true),
    drip = inside() ? 20 : kekeX() - 26,
    [jx, jy] = jarSpot(),
    [bx, by] = bedSpot();
  if (within(x, y, jx - 6, jy - 16, 12, 18)) return nudge("jar"), say("tink");
  if (within(x, y, drip - 10, barTop - 22, 20, 24)) return nudge("drip"), steam(drip, barTop - 20, 1), say("tink");
  if (Object.keys(save.stock).length && within(x, y, (inside() ? pickup - 10 : kekeX() + 12), barTop - 12, 22, 16)) return nudge("cups"), say("tink");
  if (flowersOut() && within(x, y, vaseSpot()[0] - 8, vaseSpot()[1] - 25, 16, 26)) return nudge("vase"), flutter("petal", bunches[save.flowers.kind], vaseSpot()[0], vaseSpot()[1] - 16, 3), say("rustle");
  if (!lulu.inBed && within(x, y, bx - 15, by - 10, 30, 13)) return nudge("bed"), say("pat");
  return inside() ? touchShop(x, y, say) : touchStreet(x, y, say);
}
function touchShop(x, y, say) {
  if (y < 64) {
    const near = [-60, -21, 21, 60].find((k) => Math.abs(k - x) < 17);
    if (near === undefined) return;
    add("halo", near, 51, { life: 0.8, size: 34, color: "#ffe29a" });
    return say("glow");
  }
  if (within(x, y, -42, 70, 85, 23)) return gleam(-42, 70, 85, 23), say("knock");
  if (within(x, y, -92, barTop - 27, 28, 28) && save.cafe >= 1) return sparks(-77, barTop - 30, 4), say("bell");
  if (Math.abs(x) > 50 && y < 120 && save.cafe >= 3) return flutter("leaf", leafMix, x, y), say("rustle");
  if (Math.abs(x) > W / 2 - 24 && y > 168 && y < 216) return flutter("leaf", leafMix, x, y), say("rustle");
  if (within(x, y, pickup - 21, barTop + 10, 43, 16) || within(x, y, register - 21, barTop + 10, 43, 16)) return gleam(x < 0 ? pickup - 21 : register - 21, barTop + 12, 43, 14), say("knock");
  if (y > 212) return dust(x, y, "#f3dcc0"), say("pat");
}
function touchStreet(x, y, say) {
  const half = barHalf(),
    winter = season() === "winter" && seasonal();
  for (const [px, py, w, h] of puddleSpots) if (wetness() > 0.4 && Math.abs(x - px) < w && Math.abs(y - py) < h + 3) {
    for (let i = 0; i < 6; i++) add("fleck", x, y, { vx: spread(26), vy: -20 - Math.random() * 26, g: 130, life: 0.5, color: "#d9efff" });
    ring(x, y, "#e8f6ff", 11);
    return say("splash");
  }
  const lit = panes.findIndex((p) => within(x, y, p.x - 3, p.y - 3, p.w + 6, p.h + 6) && p.runs.length > 2);
  if (lit >= 0 && phase() !== "day") {
    const now = Date.now() / 1000;
    paneSwitch.set(save.place + "/" + lit, { on: !windowOn(lit, now), until: now + 45 });
    return say("click");
  }
  if (within(x, y, -88, 204, 34, 40)) {
    for (let i = 0; i < 5; i++) add("fleck", x + spread(5), y, { vx: spread(12), vy: -6, g: 26, life: 0.6, color: "#fff4dc" });
    return say("knock");
  }
  if (within(x, y, -21, barTop + 9, 42, 18)) return gleam(-19, barTop + 11, 39, 15), say("knock");
  if (seasonal() && season() && within(x, y, propSpot[0] - 15, propSpot[1] - 48, 30, 50)) {
    if (!winter) flutter("leaf", season() === "autumn" ? ["#e0893c", "#c9563a"] : leafMix, x, y);
    else if (festive()) for (const [a, b, p] of [[-7, -13, "#ff8f86"], [4, -12, "#ffe08a"], [-5, -23, "#bfe8ff"], [6, -22, "#ffd0da"], [-2, -30, "#ffe08a"], [0, -44, "#fff3b0"]]) add("spark", propSpot[0] + a, propSpot[1] + b, { life: 0.7, wait: Math.random() * 0.4, color: p });
    return say(winter ? "jingle" : "rustle");
  }
  if (save.shop >= 1 && Math.abs(Math.abs(x) - half + 6) < 10 && y > 182 && y < 213) return flutter("petal", petalMix, x, y - 6), say("rustle");
  if (save.shop >= 8 && Math.abs(Math.abs(x) - 62) < 13 && y > 112 && y < 144) return flutter("petal", petalMix, x, y), say("rustle");
  if (within(x, y, 74, 136, 24, 74) && save.place === 0) return flutter("petal", ["#fffdf6", "#e9e3d8"], x, y, 2), say("page");
  // The string lights answer one after another.
  if (save.shop >= 4 && Math.abs(x) < 76 && y > 106 && y < 126) {
    for (let i = 0; i <= 12; i++) add("halo", -70 + i * 11.7, 115 + Math.round(Math.sin(((i % 4) / 4) * Math.PI) * 4), { life: 0.5, wait: Math.abs(-70 + i * 11.7 - x) * 0.006, size: 11, color: "#ffe08a" });
    return say("glow");
  }
  if (save.shop >= 11 && Math.abs(x) > 74 && y > 84 && y < 134) return add("halo", x < 0 ? -85 : 86, x < 0 && y > 109 ? 122 : 96, { life: 0.8, size: 24, color: "#ffd08a" }), say("glow");
  // Whatever has settled on the canvas slides off.
  if (Math.abs(x) < 76 && y > 60 && y <= 106) {
    if (winter) for (let i = 0; i < 8; i++) add("fleck", x + spread(12), 100, { vx: spread(9), vy: 4, g: 60, life: 0.9, wait: i * 0.03, size: 2, color: "#ffffff" });
    else flutter(season() === "autumn" ? "leaf" : "petal", season() === "autumn" ? ["#e0893c", "#e8b84a"] : ["#ffd8de", "#fff4dc"], x, 98, 3);
    return say("canvas");
  }
  if (y < 62) {
    if (phase() === "night") add("shoot", x, y, { vx: 90, vy: 34, life: 0.6 });
    else for (const k of [0, 1]) add("bird", x + k * 9, y + k * 5, { vx: (x < 0 ? 1 : -1) * (34 + k * 5), vy: -12, life: 1.6 });
    return say(phase() === "night" ? "glow" : "wings");
  }
  if (Math.abs(x) > 74 && y < 184) return flutter(save.place === 2 ? "petal" : "leaf", save.place === 2 ? ["#ffb3c0", "#ffd8de"] : leafMix, x, y), say("rustle");
  if (y > 212) {
    const snowy = save.place === 3 || winter;
    dust(x, y, snowy ? "#ffffff" : "#e9dfcf");
    return say(snowy ? "crunch" : "pat");
  }
}
// Light running across a sign
function gleam(x, y, w, h) {
  add("gleam", x, y, { life: 0.5, w, h });
}
// ---- A tap lands like a drop of coffee: it splashes, crema closes over it, and a
// little latte picture floats up. Five taps, five pictures, and then the cup is full.
const tapArt = [
  [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."],
  ["...#...", "..###..", "#######", ".#####.", ".##.##.", ".#...#."],
  [".#.#.#.", ".#.#.#.", "...#...", "..###..", ".#####.", "..#.#.."],
  ["..##...", ".####..", "##.###.", "###.##.", ".####..", "..##..."],
  ["..###..", ".#####.", "#######", "...#...", "..###..", "..###.."],
];
let bloomAt = -1e9;
function tapSplash(x, y, full) {
  const now = performance.now(),
    fast = tapRate() > 6;
  for (let i = 0; i < (fast ? 3 : full ? 9 : 6); i++) {
    const a = -Math.PI * (0.08 + Math.random() * 0.84);
    add("fleck", x + Math.cos(a) * 5, y + Math.sin(a) * 3, { vx: Math.cos(a) * (30 + Math.random() * 34), vy: Math.sin(a) * (44 + Math.random() * 40), g: 250, life: 0.36 + Math.random() * 0.2, size: 1 + (i & 1), color: ["#6b3d2c", "#a8683f", "#f0c98c", "#fff4dc"][i % 4] });
  }
  if (now - bloomAt < 95) return;
  bloomAt = now;
  add("bloom", x, y, { life: full ? 0.85 : 0.6, size: full ? 17 : 12, art: (save.brew + tapsPerCup - 1) % tapsPerCup, full });
}
function paintBloom(b, x, y) {
  const k = b.age / b.life,
    ease = 1 - (1 - Math.min(1, k * 1.9)) ** 3,
    R = b.size * ease,
    rows = tapArt[b.art],
    // Two rings of crema run outwards, thinning as they go.
    ringOf = (R, wide, color, alpha) => {
      if (R < 1 || alpha <= 0) return;
      c.globalAlpha = alpha;
      const flat = R * 0.62;
      for (let j = -Math.floor(flat); j <= flat; j++) {
        const o = R * Math.sqrt(Math.max(0, 1 - (j / flat) ** 2)),
          i = Math.sqrt(Math.max(0, (R - wide) ** 2 * (1 - (j / Math.max(0.1, flat - wide * 0.62)) ** 2))) || 0;
        r(x - o, y + j, Math.max(1, o - i), 1, color);
        r(x + i, y + j, Math.max(1, o - i), 1, color);
      }
    };
  if (k < 0.4) {
    c.globalAlpha = 1 - k * 2.5;
    oval(x, y, Math.round(R * 0.7), Math.round(R * 0.44), "#7a4531");
  }
  ringOf(R * 1.25, 2.4 * (1 - k), b.full ? "#ffd257" : "#8a5238", (1 - k) * 1.1);
  ringOf(R * 0.86, 2 * (1 - k), "#f6d9a6", (1 - k) * 1.2);
  // The picture floats up out of it, with an outline so it reads on any ground.
  c.globalAlpha = Math.min(1, (1 - k) * 3);
  const up = Math.round(ease * 9 + k * 6),
    big = k < 0.16 ? 1 : 0,
    at = (i, j) => rows[j]?.[i] === "#";
  for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= 7; i++) {
    if (big && (j < 1 || j > 4 || i < 1 || i > 5)) continue;
    if (at(i, j)) r(x - 3 + i, y - 3 + j - up, 1, 1, b.full ? (j > 3 ? "#ffc94a" : "#ffe693") : j > 3 ? "#f0d3a4" : "#fff8ea");
    else if (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1)) r(x - 3 + i, y - 3 + j - up, 1, 1, "#6b3a2c");
  }
  c.globalAlpha = 1;
}
// A finished cup is flicked over to where the ready ones wait.
let flight = 0;
const inTheAir = (name) => name === "Black Coffee" && performance.now() < flight && (save.stock[name]?.n || 0) < 2;
function serveCup() {
  const from = inside() ? [20, barBase - 2] : [kekeX() - 26, barBase - 2],
    to = [inside() ? pickup - 5 : kekeX() + 17, barFront];
  flight = performance.now() + 520;
  add("serve", ...from, { life: 0.52, from, to });
  setTimeout(() => nudge("cups"), 510);
}
function paintServe(b) {
  const k = b.age / b.life,
    x = b.from[0] + (b.to[0] - b.from[0]) * k,
    y = b.from[1] + (b.to[1] - b.from[1]) * k - Math.sin(k * Math.PI) * 48;
  c.save();
  c.translate(snap(x) - b.x, snap(y) - 6 - b.y);
  c.rotate((b.to[0] > b.from[0] ? 1 : -1) * (1 - (1 - k) ** 2) * Math.PI * 2);
  cup("Black Coffee", 0, 6);
  c.restore();
  for (let i = 1; i < 5; i++) {
    const q = Math.max(0, k - i * 0.06);
    c.globalAlpha = 0.5 * (1 - i / 5);
    r(b.from[0] + (b.to[0] - b.from[0]) * q - b.x, b.from[1] + (b.to[1] - b.from[1]) * q - Math.sin(q * Math.PI) * 48 - 8 - b.y, 2, 2, "#fff4dc");
  }
  c.globalAlpha = 1;
}
function paintTouchBit(b, x, y, left) {
  if (b.kind === "bloom") return paintBloom(b, x, y), true;
  if (b.kind === "serve") return paintServe(b), true;
  if (b.kind === "penny") {
    const w = [3, 2, 1, 2][Math.floor(b.age * 18) & 3];
    stamp("penny" + w, x, y, [-5, -5, 11, 11], (m) => m.ball(0, 0, w + 0.3, 3.3, "#ffc93c", { gloss: 1 }));
  } else if (b.kind === "leaf") {
    c.globalAlpha = Math.min(1, left * 3);
    speck(b.shape, x + Math.round(Math.sin(b.age * 5 + b.turn) * 2), y, b.turn + Math.floor(b.age * 5), b.color);
  } else if (b.kind === "fleck") {
    c.globalAlpha = Math.min(1, left * 2.5);
    r(x, y, b.size || 1, b.size || 1, b.color);
  } else if (b.kind === "halo") {
    c.globalAlpha = Math.sin(left * Math.PI);
    shine(x, y, b.size, b.color + "c0");
  } else if (b.kind === "gleam") {
    const at = (1 - left) * (b.w + b.h + 8) - 4;
    c.globalAlpha = 0.55;
    for (let j = 1; j < b.h - 1; j++) {
      const from = Math.max(1, Math.round(at - j)),
        to = Math.min(b.w - 1, Math.round(at - j + 6));
      if (to > from) r(x + from, y + j, to - from, 1, "#fff6d0");
    }
  } else if (b.kind === "note") {
    c.globalAlpha = Math.min(1, left * 2);
    const nx = x + Math.round(Math.sin(b.age * 5) * 2);
    r(nx, y, 3, 2, b.color);
    r(nx + 2, y - 5, 1, 6, b.color);
    r(nx + 3, y - 5, 2, 1, b.color);
  } else if (b.kind === "bird") {
    const up = Math.floor(b.age * 9 + b.x * 0.02) % 2;
    c.globalAlpha = Math.min(1, left * 3);
    r(x, y, 2, 1, "#4b4a5e");
    r(x - 2, y - up, 2, 1, "#4b4a5e");
    r(x + 2, y - up, 2, 1, "#4b4a5e");
  } else if (b.kind === "shoot") {
    for (let i = 0; i < 12; i++) {
      c.globalAlpha = left * (1 - i / 12);
      r(x - i * 2, Math.round(y - i * 0.75), 2, 1, "#ffffff");
    }
  } else return false;
  c.globalAlpha = 1;
  return true;
}
