// Keke, Mochi and everyone who comes for coffee.
const kekeRows = [
  "....oooooo.............",
  "...ohhhbhho............",
  "..ohhbbbhhhooooooo.....",
  "..ohhhhhhoohhhbbhhoo...",
  "...ooohhhbbbhhhhhhhho..",
  "...ohhbbbbaabbbhhhbhho.",
  "..ohbbbbbbbhhhhbbhhhho.",
  "..ohhggggggggggggggggo.",
  ".ohhglggggggggggggggggo",
  ".ohhggggggggggggggggggo",
  ".ohhhhhhhaahhhaahhhho..",
  ".ohhhhhaaaaahhaaaahho..",
  ".ohhhaaaaaaaaaaaaaahho.",
  ".ohhaaaooaaaaaaooaahho.",
  ".ohhaaaooaaaaaaooaahho.",
  ".ohhappaaaaaaa aaaappho.".replace(" ", ""),
  ".ohhhaaaaaaoaaaaaaahho.",
  ".ohhhhaaaaaaaaaaaahhho.",
  "..ohhhhoooooooooohhho..",
  "...ooogwgggggggwgoo....",
  "....owgwggggggwggwo....",
  "...owwgwwwwwwwwggwwo...",
  "...owwgwwwwwwwwggwwo...",
  "...oaagwwwrrrwwggaao...",
  "...oaagwwwwrwwwggaao...",
];
let lastPress = -1e4,
  lastSale = -1e4;
function barista(x, t) {
  const bob = performance.now() - lastPress < 110 ? 3 : Math.round(Math.sin(t * 2)),
    [, , apron, light] = aprons[save.apron];
  c.save();
  c.translate(Math.round(x), 164 + bob);
  cached("keke" + save.apron, 0, 0, [-12, -26, 26, 27], () => {
    sprite(kekeRows, -11, -25, { h: "#572638", b: "#9e483c", a: "#ffca92", g: apron, l: light, r: "#ee6655" });
    flower(-8, -17, "#ff9582");
    r(-6, -18, 3, 1, light);
    r(4, -18, 4, 1, light);
    r(-4, -12, 1, 1, cream);
    r(4, -12, 1, 1, cream);
  });
  if (t % 4.5 < 0.15 || save.boosts.rush?.until > Date.now()) {
    // Blink, or a big happy squint in a rush.
    for (const e of [-4, 4]) {
      r(e, -12, 2, 1, "#ffca92");
      r(e, -11, 2, 1, "#572638");
    }
  }
  c.restore();
}

const guestBody = [
      "....ooooooo....",
      "...ojjwwwjjo...",
      "..okkjjwj jkko..".replace(" ", ""),
      ".okkjjjwjjjkko.",
      ".ojjkjjwjjkjjo.",
      ".ojjkjjwjjkjjo.",
      ".oaokjjwjjkoao.",
      ".oaokjjwjjkoao.",
      "..ookjjwjjkoo..",
      "...okkkwkkko...",
      "....ooooooo....",];
const guestHead = [
      ".......ooooooo.......",
      ".....oohhhhhhhoo.....",
      "...oohbbbbbbbhhhoo...",
      "..ohbbbhhhhhbbhhhho..",
      ".ohbbhhhhhbhhhhhhhho.",
      ".ohbhhhhhhbbhhhhhhho.",
      "ohhhhhhhhhhbhhhhhhhho",
      "ohhhhhaahhhhaaahhhhho",
      "ohhhhaaaahhhaaaahhhho",
      "ohhhaaaaaahaaaaaahhho",
      "ohhaaaaaaaaaaaaaaahho",
      "ohhaaaooaaaaaooaaahho",
      "oahaaaooaaaaaooaaahao",
      "oahaaaooaaaaaooaaahao",
      ".ohapppaaaaaaapppaho.",
      ".ohhaaaaaaoaaaaaahho.",
      "..oohhaaaaaaaaahhoo..",
      "....oohhhhhhhhhoo....",
      "......ooooooooo......",];
