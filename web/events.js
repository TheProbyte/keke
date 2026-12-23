// Things that happen to you: taps, combos, rushes, golden beans, gifts,
// orders, daily treats and the little guide for new players.
let combo = 0,
  comboAt = 0,
  golden = null,
  nextGolden = performance.now() + 40000;

function tapCart(x, y) {
  const now = performance.now(),
    gap = now - comboAt;
  if (gap < 35) return;
  combo = gap < 1100 ? combo + 1 : 1;
  comboAt = lastPress = now;
  count("taps");
  const value = tapValue() * (1 + Math.min(100, combo) / 100);
  save.jar += value;
  save.meter = Math.min(1, save.meter + (inRush() ? 0 : 0.011));
  pop("+" + cash(value), x, y - 10, combo > 49 ? "#ffb0f0" : combo > 24 ? "#ffd06a" : "#ffffff");
  ring(x, y, "#ffffff", 9 + Math.min(12, combo / 5));
  steam(-24, 140, 1);
  if (combo % 5 === 0) add("coin", x, y, { vx: spread(50), vy: -80, g: 260, life: 0.7 });
  if ([25, 50, 100, 200, 300].includes(combo)) {
    pop(combo + " COMBO!", 0, 92, "#ffe45e", 2);
    confetti(0, 96, 24);
    buzz(25);
    jolt(2);
    sfx.perfect(combo / 25);
  }
  sfx.tap(combo);
  buzz(6);
}
function startRush() {
  if (save.meter < 1 || inRush()) return;
  save.meter = 0;
  boost("rush", 3, 20 + perk("rush") * 8);
  count("rushes");
  pop("COFFEE RUSH!", 0, 84, "#ffe45e", 2);
  pop("EVERYTHING ×3", 0, 104, "#ffffff");
  confetti(-40, 120, 24, 130);
  confetti(40, 120, 24, 130);
  jolt(5);
  sfx.rush();
  buzz([20, 40, 20, 40, 60]);
  persist();
}

function beanArt(x, y) {
  cached("golden", x, y, [-8, -8, 17, 17], () =>
    sprite([
      ".....ooooo.....",
      "...ooyyyyyoo...",
      "..oywwwyykyyo..",
      ".oywwwyykkyyyo.",
      ".oywwyykkyyyao.",
      "oywwyykkyyyyaao",
      "oywyyykkyyyyaao",
      "oyyyyykyyyyyaao",
      "oyyyykkyyyyaaao",
      ".oyyykyyyyaaao.",
      ".oyykkyyyaaaao.",
      "..oykyyaaaaao..",
      "...ooaaaaaoo...",
      ".....ooooo.....",
    ], -7, -7, { y: "#ffd23f", w: "#fff8c4", a: "#e89a24", k: "#a8621c" }));
}
function goldenAt(now) {
  const k = (now - golden.born) / 13000;
  return [golden.way * (k * (W + 40) - W / 2 - 20), 112 + Math.sin(k * 17) * 24, k];
}
function updateGolden(now) {
  if (golden && goldenAt(now)[2] > 1) golden = null;
  if (golden || home || menu || now < nextGolden) return;
  golden = { born: now, way: Math.random() < 0.5 ? 1 : -1 };
  nextGolden = now + 13000 + (65 + Math.random() * 75) * 1000 * 0.82 ** perk("luck");
  sfx.shiny();
}
function paintGolden(now) {
  if (!golden) return;
  const [x, y] = goldenAt(now);
  glow(x, y, 26, "#ffe45eaa");
  for (let i = 0; i < 4; i++) {
    const a = now / 420 + (i * Math.PI) / 2;
    sparkle(x + Math.cos(a) * 15, y + Math.sin(a) * 13, "#fff6a8", 1 + (i % 2));
  }
  beanArt(x, y + Math.sin(now / 130));
  if (Math.random() < 0.2) add("spark", x + spread(8), y + spread(6), { vy: 14, life: 0.6, color: "#ffe45e" });
}
function catchGolden() {
  const [x, y] = goldenAt(performance.now());
  golden = null;
  count("goldens");
  confetti(x, y, 36, 120);
  ring(x, y, "#ffe45e", 40);
  jolt(4);
  sfx.fanfare();
  buzz([15, 25, 40]);
  const roll = Math.random();
  let title, note;
  if (roll < 0.42) {
    const won = Math.max(40, perSecond() * 90);
    gainCash(won);
    coinStream([x, y], "#cash", 22);
    [title, note] = ["JACKPOT!", "+" + cash(won)];
  } else if (roll < 0.72) {
    boost("gold", 7, 13);
    [title, note] = ["FRENZY!", "EVERYTHING ×7"];
  } else if (roll < 0.9) {
    save.meter = 1;
    [title, note] = ["FULL STEAM!", "RUSH IS READY"];
  } else {
    save.dp += 1;
    coinStream([x, y], "#dream", 1, "dream");
    [title, note] = ["WISH!", "+1 DREAM POINT"];
  }
  pop(title, 0, 84, "#ffe45e", 2);
  pop(note, 0, 104, "#ffffff");
  persist();
}

