// Things that happen to you: taps, rushes, golden beans, orders, daily treats
// and the little guide for new players.
let combo = 0,
  comboAt = 0,
  golden = null,
  nextGolden = performance.now() + 60000,
  lastIntro = -1e6;

const rushPace = () => (today() === "rain" ? 2 : 1);
// From the third quick tap in a row, every tap is coffee: nobody gets a hello by accident.
const tappingFast = () => !!steady || grooving() || (combo > 2 && performance.now() - comboAt < 650);
// Quick tapping over and over in one place is only coffee, whoever walks through it.
// A tap somewhere new is meant for whoever is there, however busy the other fingers are.
let lastTaps = [];
function mashingAt(x, y) {
  const now = performance.now();
  lastTaps = lastTaps.filter((p) => now - p[2] < 1100);
  const here = tappingFast() && lastTaps.some((p) => Math.hypot(p[0] - x, p[1] - y) < 26);
  lastTaps.push([x, y, now]);
  return here;
}
function tapCart(x, y, answered = false) {
  const now = performance.now(),
    gap = now - comboAt;
  // Only the pitch of the tap climbs; the pay is always the same.
  combo = gap < 1100 ? combo + 1 : 1;
  comboAt = now;
  noteTap(now);
  tapSplash(x, y, brewOnce(x, y, tapAlong(x, y, now)));
  // Whoever or whatever was touched may have answered with a sound already.
  if (!answered) sfx.tap(combo);
  buzz(tapBuzz);
}
// What every brew does, by tap or by holding. True when it filled a cup.
function brewOnce(x, y, times = 1) {
  lastPress = performance.now();
  tapRate(1);
  count("taps");
  if (unlocked("rush") && !inRush()) save.meter = Math.min(1, save.meter + 0.005 * rushPace());
  const { cup } = tapBrew(times);
  if (save.boosts.rainbow?.until > Date.now()) add("spark", x + spread(9), y + spread(7), { vy: -20, life: 0.5, color: rainbowTones[stat("taps") % 6] });
  tossCoin(x, y);
  if (cup) {
    steam(dripX(), 150, 2);
    if (!home && !menu && tapRate() < 9) serveCup();
  }
  return cup;
}
function startRush() {
  if (save.meter < 1 || inRush()) return;
  save.meter = 0;
  boost("rush", 3 + perk("wind") * 0.25, 20 + perk("rush") * 8);
  count("rushes");
  lastCheer = performance.now();
  pop("Coffee rush! Sales ×" + short(3 + perk("wind") * 0.25), 0, 96, "#ffe45e");
  sfx.rush();
  buzz([20, 40, 20]);
  persist();
}

function beanArt(x, y, tone = "#ffc93c") {
  stamp("golden" + tone, x, y, [-11, -11, 23, 23], (m) =>
    m.ball(0, 0, 7.4, 9.4, tone, { tilt: 0.6, gloss: 1 }).next().limb(3.6, -6, 1, 0, 0, 1.2, tone === "#ffc93c" ? "#a8621c" : "#6b4a7a").limb(0, 0, 1.2, -3.6, 6, 1, tone === "#ffc93c" ? "#a8621c" : "#6b4a7a"));
}
function goldenAt(now) {
  if (golden.kind === "shy") return shyAt(now);
  const k = (now - golden.born) / 15000;
  return [golden.way * (k * (W + 40) - W / 2 - 20), 122 + Math.sin(k * 9) * 14, k];
}
function updateGolden(now) {
  // Lulu comes along home, so the digging waits for another time.
  if (dig && (home || menu)) stopDig();
  if (golden?.kind === "shower" ? now - golden.born > 700 + showerSize * 330 + showerFall : golden && goldenAt(now)[2] > 1) golden.kind === "shower" ? endShower() : (golden = null);
  if (golden || dig || home || menu || panel || !unlocked("golden") || now < nextGolden) return;
  sendBean(now);
  nextGolden = now + 15000 + (170 + Math.random() * 80) * 1000 * 0.82 ** perk("luck") * (today() === "lucky" ? 0.5 : 1);
  sfx.shiny();
}
function paintGolden(now) {
  if (!golden) return;
  paintBeanKind(now);
}
// The ordinary kind is always the same prize, so you always know what you're chasing.
const goldenPrize = () => Math.max(100, perSecond() * (120 + perk("shine") * 30) * added("golden"));
function catchGolden() {
  const [x, y] = goldenAt(performance.now()),
    { kind } = golden,
    [won, text] = beanPrize(kind);
  golden = null;
  if (kind === "rainbow") boost("rainbow", 5, 10);
  count("goldens");
  gainCash(won);
  sparks(x, y, 12, "#ffe45e");
  ring(x, y, "#ffe45e", 30);
  coinStream([x, y], "#cash", 8);
  pop(text, 0, 96, "#ffe45e");
  sfx.fanfare();
  buzz([15, 25, 40]);
  persist();
}

