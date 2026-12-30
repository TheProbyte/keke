// Every finger on the scene, each on its own: quick ones tap, one that stays down
// keeps brewing, and only a finger that is alone can pull the page along.
const fingers = new Map();
// The fingers that are brewing, or null: for each since when, and brews still owed.
// One to begin with; Both hands makes room for a second thumb.
let steady = null,
  // When two fingers were last down together
  crowded = -1e9;
const holdAfter = 320;
// Slow at first, up to full speed after three seconds of staying put.
const holdWarmth = (hand, now) => Math.min(1, (now - hand.since) / 3000);
const handPace = (hand, now) => holdRate() * (0.5 + 0.5 * holdWarmth(hand, now));
const holdPace = (now = performance.now()) => (steady || []).reduce((n, hand) => n + handPace(hand, now), 0);
const isHeld = (f) => !!steady?.some((hand) => hand.finger === f);

function fingerDown(e) {
  const now = performance.now();
  // The first finger of a new touch. Any still listed never said goodbye.
  if (e.isPrimary !== false) letGo();
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, fromX: e.clientX, fromY: e.clientY, at: now, home,
    // In the middle of quick tapping a swipe has to be a big, clear one.
    far: home !== true && (steady || now - comboAt < 700 || now - crowded < 900) ? 90 : 14, swipes: true });
  if (fingers.size > 1) {
    crowded = now;
    for (const f of fingers.values()) f.swipes = false;
  }
}
// Whether this finger has just started to pull the page.
function fingerMove(e) {
  const f = fingers.get(e.pointerId);
  if (!f) return false;
  f.x = e.clientX;
  f.y = e.clientY;
  if (!f.swipes || f.home !== home || isHeld(f)) return false;
  const dx = f.x - f.fromX,
    dy = f.y - f.fromY;
  if (Math.abs(dx) < f.far || Math.abs(dx) < Math.abs(dy) * 1.4) return false;
  return true;
}
function fingerUp(e) {
  const f = fingers.get(e.pointerId);
  fingers.delete(e.pointerId);
  if (isHeld(f)) {
    steady = steady.filter((hand) => hand.finger !== f);
    if (!steady.length) steady = null;
  }
  return f;
}
function letGo() {
  fingers.clear();
  steady = null;
}

// ---- Hold to brew
function keepBrewing(dt) {
  const now = performance.now();
  if (home === true || menu || slide || pouring || latte || fun || (panel && panel !== "Upgrade")) return void (steady = null);
  for (const f of fingers.values()) {
    if ((steady?.length || 0) >= holdHands()) break;
    if (f.home !== home || now - f.at <= holdAfter || isHeld(f)) continue;
    (steady ??= []).push({ finger: f, since: now, owed: 0 });
    count("holds");
  }
  if (!steady) return;
  lastTouch = now;
  for (const hand of steady) {
    hand.owed += dt * handPace(hand, now);
    while (hand.owed >= 1) {
      hand.owed--;
      const [x, y] = toScene(hand.finger.x, hand.finger.y);
      // No tap sound and no buzz: this goes on for as long as she likes.
      if (home) (atRoad() ? roadOnce : bakeOnce)(x, y);
      else if (brewOnce(x, y)) tapSplash(x, y, true);
    }
  }
}
// A ring round each finger that closes as its pace picks up.
function paintHold() {
  const now = performance.now(),
    dots = 44,
    lead = Math.floor((now / 1000) * 26) % dots;
  for (const hand of steady || []) {
    const warm = holdWarmth(hand, now),
      [x, y] = toScene(hand.finger.x, hand.finger.y),
      R = 13 + 5 * Math.min(1, (now - hand.since) / 160);
    for (let i = 0; i < dots; i++) {
      const a = (i / dots) * tau - Math.PI / 2,
        full = i < warm * dots,
        X = Math.round(x + Math.cos(a) * R),
        Y = Math.round(y + Math.sin(a) * R);
      r(X, Y + 1, 2, 2, "#3a231a50");
      r(X, Y, 2, 2, !full ? "#fff6e680" : warm === 1 && (i - lead + dots) % dots < 5 ? "#ffffff" : "#ffce65");
    }
  }
}

// ---- What quick tapping really makes, averaged over the last two seconds, so it can
// be held against holding. It stays up for a moment afterwards, long enough to read.
const quick = { taps: [], since: 0, rate: 0, at: 0, until: 0 };
function noteTap(now) {
  if (now - (quick.taps.at(-1) ?? -1e9) > 700) (quick.since = now), (quick.taps.length = 0);
  quick.taps.push(now);
}
function tapsASecond(now = performance.now()) {
  // A few times a second is often enough; any more and the number is a blur.
  if (now - quick.at > 350) {
    quick.at = now;
    // Counted back from the last tap, so stopping doesn't drag the average down.
    const last = quick.taps.at(-1) ?? -1e9;
    while (quick.taps[0] <= last - 2000) quick.taps.shift();
    const time = Math.min(2000, last - quick.since),
      rate = (quick.taps.length / time) * 1000;
    if (time > 900 && rate > 3 && now - last < 400) (quick.rate = rate), (quick.until = last + (steady ? 700 : 2400));
  }
  return now < quick.until ? quick.rate : 0;
}
function earningLabel() {
  const pace = tapsASecond() + (steady ? holdPace() : 0);
  return "+" + cash(tapValue() * tapLift() * (grooving() && !steady ? grooveLift() : 1) * (pace || 1)) + (save.allBeans ? (pace ? "/sec" : "/tap") : pace ? " a second" : " per tap");
}

// ---- Buttons while a finger is brewing. Browsers only make a click out of a finger
// that is alone, so a second one gets its click from here. Never in the middle of
// quick tapping, when a stray finger could land on anything.
const presses = new Map();
addEventListener("pointerdown", (e) => {
  const el = e.target.closest?.("button:enabled");
  if (el && steady && performance.now() - (quick.taps.at(-1) ?? -1e9) > 500) presses.set(e.pointerId, { el, x: e.clientX, y: e.clientY });
}, { capture: true, passive: true });
addEventListener("pointerup", (e) => {
  const press = presses.get(e.pointerId);
  presses.delete(e.pointerId);
  if (!press || Math.hypot(e.clientX - press.x, e.clientY - press.y) > 14) return;
  // Unless the browser made one after all.
  const own = () => (press.done = true);
  press.el.addEventListener("click", own, { capture: true, once: true });
  setTimeout(() => {
    press.el.removeEventListener("click", own, true);
    if (!press.done && press.el.isConnected && !press.el.disabled) press.el.click();
  }, 40);
}, { capture: true, passive: true });
addEventListener("pointercancel", (e) => presses.delete(e.pointerId), { capture: true, passive: true });
