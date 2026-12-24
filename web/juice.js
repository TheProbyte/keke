// Particles, floating numbers and shake. Everything lands on the same pixel
// grid as the scene, on a canvas that sits above the buttons.
const fxFrame = document.createElement("canvas"),
  fxCtx = fxFrame.getContext("2d");
let bits = [],
  fxDirty = false,
  unit = 2; // CSS pixels per game pixel
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const toScene = (x, y) => [x / unit - Math.floor(W / 2), y / unit];
const toClient = (x, y) => [(x + Math.floor(W / 2)) * unit, y * unit];
function spotOf(selector) {
  const el = typeof selector === "string" ? $(selector) : selector;
  if (!el) return [0, 20];
  const b = el.getBoundingClientRect();
  return toScene(b.x + b.width / 2, b.y + b.height / 2);
}
const spread = (n) => (Math.random() - 0.5) * 2 * n;
const party = ["#fff2a7", "#ff746b", "#ffffff", "#ffba47", "#bd92ff", "#8fe0c0"];
function add(kind, x, y, more = {}) {
  if (bits.length > 260) bits.splice(0, 20);
  const bit = { kind, x, y, vx: 0, vy: 0, g: 0, life: 0.8, age: 0, ...more };
  bits.push(bit);
  return bit;
}
function confetti(x, y, n = 30, force = 95) {
  if (calm) n = Math.ceil(n / 4);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      f = force * (0.35 + Math.random() * 0.75);
    add("dot", x, y, {
      vx: Math.cos(a) * f, vy: Math.sin(a) * f - 40, g: 190, drag: 1.4,
      life: 0.8 + Math.random() * 0.7, color: party[i % 6], size: 1 + Math.floor(Math.random() * 3),
    });
  }
}
function steam(x, y, n = 3) {
  for (let i = 0; i < n; i++)
    add("puff", x + spread(4), y, { vx: spread(6), vy: -14 - Math.random() * 14, life: 0.7 + Math.random() * 0.5, size: 1 + (i % 2) });
}
function hearts(x, y, n = 5) {
  for (let i = 0; i < n; i++)
    add("heart", x + spread(6), y, { vx: spread(18), vy: -22 - Math.random() * 26, life: 0.9 + Math.random() * 0.4, wait: i * 0.05 });
}
function sparks(x, y, n = 8, color = "#fff6a8") {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    add("spark", x, y, { vx: Math.cos(a) * 46, vy: Math.sin(a) * 46, drag: 3, life: 0.5 + Math.random() * 0.2, color });
  }
}
function ring(x, y, color = "#fff6c8", size = 26) {
  add("ring", x, y, { life: 0.36, color, size });
}
function pop(text, x, y, color = "#fff3a6", big = 1) {
  add("text", x + spread(big > 1 || text.length > 9 ? 0 : 4), y, { text, color, big, vy: -26 / big, drag: 1.2, life: big > 1 ? 1.5 : 0.95 });
}
// Repeated earnings add up in one label instead of stacking.
const tallies = {};
function tally(name, amount, x, y, color) {
  let bit = tallies[name];
  if (!bit || bit.age >= bit.life - 0.25 || !bits.includes(bit)) bit = tallies[name] = Object.assign(add("text", x, y, { color, big: 1, vy: -3, life: 1.2 }), { total: 0 });
  else bit.age = Math.min(bit.age, 0.2);
  bit.total += amount;
  bit.y = Math.max(bit.y, y - 6);
  bit.text = "+" + cash(bit.total);
}
// Coins leap out, hang for a moment, then stream into a counter.
function coinStream(from, to, n, art = "coin") {
  const target = spotOf(to);
  let landed = 0;
  for (let i = 0; i < n; i++)
    add(art, from[0] + spread(8), from[1] + spread(4), {
      vx: spread(70), vy: -45 - Math.random() * 75, g: 170, drag: 1.2,
      life: 9, wait: i * 0.018, target, homeAt: 0.3 + Math.random() * 0.22,
      done() {
        if (landed % 2 === 0) sfx.coin(landed / 2);
        if (landed++ % 3 === 0) bump(to);
      },
    });
}
function bump(selector) {
  const el = typeof selector === "string" ? $(selector) : selector;
  el?.animate?.([{ scale: 1 }, { scale: 1.09 }, { scale: 1 }], { duration: 170, easing: "ease-out" });
}
function moveBits(dt) {
  bits = bits.filter((b) => {
    if (b.wait > 0) {
      b.wait -= dt;
      return true;
    }
    b.age += dt;
    if (b.target && b.age > b.homeAt) {
      const k = Math.min(1, (b.age - b.homeAt) * 2.6),
        dx = b.target[0] - b.x,
        dy = b.target[1] - b.y,
        d = Math.hypot(dx, dy),
        go = Math.min(d, (60 + 620 * k) * dt);
      if (d < 7) {
        b.done?.();
        return false;
      }
      b.x += (dx / d) * go;
      b.y += (dy / d) * go;
      return b.age < 4;
    }
    b.vy += b.g * dt;
    if (b.drag) {
      const f = Math.exp(-b.drag * dt);
      b.vx *= f;
      b.vy *= f;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    return b.age < b.life;
  });
}
const coinTurn = [4, 3, 1, 3];
function paintBits() {
  // Numbers go on top of the coins that made them.
  for (const words of [false, true]) for (const b of bits) {
    if ((b.kind === "text") !== words) continue;
    if (b.wait > 0) continue;
    const x = Math.round(b.x), y = Math.round(b.y), left = 1 - b.age / b.life;
    if (b.kind === "dot") {
      const flip = Math.sin(b.age * 14 + b.x) > 0;
      r(x, y, flip ? b.size : 1, b.size, b.color);
    } else if (b.kind === "coin") {
      const turn = Math.floor(b.age * 14 + b.vx) & 3,
        w = coinTurn[turn];
      stamp("coin" + w, x, y, [-7, -7, 15, 15], (m) => m.ball(0, 0, w + 0.6, 4.8, "#ffc93c", { gloss: 1 }));
    } else if (b.kind === "bean") {
      beanArt(x, y);
    } else if (b.kind === "dream") {
      stamp("dreamstar", x, y, [-9, -9, 18, 18], iconModels.star);
    } else if (b.kind === "puff") {
      c.globalAlpha = Math.max(0, left * 0.75);
      oval(x, y, b.size + Math.floor(b.age * 3), b.size + Math.floor(b.age * 2), "#fffdf2");
      c.globalAlpha = 1;
    } else if (b.kind === "heart") {
      c.globalAlpha = Math.min(1, left * 3);
      stamp("heart", x + Math.sin(b.age * 5) * 2, y, [-6, -6, 12, 12], (m) => m.ball(-2, -1, 2.3, 2.2, "#ff6277", { gloss: 1 }).ball(2, -1, 2.3, 2.2, "#ff6277").limb(-1.6, 0, 2, 0, 3, 0.7, "#ff6277").limb(1.6, 0, 2, 0, 3, 0.7, "#ff6277"));
      c.globalAlpha = 1;
    } else if (b.kind === "spark") sparkle(x, y, b.color, left > 0.5 ? 2 : 1);
    else if (b.kind === "ring") {
      const s = Math.round(b.size * (1 - left * left));
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        r(x + Math.cos(a) * s, y + Math.sin(a) * s * 0.7, left > 0.5 ? 2 : 1, left > 0.5 ? 2 : 1, b.color);
      }
    } else if (b.kind === "text") {
      const label = textImage(b.text, b.color),
        punch = b.age < 0.1 ? 0.6 + b.age * 6 : b.age < 0.18 ? 1.2 - (b.age - 0.1) * 2.5 : 1,
        w = Math.round(label.width * b.big * punch),
        h = Math.round(label.height * b.big * punch);
      c.globalAlpha = Math.min(1, left * 3.5);
      const edge = W / 2 - w / 2 - 1;
      c.drawImage(label, Math.round(Math.max(-edge, Math.min(edge, x)) - w / 2), Math.round(y - h / 2), w, h);
      c.globalAlpha = 1;
    }
  }
}
const labels = new Map();
function textImage(text, color) {
  const id = text + color;
  let img = labels.get(id);
  if (img) return img;
  if (labels.size > 160) labels.clear();
  const { pixels, width } = letters(text);
  img = document.createElement("canvas");
  img.width = width + 2;
  img.height = 12;
  const g = img.getContext("2d");
  g.fillStyle = ink;
  for (const [x, y] of pixels) g.fillRect(x, y, 3, 4);
  g.fillStyle = color;
  for (const [x, y] of pixels) g.fillRect(x + 1, y + 1, 1, 1);
  labels.set(id, img);
  return img;
}
function paintFx(t) {
  const busy = bits.length || pouring || latte;
  if (!busy && !fxDirty) return;
  fxDirty = !!busy;
  const screen = fx.getContext("2d");
  fxCtx.clearRect(-W, 0, W * 2, H);
  screen.clearRect(0, 0, fx.width, fx.height);
  if (!busy) return;
  c = fxCtx;
  paintPour(t);
  paintBits();
  c = ctx;
  screen.drawImage(fxFrame, 0, 0, outputWidth, outputHeight);
}
