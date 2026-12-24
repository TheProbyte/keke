// Small touches around the stand: windows that light up after dark, puddles after
// rain, whatever the season has falling, steam off hot cups, and Lulu's bed.

// ---- Windows. A town adds panes while it is painted. What is left of the glass
// once trees and beams are in front is what lights up at night.
const glassTone = "#7393a6",
  glassLight = "#94b2c1";
let panes = [];
function pane(x, y, w, h, frame) {
  x = Math.round(x);
  y = Math.round(y);
  if (frame) box(x - 1, y - 1, w + 2, h + 2, shade(frame, 1), shade(frame, 0));
  r(x, y, w, h, glassTone);
  r(x, y, w, Math.max(1, Math.round(h / 4)), glassLight);
  if (w > 5) r(x + Math.floor(w / 2), y, 1, h, shade(frame, 0));
  if (frame) r(x - 2, y + h + 1, w + 4, 1, shade(frame, 5));
  panes.push({ x, y, w, h, runs: [] });
}
function findGlass() {
  if (!panes.length) return;
  const copy = document.createElement("canvas");
  copy.width = W;
  copy.height = H;
  const g = copy.getContext("2d", { willReadFrequently: true });
  g.drawImage(c.canvas, 0, 0);
  const data = new Uint32Array(g.getImageData(0, 0, W, H).data.buffer),
    left = Math.floor(W / 2),
    glass = [solid(glassTone) | 0, solid(glassLight) | 0];
  for (const p of panes)
    for (let y = p.y; y < p.y + p.h; y++) {
      let from = null;
      for (let x = p.x; x <= p.x + p.w; x++) {
        const on = x < p.x + p.w && x + left >= 0 && x + left < W && glass.includes(data[y * W + x + left] | 0);
        if (on && from === null) from = x;
        else if (!on && from !== null) {
          p.runs.push([from, y, x - from]);
          from = null;
        }
      }
    }
  panes = panes.filter((p) => p.runs.length);
}
// Everybody keeps their own hours: each window goes on and off by itself.
const chance = (a, b) => Math.abs(Math.sin(a * 91.7 + b * 47.3) * 9301) % 1;
// A tapped window stays the way you left it for a while.
const paneSwitch = new Map();
function windowOn(i, now) {
  const mine = paneSwitch.get(save.place + "/" + i);
  if (mine && now < mine.until) return mine.on && phase() !== "day";
  const sky = phase();
  return sky !== "day" && chance(i + 1, Math.floor((now + i * 17) / (34 + (i % 5) * 9))) > (sky === "night" ? 0.22 : 0.55);
}
function windows() {
  const now = Date.now() / 1000;
  panes.forEach((p, i) => {
    if (!windowOn(i, now)) return;
    glow(Math.round(p.x + p.w / 2), Math.round(p.y + p.h / 2), p.w + 6, "#ffc85c66");
    // Now and then somebody walks past the light.
    const walk = p.w > 7 ? ((now * 4 + i * 31) % 90) - 4 : -9;
    for (const [x, y, w] of p.runs) {
      r(x, y, w, 1, y < p.y + p.h / 4 ? "#fff3c4" : "#ffd98a");
      if (walk > p.w) continue;
      const wide = y < p.y + 4 ? 2 : 4,
        a = Math.max(x, Math.round(p.x + walk + (4 - wide) / 2)),
        b = Math.min(x + w, Math.round(p.x + walk + (4 - wide) / 2) + wide);
      if (y > p.y + 1 && b > a) r(a, y, b - a, 1, "#a8683f");
    }
  });
}

