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
  if (pouring || panel || menu || home) return;
  if (spillLeft()) return sfx.no();
  const n = chain();
  // The first cup is always the same. After that the green moves around.
  pouring = {
    start: performance.now(), id, n, round: roundOf(n), phase: Math.random() * tau,
    mid: n ? 0.5 + Math.random() * 0.26 : 0.7,
    art: Math.floor(stat("perfect") % lattes.length), ticked: false,
  };
  latte = null;
  lastPress = performance.now();
  startPourSound();
  buzz(8);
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
  if (progress < 0.12) return notice("Keep holding, then let go in the green");
  if (progress >= from && progress <= to) {
    save.streak = n + 1;
    count("perfect");
    save.stats.bestStreak = Math.max(stat("bestStreak"), save.streak);
    boost("pour", pourMult(save.streak), boostTime);
    if (unlocked("rush")) save.meter = Math.min(1, save.meter + 0.06);
    latte = { art, at: performance.now(), good: true };
    ring(x, y, "#fff6c8", 44);
    sparks(x, y, 10);
    pop("Sales ×" + short(pourMult(save.streak)) + "!", x, y - 40, "#c9ff9a", 2);
    pop(["Good pour", "Two in a row", "Three in a row!", "Four in a row!", "Five in a row!"][n] || save.streak + " in a row!", x, y + 40, "#ffffff");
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
    latte = { art, at: performance.now(), fill: progress, spilt };
    if (spilt) for (let i = 0; i < 26; i++)
      add("dot", x + spread(18), y, { vx: spread(80), vy: -30 - Math.random() * 60, g: 260, life: 0.8, color: i % 2 ? "#8a4b34" : "#f3dcb8", size: 2 });
    pop(spilt ? "Spilled!" : progress < from ? "Too soon!" : "Too late!", x, y - 40, "#ffb09a", 2);
    pop(had ? "Boost lost" : "Try again soon", x, y + 40, "#ffffff");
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
const cupSpot = () => [0, Math.min(H - 60, $("footer").getBoundingClientRect().top / unit - 47)];
function paintPour() {
  if (pouring && elapsed() > 1.02) stopPour(pouring.id);
  if (!pouring && !latte) return;
  let progress = pouring ? pourProgress() : 0.7,
    art = (pouring || latte).art,
    age = latte ? (performance.now() - latte.at) / 1000 : 0;
  if (latte && age > 1.25) {
    latte = null;
    return;
  }
  if (latte && !latte.good) progress = Math.min(1, latte.fill);
  const [x, y0] = cupSpot(),
    lift = latte ? Math.max(0, age - 0.95) * 90 : 0,
    pulse = latte?.good && age < 0.16 ? 1 : 0,
    y = Math.round(y0 - lift + (pouring ? Math.sin(performance.now() / 40) * 0.6 : 0));
  c.save();
  if (latte) c.globalAlpha = Math.min(1, (1.25 - age) * 4);
  oval(x, y + 6, 37, 30, "#2b172433");
  stamp("latte cup", x, y - pulse, [-40, -40, 82, 82], (m) => {
    m.ball(0, 0, 34, 33, "#8fc0a4", { soft: 0.8 }).next().ball(0, 1, 28, 27, "#a9d4ba", { soft: 0.5 });
    m.next().limb(20, 0, 5, 35, 2, 4.4, "#fff6e6", { gloss: 1 }).next().ball(0, 0, 25, 24, "#fff6e6", { soft: 0.9 }).next().ball(0, 0, 21, 20, "#4a261f", { level: 3 });
  });
  const fill = Math.min(1, progress / 0.62);
  oval(x, y, Math.round(8 + 12 * fill), Math.round(7 + 12 * fill), "#8a4b34");
  oval(x, y, Math.round(6 + 11 * fill), Math.round(5 + 11 * fill), "#b0693f");
  // Milk pattern blooms from the middle outwards.
  const rows = lattes[art][1];
  rows.forEach((row, j) =>
    [...row].forEach((k, i) => {
      if (k !== "#") return;
      const d = Math.hypot(i - 6.5, j - 5.5) / 8.6;
      if (d < (progress - 0.12) * 1.75) r(x + (i - 7) * 2, y + (j - 6) * 2, 2, 2, d > (progress - 0.2) * 1.75 ? "#f0cfa0" : "#fff8ea");
    }),
  );
  if (pouring) {
    const [from, to] = greenZone(),
      // A drifting green has to glide, so the ring is drawn fine enough to show it.
      beads = 72;
    for (let i = 0; i < beads; i++) {
      const k = i / beads,
        a = -Math.PI / 2 + k * Math.PI * 2,
        good = k >= from && k <= to,
        on = k <= progress,
        px = Math.round(x + Math.cos(a) * 41),
        py = Math.round(y + Math.sin(a) * 40);
      r(px - 2, py - 2, 5, 5, ink);
      r(px - 1, py - 1, 3, 3, good ? (on ? "#eaffb0" : "#5fc34f") : on ? "#ffc64a" : k > to ? "#e07a62" : "#f7e6c8");
    }
    const a = -Math.PI / 2 + Math.min(1, progress) * Math.PI * 2;
    oval(x + Math.cos(a) * 41, y + Math.sin(a) * 40, 4, 4, ink);
    oval(x + Math.cos(a) * 41, y + Math.sin(a) * 40, 3, 3, "#ffffff");
    if (!pouring.ticked && progress >= from) {
      pouring.ticked = true;
      buzz(10);
      tone(1319, 0.12, 0, "sine", 0.06);
    }
    // The jug
    const jx = x + 15, jy = y - 40;
    line(jx - 10, jy + 5, x + Math.sin(performance.now() / 130) * 3, y - 2, "#fff8ea", 3);
    stamp("jug", jx, jy, [-16, -20, 36, 34], (m) => m.limb(11, -8, 1.6, 16, 0, 1.6, "#8a95a6").limb(16, 0, 1.6, 10, 6, 1.6, "#8a95a6").next().limb(6, -8, 8, 1, 3, 9, "#c3cdd8", { gloss: 1 }).limb(-3, -4, 5, -11, 3, 1.6, "#c3cdd8").next().ball(4, -13, 7, 2.4, "#fff8ea", { tilt: 0.4 }));
  }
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
    if (pouring?.id === e.pointerId) cancelPour();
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
    if (pouring?.id === "key") cancelPour();
  };
  return b;
}
