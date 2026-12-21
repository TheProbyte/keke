// Guests keep their place until the player serves a batch.
const outfits = [
  ["#6e3833", "#b46345", "#ffc691", "#e76054", "#ffd682"],
  ["#302739", "#63425a", "#db9167", "#409fa0", "#89ded0"],
  ["#ab562c", "#f79b49", "#ffe0aa", "#725baf", "#cbb5ff"],
  ["#472538", "#883d3d", "#a86144", "#518659", "#b5dd78"],
  ["#343448", "#635571", "#ffc79b", "#4480ae", "#8acbeb"],
  ["#7f4131", "#c5884e", "#edac78", "#e89239", "#ffe597"],
];
function guest(id, x, y, walk, seconds, served = false) {
  const [h, b, a, j, k] = outfits[id % outfits.length];
  c.save();
  c.translate(Math.round(x), Math.round(y));
  oval(0, 0, 12, 3, "#59344150");
  const phase = Math.sin(13 * seconds + id);
  for (const side of [-1, 1]) {
    const lift = walk && side * phase > 0 ? 2 : 0;
    box(side * 4 - 3, -8 - lift, 6, 9, "#41344d");
    r(side * 4 - 2, -3 - lift, 4, 2, cream);
  }
  c.translate(
    0,
    walk
      ? Math.round(-Math.abs(phase) * 2)
      : Math.round(Math.sin(seconds * 2 + id) * 0.65),
  );
  sprite(
    [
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
      "....ooooooo....",
    ],
    -7,
    -17,
    { j, k, a },
  );
  if (id % 3 === 0) {
    oval(8, -26, 6, 6, ink);
    oval(8, -26, 5, 5, h);
  }
  sprite(
    [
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
      "......ooooooooo......",
    ],
    -10,
    -34,
    { h, b, a, p: "#f47e76" },
  );
  if ((seconds + id * 0.7) % 3.6 < 0.13) {
    for (let dx of [-4, 3]) r(dx, -23, 2, 2, a);
  } else for (let dx of [-4, 3]) r(dx, -23, 1, 1, cream);
  switch (id % 6) {
    case 0:
      flower(-8, -28, cream);
      flower(-5, -30, "#ff9572");
      break;
    case 1:
    case 4:
      oval(0, -32, 10, 5, ink);
      oval(0, -32, 9, 4, j);
      box(-11, -32, 23, 5, k);
      if (id % 6 === 1) oval(1, -38, 3, 2, k);
      else box(-14, -29, 17, 3, j);
      break;
    case 2:
      for (let dx of [-8, 2]) box(dx, -24, 7, 6, "#504568");
      r(-1, -23, 3, 1, ink);
      r(-6, -23, 2, 1, cream);
      r(3, -23, 2, 1, cream);
      break;
    case 3:
      oval(-4, -34, 6, 5, ink);
      oval(-4, -34, 5, 4, h);
      r(-7, -34, 5, 1, b);
      flower(-8, -31, pink);
      break;
    case 5:
      box(-12, -30, 25, 4, "#edb45d");
      box(-8, -36, 17, 8, "#ffdd86");
      r(-7, -31, 15, 2, j);
  }
  if (served) {
    const { rows, color } = drinkArt(servedDrink);
    sprite(rows, -15, -19, { g: color });
  }
  c.restore();
}
function speech(x, y, love, drink) {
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
  if (love) sprite(heart, -10, -8, { r: "#ef5266" }, 3);
  else {
    let { rows, color } = drinkArt(drink);
    sprite(rows, -12, -13, { g: color }, 2);
  }
  c.restore();
}
let customerId = 0,
  departed = -1,
  servedDrink = "",
  arrival = 0;
function serveGuests(name) {
  servedDrink = name;
  departed = customerId++;
}
function queue(t) {
  const since = (t - lastSale) / 1000;
  const p = Math.min(1, Math.max(0, (since - 0.55) / 1.55));
  const frontY = 235;
  const shift =
    1 - p + (departed < 0 ? Math.max(0, 1 - (t - arrival) / 1200) * 2.9 : 0);
  // The next guest moves in from the right as a happy buyer leaves left.
  if (departed >= 0 && since < 2.8) {
    const dx = Math.max(0, since - 0.4) * 60;
    guest(
      departed,
      6 - dx,
      frontY + Math.min(15, dx * 0.28),
      dx > 0,
      t / 1000,
      true,
    );
    if (since < 1.4) speech(32 - dx, frontY - 56, true, servedDrink);
  }
  for (let n = 0; n < 3; n++) {
    let x = 6 + (n + shift) * 31;
    let y = frontY + Math.min(20, x * 0.29);
    guest(customerId + n, x, y, p > 0 && p < 1, t / 1000);
  }
  if (p > 0.86 && shift < 0.15) {
    const names = Object.keys(save.tray);
    speech(
      34,
      frontY - 51 + Math.sin(t / 440),
      false,
      names[0] || machines[save.main][1],
    );
  }
}