// ---- Puddles fill while it rains and dry up slowly afterwards.
const puddleSpots = [[-14, 270, 21, 4], [53, 297, 27, 5], [-73, 264, 14, 3], [4, 307, 17, 4], [80, 249, 12, 2]];
function wetness() {
  if (!showery()) return 0;
  const t = (Date.now() / 1000) % 430 - rainFrom();
  return t > 0 ? Math.min(1, t / 14) : Math.max(0, 1 - (t + rainFrom()) / 60);
}
function puddles(s) {
  const wet = wetness();
  if (!wet) return;
  const sky = phase(),
    tone = { day: "#a4cdea", dusk: "#e8a9a0", night: "#34397c" }[sky],
    left = Math.floor(W / 2);
  for (const [px, py, w, h] of puddleSpots) {
    const deep = Math.max(1, Math.round(h * wet));
    // One smooth pool with a smaller one running into it
    const edge = (j, side) => {
      const main = w * wet * Math.sqrt(Math.max(0, 1 - (j / (deep + 0.6)) ** 2)),
        extra = j > 0 ? 0 : w * 0.45 * wet * Math.sqrt(Math.max(0, 1 - ((j + deep * 0.5) / (deep * 0.6 + 0.6)) ** 2));
      return side < 0 ? Math.round(px - main) : Math.round(Math.max(px + main, extra ? px + w * 0.75 * wet + extra : -W));
    };
    for (let j = -deep; j <= deep; j++) {
      const y = py + j,
        a = edge(j, -1),
        b = edge(j, 1);
      if (b <= a) continue;
      // A damp rim, then the water
      r(a - 2, y, b - a + 4, 1, "#3a28382e");
      r(a, y, b - a, 1, tone);
      // The scene upside down, swaying in broad slow bands.
      const from = Math.round(424 - y - j * 0.6),
        sway = Math.round(Math.sin(s * 1.3 + j * 0.8) * 1.2);
      c.globalAlpha = sky === "night" ? 0.62 : 0.3;
      for (const layer of [layers.back, layers.front]) if (layer) c.drawImage(layer, a + left + sway, from, b - a, 1, a, y, b - a, 1);
      c.globalAlpha = 1;
      if (j === -deep) r(a, y, b - a, 1, "#2a162650");
      if (j === deep) r(a, y, b - a, 1, "#ffffff80");
    }
    // A glint that wanders over the water
    const at = Math.sin(s * 0.5 + px) * w * 0.5 * wet;
    r(px + at, py, 4, 1, "#ffffff90");
    if (raining()) for (let i = 0; i < 2; i++) {
      const q = s * 1.6 + i * 0.5 + px * 0.13,
        k = q % 1,
        x = px + (chance(Math.floor(q), i + py) - 0.5) * w * 1.1 * wet,
        size = 1 + k * 4;
      if (k > 0.75) continue;
      c.globalAlpha = 1 - k;
      r(x - size, py, 2, 1, "#ffffff");
      r(x + size - 1, py, 2, 1, "#ffffff");
      if (deep > 2) {
        r(x - size / 2, py - 1, size, 1, "#ffffff");
        r(x - size / 2, py + 1, size, 1, "#ffffff");
      }
      c.globalAlpha = 1;
    }
  }
}

