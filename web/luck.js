// Small surprises on top of the usual day: golden beans with ideas of their own,
// something Lulu found in the ground, good friends who lend a hand at the counter,
// and tapping along when Meghan sings. All of them are short, and small next to
// what the stand makes anyway. tests/balance.js plays with them switched on.

// ---- Golden beans. Most are the plain kind. The others come instead of one, never as
// well: a rainbow one for the taps, a whole shower of small ones, and a shy one.
const beanOdds = [["rainbow", 0.13], ["shower", 0.13], ["shy", 0.13]];
const rainbowTones = ["#ff8f86", "#ffb35c", "#ffe45e", "#8fe0a0", "#7cc8f2", "#c5a8f0"];
const shyTaps = 4,
  showerSize = 10;
function beanKind(roll = Math.random()) {
  // Whoever has never caught one gets to know the ordinary kind first.
  if (stat("goldens") < 2) return "gold";
  for (const [kind, odds] of beanOdds) if ((roll -= odds) < 0) return kind;
  return "gold";
}
function sendBean(now, kind = beanKind()) {
  golden = { born: now, way: Math.random() < 0.5 ? 1 : -1, kind };
  if (kind === "shy") Object.assign(golden, { x: spread(40), y: 128, fromX: golden.way * -(W / 2 + 14), fromY: 118, moved: now, hits: 0, stay: 13000 });
  // Spread evenly over the width, in a random order
  if (kind === "shower") {
    const lanes = [...Array(showerSize).keys()].sort(() => Math.random() - 0.5);
    Object.assign(golden, { got: 0, won: 0, beans: lanes.map((lane, i) => ({ x: ((lane + 0.5) / showerSize - 0.5) * (W - 34), wait: 700 + i * 330, turn: Math.random() * tau })) });
  }
}
const shyAt = (now) => {
  const k = Math.min(1, (now - golden.moved) / 260),
    ease = 1 - (1 - k) ** 3;
  return [golden.fromX + (golden.x - golden.fromX) * ease, golden.fromY + (golden.y - golden.fromY) * ease - Math.sin(k * Math.PI) * 12, (now - golden.born) / golden.stay];
};
const showerFall = 2700;
const dropAt = (bean, now) => {
  const k = (now - golden.born - bean.wait) / showerFall;
  return [bean.x + Math.sin(k * 5 + bean.turn) * 5, 66 + k * (guestY() + 26 - 66), k];
};
const showerPrize = () => Math.max(15, perSecond() * 15);
// True when this finger caught something. Every other tap is still coffee.
function tapBean(x, y, now = performance.now()) {
  if (!golden) return false;
  if (golden.kind === "shower") {
    const bean = golden.beans.find((b) => {
      const [bx, by, k] = dropAt(b, now);
      return !b.got && k > 0 && k < 1 && Math.hypot(x - bx, y - by) < 19;
    });
    if (!bean) return false;
    const won = showerPrize();
    bean.got = true;
    golden.got++;
    golden.won += won;
    gainCash(won);
    sparks(x, y, 5, "#ffe45e");
    coinStream([x, y], "#cash", 1, "bean", true);
    sfx.coin(golden.got);
    buzz(12);
    return true;
  }
  const [gx, gy] = goldenAt(now);
  if (Math.hypot(x - gx, y - gy) > 24) return false;
  if (golden.kind === "shy" && ++golden.hits < shyTaps) {
    // Off it goes, always a good way from the finger
    const spots = [...Array(12)].map(() => [spread(W / 2 - 24), 114 + Math.random() * 84]).filter(([a, b]) => Math.hypot(a - gx, b - gy) > 46);
    const [X, Y] = spots[0] || [-gx, 150];
    Object.assign(golden, { fromX: gx, fromY: gy, x: X, y: Y, moved: now, stay: golden.stay + 1500 });
    sparks(gx, gy, 5, "#ffe45e");
    sfx.touch("tink");
    buzz(10);
    return true;
  }
  catchGolden();
  return true;
}
function endShower() {
  const { got, won } = golden;
  golden = null;
  if (!got) return;
  count("goldens");
  pop(got + (got === showerSize ? " of " + showerSize + "! All of them!" : got === 1 ? " bean!" : " beans!"), 0, 92, "#ffe45e");
  pop("+" + cash(won), 0, 108, "#c9ff9a");
  got > 6 ? sfx.fanfare() : sfx.fine();
  persist();
}
// What a caught one is worth, and what it says.
function beanPrize(kind) {
  if (kind === "rainbow") return [goldenPrize() / 2, "Rainbow bean! Taps ×5"];
  if (kind === "shy") return [goldenPrize() * 1.5, "Got it! +" + cash(goldenPrize() * 1.5)];
  return [goldenPrize(), "Golden bean! +" + cash(goldenPrize())];
}
function paintBeanKind(now) {
  if (golden.kind === "shower") {
    for (const bean of golden.beans) {
      const [x, y, k] = dropAt(bean, now);
      if (bean.got || k < 0 || k > 1) continue;
      c.globalAlpha = Math.min(1, (1 - k) * 9);
      glow(x, y, 15, "#ffe45e90");
      beanArt(Math.round(x), Math.round(y));
      c.globalAlpha = 1;
    }
    if (now - golden.born < 2200) beanLabel("Catch them!", 0, 104);
    return;
  }
  const [x, y] = goldenAt(now),
    rainbow = golden.kind === "rainbow",
    tone = rainbow ? rainbowTones[Math.floor(now / 170) % 6] : "#ffe45e";
  glow(x, y, 26, tone + "aa");
  if (rainbow) for (let i = 0; i < 6; i++) {
    const a = now / 500 + (i / 6) * tau;
    r(Math.round(x + Math.cos(a) * 15), Math.round(y + Math.sin(a) * 13), 2, 2, rainbowTones[i]);
  }
  if (golden.kind === "shy") {
    // It looks at you, and it blinks.
    const shiver = golden.hits && now - golden.moved > 500 ? Math.sin(now / 28) * 0.6 : 0;
    beanArt(x + shiver, y + Math.sin(now / 200) * 1.5);
    if (now % 2300 > 130) for (const e of [-3, 2]) r(Math.round(x + shiver) + e, Math.round(y + Math.sin(now / 200) * 1.5) - 3, 2, 3, "#3a2418");
    return beanLabel(["Psst!", "Hee hee!", "Too slow!", "Okay, okay..."][golden.hits], x, y + 13);
  }
  beanArt(x, y + Math.sin(now / 200) * 1.5, rainbow ? tone : undefined);
  sparkle(x + Math.cos(now / 420) * 14, y + Math.sin(now / 420) * 12, "#fff6a8", 1);
  beanLabel("Tap me!", x, y + 13);
}
function beanLabel(text, x, y) {
  const label = textImage(text, "#ffe45e"),
    edge = W / 2 - label.width / 2 - 2;
  c.drawImage(label, Math.round(Math.max(-edge, Math.min(edge, x)) - label.width / 2), Math.round(y));
}