function guestLook(id) {
  const [, h, b, a, j, k, extra] = regulars[id];
  sprite(guestBody, -7, -17, { j, k, a });
  if (extra === "bun") {
    oval(8, -26, 6, 6, ink);
    oval(8, -26, 5, 5, h);
    r(5, -29, 3, 1, b);
  }
  sprite(guestHead, -10, -34, { h, b, a, p: extra === "robot" ? "#ffb347" : "#f47e76" });
  for (const dx of [-4, 3]) r(dx, -23, 1, 1, cream);
  if (extra === "flowers") {
    flower(-8, -28, cream);
    flower(-5, -30, "#ff9572");
  } else if (extra === "bun") {
    flower(-7, -30, k);
  } else if (extra === "beanie") {
    oval(0, -32, 10, 5, ink);
    oval(0, -32, 9, 4, j);
    box(-11, -32, 23, 5, k);
    oval(1, -38, 3, 2, k);
  } else if (extra === "cap") {
    oval(0, -32, 10, 5, ink);
    oval(0, -32, 9, 4, j);
    box(-11, -32, 23, 5, k);
    box(-14, -29, 17, 3, j);
  } else if (extra === "shades") {
    for (const dx of [-8, 2]) box(dx, -24, 7, 6, "#504568");
    r(-1, -23, 3, 1, ink);
    r(-6, -23, 2, 1, cream);
    r(3, -23, 2, 1, cream);
  } else if (extra === "sunhat") {
    box(-12, -30, 25, 4, "#edb45d");
    box(-8, -36, 17, 8, "#ffdd86");
    r(-7, -31, 15, 2, j);
  } else if (extra === "phones") {
    for (let i = -10; i <= 10; i++) r(i, -35 + (i * i) / 26, 1, 2, "#3b3650");
    box(-13, -27, 5, 9, "#ff8f5e");
    box(9, -27, 5, 9, "#ff8f5e");
  } else if (extra === "beret") {
    oval(-2, -33, 11, 4, ink);
    oval(-2, -33, 10, 3, "#c8434e");
    r(-3, -38, 2, 3, ink);
    r(-8, -34, 6, 1, "#f08a86");
  } else if (extra === "sailor") {
    box(-9, -36, 19, 7, "#ffffff");
    box(-11, -32, 23, 4, "#2f4f86");
    r(-1, -36, 3, 3, "#ffcb76");
  } else if (extra === "fox") {
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
      r(s * 7 - (5 - i) / 2 - 1, -40 + i, 8 - i > 2 ? i + 2 : i, 1, i ? h : ink);
      if (i > 2) r(s * 7 - 1, -40 + i, 2, 1, "#ffe6cf");
    }
    r(-7, -19, 3, 1, "#d8483f");
    r(5, -19, 3, 1, "#d8483f");
    r(0, -28, 1, 3, "#d8483f");
  } else if (extra === "crown") {
    for (const x of [-7, -1, 5]) {
      r(x, -39, 3, 5, "#bff4ff");
      r(x + 1, -41, 1, 3, "#ffffff");
    }
    box(-9, -36, 19, 4, "#d9f8ff", "#6fa9c8");
  } else if (extra === "helmet") {
    for (let i = 0; i < 44; i++) {
      const q = (i / 44) * Math.PI * 2;
      r(Math.cos(q) * 13, -25 + Math.sin(q) * 13, 2, 2, "#f4f4fb");
    }
    line(-8, -31, -4, -35, "#ffffff", 2);
    box(-9, -14, 19, 4, "#d6d6e6", "#5b566c");
    r(9, -40, 2, 4, "#e8724d");
  } else if (extra === "alien") {
    for (const s of [-1, 1]) {
      line(s * 5, -33, s * 8, -40, h, 1);
      oval(s * 8, -41, 2, 2, "#ffe45e");
    }
    for (const dx of [-7, 3]) {
      oval(dx + 2, -21, 3, 3, "#1f1b36");
      r(dx + 1, -23, 2, 1, "#ffffff");
    }
  } else if (extra === "robot") {
    box(-10, -33, 21, 18, h);
    r(-9, -32, 19, 2, b);
    box(-8, -28, 17, 9, "#22304a");
    r(-5, -26, 3, 4, "#7dffd0");
    r(3, -26, 3, 4, "#7dffd0");
    r(-2, -18, 5, 1, ink);
    r(0, -38, 1, 5, ink);
    oval(0, -39, 2, 2, "#ff6f61");
  }
}
function guest(id, x, y, walk, seconds, holding = null, phaseShift = 0) {
  const a = regulars[id][3];
  c.save();
  c.translate(Math.round(x), Math.round(y));
  oval(0, 0, 12, 3, "#59344150");
  const swing = Math.sin(13 * seconds + phaseShift);
  // Everyone bounds along on the Moon.
  if (save.place === 4 && walk) c.translate(0, -Math.round(Math.abs(Math.sin(5 * seconds + phaseShift)) * 8));
  for (const side of [-1, 1]) {
    const lift = walk && side * swing > 0 ? 2 : 0;
    box(side * 4 - 3, -8 - lift, 6, 9, "#41344d");
    r(side * 4 - 2, -3 - lift, 4, 2, cream);
  }
  c.translate(0, walk ? Math.round(-Math.abs(swing) * 2) : Math.round(Math.sin(seconds * 2 + phaseShift) * 0.65));
  cached("guest" + id, 0, 0, [-18, -46, 38, 48], () => guestLook(id));
  if (!["shades", "alien", "robot"].includes(regulars[id][6]) && (seconds + phaseShift * 0.7) % 3.6 < 0.13)
    for (const dx of [-4, 3]) {
      r(dx, -23, 2, 2, a);
      r(dx, -22, 2, 1, ink);
    }
  if (raining()) {
    const shade = regulars[id][4];
    cached("umbrella" + id, 0, 0, [-20, -56, 42, 50], () => {
      line(12, -46, 12, -12, "#6a4a42", 1);
      for (let i = 0; i < 11; i++) {
        const w = Math.sqrt(121 - (11 - i) ** 2) * 1.6;
        r(2 - w, -54 + i, w * 2, 1, i === 0 ? ink : shade);
        r(2 - w, -54 + i, w * 0.6, 1, regulars[id][5]);
      }
      r(-16, -43, 36, 1, ink);
    });
  }
  if (holding) {
    const { rows, color } = drinkArt(holding);
    cached("cup" + holding, -15, -19, [0, 0, 12, 12], () => sprite(rows, 0, 0, { g: color }));
  }
  c.restore();
}
function drinkArt(name) {
  const iced = name === "Cold Brew" || name === "Siphon";
  const color = drinkColors[stations.findIndex((s) => s[1] === name)] || "#b9693e";
  let rows = iced
    ? [
        ".......oo...",
        "......ogo...",
        ".....ogo....",
        ".oooooooooo.",
        ".owwwwwwwwo.",
        ".oooooooooo.",
        "..ogwwggwo..",
        "..owwggwgo..",
        "..oggggggo..",
        "..ogwwgggo..",
        "..oggggggo..",
        "...oooooo...",
      ]
    : [
        "...o..o.....",
        "..o..o......",
        "...o..o.....",
        "............",
        ".oooooooo...",
        ".owbbbbwoo..",
        ".ogggggowwo.",
        ".ogwwggogwo.",
        ".ogwwggowo..",
        ".owwwwwoo...",
        "..oooooo....",
        "oooooooooo..",
      ];
  return { rows, color };
}
function speech(x, y, drink, n) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  for (let [pad, col] of [
    [2, ink],
    [0, "#fffaf0"],
  ]) {
    r(-12 - pad, -13 - pad, 24 + pad * 2, 26 + 2 * pad, col);
    r(-15 - pad, -10 - pad, 30 + pad * 2, 20 + 2 * pad, col);
    r(-14 - pad, -12 - pad, 28 + pad * 2, 24 + 2 * pad, col);
    for (let i = 0; i < 6; i++)
      r(-10 - i - pad, 12 + i, 8 - i + pad * 2, 1, col);
  }
  r(-16, 18, 5, 1, ink);
    let { rows, color } = drinkArt(drink);
    cached("big" + drink, 0, 0, [-12, -13, 24, 24], () => sprite(rows, -12, -13, { g: color }, 2));
  if (n > 1) c.drawImage(textImage("×" + short(n), "#ffe08a"), -4, 5);
  c.restore();
}

