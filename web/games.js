// Little games (the fourth is in whose.js), each a minute or less: fetch with Lulu, dropping the needle
// on a record, and taking cookies out of the oven in time. They fill the screen
// while they last, and nothing is lost by leaving.
let fun = null;
const cookieRest = 300, // seconds between batches
  recordTime = 600;
const hasPlayer = () => save.decor >= 4 || save.flat.includes(18) || save.items.includes(11);
const batchLeft = () => Math.max(0, Math.ceil((save.oven - Date.now()) / 1000));
const fetchDone = () => save.fetched === dayNumber();
const funKinds = {
  fetch: ["Fetch with Lulu", "Pull back, aim for the ring and let go"],
  needle: ["Drop the needle", "Tap when the needle is over the gold groove"],
  cookies: ["Fresh cookies", "Tap to pull the tray out when they’re golden"],
};
function startFun(kind) {
  if (fun || menu || slide) return;
  if (kind === "cookies" && batchLeft()) return notice("The next batch is still rising");
  closePanel();
  fun = { kind, at: performance.now(), state: "ready" };
  if (kind === "fetch") Object.assign(fun, { throws: 0, hits: 0, dog: { x: -30, d: 0.02, face: 1, stride: 0, to: null }, ball: null }), nextRing();
  if (kind === "needle") fun.song = Math.max(0, tracks.indexOf(track())), newGroove();
  if (kind === "cookies") Object.assign(fun, { state: "bake", speed: 0.15 + Math.random() * 0.1, bend: Math.random() * tau });
  if (kind === "whose") Object.assign(fun, { round: 1, misses: 0, done: 0 }), startRound();
  document.body.classList.add("fun");
  const box = $("#fun");
  box.querySelector("button").onclick = endFun;
  box.hidden = false;
  box.querySelector("b").textContent = funKinds[kind][0];
  funSay(funKinds[kind][1]);
  funRow();
  quiet();
  sfx.click();
}
function endFun() {
  if (!fun) return;
  fun = null;
  document.body.classList.remove("fun");
  $("#fun").hidden = true;
  quiet();
  persist();
  hudNow();
}
const funSay = (text) => setText($("#fun small"), text);
function funRow(...buttons) {
  $("#fun div").replaceChildren(...buttons);
  if (fun?.kind !== "needle" || fun.state !== "ready") return;
  const turn = (by) => () => {
    fun.song = (fun.song + by + tracks.length) % tracks.length;
    sfx.touch("page");
    funRow();
  };
  const [back, on] = [button("‹", turn(-1)), button("›", turn(1))];
  back.setAttribute("aria-label", "Previous song");
  on.setAttribute("aria-label", "Next song");
  $("#fun div").append(back, node("", "title"), on);
  $("#fun .title").textContent = tracks[fun.song][1];
}
function funOver(text, again) {
  fun.state = "over";
  funSay(text);
  funRow(...(again ? [button("Again", () => { const { kind } = fun; endFun(); startFun(kind); }, "action")] : []), button("Done", endFun, "action rose"));
}

// ---- Fetch. The lawn runs away from us: d is how far out something is, 0 to 1.
const lawnY = (d) => 336 - 166 * (1 - (1 - d) ** 1.5),
  lawnSize = (d) => 1.5 - 0.95 * (1 - (1 - d) ** 1.35),
  lawnX = (x, d) => x * (1 - 0.42 * d);