// ---- The season in the air, and what of it has landed.
const falling = {
  spring: ["petal", 13, ["#ffb3c0", "#ffd8de", "#ff9db0"]],
  summer: ["seed", 7, ["#fffdf0"]],
  autumn: ["leaf", 13, ["#e0893c", "#c9563a", "#e8b84a", "#a8623a"]],
};
const shapes = {
  petal: [[".#", "##", "#."], ["##", "##"], ["#.", "##", ".#"], ["###"]],
  leaf: [[".##.", "####", "###.", "#..."], ["..#", "##.", "#.."], ["#...", "####", ".###", "..#."], ["####", ".##."]],
  seed: [["#.#", ".#.", ".#."]],
};
function speck(kind, x, y, turn, color) {
  shapes[kind][turn % shapes[kind].length].forEach((row, j) => [...row].forEach((bit, i) => bit === "#" && r(x + i, y + j, 1, 1, j ? color : shade(color, 4))));
}
function drifting(s) {
  const what = save.place === 2 ? falling.spring : save.place < 2 && !snowing() ? falling[season()] || falling.summer : null;
  if (!what) return;
  const [kind, many, colors] = what,
    count = Math.round(many * (save.place === 2 ? 1.7 : 1) * (raining() ? 0.4 : 1)),
    slow = kind === "seed" ? 0.5 : 1,
    // A breeze comes and goes.
    wind = s * 7 + Math.sin(s * 0.23) * 22;
  for (let i = 0; i < count; i++) {
    const y = (s * (11 + (i % 5) * 3) * slow + i * 47) % (H * 0.84),
      x = ((i * 53 + wind * (0.7 + (i % 3) * 0.3) + Math.sin(s * 1.1 + i * 2) * 11 + W * 9) % (W + 12)) - W / 2 - 6,
      color = colors[i % colors.length];
    afloat(x, y, () => speck(kind, 0, 0, Math.floor(s * 2.2 + i * 1.7 + Math.sin(s + i)), phase() === "night" ? shade(color, 2) : color));
  }
}
// Baked into the ground. Kept off the middle, where people stand.
function settledGround() {
  const now = season(),
    L = W / 2;
  if (now === "winter") {
    for (let i = 0; i < 18; i++) {
      const y = 216 + ((i * 47) % 126),
        side = i % 2 ? 1 : -1,
        x = side * (L - ((i * 23) % 30) * (0.5 + (i % 3) * 0.35)),
        w = 4 + ((i * 11) % 8);
      oval(x, y + 1, w, 1 + (i % 2), "#c9d6e6");
      oval(x, y, w, 1 + (i % 2), "#f8fbff");
    }
    return;
  }
  if (!falling[now] || now === "summer") return;
  const [kind, , colors] = falling[now];
  for (let i = 0; i < 46; i++) {
    const y = 200 + ((i * 61) % 145),
      x = Math.round(((i * 83) % W) - L);
    if (Math.abs(x) < 40 && i % 3) continue;
    r(x, y + 2, 4, 1, "#3a223028");
    speck(kind, x, y, i % 2 ? 3 : 1, colors[i % colors.length]);
  }
}

// ---- A ribbon of steam that curls as it climbs and fades.
function wisp(x, y, s, tall = 17) {
  for (let j = 0; j < tall; j++) {
    const k = j / tall,
      at = Math.round(x + Math.sin(j * 0.55 - s * 2.4 + x) * (0.5 + k * 2.8)),
      fade = (1 - k ** 1.6) * (0.8 + 0.2 * Math.sin(s * 2 - j * 0.6 + x));
    // A faint shadow side keeps it visible in front of pale things.
    c.globalAlpha = 0.22 * fade;
    r(at + 2, Math.round(y - j), 1, 1, "#5a4058");
    c.globalAlpha = 0.9 * fade;
    r(at, Math.round(y - j), k > 0.6 ? 1 : 2, 1, "#ffffff");
  }
  c.globalAlpha = 1;
}
const hot = (name) => name !== "Cold Brew" && name !== "Siphon" && !monthlyNamed(name)?.[3];

// ---- Lulu's bed: a round cushion against the counter, with her name on it.
const bedSpot = () => (inside() ? [0, 213] : [save.staff > 1 ? -13 : -22, 218]);
const bedWords = ["100 101 100 101", "100 101 100 101", "100 101 100 101", "111 111 111 111"];
function bedBack([x, y]) {
  sunShadow(x, y, 32, 3);
  stamp("bedback", x, y + hopOf("bed", 1), [-19, -14, 39, 18], (m) => m.ball(0, -4, 15.5, 5.6, "#c96f78").next().ball(0, -3.6, 12, 3.8, "#f7dfc8", { soft: 0.7 }));
}
function bedFront([x, y]) {
  stamp("bedfront", x, y + hopOf("bed", 1), [-19, -14, 39, 18], (m) => {
    m.limb(-14, -4, 2.4, -9, -1.4, 3.2, "#d9838a").limb(-9, -1.4, 3.2, 9, -1.4, 3.2, "#d9838a").limb(9, -1.4, 3.2, 14, -4, 2.4, "#d9838a");
    bedWords.forEach((row, j) => [...row].forEach((bit, i) => bit === "1" && m.dot(-7 + i, -3 + j, 1, 1, solid("#fff6e2"))));
  });
}