// ---- Lulu found something. She digs for a while; a few taps beside her and it's out.
// Left alone she loses interest, and nothing is lost.
let dig = null,
  nextDig = performance.now() + 150e3 + Math.random() * 60e3;
const digNeeds = 8,
  digTime = 16000;
const digSpot = () => [-26, Math.min(288, Math.round(floorLine) - 9)];
// She is nearer to us than the line then, so she is painted after it.
const digging = () => !!dig;
const stopDig = () => {
  dig = null;
  nextDig = performance.now() + (330 + Math.random() * 150) * 1000;
  Object.assign(lulu, { mood: "walk", to: dogRange()[0] + 6 });
};
function startDig(now = performance.now()) {
  dig = { at: 0, own: 0, taps: 0, last: now };
  Object.assign(lulu, { inBed: false, tired: false });
}
function luluDigs(dt) {
  const now = performance.now(),
    busy = home || menu || inRush() || (!inside() && raining());
  if (!dig) {
    if (now < nextDig || busy || panel || pouring || latte || golden || pals.who || pals.hide || !unlocked("golden")) return false;
    startDig(now);
  }
  // Something else came up, or she got tired of it.
  if (busy || (dig.at && now - dig.at > digTime)) return stopDig(), false;
  const [x, y] = digSpot();
  if (!dig.at || Math.hypot(lulu.x - x, lulu.y - y) > 2) {
    if (!trot([x, y], dt * 62)) return true;
    dig.at ||= now;
    if (!stat("digs") && !dig.taps) notice("Lulu smells something! Tap her to help dig");
  }
  if (panel) dig.at += dt * 1000;
  else dig.own += dt / 4;
  Object.assign(lulu, { mood: "stretch", face: 1 });
  if (!panel && now - dig.last > 210) dig.last = now, throwDirt(2);
  if (dig.own + dig.taps >= digNeeds) unearth();
  return true;
}
function throwDirt(n) {
  const [x, y] = digSpot(),
    tones = inside() ? ["#7a4531", "#a8683f", "#5a3427"] : ["#8a6a4a", "#6b4f38", "#a98a62"];
  for (let i = 0; i < n; i++) add("fleck", x + 13 + spread(4), y - 2, { vx: 14 + Math.random() * 30, vy: -34 - Math.random() * 34, g: 150, life: 0.55, size: 1 + (i & 1), color: tones[Math.floor(Math.random() * 3)] });
}
// Every tap near her counts, even in the middle of quick tapping. It still brews as well.
function helpDig(x, y) {
  if (!dig?.at) return false;
  const [dx, dy] = digSpot();
  if (Math.abs(x - dx - 5) > 27 || y < dy - 36 || y > dy + 12) return false;
  dig.taps++;
  throwDirt(5);
  sfx.touch("pat");
  return true;
}
// Mostly coins, sometimes somebody's sock, and once a day perhaps a Dream Point.
function lootKind(roll = Math.random()) {
  if (roll < 0.15 && save.dug !== dayNumber()) return "dream";
  return roll < 0.45 && met() ? "sock" : "coins";
}
function unearth(kind = lootKind()) {
  const [x0, y] = digSpot(),
    x = x0 + 14;
  count("digs");
  sparks(x, y - 8, 8, "#ffe45e");
  if (kind === "dream") {
    save.dug = dayNumber();
    save.dp++;
    coinStream([x, y - 8], "#dream", 1, "dream");
    pop("Lulu found a Dream Point!", 0, 96, "#d9c2ff");
    sfx.shiny();
  } else if (kind === "sock") {
    // Whoever lost it is glad to have it back.
    const known = Object.keys(save.visits).filter((id) => !retired(id) && regulars[id][8] <= save.place),
      id = +known[Math.floor(Math.random() * known.length)];
    add("sock", x, y - 8, { vx: 5, vy: -44, g: 40, life: 1.9, color: regulars[id][4], trim: regulars[id][5] });
    pop(nameOf(id) + "’s lost sock!", 0, 92, "#ffffff");
    pop("Counts as a visit", 0, 106, "#ffb9c6");
    befriend(id);
    count("socks");
    sfx.fine();
  } else {
    const won = Math.max(20, perSecond() * 45 * (1 + perk("lulu") * 0.5));
    gainCash(won);
    coinStream([x, y - 8], "#cash", 6);
    pop("Buried coins! +" + cash(won), 0, 96, "#ffe45e");
    sfx.fanfare();
  }
  buzz([12, 24, 16]);
  stopDig();
  lulu.hop = 1;
  persist();
}
function sockArt(b, x, y) {
  stamp("sock" + b.color, x, y, [-8, -11, 17, 20], (m) => m.limb(-1, -6, 2.9, -1, 1, 2.7, b.color).limb(-1, 2, 2.9, 4, 4, 2.6, b.color).next().slab(-4, -9, 7, 3, b.trim, { corner: 1 }).dot(5, 2, 2, 4, solid(b.trim)));
}
// The hole outside; indoors, a sack of beans.
function paintDig(back) {
  if (!dig) return;
  const [x, y] = digSpot(),
    done = Math.min(1, (dig.own + dig.taps) / digNeeds);
  if (back) {
    if (inside()) stamp("diglot", x + 21, y + 1, [-13, -21, 27, 25], (m) => m.ball(0, -7, 10.5, 9, "#c79a62", { floor: 0 }).next().ball(0, -15, 6.6, 2.6, "#5a3427").next().limb(-6, -15, 1.7, 6, -15, 1.7, "#d9b27c").ball(-7, -16, 2, 2, "#d9b27c").ball(7, -16, 2, 2, "#d9b27c").dot(-3, -8, 7, 1, solid("#7a4531")).dot(-2, -5, 5, 1, solid("#7a4531")));
    else {
      const big = 5 + Math.round(done * 5);
      oval(x + 16, y + 1, big + 3, 3, "#a98a62");
      oval(x + 16, y + 1, big, 2, "#4b3528");
      oval(x + 27, y, 5 + Math.round(done * 4), 3 + Math.round(done * 2), "#8a6a4a");
      oval(x + 26, y - 1, 3 + Math.round(done * 3), 2 + Math.round(done * 1), "#a98a62");
    }
    return;
  }
  if (!dig.at) return;
  const label = textImage("Help me dig!", "#ffe45e"),
    at = Math.max(-W / 2 + label.width / 2 + 2, x);
  if (!dig.taps) return void c.drawImage(label, Math.round(at - label.width / 2), y - 46 + Math.round(Math.sin(performance.now() / 180)));
  r(x - 13, y - 40, 26, 5, "#4a2c36");
  r(x - 12, y - 39, 24, 3, "#fff4dc");
  r(x - 12, y - 39, Math.round(24 * done), 3, "#e9a52c");
}

