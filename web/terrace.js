// The roof of the shop: the same bar under the open sky, with the whole town around it.
// The town is painted behind, its life goes on, then the terrace, then whoever works there,
// and last what stands nearest to us.
const roofWood = "#b9825a";
function roofBack() {
  heaven.on = true;
  paintTown();
  heaven.on = false;
  paintRainbow();
}
// ---- What stands between the town and the bar
function roofPost(x, top, foot = 186) {
  r(x - 2, top, 5, foot - top, "#4a3640"), r(x - 1, top, 3, foot - top, "#8a5f48"), r(x - 1, top, 1, foot - top, "#b98a66");
  box(x - 3, top - 3, 7, 4, "#8a5f48", "#4a3640");
}
// A rope of bulbs hanging between two points: [x, y, lit] for each bulb
function festoon([x, y], [X, Y], sag, n) {
  const at = (k) => [x + (X - x) * k, y + (Y - y) * k + sag * 4 * k * (1 - k)], spots = [];
  const steps = Math.ceil(Math.abs(X - x));
  for (let i = 0; i <= steps; i++) { const [a, b] = at(i / steps); r(Math.round(a), Math.round(b), 1, 1, "#3b2c38"); }
  for (let i = 0; i < n; i++) spots.push(at((i + 0.5) / n).map(Math.round));
  return spots;
}
const roofRopes = () => [festoon([-84, 44], [0, 52], 9, 9), festoon([0, 52], [84, 44], 9, 9), festoon([-84, 60], [-44, 64], 5, 5), festoon([44, 64], [84, 60], 5, 5)].flat();
// Two triangles of cloth, up where they don't cover the view
function shadeSail(way, a, b) {
  const tip = [way * 20, 44], high = [way * 96, 24], low = [way * 96, 56];
  for (let i = 0; i <= 76; i++) {
    const k = i / 76, x = Math.round(tip[0] + (high[0] - tip[0]) * k), y = Math.round(tip[1] + (high[1] - tip[1]) * k + Math.sin(k * Math.PI) * 3), Y = Math.round(tip[1] + (low[1] - tip[1]) * k - Math.sin(k * Math.PI) * 3),
      tone = Math.floor(i / 9) % 2 ? a : b;
    r(x, y, 1, Math.max(1, Y - y), tone);
    r(x, y, 1, 1, shade(tone, 5)), r(x, Y - 1, 1, 1, shade(tone, 2));
  }
}
function roofSign(night) {
  // Letters as tall as a person, on a rack of iron
  r(-52, 60, 105, 28, "#33243498"), r(-51, 59, 103, 30, "#33243480");
  for (const x of [-46, -23, 0, 23, 46]) r(x, 62, 1, 26, "#3b3240");
  for (const y of [66, 84]) r(-50, y, 101, 1, "#3b3240");
  for (let i = 0; i < 4; i++) line(-46 + i * 23, 66, -23 + i * 23, 84, "#4d4252");
  const { pixels, width } = letters("ORIGIN"), left = -Math.floor((width * 3) / 2);
  for (const [a, b] of pixels) r(left + a * 3 - 1, 64 + b * 3 - 1, 5, 5, "#5a2c34");
  for (const [a, b] of pixels) r(left + a * 3, 64 + b * 3, 3, 3, "#ffd06a"), r(left + a * 3, 64 + b * 3, 3, 1, "#fff0b4"), r(left + a * 3 + 1, 64 + b * 3 + 1, 1, 1, "#ffffff");
  if (night) lights.push(() => { glow(-22, 75, 34, "#ffc86a58"), glow(22, 75, 34, "#ffc86a58"), r(-51, 60, 103, 28, "#2c1f3070"); for (const [a, b] of pixels) r(left + a * 3 - 1, 64 + b * 3 - 1, 5, 5, "#6a3030"); for (const [a, b] of pixels) r(left + a * 3, 64 + b * 3, 3, 3, "#ffe08c"), r(left + a * 3 + 1, 64 + b * 3 + 1, 1, 1, "#ffffff"); });
}
function flowerBox(x, y, w, k) {
  stamp(["roofbox", w, k, save.place].join(), x, y, [-3, -22, w + 6, 26], (m) => {
    const tones = [["#ff7f9c", "#fff4d8", "#ffce65"], ["#c98af0", "#ffffff", "#ff9a78"]][k % 2];
    for (let i = 0; i < w / 2.2; i++) m.ball(((i * 5) % w) + 0.5, -9 - ((i * 7) % 5), 3.2, 2.8, leafy[i % 3], { tilt: i });
    for (let i = 0; i < w / 5; i++) bloom(m, 3 + ((i * 11) % (w - 5)), -12 - ((i * 5) % 6), tones[i % 3], 0.9);
    m.next().slab(0, -7, w, 8, "#a8683f", { corner: 1 }).dot(1, -4, w - 2, 1, ramp("#a8683f")[2]);
  });
}
function roofFloor() {
  // Boards running towards us, wider and wider
  const L = Math.ceil(W / 2), top = 184;
  for (let y = top; y < H; y++) {
    const wide = 7 + (y - top) * 0.05;
    let from = -L, last = Math.floor(-L / wide + 0.5);
    const put = (to, n) => {
      const v = ((n * 37) % 7 + 7) % 7, tone = v < 2 ? "#b17b55" : v > 4 ? "#c38d64" : roofWood;
      r(from, y, to - from, 1, tone);
      r(from, y, 1, 1, "#8f5f48");
      if (wide > 9) r(from + 1, y, 1, 1, "#d6a67c");
      // Ends of boards, and a nail on either side
      const end = (y * 1.0 + ((n * 53) % 61 + 61) % 61) % 61;
      if (end < 1) r(from, y, to - from, 1, "#8f5f48");
      else if (end > 3 && end < 4.5) r(from + 2, y, 1, 1, shade(roofWood, 0)), r(to - 2, y, 1, 1, shade(roofWood, 0));
    };
    for (let x = -L; x <= L; x++) { const n = Math.floor(x / wide + 0.5); if (n !== last) put(x, last), (from = x), (last = n); }
    put(L + 1, last);
  }
  for (let i = 0; i < 90; i++) r(rand() * W - L, top + 3 + rand() * (H - top), 1, 3 + rand() * 9, shade(roofWood, i % 3 ? 2 : 4) + "90");
}
function roofFront(canvas) {
  const L = Math.ceil(W / 2), night = phase() === "night", glowing = phase() !== "day", before = lights, cloth = townCloth[save.place] || "#f0a08a";
  lights = [];
  seed = 515;
  if (save.roof >= 3) for (const e of [-1, 1]) shadeSail(e, cloth, "#fff6e6");
  for (const e of [-1, 1]) roofPost(e * 84, 42);
  // Glass all around, so there's nothing in the way of the view
  for (let y = 152; y < 186; y++) r(-L, y, W + 1, 1, "#dff2f828");
  for (let x = -L + 10; x < L; x += 27) line(x, 180, x + 9, 156, "#ffffff38", 2);
  for (let x = -L + 3; x <= L; x += 44) r(x, 150, 2, 36, "#5d5360"), r(x, 150, 1, 36, "#8d8290");
  r(-L, 148, W + 1, 4, "#5a3c3a"), r(-L, 149, W + 1, 2, "#b98560"), r(-L, 149, W + 1, 1, "#e0b088");
  if (save.roof >= 2) [-90, -47, 2, 50].forEach((x, i) => flowerBox(x, 150, 38, i));
  // A frame over the bar, and the shelf that hangs from it
  for (const e of [-1, 1]) roofPost(e * 44, 64, 176);
  box(-49, 88, 99, 5, "#8a5f48", "#4a3640"), r(-48, 89, 97, 1, "#b98a66");
  const back = [1, 3, 7].filter(owned);
  if (back.length) {
    for (const x of [-38, 38]) r(x, 93, 1, 34, "#e4cfa4"), r(x + 1, 93, 1, 34, "#8a6a4a");
    box(-41, 127, 83, 4, "#b07a4a", shade("#b07a4a", 0)), r(-40, 128, 81, 1, shade("#b07a4a", 4));
  }
  back.forEach((id, i) => machine(id, [-27, 0, 27][i], 126, 0.85));
  if (save.roof >= 8) roofSign(glowing);
  if (save.roof >= 1) roofRopes().forEach(([x, y], i) => {
    r(x, y + 1, 1, 1, "#3b2c38"), r(x - 1, y + 2, 3, 3, "#ffdf8a"), r(x - 1, y + 2, 1, 1, "#ffffff"), r(x, y + 5, 1, 1, "#e0a850");
    if (glowing) lights.push(() => { glow(x, y + 3, 11, i % 2 ? "#ffc86a90" : "#ffb45a90"), r(x - 1, y + 2, 3, 3, "#fff0b8"); });
  });
  roofFloor();
  shopBar();
  if (save.roof >= 5) for (const e of [-1, 1]) pottedTree(e * (L - 1), 224);
  nightOver(canvas);
  for (const light of lights) light();
  if (night) glow(0, 168, 74, "#ffb86a30");
  lights = before;
}
// The dark falls only on what's painted on this layer
function nightOver(canvas) {
  if (phase() === "day") return;
  const shape = document.createElement("canvas");
  shape.width = W, shape.height = H;
  shape.getContext("2d").drawImage(canvas, 0, 0);
  c.save();
  c.globalCompositeOperation = "multiply";
  r(-W, 0, W * 2, H, airless() ? "#e4e0f8" : phase() === "night" && !farTown()?.bright ? "#a79bd0" : "#ffdcc4");
  c.globalCompositeOperation = "destination-in";
  c.drawImage(shape, -Math.floor(W / 2), 0);
  c.restore();
}
// ---- Along the front
const roofLine = () => Math.min(H - 6, Math.max(296, Math.round(floorLine) - 5));
function roofNear(canvas) {
  const L = Math.ceil(W / 2), front = roofLine();
  if (save.roof >= 4) firePit(-L + 20, front - 2);
  if (save.roof >= 6) lounge(L - 29, front - 2);
  if (save.roof >= 7) telescope(-22, front - 1);
  nightOver(canvas);
}
function firePit(x, y) {
  oval(x, y, 21, 4, "#3a222860");
  stamp("firepit", x, y, [-22, -22, 45, 26], (m) => {
    m.ball(0, -3, 18, 4, "#6f6a76");
    for (let i = 0; i < 9; i++) m.next().ball(-16 + i * 4, -5 + Math.sin((i / 8) * Math.PI) * 3, 3.6, 3.4, i % 2 ? "#9a94a2" : "#837d8c", { tilt: i });
    for (let i = 0; i < 9; i++) m.next().ball(-16 + i * 4, -10 + Math.sin((i / 8) * Math.PI) * 3, 3.4, 2.8, i % 2 ? "#837d8c" : "#a8a2b0", { tilt: i });
    m.next().ball(0, -12, 13, 3, "#3a2a30").next().limb(-8, -12, 1.8, 7, -14, 1.6, "#7a4a34").limb(8, -11, 1.8, -6, -15, 1.6, "#8f5a3c");
  });
}
function lounge(x, y) {
  const cloth = townCloth[save.place] || "#e88f6a";
  oval(x, y, 27, 4, "#3a222860");
  stamp("lounge" + save.place, x, y, [-28, -36, 57, 39], (m) => {
    // A rattan sofa with too many cushions
    m.slab(-23, -27, 47, 18, "#b98a5a", { corner: 5, round: 0.5 });
    for (let i = 0; i < 40; i++) m.dot(-21 + ((i * 7) % 43), -26 + ((i * 5) % 14), 2, 1, solid(i % 2 ? "#96693f" : "#d4a878"));
    m.next().slab(-20, -24, 20, 14, "#fff4e2", { corner: 4, round: 0.8 }).slab(1, -24, 20, 14, "#fff4e2", { corner: 4, round: 0.8 });
    m.next().slab(-15, -23, 11, 11, cloth, { corner: 3, round: 0.9 }).next().slab(7, -22, 11, 10, shade(cloth, 4), { corner: 3, round: 0.9 });
    m.next().slab(-24, -13, 49, 9, "#f6e6cc", { corner: 3, round: 0.7 }).next().slab(-25, -18, 7, 15, "#b98a5a", { corner: 3, round: 0.9 }).slab(19, -18, 7, 15, "#b98a5a", { corner: 3, round: 0.9 });
    m.next().slab(-23, -5, 47, 3, "#96693f", { corner: 0 });
    for (const k of [-20, 18]) m.next().limb(k, -3, 1.2, k, 1, 1, "#7a5230");
    // A blanket over one arm
    m.next().slab(15, -19, 10, 12, cloth, { corner: 1, round: 0.5 }).dot(15, -15, 10, 1, solid("#fff4e2")).dot(15, -11, 10, 1, solid("#fff4e2"));
  });
}
function telescope(x, y) {
  oval(x, y, 11, 3, "#3a222860");
  stamp("telescope", x, y, [-18, -42, 38, 45], (m) => {
    for (const k of [-8, 0, 8]) m.limb(0, -22, 1.2, k, k ? 0 : 1, 1, "#8a5f48");
    m.next().ball(0, -23, 3, 3, "#4a4458", { gloss: 1 }).next().limb(-9, -22, 2.6, 4, -29, 3.2, "#e9e4f0", { gloss: 1 }).next().limb(4, -29, 3.8, 11, -33, 4.2, "#c98a3c", { gloss: 1 }).next().limb(-10, -21, 1.8, -13, -19, 1.6, "#4a4458").dot(12, -36, 2, 4, solid("#a8e4ff"));
  });
}
// ---- What moves up there, in front of the baked part
function roofLive(s) {
  if (save.roof >= 1 && !calm) {
    const spots = roofBulbs ??= roofRopesQuiet(), n = Math.floor(s * 1.6);
    for (let i = 0; i < 3; i++) { const [x, y] = spots[(n * 7 + i * 11) % spots.length]; if ((s * 1.6) % 1 < 0.5) sparkle(x, y + 3, "#ffffff", 1); }
  }
}
let roofBulbs = null;
function roofRopesQuiet() {
  const before = c;
  c = document.createElement("canvas").getContext("2d");
  const spots = roofRopes();
  c = before;
  return spots;
}
function roofFire(s) {
  if (save.roof < 4) return;
  const x = -Math.ceil(W / 2) + 20, y = roofLine() - 16;
  glow(x, y - 4, 30 + Math.sin(s * 7) * 2, phase() === "day" ? "#ffb04a48" : "#ffa04a90");
  for (let i = 0; i < 7; i++) {
    const k = (s * 1.3 + i / 7) % 1, w = (1 - k) * (i % 2 ? 7 : 9);
    oval(x + Math.sin(s * 6 + i * 2.1) * 2.5 + ((i % 3) - 1) * 4, y - k * 15, Math.max(1, w * 0.6), Math.max(1, w * 0.8), k < 0.3 ? "#fff0a0" : k < 0.6 ? "#ffbe4a" : "#ff7a3c");
  }
  if (Math.floor(s * 20) % 9 === 0 && Math.random() < 0.2) add("spark", x + spread(5), y - 12, { vy: -22, vx: spread(5), life: 1.1, color: "#ffc86a" });
}
// ---- What answers to a tap up there
function touchRoof(x, y, say) {
  const L = W / 2, front = roofLine();
  if (save.roof >= 4 && within(x, y, -L, front - 34, 42, 36)) {
    for (let i = 0; i < 8; i++) add("spark", -L + 20 + spread(8), front - 18, { vy: -30 - Math.random() * 20, vx: spread(14), life: 0.9, color: i % 2 ? "#ffe08a" : "#ff9a4a" });
    return say("puff");
  }
  if (save.roof >= 6 && within(x, y, L - 57, front - 32, 57, 34)) return say("pat");
  if (save.roof >= 7 && within(x, y, -40, front - 40, 34, 40)) {
    const sky = phase() === "day";
    add(sky ? "bird" : "shoot", sky ? -L : 10 + Math.random() * 60, 44 + Math.random() * 40, sky ? { vx: 60, vy: spread(4), life: 3.4 } : { vx: -110, vy: 70, life: 0.8 });
    return gleam(-16, front - 38, 10, 10), say("glow");
  }
  if (save.roof >= 8 && within(x, y, -50, 60, 100, 26)) return gleam(-50, 62, 100, 24), say("glow");
  if (save.roof >= 1 && y < 70) {
    const near = (roofBulbs ??= roofRopesQuiet()).find(([a, b]) => Math.hypot(a - x, b - y) < 11);
    if (near) return add("halo", near[0], near[1] + 3, { life: 0.8, size: 24, color: "#ffe29a" }), say("glow");
  }
  if (save.roof >= 2 && y > 130 && y < 152) return flutter("petal", petalMix, x, y), say("rustle");
  if (within(x, y, -92, barTop - 27, 28, 28) && save.cafe >= 1) return sparks(-77, barTop - 30, 4), say("bell");
  if (within(x, y, pickup - 21, barTop + 10, 43, 16) || within(x, y, register - 21, barTop + 10, 43, 16)) return gleam(x < 0 ? pickup - 21 : register - 21, barTop + 12, 43, 14), say("knock");
  if (save.roof >= 5 && Math.abs(x) > L - 24 && y > 168 && y < 216) return flutter("leaf", leafMix, x, y), say("rustle");
  if (y < 170 && touchFar(x, y, say)) return true;
  if (y > 212) return dust(x, y, "#e8c8a4"), say("knock");
}
