// Everything that makes it feel light under the finger: pages that follow a swipe,
// sheets you can push away, buttons that answer at once, and drawing that is
// finished before it's needed.

// ---- Pace. Drawing is what warms a phone, so it's only done as often as it shows:
// every frame under a finger, half as many when somebody just watches, fewer still
// behind a sheet or when the phone has been put down. A touch wakes it at once.
let lastTouch = performance.now(),
  screenPace = 16.7,
  slowFor = 0,
  coarse = false,
  // The timer of a short rest, and whether the last frame followed right on the one before
  napping = 0,
  inStep = false;
const topPace = () => (save.smooth ? 240 : 60);
function framesWanted(now = performance.now()) {
  const still = now - lastTouch;
  if (slide || grab || pouring || latte || fun || steady || buying || layers.fade < 1) return topPace();
  // Behind a sheet there's little to see, except what a purchase sets off.
  if (panel) return bits.length && still < 2500 ? topPace() : 20;
  if (still < 4000) return topPace();
  return still < 45000 ? (save.smooth ? 60 : 30) : 20;
}
function frameAfter(fps) {
  if (fps > 45) return void requestAnimationFrame(loop);
  inStep = false;
  // Between two frames nothing runs at all, so the phone can doze off.
  napping = setTimeout(() => {
    napping = 0;
    requestAnimationFrame(loop);
  }, 1000 / fps - screenPace * 0.6);
}
function wakeUp() {
  lastTouch = performance.now();
  if (document.body.classList.contains("resting")) document.body.classList.remove("resting");
  if (!napping) return;
  clearTimeout(napping);
  napping = 0;
  requestAnimationFrame(loop);
}
// True when a fast screen asks for a frame nobody would miss.
function tooSoon(t, fps) {
  const gap = t - lastTick;
  lastTick = t;
  if (inStep && gap > 3 && gap < 120) {
    screenPace += (gap - screenPace) * 0.05;
    // A phone that can't keep up draws at the art's own size instead.
    slowFor = screenPace > 22 ? slowFor + 1 : 0;
    if (slowFor > 200 && !coarse) {
      coarse = true;
      resize();
    }
  }
  inStep = fps > 45;
  return t - last < Math.max(3, 1000 / fps - screenPace * 0.6);
}
for (const kind of ["pointerdown", "pointermove", "keydown"]) addEventListener(kind, wakeUp, { capture: true, passive: true });

// ---- Buttons go down the moment they're touched, without waiting for the browser
// to decide whether it's a tap.
let pressed = null;
addEventListener("pointerdown", (e) => {
  pressed = e.target.closest?.("button:enabled");
  pressed?.classList.add("down");
}, { capture: true, passive: true });
for (const kind of ["pointerup", "pointercancel"]) addEventListener(kind, () => {
  pressed?.classList.remove("down");
  pressed = null;
}, { capture: true, passive: true });

// ---- Pages. Home and the stand lie side by side, on either side of each other, until
// the bakery opens: then home is to the left of the stand and the bakery to the right.
// "home" says which page is up: false for the stand, true for home, "bakery" or "road".
// The road is only reached by its button, which puts it where the bakery is ("to").
// "from" is the one a slide began on, x how far it has moved, in CSS pixels.
let slide = null,
  // Who's home is settled at the first peek, and kept if the finger goes back.
  peeked = false;
