// Hold to pour, let go in the green. Each cup in a row asks for more: stop now
// and keep the boost, or pour again for a bigger one and risk losing it all.
let pouring = null,
  latte = null;
// [sales multiplier, width of the green, seconds to fill, how far the green drifts, how unevenly it fills]
const rounds = [
  [1.5, 0.22, 1.9, 0, 0],
  [2, 0.15, 1.75, 0, 0],
  [2.5, 0.115, 1.6, 0, 0.05],
  [3, 0.09, 1.5, 0.07, 0.05],
  [3.5, 0.074, 1.4, 0.1, 0.07],
  [4, 0.06, 1.3, 0.13, 0.08],
];
const boostTime = 25,
  spillTime = 45;
// How many good cups in a row still count: the chain ends when the boost does.
const chain = () => (save.boosts.pour?.until > Date.now() ? save.streak : 0);
const roundOf = (n) => rounds[Math.min(rounds.length - 1, n)];
const pourMult = (n) => (n ? roundOf(n - 1)[0] : 1);
const spillLeft = () => Math.max(0, Math.min(spillTime, Math.ceil((save.spilt - Date.now()) / 1000)));
const elapsed = () => (performance.now() - pouring.start) / 1000 / pouring.round[2];
// Milk that surges and slows, but always runs forwards and ends on time.
const pourProgress = () => {
  const k = elapsed();
  return k >= 1 ? k : k + Math.sin(k * tau * 1.5 + pouring.phase) * pouring.round[4] * Math.sin(k * Math.PI);
};
function greenZone() {
  const [, width, , drift] = pouring.round,
    wide = width * (1 + perk("hand") * 0.08),
    mid = pouring.mid + Math.sin(elapsed() * 5 + pouring.phase) * drift;
  return [mid - wide / 2, mid + wide / 2];
}
function startPour(id) {
  if (pouring || panel || menu || home || fun) return;
  if (spillLeft()) return sfx.no();
  const n = chain();
  const easy = helping("pour"),
    round = roundOf(n);
  // One slow pour, courtesy of a friend
  if (easy) helper.until = 0;
  // The first cup is always the same. After that the green moves around.
  pouring = {
    start: performance.now(), id, n, round: easy ? [round[0], round[1], round[2] * 1.7, 0, 0] : round, phase: Math.random() * tau,
    mid: n ? 0.5 + Math.random() * 0.26 : 0.7,
    art: Math.floor(stat("perfect") % lattes.length), ticked: false,
  };
  latte = null;
  quiet();
  lastPress = performance.now();
  startPourSound();
  buzz(8);
}
// Nothing else may lie over the cup: messages wait until it's gone.
let hushed = false;
function quiet() {
  const now = !!(pouring || latte || fun);
  if (now === hushed) return;
  hushed = now;
  document.body.classList.toggle("pouring", now);
  coach();
  if (now) holdNotice();
  else if (!$("aside").classList.contains("show")) nextNotice();
}
function cancelPour() {
  pouring = null;
  stopPourSound();
}
function stopPour(id) {
  if (!pouring || (id !== undefined && pouring.id !== id)) return;
  const progress = pourProgress(),
    { art, n } = pouring,
    [from, to] = greenZone(),
    [x, y] = cupSpot();
  cancelPour();
  if (progress < 0.12) return quiet(), notice("Keep holding, then let go in the green");
  if (progress >= from && progress <= to) {
    save.streak = n + 1;
    count("perfect");
    save.stats.bestStreak = Math.max(stat("bestStreak"), save.streak);
    boost("pour", pourMult(save.streak), boostTime + perk("gabby") * 5);
    if (unlocked("rush")) save.meter = Math.min(1, save.meter + 0.06);
    latte = { art, at: performance.now(), good: true, fill: progress, zone: [from, to] };
    ring(x, y, "#fff6c8", 58);
    sparks(x, y, 10);
    pop("Sales ×" + short(pourMult(save.streak)) + "!", x, y - 68, "#c9ff9a", 2);
    pop(["Good pour", "Two in a row", "Three in a row!", "Four in a row!", "Five in a row!"][n] || save.streak + " in a row!", x, y - 86, "#ffffff");
    sfx.perfect(save.streak);
    buzz([12, 30, 24]);
    lastCheer = performance.now();
  } else {
    // A miss costs the boost, and the cup has to be washed before the next try.
    const spilt = progress > 1,
      had = chain();
    save.streak = 0;
    lastOops = performance.now();
    delete save.boosts.pour;
    save.spilt = Date.now() + spillTime * 1000;
    latte = { art, at: performance.now(), fill: progress, spilt, zone: [from, to] };
    if (spilt) for (let i = 0; i < 26; i++)
      add("dot", x + spread(18), y, { vx: spread(80), vy: -30 - Math.random() * 60, g: 260, life: 0.8, color: i % 2 ? "#8a4b34" : "#f3dcb8", size: 2 });
    pop(spilt ? "Spilled!" : progress < from ? "Too soon!" : "Too late!", x, y - 68, "#ffb09a", 2);
    pop(had ? "Boost lost" : "Try again soon", x, y - 86, "#ffffff");
    sfx.spill();
    buzz(40);
  }
  persist();
  hudNow();
}
// What the button offers right now.
function showPour() {
  const el = $("#pour");
  if (!el) return;
  const n = chain(),
    wash = spillLeft();
  el.disabled = !!wash;
  el.classList.toggle("risky", n > 0 && !wash);
  setText(el.querySelector("b"), wash ? "Washing up" : n ? (n >= rounds.length ? "Keep ×4" : "Risk it: ×" + pourMult(n + 1)) : "Hold to pour");
  setText(el.querySelector("small"), wash ? "Ready in " + wash + "s" : n ? "or lose ×" + pourMult(n) : "Sales ×" + pourMult(1));
}
const cupSpot = () => [0, Math.round(Math.min(H - 60, floorLine - boardSize - 3))];
// The rest of the stand steps back while there's a cup in front of it.
function dimBehind(x, y, k) {
  const shadow = c.createRadialGradient(x, y, 40, x, y, 150);
  shadow.addColorStop(0, "#1c1020" + hex2(150 * k));
  shadow.addColorStop(0.5, "#1c1020" + hex2(90 * k));
  shadow.addColorStop(1, "#1c102000");
  c.fillStyle = shadow;
  // The buttons below stay bright.
  c.fillRect(-W, 0, W * 2, Math.floor(floorLine));
}
function paintPour() {
  if (pouring && elapsed() > 1.02) stopPour(pouring.id);
  if (!pouring && !latte) return;
  const now = performance.now(),
    s = now / 1000,
    age = latte ? (now - latte.at) / 1000 : 0,
    stay = latte?.good ? 1.5 : 1.3;
  if (latte && age > stay) {
    latte = null;
    quiet();
    return;
  }
  const it = pouring || latte,
    progress = pouring ? Math.min(1, pourProgress()) : Math.min(1, latte.fill),
    zone = pouring ? greenZone() : latte.zone,
    [x, y0] = cupSpot(),
    since = pouring ? now - pouring.start : 1e4,
    // Up from the counter, and away again at the end
    show = Math.min(1, since / 110, latte ? (stay - age) * 5 : 1),
    y = y0 + Math.round((1 - Math.min(1, since / 130)) * 7) - (latte?.good && age < 0.12 ? 1 : 0) - Math.round(Math.max(0, age - stay + 0.25) * 34),
    // How fast the milk comes right now, so an uneven pour can be seen as well
    force = pouring ? Math.max(0.35, Math.min(1.5, (pourProgress() - (it.was ?? 0)) / Math.max(1e-4, elapsed() - (it.wasAt ?? -1e-3)))) : 0,
    spin = 0.6 + progress * 5.5 + (latte ? 1.4 * (1 - Math.exp(-age * 2)) : 0),
    hit = [Math.sin(s * 5.2) * (2 + 6 * easeIn(progress / 0.5)), -3 + Math.cos(s * 2.6) * 2];
  if (pouring) (it.was = pourProgress()), (it.wasAt = elapsed());
  c.save();
  c.globalAlpha = 1;
  dimBehind(x, y0, show);
  c.globalAlpha = show;
  oval(x + 3, y + 3, boardSize, boardSize - 2, "#1c102055");
  const n = boardSize + 4;
  c.drawImage(crockery(), x - n, y - n);
  const { canvas, g, data, out, band, pool } = liveCup();
  out.fill(0);
  paintGauge(out, band, progress, zone, s);
  paintCoffee(out, pool, artMap(it.art), { progress, over: Math.max(0, progress - zone[1]), hit, force, spin }, s);
  g.putImageData(data, 0, 0);
  c.drawImage(canvas, x - boardSize, y - boardSize);
  paintFoam(x, y, spin, cupSize - 1);
  // The bead that runs round the gauge
  const a = -Math.PI / 2 + progress * tau,
    bx = x + Math.cos(a) * 46.4, by = y + Math.sin(a) * 46.4;
  if (pouring || !latte.good) {
    afloat(bx, by, () => stamp("gauge bead", 0, 0, [-7, -7, 15, 15], (m) => m.ball(0, 0, 4.8, 4.8, "#fff4e0", { gloss: 1 })));
  }
  if (latte?.spilt) paintSpill(x, y, age);
  if (latte?.good) {
    // A glint runs once round the rim
    for (let i = 0; i < 12; i++) {
      const b = -2.2 + age * 7 - i * 0.07;
      if (age < 0.95) r(Math.round(x + Math.cos(b) * 29), Math.round(y + Math.sin(b) * 29), i < 5 ? 2 : 1, i < 5 ? 2 : 1, "#ffffff");
    }
  }
  if (pouring) {
    if (!pouring.ticked && progress >= zone[0]) {
      pouring.ticked = true;
      buzz(10);
      sfx.green();
    }
    const reach = easeIn(since / 160),
      jx = x + 22 + hit[0] * 0.45 + (1 - reach) * 26, jy = y - 43 + Math.sin(s * 3) * 0.8 - (1 - reach) * 14;
    if (reach > 0.6) milkStream(jx - 12.5, jy + 2, x + hit[0], y + hit[1], force, s);
    afloat(jx, jy, () => jug(0, 0, Math.min(5, Math.floor(progress * 7))));
  } else if (age < 0.4) {
    c.globalAlpha = show * (1 - age / 0.4);
    afloat(x + 22 + age * 90, y - 43 - age * 60, () => jug(0, 0, 0));
  }
  c.globalAlpha = show;
  for (const [dx, off] of [[-9, 0], [6, 1.3], [0, 2.4]]) if (!pouring) wisp(x + dx, y - 12, s + off, 15);
  c.restore();
}
function pourControl() {
  const b = button(icon("cup") + "<span><b>Hold to pour</b><small></small></span>", () => {}, "action boost");
  b.id = "pour";
  b.setAttribute("aria-label", "Hold to pour");
  b.oncontextmenu = (e) => e.preventDefault();
  // Claim the touch outright. Otherwise Android may read a long hold as picking up
  // the picture on the button, and take the finger away halfway through a pour.
  b.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
  b.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    b.setPointerCapture(e.pointerId);
    startAudio();
    startPour(e.pointerId);
  };
  b.onpointerup = (e) => stopPour(e.pointerId);
  b.onlostpointercapture = b.onpointercancel = (e) => {
    if (pouring?.id === e.pointerId) cancelPour(), quiet();
  };
  b.onkeydown = (e) => {
    if (["Enter", " "].includes(e.key)) {
      e.preventDefault();
      if (!e.repeat) startPour("key");
    }
  };
  b.onkeyup = (e) => {
    if (["Enter", " "].includes(e.key)) stopPour("key");
  };
  b.onblur = () => {
    if (pouring?.id === "key") cancelPour(), quiet();
  };
  return b;
}
