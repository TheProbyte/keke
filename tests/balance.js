// Plays the real economy headless, buying whatever the big button suggests, and
// checks the pace minute by minute. node tests/balance.js [hours]
// PLAIN=1 leaves out special beans, Lulu's digging, friends helping and the tips from
// Who ordered what, to see how much faster those make it.
const fs = require("fs"), vm = require("vm"), path = require("path");
const hours = +(process.argv[2] ?? 12);
let now = 1.8e12;
const ctx = vm.createContext({ console, localStorage: { getItem: () => null, setItem() {} }, Date: Object.assign(function () {}, { now: () => now }) });
for (const f of ["data", "road", "economy"])
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../web", f + ".js"), "utf8"), ctx);
if (process.env.TUNE) vm.runInContext(process.env.TUNE, ctx);
ctx.tick = (ms) => (now += ms);
ctx.extras = !process.env.PLAIN;
const out = vm.runInContext("(" + function (limit) {
  const log = [], marks = {}, waits = [], moves = [];
  let seed = 7;
  const roll = () => ((seed = (seed * 16807) % 2147483647) % 1e6) / 1e6;
  let t = 0, lastBuy = 0, lastMove = 0, guests = 0;
  const clock = () => (t < 3600 ? (t / 60).toFixed(1) + "m" : (t / 3600).toFixed(2) + "h").padStart(6);
  const say = (m) => log.push(clock() + "  " + m.padEnd(44) + cash(perSecond() * 60) + "/min");
  while (t < limit && save.trips < 4) {
    t++;
    tick(1000);
    // Keen for ten minutes, then on and off. This is an eager player: they
    // use every boost and never miss an order.
    const keen = t < 600, active = keen || t % 1800 < 900;
    // Whichever is faster, tapping or holding
    if (active) for (let i = 0; i < Math.max(keen ? 4 : 2, Math.floor(holdRate() * holdHands())); i++) { count("taps"); tapBrew(); }
    if (active && stat("best") >= 10 && t % 40 === 0) boost("pour", t % 120 ? 1.5 : 2.5, 25);
    if (active && stat("kinds") >= 4 && t % 240 === 0) boost("rush", 3, 20);
    // Three beans in eight are special: rainbow, a shower (8 of 10 caught), a shy one
    if (active && stat("kinds") >= 5 && t % 260 === 0) {
      const kind = extras ? ["", "rainbow", "", "", "shower", "", "", "shy"][(t / 260) % 8] : "";
      gainCash(perSecond() * { "": 120, rainbow: 60, shower: 120, shy: 180 }[kind]);
      if (kind === "rainbow") boost("rainbow", 5, 10);
    }
    if (extras && active) {
      if (stat("kinds") >= 5 && t % 420 === 0) gainCash(perSecond() * 45);
      if (guests > 300 && t % 125 === 0) [() => boost("friend", 1.2, 30), () => boost("cheer", 1.5, 30), () => gainCash(perSecond() * 15)][(t / 125) % 3]();
      if (met() >= 5 && t % 900 === 0) gainCash(perSecond() * 90);
    }
    if (extras && active) {
      // The van goes out again as soon as it's back, the town has its moments, and medals
    if (unlocked("trips") && t % 30 === 0) {
      if (vanBack()) unloadVan(roll);
      if (!vanOut()) sendVan([3, 2, 1, 0].find((k) => tripOpen(k) && k < 3), 0);
    }
    if (localLevels() >= localTiers[1] && t % 290 === 0) boost("local", eventMult(), 25);
    if (t % 20 === 0) earnMedals();
    }
    if (active) { claimOrder(); if (t % 45 === 0) { const f = features.find(([id, when]) => !unlocked(id) && when()); if (f) unlockFeature(f[0]); } }
    earn();
    // One guest every few seconds, as in the game.
    if (t % 4 === 0) { while (serveOne()); if (++guests % 40 === 0) save.visits[(guests / 40) % 9] = Math.floor(guests / 40); }
    if (active) goals.forEach((_, i) => { if (stat("kinds") >= 2 && !save.claimed.includes(i) && goalDone(i)) { save.claimed.push(i); save.dp += goals[i][4]; } });
    if (active && t % 3 === 0) for (let g = 0; g < 4; g++) {
      const pick = bestBuy();
      if (!pick || pick.cost > save.cash) break;
      save.cash -= pick.cost;
      if (pick.station !== undefined) {
        if (!save.lv[pick.station]++) say(stations[pick.station][0]);
        save.stats.best = Math.max(stat("best"), save.lv[pick.station]);
        save.stats.kinds = Math.max(stat("kinds"), save.lv.filter(Boolean).length);
      } else {
        const u = cartUpgrades().find((x) => x.id === pick.id);
        u.buy();
        if (u.id === "open" || u.id === "kettle" || u.id === "staff" || u.id === "cafe" || u.id === "decor" || (u.id === "shop" && save.shop % 3 === 0)) say(u.name);
      }
      waits.push([t - lastBuy, t]);
      lastBuy = t;
    }
    if (!active) lastBuy = t;
    for (const m of [1, 2, 3, 5, 10, 20, 30, 60, 120, 240]) if (t === m * 60) marks[m] = [perSecond() * 60, save.cash, stat("kinds"), save.life];
    if (shopReady() && pendingBeans() >= Math.max(6, beanYield() * 1.8)) {
      say("MOVE with " + pendingBeans() + " beans, fittings " + save.cafe + ", levels " + save.lv);
      moves.push((t - lastMove) / 3600);
      lastMove = t;
      travel(Math.min(4, save.trips + 1));
      for (let k = 0; k < 60; k++) {
        const p = perks.filter((p) => shelfOpen(p[6]) && perk(p[0]) < p[3] && perkCost(p) <= save.beans).sort((x, y) => perkCost(x) - perkCost(y))[0];
        if (!p) break;
        save.beans -= perkCost(p);
        save.perks[p[0]] = perk(p[0]) + 1;
      }
    }
  }
  const worst = (a, b) => waits.filter((w) => w[1] > a && w[1] <= b).reduce((m, w) => Math.max(m, w[0]), 0);
  return { log, marks, moves, early: worst(0, 600), hour: worst(600, 3600), late: worst(3600, 1e9), first: waits[0][1], buys: waits.length };
} + ")", ctx)(hours * 3600);
if (process.env.LOG) console.log(out.log.join("\n"));
const money = vm.runInContext("cash", ctx);
for (const [m, [rate, , kinds]] of Object.entries(out.marks)) console.log(String(m).padStart(4) + " min: " + money(rate).padStart(9) + "/min, " + kinds + " machines");
// [at least, at most] sales per minute
const targets = { 1: [5, 100], 3: [50, 500], 5: [100, 1200], 10: [500, 5e3], 30: [4e3, 60e3], 60: [80e3, 2e6] };
let bad = Object.entries(targets).filter(([m, [lo, hi]]) => !(out.marks[m][0] >= lo && out.marks[m][0] <= hi)).map(([m]) => m + " min out of range");
if (out.early > 75 || out.hour > 200 || out.late > 900) bad.push("too long between purchases");
if (!out.moves.length || out.moves[0] < 3 || out.moves[0] > 9) bad.push("first town takes " + out.moves[0] + " h");
if (bad.length) { console.error(bad.join("; ")); process.exitCode = 1; }
console.log(`first buy at ${out.first}s; longest waits ${out.early}s, ${out.hour}s, ${out.late}s; hours per town ${out.moves.map((x) => x.toFixed(1)).join(", ")}`);
