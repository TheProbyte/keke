// The people and the dog, being themselves: Kade helping out, a dance at home, a film
// on the couch, who Lulu likes, what's on the chalkboard this month, and Eric's
// pictures on the wall. All of it happens by itself or on one tap.

// ---- Kade works a shift. It is a sales boost that wears an apron, so it's saved,
// ends on time and pays exactly like any other.
const shiftLength = 200;
let nextShift = 420e3 + Math.random() * 240e3,
  shiftSeen = 0;
const shiftLeft = () => (save.boosts.kade?.until || 0) - Date.now();
const onShift = () => shiftLeft() > 0;
const kadeApron = { apron: "#4a4458", apronTrim: "#ff9f9a" };
const shiftLines = [
  "How do I foam?", "I gave someone decaf. Run.", "Is it supposed to smoke?", "I’m basically a barista now.", "The machine beeped at me.",
  "I made one! It’s... brown.", "Which one is the milk?", "My boss is really cute.", "I pressed all the buttons.", "Juice break! Boss gets the first box.", "Who ordered a “warm”?",
];
// He's never in two places at once.
const kadeOut = () => ![...waiting, ...leaving].some((p) => p.id === 3) && specialGuest() !== 3;
function startShift() {
  boost("kade", 1.15 + perk("kade") * 0.1, shiftLength);
  shiftSeen = performance.now();
  kadeTalks(onDuty("bar").now ? onDuty("bar").now.name + "’s on break. I’ve got this." : "Reporting for duty!");
  persist();
}
function kadeTalks(text = shiftLines[Math.floor(Math.random() * shiftLines.length)]) {
  hush();
  staffTalk.kade = { text, until: performance.now() + readingTime(text) + 500 };
}
function runShifts() {
  const now = performance.now();
  if (onShift()) {
    if (!shiftSeen) shiftSeen = now;
    nextShift = now + shiftLeft() + (12 + Math.random() * 8) * 60e3;
    if (!home && !menu && !panel && !inRush() && now - lastChat > 30000 && !someoneTalks(now) && every("kadetalks", 42000)) {
      lastChat = now;
      kadeTalks();
    }
    return;
  }
  shiftSeen = 0;
  if (now < nextShift || home || menu || panel || pouring || latte || inRush()) return;
  if (!(save.visits[3] > 0) || !owned(1) || stat("cups") < 200 || !kadeOut()) return;
  startShift();
}
// Once Hunter works here, Kade covers his break: same spot, one comes up as the
// other goes down. The counter never gets any fuller.
const shiftSpot = () => (save.staff ? hunterX() : inside() ? 46 : -29);
const shiftUp = () => (onShift() ? Math.min(1, (performance.now() - shiftSeen) / 420, shiftLeft() / 420) : 0);
function kadeWorks(s, floor) {
  if (!onShift()) return;
  // Up from behind the counter, and down again at the end.
  const up = shiftUp(),
    f = Math.floor(s * 5) % 8,
    job = Math.floor(s / 5) % 4,
    a = (f / 8) * tau,
    talks = staffTalk.kade?.until > performance.now(),
    blink = s % 4.7 < 0.14;
  const pose = talks
    ? { ...idlePose(f / 8), eyes: "happy", mouth: f % 4 < 2 ? "open" : "smile", handR: [14, -24 - (f % 2)], handL: [-9, -14] }
    : job === 1
      ? // Shaking something that shouldn't be shaken
        { ...rest, eyes: "down", bob: f % 2, handL: [-3, -21 - (f % 2) * 3], handR: [4, -21 - (f % 2) * 3], tool: 1 }
      : job === 2
        ? // Scratching his head at it
          { ...idlePose(f / 8), turn: 0.3, eyes: "down", handR: [12, -33 - (f % 2)] }
        : job === 3
          ? { ...rest, turn: 0.15, eyes: "down", handL: [-4 + Math.sin(a) * 2, -18], handR: [5 + Math.sin(a) * 2, -18 + Math.cos(a)], tool: 2 }
          : idlePose(f / 8);
  if (blink && pose.eyes === "open") pose.eyes = "shut";
  litBy(0, () => stamp(["kadeshift", talks, job, f, blink].join(), shiftSpot(), floor + (1 - up * (2 - up)) * 46 + hopOf("kade"), [-28, -60, 56, 62], (m) =>
    figure(m, { ...lookOf(3), ...kadeApron }, {
      ...pose,
      after: (n, p, by) => {
        if (pose.tool === 1) n.next().slab(-3, by + p.handL[1] - 6, 8, 11, "#c3cdd8", { corner: 2, gloss: 1 }).dot(-3, by + p.handL[1] - 3, 8, 1, solid("#7d8898"));
        if (pose.tool === 2) cupInHand(n, 1, by - 15, "#8a4f38");
      },
    })));
}
function tapShift(x, y) {
  if (!onShift() || Math.abs(x - shiftSpot()) > 12 || y < barTop - 42 || y > barTop - 4) return;
  if (!(staffTalk.kade?.until > performance.now())) kadeTalks();
  nudge("kade");
  noticed(shiftSpot(), barTop - 22, 2);
  sfx.pop();
  return true;
}

