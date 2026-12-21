// Sales always run. A good pour doubles the whole cart for a short window.
const staffCosts = [120, 600, 2400, 9600];
let pouring = null;
const staffBonus = () => 1 + save.staff;
function perMinute(ids = active(), mods = save.mods) {
  let rate = 0;
  for (const id of ids) {
    let price = machines[id][3];
    if (id === 6 && mods.includes("Milk")) price += 0.1;
    if ((id === 6 || id === 7) && mods.includes("Ice")) price += 0.025;
    rate += (60 * price) / machines[id][2];
  }
  return rate * rankBonus() * staffBonus();
}
function gain(delta) {
  return (
    '<br><b class="gain">+' + cash(delta).replace(/\.00$/, "") + "/min</b>"
  );
}
function startPour(id) {
  if (pouring || panel || menu || home || save.rush > Date.now()) return;
  pouring = { start: performance.now(), id };
  lastPress = performance.now();
  tone(392, 0.12);
  pourDisplay();
}
function cancelPour() {
  pouring = null;
  pourDisplay();
}
function stopPour(id) {
  if (!pouring || pouring.id !== id) return;
  const progress = (performance.now() - pouring.start) / 2000;
  pouring = null;
  if (progress < 0.15) {
    toast("Hold until the marker reaches green.");
  } else if (progress <= 1) {
    const good = progress >= 0.55 && progress <= 0.8;
    earn();
    save.duration = good ? 25000 : 8000;
    save.rush = Date.now() + save.duration;
    lastPress = performance.now();
    tone(659, 0.22);
    tone(784, 0.24, 0.09);
    if (good) tone(1047, 0.35, 0.18);
    toast(good ? "Perfect pour! Double cash for 25s" : "Double cash for 8s");
    persist();
  } else toast("Cup overflowed. Try again!");
  pourDisplay();
}
function pourControl() {
  const b = button(icon("cup") + "<div></div>", () => {}, "action boost");
  b.oncontextmenu = (e) => e.preventDefault();
  b.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    b.setPointerCapture(e.pointerId);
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
function pourDisplay() {
  if (menu || home || !$(".boost")) return;
  const b = $(".boost"),
    meter = $(".meter"),
    info = $(".explanation div");
  const remaining = Math.max(0, save.rush - Date.now());
  const progress = pouring ? (performance.now() - pouring.start) / 2000 : 0;
  if (progress > 1) {
    stopPour(pouring.id);
    return;
  }
  const label = remaining
    ? "2× cash · " + Math.ceil(remaining / 1000) + "s"
    : pouring
      ? "Release in green"
      : "Hold to pour";
  const rate = cash(perMinute() * (remaining ? 2 : 1)).replace(/\.00$/, "");
  const text = remaining
    ? "Earning about " + rate + " per minute"
    : pouring
      ? "Release in green for 25s of double cash"
      : rate + "/min automatically · Pour for 2×";
  if (info.textContent !== text) info.textContent = text;
  if (b.querySelector("div").textContent !== label)
    b.querySelector("div").textContent = label;
  b.classList.toggle("hot", remaining > 0);
  b.disabled = remaining > 0;
  meter.classList.toggle("timer", remaining > 0);
  meter.style.setProperty(
    "--pour",
    (remaining ? Math.min(1, remaining / (save.duration || 25000)) : progress) *
      100 +
      "%",
  );
}