function petDog() {
  lulu.hop = 1;
  if (lulu.mood === "nap") Object.assign(lulu, { mood: "sit", until: performance.now() / 1000 + 5 });
  count("pets");
  hearts(lulu.x, lulu.y - 16, 3);
  sfx.pet();
  buzz([8, 30, 8]);
}
let orderOpen = 0;
function finishOrder() {
  const prize = claimOrder();
  if (!prize) {
    // Not full yet: open the little card for a moment to show what it needs.
    orderOpen = performance.now() + 4500;
    return hudNow();
  }
  const from = spotOf("#order");
  coinStream(from, "#cash", 8);
  if (prize.dp) coinStream(from, "#dream", 1, "dream");
  pop("Order paid! +" + cash(prize.cash), 0, 112, "#c9ff9a");
  lastCheer = performance.now();
  sfx.fanfare();
  buzz([12, 24, 12]);
  persist();
  hudNow();
}
// Features join one at a time, with a moment to settle in between.
function introduce() {
  if (menu || home || panel || pouring || latte || !$("#wipe").hidden) return;
  if (tellNews()) return;
  if (steady || buying || performance.now() - lastIntro < 45000 || performance.now() - lastCheer < 2200) return;
  const next = features.find(([id, when]) => !unlocked(id) && when());
  if (!next) return;
  lastIntro = performance.now();
  unlockFeature(next[0]);
  shownFeature = next;
  openPanel("New!");
  sfx.shiny();
  persist();
}
let shownFeature = features[0];

// Local calendar day, so the treat resets at midnight where you live.
const dayKey = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
};
const treatReady = () => unlocked("goals") && stat("cups") > 60 && save.daily.day !== dayKey();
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
  confetti(0, 170, 24, 110);
  if (seconds) coinStream([0, 170], "#cash", 10);
  if (dp) coinStream([0, 170], "#dream", dp, "dream");
  pop("DAY " + n + "!", 0, 130, "#ffe45e", 2);
  sfx.fanfare();
  persist();
}

// One nudge at a time, and never again once you've done it.
function coachStep() {
  if (panel || home || menu || pouring || latte || fun) return null;
  if (stat("taps") < 8) return ["Tap to brew coffee", null];
  if (!owned(0) && save.cash >= costOf(0)) return ["Buy your first machine", "#next"];
  if (stat("bought") < 4 && nextUp && save.cash >= nextUp.cost) return ["Buy what’s next", "#next"];
  if (unlocked("pour") && !stat("perfect") && stat("coached") < 3) return ["Hold, then let go in the green", "#pour"];
  if (unlocked("rush") && !stat("rushes") && save.meter >= 1 && !inRush()) return ["Rush is ready!", "#rush"];
  if (unlocked("order") && !stat("orders") && save.order.got >= save.order.goal) return ["Tap the card to get paid", "#order"];
  if (unlocked("guests") && !stat("hellos") && greetable()) return ["Tap a guest to say hello", "guest"];
  if (!stat("holds") && stat("taps") >= 40 && owned(0)) return ["You can hold to brew, too", null];
  return null;
}
const greetable = () => waiting.find((p) => !p.walking && !p.greeted);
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
  const under = step[1] === "#order";
  el.classList.toggle("under", under);
  const spot = step[1] === "guest" ? [greetable().x, guestY() - 76] : [0, 126],
    aim = step[1] !== "guest" && step[1],
    [x, y] = aim ? toClient(...spotOf(aim)) : toClient(...spot),
    half = el.offsetWidth / 2 + 8;
  el.style.left = Math.max(half, Math.min(innerWidth - half, x)) + "px";
  el.style.top = (aim ? $(aim).getBoundingClientRect()[under ? "bottom" : "top"] : y) + "px";
}
const notices = [];
function notice(text, picture = "") {
  if (menu) return;
  notices.push([text, picture]);
  if (notices.length > 2) notices.shift();
  if (notices.length === 1 && !pouring && !latte && !fun && !$("aside").classList.contains("show")) nextNotice();
}
// Takes down the message that's up, and keeps it for later if it had only just come.
let noticeNow = null;
function holdNotice() {
  const el = $("aside");
  if (el.classList.contains("show") && performance.now() - noticeNow.at < 1500) notices.unshift(noticeNow.what);
  el.className = "";
}
function nextNotice() {
  if (pouring || latte) return void ($("aside").className = "");
  const el = $("aside"),
    next = notices.shift();
  el.className = "";
  if (!next) return;
  noticeNow = { what: next, at: performance.now() };
  el.innerHTML = next[1] + "<span></span>";
  el.lastChild.textContent = next[0];
  void el.offsetWidth;
  el.className = "show";
  el.onanimationend = nextNotice;
}