// ---- A slow dance. Tap the record while he's home.
let danceAt = -1e9;
const danceLength = 11000;
const dancing = () => kadeHome && lampOn && performance.now() - danceAt < danceLength;
function startDance() {
  if (!kadeHome || !lampOn) return;
  if (!dancing()) {
    danceAt = performance.now();
    kadeSays = Math.random() < 0.5 ? { text: ["May I have this one?", "This is our song.", "Mind your toes.", "I practiced this. Twice."][Math.floor(Math.random() * 4)], until: danceAt + 2600 } : null;
  }
}
const danceSpot = () => [-4, 270];
function paintDance(s) {
  const [x, y] = danceSpot(),
    age = performance.now() - danceAt,
    // Up from the couch, and back to it at the end
    out = Math.min(1, age / 500, (danceLength - age) / 500),
    ease = out * out * (3 - 2 * out),
    a = (age / 2600) * tau,
    f = Math.floor((age / 2600) * 16) % 16,
    lean = Math.sin((f / 16) * tau),
    X = x + Math.sin(a) * 2.6,
    Y = y - (1 - ease) * 30 - Math.abs(Math.sin(a)) * 1.2,
    lift = Math.max(0, lean) * 1.8,
    drop = Math.max(0, -lean) * 1.8;
  oval(X, y + 1, 19, 3, "#1c141c55");
  // He holds her waist, she has her arms around his neck.
  litBy(X, () => stamp(["dancehim", f].join(), X + 10, Y, [-28, -62, 56, 66], (m) =>
    figure(m, { ...lookOf(3), offDuty: true }, { ...rest, turn: -0.62, eyes: "shut", tip: lean * 0.7 - 0.5, head: lean > 0 ? 1 : 0, footL: [-3, -lift, 0], footR: [4, -drop, 0], handL: [-11, -14], handR: [-10, -15] })));
  litBy(X, () => stamp(["danceher", save.apron, f].join(), X - 10, Y + 1, [-28, -62, 56, 66], (m) =>
    figure(m, { ...kekeLook(), offDuty: true }, { ...rest, turn: 0.62, eyes: "happy", tip: lean * 0.7 + 0.5, sway: -lean, head: lean < 0 ? 1 : 0, footL: [-4, -drop, 0], footR: [3, -lift, 0], handL: [11, -23], handR: [12, -24] })));
  if (every("danceheart", 1500)) hearts(X, Y - 54, 1);
  if (every("dancenote", 900)) add("note", (atFlat() ? -67 : furnitureSpot[11][0]) + spread(8), (atFlat() ? 312 : furnitureSpot[11][1]) - 24, { vx: -7 + spread(6), vy: -13, life: 1.5, color: ["#ffb3c0", "#ffe08a", "#a9dcff"][Math.floor(Math.random() * 3)] });
}

