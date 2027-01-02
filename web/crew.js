// Everyone who works here, in the order they're hired. Two of them are on at a time,
// one behind the counter and one on the floor, and the rest take turns.
const crew = [
  { id: "hunter", name: "Hunter", spot: "bar", look: { hair: "#e3ba66", skin: "#ffd0aa", top: "#5c9a94", trim: "#ffdf95", pants: "#4a4060", shoes: "#f4ead8", style: "mullet", glasses: true, rim: "#3b3350", stache: "#8a5524", blush: "#ff9d8c", apron: "#6b4a3c", apronTrim: "#ffcb76" } },
  { id: "destiny", name: "Destiny", spot: "floor", look: { hair: "#2b2230", skin: "#d99a6c", top: "#f4f0ea", trim: "#e7b7c4", pants: "#3f4a6b", shoes: "#f4ead8", style: "waves", blush: "#e8806c", streak: "#ff6fae", apron: "#4f7a5c", apronTrim: "#ffcb76" } },
  { id: "brady", name: "Brady", spot: "bar", look: { hair: "#64432c", skin: "#ffd2b0", top: "#7387a6", trim: "#dfe7f0", pants: "#4b4a5c", shoes: "#f4ead8", style: "short", tall: 4, slim: 0.6, lanky: true, brow: "#4a2f1e", blush: "#f5a58f", apron: "#3f5a4c", apronTrim: "#ffcb76" } },
  { id: "mikayla", name: "Mikayla", spot: "floor", look: { hair: "#6f4529", skin: "#ffd6ba", top: "#e9b3a4", trim: "#fff0e4", pants: "#4f5f86", shoes: "#c9705a", style: "long", lashes: true, blush: "#ff9d8c", apron: "#6b4a3c", apronTrim: "#ffcb76" } },
  { id: "gabby", name: "Gabby", spot: "floor", look: { hair: "#5a3824", skin: "#e2ab82", top: "#8a5fc0", trim: "#d9c2f2", pants: "#4a4a60", shoes: "#f4ead8", style: "medium", lashes: true, blush: "#ee8a74", apron: "#3f6650", apronTrim: "#ffcb76" } },
];
for (const { look } of crew) Object.assign(look, { outfit: "tee", extra: "" });
// Seconds between changes of shift, and how far into the rota we are.
const rota = { every: 110, from: 0 };
const crewTime = () => performance.now() / 1000 + rota.from;
// Who's on at this spot, who was on before, and how long ago they swapped.
function onDuty(spot) {
  // Once the bakery is open, three of them work there.
  const team = crew.filter((w, i) => w.spot === spot && i < save.staff && !(bakeryOpen() && bakers.includes(w.id))),
    turn = Math.floor(crewTime() / rota.every),
    now = team[turn % team.length];
  return { now, before: team.length > 1 && turn ? team[(turn - 1) % team.length] : null, since: crewTime() - turn * rota.every };
}
const crewPicture = (i) => picture("crew" + i, [-15, -56, 31, 40], (m) => figure(m, crew[i].look, { ...rest, turn: 0.2 }));

// ---- Behind the counter. One goes down, the other comes up.
function barHand(x, s, floor) {
  let { now: who, before, since } = onDuty("bar");
  if (!who) return;
  const half = 0.4;
  if (before && since < half) who = before;
  const down = before && since < half * 2 ? 1 - Math.abs(since - half) / half : 0,
    // Somebody special at the front of the line gets a wave.
    wife = who.id === "hunter" && waiting[0]?.id === 0 && !waiting[0].walking,
    f = Math.floor(s * 5) % 8,
    shy = who.id === "brady" && s % 21 > 16,
    busy = s % 9 < 5 && !wife && !shy,
    a = (f / 8) * tau,
    pose = wife ? kekeAct("wave", f % 4)
      : shy ? { ...idlePose(f / 8), turn: -0.3, eyes: f < 4 ? "down" : "open", handL: [-9, -15], handR: [11, -31 - (f % 2)] }
      : busy ? { ...rest, turn: 0.08, eyes: "down", head: f % 4 === 1 ? 1 : 0, handL: [-3 + Math.sin(a) * 2.5, -18], handR: [7 + Math.sin(a) * 2.5, -19 + Math.cos(a)], after: (n, p) => n.next().slab(p.handR[0] - 4, p.handR[1] - 5, 8, 7, "#c3cdd8", { corner: 1, gloss: 1 }).dot(p.handR[0] - 3, p.handR[1] - 5, 6, 1, solid("#fff8ea")) }
      : { ...idlePose(f / 8), handL: [-9, -15], handR: [9, -15] };
  litBy(0, () => stamp(["bar", who.id, wife, shy, busy, f, glare()].join(), x, floor + hopOf("bar") + down * down * 46, [-26, -64, 52, 66], (m) => figure(m, dimmed(who.look), pose)));
}

// ---- On the floor, beside the pickup side, with a tray. They walk off, and the next
// one walks in.
const floorSpot = () => (inside() ? [-75, 227] : [-46, 226]);
const floorWalk = 26;
function floorHand(s) {
  let { now: who, before, since } = onDuty("floor");
  if (!who) return;
  const [spot, y] = floorSpot(),
    far = spot + W / 2 + 24,
    gone = since * floorWalk;
  let x = spot, way = 0;
  if (before && gone < far) (who = before), (x = spot - gone), (way = -1);
  else if (before && gone < far * 2) (x = spot - (far * 2 - gone)), (way = 1);
  const f = way ? ((Math.floor(x * way) % stepLength) + stepLength) % stepLength : Math.floor(s * 5) % 8,
    busy = !way && (s + 4) % 11 < 5,
    wipe = Math.sin((f / 8) * tau) * 2.5,
    blink = s % 4.3 < 0.14,
    lead = way * 4,
    base = way ? walkPose(f / stepLength, way) : busy ? { ...rest, turn: 0.25, eyes: "down", head: f % 4 === 1 ? 1 : 0 } : { ...idlePose(f / 8), turn: 0.2 };
  if (blink && base.eyes === "open") base.eyes = "shut";
  c.save();
  c.translate(snap(x), snap(y));
  sunShadow(0, 0, 18, 13);
  const body = () => stamp(["floor", who.id, way, busy, f, blink, glare()].join(), 0, hopOf("floor"), [-26, -60, 52, 64], (m) =>
    figure(m, dimmed(who.look), {
      ...base,
      handL: [lead - 6, -15], handR: busy ? [5 + wipe, -18] : [lead + 7, -15],
      after: (n, p, by) => {
        n.next().slab(lead - 11, by - 15, 23, 3, "#a8683f", { corner: 1, gloss: 1 });
        if (busy) n.next().slab(2 + wipe, by - 18, 7, 3, "#fff4e2", { corner: 1 });
        else for (const [k, color] of [[-4, "#b9693e"], [5, "#7ab459"]]) cupInHand(n, lead + k, by - 14, color);
      },
    }));
  mirrored(body);
  litBy(x, body);
  c.restore();
}
// Where to find whoever is standing still at a spot right now.
function crewAt(spot) {
  const { now: who, before, since } = onDuty(spot);
  if (!who || (before && since < (spot === "bar" ? 0.8 : ((floorSpot()[0] + W / 2 + 24) * 2) / floorWalk))) return null;
  return who;
}
