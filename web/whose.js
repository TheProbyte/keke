// Who ordered what? A few regulars say what they'd like, once. Then the cups come out
// one by one, and each goes to whoever asked for it. More people every other round,
// and in between two of them swap places.
const trayRest = 600, // seconds until the tip jar counts again
  whoseRounds = 6,
  whoseCrowd = [3, 3, 4, 4, 5, 5];
const trayLeft = () => Math.max(0, Math.ceil((save.tray - Date.now()) / 1000));
const whoseTip = (rounds) => rounds * Math.max(10, perSecond() * 15);
const mix = (list) => list.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const whoseReady = () => met() >= 5;
const askFor = (drink) => (/^[AEIOU]/.test(drink) ? "an " : "a ") + drink;
funKinds.whose = ["Who ordered what?", "Listen first, then hand out the cups"];
const whoseX = (i, n) => (i - (n - 1) / 2) * Math.min(46, (W - 38) / Math.max(1, n - 1));
function startRound() {
  const n = whoseCrowd[fun.round - 1],
    known = Object.keys(save.visits).map(Number).filter((id) => !retired(id)),
    drinks = mix(stations.map((s) => s[1])).slice(0, n);
  // New faces each round, as far as she knows that many
  const rested = mix(known.filter((id) => !(fun.folk || []).some((p) => p.id === id))),
    who = [...rested, ...mix(known.filter((id) => !rested.includes(id)))].slice(0, n);
  fun.folk = who.map((id, i) => ({ id, drink: drinks[i], x: whoseX(i, n), to: whoseX(i, n), served: 0, no: 0, stride: 0 }));
  fun.cups = mix(drinks);
  fun.swaps = fun.round % 2 ? 0 : fun.round / 2;
  Object.assign(fun, { state: "tell", turn: -1, at2: performance.now() + (fun.round > 1 ? 350 : 900) });
}
const tellTime = () => 1650 - fun.round * 90;
function whoseStep(dt, now) {
  const { folk } = fun;
  for (const p of folk) {
    const go = Math.sign(p.to - p.x) * Math.min(Math.abs(p.to - p.x), dt * 62);
    p.x += go;
    p.way = go ? Math.sign(go) : 0;
    p.stride += Math.abs(go) / stepLength;
  }
  if (now < fun.at2) return;
  if (fun.state === "tell") {
    if (++fun.turn < folk.length) {
      const p = folk[fun.turn];
      fun.at2 = now + tellTime();
      funSay(nameOf(p.id) + ": " + askFor(p.drink) + ", please");
      return sfx.pop();
    }
    fun.state = "swap";
    fun.at2 = now + 250;
    return fun.swaps ? funSay("Hey, stay in line!") : undefined;
  }
  if (fun.state === "swap") {
    if (folk.some((p) => p.x !== p.to)) return;
    if (fun.swaps-- > 0) {
      const [a, b] = mix(folk);
      [a.to, b.to] = [b.to, a.to];
      return;
    }
    fun.state = "ask";
    return nextCup();
  }
  if (fun.state === "next") {
    fun.round++;
    startRound();
    funSay("Round " + fun.round + " of " + whoseRounds);
  }
}
function nextCup() {
  fun.cup = fun.cups.shift();
  fun.cupAt = performance.now();
  if (fun.cup) return funSay("Who ordered the " + fun.cup + "?");
  fun.done = fun.round;
  nudge("whosejar");
  if (fun.round === whoseRounds) return endWhose();
  Object.assign(fun, { state: "next", at2: performance.now() + 1100 });
  funSay(["Every cup in the right hands!", "Not one mix-up!", "You really listen!"][fun.round % 3]);
  sfx.perfect(fun.round);
}
function handOver(x, y) {
  const now = performance.now();
  if (fun.state !== "ask" || !fun.cup || y < 120 || now - fun.cupAt < 180) return;
  const p = fun.folk.filter((p) => !p.served).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
  if (!p || Math.abs(p.x - x) > 21) return;
  if (p.drink === fun.cup) {
    p.served = now;
    hearts(p.x, 194, 2);
    sfx.touch("sweet");
    buzz([10, 24, 10]);
    return nextCup();
  }
  p.no = now;
  fun.misses++;
  sfx.no();
  buzz(24);
  if (fun.misses > 2) return endWhose();
  funSay(nameOf(p.id) + ": that’s not mine. " + (fun.misses === 2 ? "Last try!" : "Try again"));
}
function endWhose() {
  const won = fun.done && !trayLeft() ? whoseTip(fun.done) : 0,
    all = fun.done === whoseRounds,
    best = stat("whose");
  save.stats.whose = Math.max(best, fun.done);
  count("trays");
  if (won) {
    gainCash(won);
    save.tray = Date.now() + trayRest * 1000;
    all ? sfx.fanfare() : sfx.register();
  } else sfx.fine();
  if (all) confetti(0, 130, 30, 120);
  fun.cup = null;
  persist();
  funOver((all ? "All " + whoseRounds + " rounds!" : fun.done ? fun.done + (fun.done === 1 ? " round" : " rounds") + (fun.done > best && best ? ", your best!" : "!") : "Oops. Everybody gets a refill") +
    (won ? " Tips: +" + cash(won) : fun.done ? " Tips again in " + Math.ceil(trayLeft() / 60) + " min" : ""), true);
}
// The view from behind the counter
function paintWhose(s, dt, now) {
  if (fun.state !== "over") whoseStep(dt, now);
  const L = Math.ceil(W / 2), top = 252;
  r(-L, 0, W + 2, top, "#7d9270");
  for (let x = -L; x < L; x += 14) r(x, 0, 1, 184, "#748967");
  r(-L, 184, W + 2, 3, "#e9dcc0");
  r(-L, 187, W + 2, top - 187, "#a8683f");
  for (let x = -L; x < L; x += 11) r(x, 187, 1, top - 187, "#8d5433");
  for (const x of [-62, 62]) {
    dropShadow(x - 23, 96, 46, 66, 3);
    box(x - 23, 96, 46, 66, "#fff4dc", "#4a2c36");
    r(x - 20, 99, 40, 60, "#bfe0ee");
    r(x - 20, 99, 40, 20, "#a9d3ea");
    for (let i = 0; i < 40; i++) {
      const high = 13 + Math.round(Math.sin(i * 0.42 + x) * 3 + Math.sin(i * 0.9) * 1.6);
      r(x - 20 + i, 159 - high, 1, high, "#8cb878");
      r(x - 20 + i, 159 - Math.round(high * 0.5), 1, Math.round(high * 0.5), "#7aa868");
    }
    r(x - 1, 99, 2, 60, "#fff4dc");
    r(x - 20, 126, 40, 2, "#fff4dc");
    box(x - 26, 160, 52, 5, "#fff4dc", "#4a2c36");
  }
  // The menu, with a line for every round
  dropShadow(-31, 96, 62, 62, 3);
  box(-31, 96, 62, 62, "#2f3a3c", "#8a5a3c");
  lettering("ROUND " + Math.min(whoseRounds, fun.round), 0, 102, "#ffe9b0");
  for (let i = 0; i < whoseRounds; i++) {
    r(-23, 117 + i * 6, 26 + ((i * 7) % 11), 2, i < fun.done ? "#8fe0a0" : "#6f7f80");
    r(18, 117 + i * 6, 5, 2, i < fun.done ? "#ffce65" : "#6f7f80");
  }
  for (const x of [-62, 0, 62]) line(x, 0, x, 72, "#4a2c36"), shine(x, 80, 26, "#ffe9a060"), oval(x, 76, 9, 5, "#e9a52c"), oval(x, 79, 5, 2, "#fff6c8");
  // Everybody waiting on the other side
  const telling = fun.state === "tell" && fun.folk[fun.turn];
  floorPass = "body";
  for (const p of [...fun.folk].sort((a, b) => !!a.way - !!b.way)) {
    const age = now - p.served,
      no = now - p.no < 700,
      mode = p.way ? "walk" : p.served && age < 700 ? "happy" : p === telling ? "order" : "idle";
    guest(p.id, p.x + (no ? Math.round(Math.sin(now / 45) * 1.6) : 0), 258, mode, mode === "walk" ? p.stride : mode === "happy" ? age / 700 : s, { seconds: 1.5 - p.id * 0.7 + 370 + (s % 1.6), holding: p.served ? p.drink : null, way: p.way || -1 });
  }
  floorPass = "";
  // The counter, with the next cup on it
  r(-L, top, W + 2, 58, "#f3efe6");
  r(-L, top, W + 2, 2, "#ffffff");
  for (let i = 0; i < 24; i++) r(-L + ((i * 53) % W), top + 6 + ((i * 17) % 48), 6 + (i % 4) * 3, 1, "#e2dccf");
  r(-L, top + 58, W + 2, 4, "#c9c0b0");
  r(-L, top + 62, W + 2, H - top, "#c79a62");
  for (let x = -L; x < L; x += 7) r(x, top + 62, 1, H - top, "#b38550");
  r(-L, top + 62, W + 2, 4, "#8d5f38");
  // Clean cups on one side, the tips so far on the other
  oval(-62, top + 47, 13, 3, "#4a2c3630");
  stamp("whosecups", -62, top + 46, [-14, -34, 29, 37], (m) => { for (let i = 0; i < 4; i++) m.next().slab(-7, -8 - i * 7, 14, 8, i % 2 ? "#ffd9cc" : "#fff6e6", { corner: 2, gloss: 1 }).limb(8, -6 - i * 7, 1.1, 10, -4 - i * 7, 1.1, "#fff6e6"); });
  oval(62, top + 47, 12, 3, "#4a2c3630");
  stamp("whosejar" + fun.done, 62, top + 46 + hopOf("whosejar", 3), [-12, -30, 25, 33], (m) => {
    m.slab(-8, -20, 17, 20, "#d6eef0", { corner: 3, gloss: 1, round: 0.6 }).next().slab(-6, -23, 13, 3, "#f3fbfb", { corner: 0 });
    for (let j = 0; j < fun.done * 2.5; j++) m.dot(-6, -3 - j, 13, 1, solid(j % 2 ? "#ffcf4a" : "#e9a52c"));
    for (const [a, b, w] of [[-2, -11, 2], [1, -11, 2], [-3, -10, 7], [-2, -9, 5], [-1, -8, 3], [0, -7, 1]]) m.dot(a, b, w, 1, solid("#ff6277"));
  });
  if (fun.cup) {
    const k = Math.min(1, (now - fun.cupAt) / 220);
    oval(2, top + 51, 21, 4, "#4a2c3640");
    box(-23, top + 45, 46, 5, "#8a5a3c", "#4a2c36");
    drinkBig(fun.cup, 0, top + 46 - Math.round(Math.sin(k * Math.PI) * 6));
  }
  if (telling) speech(Math.max(-L + 16, Math.min(L - 16, telling.x + 9)), 198, telling.drink);
  for (const p of fun.folk) if (now - p.no < 900) {
    const label = textImage("Not mine", "#ffffff");
    c.drawImage(label, Math.round(Math.max(-L + 2, Math.min(L - label.width - 2, p.x - label.width / 2))), 188);
  }
  // Two mix-ups are fine, the third one ends it.
  for (let i = 0; i < 3; i++) stamp("tryheart" + (i < 3 - fun.misses), -14 + i * 14, 328, [-7, -7, 15, 15], (m) => {
    const tone = i < 3 - fun.misses ? "#ff6277" : "#9a7a5c";
    m.limb(-2.4, -1.4, 2.6, 0, 2.6, 1, tone).limb(2.4, -1.4, 2.6, 0, 2.6, 1, tone);
  });
}
function drinkBig(name, x, y) {
  stamp("bigcup" + name, x, y, [-26, -50, 53, 54], (m) => {
    const cup = new Model();
    drinkModel(cup, name);
    m.parts.push(...cup.resize(1.7).parts);
  });
}
