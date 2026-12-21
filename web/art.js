// The plaza uses a fixed pixel grid with its origin at the cart's center.
const frame = document.createElement("canvas"),
  ctx = frame.getContext("2d"),
  bg = document.createElement("canvas");
let outputWidth, outputHeight;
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
const cup = [
  "..o.o....",
  "...o.o...",
  ".oooooo..",
  ".owwwwooo",
  ".obbbowwo",
  ".owwwwoo.",
  "..owwo...",
  ".oooooo..",
];
function plant(x, y) {
  sprite(
    [
      ".....ooo....",
      "..oo.olgo...",
      ".olgoogoo.oo",
      ".oglgogoolgo",
      "..oogogglgo.",
      "....oggoo...",
      ".oooooooooo.",
      ".oyyyyyyybo.",
      "..obaaaabo..",
      "..obbbbddo..",
      "...oooooo...",
    ],
    x - 6,
    y - 11,
  );
}
function cloud(x, y, n) {
  for (let i = 0; i < n; i++) {
    let a = x + rand() * n * 4,
      h = 2 + Math.floor(rand() * 9);
    oval(a, y - h, 11, h, "#fff4e2");
    oval(a - 2, y - h - 2, 9, h, "#fffdf0");
  }
  r(x - 13, y, n * 4 + 23, 2, "#ffe4d6");
}
function leaves(x, y, w, h, pal) {
  oval(x, y, w, h, pal[0]);
  for (let j = 0; j < 100; j++) {
    let v = rand() * 2 - 1,
      a = x + (rand() * 2 - 1) * w * Math.sqrt(1 - v * v),
      b = y + h * v;
    let color =
      pal[Math.max(0, Math.min(3, Math.floor((1 - v) * 1.8 + rand() - 0.55)))];
    oval(a, b, 2 + Math.floor(rand() * 5), 2 + Math.floor(rand() * 3), color);
    if (rand() < 0.6) r(a - 2, b - 3, 3, 2, pal[3]);
  }
}
const green = ["#376259", "#53855a", "#8eb951", "#ccdb69"],
  blossom = ["#ae5060", "#e47783", "#ffacac", "#ffd0bd"];
