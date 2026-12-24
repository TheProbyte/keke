// Every finger on the scene, each on its own: quick ones tap, one that stays down
// keeps brewing, and only a finger that is alone can pull the page along.
const fingers = new Map();
// The finger that is brewing: where it is, how long it has, and brews still owed.
let steady = null,
  // When two fingers were last down together
  crowded = -1e9;
const holdAfter = 320;
// Slow at first, up to full speed after three seconds of staying put.
const holdPace = (now = performance.now()) => holdRate() * (0.5 + 0.5 * holdWarmth(now));
const holdWarmth = (now) => (steady ? Math.min(1, (now - steady.since) / 3000) : 0);

function fingerDown(e) {
  const now = performance.now();
  // The first finger of a new touch. Any still listed never said goodbye.
  if (e.isPrimary !== false) letGo();
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, fromX: e.clientX, fromY: e.clientY, at: now, home,
    // In the middle of quick tapping a swipe has to be a big, clear one.
    far: !home && (steady || now - comboAt < 700 || now - crowded < 900) ? 90 : 14, swipes: true });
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
  if (!f.swipes || f.home !== home || steady?.finger === f) return false;
  const dx = f.x - f.fromX,
    dy = f.y - f.fromY;
  if (Math.abs(dx) < f.far || Math.abs(dx) < Math.abs(dy) * 1.4) return false;
  return true;
}
function fingerUp(e) {
  const f = fingers.get(e.pointerId);
  fingers.delete(e.pointerId);
  if (steady?.finger === f) steady = null;
  return f;
}
function letGo() {
  fingers.clear();
  steady = null;
}

// ---- Hold to brew
function keepBrewing(dt) {
  const now = performance.now();
  if (home || menu || slide || pouring || latte || fun || (panel && panel !== "Upgrade")) return void (steady = null);
  if (!steady) {
    const f = [...fingers.values()].find((f) => !f.home && now - f.at > holdAfter);
    if (!f) return;
    steady = { finger: f, since: now, owed: 0 };
    count("holds");
  }
  lastTouch = now;
  steady.owed += dt * holdPace(now);
  while (steady.owed >= 1) {
    steady.owed--;
    const [x, y] = toScene(steady.finger.x, steady.finger.y);
    // No tap sound and no buzz: this goes on for as long as she likes.
    if (brewOnce(x, y)) tapSplash(x, y, true);
  }
}
// A ring round the finger that closes as the pace picks up.
function paintHold() {
  if (!steady) return;
  const now = performance.now(),
    warm = holdWarmth(now),
    [x, y] = toScene(steady.finger.x, steady.finger.y),
    R = 13 + 5 * Math.min(1, (now - steady.since) / 160),
    dots = 44,
    lead = Math.floor((now / 1000) * 26) % dots;
  for (let i = 0; i < dots; i++) {
    const a = (i / dots) * tau - Math.PI / 2,
      full = i < warm * dots,
      X = Math.round(x + Math.cos(a) * R),
      Y = Math.round(y + Math.sin(a) * R);
    r(X, Y + 1, 2, 2, "#3a231a50");
    r(X, Y, 2, 2, !full ? "#fff6e680" : warm === 1 && (i - lead + dots) % dots < 5 ? "#ffffff" : "#ffce65");
  }
}