// ---- Movie night, about every other evening. We are where the screen is.
const movieLines = ["No spoilers. I mean it.", "You’re asleep, aren’t you?", "I’m not crying. It’s the popcorn.", "Wait, who is that guy?", "He was in that other thing!", "Lulu picked this one.", "Okay, one more. ONE.", "This is the good part."];
const movieNight = () => kadeHome && lampOn && !noteToday() && new Date().getHours() >= 18 && new Date().getHours() < 22 && Math.floor(chance(dayNumber(), 5) * 100) < 55;
const watching = () => home === true && movieNight() && !dancing();
function moviePose(his, f, s) {
  const munch = (s + (his ? 2.4 : 0)) % 5 < 1.1,
    base = { ...rest, sit: 1, footL: [-5.4, 4, 0], footR: [5.4, 4, 0], turn: his ? -0.12 : 0.12, head: f > 3 ? 1 : 0, handL: [-6, -10], handR: [6, -10] };
  // Everybody jumps at the same moment.
  if (s % 31 < 0.9) return { ...base, eyes: "open", mouth: "open", bob: -2, handL: [-8, -22], handR: [8, -22] };
  if (munch) base[his ? "handL" : "handR"] = [his ? -4 : 4, -22 + (f % 2)];
  return base;
}
function popcorn(x, y) {
  stamp("popcorn", x, y, [-9, -14, 19, 16], (m) => {
    for (const [a, b] of [[-3, -8], [2, -9], [5, -8], [-5, -7], [0, -10]]) m.ball(a, b, 2.4, 2.2, "#fff1c4");
    for (let i = 0; i < 7; i++) m.dot(-5 + ((i * 5) % 11), -10 + (i % 3), 1, 1, solid(i % 2 ? "#e9b95a" : "#ffffff"));
    m.next();
    for (let i = 0; i < 8; i++) m.slab(-6 + i * 0.3, -7 + i, 13 - i * 0.6, 1, "#fff6ea", { corner: 0, round: 0.7 });
    for (const k of [-5, -1, 3]) m.dot(k, -7, 2, 7, solid("#d9574f"));
  });
}
function screenLight(s) {
  const shot = Math.floor(s * 1.7 + Math.sin(s * 0.9) * 2),
    pick = Math.floor(chance(shot, 3) * 4),
    colour = ["#8fb8ff", "#b9a8ff", "#ffd9b0", "#9fe0ff"][pick],
    L = Math.ceil(W / 2);
  r(-L - 1, 0, W + 2, H, "#16163a6e");
  c.globalCompositeOperation = "lighter";
  c.globalAlpha = 0.75 + chance(shot, 8) * 0.25;
  glow(2, 268, 110, colour + "66");
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-over";
}
function tossPopcorn(x, y) {
  for (let i = 0; i < 6; i++) add("fleck", x + spread(5), y, { vx: spread(26), vy: -34 - Math.random() * 22, g: 120, life: 0.9, size: 2, color: i % 3 ? "#fff1c4" : "#ffffff" });
}

