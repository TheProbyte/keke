// The van: somebody takes it out, it comes back with things they found along the way, and
// the best of those stand on the shelf in the shop. Counting happens in economy.js.
const vanFolk = () => Object.keys(save.visits).map(Number).filter((id) => !retired(id) && id !== 3 && id !== 42 && heartsOf(id) >= 1 && ![...waiting, ...leaving].some((p) => p.id === id) && !browser().includes(id));
const driving = () => (vanOut() ? save.trip.who : -1);
let vanSeen = false,
  vanRide = null;
function leaveInVan(k) {
  const folk = vanFolk(),
    who = folk.length ? folk[Math.floor(Math.random() * folk.length)] : 0;
  if (!sendVan(k, who)) return sfx.no();
  vanSeen = false;
  vanRide = { from: performance.now(), way: 1 };
  sfx.travel();
  buzz([10, 30, 10]);
  notice(nameOf(who) + " takes the van. Back in " + spell(vanTrips[k][1]), portrait(who));
  persist();
  hudNow();
  reopen();
}
const spell = (minutes) => (minutes < 60 ? Math.max(1, Math.ceil(minutes)) + " min" : Math.floor(minutes / 60) + "h" + (Math.ceil(minutes % 60) ? " " + Math.ceil(minutes % 60) + "m" : ""));
function watchVan(now) {
  if (!vanBack() || vanSeen || menu || panel || home) return;
  vanSeen = true;
  vanRide = { from: now, way: -1 };
  notice(nameOf(save.trip.who) + " is back with the van! Look in Travel", portrait(save.trip.who));
}
// It drives past, nearer than everybody, as it leaves and when it's back.
function paintVan(s, now = performance.now()) {
  if (!vanRide) return;
  const k = (now - vanRide.from) / 4200;
  if (k > 1) return void (vanRide = null);
  const x = vanRide.way * (k * (W + 90) - W / 2 - 45),
    f = Math.floor(s * 8) % 2,
    y = Math.min(290, Math.round(floorLine) - 15);
  oval(x, y + 1, 30, 3, "#2a223050");
  stamp(["van", vanRide.way, f, save.place === 4].join(), x, y - (save.place === 4 ? 6 : 0) - (Math.floor(s * 6) % 2 ? 1 : 0), [-34, -40, 69, 46], (m) => {
    const d = vanRide.way;
    m.slab(-27, -30, 54, 24, "#ff9fb0", { corner: 5, gloss: 1 }).next().slab(-27, -16, 54, 11, "#fff6e6", { corner: 3 }).next();
    for (const a of [-20, -6, 8]) m.slab(a, -27, 11, 9, "#bfe6f4", { corner: 2, gloss: 1 });
    m.next().slab(-18, -34, 34, 3, "#a8683f", { corner: 1 }).next().slab(-14, -39, 12, 6, "#5a9fc0", { corner: 2 }).slab(0, -38, 11, 5, "#ffce65", { corner: 2 });
    m.next().ball(d * 26, -11, 2.4, 2.4, "#fff0a0", { gloss: 1 }).next().ball(0, -11, 3, 3, "#ff9fb0");
    if (save.place === 4) for (const a of [-16, 16]) m.next().ball(a, -2, 7, 3, "#7ff3ff", { gloss: 1 }).ball(a, 1 + f, 4, 2, "#c9fbff");
    else for (const a of [-16, 16]) m.next().ball(a, -4, 6, 6, "#3f3547").next().ball(a, -4, 2.8, 2.8, "#e8edf2").dot(a - 1 + f, -7 + f, 1, 2, solid("#8a93a4"));
  });
}