function person(x, y, hair, shirt, step, keke = false) {
  oval(x, y, 11, 3, "#b97d63");
  c.save();
  c.translate(Math.round(x), Math.round(y) - 32 - (step ? 1 : 0));
  sprite(
    [
      ".....ooooooo.....",
      "...oohhhhhhhoo...",
      "..ohhhhhhhhhhho..",
      ".ohhheeehhhhhhho.",
      ".ohhehhhhheehhho.",
      "ohhhhhhhhhhhhhhho",
      "ohhhhhhhhhhhhhhho",
      "ohhhaahhaaaahhhho",
      "ohhaaaahaaaaaahho",
      "ohhaaoaaaaaoaahho",
      "ohpaaoaaaaaoaapho",
      "ohhppaaaaaaapphho",
      ".ohaaaaaoaaaaaho.",
      ".ohhoaaaaaaaoohho",
      "..ooosooooossooo.",
      "...osswwwwwssso..",
      "...osswwwwwssso..",
      "...oaawwwwwaao...",
      "....oowwwwwoo....",
      ".....ooooooo.....",
    ],
    -8,
    0,
    { h: hair, e: keke ? "#aa5842" : hair, s: shirt },
  );
  box(-6, 18, 13, 10, shirt);
  r(-4, 19, 9, 6, cream);
  r(-2, 22, 5, 2, shirt);
  for (let i of [-1, 1]) {
    box(i * 4 - 2, 27, 5, step === i ? 3 : 5, hair);
    box(i * 7 - 2, 19, 5, 6, "#ffbd83");
  }
  r(-4, 9, 2, 2, ink);
  r(3, 9, 2, 2, ink);
  r(-6, 11, 3, 1, "#fa7770");
  r(3, 11, 3, 1, "#fa7770");
  if (keke) {
    oval(-5, -2, 5, 5, ink);
    oval(-5, -2, 4, 4, hair);
    box(-9, 1, 19, 4, "#80af66");
    r(5, 2, 3, 2, cream);
  }
  c.restore();
}
function machine(x, y, id) {
  c.save();
  c.translate(x, y);
  if (id === 7) {
    box(-7, -8, 14, 8, "#69994a");
    r(-6, -7, 12, 2, "#b4e96e");
    line(1, -8, 5, -16, wood, 2);
  } else if (id === 1 || id === 2 || id === 4) {
    box(-6, -14, 12, 14, "#abdddf");
    r(-5, -9, 10, 7, wood);
    r(-4, -12, 2, 8, cream);
    box(-7, -16, 14, 4, "#83717a");
    box(-2, -19, 4, 4, ink);
    if (id === 4) {
      r(-4, -11, 8, 9, "#643624");
      box(-6, -19, 12, 5, "#5b8191");
      r(5, -5, 5, 2, cream);
    }
    if (id === 2) box(-6, -22, 12, 8, cream);
  } else {
    let w = id === 6 ? 17 : id === 5 ? 13 : 10;
    box(-w, -21, w * 2, 21, "#57424a");
    box(-w, -22, w * 2, 9, id === 3 ? "#9caebb" : "#e4d3bd");
    r(-w + 2, -20, w * 2 - 4, 2, "#fffaed");
    r(-w + 3, -17, 3, 2, "#94c46a");
    r(w - 6, -17, 3, 2, pink);
    box(-w, -3, w * 2, 3, "#b6b9c2");
    if (id === 3) {
      box(-8, -25, 16, 6, "#abb9bf");
      box(-2, -28, 4, 4, ink);
    }
    if (id === 5) {
      r(-11, -20, 22, 3, "#89a6ad");
      r(9, -12, 2, 8, cream);
    }
    if (id === 0) {
      box(-6, -12, 12, 10, "#b6dbe0");
      r(-5, -8, 10, 5, wood);
      r(-4, -11, 2, 6, cream);
    } else sprite(cup, -4, -11);
    if (id === 6) {
      box(-15, -32, 10, 10, wood);
      box(-16, -33, 12, 3, ink);
    }
  }
  c.restore();
}
function room() {
  seed = 86;
  r(-W, 0, W * 2, H, "#ffdcaf");
  for (let x = -W; x < W; x += 8) r(x, 0, 2, 189, "#ffd1a4");
  for (let y = 190; y < H; y += 12)
    for (let x = -W + (((y / 12) | 0) % 2) * 25; x < W; x += 50)
      box(x, y, 51, 13, "#e49960", "#c8774b");
  r(-W, 182, W * 2, 9, wood);
  box(-38, 68, 76, 86, "#75cde0", wood);
  cloud(-15, 94, 6);
  leaves(6, 138, 24, 9, blossom);
  r(-2, 69, 4, 85, cream);
  r(-37, 107, 74, 4, cream);
  for (let x of [-44, 32]) box(x, 67, 13, 91, "#91b984");
  box(-48, 64, 96, 6, wood);
  box(-43, 152, 86, 6, wood);
  box(-75, 165, 82, 43, wood);
  box(-73, 168, 78, 32, cream);
  box(-71, 170, 21, 17, "#fffafa");
  box(-49, 168, 54, 32, pink);
  for (let x = -44; x < 3; x += 10) r(x, 170, 3, 28, "#ffbfb0");
  box(25, 165, 46, 42, wood);
  for (let y of [167, 186]) {
    box(27, y, 42, 18, "#e99954");
    r(45, y + 6, 6, 3, sun);
  }
  oval(0, 232, 66, 22, "#af5c52");
  oval(0, 232, 63, 20, cream);
  oval(0, 232, 59, 18, "#ea876b");
  lettering("Keke’s room", 0, 48, ink, cream);
}
function resize() {
  H = Math.min(
    410,
    Math.max(390, Math.floor((182 * innerHeight) / innerWidth)),
  );
  W = Math.ceil((innerWidth * H) / innerHeight);
  // Rasterize at device resolution without the browser's fractional CSS image filtering.
  scene.width = Math.round(innerWidth * devicePixelRatio);
  scene.height = Math.round(innerHeight * devicePixelRatio);
  scene.getContext("2d").imageSmoothingEnabled = false;
  const zoom = Math.round(scene.height / H);
  outputWidth = scene.width;
  outputHeight = scene.height;
  if (
    zoom > 0 &&
    scene.width / zoom >= 168 &&
    scene.height / zoom >= 384 &&
    scene.height / zoom <= 415
  ) {
    W = Math.ceil(scene.width / zoom);
    H = Math.ceil(scene.height / zoom);
    outputWidth = W * zoom;
    outputHeight = H * zoom;
  }
  logo();
  for (let canvas of [frame, bg]) {
    canvas.width = W;
    canvas.height = H;
    canvas.getContext("2d").translate(Math.floor(W / 2), 0);
  }
  c = bg.getContext("2d");
  if (home) {
    room();
    decorateRoom();
  } else {
    if (inside() && !menu) interior();
    else scenery();
  }
  c = ctx;
}
let targetX = 0,
  targetY = 235,
  kx = 0,
  ky = 235;