// ---- Lulu has favorites. She runs up to them and gets a pat. From somebody she
// doesn't know yet, she hides behind the chalkboard.
const lulusFriends = [3, 7, 6, 43];
const loved = (id) => lulusFriends.includes(id);
const strange = (person) => regulars[person.id]?.[8] !== 0 && !((save.visits[person.id] || 0) >= 5);
const pals = { who: null, at: 0, hide: 0, rest: 0 };
const patting = (person) => pals.who === person && pals.at > 0;
function luluCares(dt, s) {
  const now = performance.now(),
    first = waiting[0];
  if (inRush()) pals.who = null, (pals.hide = 0);
  // Somebody she loves has made it to the counter.
  if (!pals.who && first && loved(first.id) && !first.patted && !first.flowers && !hasNote(first.id) && !first.walking && !inRush() && !home && !menu && !raining()) {
    first.patted = true;
    Object.assign(pals, { who: first, at: 0, hide: 0 });
    Object.assign(lulu, { inBed: false, tired: false });
    if (first.readyAt) first.readyAt = Math.max(first.readyAt, now + 3000);
    if (first.orderUntil) first.orderUntil = Math.max(first.orderUntil, now + 3000);
  }
  if (pals.who) {
    const spot = [pals.who.x - (inside() ? 22 : 24), guestY() - 1];
    if (!waiting.includes(pals.who) || (pals.at && now - pals.at > 2300)) {
      pals.who = null;
      Object.assign(lulu, { mood: "walk", to: dogRange()[1] - 4 });
      return false;
    }
    if (!pals.at && trot(spot, dt * 74)) {
      pals.at = now;
      lulu.hop = 1;
      hearts(lulu.x + 4, lulu.y - 24, 3);
      if (!panel) sfx.pet();
    }
    if (pals.at) {
      lulu.face = 1;
      lulu.mood = "sit";
      lulu.glad = now + 200;
    }
    return true;
  }
  // A new face.
  const odd = !inside() && !home && !menu && !raining() && now > pals.rest && waiting.find((p) => strange(p) && p.x < 74);
  if (odd && !pals.hide) {
    pals.hide = now + 7000;
    pals.rest = now + 50000;
    Object.assign(lulu, { inBed: false, tired: false });
  }
  if (pals.hide > now && !inside()) {
    if (trot([-58, 235], dt * 62)) Object.assign(lulu, { mood: "sit", face: 1 });
    return true;
  }
  if (pals.hide) {
    pals.hide = 0;
    Object.assign(lulu, { mood: "walk", to: dogRange()[0] + 5 });
  }
  return false;
}
// True once she's there.
function trot([x, y], go) {
  const dx = x - lulu.x,
    dy = y - lulu.y,
    far = Math.hypot(dx, dy);
  if (far < 1) return true;
  const k = Math.min(1, go / far);
  lulu.x += dx * k;
  lulu.y += dy * k;
  if (Math.abs(dx) > 1) lulu.face = dx > 0 ? 1 : -1;
  lulu.mood = "walk";
  lulu.stride += Math.min(go, far) / 15;
  return far <= go;
}
// Only her ears and eyes show past the edge of the board.
const hiding = () => pals.hide > performance.now() && !inside() && lulu.x < -50;
// Bending down to her
function patPose(k) {
  const f = Math.floor(k * 8) % 8;
  return { ...rest, turn: -0.62, tip: -2.6, bob: 5, head: 3 + (f % 4 === 1 ? 1 : 0), eyes: "happy", mouth: "open", footL: [-3, 0, 0], footR: [6, 0, 0], handL: [-15 + Math.sin((f / 8) * tau) * 2, -11], handR: [5, -9] };
}

