// The bus and the page it's on: what's painted once, what moves, and who comes by. The
// places are in stops.js, the machines in roadgear.js and the sums in road.js.
const atRoad = () => home === "road";
const roadTop = 200, busRoof = 146, busFloor = 236;
const roadStop = () => save.road.stops[save.road.at];
const roadLook = (i = save.road.at) => (i < 8 ? i : stopOf(i).look);
const roadKey = () => (save.road.open ? [save.road.at, stopNumber(save.road.at), roadStop().t, save.road.bus, save.road.paint].join("/") : "");
const busTone = () => (save.road.bus ? busColors[save.road.paint][1] : "#b9a890");

// ---- The bus, side on. Every part you add stays.
function paintBus() {
  const tone = busTone(), has = (n) => save.road.bus > n, night = phase() === "night",
    // How far each row reaches: round at the back, sloping at the front
    left = (y) => { const j = y - busRoof; return Math.round(-78 + (j < 15 ? 15 - Math.sqrt(225 - (15 - j) ** 2) : 0) + (y > 222 ? (y - 222) * 0.5 : 0)); },
    right = (y) => { const j = y - busRoof; return Math.round(79 - (j < 12 ? 12 - Math.sqrt(144 - (12 - j) ** 2) : 0) - Math.max(0, 40 - j) * 0.17 + (y > 222 ? (222 - y) * 0.5 : 0)); };
  for (let i = 0; i < 9; i++) r(-82 + i, busFloor - 3 + i, 168 - i * 2, 1, "#1f142c" + hex2(96 - i * 9));
  r(-70, 222, 142, 9, "#33283a");
  if (has(4)) {
    // The rack, with everything they couldn't leave behind
    for (const x of [-64, -42, -20]) r(x, 138, 2, 9, "#8a90a0");
    if (has(7)) for (const [y, a] of [[121, "#ff9a6a"], [116, "#6fc4dc"]]) stamp("surf" + a, -41, y, [-34, -5, 69, 10], (m) => m.ball(0, 0, 31, 3.2, a, { gloss: 1 }).dot(-22, 0, 44, 1, solid("#fff4e0")).next().limb(24, 1, 1.4, 27, 4, 0.8, "#4a4458"));
    for (const [x, w, h, a] of [[-63, 19, 13, "#a8683f"], [-43, 14, 10, "#c9584a"], [-28, 12, 15, "#6f9a7a"]]) stamp("case" + a, x, 137, [-2, -h - 6, w + 5, h + 8], (m) => m.slab(w / 2 - 3, -h - 3, 7, 4, "#5a3a2c", { corner: 1 }).next().slab(0, -h, w, h, a, { corner: 2, gloss: 1 }).dot(3, -h, 2, h, solid(shade(a, 1))).dot(w - 5, -h, 2, h, solid(shade(a, 1))));
    r(-66, 137, 52, 2, "#c9ced8"), r(-66, 139, 52, 1, "#7a8090");
  }
  if (has(10)) {
    box(-10, 135, 30, 9, "#a8683f", "#5a3a2c"), r(-9, 136, 28, 1, "#c98f58");
    stamp("roofgarden", 5, 136, [-17, -22, 35, 24], (m) => { for (let i = 0; i < 15; i++) m.ball(-13 + ((i * 7) % 27), -4 - ((i * 5) % 11), 3.6, 3.2, leafy[i % 3], { tilt: i }); for (const [x, y] of [[-9, -7], [-1, -11], [7, -6], [11, -10], [-4, -4]]) m.next().ball(x, y, 2.2, 2.1, "#e2443c", { gloss: 1 }); });
  }
  if (has(9)) stamp("gramophone", 31, 145, [-12, -32, 26, 34], (m) => m.slab(-8, -8, 17, 8, "#8a5232", { corner: 1, gloss: 1 }).next().ball(0, -9, 7, 1.8, "#2f2a36").next().limb(5, -9, 1.2, 4, -17, 1.2, brassy).next().ball(0, -22, 9.4, 7.4, "#f2bd3a", { gloss: 1, tilt: -0.5 }).next().ball(-1.5, -23, 6.4, 4.8, "#8a5a24", { tilt: -0.5 }));
  if (has(8)) stamp("lookout", 57, 146, [-14, -10, 29, 13], (m) => m.ball(0, -3, 12, 4.4, "#d8584a", { gloss: 1 }).next().ball(0, -5, 9, 2.4, "#ff9a88"));
  // The body
  for (let y = busRoof; y < 230; y++) {
    const a = left(y), b = right(y), low = y >= 206, base = low ? tone : "#fff4e2",
      v = low ? (y > 222 ? 1 : y > 217 ? 2 : 3) : y < busRoof + 3 ? 5 : y > 199 ? 2 : 3;
    r(a - 1, y, b - a + 3, 1, shade(tone, 0));
    r(a, y, b - a + 1, 1, shade(base, v));
    r(a, y, 2, 1, shade(base, Math.max(1, v - 1))), r(b - 3, y, 4, 1, shade(base, Math.max(1, v - 1)));
  }
  r(left(busRoof), busRoof - 1, right(busRoof) - left(busRoof) + 1, 1, shade(tone, 0));
  r(left(204), 203, right(204) - left(204) + 1, 3, "#cfd6de"), r(left(204), 203, right(204) - left(204) + 1, 1, "#ffffff");
  r(left(210) + 3, 208, 148, 1, shade(tone, 5));
  if (!save.road.bus) for (const [x, y, w] of [[-66, 212, 13], [58, 210, 9], [22, 217, 11], [-20, 219, 7], [-73, 178, 5]]) oval(x, y, w / 2, 2, "#a87a5c"), oval(x + 1, y, w / 3, 1, "#8f6048");
  // Side windows, and the sun on them
  for (const [x, w] of [[-72, 14], [57, 13]]) {
    box(x - 1, 158, w + 2, 26, night ? "#ffd98a" : "#8fc0d4", "#4a3f4c");
    for (let i = 0; i < 12; i++) r(x + Math.max(0, 7 - i), 159 + i, Math.min(5, w - Math.max(0, 7 - i)), 1, night ? "#ffe9b4" : "#c4e4ee");
    if (has(2)) for (const s of [0, 1]) for (let j = 0; j < 24; j++) { const c_ = 5 - Math.round(Math.sin((j / 24) * 3) * 2); r(s ? x + w - c_ : x, 159 + j, c_, 1, (j + s) % 6 < 3 ? "#ff9a88" : "#ffc4b8"); }
    if (has(6)) { box(x - 2, 188, w + 4, 7, "#a8683f", "#5a3a2c"); stamp("busflowers", x + w / 2, 190, [-10, -10, 21, 12], (m) => { for (let i = 0; i < 9; i++) m.ball(-7 + ((i * 5) % 15), -2 - ((i * 3) % 4), 2.4, 2.2, leafy[i % 3]); for (let i = 0; i < 6; i++) bloom(m, -7 + i * 2.9, -4 - (i % 3) * 2, ["#ff8fa8", "#ffce65", "#ffffff"][i % 3], 0.7); }); }
  }
  // The badge is a heart, the light works most days
  oval(-65, 215, 6, 6, "#fff4e2"), r(-68, 213, 3, 2, "#e4586a"), r(-64, 213, 3, 2, "#e4586a"), r(-68, 215, 7, 1, "#e4586a"), r(-67, 216, 5, 1, "#e4586a"), r(-66, 217, 3, 1, "#e4586a"), r(-65, 218, 1, 1, "#e4586a");
  oval(73, 212, 4, 4, "#c9ced8"), oval(73, 212, 3, 3, "#fff6c4");
  r(-81, 224, 9, 4, "#cfd6de"), r(74, 224, 10, 4, "#cfd6de"), r(-81, 224, 9, 1, "#ffffff"), r(74, 224, 10, 1, "#ffffff");
  // The hatch, with a wooden room inside
  box(-54, 151, 108, 52, "#6a4636", "#4a3038");
  for (let x = -53; x < 53; x += 7) r(x, 152, 1, 48, "#5a3a2e"), r(x + 1, 152, 1, 48, "#7a5442");
  for (let i = 0; i < 9; i++) r(-53, 152 + i, 106, 1, "#2a1a20" + hex2(150 - i * 16));
  r(-52, 169, 104, 2, "#c98f58"), r(-52, 171, 104, 1, "#4a2f28");
  for (let i = 0; i < 9; i++) { const x = -48 + i * 12; if (Math.abs(x) > 14) stamp("buscup" + (i % 4), x, 168, [-5, -9, 11, 11], (m) => m.slab(-3, -6, 6, 6, ["#fff6e6", "#ff9a88", "#8fc4b0", "#ffd76a"][i % 4], { corner: 1, gloss: 1 }).dot(3, -4, 2, 1, solid("#d8c8b8"))); }
  glow(0, 170, 52, "#ffc87a80");
  if (has(1)) {
    for (let y = 0; y < 13; y++) for (let x = -58 - y * 0.35; x < 58 + y * 0.35; x++) { const stripe = Math.floor((x + 700) / 9) % 2; r(x, 144 + y, 1, 1, shade(stripe ? "#fff4e4" : tone, y < 2 ? 5 : y > 10 ? 2 : 3)); if (y === 12 && (x + 700) % 9 > 1 && (x + 700) % 9 < 8) r(x, 157, 1, 2, shade(stripe ? "#fff4e4" : tone, 2)); }
    r(-58, 143, 117, 1, shade(tone, 0));
  }
  if (has(3)) {
    for (let x = -70; x < 70; x += 9) r(x, 145 + Math.abs(((x + 70) % 18) - 9) * 0.3, 9, 1, "#4a3f4c"), r(x + 3, 147, 3, 3, ["#ffe08a", "#ff9ac0", "#8fe0d0"][((x + 70) / 9) % 3]);
    lights.push(() => { for (let x = -70; x < 70; x += 9) { const tone_ = ["#ffe08a", "#ff9ac0", "#8fe0d0"][((x + 70) / 9) % 3]; glow(x + 4, 148, 8, tone_ + "b0"), r(x + 3, 147, 3, 3, "#fffbe0"); } });
  }
  // Wheels
  for (const x of [-52, 52]) {
    for (let j = 0; j < 12; j++) { const w = Math.round(Math.sqrt(Math.max(0, 15.5 ** 2 - (13 - j) ** 2))); r(x - w, 217 + j - 2, w * 2 + 1, 1, "#33283a"); }
    stamp(["buswheel", has(11)].join(), x, 227, [-12, -12, 25, 25], (m) => { m.ball(0, 0, 10.6, 10.6, "#3a3244").next().ball(0, 0, 6.6, 6.6, has(11) ? "#f2bd3a" : "#dfe4ea", { gloss: 1 }).next().ball(0, 0, 3, 3, has(11) ? "#ffe08a" : "#fff4e2", { gloss: 1 }); if (has(11)) for (let i = 0; i < 6; i++) m.dot(Math.cos(i * 1.047) * 5, Math.sin(i * 1.047) * 5, 1, 1, solid("#fffbe0")); });
  }
  lettering("ORIGIN", 0, 211, save.road.bus ? "#fff6e0" : "#8a7460", save.road.bus ? shade(tone, 1) : "#d4c4ac");
  if (has(5)) { r(27, 205, 1, 5, "#4a3038"), r(43, 205, 1, 5, "#4a3038"), box(24, 209, 23, 15, "#34403e", "#a8683f"); lettering("♥", 35, 213, "#ff9aa8"); r(27, 212, 4, 1, "#fff4d8"), r(27, 215, 3, 1, "#fff4d8"), r(41, 212, 3, 1, "#fff4d8"), r(40, 215, 4, 1, "#fff4d8"); }
}
// The sill in front of the machines, drawn again each time so they stand behind it
function hatchSill() {
  r(-58, roadTop, 117, 1, "#f0c890"), r(-58, roadTop + 1, 117, 2, "#c98f58"), r(-58, roadTop + 3, 117, 2, "#8a5a3c"), r(-59, roadTop + 5, 119, 1, "#2a1a2050");
}
function roadRoom(canvas) {
  const night = phase() === "night", dusk = phase() === "dusk", stop = stopOf(), look = roadLook(), t = roadStop().t;
  lights = [], panes = [], planting = "";
  const nightly = () => (night && look !== 3 && look !== 6 && nightfall(c), lights.forEach((light) => light()), (lights = []));
  roadScenes[look].back(night, dusk, t);
  nightly();
  if (stop.hue) {
    // Same land, other colors
    const copy = document.createElement("canvas");
    copy.width = W, copy.height = H;
    copy.getContext("2d").drawImage(canvas, 0, 0);
    c.save(), c.setTransform(1, 0, 0, 1, 0, 0), (c.filter = "hue-rotate(" + stop.hue + "deg)"), c.drawImage(copy, 0, 0), c.restore();
  }
  // A light haze keeps the bus in front.
  if (!night) for (let y = 110; y < 206; y += 2) r(-W, y, W * 2, 2, (dusk ? "#ffd0b0" : "#f0f4ee") + hex2(Math.round(((y - 110) / 96) * 80)));
  paintBus();
  roadScenes[look].fore(night, dusk, t);
  if (night) c.globalAlpha = look === 3 || look === 6 ? 0.14 : 0.3, r(-W, 0, W * 2, H, "#2a2460"), c.globalAlpha = 1, glow(0, 176, 62, "#ffcf7a90"), glow(0, 262, 70, "#ffcf7a38");
  lights.forEach((light) => light()), (lights = []);
}