scene.onpointerdown = (e) => {
  if (menu || panel) return;
  let x = (e.clientX / innerWidth - 0.5) * W;
  if (
    !home &&
    save.count >= save.nextGift &&
    Math.abs(x + (inside() ? 0 : 34)) < 16 &&
    Math.abs((e.clientY * H) / innerHeight - 205) < 20
  ) {
    gift();
    return;
  }
  let y = (e.clientY * H) / innerHeight;
  if (home) {
    targetX = Math.max(-W / 2 + 12, Math.min(W / 2 - 12, x));
    targetY = Math.max(
      215,
      Math.min(($("footer").offsetTop * H) / innerHeight - 4, y),
    );
  }
};
function cat(x, y) {
  oval(x, y, 11, 2, "#a9654c");
  sprite(
    [
      "..o...o........",
      "..oyooyo.....o.",
      "..oyyyyo....oyo",
      ".oywyywyoooooyo",
      ".oyoyyoyoyyyyo.",
      ".owwppwwoyyybo.",
      "..owwwwooyyybo.",
      "...owwwwwbbbo..",
      "...ooooooooo...",
    ],
    x - 7,
    y - 8,
  );
}
function draw(t) {
  paint(t);
  scene.getContext("2d").drawImage(frame, 0, 0, outputWidth, outputHeight);
}
function paint(t) {
  let moving = Math.abs(kx - targetX) > 1 || Math.abs(ky - targetY) > 1;
  kx += Math.sign(targetX - kx) * Math.min(1.35, Math.abs(targetX - kx));
  ky += Math.sign(targetY - ky) * Math.min(1.35, Math.abs(targetY - ky));
  let step = moving ? Math.sign(Math.sin(t * 0.012)) : 0;
  c.drawImage(bg, -Math.floor(W / 2), 0);
  if (home) {
    if (save.items.includes(0)) {
      c.save();
      c.translate(38, 165);
      c.scale(2, 2);
      plant(0, 0);
      c.restore();
    }
    if (save.items.includes(1)) {
      box(54, 144, 3, 21, wood);
      box(48, 141, 15, 10, sun);
    }
    if (save.items.includes(2)) cat(38, 225);
    person(kx, ky, "#633538", "#7da361", step, true);
    return;
  }
  if (inside() && !menu) return originFrame(t);
  let seconds = t / 1000;
  for (let i = 0; i < 6; i++) {
    let a = seconds + i * 54;
    r(
      Math.sin(a * 0.6) * 13 + ((i * 137 + seconds * 6) % W) - W / 2,
      (a * 11) % 265,
      2,
      2,
      "#f9db79",
    );
  }
  cat(-34, 214);
  catGift(seconds);
  if (save.night) fireflies(seconds);

  c.save();
  c.beginPath();
  c.rect(-55, 115, 110, 49);
  c.clip();
  c.translate(0, 2);
  barista(0, seconds);
  c.restore();
  if (save.staff) {
    c.save();
    c.beginPath();
    c.rect(-61, 120, 25, 44);
    c.clip();
    person(
      -49,
      168 + Math.round(Math.sin(seconds * 2)),
      "#473442",
      "#486360",
      0,
    );
    box(-58, 136, 18, 4, canopy[save.rank]);
    r(-59, 139, 12, 2, ink);
    c.restore();
  }
  machine(-24, 164, save.main);
  if (save.rank) {
    for (let j = 0; j < save.rank; j++)
      r(-13 + j * 6, 165, 4, 2, canopy[save.rank]);
  }
  if (save.shop >= 4) plant(46, 164);
  if (save.shop >= 3) {
    box(50, 154, 8, 10, "#443848");
    r(51, 155, 6, 5, "#99c9d1");
  }
  if (save.shop >= 7) {
    for (let [x, i] of [
      [16, 2],
      [31, 4],
    ]) {
      c.save();
      c.translate(0, save.side.includes(i) ? -10 : 0);
      grinder(x);
      c.restore();
    }
  }
  if (save.side.includes(2)) machine(16, 164, 2);
  if (save.side.includes(4)) machine(32, 164, 4);
  if (save.side.includes(7)) machine(-51, 164, 7);
  if (save.mods.includes("Milk")) {
    box(-15, 152, 7, 12, cream);
    r(-14, 155, 5, 4, "#78bdd9");
    r(-14, 151, 4, 2, "#5ea6cc");
  }
  if (save.mods.includes("Ice")) {
    box(36, 155, 8, 9, "#5791ac");
    for (let i = 0; i < 3; i++) r(36 + i * 3, 153 - (i % 2), 3, 3, "#c7f7ff");
  }
  if (save.staff)
    for (let j = 0; j < save.staff; j++) r(-56 + j * 4, 137, 2, 2, "#ffa52b");
  for (let i = 0; i < 3; i++)
    r(
      -33 + i * 4 + Math.sin(seconds * 4 + i),
      140 - ((seconds * 7 + i * 3) % 9),
      1,
      3,
      "#ffffffbb",
    );
  if (pouring) {
    // Pour from the chrome spout while the player holds the control.
    const fill = Math.min(1, (performance.now() - pouring.start) / 2000);
    box(-9, 155, 11, 9, "#fff2d6");
    r(-8, 163 - Math.floor(7 * fill), 9, Math.floor(7 * fill), "#9a5338");
    r(-5, 149, 2, 13 - Math.floor(7 * fill), "#713825");
    box(-11, 146, 8, 5, "#c6cacf");
  }
  handoff();
  queue(t);
}

function handoff() {
  const f = (performance.now() - lastSale) / 480;
  if (f < 0 || f >= 1) return;
  const x = Math.round(5 + 13 * f),
    y = Math.round(155 + 39 * f - 18 * Math.sin(Math.PI * f));
  sprite(cup, x - 4, y - 6);
  sparkle(x - 6, y - 5, cream, 2);
}
