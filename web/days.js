// Every real day is a little different: one easy bonus and something new to look
// at. The seasons follow the calendar too. Nothing here needs attention.
const dayTypes = {
  music: ["Live music", "Meghan is singing. Happy guests pay 25% more. Tap once to every beat and your taps pay up to ×4."],
  market: ["Market day", "All machines cost 20% less today."],
  rain: ["Rainy day", "Everyone wants something warm. Coffee Rush fills twice as fast."],
  cats: ["Puppy visitor", "A friend of Lulu’s dropped by. Pet them once for 10 minutes of sales."],
  critic: ["Critic in town", "A food critic will stop by. Serving them pays 10 minutes of sales."],
  lucky: ["Lucky day", "There’s a rainbow. Golden beans come twice as often."],
  sunday: ["Sunday crowd", "Everyone comes by. The line is longer and hellos count double."],
  fair: ["Street fair", "Balloons are up. Big orders pay double."],
  date: ["Special day", "Say hello to anyone in line for a gift: 10 minutes of sales."],
};
const weekdays = ["music", "market", "rain", "cats", "critic", "lucky"];
const holidays = [{ day: "12-24", text: "Christmas Eve" }, { day: "12-25", text: "Merry Christmas" }, { day: "1-1", text: "Happy New Year" }, { day: "2-14", text: "Valentine’s Day" }];
const monthDay = (d) => d.getMonth() + 1 + "-" + d.getDate();
function dayPlan(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const md = monthDay(d),
    special = holidays.find((x) => x.day === md);
  if (special) return { id: "date", title: special.text, text: dayTypes.date[1] };
  const n = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5),
    dow = d.getDay();
  // Weekdays are dealt from a deck shuffled by the week, so none repeats.
  let mix = Math.floor((n + 4) / 7) * 7919 + 13;
  const deck = [...weekdays];
  for (let i = deck.length - 1; i > 0; i--) {
    mix = (mix * 1103515245 + 12345) % 2147483648;
    const j = Math.floor((mix / 2147483648) * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const id = dow === 0 ? "sunday" : dow === 6 ? "fair" : deck[dow - 1];
  return { id, title: dayTypes[id][0], text: dayTypes[id][1] };
}
// The plan is asked for many times a frame, so it's worked out once a second.
let planned = { at: -1 };
function todayPlan() {
  if (!settled()) return null;
  const at = Math.floor(Date.now() / 1000);
  if (planned.at !== at) planned = { at, plan: dayPlan() };
  return planned.plan;
}
today = () => todayPlan()?.id || "";
const giftOpen = (id) => today() === id && save.today.day === dayKey() && !save.today.done;
function takeGift(x, y, text) {
  save.today.done = 1;
  const won = goldenPrize() * 5;
  gainCash(won);
  sparks(x, y, 14, "#ffe45e");
  coinStream([x, y], "#cash", 8);
  pop(text, 0, 92, "#ffe45e", text.length > 14 ? 1 : 2);
  pop("+" + cash(won), 0, 112, "#c9ff9a");
  lastCheer = performance.now();
  sfx.fanfare();
  persist();
}
// Announce a new day once, when there's nothing else on screen.
function greetDay() {
  if (menu || home || panel || !settled() || save.today.day === dayKey()) return;
  save.today = { day: dayKey(), done: 0, note: save.today.note };
  notice("Today: " + todayPlan().title);
  persist();
}
const santaDue = () => {
  const d = new Date();
  return d.getMonth() === 11 && d.getDate() < 26 && save.santa !== dayNumber() && stat("cups") > 40;
};
// He pays in presents.
function santaGift(x) {
  save.santa = dayNumber();
  save.dp++;
  const won = Math.max(goldenPrize() * 2, 50);
  gainCash(won);
  sparks(x, 200, 14, "#ffe45e");
  coinStream([x, 200], "#cash", 8);
  pop("Merry Christmas!", 0, 92, "#ffe45e");
  pop("+" + cash(won), 0, 108, "#c9ff9a");
  notice("Santa left a Dream Point under the cups");
  sfx.fanfare();
  persist();
}
// Cindy tips like nobody else, so she can't be here all the time.
// Steve is busy at Craft 1979 and only drops by now and then.
let steveNext = Date.now() + 4 * 60e3;
const steveDue = () => Date.now() > steveNext && Math.random() < 0.25;
const cindyDue = () => Date.now() - save.tipped > 15 * 60e3 && stat("cups") > 40;
function bigTip(x) {
  const won = Math.max(perSecond() * 120, 25);
  save.tipped = Date.now();
  gainCash(won);
  coinStream([x, 200], "#cash", 9);
  pop("+" + cash(won) + " tip!", 0, 100, "#c9ff9a");
  hearts(x, 196, 3);
  sfx.register();
  persist();
}
// Who has to turn up today, if they haven't yet.
function specialGuest() {
  const here = [...waiting, ...leaving].map((p) => p.id);
  if (onShift()) here.push(3);
  // Kade has something to say today, whatever else is going on.
  if (hasNote(3) && !here.includes(3)) return 3;
  if (flowersDue() && !inRush() && lastGuest !== 3 && !here.includes(3)) return 3;
  if (giftOpen("critic") && !here.includes("critic")) return "critic";
  // Santa stops for coffee on some December days, and is surest just before Christmas.
  if (santaDue() && !here.includes("santa") && !inRush() && Math.random() < (new Date().getDate() > 23 ? 0.08 : 0.012)) return "santa";
  return null;
}

// ---- Seasons, dressed over the stand in the first two towns
const seasons = ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"];
let season = () => (settled() ? seasons[new Date().getMonth()] : "");
const festive = () => {
  const d = new Date();
  return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() < 7);
};
const seasonal = () => save.place < 2 && !inside();
const snowing = () => seasonal() && season() === "winter" && !raining();
const dressKey = () => [today(), season(), W].join();
function garland(colors, dots) {
  // Four swags, lit from above, with an uneven leafy edge.
  for (let x = -73; x <= 73; x++) {
    const k = ((x + 73) / 36.5) % 1,
      y = Math.round(102 + Math.sin(k * Math.PI) * 5),
      ragged = [0, 1, 0, 2, 1][(x + 75) % 5];
    r(x, y - 1, 1, 5 + ragged, shade(colors[0], 1));
    r(x, y, 1, 3, colors[(x + 75) % colors.length]);
    r(x, y, 1, 1, colors[colors.length - 1]);
  }
  for (let i = 0; i < 17; i++) {
    const k = ((i * 9) / 36.5) % 1,
      y = Math.round(103 + Math.sin(k * Math.PI) * 5);
    r(-73 + i * 9, y, 2, 2, dots[i % dots.length]);
  }
}
const propSpot = [70, 233];
function dressStand() {
  const now = season(),
    [x, y] = propSpot;
  if (seasonal() && now === "winter") {
    // Snow along the edge of the roof
    for (let x = -76; x <= 76; x++) {
      const deep = 2 + Math.round((Math.sin(x * 0.31) + Math.sin(x * 0.13 + 2)) * 0.9);
      r(x, 100 - Math.max(0, deep - 1), 1, Math.max(1, deep + 1), "#ffffff");
      if (x % 11 === 0) r(x, 101, 1, 3 + ((x * x) % 4), "#d9eefa");
    }
    if (festive()) {
      garland(["#2f6b45", "#3f8a55", "#58a865"], ["#e2504a", "#ffd25e", "#fff4dc"]);
      stamp("xmastree", x, y, [-16, -50, 33, 54], (m) => {
        m.slab(-6, -7, 13, 8, "#c9573f", { corner: 1, gloss: 1 }).next().limb(0, -7, 1.6, 0, -14, 1.6, "#7d4f37").next();
        for (const [w, top] of [[13, -18], [10.5, -26], [7.5, -34]]) for (let i = 0; i < 10; i++) m.slab(-(w * (i + 2)) / 11, top - 9 + i, (2 * w * (i + 2)) / 11 + 1, 1, "#3f8a55", { corner: 0, round: 0.7, level: i > 7 ? 2 : undefined });
        for (const [a, b, p] of [[-7, -13, "#e2504a"], [4, -12, "#ffd25e"], [0, -20, "#e2504a"], [-5, -23, "#8fd0ec"], [6, -22, "#ffb3c0"], [-2, -30, "#ffd25e"], [3, -34, "#e2504a"]]) m.dot(a, b, 2, 2, solid(p));
        m.next().ball(0, -44, 2.6, 2.6, "#ffd25e", { gloss: 1 });
      });
    }
  } else if (seasonal() && now === "autumn") {
    garland(["#c9573f", "#e08a3a", "#f0b64a", "#a5532f"], ["#7a8a3a", "#f6d27a"]);
    stamp("pumpkins", x, y, [-20, -20, 40, 24], (m) => {
      for (const [a, b, w] of [[7, 0, 7], [-7, 1, 9]]) {
        m.next();
        for (const k of [-0.6, 0.6, 0]) m.ball(a + k * w, b - w * 0.66, w * 0.55, w * 0.66, "#e88a35", { gloss: 1 });
        m.next().limb(a, b - w * 1.3, 1, a + 1.5, b - w * 1.3 - 3, 0.8, "#6a7a3a");
      }
    });
  } else if (seasonal() && now) {
    const sunny = now === "summer";
    stamp("pot" + now, x, y, [-15, -44, 31, 48], (m) => {
      m.slab(-7, -10, 15, 11, sunny ? "#5a94b8" : "#cf7a52", { corner: 1, gloss: 1 }).next();
      for (const [a, b, p] of sunny ? [[-6, -26, 0], [6, -23, 0], [0, -35, 0]] : [[-7, -20, "#ff8fa3"], [-2, -26, "#ffd25e"], [3, -21, "#fff4dc"], [7, -25, "#e2504a"]]) {
        m.limb(a * 0.5, -10, 0.9, a, b, 0.9, "#5a9150").next();
        if (sunny) m.ball(a, b, 5.4, 5.4, "#ffc93c").next().ball(a, b, 2.6, 2.6, "#7a4a2f").next();
        else m.ball(a, b - 1, 2.6, 3.4, p, { gloss: 1 }).dot(a - 1, b - 5, 1, 2, solid(p)).dot(a + 1, b - 5, 1, 2, solid(p)).next();
      }
    });
  }
}
function paintRainbow() {
  if (today() !== "lucky" || inside() || phase() === "night") return;
  c.globalAlpha = 0.34;
  ["#ff8f86", "#ffb866", "#ffe27a", "#9fe08a", "#7cc8f2", "#b79cf0"].forEach((color, i) => {
    const far = 104 - i * 3;
    let last = null;
    for (let a = 0; a <= 220; a++) {
      const x = Math.round(Math.cos(Math.PI + (a / 220) * Math.PI) * far),
        y = Math.round(142 + Math.sin(Math.PI + (a / 220) * Math.PI) * far);
      if (last !== x + "," + y) r(x, y, 3, 3, color);
      last = x + "," + y;
    }
  });
  c.globalAlpha = 1;
}
// ---- Visitors with nothing to do with the queue
// They sit in front on tall screens and beside the stand on short ones.
function visitorSpot() {
  return floorLine > 288 ? [-58, Math.min(300, Math.round(floorLine) - 8)] : [propSpot[0] - 6, 236];
}
// Meghan, with a microphone on a stand.
function singer(x, y, s) {
  const f = Math.floor(s * 5) % 8,
    long = Math.floor(s * 1.2) % 3 > 0,
    lean = [0, 0.6, 1, 0.6, 0, -0.6, -1, -0.6][f];
  sunShadow(x, y, 20, 14);
  stamp(["singer", f, long].join(), x, y, [-28, -62, 56, 65], (m) =>
    figure(m, lookOf(0), {
      ...rest, turn: 0.25, eyes: "happy", mouth: long ? "open" : "smile", head: f % 4 === 1 ? 1 : 0, tip: lean, sway: lean, handL: [-13, long ? -24 : -15], handR: [12, -23],
      after: (n) => n.next().limb(14, -1, 0.8, 14, -27, 0.8, "#4a4458").limb(9, -0.5, 0.9, 19, -0.5, 0.9, "#4a4458").next().limb(14, -27, 0.9, 10, -31, 0.9, "#4a4458").next().ball(9, -32, 2.6, 2.6, "#c3cdd8", { gloss: 1 }),
    }));
  for (let i = 0; i < 2; i++) {
    const k = (s * 0.45 + i / 2) % 1,
      nx = Math.round(x + 14 + i * 7 + Math.sin(k * 6 + i) * 3),
      ny = Math.round(y - 34 - k * 26);
    c.globalAlpha = Math.sin(k * Math.PI);
    for (const [d, color] of [[1, ink], [0, i ? "#ffe45e" : "#ff9fb4"]]) {
      r(nx + d, ny + d, 3, 2, color);
      r(nx + 2 + d, ny - 5 + d, 1, 6, color);
      r(nx + 3 + d, ny - 5 + d, 2, 1, color);
    }
    c.globalAlpha = 1;
  }
}
// Lulu's friend from down the road: white, with brown ears.
const friendFur = { coat: "#fbf6ee", light: "#ffffff", tan: "#b5764a", nose: "#3a2a30", ear: "#a8683f" };
let visitorHop = 0;
function visitingDog(x, y, s) {
  const mood = s % 23 > 15 ? "wash" : "sit",
    f = Math.floor(s * (mood === "wash" ? 6 : 3)) & 7,
    happy = performance.now() - visitorHop < 900;
  sunShadow(x, y, 19, 7);
  stamp(["visitor", mood, f, happy].join(), x, y - (happy ? Math.abs(Math.sin((performance.now() - visitorHop) / 140)) * 6 : 0), [-20, -34, 44, 37], (m) => dogModel(m, mood, f, happy, friendFur, sweaters[0]));
  if (giftOpen("cats")) stamp("wanthug", x + 14, y - 30 + Math.sin(s * 3) * 1.5, [-7, -7, 15, 15], (m) => m.limb(-2.4, -1.4, 2.6, 0, 2.6, 1, "#ff7f92").limb(2.4, -1.4, 2.6, 0, 2.6, 1, "#ff7f92"));
}
function balloons(s, colors) {
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x = side * 76 + (i - 1) * 9 + Math.sin(s * 0.9 + i + side) * 2,
      y = 128 - (i === 1 ? 12 : 0) + Math.sin(s * 1.3 + i * 2) * 1.5;
    line(x, y + 8, side * 76, 160, "#fff4dcaa");
    stamp("balloon" + colors[i], x, y, [-9, -10, 19, 22], (m) => m.ball(0, 0, 6, 7, colors[i], { gloss: 1 }).slab(-1, 7, 3, 2, colors[i], { corner: 0 }));
  }
}
// Everything lively about today. Called behind the queue and again in front of
// it, because visitors in the open space at the front stand nearer to us.
function paintDay(s, inFront) {
  const now = today(),
    [x, y] = visitorSpot();
  if (y > 264 === inFront) {
    // She moves with the song that is really playing.
    if (now === "music") paintBeat(x, y), singer(x, y, beatNow()[0] * 0.8 + 80), beatHint(x, y);
    if (now === "cats") visitingDog(x, y, s);
  }
  if (inFront || inside()) return;
  if (now === "fair") balloons(s, ["#ff8f86", "#ffd25e", "#7cc8f2"]);
  if (now === "date") balloons(s, ["#ffb3c0", "#fff0c9", "#c5a8f0"]);
}
function snowfall(s) {
  if (!snowing()) return;
  for (let i = 0; i < 26; i++) {
    const size = i % 4 ? 1 : 2,
      y = (s * (12 + (i % 5) * 4) + i * 41) % (H * 0.86),
      x = ((i * 67 + Math.sin(s * 0.8 + i) * 12 + W * 4) % W) - W / 2;
    flake(x, y, size, size, "#ffffff");
  }
}
// A tap near a visitor counts as a pet.
function tapVisitor(x, y) {
  if (today() !== "cats") return false;
  const [vx, vy] = visitorSpot();
  if (Math.abs(x - vx) > 16 || y < vy - 32 || y > vy + 8) return false;
  visitorHop = performance.now();
  hearts(vx, vy - 24, 3);
  sfx.pet();
  if (giftOpen("cats")) takeGift(vx, vy - 20, "New friend!");
  return true;
}