// ---- Good friends help out. From three hearts on, one of them now and then does
// something kind while picking up a cup. One at a time, with a good while in between.
const powerHearts = 3,
  powerTime = () => 30 + perk("mikayla") * 8;
// what the chip says, what the page about them says
const powerKinds = {
  line: ["Fast line", "The line moves twice as fast for a while"],
  sales: ["Sales ×1.2", "All sales ×1.2 for a while"],
  taps: ["Taps ×1.5", "Taps and holding pay ×1.5 for a while"],
  pour: ["Slow pour", "The next pour runs much slower"],
  rush: ["Rush bar +15%", "Fills 15% of the rush bar"],
  bean: ["A bean is close", "The next golden bean comes 40 seconds sooner"],
  tip: ["Big tip", "Leaves 15 seconds of sales as a tip"],
};
// Each does it in their own way: who, what, and the line on their page
const powers = {
  0: ["taps", "Hums a tune that’s easy to tap to"],
  1: ["line", "Four espressos in, and everybody hurries"],
  2: ["tip", "Tips her favorite barista"],
  3: ["taps", "Stands there cheering her on"],
  4: ["sales", "Tells everyone online to come by"],
  5: ["rush", "Good mood, and it’s catching"],
  6: ["line", "Sets the pace for the whole line"],
  7: ["rush", "Leads a quick warm-up"],
  8: ["sales", "Hey. Brings the whole shift along"],
  21: ["tip", "Trades cookies for tips all around"],
  22: ["sales", "One joke, and the whole line orders seconds"],
  23: ["pour", "A quiet word, and steady hands"],
  24: ["rush", "Iced coffee energy"],
  25: ["taps", "Puts on a record with a good beat"],
  26: ["pour", "Hold it right there. Perfect light"],
  27: ["sales", "Tunes up the machines"],
  28: ["bean", "Says a little prayer for a golden bean"],
  29: ["rush", "Turns the music up"],
  30: ["bean", "Sees the shiny things first"],
  31: ["tip", "Sugar, keep the change"],
  32: ["sales", "Knows a guy who knows machines"],
  33: ["line", "Two kids. No time to stand around"],
  34: ["tip", "Rounds up. Way up"],
  35: ["taps", "Sings along, sort of"],
  36: ["line", "One look, and the line moves"],
  37: ["rush", "Big hair, big energy"],
  38: ["pour", "Breathe in, breathe out, pour"],
  39: ["rush", "Dances until everybody does"],
  40: ["taps", "Keeps the beat on the counter"],
  41: ["bean", "Lifts Gail up to look for beans"],
  42: ["bean", "Good things come to good people"],
  43: ["pour", "Take your time. There’s no hurry"],
  44: ["sales", "Gives the whole menu a gold star"],
  45: ["sales", "Tightens one screw. Everything runs better"],
  46: ["line", "Quick, quiet, on her way"],
  47: ["pour", "One nod. You’ve got this"],
  48: ["taps", "AND THE CROWD GOES WILD"],
  49: ["line", "Runs a tight line"],
  50: ["taps", "Counts everybody in"],
  51: ["rush", "Thirty teenagers, one order"],
};
const helper = { id: null, kind: "", until: 0, next: performance.now() + 45e3 };
const helping = (kind) => helper.kind === kind && performance.now() < helper.until;
const brisk = () => helping("line");
const canHelp = (id) => typeof id === "number" && !!powers[id] && heartsOf(id) >= powerHearts;
function friendHelps(id, now = performance.now()) {
  if (!canHelp(id) || now < helper.next || home || menu || pouring || latte || inRush()) return false;
  const [kind] = powers[id];
  // Never spent on nothing
  if (kind === "rush" && (!unlocked("rush") || save.meter > 0.85)) return false;
  if (kind === "pour" && (!unlocked("pour") || spillLeft())) return false;
  if (kind === "bean" && (!unlocked("golden") || golden || nextGolden - now < 45000)) return false;
  if (kind === "sales" || kind === "taps") boost(kind === "sales" ? "friend" : "cheer", kind === "sales" ? 1.2 : 1.5, powerTime());
  if (kind === "rush") save.meter = Math.min(1, save.meter + 0.15);
  if (kind === "bean") nextGolden -= 40000;
  let won = 0;
  if (kind === "tip") gainCash((won = Math.max(10, perSecond() * 15)));
  Object.assign(helper, { id, kind, until: now + (kind === "pour" ? 45 : ["line", "sales", "taps"].includes(kind) ? powerTime() : 0) * 1000, next: now + (100 + Math.random() * 45) * 1000 });
  count("helps");
  if (!panel) pop(nameOf(id) + ": " + (won ? "+" + cash(won) + " tip" : powerKinds[kind][0].toLowerCase()) + "!", 0, 112, "#ffd0da");
  return true;
}