function nextRing() {
  const n = fun.throws;
  fun.ring = { x: spread(n < 1 ? 20 : 62), d: 0.42 + Math.random() * (n < 1 ? 0.15 : 0.46), sway: n > 0 ? 13 + n * 6 : 0, wide: Math.max(10, 16 - n * 1.6), at: performance.now() };
}
const ringAt = () => [fun.ring.x + Math.sin((performance.now() - fun.ring.at) / (980 - fun.throws * 70)) * fun.ring.sway, fun.ring.d];
// Where a pull lands
const aimed = ([dx, dy]) => [Math.max(-90, Math.min(90, -dx * 1.25)), Math.max(0.08, Math.min(1, Math.max(0, dy) / 92))];
function throwBall() {
  const [x, d] = aimed(fun.pull),
    [rx, rd] = ringAt();
  fun.pull = null;
  fun.throws++;
  // The ring waits for the ball, so what you aim at is what you get.
  Object.assign(fun.ring, { x: rx, sway: 0 });
  fun.ball = { x, d, at: performance.now(), hit: ((lawnX(x, d) - lawnX(rx, rd)) / fun.ring.wide) ** 2 + ((lawnY(d) - lawnY(rd)) / (fun.ring.wide * 0.52)) ** 2 < 1 };
  fun.state = "fly";
  sfx.whoosh();
  buzz(8);
}
function fetchStep(dt, now) {
  const { dog: pup, ball } = fun;
  if (fun.state === "fly" && now - ball.at > 850) {
    fun.state = "run";
    const [x, y] = [lawnX(ball.x, ball.d), lawnY(ball.d)];
    dust(x, y, "#c9e29a");
    if (ball.hit) {
      fun.hits++;
      sparks(x, y - 4, 9);
      sfx.touch("sweet");
      buzz([10, 30, 14]);
    } else sfx.touch("pat");
  }
  if (fun.state !== "run" && fun.state !== "back") return;
  const to = fun.state === "run" ? [ball.x, ball.d] : [-30, 0.02],
    dx = to[0] - pup.x,
    dd = to[1] - pup.d,
    far = Math.hypot(dx, dd * 130),
    go = Math.min(far, dt * 175);
  if (far > 0.5) {
    pup.x += (dx / far) * go;
    pup.d += (dd / far) * go;
    if (Math.abs(dx) > 1) pup.face = dx > 0 ? 1 : -1;
    pup.stride += go / 15;
    return;
  }
  if (fun.state === "run") {
    fun.state = "back";
    return sfx.pet();
  }
  fun.ball = null;
  pup.face = 1;
  if (fun.throws < 5) {
    fun.state = "ready";
    nextRing();
    return funSay(fun.hits + " of " + fun.throws + " in the ring");
  }
  count("pets", 5);
  count("fetches");
  const won = fun.hits >= 3 && !fetchDone();
  if (won) {
    save.fetched = dayNumber();
    save.dp++;
    confetti(0, 120, 26, 120);
    sfx.fanfare();
  } else hearts(lawnX(pup.x, pup.d), lawnY(pup.d) - 34, 4);
  persist();
  funOver(fun.hits + " of 5! " + (won ? "Lulu found a Dream Point ★" : fun.hits < 3 ? "Lulu says: again!" : "Today’s Dream Point is yours already"), true);
}
let lawn = null;
function paintLawn() {
  const key = [W, H, phase()].join();
  if (lawn?.key !== key) {
    lawn = Object.assign(document.createElement("canvas"), { width: W, height: H, key });
    const before = [c, seed], L = Math.ceil(W / 2);
    c = lawn.getContext("2d");
    c.translate(Math.floor(W / 2), 0);
    seed = 31;
    garden(-L, 0, L * 2, 172);
    // White picket fence
    for (let x = -L; x < L; x += 7) r(x, 152, 5, 21, "#f6f2ea"), r(x + 4, 152, 1, 21, "#c9c2b8"), r(x + 1, 150, 3, 2, "#f6f2ea");
    r(-L, 158, W + 2, 2, "#e4ded4");
    r(-L, 167, W + 2, 2, "#e4ded4");
    const tones = { day: ["#6d9f50", "#7bae58", "#8abb62", "#9ac96f"], dusk: ["#8a8a4c", "#9c9653", "#b0a55c", "#c4b268"], night: ["#2c4a48", "#33544e", "#3b5f55", "#446a5c"] }[phase()];
    for (let y = 172; y < H; y++) for (let x = -L; x < L; x++) {
      const near = (y - 172) / (H - 172), v = noise((x / (1 + near * 2)) * 0.09 + 20, y * 0.07) * 0.7 + noise(x * 0.5, y * 0.5) * 0.3;
      r(x, y, 1, 1, tones[Math.max(0, Math.min(3, dithered((v - 0.15) * 5 - 0.5, x, y)))]);
    }
    for (let i = 0; i < 420; i++) {
      const y = 176 + rand() ** 0.7 * (H - 176), tall = 1 + ((y - 172) / (H - 172)) * 4;
      r(rand() * W - L, y - tall, 1, tall, tones[i % 2 ? 3 : 0]);
    }
    for (let i = 0; i < 26; i++) {
      const x = rand() * W - L, y = 180 + rand() * (H - 190), big = y > 270 ? 2 : 1;
      r(x - big, y, big * 2 + 1, 1, "#ffffff");
      r(x, y - big, 1, big * 2 + 1, "#ffffff");
      r(x, y, 1, 1, "#ffce65");
    }
    [c, seed] = before;
  }
  c.drawImage(lawn, -Math.floor(W / 2), 0);
}
function tennisBall(x, y, size) {
  oval(x, y, size + 1, size + 1, "#4f6a2c");
  oval(x, y, size, size, "#d8ec5a");
  r(x - size * 0.5, y - size * 0.6, Math.max(1, size * 0.5), 1, "#f8ffc0");
}
function sizedDog(x, d, s, face, mood, stride) {
  c.save();
  c.translate(Math.round(lawnX(x, d)), Math.round(lawnY(d)));
  c.scale(lawnSize(d), lawnSize(d));
  oval(0, 0, 11, 2, "#24401f50");
  dog(0, 0, s, face, mood, stride);
  c.restore();
}
function paintFetch(s, dt, now) {
  fetchStep(dt, now);
  if (!fun) return;
  paintLawn();
  const { dog: pup, ball } = fun;
  if (fun.state !== "over") {
    const [rx, rd] = ringAt(), x = lawnX(rx, rd), y = lawnY(rd), beat = 1 + Math.sin(s * 4) * 0.05;
    for (const [w, tone] of [[fun.ring.wide, "#ffffff"], [fun.ring.wide * 0.68, "#ff8f86"], [fun.ring.wide * 0.34, "#ffffff"]]) for (let i = 0; i < 44; i++) {
      const a = (i / 44) * tau;
      r(x + Math.cos(a) * w * beat, y + Math.sin(a) * w * 0.52 * beat, 2, 1, tone);
    }
  }
  if (fun.state === "ready") {
    sizedDog(pup.x, pup.d, s, 1, "sit", 0);
    let [bx, by] = [0, lawnY(0) + 6];
    if (fun.pull) {
      const [tx, td] = aimed(fun.pull), X = lawnX(tx, td), Y = lawnY(td);
      // The path fades out halfway: the rest is up to you.
      for (let i = 1; i < 8; i++) {
        const k = i / 12;
        oval(bx + (X - bx) * k, by + (Y - by) * k - Math.sin(k * Math.PI) * 62, k < 0.5 ? 1.5 : 1, k < 0.5 ? 1.5 : 1, "#ffffffd0");
      }
      bx += Math.max(-20, Math.min(20, fun.pull[0] * 0.3));
      by += Math.max(0, Math.min(22, fun.pull[1] * 0.25));
    }
    tennisBall(bx, by, 5);
  } else if (fun.state === "fly") {
    sizedDog(pup.x, pup.d, s, 1, "sit", 0);
    const k = (now - ball.at) / 850, X = lawnX(ball.x, ball.d) * k, Y = lawnY(0) + 6 + (lawnY(ball.d) - lawnY(0) - 6) * k;
    oval(X, Y, 3, 1, "#24401f50");
    tennisBall(X, Y - Math.sin(k * Math.PI) * 62, 5 - 3 * k * ball.d);
  } else {
    if (fun.state === "run") tennisBall(lawnX(ball.x, ball.d), lawnY(ball.d) - 2, 5 - 3 * ball.d);
    sizedDog(pup.x, pup.d, s, pup.face, fun.state === "over" ? "sit" : "walk", pup.stride);
    if (fun.state === "back") {
      const k = lawnSize(pup.d);
      tennisBall(lawnX(pup.x, pup.d) + pup.face * 11 * k, lawnY(pup.d) - 10 * k, 2 * k);
    }
  }
}

