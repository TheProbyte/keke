// Pixel primitives, cached sprites, machines and icons. The scene uses a fixed
// pixel grid with its origin at the cart's centre.
const scene = document.querySelector("#scene"),
  fx = document.querySelector("#fx"),
  frame = document.createElement("canvas"),
  ctx = frame.getContext("2d");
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
  c.drawImage(img, Math.round(x) + left, Math.round(y) + top);
}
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
function person(x, y, hair, shirt, step, keke = false, cap = "#80af66") {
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
    box(-9, 1, 19, 4, cap);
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
const heart = [
  ".rr.rr.",
  "rrrrrrr",
  "rrrrrrr",
  ".rrrrr.",
  "..rrr..",
  "...r...",
];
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
function flower(x, y, p) {
  r(x - 2, y - 1, 5, 3, p);
  r(x - 1, y - 2, 3, 5, p);
  r(x, y, 1, 1, "#ffb34c");
}
function garland(x, y, n) {
  for (let i = 0; i < n; i++) {
    let u = x + rand() * 16 - 8,
      v = y + rand() * 9 - 5;
    oval(u, v, 2, 2, pick(["#28554b", "#398364", "#7cb858", "#a9cc6a"]));
    if (i % 4 === 0) flower(u, v, pick(["#fff7d2", "#ff7670", "#ffbcb3"]));
  }
}
function fireflies(t) {
  for (let i = 0; i < 32; i++) {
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
  coin: [
    "...oooo...",
    "..oyyyyo..",
    ".oywwyyyo.",
    "oywyaayyyo",
    "oywyayayoo",
    "oyyyayayoo",
    "oayyyaayao",
    ".oayyyyao.",
    "..oaaaao..",
    "...oooo...",
  ],
  star: [
    "....oo....",
    "...oppo...",
    "...oplo...",
    ".oopwploo.",
    "opwwpppllo",
    ".oppppllo.",
    "..oppllo..",
    "..opoolo..",
    ".ooo..ooo.",
  ],
  gear: [
    "....ooo....",
    ".oo.ogo.oo.",
    "oggoogooggo",
    "ogggggggggo",
    ".oggwwwggo.",
    "oogwooogwoo",
    "oggwooogwgo",
    "oogwgggwgoo",
    ".ogwwwwwgo.",
    "ogggggggggo",
    "ogooggggogo",
    ".o..ogo..o.",
    "....ooo....",
  ],
  play: [
    "oo.......",
    "owoo.....",
    "owwwoo...",
    "owwwwwo..",
    "owwwwwwoo",
    "owwwwwo..",
    "owwwoo...",
    "owoo.....",
    "oo.......",
  ],
  cup,
  bean: [
    "...oooo...",
    ".oobbbboo.",
    ".obwbbkbo.",
    "obwbbkbbbo",
    "obbbkkbbbo",
    "obbkkbbbbo",
    "obbkbbbbbo",
    ".obkbbbbo.",
    ".oobbbboo.",
    "...oooo...",
  ],
  heart: [
    "..ooo.ooo..",
    ".orrrorrro.",
    "orwwrrrrrro",
    "orwrrrrrrro",
    "orrrrrrrrro",
    ".orrrrrrro.",
    "..orrrrro..",
    "...orrro...",
    "....oro....",
    ".....o.....",
  ],
  bolt: [
    "....oooo.",
    "...oyyo..",
    "..oywyo..",
    ".oywyoo..",
    "oyyyyyyo.",
    "ooooyyo..",
    "..oyyo...",
    "..oyo....",
    ".oyo.....",
    ".oo......",
  ],
  Guests: [
    "...oooooo...",
    "..orrrrrro..",
    ".orrwrrrrro.",
    ".orrrrrrrro.",
    ".oraaaaaaro.",
    ".oaoaaaaoao.",
    ".oaoaaaaoao.",
    ".oaaaooaaao.",
    "..oaaaaaao..",
    ".oogggggooo.",
    "ogglggggggo.",
    "ooooooooooo.",
  ],
  Goals: [
    "oo..oooo..oo",
    "oyooywwyooyo",
    "oyooywyyooyo",
    ".oyoyyyyoyo.",
    "..ooyyyyoo..",
    "....oyyo....",
    ".....oo.....",
    "....oyyo....",
    "...oooooo...",
    "...obbbbo...",
    "...oooooo...",
  ],
  Travel: [
    "...oooooo...",
    "..ollwwggo..",
    ".oggwwwwggo.",
    ".owwwwggwwo.",
    "ogwwwgggggwo",
    "oggwwgggggwo",
    "ogggwwgggwwo",
    "oggwwwwggwwo",
    ".ogwwwwgwwo.",
    ".owwgggwwwo.",
    "..owggggwo..",
    "...oooooo...",
  ],
  lock: [
    "..oooo..",
    ".oggggo.",
    ".ogoogo.",
    ".ogoogo.",
    "oooooooo",
    "oyyyyyyo",
    "oyyooyyo",
    "oyyooyyo",
    "oyyyyyyo",
    "oooooooo",
  ],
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
  Upgrade: [
    ".....oo.....",
    "....ollo....",
    "...olwwlo...",
    "..olwggglo..",
    ".olwggggglo.",
    "olgggggggggo",
    "ooooggggoooo",
    "...olgggo...",
    "...olgggo...",
    "...oggggo...",
    "...oooooo...",
  ],
  Recipes: [
    "..oooooooo..",
    ".owwwwwwwbo.",
    ".obbbbbbbbo.",
    ".orrrrrrrbo.",
    ".orrwwwrrbo.",
    ".orwwwwwrbo.",
    ".orrwwwrrbo.",
    ".orrrrrrrbo.",
    ".oooooooooo.",
    ".owwwwwwwwo.",
    "..oooooooo..",
  ],
  Home: [
    ".....oo.....",
    "....orro.oo.",
    "...orrrrobo.",
    "..orwrrrroo.",
    ".orwrrrrrro.",
    "orrrrrrrrrro",
    "oowwwwwwwwoo",
    ".owwoooowwo.",
    ".owwobbowwo.",
    ".owwobyowwo.",
    ".owwobbowwo.",
    ".oooooooooo.",
  ],
};
const tints = {
  star: { l: "#9060c7" },
  gear: { g: "#99abba" },
  lock: { g: "#c3b8bd" },
  bean: { w: "#ffe9a6", b: "#e0a132" },
  note: { p: "#e88fb4" },
  Travel: { w: "#8fd3f0", l: "#ffffff" },
  Guests: { r: "#8a4338", w: "#c97a55", a: "#ffc691" },
};
function icon(k, custom, color) {
  let rows = custom || art[k],
    colors = {
      o: ink,
      w: cream,
      b: wood,
      r: "#e8724d",
      y: "#ffd649",
      a: "#dd8423",
      p: "#c799f3",
      l: "#c6ea6d",
      g: "#73ae55",
      k: "#4d2a22",
      ...tints[k],
      ...(color && { g: color }),
    };
  let paths = {};
  rows.forEach((row, y) =>
    [...row].forEach((v, x) => {
      if (colors[v])
        paths[v] = (paths[v] || "") + "M" + x + " " + y + "h1v1h-1Z";
    }),
  );
  return (
    '<svg aria-hidden="true" viewBox="0 0 ' +
    rows[0].length +
    " " +
    rows.length +
    '" shape-rendering="crispEdges">' +
    Object.entries(paths)
      .map(([v, d]) => '<path fill="' + colors[v] + '" d="' + d + '"/>')
      .join("") +
    "</svg>"
  );
}
