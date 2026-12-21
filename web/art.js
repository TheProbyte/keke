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
function tree(x, y, dir) {
  for (let i = 0; i < 4; i++) {
    let col = [ink, "#6f4042", "#995344", "#ba7752"][i],
      s = 18 - i * 4;
    line(x + i * 2, y - s, x + i * 2, y - 90, col, s);
    line(
      x + i * 2,
      y - 44,
      x + dir * 41 + i * 2,
      y - 91,
      col,
      Math.ceil(s * 0.6),
    );
    line(
      x + i * 2,
      y - 66,
      x - dir * 30 + i * 2,
      y - 105,
      col,
      Math.ceil(s * 0.55),
    );
  }
  for (let [a, b, w] of [
    [-29, -98, 35],
    [13, -103, 33],
    [43, -108, 23],
    [6, -130, 46],
    [44, -134, 32],
    [62, -126, 18],
    [25, -153, 50],
  ])
    leaves(x + dir * a, y + b, w, 21, blossom);
}
function scenery() {
  seed = 751;
  let L = Math.ceil(W / 2);
  sky(L);
  const shoreSeed = seed;
  waterfront(L);
  seed = shoreSeed;
  for (let x = -L; x < L; x += 19) leaves(x, 149, 13, 6, green);
  r(-L, 149, W + 1, H, "#9abd58");
  // Wooden railing
  for (let y of [148, 158]) {
    r(-L, y, W + 1, 5, "#73423b");
    r(-L, y, W + 1, 2, "#e39a55");
  }
  for (let x = -L; x < L; x += 35) {
    box(x, 144, 6, 29, "#ad6240");
    r(x + 1, 145, 4, 3, sun);
  }
  for (let x = -L; x < L; x += 20) leaves(x, 174, 15, 7, green);
  for (let s of [-1, 1]) {
    tree((Math.min(L * 0.83, 147) + 32) * s - 8, 173, -s);
    for (let x = 200; x < L + 60; x += 115) tree(x * s, 166, -s);
  }
  // Sunlit stone walk
  for (let y = 184; y < H + 16; y += 12) {
    let a = Math.min(L + 40, 112 + (y - 184) * 0.82);
    for (let x = -a + rand() * 8; x < a; x += 27) {
      let col = pick(["#fbd99f", "#f5cf96", "#ffe0a8", "#f9d197"]);
      box(x, y, 28, 13, col, "#e5ae7c");
      r(x + 2, y + 1, 24, 1, "#ffe6b7");
      for (let i = 0; i < 5; i++)
        r(x + 2 + rand() * 20, y + 3 + rand() * 7, rand() * 3, 1, "#edbc85");
    }
  }
  for (let s of [-1, 1]) {
    for (let y = 188; y < H + 15; y += 11) {
      let x = s * (118 + (y - 184) * 0.79);
      if (y > 259) x = s * Math.min(Math.abs(x), L - (y - 259) * 0.28 + 15);
      for (let a = Math.abs(x); a < L + 18; a += 22)
        leaves(a * s, y, 16, 8, green);
    }
    for (let j = 0; j < 220; j++) {
      let x = rand() * L,
        y = 176 + rand() * (H - 172);
      if (
        x <
        Math.min(
          112 + (y - 184) * 0.79,
          y > 259 ? L - (y - 259) * 0.28 + 9 : L + 1,
        )
      )
        continue;
      oval(x * s, y, 2, 2, pick([pink, cream, sun]));
      r(x * s, y, 1, 1, wood);
    }
  }
  for (let i = 0; i < 250; i++)
    r(
      rand() * W - L,
      188 + rand() * (H - 188),
      3,
      1,
      pick(["#ffae98", "#ffe9c3"]),
    );
  oval(4, 202, 88, 13, "#cf946c");
  // tent posts and canvas
  for (let x of [-74, 71, -52, 49]) {
    box(x, 102, 4, 104, "#aaa4a0");
    r(x + 1, 103, 1, 101, cream);
    box(x - 2, 202, 8, 5, "#756167");
  }
  r(-73, 105, 145, 13, "#bd8366");
  for (let i = 0; i < 43; i++) {
    let w = Math.round(3 + 73 * Math.pow(i / 42, 1.35));
    r(-w - 2, 61 + i, 2 * w + 4, 3, "#674047");
    r(-w, 61 + i, 2 * w + 1, 2, "#fffbee");
    r(w * 0.48, 61 + i, w * 0.52 + 1, 2, "#e5cdbb");
    r(-w, 61 + i, w * 0.26, 2, "#f7e6ce");
    r(w * 0.32, 61 + i, 1, 2, "#f1dac4");
  }
  box(-79, 102, 159, 11, "#fff2da", "#68403d");
  r(-77, 103, 155, 2, "#ffffff");
  for (let x = -78; x < 78; x += 13) {
    oval(x + 6, 111, 6, 4, "#784341");
    oval(x + 6, 110, 6, 4, "#ecd0b7");
    oval(x + 6, 109, 6, 4, "#fff1d6");
  }
  for (let s of [-1, 1])
    for (let i = 0; i < 43; i++) {
      let y = 115 + Math.round(Math.sin((i * Math.PI) / 42) * 8);
      r((31 + i) * s, y, 1, 1, ink);
      if (i % 9 === 5) {
        r((31 + i) * s, y, 1, 4, ink);
        oval((31 + i) * s, y + 5, 2, 3, "#ed9743");
        oval((31 + i) * s, y + 4, 1, 2, "#fffec4");
      }
    }
  tentDetails();
  rankArt();
  // fascia
  box(-49, 92, 99, 21, "#864331");
  box(-47, 94, 95, 17, "#b96739", "#ffcd80");
  r(-45, 96, 91, 13, "#924632");
  for (let s of [-1, 1]) {
    r(s * 42 - 1, 101, 3, 3, sun);
    r(s * 42, 100, 1, 5, sun);
  }
  // slatted cart
  for (let x of [-49, 43]) box(x, 196, 8, 11, "#6b5556");
  box(-55, 170, 110, 32, wood);
  for (let j = 0; j < 5; j++) {
    r(-53, 172 + j * 6, 106, 5, j % 2 ? "#b76439" : "#c87741");
    r(-53, 172 + j * 6, 106, 1, "#ed9855");
    for (let i = 0; i < 10; i++)
      r(rand() * 95 - 50, 174 + j * 6, rand() * 7, 1, "#aa5535");
  }
  for (let x of [-54, 49]) box(x, 169, 6, 33, "#774037");
  box(-59, 164, 118, 8, "#854334");
  r(-58, 165, 116, 3, "#f1a955");
  oval(0, 186, 14, 13, ink);
  oval(0, 186, 13, 12, sun);
  oval(0, 186, 11, 10, cream);
  sprite(cup, -9, 177, {}, 2);
  cartDetails();
  for (let s of [-1, 1]) {
    let x = s * 64;
    box(x - 7, 192, 15, 14, "#c65e39");
    box(x - 9, 190, 19, 5, "#f7954a");
    leaves(x, 183, 7, 9, green);
    for (let i = 0; i < 8; i++)
      oval(
        x + rand() * 14 - 7,
        182 + rand() * 9,
        2,
        2,
        pick([pink, sun, cream]),
      );
  }
  // sidewalk menu
  box(-76, 199, 32, 30, wood);
  box(-74, 201, 28, 25, "#364548", "#ec985b");
  for (let j = 0; j < 3; j++) {
    r(-67, 212 + j * 4, 9 - j, 1, cream);
    r(-55, 212 + j * 4, 3, 1, sun);
  }
  for (let x of [-71, -51]) r(x, 228, 3, 3, ink);
}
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
    Math.max(330, Math.floor((182 * innerHeight) / innerWidth)),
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
    scene.height / zoom >= 320 &&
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
    scenery();
    finishPlaza();
    lettering("KEKE’S ORIGIN", 0, 99, "#fffabc", "#532035");
    lettering("MENU", -60, 203, cream);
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
    Math.abs(x - 56) < 16 &&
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
  } else if (Math.abs(x) < 61 && y > 135 && y < 200) openPanel("Upgrade");
  else if (Math.abs(x) < 22 && y >= 200 && y < 241) brew(e.clientX, e.clientY);
  else if (x < -42 && x > -78 && y >= 197 && y < 232) openPanel("Recipes");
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
  let seconds = t / 1000;
  for (let i = 0; i < 15; i++) {
    let a = seconds + i * 54;
    r(
      Math.sin(a * 0.6) * 13 + ((i * 137 + seconds * 6) % W) - W / 2,
      (a * 11) % 265,
      2,
      2,
      "#ffadac",
    );
  }
  cat(56, 221);
  catGift(seconds);
  fireflies(seconds);
  breeze(seconds);
  c.save();
  c.beginPath();
  c.rect(-55, 115, 110, 49);
  c.clip();
  c.translate(0, 2);
  barista(0, seconds);
  c.restore();
  machine(-26, 164, save.main);
  if (save.main === 0) dripDetail();
  plant(50, 164);
  for (let [i, id] of [2, 4, 7].entries()) {
    let x = [16, 32, -51][i];
    if (save.side.includes(id)) machine(x, 164, id);
    else if (i === 1) {
      box(x - 6, 151, 12, 13, "#494254");
      r(x - 4, 153, 8, 6, "#94ced0");
      r(x - 3, 154, 4, 1, cream);
      r(x - 2, 161, 4, 1, sun);
    } else if (i === 2) pastryCase(x);
    else sprite(cup, x - 4, 156);
  }
  for (let id of active()) {
    let x = save.side.includes(id) ? { 2: 16, 4: 32, 7: -51 }[id] : -26;
    let y = id === save.main ? 122 : id === 7 ? 142 : 136;
    box(x - 7, y, 15, 4, "#71433d");
    r(x - 6, y + 1, (13 * save.timers[id]) / machines[id][2], 2, "#bce86f");
  }
  for (let i = 0; i < 3; i++)
    r(
      -33 + i * 4 + Math.sin(seconds * 4 + i),
      140 - ((seconds * 7 + i * 3) % 9),
      1,
      3,
      "#ffffffbb",
    );
  handoff();
  // Visitors walk in, wait at the cart and head out with a cup.
  for (let i = 0; i < 3; i++) {
    let p = (seconds + i * 4) % 12,
      dx = p < 4 ? (4 - p) * 37 : p < 7 ? 0 : (7 - p) * 37;
    let y = 237 + Math.min(25, Math.abs(dx) * 0.34);
    person(
      dx,
      y,
      ["#42313d", "#995032", "#513448"][i],
      ["#6499ad", "#db685a", "#a18ac4"][i],
      dx ? Math.sign(Math.sin(12 * seconds)) : 0,
    );
    visitorHat(i, dx, y - (dx ? 1 : 0));
    if (p >= 7) sprite(cup, dx + 6, y - 15);
    if (!dx) {
      box(9, 192, 17, 14, cream);
      if (performance.now() - lastSale < 850)
        sprite(heart, 14, 196, { r: "#ff5760" });
      else sprite(cup, 13, 195);
    }
  }
}