function petCat() {
  mochi.hop = 1;
  if (mochi.mood === "nap") Object.assign(mochi, { mood: "sit", until: performance.now() / 1000 + 5 });
  count("pets");
  hearts(mochi.x, mochi.y - 10, 4);
  save.meter = Math.min(1, save.meter + 0.01);
  sfx.purr();
  buzz([8, 30, 8, 30, 8]);
}
const giftReady = () => stat("cups") >= save.nextGift;
function openGift() {
  // The next box comes after about four minutes of sales.
  save.nextGift = stat("cups") + Math.ceil(Math.max(40, cupsPerSecond() * 240));
  const won = Math.max(15, perSecond() * 60);
  gainCash(won);
  coinStream([mochi.x, mochi.y - 12], "#cash", 16);
  confetti(mochi.x, mochi.y - 12, 30);
  pop("MOCHI FOUND " + cash(won), 0, 150, "#ffe45e");
  sfx.fanfare();
  buzz([15, 30, 15]);
  count("gifts");
  persist();
}
function paintGift(s) {
  if (!giftReady()) return;
  const y = mochi.y - 20 + Math.round(Math.sin(s * 4) * 2);
  glow(mochi.x, y, 20, "#fff466d9");
  cached("gift", mochi.x, y, [-9, -9, 19, 19], () =>
    sprite([
      "...oo.oo...",
      "..oyooyo...",
      "...oyyo....",
      "oooooooooo.",
      "orrwyyrrro.",
      "oooooooooo.",
      ".orwyyrro..",
      ".orwyyrro..",
      ".orwyyrro..",
      ".oooooooo..",
    ], -8, -9, { r: "#f54b56" }, 1.7));
  sparkle(mochi.x - 13, y + Math.cos(s * 6) * 5, cream, 2);
  sparkle(mochi.x + 13, y + Math.sin(s * 6) * 6, cream, 2);
}

function finishOrder() {
  const prize = claimOrder();
  if (!prize) return;
  const from = spotOf("#order");
  coinStream(from, "#cash", 18);
  if (prize.dp) coinStream(from, "#dream", 1, "dream");
  pop("+" + cash(prize.cash), from[0] + 24, from[1] + 24, "#c9ff9a", 1);
  confetti(from[0], from[1], 24);
  sfx.fanfare();
  buzz([12, 24, 12]);
  persist();
}
function collectAll(quiet = false) {
  if (!save.jar) return;
  const big = save.jar / Math.max(1, perSecond()),
    won = collect();
  const n = Math.min(26, 5 + Math.floor(big));
  if (!menu && !home && !panel) {
    coinStream(spotOf("#collect"), "#cash", quiet ? 3 : n);
    if (!quiet) pop("+" + cash(won), spotOf("#collect")[0], spotOf("#collect")[1] - 18, "#c9ff9a", big > 20 ? 2 : 1);
  }
  if (!quiet) {
    sfx.coin();
    buzz(big > 20 ? [10, 20, 20] : 10);
    bump("#collect");
    persist();
  }
}

// Local calendar day, so the treat resets at midnight where you live.
const dayKey = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
};
const treatReady = () => stat("cups") > 60 && save.daily.day !== dayKey();
const treats = [
  ["10 min of sales", 600], ["1 Dream Point", 0, 1], ["20 min of sales", 1200], ["2 Dream Points", 0, 2],
  ["30 min of sales", 1800], ["3 Dream Points", 0, 3], ["1 hour + 5 Dream Points", 3600, 5],
];
function takeTreat() {
  if (!treatReady()) return;
  const n = save.daily.day === dayKey(-1) ? save.daily.n + 1 : 1,
    [, seconds, dp = 0] = treats[(n - 1) % 7];
  save.daily = { day: dayKey(), n };
  if (seconds) gainCash(Math.max(100, perSecond() * seconds));
  save.dp += dp;
  closePanel();
  confetti(0, 170, 50, 130);
  if (seconds) coinStream([0, 170], "#cash", 24);
  if (dp) coinStream([0, 170], "#dream", dp, "dream");
  pop("DAY " + n + "!", 0, 130, "#ffe45e", 2);
  sfx.fanfare();
  persist();
}

// One nudge at a time, and never again once you've done it.
function coachStep() {
  if (panel || home || menu) return null;
  if (stat("taps") < 6 && stat("cups") < 60) return ["Tap your cart to brew!", null];
  if (!save.life && save.jar >= 4) return ["Collect your earnings", "#collect"];
  if (!stat("bought") && save.cash >= costOf(0)) return ["Spend it on an upgrade", "#nav-upgrade"];
  if (!stat("perfect") && stat("bought") > 4 && stat("coached") < 3) return ["Hold, then let go in the green", "#pour"];
  if (!stat("rushes") && save.meter >= 1) return ["Rush is ready!", "#rush"];
  return null;
}
let coachText = "";
function coach() {
  const el = $("#coach"),
    step = coachStep(),
    text = step?.[0] || "";
  if (text !== coachText) {
    coachText = text;
    el.textContent = text;
    el.hidden = !text;
  }
  if (!step) return;
  const [x, y] = step[1] ? toClient(...spotOf(step[1])) : toClient(0, 122),
    half = el.offsetWidth / 2 + 8;
  el.style.left = Math.max(half, Math.min(innerWidth - half, x)) + "px";
  el.style.top = (step[1] ? $(step[1]).getBoundingClientRect().top : y) + "px";
}
const notices = [];
function notice(text, picture = "") {
  if (menu) return;
  notices.push([text, picture]);
  if (notices.length > 4) notices.shift();
  if (notices.length === 1 && !$("aside").classList.contains("show")) nextNotice();
}
const hint = (text) => notice(text);
function nextNotice() {
  const el = $("aside"),
    next = notices.shift();
  el.className = "";
  if (!next) return;
  el.innerHTML = next[1] + "<span></span>";
  el.lastChild.textContent = next[0];
  void el.offsetWidth;
  el.className = "show";
  el.onanimationend = nextNotice;
}