// ---- The needle swings in and out over the record. One groove is gold.
function newGroove() {
  fun.groove = 30 + Math.random() * 24;
  fun.phase = Math.random() * tau;
}
const needleReach = (now) => (fun.state === "ready" ? 43 + Math.sin((now - fun.at) / 510 + fun.phase) * 27 : fun.reach);
function dropNeedle() {
  const now = performance.now();
  fun.reach = needleReach(now);
  fun.state = "down";
  fun.dropped = now;
  fun.good = Math.abs(fun.reach - fun.groove) < 4;
  if (!fun.good) {
    fun.misses = (fun.misses || 0) + 1;
    sfx.touch("click");
    buzz(20);
    return funSay(["Krrt! So close. Once more", "Oops. Lulu pretends she didn’t hear it"][fun.misses % 2]);
  }
  boost("record", 1.2, recordTime);
  count("spins");
  playSong(fun.song);
  if (home === true) startDance();
  sfx.touch("sweet");
  buzz([12, 30, 24]);
  funOver("Perfect. The mood adds 20% to sales for 10 minutes");
}
const discs = {};
function paintNeedle(s, dt, now) {
  const L = Math.ceil(W / 2), cy = 196, size = 74, turning = fun.good || fun.state === "ready";
  fun.turn = (fun.turn || 0) + (turning ? dt * 3.4 : 0);
  if (fun.state === "down" && !fun.good && now - fun.dropped > 900) {
    fun.state = "ready";
    newGroove();
  }
  // Oak plinth on a dark table
  if (!discs.deck || discs.key !== W) {
    discs.key = W;
    discs.deck = document.createElement("canvas");
    discs.deck.width = W;
    discs.deck.height = H;
    const before = [c, seed];
    c = discs.deck.getContext("2d");
    c.translate(Math.floor(W / 2), 0);
    seed = 12;
    for (let y = 0; y < H; y += 26) r(-L, y, W + 2, 26, (y / 26) % 2 ? "#4c342b" : "#523930"), r(-L, y, W + 2, 1, "#3a261f");
    for (let i = 0; i < 160; i++) r(rand() * W - L, rand() * H, 10 + rand() * 24, 1, i % 2 ? "#5c4136" : "#442d25");
    dropShadow(-87, cy - 88, 174, 176, 5);
    box(-87, cy - 88, 174, 176, "#c98a56", "#3a261f");
    for (let i = 0; i < 90; i++) r(-84 + rand() * 140, cy - 86 + rand() * 171, 8 + rand() * 20, 1, i % 2 ? "#d99c68" : "#b87b49");
    r(-86, cy - 87, 172, 2, "#ecb98a");
    oval(-6, cy + 2, 77, 77, "#3a261f60");
    oval(-6, cy, 77, 77, "#33303d");
    [c, seed] = before;
  }
  c.drawImage(discs.deck, -Math.floor(W / 2), 0);
  // The record: shiny wedges turn over still grooves
  const x0 = -6;
  oval(x0, cy, size, size, "#1c1922");
  for (let g = 20; g < size; g += 3) for (let i = 0; i < 120; i++) {
    const a = (i / 120) * tau, shineOn = Math.abs(Math.sin(a - 0.7)) > 0.93;
    if (shineOn || (i + g) % 2) r(x0 + Math.cos(a) * g, cy + Math.sin(a) * g, 1, 1, shineOn ? "#6a6478" : "#2c2834");
  }
  const gold = fun.good ? "#fff1b0" : "#ffcb4a";
  for (let d = -2; d <= 2; d++) for (let i = 0; i < 260; i++) {
    const a = (i / 260) * tau;
    r(x0 + Math.cos(a) * (fun.groove + d), cy + Math.sin(a) * (fun.groove + d), 1, 1, Math.abs(d) > 1 ? "#a87a2a" : gold);
  }
  const label = ["#e2706a", "#5f9f98", "#f0b93a", "#8a7fc4", "#7fa85a", "#e08fae"][fun.song % 6];
  oval(x0, cy, 17, 17, label);
  for (let i = 0; i < 3; i++) {
    const a = fun.turn + (i * tau) / 3;
    oval(x0 + Math.cos(a) * 10, cy + Math.sin(a) * 10, 2.4, 2.4, "#fff6e6");
  }
  oval(x0, cy, 2, 2, "#2a2630");
  // The arm: its tip lies on the line down to the right of the label
  const reach = needleReach(now), up = fun.state === "ready" ? 5 : 0,
    [tx, ty] = [x0 + reach * 0.62, cy + reach * 0.78 - up], [px, py] = [72, cy - 66];
  if (up) line(px + 3, py + 8, tx + 3, ty + 9, "#00000048", 3);
  oval(px, py, 12, 12, "#5a4638");
  oval(px, py, 9, 9, "#d3d8de");
  line(px, py, tx + 5, ty - 6, "#4d555c", 5);
  line(px, py, tx + 5, ty - 6, "#e4e8ec", 3);
  box(tx - 3, ty - 9, 9, 11, "#33303d");
  r(tx, ty + 2, 2, 3, "#ffffff");
  if (fun.good && every("needlenote", 420)) add("note", spread(50), cy - 70, { vx: spread(12), vy: -20, life: 1.5, color: pick(["#ffb3c0", "#ffe08a", "#a9dcff"]) });
}