// ---- Who's here. One local at every stop, whoever is in charge, and people passing by.
const locals3 = {
  moss: { name: "Moss", look: { hair: "#6a8f4a", skin: "#f0c8a0", top: "#5a7a4a", trim: "#e8d8a0", pants: "#6a4a3a", shoes: "#4a3430", style: "bigbeard", outfit: "coat", tall: -7, blush: "#f09a80" }, says: ["That one’s two hundred years old. Say hi to it.", "Don’t lick the blue ones.", "I live in the red one. No, the other red one.", "The fireflies like your music.", "Quiet, isn’t it? That’s the good part."] },
  roxie: { name: "Roxie", look: { hair: "#d8483c", skin: "#ffd6b8", top: "#7ad0c4", trim: "#ffffff", pants: "#3a4a7a", shoes: "#ffffff", style: "bob", outfit: "polo", lashes: true, blush: "#ff8f7a" }, says: ["Popcorn’s free if you laugh at the right spot.", "I’ve seen this one forty times. She gets the cookie.", "Headlights off, please. Hearts on.", "Two shakes, one straw. Romantic.", "I roll everywhere. Even up."] },
  pip: { name: "Pip", look: { hair: "#3f6a8a", skin: "#d99a6c", top: "#f2a03c", trim: "#ffe08a", pants: "#2f4a68", shoes: "#2a3a50", style: "short", outfit: "tee", extra: "helmet", slim: 0.4, tall: -2, blush: "#e8806c" }, says: ["Glub. Sorry. Hi.", "The whale’s name is Dave. He’s shy.", "Everything tastes a little salty here.", "Bubbles go up. That’s all I know.", "I dropped my keys in 2009."] },
  mei: { name: "Mei", look: { hair: "#241f2a", skin: "#f2c49a", top: "#d8483c", trim: "#ffd76a", pants: "#3a3450", shoes: "#2f2a3a", style: "buns", outfit: "robe", lashes: true, blush: "#f08f78" }, says: ["Eat first. Talk after.", "The cat waves at everybody. You’re still special.", "Rain’s good for business. Everyone huddles.", "Try the dumplings. Then try them again.", "Closed? We’ve never been closed."] },
  dizzy: { name: "Dizzy", look: { hair: "#8a5fd0", skin: "#a86a44", top: "#2f2a3a", trim: "#ffe45e", pants: "#4a5a94", shoes: "#ffffff", style: "curly", outfit: "hoodie", neckphones: true, blush: "#a86144" }, says: ["This hill’s side B.", "Shhh. Drop’s coming.", "I sampled your grinder. It’s a banger.", "One more song. I always say that.", "The valley hums in G."] },
  bea: { name: "Bea", look: { hair: "#e8c46a", skin: "#ffd9bc", top: "#fff4e0", trim: "#f2b134", pants: "#7a94b8", shoes: "#8a5f3c", style: "braids", outfit: "tee", extra: "straw", lashes: true, blush: "#ff9d8c" }, says: ["The bees voted. You can stay.", "They all turn to look at you. The flowers, I mean.", "Honey never goes bad. Neither do naps.", "I name every one. That’s Doug. That’s also Doug.", "Best light’s right before supper."] },
  nod: { name: "Nod", look: { hair: "#f4f0fa", skin: "#e8c4d8", top: "#b8c8f4", trim: "#ffffff", pants: "#b8c8f4", shoes: "#ffc4dc", style: "curls", outfit: "robe", blush: "#f0a0b8", tall: -3 }, says: ["You’re not late. There’s no late here.", "Four hundred and twelve. Hey, you made me lose count.", "The moon snores. We don’t bring it up.", "Is this your dream or mine?", "Mind the clouds. They’re freshly fluffed."] },
  goldie: { name: "Goldie", look: { hair: "#e6b64c", skin: "#c98a5c", top: "#4a6fa8", trim: "#ffd76a", pants: "#3a4a6a", shoes: "#3a2f3a", style: "wavy", outfit: "polo", cap: ["#4a6fa8", "#38568a", "#ffd76a"], lashes: true, blush: "#d9705c" }, says: ["Mail for Origin. It’s all thank-yous.", "I remember when it was one little tent.", "Whole street smells like you now.", "The church bell’s set to coffee time.", "Everybody’s been asking when you’d be back."] },
};
const farFolk = Object.keys(locals3);
const roadLocal = () => stopOf().folk || farFolk[(stopOf().far * 5) % 8];
const roadSays = { who: "", text: "", until: 0 };
const localSpot = [66, 262], bossSpot = [-57, 262];
const roadVisits = [{ id: -1, wait: 1 }, { id: -1, wait: 6 }];
// Everybody on this page right now
const roadFolk = () => (save.road.open ? [roadStop().boss, ...roadVisits.map((v) => v.id)].filter((id) => id >= 0) : []);
const roadDog = () => (save.road.bus > 8 ? [57, 142] : [-4, 300]);
function roadLocalPerson(s) {
  const id = roadLocal(), who = locals3[id], f = Math.floor(s * 5) % 8, blink = (s + 1) % 4.1 < 0.14, cheer = performance.now() - (roadSays.cheer?.[id] ?? -1e9) < 700,
    [x, y] = localSpot, k = Math.min(7, Math.floor(((performance.now() - (roadSays.cheer?.[id] ?? -1e9)) / 700) * 8)),
    pose = cheer ? { ...rest, eyes: "happy", mouth: "open", bob: k < 2 ? 1 : 0, handL: [-13, -26], handR: [13, -31] } : { ...idlePose(f / 8), turn: -0.35, eyes: blink ? "shut" : "open" };
  sunShadow(x, y, 20, 14);
  litBy(x, () => stamp(["folk", id, cheer ? "c" + (k < 2) : "i" + f, blink].join(), x, y - (cheer ? Math.round(Math.sin((k / 7) * Math.PI) * 6) : 0), [-26, -68, 52, 72], (m) => figure(m, who.look, pose)));
  if (who.look.extra === "helmet") visor(x, y - 36);
}
function roadVisitor(v, spot, s, dt) {
  const edge = W / 2 + 20, y = v.y;
  if (v.id < 0) {
    if ((v.wait -= dt) > 0 || slide) return;
    const free = Object.keys(save.visits).map(Number).filter((id) => !retired(id) && ![3, 42].includes(id) && id !== driving() && couples[id] === undefined && !kidsOf(id).length && ![...waiting, ...leaving].some((p) => p.id === id) && !browser().includes(id) && !roadFolk().includes(id));
    if (!free.length) return void (v.wait = 5);
    return void Object.assign(v, { id: free[Math.floor(Math.random() * free.length)], x: Math.random() < 0.5 ? edge : -edge, y: 272 + spot * 0.12, step: 0, wait: 5 + Math.random() * 5, out: false, greeted: false, cheer: -1e9, way: Math.random() < 0.5 ? 1 : -1 });
  }
  const goal = v.out ? v.way * edge : spot, d = goal - v.x, go = Math.min(Math.abs(d), dt * 26), more = { seconds: s, holding: v.out ? "Black Coffee" : null };
  if (cheering(v)) return guest(v.id, v.x, y, "happy", Math.max(0, performance.now() - v.cheer) / 700, more);
  if (go > 0.01) return void ((v.x += Math.sign(d) * go), (v.step += go / 26), guest(v.id, v.x, y, "walk", v.step, { ...more, way: Math.sign(d) }));
  if (v.out) return void Object.assign(v, { id: -1, wait: 3 + Math.random() * 7 });
  guest(v.id, v.x, y, (v.wait -= dt) > 2 ? "idle" : "order", s, { seconds: s });
  if (v.wait > 0) return;
  v.out = true;
  if (!slide && !panel) hearts(v.x, y - 54, 3), coinStream([v.x, y - 40], "#till", 3, "coin", true);
}