const spring = { pull: 210, damp: 28 };
const pageWide = () => innerWidth;
// The page a slide is heading for
const slideTo = () => (slide.from ? false : slide.to && (slide.x || slide.goal) < 0 ? slide.to : bakeryOpen() && (slide.x || slide.goal) < 0 ? "bakery" : true);
function beginSlide() {
  slide = { from: home, to: null, x: 0, v: 0, way: 1, held: false, goal: 0, flipped: false, at: 0, trail: [] };
  if (home) peeked = false;
  // Lulu is not there yet when the page comes into view.
  Object.assign(chase, { on: true, view: slideTo(), x: 999, wait: 1e9 });
  for (const el of [$("header"), $("#side"), $("footer")]) el.style.willChange = "transform, opacity";
}
function release() {
  const { x, trail } = slide,
    first = trail.find((p) => performance.now() - p[0] < 90) || trail.at(-1),
    end = trail.at(-1),
    v = end && end[0] - first[0] > 8 ? ((end[1] - first[1]) / (end[0] - first[0])) * 1000 : 0,
    flick = Math.abs(v) > 320 && Math.sign(v) === Math.sign(x) && Math.abs(x) > 18,
    far = Math.abs(x) > pageWide() * 0.36 && !(Math.sign(v) === -Math.sign(x) && Math.abs(v) > 200);
  slide.held = false;
  slide.v = v;
  slide.goal = flick || far ? Math.sign(x) * pageWide() : 0;
  if (slide.goal) {
    count("swipes");
    sfx.whoosh();
    luluFollows(slideTo(), -Math.sign(x));
  }
}
// The button does the same as a swipe.
function goHome(there, way = typeof (there || home) === "string" || !bakeryOpen() ? (there ? 1 : -1) : there ? -1 : 1) {
  if (slide || home === there) return;
  if (calm || document.hidden) return arrive(there);
  beginSlide();
  if (there === "road") slide.to = there;
  slide.goal = -way * pageWide();
  slide.v = -way * 900;
  luluFollows(there, way);
}
// The buttons change over while neither set is showing.
function arrive(there) {
  if (home === there) return;
  if (there === true && !peeked) comeHome();
  peeked = false;
  home = there;
  bits = [];
  page(true);
}
function moveSlide(dt) {
  const wide = pageWide();
  if (!slide.held) {
    for (let left = dt; left > 0; left -= 0.004) {
      const step = Math.min(0.004, left);
      slide.v += ((slide.goal - slide.x) * spring.pull - slide.v * spring.damp) * step;
      slide.x += slide.v * step;
    }
    if (slide.goal && Math.abs(slide.x) >= wide) slide.x = slide.goal;
    if (Math.abs(slide.goal - slide.x) < 0.6 && (slide.x === slide.goal || Math.abs(slide.v) < 30)) return endSlide();
  }
  // Springing back it stops at the edge, so the page on the other side never shows.
  if (!slide.held && !slide.goal && slide.x * slide.way < 0) slide.x = 0;
  if (slide.x) slide.way = Math.sign(slide.x);
  if (chase.wait > 1e8) chase.view = slideTo();
  if (slideTo() === true && slide.x && !peeked && !slide.flipped) comeHome(), (peeked = true);
  const gone = Math.min(1, Math.abs(slide.x) / wide);
  if (slide.goal && !slide.held && gone > 0.5 && !slide.flipped) {
    slide.flipped = true;
    arrive(slideTo());
  }
  // Which set of buttons is out, and how far it has to go
  const mine = slide.flipped ? 1 - gone : gone,
    shift = slide.flipped ? slide.x - slide.way * wide : slide.x;
  for (const el of [$("header"), $("#side"), $("footer")]) {
    el.style.opacity = Math.max(0, 1 - mine * 2.1).toFixed(3);
    el.style.transform = "translate3d(" + shift.toFixed(1) + "px,0,0)";
  }
}
function endSlide() {
  if (slide.goal && !slide.flipped) arrive(slideTo());
  if (!slide.goal) chase.on = false;
  slide = null;
  for (const el of [$("header"), $("#side"), $("footer")]) el.style.opacity = el.style.transform = el.style.willChange = "";
}
// A touch catches a page that is still moving.
// A second finger at the stand means she's tapping, not swiping: the page goes back
// where it was. Taps count while it does.
function tapsDuringSlide() {
  if (slide.from === true || slide.flipped || (!slide.held && slide.goal)) return false;
  slide.held = false;
  slide.v = slide.goal = 0;
  crowded = performance.now();
  return true;
}
function catchSlide(x, finger) {
  slide.finger = finger;
  if (slide.flipped) {
    // It already counts as being on the new page; carry on from there.
    slide.x -= slide.way * pageWide();
    slide.from = home;
    slide.flipped = false;
    chase.view = slideTo();
    chase.wait = 1e9;
  }
  slide.held = true;
  slide.goal = slide.v = 0;
  slide.trail = [];
  slide.at = x - slide.x;
}
function dragSlide(x) {
  slide.x = Math.max(-pageWide(), Math.min(pageWide(), x - slide.at));
  slide.trail.push([performance.now(), x]);
  if (slide.trail.length > 12) slide.trail.shift();
}

// ---- Painting one page or two
// What is painted once and kept: one set for home, one for the stand.
let layers = { back: document.createElement("canvas"), front: document.createElement("canvas"), oldBack: null, oldFront: null, fade: 0, seen: "" };
const pages = { true: layers, false: { ...layers, seen: "" }, bakery: { ...layers, seen: "" }, road: { ...layers, seen: "" } };
function paintPage(there, t, dt) {
  const was = home;
  home = there;
  layers = pages[there];
  // A page that was never up before is painted whole, not faded in.
  if (slide && layers.seen !== layerKey()) paintLayers(false);
  paint(t, dt);
  home = was;
  layers = pages[was];
}
function draw(t, dt) {
  if (slide) moveSlide(dt);
  const screen = scene.getContext("2d", { alpha: false });
  if (!slide) {
    paintPage(home, t, dt);
    screen.drawImage(frame, 0, 0, outputWidth, outputHeight);
  } else {
    const wide = pageWide(),
      px = (x) => Math.round(x * dense);
    for (const [there, x] of [[slide.from, slide.x], [slideTo(), slide.x - slide.way * wide]]) {
      if (Math.abs(x) >= wide) continue;
      paintPage(there, t, dt);
      screen.drawImage(frame, px(x), 0, outputWidth, outputHeight);
    }
  }
  paintFx(t);
}