// ---- Cookies. No clock: the dough itself says when, and the bar under the glass agrees.
const bakeStage = (now) => {
  const t = (now - fun.at) / 1000;
  return Math.max(0, t * fun.speed + Math.sin(t * 1.7 + fun.bend) * 0.05 - Math.sin(fun.bend) * 0.05);
};
const goldenBand = [0.63, 0.75];
function pullTray() {
  const now = performance.now(), done = bakeStage(now), [from, to] = goldenBand;
  fun.done = done;
  fun.pulled = now;
  const good = done >= from && done <= to, close = !good && done > from - 0.09 && done < to + 0.08;
  save.oven = Date.now() + (good || close ? cookieRest : 60) * 1000;
  count("batches");
  if (good || close) {
    boost("cookies", good ? 1.5 : 1.2, good ? 120 : 60);
    sfx.perfect(good ? 3 : 1);
    if (good) sparks(0, 200, 12);
  } else sfx.spill();
  buzz(good ? [12, 30, 24] : 20);
  persist();
  funOver(good ? "Golden! Full bakery case: sales ×1.5 for 2 minutes" : close ? (done < from ? "A bit soft, still lovely: sales ×1.2" : "Extra crunchy: sales ×1.2") : done < from ? "That’s still dough. Hunter ate it anyway" : "Charcoal. Next batch in a minute");
}
const mixTones = (a, b, k) => "#" + [1, 3, 5].map((i) => hex2(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k)).join("");
function cookieTone(k) {
  const stops = [[0, "#f3e0bd"], [0.4, "#ecc98f"], [0.68, "#dc9a4c"], [0.86, "#8a5230"], [1.05, "#3a2522"]];
  for (let i = 1; i < stops.length; i++) if (k < stops[i][0]) return mixTones(stops[i - 1][1], stops[i][1], (k - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]));
  return "#3a2522";
}
function bigCookie(x, y, k, i) {
  const size = 11 + Math.min(1, k * 1.8) * 5, tone = cookieTone(k), flat2 = 0.62;
  oval(x + 1, y + 3, size, size * flat2, "#00000050");
  oval(x, y + 1, size, size * flat2, cookieTone(k + 0.14));
  oval(x, y - 1, size - 1, size * flat2 - 1, tone);
  oval(x - size * 0.25, y - 3, size * 0.45, size * 0.2, cookieTone(Math.max(0, k - 0.12)));
  for (let j = 0; j < 6; j++) {
    const a = j * 1.05 + i * 0.7;
    r(x + Math.cos(a) * size * 0.55 - 1, y - 1 + Math.sin(a) * size * 0.32 - 1, 3, 2, "#4a2a20");
    r(x + Math.cos(a) * size * 0.55 - 1, y - 1 + Math.sin(a) * size * 0.32 - 1, 1, 1, "#7a4a38");
  }
}
function paintCookies(s, dt, now) {
  const L = Math.ceil(W / 2), k = fun.done ?? bakeStage(now),
    out = fun.pulled ? easeIn(Math.min(1, (now - fun.pulled) / 420)) : 0;
  if (!fun.pulled && k > 1.08) return pullTray();
  // Tiles, then the oven
  r(-L, 0, W + 2, H, "#7d9270");
  for (let y = 0; y < H; y += 15) for (let x = -L - ((y / 15) % 2) * 13; x < L; x += 26) r(x + 1, y + 1, 24, 13, "#889d7b"), r(x + 1, y + 1, 24, 1, "#9cb08e");
  dropShadow(-80, 92, 160, 186, 5);
  box(-80, 92, 160, 186, "#cfd6d9", "#3a3f45");
  r(-78, 94, 156, 3, "#f3f6f7");
  r(-78, 118, 156, 1, "#8d979d");
  for (const [x, tone] of [[-64, "#e2504a"], [-50, "#ffce65"], [52, "#33383d"], [66, "#33383d"]]) oval(x, 107, 5, 5, "#5b646b"), oval(x, 106, 4, 4, tone);
  box(-22, 101, 44, 12, "#22303a", "#3a3f45");
  lettering(fun.pulled ? "DING" : "BAKE", 0, 104, "#8ff0c8");
  box(-70, 126, 140, 104, "#5b646b", "#3a3f45");
  r(-66, 130, 132, 96, "#2c1a1a");
  const heat = 0.8 + Math.sin(s * 5) * 0.06;
  shine(0, 226, 90, "#ff8a3a" + hex2(190 * heat));
  shine(0, 130, 70, "#ffb35c" + hex2(120 * heat));
  for (const y of [134, 222]) for (let x = -62; x < 62; x += 2) r(x, y + (x % 4 ? 0 : 1), 2, 1, Math.sin(s * 7 + x * 0.4) > 0 ? "#ffd08a" : "#ff8a4a");
  const slideY = out * 66;
  c.save();
  if (!out) {
    c.beginPath();
    c.rect(-66, 130, 132, 96);
    c.clip();
  }
  box(-60, 160 + slideY, 120, 52, "#8d979d", "#4d555c");
  r(-58, 162 + slideY, 116, 2, "#c3cbcf");
  for (let i = 0; i < 6; i++) bigCookie(-38 + (i % 3) * 38, 174 + Math.floor(i / 3) * 24 + slideY, k, i);
  c.restore();
  if (!out) for (let j = 0; j < 3; j++) line(-60 + j * 9, 220, -20 + j * 9, 134, "#ffffff14", 4);
  box(-52, 238 + (out ? 34 : 0), 104, 8, "#e9edef", "#3a3f45");
  // From dough to charcoal
  const y = 298;
  box(-62, y, 124, 13, "#fff6e6", "#4a2c36");
  for (let i = 0; i < 118; i++) r(-59 + i, y + 3, 1, 7, cookieTone((i / 118) * 1.08));
  const [a, b] = goldenBand.map((v) => -59 + (v / 1.08) * 118);
  for (const [x, top, w, h] of [[a - 1, y - 2, b - a + 3, 2], [a - 1, y + 13, b - a + 3, 2], [a - 2, y - 2, 2, 17], [b + 1, y - 2, 2, 17]]) r(Math.round(x), top, Math.round(w), h, "#4f9a3c");
  const at = -59 + Math.min(1, k / 1.08) * 118;
  for (let j = 0; j < 5; j++) r(at - j, y - 4 - j, j * 2 + 1, 1, "#4a2c36");
  if (k > 0.86) for (let i = 0; i < 9; i++) {
    // Smoke: small puffs that thin out as they rise
    const up = (s * 0.5 + i / 9) % 1;
    c.globalAlpha = Math.sin(up * Math.PI) * 0.4;
    oval(-34 + (i % 4) * 22 + Math.sin(s * 2 + i * 2) * 4, 166 - up * 34, 2 + up * 2, 2 + up, "#8d8488");
    c.globalAlpha = 1;
  }
  else if (k > 0.45) for (let i = 0; i < 2; i++) wisp(-18 + i * 36, 158 + slideY, s, 14);
}