// ---- Tapping along. On live music days one tap to every beat of Meghan's song pays
// more the longer it goes on. Anything else pays what it always does.
// Beats per minute and the first beat in seconds, measured from the recordings.
const beats = { "ocean-breeze": [85, 0.672], bubbles: [130, 0.415], "down-time": [87, 0.085], doodles: [85, 0.683], saturation: [90, 0.656], "tokyo-sunset": [126, 0.409] };
const groove = { at: -1e9, run: 0 };
// Beats since the song began, and how long one is. Without a song she keeps her own time.
function beatNow() {
  const song = radio && !radio.paused && radio.volume > 0.05 && beats[radio.dataset.song],
    [pace, first] = song || [88, 0];
  return [((song ? radio.currentTime : performance.now() / 1000) - first) * (pace / 60), 60 / pace];
}
const grooveLift = () => (groove.run >= 15 ? 4 : groove.run >= 7 ? 3 : groove.run >= 3 ? 2 : 1);
const grooving = () => today() === "music" && groove.run >= 3 && performance.now() - groove.at < 1600;
// What this tap pays, as a multiple. Only the time between taps is judged: speakers and
// headphones all lag by a different amount, and that isn't her fault.
function tapAlong(x, y, now) {
  if (today() !== "music" || menu || home) return 1;
  const gap = (now - groove.at) / 1000,
    [, long] = beatNow(),
    was = grooveLift();
  // Two thumbs landing together are one beat.
  if (gap < 0.06) return 1;
  groove.at = now;
  // Longer than two beats: a new start. A beat left out is no mistake.
  if (gap > long * 2.35) return (groove.run = 0), 1;
  if (Math.abs(gap - long * 2) < long * 0.25) return grooveLift();
  if (Math.abs(gap - long) > long * 0.18) return (groove.run = Math.max(0, groove.run - 2)), 1;
  groove.run++;
  count("beats");
  const lift = grooveLift();
  if (lift > 1) add("note", x + spread(6), y - 8, { vx: spread(10), vy: -26, life: 1.1, color: rainbowTones[groove.run % 6] });
  if (lift > was) pop(["", "", "In time! Taps ×2", "Lovely! Taps ×3", "Perfect rhythm! Taps ×4"][lift], 0, 96, "#ffe45e");
  return lift;
}
// A ring on the ground with every beat, and a hint until she has the hang of it.
function paintBeat(x, y) {
  const k = ((beatNow()[0] % 1) + 1) % 1,
    big = 11 + k * 13;
  c.globalAlpha = (1 - k) ** 1.4 * (grooving() ? 1 : 0.75);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * tau;
    r(Math.round(x + Math.cos(a) * big), Math.round(y - 1 + Math.sin(a) * big * 0.36), 2, 1, grooving() ? rainbowTones[groove.run % 6] : "#ffe45e");
  }
  c.globalAlpha = 1;
}
const beatHint = (x, y) => stat("beats") < 24 && !grooving() && !panel && beanLabel("Tap along!", x, y - 74 - (((beatNow()[0] % 1) + 1) % 1 < 0.3 ? 1 : 0));
