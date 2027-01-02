// Plays several kinds of player through the later towns, thousands of beans or ten, and
// checks that none of those towns is over in minutes or takes forever.
// node tests/towns.js [player]
const fs = require("fs"), path = require("path"), vm = require("vm"), { spawn } = require("child_process");
const players = {
  // Sells the shop as soon as it's finished, half an hour at a time
  steady: { taps: 2, breaks: 1 },
  // Holds with both thumbs whenever two are allowed, without a pause
  holder: { hold: 1 },
  // The same after staying long enough in the first town for 300 beans
  saver: { hold: 1, beans: 300 },
  // Every perk there was before the new shelves, and beans to spare
  maxed: { hold: 1, beans: 3000 },
  beyond: { hold: 1, beans: 40000 },
};
function play(P) {
  let now = 1.8e12;
  const ctx = vm.createContext({ P, tick: (ms) => (now += ms), localStorage: { getItem: () => null, setItem() {} }, Date: Object.assign(function () {}, { now: () => now }) });
  for (const f of ["data", "road", "economy"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "../web", f + ".js"), "utf8"), ctx);
  return vm.runInContext("(" + function () {
    const towns = [], priced = furniture.map((f, i) => [f[1], i]).sort((a, b) => a[0] - b[0]);
    let seed = 7;
    const roll = () => ((seed = (seed * 16807) % 2147483647) % 1e6) / 1e6;
    let t = 0, start = 0, busy = 0, last = 0, wait = 0, guests = 0;
    while (towns.length < places.length && t < 260 * 3600) {
      t++;
      tick(1000);
      const active = !P.breaks || t < 600 || t % 1800 < 900;
      if (active) {
        busy++;
        for (let i = Math.max(t < 600 ? 4 : 2, Math.floor(P.hold ? holdRate() * holdHands() * 0.8 : P.taps)); i > 0; i--) count("taps"), tapBrew();
        if (stat("best") >= 10 && t % 40 === 0) count("perfect"), boost("pour", t % 120 ? 1.5 : 2.5, 25 + perk("gabby") * 5);
        if (stat("kinds") >= 4 && t % 240 === 0) count("rushes"), boost("rush", 3 + perk("wind") * 0.25, 20 + perk("rush") * 8);
        if (stat("kinds") >= 5 && t % 260 === 0) count("goldens"), gainCash(perSecond() * (125 + perk("shine") * 30));
        if (stat("kinds") >= 5 && t % 420 === 0) gainCash(perSecond() * 45 * (1 + perk("lulu") * 0.5));
        if (t % 60 === 0) count("pets");
        // Always getting some party ready
        if (unlocked("parties") && t % 20 === 0) {
          holdParty();
          if (!partyOn() && partyOffers().length) planParty(partyOffers()[0]);
        }
        // The van goes out again as soon as it's back, the town has its moments, and medals
        if (unlocked("trips") && t % 30 === 0) {
          if (vanBack()) unloadVan(roll);
          if (!vanOut()) sendVan([3, 2, 1, 0].find((k) => tripOpen(k) && (P.breaks ? k < 3 : k < 2)), 0);
        }
        if (localLevels() >= localTiers[1] && t % 290 === 0) boost("local", eventMult(), 25);
        if (t % 20 === 0) earnMedals();
        // Looks in next door now and then, taps a little and buys what it says
        if (unlocked("bakery") && t % 60 === 0) {
          bakeAlong();
          gainTreats(bakeTap() * 12);
          for (let k = 0, i; k < 40 && (i = nextBake()) !== null && (i === "tool" ? buyTool() : buyBake(i)); k++);
        }
        claimOrder();
        if (t % 45 === 0) { const f = features.find(([id, when]) => !unlocked(id) && when()); if (f) unlockFeature(f[0]); }
        if (t % 5 === 0) {
          const pool = regulars.map((_, i) => i).filter((i) => regulars[i][8] >= 0 && regulars[i][8] <= save.place).slice(0, 3 + Math.sqrt(guests / 1.6)), id = pool[guests++ % pool.length];
          save.visits[id] = (save.visits[id] || 0) + 1;
        }
        if (stat("kinds") >= 2 && t % 5 === 0) goals.forEach((g, i) => { if (!save.claimed.includes(i) && goalDone(i)) save.claimed.push(i), (save.dp += g[4]); });
        const next = priced.find(([, i]) => !save.items.includes(i));
        if (next && save.dp >= next[0]) (save.dp -= next[0]), save.items.push(next[1]);
        else if (!next && save.flat.length < flatCount && save.dp >= 6) (save.dp -= 6), save.flat.push(save.flat.length);
        else if (!next && save.flat.length >= flatCount && save.dp >= homeyCost()) (save.dp -= homeyCost()), save.homey++;
      }
      earn();
      if (t % 4 === 0) while (serveOne());
      if (!active) last = t;
      else if (t % 2 === 0) for (let g = 0; g < 6; g++) {
        const pick = bestBuy();
        if (!pick || pick.cost > save.cash) break;
        save.cash -= pick.cost;
        if (pick.station === undefined) cartUpgrades().find((x) => x.id === pick.id).buy();
        else {
          save.lv[pick.station]++;
          save.stats.best = Math.max(stat("best"), save.lv[pick.station]);
          save.stats.kinds = Math.max(stat("kinds"), save.lv.filter(Boolean).length);
        }
        wait = Math.max(wait, t - last);
        last = t;
      }
      if (t % 5 || !shopReady() || pendingBeans() < 6) continue;
      towns.push({ hours: busy / 3600, wait: wait / 60, had: save.allBeans, won: pendingBeans(), prices: short(save.climb || 1), upgrades: perkLevels(), parties: partyCount(), drinks: stations.map((_, i) => drinkLevel(i)).join("/") });
      start = t; busy = wait = 0;
      travel(Math.min(places.length - 1, save.trips + 1));
      if (P.beans && save.trips === 1) {
        save.beans += P.beans - save.allBeans;
        save.allBeans = P.beans;
        save.climb = 1;
        save.climb = climbFor();
      }
      for (;;) {
        const p = perks.filter((p) => shelfOpen(p[6]) && perk(p[0]) < p[3] && perkCost(p) <= save.beans).sort((x, y) => perkCost(x) - perkCost(y))[0];
        if (!p) break;
        save.beans -= perkCost(p);
        save.perks[p[0]] = perk(p[0]) + 1;
      }
    }
    return towns;
  } + ")()", ctx);
}
const who = process.argv[2];
if (who) {
  const towns = play(players[who]),
    later = towns.slice(1),
    bad = towns.length < 10 || later.some((x) => x.hours < 0.4 || x.hours > 8 || x.wait > 17 || x.won < 6 || (x.had > 100 && x.won < x.had * 0.2));
  console.log(who.padEnd(7) + towns.map((x) => `${x.hours.toFixed(1)}h (wait ${x.wait.toFixed(0)}m, +${x.won} beans, prices ×${x.prices})`).join("  ") + (process.argv[3] ? towns.map((x) => "\n   " + x.parties + " parties, drinks " + x.drinks).join("") : "") + (bad ? "  OUT OF RANGE" : ""));
  process.exitCode = bad ? 1 : 0;
} else {
  // Side by side
  for (const name of Object.keys(players)) spawn("node", [__filename, name], { stdio: "inherit" }).on("close", (code) => code && (process.exitCode = 1));
}
