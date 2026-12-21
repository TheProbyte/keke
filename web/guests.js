// Guests order and collect one cup each.
const outfits = [
  ["#6e3833", "#b46345", "#ffc691", "#e76054", "#ffd682"],
  ["#302739", "#63425a", "#db9167", "#409fa0", "#89ded0"],
  ["#ab562c", "#f79b49", "#ffe0aa", "#725baf", "#cbb5ff"],
  ["#472538", "#883d3d", "#a86144", "#518659", "#b5dd78"],
  ["#343448", "#635571", "#ffc79b", "#4480ae", "#8acbeb"],
  ["#7f4131", "#c5884e", "#edac78", "#e89239", "#ffe597"],
];
function guest(id, x, y, walk, seconds, servedDrink = null) {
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
  if (servedDrink) {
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
// Guests arrive on a clock independent of the collection button.
const waiting = [],
  leaving = [];
let nextArrival = 0,
  previousFrame = 0,
  guestNumber = 0;
function openShop() {
  waiting.length = leaving.length = 0;
  nextArrival = previousFrame = 0;
  guestNumber = save.count;
  lastSale = -10000;
}
function updateGuests(t) {
  const dt = Math.min(100, Math.max(0, t - previousFrame));
  previousFrame = t;
  const lanes = Math.min(3, active().length + Math.floor(save.shop / 4));
  const cupsPerSecond = active().reduce(
    (rate, id) => rate + 1 / machines[id][2],
    0,
  );
  const backlog = Object.values(save.tray).reduce(
    (n, item) => n + item.count,
    0,
  );
  const interval = backlog > 1 ? 1100 : Math.min(3000, 930 / cupsPerSecond);
  if (t >= nextArrival && waiting.length < lanes) {
    waiting.push({
      id: guestNumber++,
      x: Math.min(125, W / 2 + 14),
      readyAt: 0,
    });
    nextArrival = t + interval;
  }
  const cafe = inside();
  waiting.forEach((person, i) => {
    let destination = 6 + 31 * i;
    if (cafe) {
      if (person.orderUntil && t >= person.orderUntil) person.ordered = true;
      const stop = person.ordered ? pickup : register;
      destination = i ? Math.max(stop, waiting[i - 1].x + 32) : stop;
      destination = Math.min(person.x, destination);
    }
    person.x = Math.max(destination, person.x - dt * 0.067);
    person.walking = person.x > destination;
    if (cafe && !person.ordered) {
      if (person.x === register && !person.orderUntil)
        person.orderUntil = t + 600;
    } else if (!i && !person.walking && !person.readyAt)
      person.readyAt = t + 400;
  });
  const first = waiting[0];
  if (first?.readyAt && t >= first.readyAt) {
    const payment = serveOne();
    if (payment) {
      waiting.shift();
      leaving.push({ ...first, drink: payment.name, time: t });
      sale(payment.paid);
      if (!waiting.length && backlog > 1) nextArrival = t;
    }
  }
  while (leaving.length && t - leaving[0].time > 3000) leaving.shift();
}
function queue(t) {
  if (menu) return;
  for (const person of leaving) {
    const age = t - person.time;
    const distance = Math.max(0, age - 420) * 0.075;
    guest(
      person.id,
      person.x - distance,
      (inside() ? 252 : 235) + Math.min(16, distance * 0.3),
      distance > 0,
      t / 1000,
      inside() && age < 380 ? null : person.drink,
    );
  }
  for (const person of waiting) {
    guest(
      person.id,
      person.x,
      inside() ? 252 : 235 + Math.min(20, person.x * 0.29),
      person.walking,
      t / 1000,
    );
  }
  if (inside()) {
    if (waiting.some((p) => p.orderUntil && !p.ordered))
      speech(
        Math.min(70, W / 2 - 17),
        205,
        false,
        Object.keys(save.tray)[0] || machines[save.main][1],
      );
  } else if (waiting[0]?.readyAt) {
    speech(
      34,
      184 + Math.sin(t / 440),
      false,
      Object.keys(save.tray)[0] || machines[save.main][1],
    );
  }
}