// ---- Everything that moves
const roadPulse = { at: -1e9, combo: 0, pour: 0 };
function paintRoad(s, dt) {
  const now = performance.now(), i = save.road.at, stop = stopOf(), here = roadStop(), scene_ = roadScenes[roadLook()], [first, second] = stopArts(i);
  scene_.live(s, roadPartyOn(), here.t);
  // The scenery moves behind the bus, so the bus goes over it again.
  c.drawImage(busSheet(), -Math.floor(W / 2), 0);
  c.save(), c.beginPath(), c.rect(-53, 144, 106, roadTop - 143), c.clip();
  barista(0, s, roadTop + 9);
  c.restore();
  // Small set-up for her pouring
  stamp("roadcone", -21, roadTop, [-8, -18, 17, 20], (m) => { for (let k = 0; k < 6; k++) m.slab(-5 + k * 0.6, -16 + k, 11 - k * 1.2, 1, "#fff6e6", { corner: 0, level: k < 2 ? 4 : 3 }); m.next().ball(0, -4, 4.6, 4.6, glassy, { gloss: 1 }).next().ball(0, -2.6, 3.6, 2.6, "#7a4531"); });
  if (now - roadPulse.at < 600) for (let j = 0; j < 9; j++) flake(-21 + Math.sin(j + s * 20) * 0.3, roadTop - 25 + j, 1, 1, j % 3 ? "#8fd0ea" : "#d8f4ff");
  for (const [k, art_, x] of [[0, first, -40], [1, second, 31]]) {
    const lv = here.lv[k];
    if (!lv) continue;
    const hop = Math.max(0, 1 - (now - (roadPulse["up" + k] || -1e9)) / 240);
    setDown(x, roadTop, 28);
    c.save(), c.beginPath(), c.rect(-54, art_ === 15 ? 60 : 146, 108, 60 + (art_ === 15 ? 90 : 0)), c.clip();
    roadMachine(art_, lv, x, roadTop - Math.round(hop * 3), Math.floor(s * (5 + Math.min(4, lv / 30)) + k * 3) % 8);
    c.restore();
    if (art_ !== 13 && art_ !== 7) wisp(x + (k ? 8 : -6), roadTop - 40, s + k * 2, 12);
  }
  if (!here.lv[1]) stamp("coveredup", 31, roadTop, [-16, -30, 33, 32], (m) => { m.ball(0, -14, 13, 14, "#e8dcc8", { floor: 0 }).slab(-13, -14, 27, 14, "#e8dcc8", { corner: 1, round: 0.8 }); for (const x of [-8, 0, 7]) m.dot(x, -10, 1, 9, solid("#c9b8a0")); m.next().dot(-1, -17, 3, 1, solid("#a08a78")).dot(1, -16, 1, 2, solid("#a08a78")).dot(0, -14, 1, 1, solid("#a08a78")).dot(0, -12, 1, 1, solid("#a08a78")); });
  hatchSill();
  if (save.road.bus > 9) for (let k = 0; k < 2; k++) { const q = (s * 0.3 + k / 2) % 1; c.globalAlpha = Math.sin(q * Math.PI); flake(26 - q * 12, 118 - q * 22, 2, 2, "#fff4c4"), flake(28 - q * 12, 113 - q * 22, 1, 6, "#fff4c4"); c.globalAlpha = 1; }
  roadLocalPerson(s);
  if (here.boss >= 0) guest(here.boss, ...bossSpot, now - (roadSays.boss || -1e9) < 700 ? "happy" : "idle", now - (roadSays.boss || -1e9) < 700 ? (now - roadSays.boss) / 700 : s, { seconds: s }), bossApron();
  roadVisitor(roadVisits[0], 18, s, dt), roadVisitor(roadVisits[1], -22, s, dt);
  const spot = roadDog();
  if (running(spot, dt)) dog(chase.x, chase.y, s, lulu.face, "walk", lulu.stride);
  else dog(...spot, s, s % 14 < 7 ? 1 : -1, "sit");
  if (stop.weather) roadWeather(stop.weather, s);
  paintDrifter(now, s);
  if (roadSays.until > now) roadSays.who === "local" ? talkBubble(localSpot[0], localSpot[1] - 56, roadSays.text) : talkBubble(bossSpot[0], bossSpot[1] - 58, roadSays.text);
  if (now - roadPulse.at > 500) roadPulse.combo = 0;
}
// Only the bus and what's in front of it, cut out of the painted layer
let busCut = { key: "", canvas: null };
function busSheet() {
  const key = layers.seen;
  if (busCut.key === key && busCut.of === layers.back) return busCut.canvas;
  const canvas = document.createElement("canvas"), before = c;
  canvas.width = W, canvas.height = H;
  const g = canvas.getContext("2d");
  c = g, g.translate(Math.floor(W / 2), 0), (lights = []), paintBus(), (lights = []);
  g.setTransform(1, 0, 0, 1, 0, 0), (g.globalCompositeOperation = "source-in"), g.drawImage(layers.back, 0, 0);
  c = before;
  return (busCut = { key, canvas, of: layers.back }).canvas;
}
// A name tag, so you know who's in charge
function bossApron() {
  const [x, y] = bossSpot;
  r(x + 3, y - 25, 6, 4, "#fffaf0"), r(x + 4, y - 24, 4, 1, "#d8584a");
}