// Mochi potters about, naps, and accepts pets.
const mochi = { x: -22, y: 215, to: -22, face: 1, mood: "sit", until: 4, hop: 0 };
function moveCat(dt, s) {
  mochi.hop = Math.max(0, mochi.hop - dt * 3);
  if (mochi.mood === "walk") {
    const d = mochi.to - mochi.x;
    mochi.face = d > 0 ? -1 : 1;
    mochi.x += Math.sign(d) * Math.min(Math.abs(d), dt * 17);
    if (Math.abs(d) < 1) Object.assign(mochi, { mood: "sit", until: s + 4 + Math.random() * 8 });
  } else if (s > mochi.until) {
    if (Math.random() < 0.55) Object.assign(mochi, { mood: "walk", to: -34 + Math.random() * 62 });
    else Object.assign(mochi, { mood: Math.random() < 0.6 ? "nap" : "sit", until: s + 6 + Math.random() * 12 });
  }
}
function catCoat() {
  const [, , y, w, b] = cats[save.coat];
  return { y, w, b, p: save.coat === 1 ? "#ffd649" : pink };
}
function cat(x, y, s = 0, face = 1, mood = "sit") {
  oval(x, y, 11, 2, "#00000033");
  c.save();
  c.translate(Math.round(x), Math.round(y - Math.sin(mochi.hop * Math.PI) * 9));
  c.scale(face, 1);
  const flick = Math.sin(s * 3) > 0.6 ? 1 : 0,
    coat = catCoat();
  if (mood === "nap") {
    cached("nap" + save.coat, 0, Math.sin(s * 2) > 0 ? 0 : 0, [-10, -9, 22, 11], () =>
      sprite([
        "....ooooooo.....",
        "..ooyyyyyyyoo...",
        ".oyyyyyyyyyyyo..",
        "oyoooyyyyyyyyyo.",
        "oyyyyyoyyyyybyo.",
        "oyowoyoyyyybyyo.",
        ".owwwyobbbyyyo..",
        "..ooooooooooo...",
      ], -8, -7, coat));
    c.scale(face, 1);
    const k = (s * 0.6) % 1;
    c.globalAlpha = 1 - k;
    lettering("z", 8 * face + k * 5, -14 - k * 9, cream, ink);
    c.globalAlpha = 1;
  } else {
    const leg = mood === "walk" ? Math.floor(s * 7) % 2 : 0;
    cached("cat" + save.coat + flick + leg, 0, 0, [-9, -10, 20, 13], () => {
      sprite([
        "..o...o........",
        flick ? "..oyooyo....o.." : "..oyooyo.....o.",
        flick ? "..oyyyyo...oyo." : "..oyyyyo....oyo",
        ".oywyywyoooooyo",
        ".oyoyyoyoyyyyo.",
        ".owwppwwoyyybo.",
        "..owwwwooyyybo.",
        "...owwwwwbbbo..",
        "...ooooooooo...",
      ], -7, -8, coat);
      if (mood === "walk") for (const x of leg ? [-3, 3] : [-1, 5]) r(x, 1, 2, 1, ink);
    });
  }
  c.restore();
}