function paintFun(s, dt) {
  const now = performance.now();
  shadeNow = "";
  wetNow = 0;
  ({ fetch: paintFetch, needle: paintNeedle, cookies: paintCookies, whose: paintWhose })[fun.kind](s, dt, now);
}
function funDown(x, y) {
  if (performance.now() - fun.at < 250) return;
  if (fun.kind === "fetch" && fun.state === "ready") fun.from = [x, y], (fun.pull = [0, 0]);
  else if (fun.kind === "needle" && fun.state === "ready") dropNeedle();
  else if (fun.kind === "cookies" && fun.state === "bake") pullTray();
  else if (fun.kind === "whose") handOver(x, y);
}
function funMove(x, y) {
  if (fun.pull) fun.pull = [x - fun.from[0], y - fun.from[1]];
}
function funUp() {
  if (!fun.pull) return;
  if (fun.pull[1] > 10) throwBall();
  else (fun.pull = null), funSay("Pull down, away from the ring, then let go");
}

// The list on the home page
const funPictures = {
  fetch: (m) => m.ball(0, -10, 9, 9, "#cfe255", { gloss: 1 }).dot(-6, -14, 1, 7, solid("#f8ffd8")).dot(6, -14, 1, 7, solid("#f8ffd8")).dot(-5, -16, 1, 2, solid("#f8ffd8")).dot(5, -16, 1, 2, solid("#f8ffd8")),
  needle: (m) => m.ball(-1, -10, 11, 10, "#1f1c25", { gloss: 1 }).next().ball(-1, -10, 4, 4, "#e2706a").dot(-1, -10, 1, 1, dark).next().limb(11, -19, 1, 5, -7, 1, "#d3d8de"),
  whose: (m) => {
    m.slab(-10, -11, 13, 11, "#ff8f86", { corner: 3, gloss: 1 }).limb(4, -8, 1.2, 6, -5, 1.2, "#ff8f86").next().ball(3, -16, 8.6, 7, "#fffaf0").limb(-1, -12, 2, -3, -10, 0.8, "#fffaf0");
    for (const [x, y, w, h] of [[1, -20, 4, 1], [5, -19, 1, 2], [3, -17, 2, 1], [3, -16, 1, 1], [3, -14, 1, 1]]) m.dot(x, y, w, h, dark);
  },
  cookies: (m) => {
    m.ball(0, -9, 11, 9, "#dc9a4c", { gloss: 1 });
    for (const [x, y] of [[-5, -12], [2, -14], [5, -8], [-3, -6], [1, -10]]) m.dot(x, y, 2, 2, solid("#5a3427"));
  },
};
sheets.Play = (list) => {
  const row = (kind, text, state) => {
    const el = node('<div class="tile">' + picture("fun" + kind, [-14, -23, 28, 26], funPictures[kind]) + "</div><div><b>" + funKinds[kind][0] + "</b><small></small></div>", "row"),
      b = button(state || "Play", () => startFun(kind), "buy");
    setText(el.querySelector("small"), text);
    b.setAttribute("aria-label", "Play " + funKinds[kind][0]);
    b.disabled = !!state;
    el.append(b);
    list.append(el);
  };
  row("fetch", fetchDone() ? "Today’s Dream Point is yours" : "3 of 5 in the ring: a Dream Point a day");
  row("needle", hasPlayer() ? "Pick a song · sales +20% for 10 minutes" : "Find a record for her room first", hasPlayer() ? "" : "Later");
  row("whose", whoseReady() ? (stat("whose") ? "Best: " + stat("whose") + " of " + whoseRounds + " rounds · " : "Remember who asked for what · ") + (trayLeft() ? "tips again in " + Math.ceil(trayLeft() / 60) + " min" : "tips for every round") : "Meet 5 regulars first", whoseReady() ? "" : "Later");
  const wait = batchLeft();
  row("cookies", save.decor < 1 ? "Needs the cookie oven in the shop" : wait ? "Dough is rising · " + Math.ceil(wait / 60) + " min" : "A full bakery case: sales ×1.5", save.decor < 1 ? "Later" : wait ? "Soon" : "");
};