// ---- Drawing ahead. Small jobs, one per frame, only while there is time to spare.
const ahead = [];
const drawAhead = (job) => ahead.length < 400 && ahead.push(job);
const nowhere = document.createElement("canvas").getContext("2d");
function guestAhead(id, more = {}) {
  for (let f = 0; f < stepLength; f++) drawAhead(() => guest(id, 0, 0, "walk", (f + 0.2) / stepLength, { seconds: 1.5 - (+id || 0) * 0.7 + 370, ...more }));
  for (let f = 0; f < 8; f++) drawAhead(() => guest(id, 0, 0, more.holding ? "happy" : "idle", more.holding ? f / 8 + 0.01 : (f - (+id || 0) * 3 + 800) / 6 + 0.01, { seconds: 1.5 - (+id || 0) * 0.7 + 370, ...more }));
  // And their habit, so it starts without a hitch.
  if (!more.holding && typeof id === "number") for (let f = 0; f < 8; f++) drawAhead(() => guest(id, 0, 0, "idle", 0, { seconds: habitEvery(id) * 60 - id * 3.7 + f / 6.2 + 0.02 }));
}
function workAhead(spent) {
  if (spent > 5 || slide || menu) return;
  const job = ahead.shift();
  if (job) {
    const before = [c, shadeNow];
    c = nowhere;
    shadeNow = lightNow();
    job();
    [c, shadeNow] = before;
    return;
  }
  if (fun) return;
  if (!home && !pouring && !latte && warmCup()) return;
  // Nothing to do: have the other page ready for the next swipe.
  if (!unlocked("home") || panel || performance.now() - lastTouch < 1200) return;
  if (!home && (!shellStep() || warmPiece())) return;
  const here = home;
  for (const there of here ? [false] : [true, ...(bakeryOpen() ? ["bakery"] : []), ...(save.road.open && roadOpen() ? ["road"] : [])]) {
    home = there;
    layers = pages[there];
    const due = layers.seen !== layerKey();
    if (due) paintLayers(false);
    home = here;
    layers = pages[here];
    if (due) return;
  }
}

// ---- Sheets. Push one down by its top edge, or tap beside it, and it slides away.
let grab = null,
  leaving2 = null;
function sheetAway(from = 0, speed = 0) {
  const shade = $("#shade"),
    sheet = $("section");
  shade.classList.add("leaving");
  sheet.style.transform = "";
  const far = sheet.offsetHeight,
    time = Math.max(110, Math.min(210, ((far - from) / Math.max(1.6, speed)) * 0.75));
  shade.animate?.([{}, { backgroundColor: "transparent" }], { duration: time, fill: "forwards" });
  leaving2 = sheet.animate([{ transform: "translateY(" + from + "px)" }, { transform: "translateY(100%)" }], { duration: time, easing: from ? "linear" : "cubic-bezier(.45,.05,.8,.5)", fill: "forwards" });
  leaving2.onfinish = sheetGone;
}
function sheetGone() {
  const shade = $("#shade");
  for (const el of [shade, $("section")]) el.getAnimations?.().forEach((a) => a.cancel());
  leaving2 = null;
  shade.hidden = !panel;
  if (!panel) shade.className = "";
}
function sheetGrip(el) {
  el.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") || newsHeld()) return;
    grab = { y: e.clientY, at: performance.now(), dy: 0, last: [performance.now(), e.clientY], v: 0 };
    el.setPointerCapture?.(e.pointerId);
    $("section").style.transition = "none";
  });
  el.addEventListener("pointermove", (e) => {
    if (!grab) return;
    const now = performance.now(),
      dy = e.clientY - grab.y;
    // Upwards it only gives a little.
    grab.dy = dy > 0 ? dy : -Math.sqrt(-dy) * 1.2;
    if (now - grab.last[0] > 12) {
      grab.v = (e.clientY - grab.last[1]) / (now - grab.last[0]);
      grab.last = [now, e.clientY];
    }
    $("section").style.transform = "translateY(" + grab.dy.toFixed(1) + "px)";
  });
  const drop = () => {
    if (!grab) return;
    const { dy } = grab,
      v = performance.now() - grab.last[0] < 80 ? grab.v : 0,
      sheet = $("section");
    grab = null;
    if (panel && (dy > sheet.offsetHeight * 0.3 || (v > 0.45 && dy > 16))) return closePanel(dy, v);
    sheet.style.transition = "transform .24s cubic-bezier(.2,1.3,.4,1)";
    sheet.style.transform = "";
  };
  el.addEventListener("pointerup", drop);
  el.addEventListener("pointercancel", drop);
}
