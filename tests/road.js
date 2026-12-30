// Drives the bus with a few kinds of player and checks that every stop lasts a good while
// and none lasts forever. node tests/road.js [player]
const fs = require("fs"), path = require("path"), vm = require("vm"), { spawn } = require("child_process");
const players = {
  // Taps now and then, half an hour at a time, and puts anybody anywhere
  steady: { taps: 3, breaks: 1, first: "tags" },
  // Both thumbs down without a pause, the right person everywhere
  holder: { taps: 16, right: 1, first: "engine" },
  // Hardly ever looks in: ten minutes, then hours away
  away: { taps: 4, naps: 1, right: 1, first: "engine" },
};
const stops = +process.env.STOPS || 14;
function play(P) {
  let now = 1.8e12;
  const ctx = vm.createContext({ P, stops, tick: (ms) => (now += ms), localStorage: { getItem: () => null, setItem() {} }, Date: Object.assign(function () {}, { now: () => now }) });
  for (const f of ["data", "road", "economy"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "../web", f + ".js"), "utf8"), ctx);
  if (process.env.TUNE) vm.runInContext(process.env.TUNE, ctx);
  return vm.runInContext("(" + function () {
    const log = [], R = () => save.road;
    save.intros.push("road");
    for (let i = 0; i < 52; i++) save.visits[i] = 20;
    let t = 0, busy = 0, start = 0, from = 0, wait = 0, last = 0;
    openStop();
    while (R().open <= stops && t < 400 * 3600) {
      const nap = P.naps && t % 14400 > 600;
      const step = nap ? 13800 - 1 : 1;
      if (nap) { t += step; tick(step * 1000); roadAlong(Date.now()); continue; }
      t++, tick(1000), roadAlong(Date.now());
      const active = !P.breaks || t % 3600 < 1800;
      if (!active) { last = t; continue; }
      busy++;
      gainRoad(roadTap() * P.taps);
      if (t % (book("radio") ? 110 : 220) === 0) boost("road", 2, book("stay") ? 40 : 25);
      if (t % 200 === 0) gainRoad(roadRate() * 60 * (book("found") ? 2 : 1));
      const i = R().at;
      if (R().stops[i].boss < 0) {
        const free = Object.keys(knackOf).map(Number).filter((id) => !R().stops.some((s) => s.boss === id));
        putInCharge(i, P.right ? free.find((id) => rightPlace(i, id)) : free[0]);
      }
      for (const [id] of [...stampBook].sort((a, b) => (b[0] === P.first) - (a[0] === P.first))) buyStamp(id);
      if (streetDone()) R().ended ||= 1;
      for (let n = 0; n < 30; n++) {
        const next = nextRoad();
        if (!next || next.cost > R().cash) break;
        if (next.kind === "stop") {
          log.push({ hours: (t - start) / 3600, busy: (busy - from) / 3600, wait, grew: Math.log10(roadRate() / R().stops[i].u), lv: R().stops[i].lv.join("/"), t: R().stops[i].t, bus: R().bus, stamps: stampsMade() });
          start = t, from = busy, wait = 0;
          openStop();
        } else if (next.kind === "machine") buyRoad(i, next.k);
        else if (next.kind === "touch") buyTouch(i);
        else buyPart();
        wait = Math.max(wait, t - last);
        last = t;
      }
    }
    return { log, cash: short(R().cash), rate: short(roadRate()), helps: roadHelps() };
  } + ")()", ctx);
}
const who = process.argv[2];
if (who) {
  const { log, cash, rate, helps } = play(players[who]);
  if (process.env.LOG) log.forEach((s, i) => console.log("  stop " + (i + 1), s.hours.toFixed(1) + "h", "awake " + s.busy.toFixed(1) + "h", "longest wait " + s.wait + "s", "grew 10^" + s.grew.toFixed(1), "lv " + s.lv, "t" + s.t, "bus " + s.bus, "stamps " + s.stamps));
  const awake = log.map((s) => s.busy),
    bad = log.length < stops || Math.min(...awake.slice(1)) < (who === "away" ? 0.15 : 0.7) || Math.max(...log.map((s) => s.hours)) > (who === "away" ? 60 : 9);
  console.log((bad ? "BAD " : "") + who.padEnd(7) + log.map((s) => s.hours.toFixed(1)).join(" ") + "h, awake " + awake.reduce((n, v) => n + v, 0).toFixed(0) + "h, sales " + rate + "/s, towns ×" + helps.toFixed(2));
  process.exit(bad ? 1 : 0);
} else {
  let bad = 0, left = 0;
  for (const name of Object.keys(players)) left++, spawn(process.execPath, [__filename, name], { stdio: "inherit" }).on("exit", (code) => ((bad += code ? 1 : 0), --left || process.exit(bad ? 1 : 0)));
}
