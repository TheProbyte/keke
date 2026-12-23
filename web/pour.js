// Hold to pour, let go in the green. Every perfect pour draws latte art,
// adds time and builds a streak that raises the multiplier.
let pouring = null,
  latte = null;
const pourSpeed = 1900,
  sweet = [0.58, 0.8];
const greenZone = () => [sweet[0] - perk("hand") * 0.03, sweet[1] + perk("hand") * 0.02];
const pourMult = (streak) => 2 + Math.min(8, Math.max(0, streak - 1)) * 0.25;
const pourProgress = () => (performance.now() - pouring.start) / pourSpeed;
function startPour(id) {
  if (pouring || panel || menu || home) return;
  pouring = { start: performance.now(), id, art: Math.floor(stat("perfect") % lattes.length), ticked: false };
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
    art = pouring.art,
    [from, to] = greenZone(),
    [x, y] = cupSpot();
  cancelPour();
  if (progress < 0.12) return hint("Hold the button, release in the green");
  if (progress >= from && progress <= to) {
    save.streak++;
    count("perfect");
    save.stats.bestStreak = Math.max(stat("bestStreak"), save.streak);
    boost("pour", pourMult(save.streak), 25, 120);
    save.meter = Math.min(1, save.meter + 0.12);
    latte = { art, at: performance.now(), good: true };
    ring(x, y, "#fff6c8", 44);
    sparks(x, y, 12);
    confetti(x, y, 26, 110);
    pop(["PERFECT!", "LOVELY!", "SILKY!", "WOW!", "FLAWLESS!"][Math.min(4, Math.floor((save.streak - 1) / 2))], x, y - 40, "#c9ff9a", 2);
    pop(lattes[art][0] + (save.streak > 1 ? " · streak " + save.streak : ""), x, y + 37, "#ffffff");
    sfx.perfect(save.streak);
    buzz([12, 30, 24]);
    jolt(2);
  } else if (progress <= 1) {
    save.streak = 0;
    boost("pour", Math.max(1.5, save.boosts.pour?.until > Date.now() ? save.boosts.pour.mult : 0), 8, 120);
    latte = { art, at: performance.now(), fill: progress };
    pop(progress < from ? "A BIT SHORT" : "A BIT FULL", x, y - 38, "#ffe08a");
    sfx.fine();
  } else {
    save.streak = 0;
    latte = { art, at: performance.now(), spilt: true };
    for (let i = 0; i < 26; i++)
      add("dot", x + spread(18), y, { vx: spread(80), vy: -30 - Math.random() * 60, g: 260, life: 0.8, color: i % 2 ? "#8a4b34" : "#f3dcb8", size: 2 });
    pop("SPLASH!", x, y - 38, "#ffb09a", 2);
    sfx.spill();
    buzz(40);
    jolt(4);
  }
  persist();
}
const cupSpot = () => [0, Math.min(H - 60, $("footer").getBoundingClientRect().top / unit - 38)];
function paintPour() {
  if (pouring && pourProgress() > 1.02) stopPour(pouring.id);
  if (!pouring && !latte) return;
  let progress = pouring ? pourProgress() : 0.7,
    art = (pouring || latte).art,
    age = latte ? (performance.now() - latte.at) / 1000 : 0;
  if (latte && age > 1.25) {
    latte = null;
    return;
  }
  if (latte && !latte.good) progress = latte.spilt ? 1 : latte.fill;
  const [x, y0] = cupSpot(),
    lift = latte ? Math.max(0, age - 0.95) * 90 : 0,
    pulse = latte?.good && age < 0.16 ? 1 : 0,
    y = Math.round(y0 - lift + (pouring ? Math.sin(performance.now() / 40) * 0.6 : 0));
  c.save();
  if (latte) c.globalAlpha = Math.min(1, (1.25 - age) * 4);
  oval(x, y + 6, 37, 30, "#2b172433");
  oval(x, y, 35 + pulse, 34 + pulse, "#5b3a3c");
  oval(x, y, 34 + pulse, 33 + pulse, "#fff7e6");
  oval(x, y + 1, 31, 30, "#eedcc0");
  box(x + 23, y - 5, 14, 11, "#fffdf6", "#5b3a3c");
  r(x + 26, y - 2, 7, 5, "#eedcc0");
  oval(x, y, 25, 24, "#5b3a3c");
  oval(x, y, 24, 23, "#fffdf6");
  oval(x, y, 21, 20, "#4a261f");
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
    const [from, to] = greenZone();
    for (let i = 0; i < 60; i++) {
      const k = i / 60,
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
    line(jx - 9, jy + 7, x + Math.sin(performance.now() / 130) * 4, y - 2, "#fff8ea", 3);
    for (let i = 0; i < 15; i++) r(jx - 9 + i * 0.5, jy - 9 + i, 20 - i * 0.2, 1, i < 2 ? "#eef4f8" : "#b9c5cf");
    r(jx - 11, jy + 3, 6, 4, "#dfe8ee");
    r(jx + 10, jy - 5, 5, 2, "#8795a3");
    r(jx + 13, jy - 5, 2, 9, "#8795a3");
    r(jx - 5, jy - 7, 2, 11, "#ffffff");
  }
  c.restore();
}
function pourControl() {
  const b = button(icon("cup") + "<span><b>Hold to pour</b><small></small></span>", () => {}, "action boost");
  b.id = "pour";
  b.setAttribute("aria-label", "Hold to pour");
  b.oncontextmenu = (e) => e.preventDefault();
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