// ---- The drink of the month, chalked up outside. name, coffee, top, ice, what's on
// it, and what people say when they get one.
const monthly = [
  ["Cocoa Cloud", "#8a5a44", "#fff6ea", 0, "cream", ["A cloud. In a cup. In January.", "It has a hat made of cream!"]],
  ["Strawberry Rose", "#f08fa0", "#ffd9e0", 0, "petal", ["It’s pink. I need it.", "Tastes like a valentine."]],
  ["Honey Lavender", "#e3b766", "#b79be0", 0, "sprig", ["It smells like a garden!", "Spring in a cup, please."]],
  ["Lavender Latte", "#c9b2e6", "#9a7bd0", 0, "sprig", ["Purple coffee? Yes. Obviously.", "Lavender! I’m so relaxed already."]],
  ["Orange Blossom", "#f0a860", "#fff4dc", 0, "petal", ["Like sunshine, but caffeinated.", "Flowers on my coffee? Fancy."]],
  ["Peach Iced Tea", "#f0a04c", "#ffc79a", 1, "leaf", ["Peach tea. My whole summer.", "It’s June. Ice, please!"]],
  ["Watermelon Cooler", "#f2707c", "#7fc06a", 1, "leaf", ["Is that watermelon? In a cup?!", "Too hot for hot. That one."]],
  ["Mango Iced Tea", "#f6b83c", "#ffe08a", 1, "leaf", ["The mango one! Before it’s gone.", "I came for the ice. And mango."]],
  ["Apple Cider", "#c98a3c", "#c9573f", 0, "stick", ["Smells like a sweater feels.", "Cider season! Finally."]],
  ["Pumpkin Spice", "#e08a3a", "#fff1d8", 0, "cream", ["Yes, pumpkin. No, I’m not sorry.", "Is it fall? Then you know what."]],
  ["Maple Pecan", "#a8683f", "#e9c07a", 0, "stick", ["Maple! It’s breakfast and coffee.", "Cozy level: maple."]],
  ["Peppermint Mocha", "#7a4a3c", "#fff6f2", 0, "cane", ["Peppermint! It’s officially December.", "It’s like drinking a candy cane.", "Tastes like snow day."]],
];
const special = () => (settled() ? monthly[new Date().getMonth()] : null);
const monthlyNamed = (name) => monthly.find((m) => m[0] === name);
const specialOut = () => !!special() && unlocked("guests");
// A few guests in the line come for it. It's on top of what they'd pay anyway.
const wantsSpecial = (id) => specialOut() && id !== 1 && id !== 32 && id !== "critic" && id !== "santa" && Math.random() < (stat("specials") ? 0.22 : 0.6);
function topping(m, kind, color, x, y, big) {
  const s = big ? 1.6 : 1;
  if (kind === "cream") m.next().ball(x, y, 3.4 * s, 1.8 * s, "#fffaf0").ball(x + 0.4, y - 1.8 * s, 2 * s, 1.5 * s, "#fffaf0").dot(x - 2 * s, y - s, 1, 1, solid("#a8683f")).dot(x + s, y, 1, 1, solid("#a8683f"));
  else if (kind === "cane") {
    m.next().ball(x, y, 3.2 * s, 1.6 * s, "#fffaf0").next();
    const top = y - (big ? 9 : 6);
    for (let i = 0; i < y - top; i++) m.dot(x + 2 * s, top + i, big ? 2 : 1, 1, solid(i % 3 ? "#ffffff" : "#e2504a"));
    m.dot(x + 2 * s - 2, top - 1, big ? 4 : 3, 1, solid("#e2504a")).dot(x + 2 * s - 3, top, 1, big ? 2 : 1, solid("#ffffff"));
  } else if (kind === "sprig") for (let i = 0; i < 4; i++) m.dot(x + 1 + (i % 2), y - 1 - i * (big ? 2 : 1), big ? 2 : 1, big ? 2 : 1, solid(i % 2 ? "#cdb6ee" : "#8f6fc8"));
  else if (kind === "petal") for (const [a, b] of [[-2, 0], [1, -1], [2, 1]]) m.dot(x + a * s, y + b, big ? 2 : 1, 1, solid(color === "#ffd9e0" ? "#ff7f92" : "#ffffff"));
  else if (kind === "leaf") m.next().ball(x + 2 * s, y - s, 1.9 * s, 1.1 * s, "#6aa85a", { tilt: -0.5 });
  else m.next().limb(x - 1, y + 1, 0.8 * s, x + 3 * s, y - 5 * s, 0.7 * s, "#8a5a38");
}
// On the tray and in the wish bubble
function monthlyCup(m, [, coffee, top, ice, kind]) {
  if (ice) {
    m.limb(2, -14, 0.8, 5, -22, 0.8, "#ff8f86").next().slab(-6, -15, 13, 15, "#e4f4f6", { corner: 2, gloss: 1 }).next().slab(-5, -12, 11, 11, coffee, { corner: 1 });
    m.dot(-5, -12, 11, 2, solid(top)).dot(-3, -9, 3, 3, solid("#fff8ea")).dot(2, -7, 3, 3, solid("#fff1d8")).dot(-4, -14, 1, 11, glint);
    return topping(m, kind, top, -1, -14, true);
  }
  m.slab(-6, -13, 13, 14, "#fff6e6", { corner: 1, round: 0.8 }).next().slab(-6, -9, 13, 6, coffee, { corner: 0, round: 0.8 }).dot(-6, -9, 13, 1, solid(top)).dot(-6, -4, 13, 1, solid(top)).next().ball(0, -13, 6.4, 1.8, coffee);
  topping(m, kind, top, 0, -14, true);
}
// The size people carry
function monthlySmall(m, x, y, [, coffee, top, ice, kind]) {
  m.next().slab(x - 3, y - 7, 7, 8, ice ? "#e4f4f6" : "#fff6e6", { corner: 1, round: 0.8 }).dot(x - 3, y - 5, 7, ice ? 5 : 3, solid(coffee)).dot(x - 3, y - 5, 7, 1, solid(top));
  if (ice) m.dot(x + 1, y - 11, 1, 5, solid("#ff8f86"));
  topping(m, kind, top, x, y - 7, false);
}