// ---- What it brings home
const findArt = [
  (m) => m.slab(-10, -6, 20, 12, "#e8b45a", { corner: 1 }).dot(-7, -3, 9, 1, solid("#8a5324")).dot(-7, 0, 6, 1, solid("#8a5324")).dot(4, -5, 1, 10, solid("#fff0c0")).dot(6, -2, 2, 4, solid("#c0453e")),
  (m) => m.ball(0, 0, 8, 8, "#d8824a", { gloss: 1 }).next().ball(0, 0, 5.4, 5.4, "#e99a5e").dot(-1, -4, 2, 8, solid("#9a4f28")).dot(-3, -2, 6, 1, solid("#9a4f28")),
  (m) => m.slab(-7, 6, 14, 4, "#3f3547").next().limb(-2, 6, 4.4, 1, -3, 4, "#4c4254", { gloss: 1 }).limb(1, -3, 4, -6, -2, 2.4, "#4c4254").limb(3, -6, 1.4, 4, -10, 0.9, "#4c4254").dot(0, -4, 1, 1, glint),
  (m) => m.ball(-5, 0, 5, 5, "#c9963a", { gloss: 1 }).next().ball(-5, 0, 2.2, 2.2, "#6b4a2a").next().limb(0, 0, 1.4, 11, 0, 1.4, "#c9963a").limb(8, 0, 1.2, 8, 5, 1.2, "#c9963a").limb(11, 0, 1.2, 11, 4, 1.2, "#c9963a"),
  (m) => m.slab(-7, -5, 13, 12, "#f6d774", { corner: 3, gloss: 1 }).next().limb(7, -2, 1.3, 9, 1, 1.3, "#e9b93a").limb(9, 1, 1.3, 7, 4, 1.3, "#e9b93a").next().ball(0, -5, 6, 1.8, "#7a4531").dot(-2, 0, 2, 2, solid("#ff6277")).dot(1, 0, 2, 2, solid("#ff6277")).dot(-1, 2, 3, 1, solid("#ff6277")),
  (m) => m.ball(-4, 2, 5, 4, "#7fd0c0", { gloss: 1, tilt: 0.4 }).next().ball(5, 3, 4, 3, "#8fc4ee", { gloss: 1 }).next().ball(1, -4, 4, 3.4, "#b9e6a8", { gloss: 1, tilt: -0.5 }),
  (m) => m.ball(0, -8, 2.6, 2.6, "#8a93a4").next().limb(0, -6, 1.5, 0, 7, 1.5, "#8a93a4", { gloss: 1 }).limb(-5, -3, 1.2, 5, -3, 1.2, "#8a93a4").limb(0, 8, 1.6, -8, 3, 1.2, "#8a93a4").limb(0, 8, 1.6, 8, 3, 1.2, "#8a93a4"),
  (m) => m.ball(0, -3, 9, 5.4, "#fffaf0", { gloss: 1 }).next().slab(-8, -1, 16, 5, "#2f4a6b").next().ball(0, 5, 8.4, 2, "#24374f").dot(-2, 0, 4, 3, solid("#f2bd3a")),
  (m) => m.slab(-9, -4, 14, 9, "#a8dcc0", { corner: 3, gloss: 1 }).next().slab(5, -2, 4, 5, "#a8dcc0").next().slab(8, -2, 3, 5, "#b98a5a").next().slab(-6, -1, 8, 4, "#fff4dc").dot(-5, 0, 5, 1, solid("#8a5324")),
  (m) => m.ball(0, 3, 10, 5, "#e9a9b8", { gloss: 1 }).next().ball(0, -2, 10, 5, "#f6cdd4").next().ball(0, 1, 4, 4, "#ffd6e4", { gloss: 1 }).dot(-2, -1, 2, 2, glint),
  (m) => { m.slab(-9, -9, 18, 18, "#fff8ec", { corner: 1 }).next(); for (let k = 0; k < 5; k++) m.ball(Math.cos(k * 1.257 - 1.57) * 4, Math.sin(k * 1.257 - 1.57) * 4, 2.8, 2.5, "#ffb3c6"); m.next().ball(0, 0, 1.5, 1.5, "#e9a52c"); },
  (m) => m.limb(0, 2, 3, -9, -5, 0.8, "#f4f7fb").limb(0, 2, 3, 9, -5, 0.8, "#dfe8f4").next().limb(0, 3, 2, 8, 6, 0.7, "#f4f7fb").limb(0, 3, 1.6, -7, 3, 0.6, "#ff8f86"),
  (m) => m.ball(0, 3, 9, 6, "#4a6b5a", { floor: 9, gloss: 1 }).next().ball(0, -1, 8.4, 2.4, "#a8d86a").dot(-6, 4, 3, 1, solid("#d9a24e")).dot(1, 6, 4, 1, solid("#d9a24e")),
  (m) => { m.slab(-8, -9, 16, 3, "#a8683f").next(); for (const [x, h] of [[-6, 9], [-2, 13], [2, 11], [6, 7]]) m.limb(x, -5, 1.1, x, -5 + h, 1.1, "#b9d4dc", { gloss: 1 }); m.next().ball(0, 1, 2, 2, "#e4705c"); },
  (m) => m.ball(-1, 0, 8, 4.4, "#f2b02e", { gloss: 1, tilt: 0.3 }).limb(6, 2, 2.4, 11, -2, 1, "#f2b02e").limb(6, 2, 2.2, 10, 7, 1, "#ff8a3c").next().ball(-3, -2, 3.4, 2.4, "#fff4dc").dot(-7, -2, 1, 1, dark),
  (m) => m.slab(-6, -8, 11, 13, "#c8473f", { corner: 4, gloss: 0.4 }).ball(6, -1, 2.6, 3.4, "#c8473f").next().slab(-7, 4, 13, 5, "#fff6e6", { corner: 1 }).dot(-3, -4, 5, 1, solid("#fff6e6")).dot(-1, -6, 1, 5, solid("#fff6e6")),
  (m) => m.limb(0, -8, 1, 0, -6, 1, "#c8473f").next().ball(0, 0, 7, 7, "#f2bd3a", { gloss: 1 }).dot(-6, 1, 13, 1, solid("#9a6a1c")).dot(-1, 1, 2, 5, solid("#6b4420")),
  (m) => m.slab(-8, 5, 16, 5, "#a8683f", { corner: 1 }).next().ball(0, -2, 8.4, 8.4, "#cfeaf6", { gloss: 1 }).next().ball(0, 4, 6.6, 2.2, "#ffffff").next().limb(1, 3, 3, 1, -5, 0.6, "#3f7a56").dot(-5, -4, 1, 1, solid("#ffffff")).dot(4, -6, 1, 1, solid("#ffffff")),
  (m) => m.slab(-8, -3, 16, 12, "#a8683f", { corner: 1 }).next().limb(-9, -3, 1.6, 0, -10, 1.6, "#7a4531").limb(9, -3, 1.6, 0, -10, 1.6, "#7a4531").next().ball(0, 3, 4, 4, "#fff6e6").dot(0, 0, 1, 3, dark).dot(0, 3, 3, 1, dark).dot(-1, -5, 3, 3, solid("#ffce65")),
  (m) => m.slab(-6, -9, 12, 3, "#b98a5a").next().slab(-7, -6, 14, 15, "#2f3a63", { corner: 3, gloss: 1 }).dot(-4, -2, 2, 8, solid("#6effc0")).dot(-1, -4, 2, 9, solid("#5fd8ff")).dot(2, -1, 2, 7, solid("#c98aff")),
  (m) => m.ball(0, 1, 9, 7.4, "#a8a4bc", { gloss: 0.4, tilt: 0.3 }).next().ball(-3, -1, 2.2, 1.8, "#7f7a98").ball(3, 3, 1.8, 1.4, "#7f7a98").ball(3, -3, 1.3, 1.1, "#7f7a98"),
  (m) => m.limb(-8, 8, 0.7, -5, 5, 1.6, "#3f3547").next().limb(-5, 5, 2, 6, -6, 2, "#8a72e6", { gloss: 1 }).next().limb(6, -6, 1.6, 9, -9, 1.2, "#eef1fb"),
  (m) => m.slab(-8, -3, 16, 6, "#eef1fb", { corner: 1, gloss: 1 }).next().slab(-4, -9, 9, 5, "#5a7ac0", { corner: 1 }).limb(6, -3, 0.9, 6, -8, 0.9, "#8a93a4").next().ball(-6, 5, 3.4, 3.4, "#3f3547").ball(1, 5, 3.4, 3.4, "#3f3547").ball(7, 5, 3, 3, "#3f3547"),
  (m) => m.slab(-4, -4, 8, 8, "#e9d6a0", { gloss: 1 }).next().slab(-14, -3, 9, 6, "#4a6fc0", { corner: 0 }).slab(5, -3, 9, 6, "#4a6fc0", { corner: 0 }).dot(-10, -3, 1, 6, glint).dot(9, -3, 1, 6, glint).next().limb(0, -4, 0.8, 0, -9, 0.8, "#b9c4cc").ball(0, -10, 1.6, 1.6, "#ff7f8f"),
  (m) => { m.slab(-3, -11, 6, 4, "#b98a5a").next().ball(0, 1, 8, 8, "#3a3568", { gloss: 1 }).next(); iconModels.star(m, "#ffe45e"); m.parts.slice(-5).forEach((p) => { for (const k of ["x", "y", "X", "Y", "a", "b"]) p[k] *= 0.62; }); },
  (m) => { m.limb(-8, 8, 0.7, -4, 4, 0.8, "#c9b08a").next(); for (let i = 0; i < 9; i++) m.limb(-5 + i * 1.5, 5 - i * 1.6, 3 - Math.abs(i - 4) * 0.45, -4 + i * 1.5, 4 - i * 1.6, 2.6 - Math.abs(i - 4) * 0.4, i % 2 ? "#ffffff" : "#eaf1fb"); m.dot(-1, 0, 5, 1, solid("#c4d2e6")); },
  (m) => { for (let i = -8; i < 9; i++) m.slab(i, -10 + Math.abs(i) * 0.8, 1, 17 - Math.abs(i) * 1.7, i < 0 ? "#ff8f7a" : "#ffd25e", { corner: 0, round: 0 }); m.dot(-8, -3, 17, 1, solid("#8a5a4a")).dot(0, -10, 1, 17, solid("#8a5a4a")); for (const [x, y] of [[2, 8], [5, 9], [8, 8]]) m.dot(x, y, 2, 2, solid("#7cc8f2")); },
  (m) => m.limb(0, 9, 1.1, 0, -4, 1, "#8a93a4").limb(-9, 2, 0.8, 9, 2, 0.8, "#8a93a4").dot(-10, 0, 1, 5, solid("#e4705c")).dot(10, 0, 1, 5, solid("#e4705c")).next().ball(0, -6, 5, 3.4, "#f2bd3a", { gloss: 1 }).limb(3, -7, 1.8, 7, -10, 1, "#f2bd3a").limb(-3, -6, 2, -9, -9, 1, "#d99a2c").dot(6, -12, 2, 1, solid("#e4504a")),
  (m) => m.slab(-6, 0, 12, 10, "#a9d4f2", { corner: 2, gloss: 1 }).next().limb(6, 3, 1.2, 9, 5, 1.2, "#8fc0e4").limb(9, 5, 1.2, 6, 8, 1.2, "#8fc0e4").next().ball(0, -4, 6, 4.4, "#ffffff").ball(-5, -1.6, 4, 3, "#ffffff").ball(5, -1.6, 4, 3, "#ffffff").dot(-2, -3, 1, 1, dark).dot(2, -3, 1, 1, dark).dot(-1, -2, 3, 1, solid("#ffb3c6")),
  (m) => { ["#ff8f8f", "#ffc27a", "#fff08a", "#9be39a", "#8fc8ff"].forEach((tone, i) => { for (let a = 0; a < 3.15; a += 0.09) m.dot(Math.round(1 + Math.cos(a) * (10 - i)), Math.round(4 - Math.sin(a) * (10 - i)), 2, 1, solid(tone)); }); m.next().ball(-7, 5, 4.4, 3, "#3f3547", { gloss: 1 }).next().ball(-7, 3, 4, 1.6, "#f2bd3a", { gloss: 1 }).next().ball(8, 5, 3.6, 2.6, "#ffffff"); },
  (m) => m.ball(0, 2, 6.4, 7.6, "#f2bd3a", { gloss: 1 }).next().ball(0, -4, 7.6, 4, "#b0793f").dot(-5, -4, 2, 1, solid("#7a4f28")).dot(-1, -5, 2, 1, solid("#7a4f28")).dot(3, -4, 2, 1, solid("#7a4f28")).next().limb(0, -7, 1, 2, -11, 0.9, "#7a4f28"),
  (m) => { m.slab(-12, -6, 24, 12, "#ffcf8a", { corner: 1 }).dot(-12, -1, 1, 3, 0).dot(11, -1, 1, 3, 0); for (let k = -5; k < 6; k += 2) m.dot(6, k, 1, 1, solid("#b9702f")); m.dot(-8, -3, 11, 1, solid("#d8483c")).dot(-8, 2, 8, 1, solid("#b9702f")).next().ball(-3, 0, 1.6, 1.4, "#d8483c"); },
  (m) => m.ball(0, 5, 11, 5, "#e58fb0", { gloss: 1 }).next().ball(0, 4, 8.6, 3, "#ffe4ee").next().ball(-2.4, -3, 3.8, 3.8, "#fffaf4", { gloss: 1 }).ball(2.6, -3, 3.8, 3.8, "#fffaf4", { gloss: 1 }).limb(0, -1, 4.4, 0, 3, 1, "#fffaf4"),
  (m) => m.ball(0, 5, 7, 6, "#fff6ea", { gloss: 1 }).next().ball(0, -3, 6, 5.4, "#fff6ea").limb(-4, -6, 1.8, -5, -10, 0.8, "#fff6ea").limb(4, -6, 1.8, 5, -10, 0.8, "#fff6ea").next().limb(7, 2, 1.8, 9, -7, 2.2, "#fff6ea").dot(-3, -4, 2, 1, dark).dot(2, -4, 2, 1, dark).dot(0, -2, 1, 1, solid("#ff8fa6")).dot(-5, 1, 11, 1, solid("#d8483c")).next().ball(0, 5, 2.2, 2.6, "#f2bd3a", { gloss: 1 }),
  (m) => m.ball(0, 0, 10.4, 10.4, "#f2bd3a", { gloss: 1 }).next().ball(0, 0, 7, 7, "#e0a52c").next().ball(0, 0, 3.6, 3.6, "#e4705c").dot(0, 0, 1, 1, dark).dot(-6, -4, 2, 1, glint).dot(4, 5, 2, 1, glint),
  (m) => m.slab(-6, -10, 12, 4, "#d9a24e", { corner: 1, gloss: 1 }).next().slab(-8, -6, 16, 16, "#ffe9a0", { corner: 3, gloss: 1 }).next().ball(0, 2, 4.4, 4.4, "#ffc42e", { gloss: 1 }).dot(-1, -4, 1, 2, solid("#ffb01e")).dot(-1, 7, 1, 2, solid("#ffb01e")).dot(-6, 2, 1, 1, solid("#ffb01e")).dot(5, 2, 1, 1, solid("#ffb01e")),
  (m) => m.limb(-7, 5, 3, 0, -5, 5, "#6a5ad0", { gloss: 1 }).limb(1, -6, 4.4, 9, -2, 2, "#6a5ad0").next().slab(-11, 4, 20, 5, "#f0ecff", { corner: 2 }).next().ball(11, 0, 2.6, 2.6, "#fff6d8", { gloss: 1 }).dot(-3, -3, 1, 1, solid("#ffe45e")).dot(3, -6, 1, 1, solid("#ffe45e")).dot(-5, 1, 1, 1, solid("#ffe45e")),
  (m) => m.slab(-6, -8, 12, 15, "#fffaf0", { corner: 2, gloss: 1 }).next().slab(-7, -10, 14, 3, "#8a5a3c", { corner: 1 }).next().slab(-6, -3, 12, 6, "#c98f58", { round: 0.6 }).dot(-2, -2, 2, 2, solid("#ff6277")).dot(1, -2, 2, 2, solid("#ff6277")).dot(-1, 0, 3, 1, solid("#ff6277")).dot(0, 1, 1, 1, solid("#ff6277")).next().slab(-9, 7, 18, 3, "#f2bd3a", { corner: 1, gloss: 1 }),
  // Past Cloud Nine
  (m) => m.limb(-3, -9, 3.6, -3, 2, 3.6, "#ff6fa0").limb(-3, 4, 3.8, 5, 6, 3.4, "#ff6fa0").dot(-7, -10, 8, 3, solid("#ffffff")).dot(-3, 9, 2, 1, solid("#ffffff")).dot(1, 9, 2, 1, solid("#ffffff")).dot(5, 9, 2, 1, solid("#ffffff")),
  (m) => m.ball(0, 0, 8, 8, "#35c2b4", { gloss: 1 }).dot(-6, 1, 5, 2, solid("#ffc22e")).dot(-1, 3, 5, 2, solid("#ff6fa0")).dot(3, 0, 4, 2, solid("#ffc22e")),
  (m) => m.slab(-8, -8, 17, 16, "#4aa8f0", { corner: 1, round: 0.3 }).dot(-8, -8, 17, 4, solid("#8fd0ff")).dot(-4, 0, 2, 2, solid("#2f80c4")).dot(3, 3, 2, 1, solid("#2f80c4")).dot(1, -2, 1, 1, solid("#2f80c4")),
  (m) => m.limb(-7, 7, 2.4, 7, -7, 2.4, "#8dff7a", { gloss: 1 }).next().ball(8, -8, 2.6, 2.6, "#4a4468").dot(-8, 2, 1, 1, solid("#e4ffd8")).dot(-2, -5, 1, 1, solid("#e4ffd8")).dot(6, 2, 1, 1, solid("#e4ffd8")),
  (m) => { for (let a = 0; a < 6.3; a += 0.4) m.limb(Math.cos(a) * 9, Math.sin(a) * 6, 1.8, Math.cos(a + 0.4) * 9, Math.sin(a + 0.4) * 6, 1.8, "#f2bd3a", { gloss: 1 }); m.next().slab(-4, 3, 9, 6, "#ffe08a", { corner: 1, gloss: 1 }).dot(-2, 5, 5, 1, solid("#b0781c")); },
  (m) => m.ball(0, 2, 9, 6, "#c4583a", { gloss: 0.5, tilt: 0.2 }).next().ball(-3, 0, 3, 1.8, "#e08a62").dot(3, 4, 2, 1, solid("#8f3a28")).dot(5, 1, 1, 1, solid("#8f3a28")),
  (m) => m.slab(-8, -8, 16, 17, "#cfd6e4", { corner: 1, gloss: 1 }).dot(-8, -6, 16, 1, solid("#8f9ab0")).dot(-8, 6, 16, 1, solid("#8f9ab0")).next().slab(-4, -2, 7, 6, "#a8683f", { corner: 1 }).dot(-4, -2, 7, 1, solid("#fff4e2")).dot(3, -1, 2, 1, solid("#a8683f")).dot(4, 0, 1, 2, solid("#a8683f")),
  (m) => { m.ball(0, 0, 9, 9, "#5a5668").next().ball(0, 0, 6.4, 6.4, "#cfd6e4", { gloss: 1 }).next().ball(0, 0, 2, 2, "#5a5668"); for (let a = 0; a < 6.2; a += 0.785) m.dot(Math.round(Math.cos(a) * 9) - 1, Math.round(Math.sin(a) * 9) - 1, 2, 2, solid("#3a3648")); },
  (m) => m.ball(-3, 9, 5, 2, "#c4583a").next().limb(-4, 8, 1, -4, -10, 1, "#f4ece4").next().slab(-3, -10, 13, 9, "#35a8a0", { corner: 0, round: 0.5 }).dot(1, -7, 4, 3, solid("#ffffff")).dot(5, -7, 1, 2, solid("#ffffff")),
  (m) => m.limb(-5, 9, 1.4, 1, -3, 1.2, "#7fc85a").limb(1, -3, 1.2, 4, -5, 1.1, "#7fc85a").next().ball(5, -7, 4, 4, "#ffe06a", { gloss: 1 }).dot(-9, -3, 3, 1, solid("#c8f4a8")).dot(-8, -7, 2, 1, solid("#c8f4a8")),
  (m) => { for (let i = 0; i < 14; i++) m.slab(-10 + i * 0.75, -7 + i, 20 - i * 1.5, 1, "#e4506a", { corner: 0, round: 0.2 }); m.dot(-8, -5, 17, 1, solid("#fff4f0")); for (const [x, y] of [[-4, -2], [2, -2], [-1, 1], [-3, -1], [4, -1]]) m.dot(x, y, 2, 1, solid("#fff4f0")); m.next().ball(-10, -6, 2, 1.6, "#e4506a").ball(10, -6, 2, 1.6, "#e4506a"); },
  (m) => { for (let i = 0; i < 6; i++) m.slab(-4 - i, -7 + i, 9 + i * 2, 1, "#ff9fd0", { corner: 0, gloss: 1 }); for (let i = 0; i < 9; i++) m.slab(-9 + i, -1 + i, 19 - i * 2, 1, "#ff6fb4", { corner: 0 }); m.dot(-4, -6, 3, 3, glint).dot(-9, -1, 19, 1, solid("#ffe0f0")).dot(0, 1, 1, 6, solid("#ffc0e0")); },
  (m) => { for (const [a, b, X, Y] of [[-5, 9, -7, 1], [-7, 1, -5, -6], [-5, -6, 0, -8], [0, -8, 5, -6], [5, -6, 7, 1], [7, 1, 5, 9]]) m.limb(a, b, 2.3, X, Y, 2.3, "#c9ced8", { gloss: 1 }); for (const [x, y] of [[-7, 4], [-6, -2], [0, -8], [6, -2], [7, 4]]) m.dot(x, y, 1, 1, solid("#5a5668")); },
  (m) => { m.ball(0, 0, 11, 7.6, "#f2bd3a", { gloss: 1 }).next().ball(0, 0, 8, 5, "#d99a2c").next(); iconModels.star(m, "#fff0b0"); m.parts.slice(-5).forEach((p) => { for (const k of ["x", "y", "X", "Y", "a", "b"]) p[k] *= 0.45; }); },
  (m) => { m.dot(0, -12, 1, 4, solid("#8a7a98")).next().ball(0, 0, 9, 9, "#d8b8ec", { gloss: 1 }); for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const x = -7 + i * 3 - (j % 2), y = -7 + j * 3; if (Math.hypot(x, y) < 8) m.dot(x, y, 2, 2, solid(["#ffffff", "#ffb0dc", "#c9e4fa", "#fff0b0"][(i * 3 + j * 5) % 4])); } },
  (m) => m.ball(0, 5, 11, 4, "#8a5a7a").next().ball(-4, 1, 7, 5, "#c98ab0", { gloss: 0.6 }).next().ball(-8, -1, 4, 3, "#fff2f0").next().dot(7, 1, 4, 4, solid("#fff2f0")).dot(5, 3, 2, 1, dark).dot(9, 5, 1, 2, dark),
  (m) => { m.ball(0, 0, 7, 6, "#ffc22e", { gloss: 1 }).next(); for (let i = 0; i < 6; i++) { const a = i * 1.047; m.ball(Math.cos(a) * 7, Math.sin(a) * 6, 2.4, 2.4, "#ff8a4a"); } m.dot(-3, -2, 1, 2, dark).dot(2, -2, 1, 2, dark).dot(-2, 2, 4, 1, dark); },
  (m) => m.limb(-6, 3, 2.4, 6, -3, 2.4, "#fff4de", { gloss: 1 }).ball(-9, 2, 3, 2.8, "#fff4de").ball(-6, 6, 3, 2.8, "#fff4de").ball(9, -2, 3, 2.8, "#fff4de").ball(6, -6, 3, 2.8, "#fff4de"),
  (m) => { m.limb(-3, 1, 2, -5, 10, 1.6, "#4a6fc0").limb(3, 1, 2, 5, 10, 1.6, "#e4506a").next(); for (let i = 0; i < 9; i++) m.ball(Math.cos(i * 0.7) * 6, -3 + Math.sin(i * 0.7) * 6, 2.6, 2.6, "#4a6fc0"); m.next().ball(0, -3, 5, 5, "#f2bd3a", { gloss: 1 }).dot(-1, -6, 2, 6, solid("#8a5a1c")); },
  (m) => { m.ball(-6, 0, 5.4, 5.4, "#f2bd3a", { gloss: 1 }).next().ball(-6, 0, 2, 2, "#8a5a1c").next().limb(-1, 0, 1.6, 10, 0, 1.6, "#f2bd3a", { gloss: 1 }).dot(6, 1, 2, 4, solid("#d99a2c")).dot(9, 1, 2, 5, solid("#d99a2c")).next().ball(-9, -6, 1.8, 2.6, "#f2bd3a").ball(-3, -6, 1.8, 2.6, "#f2bd3a"); },
  (m) => { m.ball(0, 1, 7, 9, "#8a5f40", { gloss: 0.4 }).next(); for (let j = 0; j < 5; j++) for (let i = -2; i < 3; i++) m.ball(i * 3 + (j % 2) * 1.5, -6 + j * 3.4, 2, 1.6, (i + j) % 2 ? "#a8764e" : "#c08f62"); m.next().limb(0, -9, 1, 1, -12, 0.8, "#6a4a34"); },
  (m) => m.limb(-7, -9, 1.4, 7, -9, 1.4, "#c9573f").limb(0, -8, 1, 0, -5, 1, "#8a5f40").next().ball(0, 1, 8, 7.6, "#f2bd3a", { gloss: 1 }).slab(-9, 4, 18, 4, "#f2bd3a", { corner: 2, gloss: 1 }).next().ball(0, 9, 2.2, 2, "#8a6a2c"),
  (m) => { for (const [a, b, X, Y] of [[-4, -8, -6, 6], [-6, 6, 0, 10], [0, 10, 6, 5], [-4, -8, 2, -10], [2, -10, 6, -5]]) m.limb(a, b, 1.9, X, Y, 1.9, "#5f9ad8", { gloss: 1 }); m.next().limb(6, -5, 1.3, 6, 5, 1.3, "#dfe4ea", { gloss: 1 }); },
  (m) => m.ball(0, 2, 9.6, 6.6, "#b3b1b2", { tilt: -0.2, floor: 8 }).next().ball(-3, -1, 4, 2.6, "#d6d4d4").dot(3, 1, 2, 2, solid("#6f6c70")).dot(-5, 3, 2, 1, solid("#6f6c70")).dot(1, 5, 3, 1, solid("#6f6c70")).dot(5, -2, 1, 1, glint),
  (m) => m.ball(0, 4, 13, 3.6, "#c9a468").next().ball(-3, -2, 5, 6.6, "#d9b67c").ball(3, -2, 5, 6.6, "#d9b67c").next().slab(-8, 0, 17, 3, "#6a4630").dot(-1, 0, 3, 3, solid("#f2bd3a")),
  (m) => m.ball(0, 0, 8, 7.6, "#ff9a2c", { gloss: 1 }).dot(-1, -8, 3, 1, solid("#5f9a4c")).dot(0, -9, 1, 1, solid("#7a5638")).next().ball(0, 7, 11, 1.6, "#8fdcd8"),
  (m) => { m.slab(-8, -4, 17, 13, "#d9a868", { corner: 1, round: 0.6 }); for (const k of [-4, 0, 4]) m.dot(k, -4, 1, 13, solid("#a8763f")); m.dot(-8, -1, 17, 1, solid("#8a5a34")).dot(-8, 5, 17, 1, solid("#8a5a34")).next().limb(-7, -4, 1.1, 0, -11, 1.1, "#a8763f").limb(7, -4, 1.1, 0, -11, 1.1, "#a8763f"); },
  (m) => m.limb(-5, 3, 6.4, 3, 3, 6, "#f2bd3a", { gloss: 1 }).next().limb(5, -3, 4.8, 9, -2, 4, "#ffd05a", { gloss: 1 }).ball(3, -8, 1.8, 1.8, "#d99a2c").next().ball(12, -3, 2, 1.6, "#c8742c").dot(6, -5, 2, 2, dark).dot(6, -5, 1, 1, glint).dot(-8, 1, 7, 1, solid("#d99a2c")).dot(-6, 5, 5, 1, solid("#d99a2c")),
  (m) => m.ball(0, 3, 9.6, 5.4, "#6f6a78", { floor: 8, gloss: 0.6 }).next().limb(-4, -4, 1, -5, -11, 0.6, "#ffffff").limb(1, -4, 1, 2, -12, 0.6, "#ffffff").limb(6, -3, 1, 5, -9, 0.6, "#ffffff"),
  (m) => m.ball(0, 1, 8.4, 7.6, "#ffd23a", { gloss: 1 }).next().limb(0, -7, 0.9, 1, -10, 0.9, "#7a5638").ball(5, -9, 3.6, 2, "#6aa858", { tilt: -0.3 }).dot(-4, -2, 2, 2, glint).dot(-3, 3, 1, 1, solid("#d99a1c")).dot(3, 4, 1, 1, solid("#d99a1c")),
  (m) => { m.ball(0, 0, 9.6, 9, "#f4e8d4", { gloss: 0.4 }).next(); for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; m.ball(Math.cos(a) * 4, Math.sin(a) * 4, 1.4, 1.4, "#c9b08a"); } m.dot(0, 0, 1, 1, solid("#a8906a")); },
  (m) => m.ball(-4, 2, 5.4, 4, "#8fd8c0", { gloss: 1, tilt: 0.4 }).next().ball(5, 3, 4.4, 3.4, "#7fb8e0", { gloss: 1 }).next().ball(2, -5, 4.4, 3, "#e8f8f0", { gloss: 1, tilt: -0.3 }),
  (m) => m.slab(-10, -8, 21, 17, "#c99a64", { corner: 1 }).next().slab(-8, -6, 17, 13, "#cfeaf6", { corner: 0, round: 0 }).dot(-8, 1, 17, 3, solid("#4aa4c4")).dot(-8, 4, 17, 3, solid("#f6ecd8")).dot(3, -3, 1, 5, solid("#6a5a4c")).dot(-1, -4, 8, 2, solid("#3f7558")).dot(-5, -4, 3, 3, solid("#ffd86a")),
  (m) => m.slab(-6, -10, 9, 21, "#8a6a4c", { corner: 2 }).next().ball(4, 0, 6, 6, "#f2c24a", { gloss: 1, tilt: 0.3 }).next().ball(5, 0, 2.4, 2.4, "#c9922c").dot(-2, -7, 1, 1, dark).dot(-2, 7, 1, 1, dark),
  (m) => m.ball(0, 3, 9, 6, "#8f98a8", { tilt: 0.2, gloss: 1 }).next().ball(-3, 0, 4, 2, "#b8c0cc").next().ball(5, -6, 2.6, 2.4, "#8a5f48").ball(2, -9, 1.2, 1.2, "#8a5f48").ball(5, -10, 1.2, 1.2, "#8a5f48").ball(8, -9, 1.2, 1.2, "#8a5f48"),
  (m) => m.ball(0, 0, 9, 9, "#d9a84a", { gloss: 1 }).next().ball(0, 0, 6.4, 6.4, "#c08a34").next().slab(-4, -1, 9, 3, "#fff0c0", { corner: 1 }).slab(-1, -5, 3, 11, "#fff0c0", { corner: 1 }),
  (m) => { for (let i = 0; i < 17; i++) m.slab(-10 + i * 0.6, -6 + i, 20 - i * 1.2, 1, "#ffcf5c", { corner: 0, round: 0.2 }); m.next().slab(-11, -10, 22, 5, "#d99a4c", { corner: 2, gloss: 0.5 }).next().ball(-4, -2, 2.4, 2.2, "#d8402c").ball(4, -1, 2.4, 2.2, "#d8402c").ball(0, 4, 2, 2, "#d8402c"); },
  (m) => m.slab(-5, 5, 11, 4, "#4a4650", { corner: 1 }).next().slab(-10, -5, 21, 10, "#ffe48a", { corner: 2, gloss: 1 }).dot(-7, -2, 15, 1, solid("#3a3440")).dot(-5, 0, 11, 1, solid("#3a3440")).dot(-3, 2, 7, 1, solid("#3a3440")),
  (m) => m.slab(-7, -10, 15, 20, "#fff6e6", { corner: 1 }).next().slab(-7, -10, 15, 6, "#ffc21f", { corner: 0 }).dot(-5, -8, 11, 2, solid("#2f2c38")).ball(-2, 1, 3, 3.4, "#e2483c").ball(3, 2, 3, 3.4, "#4aa8d8").dot(-4, 7, 9, 1, solid("#a89a94")),
  (m) => { m.slab(-5, 7, 11, 3, "#b8a088").next().limb(0, 7, 3.2, 0, -3, 2.4, "#8fc8b0").limb(1, -2, 1.3, 6, -9, 1.2, "#8fc8b0").limb(-1, -1, 1.3, -5, 2, 1.2, "#8fc8b0").next().ball(0, -6, 2.6, 2.8, "#8fc8b0"); for (const k of [-3, 0, 3]) m.dot(k, -11 + Math.abs(k) * 0.4, 1, 3, solid("#8fc8b0")); m.next().ball(7, -11, 1.8, 2.2, "#ffce4a", { gloss: 1 }); },
  (m) => m.slab(-8, -9, 17, 19, "#d8433c", { corner: 1 }).next().ball(0, -1, 5.6, 5.6, "#ffd86a").next().ball(-2, 0, 1.9, 1.9, "#6a3f6a").ball(2, 0, 1.9, 1.9, "#6a3f6a").ball(0, -3, 1.9, 1.9, "#6a3f6a").ball(0, 3, 1.9, 1.9, "#6a3f6a").dot(-5, 7, 11, 1, solid("#fff4e0")),
  (m) => m.ball(-2, 1, 7, 7.4, "#ffb070", { gloss: 1 }).ball(3, 1, 6, 7.2, "#ff8f6a", { gloss: 1 }).next().limb(1, -6, 0.8, 1, -9, 0.8, "#7a5638").ball(6, -8, 4, 2, "#6aa858", { tilt: -0.3 }),
  (m) => m.slab(-9, 6, 19, 3, "#b9c0cc", { corner: 1, gloss: 1 }).next().limb(-8, 4, 1.8, 4, 1, 2.6, "#dfe4ea", { gloss: 1 }).limb(4, 1, 2.4, 9, -4, 1.2, "#dfe4ea", { gloss: 1 }).next().limb(-2, 1, 1.6, -9, -7, 0.8, "#f4f7fa", { gloss: 1 }).limb(1, 0, 1.6, -4, -9, 0.8, "#f4f7fa", { gloss: 1 }),
  (m) => m.slab(-9, -3, 19, 5, "#ff6f9c", { corner: 2, gloss: 1 }).slab(-3, -3, 6, 13, "#ff6f9c", { corner: 2, gloss: 1 }).next().dot(-7, -1, 15, 1, solid("#fff0f4")).dot(-1, -1, 1, 9, solid("#fff0f4")).dot(-9, -7, 2, 2, solid("#ffc0d4")).dot(8, -8, 2, 2, solid("#ffc0d4")).dot(0, -9, 1, 2, solid("#ffc0d4")),
  (m) => { m.ball(-6, -3, 5.4, 5.4, "#b06a44", { gloss: 1 }).next().ball(-6, -3, 2, 2, "#5a3020").next().limb(-2, 0, 1.6, 9, 7, 1.6, "#b06a44", { gloss: 1 }).limb(6, 5, 1.1, 4, 9, 1.1, "#b06a44").limb(9, 7, 1.1, 7, 11, 1.1, "#b06a44"); },
  (m) => { m.limb(0, 10, 1, 0, 0, 1, "#7f9a48").next(); for (const [x, y] of [[-4, -4], [4, -4], [0, -7]]) m.ball(x, y, 4.6, 4.4, "#ff9a2c", { gloss: 0.6 }); m.next().ball(0, -3, 5, 4, "#ffb64a", { gloss: 0.6 }).next().ball(0, -4, 1.8, 1.6, "#e0641c"); },
  (m) => m.limb(-7, 11, 1.4, 5, -9, 1.7, "#a8714a", { gloss: 0.5 }).next().ball(6, -10, 2.8, 2.6, "#8a5638").next().slab(-1, -5, 6, 3, "#e2506a", { corner: 1 }),
  (m) => { m.limb(0, 11, 1.7, 0, -8, 1.7, "#8a5f40").next().slab(-8, -8, 14, 8, "#e0b078", { corner: 1 }); for (let i = 0; i < 4; i++) m.dot(6 + i, -8 + i, 1, 8 - i * 2, solid("#e0b078")); m.dot(-5, -5, 9, 1, solid("#7a4a30")).dot(-5, -3, 6, 1, solid("#7a4a30")); },
  (m) => m.ball(0, 0, 10, 8, "#8a5f40").next().ball(0, 0, 8, 6.2, "#e0b884").next().ball(-1.8, -1, 2.6, 2.4, "#7a4a30").ball(2, -1, 2.6, 2.4, "#7a4a30").limb(0, 0, 3, 0, 4, 0.7, "#7a4a30"),
  (m) => m.ball(-4, -2, 5, 3, "#e2405f", { gloss: 1, tilt: -0.3 }).ball(4, -2, 5, 3, "#e2405f", { gloss: 1, tilt: 0.3 }).next().ball(0, 3, 8.4, 3.8, "#e2405f", { gloss: 1 }).dot(-7, 0, 15, 1, solid("#8a1c34")),
  (m) => m.ball(0, 7, 11, 2.8, "#8fdcf4", { gloss: 1 }).next().slab(-6, -6, 12, 12, "#c4f2ff", { corner: 3, gloss: 1 }).dot(-4, -4, 5, 1, glint).dot(-4, -3, 1, 4, glint).next().ball(8, 1, 1.4, 2, "#8fdcf4"),
  (m) => m.slab(-11, -4, 10, 8, "#3a3050", { corner: 3, gloss: 1 }).slab(1, -4, 10, 8, "#3a3050", { corner: 3, gloss: 1 }).dot(-2, -3, 4, 1, solid("#3a3050")).dot(-9, -2, 3, 1, solid("#a898d8")).dot(3, -2, 3, 1, solid("#a898d8")),
  (m) => m.slab(-6, -5, 13, 15, "#ffb02c", { corner: 4, gloss: 1, round: 0.8 }).next().slab(-3, -11, 7, 6, "#4aa8d8", { corner: 1, gloss: 1 }).next().ball(0, 3, 3.6, 3.6, "#fff4b4").dot(-5, -2, 2, 1, solid("#c8741c")).dot(4, 7, 2, 1, solid("#c8741c")),
  (m) => m.ball(0, 0, 10, 8.6, "#ff9a2c", { gloss: 0.5 }).next().ball(1, 0, 6, 5, "#b8481c").next().ball(1, 0, 3.6, 2.8, "#4a1c1c"),
  (m) => { for (let i = 0; i < 7; i++) { const a = -2.9 + i * 0.44; m.limb(Math.cos(a) * 4, 5 + Math.sin(a) * 4, 2.4, Math.cos(a) * (10 + (i % 2) * 2.4), 5 + Math.sin(a) * (11 + (i % 2) * 3), 0.6, i % 2 ? "#ffd84a" : "#ff8a2c", { gloss: 1 }); } m.next().ball(0, 5, 5.4, 4.4, "#fff2b0", { gloss: 1 }); },
  (m) => m.ball(-5, -5, 4.6, 3.6, "#dfe4f0", { gloss: 1, tilt: 0.7 }).next().ball(-5, -5, 2.8, 2, "#aab4cc", { tilt: 0.7 }).next().limb(-2, -2, 1.1, 8, 8, 1.5, "#dfe4f0", { gloss: 1 }),
  (m) => { m.slab(-3, -11, 7, 4, "#b98a5a").next().ball(0, 1, 8.4, 8.4, "#3f3a84", { gloss: 1 }).next().ball(-1, 4, 5.6, 3.4, "#b48af0").ball(2, 2, 3.4, 2.4, "#ff9fd4"); for (const [x, y] of [[-3, -2], [3, -3], [0, 0], [-5, 2], [5, 4]]) m.dot(x, y, 1, 1, glint); },
  (m) => m.limb(0, 1, 1.3, -5, 10, 1.1, "#8a90b8").limb(0, 1, 1.3, 5, 10, 1.1, "#8a90b8").next().ball(-1, -3, 10, 6.4, "#eef1fb", { tilt: -0.5, gloss: 1 }).next().ball(-2, -4, 7, 4, "#b9c0e4", { tilt: -0.5 }).next().limb(-2, -4, 0.8, -8, -11, 0.7, "#5a6098").ball(-8, -11, 1.8, 1.8, "#ff7f9c"),
  (m) => { for (let i = 0; i < 7; i++) m.limb(3 - i, 2 - i * 0.2 + 1, 3.6 - i * 0.4, -3 - i * 1.3, 5 + i * 0.6, 3 - i * 0.4, i % 2 ? "#8fe8ff" : "#c9f6ff"); m.next(); iconModels.star(m, "#fff0a8"); m.parts.slice(-5).forEach((p) => { for (const k of ["x", "y", "X", "Y", "a", "b"]) p[k] *= 0.6; for (const k of ["x", "X"]) p[k] += 5; for (const k of ["y", "Y"]) p[k] -= 3; }); },
  (m) => { m.ball(0, 0, 10, 9.4, "#2a2560", { gloss: 1 }).next(); for (let i = 0; i < 46; i++) { const a = i * 0.27, R = i * 0.17; m.dot(Math.round(Math.cos(a) * R), Math.round(Math.sin(a) * R * 0.8), i < 14 ? 2 : 1, 1, solid(i < 14 ? "#fff6d0" : i % 3 ? "#b48af0" : "#8fe8ff")), m.dot(Math.round(-Math.cos(a) * R), Math.round(-Math.sin(a) * R * 0.8), 1, 1, solid(i % 3 ? "#ff9fd4" : "#ffffff")); } },
];
const findPicture = (i, known = true) => picture("find" + i + known, [-15, -13, 30, 26], (m) => {
  findArt[i](m);
  if (!known) for (const p of m.parts) p.color = p.kind === 3 ? 0 : "#c9a07c";
});
const findStars = (i) => "★".repeat(findLevel(i)) + "☆".repeat(5 - findLevel(i));
const copiesFor = (lv) => (lv * (lv + 1)) / 2;
let lastHaul = null;
function emptyVan() {
  const haul = unloadVan();
  if (!haul) return sfx.no();
  lastHaul = haul;
  vanSeen = false;
  persist();
  sfx.fanfare();
  openPanel("Look what came back");
}
sheets["Look what came back"] = (list) => {
  if (!lastHaul) return;
  const { who, got, dp } = lastHaul,
    seen = new Map();
  list.append(node('<div class="badge">' + portrait(who) + "</div><p>" + nameOf(who) + ": “" + ["Found some things you’ll like.", "The van smells like fries now. Sorry.", "Best view, worst map.", "I may have taken the long way."][(who + stat("vans")) % 4] + "”</p>", "intro"));
  for (const g of got) seen.set(g.i, { ...g, n: (seen.get(g.i)?.n || 0) + 1, first: g.first || seen.get(g.i)?.first, up: g.up || seen.get(g.i)?.up });
  [...seen.values()].forEach(({ i, n, first, up }) => {
    const [name, kind, by, rare] = finds[i];
    list.append(node('<div class="tile">' + findPicture(i) + "</div><div><b>" + name + (n > 1 ? " ×" + n : "") + '</b><small><span style="color:' + rarities[rare][2] + '">' + rarities[rare][0] + "</span> · " + kindText(kind, by * Math.max(1, findLevel(i))) + "</small></div>" + (first || up ? '<span class="new">' + (first ? "New!" : "Better!") + "</span>" : ""), "row"));
  });
  if (dp) list.append(node(icon("star") + "<div><b>" + dp + " Dream Point" + (dp > 1 ? "s" : "") + "</b><small>From under the seat</small></div>", "row"));
  list.append(button("Thank you!", () => {
    travelTab = "van";
    openPanel("Travel");
  }, "action"));
};
let travelTab = "towns";
function travelTabs() {
  if (!unlocked("trips")) return void (travelTab = "towns");
  if (travelTab === "towns" && !unlocked("travel")) travelTab = "van";
  const tabs = node("", "tabs");
  for (const [id, label] of [["towns", unlocked("travel") ? "Towns" : icon("lock")], ["van", "The van"], ["finds", "Finds"]]) {
    const b = button(label, () => {
      if (id === "towns" && !unlocked("travel")) return sfx.no(), notice("There’s more out there. First: a real shop");
      travelTab = id;
      sfx.click();
      $("article").scrollTop = 0;
      openPanel("Travel");
    }, travelTab === id ? "on" : "");
    b.setAttribute("aria-label", id === "towns" ? "Towns" : label);
    if (id === "van") {
      const dot = document.createElement("i");
      dot.textContent = "!";
      b.append(dot);
      checks.push(() => (dot.hidden = !vanBack()));
    }
    tabs.append(b);
  }
  $("#tools").append(tabs);
}
function vanPage(list) {
  const out = vanOut();
  if (out) {
    const who = save.trip.who,
      card = node('<div class="badge">' + portrait(who) + '</div><p></p><div class="bar"><i></i><span></span></div>', "intro van");
    list.append(card);
    const open = button("Unload the van", emptyVan, "action");
    list.append(open);
    const wasBack = vanBack();
    checks.push(() => {
      const [name, minutes] = vanTrips[save.trip.kind] || vanTrips[0],
        left = Math.max(0, save.trip.until - Date.now());
      setText(card.querySelector("p"), vanBack() ? nameOf(who) + " is back!" : nameOf(who) + " took the van: " + name.toLowerCase());
      card.querySelector(".bar i").style.width = (1 - left / (minutes * 60e3)) * 100 + "%";
      setText(card.querySelector(".bar span"), left ? spell(left / 60e3) + " to go" : "Home again");
      open.hidden = !vanBack();
      if (vanBack() !== wasBack) reopen();
    });
    return;
  }
  list.append(node("Somebody takes it out for you, even while you’re away.", "empty"));
  vanTrips.forEach(([name, minutes, n, needs], k) => {
    const open = tripOpen(k),
      row = node((open ? icon("Travel") : icon("lock")) + "<div><b>" + (open ? name : "???") + "</b><small>" + (open ? spell(minutes) + " · brings back " + n + " thing" + (n > 1 ? "s" : "") + (n > 1 ? " and " + Math.floor(n / 2) + " ★" : "") : needs - stat("vans") + " more trip" + (needs - stat("vans") > 1 ? "s" : "") + " first") + "</small></div>", "row" + (open ? "" : " locked"));
    if (open) {
      const b = button("Go!", () => leaveInVan(k), "buy");
      b.setAttribute("aria-label", "Send " + name);
      row.append(b);
    }
    list.append(row);
  });
}
function findsPage(list) {
  const room = shelfSize(),
    next = shelfRoom.find((n) => Object.keys(save.finds).length < n);
  list.append(node("What stands on the shelf helps the shop: <b>" + save.shown.length + "</b> of " + room + (next ? " spots. The next one opens at " + next + " finds." : " spots.") + " More of the same make a find better.", "empty"));
  [...places, ...(save.road.open ? [["On the road"]] : [])].forEach(([name], t) => {
    const road = t === places.length, been = road || save.towns.includes(t);
    if (!road && !townUnlocked(t)) return;
    const got = finds.map((_, i) => i).filter((i) => findTown(i) === (road ? -1 : t)),
      all = got.every((i) => save.finds[i]);
    list.append(node(been ? name + (all ? " · complete, all sales +10%" : "") : "???", "title"));
    if (!been) return;
    const grid = node("", "finds");
    got.forEach((i) => {
      const have = save.finds[i] || 0,
        [label, , , rare] = finds[i];
      const b = button(findPicture(i, !!have) + "<b>" + (have ? label : "???") + "</b><small>" + (have ? findStars(i) : rarities[rare][0]) + "</small>", () => {
        if (!have) return sfx.no();
        shownFind = i;
        openPanel("Find");
      }, save.shown.includes(i) ? "on" : "");
      b.setAttribute("aria-label", have ? label : "Not found yet");
      b.style.setProperty("--rare", rarities[rare][2]);
      grid.append(b);
    });
    list.append(grid);
  });
}
let shownFind = 0;
sheets.Find = (list) => {
  const [name, kind, by, rare] = finds[shownFind],
    lv = findLevel(shownFind),
    on = save.shown.includes(shownFind);
  $("h2").textContent = name;
  list.append(node('<div class="badge">' + findPicture(shownFind) + '</div><p><span style="color:' + rarities[rare][2] + '">' + rarities[rare][0] + "</span> " + findStars(shownFind) + "<br>" + kindText(kind, by * lv) + (lv < 5 ? "<br><small>" + (copiesFor(lv + 1) - save.finds[shownFind]) + " more for " + kindText(kind, by * (lv + 1)) + "</small>" : "") + "</p>", "intro"));
  list.append(button(on ? "Take it off the shelf" : "Put it on the shelf", () => {
    if (on) save.shown = save.shown.filter((i) => i !== shownFind);
    else {
      // With a full shelf the one that has stood there longest makes room.
      if (save.shown.length >= shelfSize()) save.shown.shift();
      save.shown.push(shownFind);
    }
    on ? sfx.click() : sfx.shiny();
    persist();
    travelTab = "finds";
    openPanel("Travel");
  }, "action"));
  list.append(button("Back", () => {
    travelTab = "finds";
    openPanel("Travel");
  }));
};
