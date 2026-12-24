// Pixel primitives, cached sprites, machines and icons. The scene uses a fixed
// pixel grid with its origin at the cart's centre.
const scene = document.querySelector("#scene"),
  fx = document.querySelector("#fx"),
  frame = document.createElement("canvas"),
  ctx = frame.getContext("2d");
ctx.live = true;
let outputWidth, outputHeight,
  // Canvas pixels per CSS pixel
  dense = 1;
// Drawn pixels per game pixel. Baked pictures stay on whole ones; live things may
// stop in between, which is what makes slow movement smooth.
let fine = 1;
const snap = (v) => (c.live ? Math.round(v * fine) / fine : Math.round(v));
let c = ctx,
  W,
  H,
  seed;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const pick = (a) => a[Math.floor(rand() * a.length)];
const ink = "#482c35",
  wood = "#935039",
  sun = "#ffcb76",
  cream = "#fff4d8",
  pink = "#ff9a99";
function r(x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
// Something drawn from squares that moves as one
function afloat(x, y, draw) {
  c.save();
  c.translate(snap(x), snap(y));
  draw();
  c.restore();
}
function flake(x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(snap(x), snap(y), w, h);
}
function line(x, y, X, Y, color, b = 1) {
  let n = Math.max(Math.abs(X - x), Math.abs(Y - y), 1);
  for (let i = 0; i <= n; i++)
    r(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, b, b, color);
}
function oval(x, y, w, h, color) {
  for (let i = -h; i <= h; i++) {
    let a = Math.round(w * Math.sqrt(1 - (i * i) / (h + 0.35) ** 2));
    r(x - a, y + i, 2 * a + 1, 1, color);
  }
}
function box(x, y, w, h, col, b = ink) {
  r(x + 1, y, w - 2, h, b);
  r(x, y + 1, w, h - 2, b);
  r(x + 1, y + 1, w - 2, h - 2, col);
}
function sprite(rows, x, y, palette = {}, size = 1) {
  let colors = {
    o: ink,
    w: cream,
    a: "#ffc695",
    b: wood,
    p: pink,
    d: "#995f51",
    g: "#588153",
    l: "#b8dd73",
    y: sun,
    ...palette,
  };
  rows.forEach((row, j) =>
    [...row].forEach((k, i) => {
      if (colors[k]) r(x + i * size, y + j * size, size, size, colors[k]);
    }),
  );
}
// Paint something once, then stamp it. "area" is [left, top, width, height].
const stamps = new Map();
function cached(id, x, y, [left, top, w, h], paint) {
  let img = stamps.get(id);
  if (!img) {
    img = document.createElement("canvas");
    img.width = w;
    img.height = h;
    const before = c;
    c = img.getContext("2d");
    c.translate(-left, -top);
    paint();
    c = before;
    stamps.set(id, img);
  }
  c.drawImage(img, snap(x) + left, snap(y) + top);
}
function sparkle(x, y, col, n = 2) {
  r(x - n + 1, y, n * 2 - 1, 1, col);
  r(x, y - n, 1, n * 2 + 1, col);
  r(x, y, 1, 1, cream);
}
function glow(x, y, size, col) {
  cached("glow" + size + col, x, y, [-size, -size, size * 2, size * 2], () => shine(0, 0, size, col));
}
function shine(x, y, size, col) {
  let g = c.createRadialGradient(x, y, 0, x, y, size);
  g.addColorStop(0, col);
  g.addColorStop(1, col.slice(0, 7) + "00");
  r(x - size, y - size, size * 2, size * 2, g);
}
function fireflies(t) {
  for (let i = 0; i < 14; i++) {
    let x = Math.floor(
      Math.cos(i * 22 + t * 0.35) * 13 + ((i * 113) % W) - W / 2,
    );
    let y = Math.floor(((i * 117) % H) + Math.sin(t + i) * 6);
    if (Math.sin(i * 41 + t * 2) > 0.32) {
      glow(x, y, 5, "#ffdf574f");
      sparkle(x, y, "#fff898", i % 4 === 0 ? 2 : 0);
    }
  }
}
const art = {
  check: [
    "........oo",
    ".......ogo",
    "oo....ogo.",
    "ogo..ogo..",
    ".ogoogo...",
    "..oggo....",
    "...oo.....",
  ],
  note: [
    "...ooooo",
    "...oppoo",
    "...oo.oo",
    "...o...o",
    ".ooo.ooo",
    "opopopoo",
    ".oo..oo.",
  ],
};
// Most icons are lit models, like everything in the scene.
const iconModels = {
  party(m) {
    for (const [x, y, tone] of [[-4, -3, "#ff8fa6"], [4, -4, "#6fc4dc"], [0, -5, "#ffce65"]]) m.next().dot(Math.round(x * 0.4), y + 4, 1, 8, solid("#8a5a4a")).ball(x, y, 3.4, 4, tone, { gloss: 1 });
  },
  medal(m) {
    m.limb(-3, -8, 1.6, 0, 0, 1.6, "#e4705c").limb(3, -8, 1.6, 0, 0, 1.6, "#cf5560").next().ball(0, 3, 5.4, 5.4, "#f2bd3a", { gloss: 1 }).next().ball(0, 3, 3.4, 3.4, "#ffd86a").dot(-1, 1, 2, 4, solid("#b9781c"));
  },
  bakery: (m) => m.limb(-7, 3, 1.6, -4, 0, 3, "#d58a3c").limb(7, 3, 1.6, 4, 0, 3, "#d58a3c").next().ball(-3, -1, 3.4, 4.2, "#e8a24e", { gloss: 1 }).next().ball(3, -1, 3.4, 4.2, "#e8a24e", { gloss: 1 }).next().ball(0, -2, 3.3, 5, "#f0b45e", { gloss: 1 }),
  ball: (m) => m.ball(0, 0, 6.6, 6.6, "#cfe255", { gloss: 1 }).dot(-4, -4, 1, 8, solid("#fbffe0")).dot(4, -4, 1, 8, solid("#fbffe0")),
  coin: (m) => m.ball(0, 0, 6.5, 6.5, "#f5b52e", { gloss: 1 }).next().ball(0, 0, 4.4, 4.4, "#ffd257", { soft: 0.6 }).dot(-1, -3, 2, 6, solid("#c97f1d")).dot(-2, -2, 1, 1, solid("#c97f1d")).dot(1, 1, 1, 1, solid("#c97f1d")),
  star(m, color = "#b58af0") {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
      m.limb(0, 0, 3.6, Math.cos(a) * 6.2, 0.5 + Math.sin(a) * 6.2, 1.1, color, { gloss: 1 });
    }
    m.dot(-2, -2, 2, 2, solid("#f0e0ff"));
  },
  bean: (m) => m.ball(0, 0, 5.4, 7, "#f0b32e", { tilt: 0.6, gloss: 1 }).next().limb(2.5, -4.5, 0.8, 0, 0, 0.9, "#a8621c").limb(0, 0, 0.9, -2.5, 4.5, 0.8, "#a8621c"),
  heart: (m) => m.ball(-3, -2, 3.8, 3.6, "#ef5266", { gloss: 1 }).ball(3, -2, 3.8, 3.6, "#ef5266").limb(-3, -0.5, 3.2, 0, 5, 1, "#ef5266").limb(3, -0.5, 3.2, 0, 5, 1, "#ef5266").ball(0, 0, 3, 3, "#ef5266").dot(-5, -4, 2, 2, solid("#ffd0d6")),
  cup: (m) => m.ball(5, 1, 2.6, 2.8, "#fff6e6").ball(5, 1, 1, 1.2, "#c9a68c").next().slab(-6, -3, 11, 9, "#fff6e6", { corner: 2, round: 0.8 }).next().ball(-0.5, -2.5, 4.6, 1.6, "#9a5a3f").dot(-3, -7, 1, 2, solid("#fffdf2")).dot(1, -7, 1, 2, solid("#fffdf2")).dot(-2, -8, 1, 1, solid("#fffdf2")).dot(2, -8, 1, 1, solid("#fffdf2")),
  bolt: (m) => m.limb(2, -7, 1.4, -3, 0, 1.8, "#ffc93c", { gloss: 1 }).limb(-3, 0, 1.6, 3, 0, 1.6, "#ffc93c").limb(3, 0, 1.8, -2, 7, 0.8, "#ffc93c"),
  gear(m) {
    for (let i = 0; i < 8; i++) m.ball(Math.cos((i / 8) * tau) * 5.6, Math.sin((i / 8) * tau) * 5.6, 1.8, 1.8, "#94a4b8");
    m.ball(0, 0, 5.4, 5.4, "#a9b8c9", { gloss: 1 }).next().ball(0, 0, 2.2, 2.2, "#4a4458");
  },
  Upgrade: (m) => {
    for (let i = 0; i < 7; i++) m.slab(-i, -7 + i, i * 2 + 1, 1, "#7cc455", { corner: 0, level: i < 2 ? 4 : 3 });
    m.slab(-3, 0, 7, 7, "#7cc455", { corner: 0, gloss: 1 });
  },
  Guests: (m) => m.ball(0, 7, 7, 4.6, "#e76054", { floor: 7 }).next().ball(0, -1, 5.6, 5.2, "#ffc691", { soft: 0.7 }).next().ball(0, -4, 6.4, 3.8, "#7a3b3a", { gloss: 1 }).ball(-5.4, -1, 1.6, 3.4, "#7a3b3a").ball(5.4, -1, 1.6, 3.4, "#7a3b3a").dot(-3, 0, 1, 2, solid("#3a2230")).dot(2, 0, 1, 2, solid("#3a2230")),
  Goals: (m) => {
    m.ball(-5, -3, 2.6, 3, "#f0a92e").ball(-5, -3, 1, 1.4, "#fff3d7").ball(5, -3, 2.6, 3, "#f0a92e").ball(5, -3, 1, 1.4, "#fff3d7");
    m.next().slab(-4, -7, 9, 7, "#ffc93c", { corner: 0, gloss: 1, round: 0.9 }).ball(0, 0, 4.4, 3, "#ffc93c").next().slab(-1, 2, 3, 3, "#f0a92e").next().slab(-4, 5, 9, 3, "#9a5a4a");
  },
  Home: (m) => {
    m.slab(-5, -1, 11, 8, "#fff0d2", { corner: 0, round: 0.3 }).next();
    for (let i = 0; i < 7; i++) m.slab(-i - 1, -7 + i, i * 2 + 3, 1, "#e06a52", { corner: 0, level: i < 2 ? 4 : i > 5 ? 2 : 3 });
    m.next().slab(-1, 2, 4, 5, "#9a5a4a", { corner: 0 }).dot(-4, 1, 2, 2, solid("#7cc4e0"));
  },
  Travel: (m) => m.ball(0, 0, 6.8, 6.8, "#4a9fe0", { gloss: 1 }).ball(-3, -2, 2.6, 2.4, "#6cbf63").ball(-1, 1, 1.8, 2.4, "#6cbf63").ball(3, 2, 2.6, 2.2, "#6cbf63").ball(3, -4, 2, 1.3, "#6cbf63").dot(-3, -5, 4, 1, solid("#ffffff")),
  day: (m) => m.slab(-6, -5, 13, 12, "#fff6e6", { corner: 1, gloss: 1 }).next().slab(-6, -7, 13, 5, "#e8665a", { corner: 1 }).dot(-4, -8, 1, 3, solid("#7a4531")).dot(4, -8, 1, 3, solid("#7a4531")).dot(-3, 0, 2, 2, solid("#c9b79a")).dot(1, 0, 2, 2, solid("#c9b79a")).dot(-3, 3, 2, 2, solid("#c9b79a")).dot(1, 3, 2, 2, solid("#e8665a")),
  lock: (m) => {
    for (let i = 0; i <= 8; i++) m.ball(-Math.cos((i / 8) * Math.PI) * 3.4, -2 - Math.sin((i / 8) * Math.PI) * 4, 1.2, 1.2, "#a9b8c9");
    m.next().slab(-6, -2, 13, 9, "#f0b93a", { corner: 1, gloss: 1 }).dot(0, 1, 1, 3, solid("#6b3f2c"));
  },
  order: (m) => m.slab(-6, -5, 12, 12, "#d9a06a", { corner: 0 }).next().slab(-6, -7, 12, 3, "#eec08c", { corner: 0 }).next().ball(0, 1, 3.4, 3.4, "#fff6e6").dot(-1, 0, 2, 2, solid("#e0503f")),
};
function icon(k) {
  if (iconModels[k]) return picture("icon" + k, [-9, -9, 18, 18], iconModels[k], "icon");
  const rows = art[k],
    colors = { o: ink, w: cream, p: "#e88fb4", g: "#73ae55" };
  const paths = {};
  rows.forEach((row, y) =>
    [...row].forEach((v, x) => {
      if (colors[v]) paths[v] = (paths[v] || "") + "M" + x + " " + y + "h1v1h-1Z";
    }),
  );
  return (
    '<svg aria-hidden="true" class="icon" viewBox="0 0 ' + rows[0].length + " " + rows.length + '" shape-rendering="crispEdges">' +
    Object.entries(paths).map(([v, d]) => '<path fill="' + colors[v] + '" d="' + d + '"/>').join("") + "</svg>"
  );
}