// Canvas seams, stitched trim and a little pennant at the peak.
function tentDetails() {
  for (let i = 0; i < 40; i++) {
    let w = Math.floor(3 + 73 * Math.pow(i / 42, 1.35));
    for (let sign of [-1, 1]) {
      let x = sign * Math.floor(w * 0.57);
      r(x, 61 + i, 2, 1, "#c57a6335");
      r(x - 1, 61 + i, 1, 1, "#fffdf2");
      if (i > 12) r(sign * (w - 2), 61 + i, 2, 1, "#dda18a");
    }
  }
  for (let i = 0; i < 4; i++) {
    let y = 90 + 3 * i;
    for (let sign of [-1, 1])
      line(sign * (36 + 5 * i), y, sign * (28 + 5 * i), y + 2, "#ffe4bf");
  }
  for (let x = -78; x < 78; x += 13) {
    r(x + 2, 106, 9, 1, "#d99070");
    r(x + 2, 108, 1, 3, "#d5ad8d");
    r(x + 5, 110, 4, 1, "#ffffff");
  }
}
function cartDetails() {
  for (let side of [-1, 1]) {
    let x = side * 51;
    r(x - 1, 173, 2, 26, "#e79858");
    r(x + 1, 176, 1, 19, "#552635");
    for (let y of [175, 198]) r(x, y, 2, 2, sun);
    box(side * 41 - 4, 201, 10, 7, ink);
    r(side * 41 - 2, 202, 6, 4, "#7b5b51");
    for (let j = 0; j < 8; j++) {
      let a = side * (19 + 3 * j);
      let b = 186 + Math.round(4 * Math.sin(j * 0.6));
      r(a, b, 3, 1, "#ffd380");
      if (j % 2 === 0) oval(a, b - 2, 1, 1, "#ffca68");
    }
  }
  r(-51, 168, 102, 1, "#b55930");
  r(-55, 165, 110, 1, "#ffe9aa");
  for (let j = -42; j < 46; j += 12) r(j, 166, 6, 1, "#e68147");
}
function pastryCase(x) {
  box(x - 9, 148, 19, 16, "#79afb4");
  r(x - 8, 149, 17, 1, cream);
  for (let y of [155, 161]) {
    for (let i of [-4, 3]) {
      oval(x + i, y - 2, 3, 2, wood);
      oval(x + i, y - 3, 3, 1, "#ffb64d");
      r(x + i - 1, y - 4, 2, 1, "#fff5ac");
    }
    r(x - 8, y, 17, 1, "#613547");
  }
  line(x - 7, 154, x - 3, 150, "#ffffff9a");
  line(x + 2, 160, x + 7, 155, "#ffffffaa");
  r(x - 8, 162, 17, 1, sun);
}
function dripDetail() {
  box(-33, 138, 14, 6, "#84433c");
  r(-32, 139, 12, 2, "#bde4e4");
  r(-31, 139, 2, 3, cream);
  r(-34, 145, 16, 1, "#fff8cb");
  r(-35, 148, 18, 1, "#9f5b45");
  r(-33, 152, 3, 6, "#9dced6");
  r(-30, 155, 9, 2, "#c37640");
  r(-29, 157, 6, 3, "#5b3033");
  r(-29, 153, 1, 6, "#fff0cb");
}
function handoff() {
  const f = (performance.now() - lastSale) / 480;
  if (f < 0 || f >= 1) return;
  const x = Math.round(5 + 13 * f),
    y = Math.round(155 + 39 * f - 18 * Math.sin(Math.PI * f));
  sprite(cup, x - 4, y - 6);
  sparkle(x - 6, y - 5, cream, 2);
}
function waterfront(L) {
  // Little tiled roofs and warm windows on the opposite shore.
  for (let x = -L; x < L; x += 10) {
    const y = 112 + Math.round(rand() * 6);
    const color = save.night ? "#594476" : "#935573";
    r(x, y, 9, 122 - y, color);
    for (let j = 0; j < 3; j++)
      r(x + j - 1, y - j, 11 - j * 2, 1, save.night ? "#382e66" : "#743e60");
    for (let j = 1; j < 8; j += 3)
      r(x + j, y + 2, 1, 2, rand() < 0.65 ? "#ffdc89" : "#c08080");
    r(x + 1, 123 + rand() * 3, 4, 1, "#ffda9066");
  }
}
function breeze(t) {
  // Swaying leaf pennant, with each column on the pixel grid.
  c.save();
  c.translate(-64, 33);
  r(0, 52, 1, 18, ink);
  for (let x = 1; x <= 15; x++) {
    const y = 52 + Math.round(Math.sin(x * 0.42 - t * 3));
    const h = 8 - Math.floor(x * 0.42);
    r(x, y, 1, h + 1, ink);
    r(x, y + 1, 1, h - 1, "#ee6761");
    if (x <= 4) r(x, y + 1, 1, 1, "#ffdaa4");
  }
  c.restore();
  // Floating sun flecks on the water
  for (let i = 0; i < 11; i++) {
    const x = ((i * 37) % 126) - 63;
    if (Math.sin(t * 3 + i) > 0.7) r(x, 129 + (i % 7), 3, 1, cream);
  }
}