// ---- Eric's pictures in the frame at home. It goes through them slowly until she
// picks one, there or in the album.
const frameHole = [-10, -16, 21, 13];
const framed = () => {
  if (!save.photos.length) return null;
  const mine = save.photos.find((p) => p.at === save.frame);
  if (mine) return mine;
  // The first picture is always the one it came with.
  const turn = Math.floor(performance.now() / 45000) % (save.photos.length + 1);
  return turn ? save.photos.at(-turn) : null;
};
const developed = new Map();
// Loading a picture takes a moment; until then the old one hangs there.
function photoImage(photo) {
  if (!developed.has(photo.at)) {
    if (developed.size > 45) developed.clear();
    const img = new Image();
    img.src = photoPicture(photo);
    developed.set(photo.at, img);
  }
  const img = developed.get(photo.at);
  return img.complete && img.naturalWidth ? img : null;
}
const frameNudge = { at: -1e9 };
function paintFrame() {
  if (atFlat() || !has(17)) return;
  const photo = framed(),
    img = photo && photoImage(photo);
  if (!img) return;
  const [x, y] = furnitureSpot[17],
    [l, t, w, h] = frameHole;
  c.save();
  c.translate(snap(x), snap(y));
  // A new one turns to face you.
  const wide = Math.min(1, (performance.now() - frameNudge.at) / 240);
  if (wide < 1) r(l, t, w, h, "#fff6e6");
  c.scale(Math.max(0.05, wide * (2 - wide)), 1);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.drawImage(img, 5, 26, 86, 53, l, t, w, h);
  c.imageSmoothingEnabled = false;
  if (!lampOn) r(l, t, w, h, "#201c4a99");
  else if (watching()) r(l, t, w, h, "#16163a55");
  r(l, t, w, 1, "#5a3f3440");
  c.restore();
}
// Next picture, and it stays.
function nextFrame() {
  const list = [...save.photos].reverse(),
    at = list.indexOf(framed());
  if (!list.length) return;
  save.frame = list[(at + 1) % list.length].at;
  frameNudge.at = performance.now();
  persist();
}
function pickPhoto(photo) {
  save.frame = save.frame === photo.at ? 0 : photo.at;
  persist();
}
// At the big moments Eric gets the three of them together.
const familyDue = () => Math.max(0, Math.floor(Math.log10(Math.max(1, stat("cups"))) - 2)) + Math.max(0, save.towns.length - 1) + (stat("opened") ? 1 : 0);
let familyAt = 60000;
function familyPhoto() {
  if (!(save.visits[26] > 0) || !(save.visits[3] > 0)) return;
  const due = familyDue();
  if (stat("family") >= due || performance.now() < familyAt || home || menu || panel || inRush() || pouring || latte || someoneTalks(performance.now()) || !$("#wipe").hidden) return;
  familyAt = performance.now() + 180000;
  // Someone who is far along gets one for all of it, not ten in a row.
  save.stats.family = due;
  keepPhoto({ at: Date.now(), who: [3], place: save.place, open: save.open, sky: phase(), text: Math.floor(Math.random() * captions.length), lulu: 1 });
  notice(has(17) ? "Eric took one of all three of you. It’s on your wall." : "Eric took one of all three of you. It’s in Photos.");
  if (save.frame) save.frame = save.photos.at(-1).at;
  persist();
}
function keepPhoto(photo) {
  save.photos.push(photo);
  // The favorite and the family ones are never the ones to go.
  while (save.photos.length > 40) {
    const old = save.photos.findIndex((p) => !p.lulu && p.at !== save.frame);
    save.photos.splice(Math.max(0, old), 1);
  }
  flashAt = performance.now();
  sfx.shutter();
}
