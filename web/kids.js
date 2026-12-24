// The little ones. They come along with a parent, never on their own, and don't
// stand in line: they trot next to whoever brought them, and some can't stand still.
// carried: rides in a sling. tall: how much bigger than a toddler. of: whose hand.
const kids = [
  { name: "Opal", of: 23, carried: true, hair: "#c99a62", skin: "#ffdcc6", top: "#f2a9b8", says: ["Ba!", "Goo.", "Pfffbt."], about: "Hannah and Kyler’s baby girl. Sees it all from the sling." },
  { name: "Zion", of: 22, hair: "#f0d489", skin: "#ffdcc4", top: "#7fa9c9", pants: "#5d6a86", cut: "bowl", tall: 0, says: ["...", "Hi.", "Doggy."], about: "Opal’s big brother. Quiet. Waves with two fingers." },
  { name: "Ezra", of: 25, hair: "#6a472f", skin: "#ffd4b8", top: "#e88b45", pants: "#4d6a66", cut: "crop", tall: -1, wild: true, says: ["VROOOM!", "Again! Again!", "Mine!", "Cookie! COOKIE!"], about: "Kailyn and Eric’s. All of Eric’s energy, half the size." },
  { name: "Harrison", of: 34, hair: "#4a3226", skin: "#cf9a70", top: "#5fa84e", pants: "#4a5a80", cut: "mop", tall: 9, blocks: true, says: ["Is your stand made of oak planks?", "I built this whole street. In blocks.", "Do you have a crafting table?", "Watch out for the green ones."], about: "Ashley and Chris’s. Would build you a second story." },
  { name: "Emry", of: 33, hair: "#6a462e", skin: "#fcd2b2", top: "#c98ac2", pants: "#8a5a8a", cut: "tails", tall: 4, says: ["Can I pet the dog?", "Watch me twirl!", "Harrison said I could have a cookie."], about: "Harrison’s little sister. Twirls while she waits." },
];
const kidsOf = (id) => kids.filter((k) => k.of === id && !k.carried);

function babyInSling(m, p, by, strap = true) {
  const k = kids[0],
    x = Math.round(p.turn * 4),
    y = by - 18;
  // The sling runs over one shoulder; she peeks out at the top in a knitted cap.
  if (strap) m.next().limb(x - 6, by - 25, 1.3, x + 4, by - 13, 1.5, "#3f8f8a");
  m.next().ball(x, y + 4.6, 7, 5.4, "#4aa39c", { gloss: 1 });
  m.next().ball(x, y - 1.6, 5.8, 5.2, k.skin, { soft: 0.7 }).next().ball(x, y - 5, 5.6, 2.8, "#ff9fb4", { floor: y - 3.4 }).ball(x, y - 8, 1.7, 1.5, "#fff2f4");
  const eye = p.eyes === "shut" || p.eyes === "happy";
  for (const e of [-3, 2]) m.dot(x + e, y - (eye ? 0 : 1), 2, eye ? 1 : 2, dark), eye || m.dot(x + e, y - 1, 1, 1, glint);
  m.dot(x - 5, y + 1, 2, 1, solid("#ff9d8c")).dot(x + 4, y + 1, 2, 1, solid("#ff9d8c")).dot(x - 1, y + 2, 2, 1, solid("#a8505a"));
}
// Big head, short legs. Feet stand at 0.
function littleOne(m, kid, { turn = 0, bob = 0, feet = [[-2.6, 0], [2.6, 0]], hands = [[-6.4, -8], [6.4, -8]], eyes = "open", mouth = "smile", hold = false } = {}) {
  const e = kid.tall,
    t = turn,
    side = t < 0 ? -1 : 1,
    by = Math.round(bob) - Math.round(e * 0.45),
    hip = by - 7,
    neck = Math.round(bob) - 14 - e,
    hx = Math.round(t * 1.4),
    hy = neck - 6.5,
    near = Math.abs(t) > 0.4;
  const back = hx - t * 2.4;
  if (kid.cut === "tails") for (const k of near ? [-side] : [-1, 1]) m.next().limb(back + k * 10, hy - 2, 2.8, back + k * 12.4, hy + 6 + Math.abs(bob), 1.6, kid.hair).next().ball(back + k * 9.6, hy - 2, 1.6, 1.6, "#ffd05a");
  feet.forEach(([x, y], i) => {
    const k = i ? 1 : -1;
    m.next().limb(k * 2.3, hip, 2.5, x, y - 2.6, 2.1, kid.pants).limb(x, y - 1.5, 1.8, x + (near ? side * 1.4 : k * 0.4), y - 1.3, 1.7, "#f4ead8");
  });
  m.next().limb(0, neck + 2.6, 4 + e * 0.08, 0, hip - 1, 4.8 + e * 0.08, kid.top, { floor: hip + 1.4 });
  if (kid.blocks) for (const [x, y, w, h] of [[-3, 5, 2, 2], [2, 5, 2, 2], [-1, 7, 3, 2], [-2, 8, 1, 2], [2, 8, 1, 2]]) m.dot(x + Math.round(t * 1.5), neck + y, w, h, solid("#2c4a2a"));
  else m.dot(-5, neck + 5, 11, 1, solid(shade(kid.top, 4)), kid.top).dot(-5, neck + 7, 11, 1, solid(shade(kid.top, 4)), kid.top);
  // ---- head
  m.next().ball(back + t, hy - 1, 10.4 + e * 0.06, 9.5 + e * 0.06, kid.hair);
  m.next().ball(hx + t * 1.4, hy + 0.8, 8.9, 7.8, kid.skin, { soft: 0.72 });
  if (!near) for (const k of [-1, 1]) m.ball(hx + k * 9, hy + 1.4, 1.5, 1.9, kid.skin);
  else m.ball(hx - side * 6, hy + 1.6, 1.6, 2, kid.skin);
  const fx = hx + t * 3.4;
  for (const k of [-1, 1]) {
    const x = Math.round(fx + k * 3.6 - 1), y = Math.round(hy);
    if (eyes === "shut") m.dot(x, y + 2, 2, 1, dark);
    else if (eyes === "happy") m.dot(x - 1, y + 2, 1, 1, dark).dot(x, y + 1, 2, 1, dark).dot(x + 2, y + 2, 1, 1, dark);
    else m.dot(x, y, 2, 3, dark).dot(x, y, 1, 1, glint);
    m.dot(Math.round(fx + k * 5.8 - (k > 0 ? 1 : 0)), y + 4, 2, 1, solid("#ff9d8c"));
  }
  const mx = Math.round(fx);
  if (mouth === "open") m.dot(mx - 1, hy + 4.4, 2, 2, solid("#a8434a"));
  else m.dot(mx - 1, hy + 4.4, 2, 1, dark);
  // ---- hair in front
  const f = hx + t * 2.6;
  m.next();
  if (kid.cut === "bowl") m.ball(f, hy - 6, 8.8, 3.6, kid.hair, { floor: hy - 2.6 }).ball(hx - 8.6 + t, hy - 3, 2, 3.6, kid.hair).ball(hx + 8.6 + t, hy - 3, 2, 3.6, kid.hair);
  else if (kid.cut === "crop") m.ball(f, hy - 7.6, 7.6, 2.2, kid.hair);
  else if (kid.cut === "mop") for (const [a, b, s] of [[-7, -5, 3.2], [-3, -7, 3.6], [2, -7.4, 3.6], [6.6, -5.4, 3.2]]) m.ball(f + a, hy + b, s, s * 0.86, kid.hair);
  else m.ball(f - 4, hy - 6, 5, 3, kid.hair, { tilt: -0.4 }).ball(f + 4, hy - 6.2, 5, 3, kid.hair, { tilt: 0.4 });
  // ---- arms
  hands.forEach(([x, y], i) => {
    const k = i ? 1 : -1, Y = y + Math.round(bob) - e * 0.7;
    m.next().limb(k * (near ? 1.4 : 3.8), neck + 3.4, 2, x, Y, 1.7, kid.top).ball(x, Y, 1.8, 1.8, kid.skin);
  });
  if (hold) {
    const [x, y] = [Math.round(hands[1][0]), Math.round(hands[1][1] - e * 0.7)];
    // A small block with grass on top
    m.next().slab(x - 3, y - 8, 7, 7, "#8a5f42", { corner: 0, round: 0.1 }).dot(x - 3, y - 8, 7, 2, solid("#6cae4c")).dot(x - 2, y - 6, 1, 1, solid("#6cae4c")).dot(x + 2, y - 6, 1, 1, solid("#6cae4c")).dot(x, y - 4, 1, 1, solid("#6f4a33"));
  }
}
const kidPicture = (i) => picture("kid" + i, [-15, -40, 30, 42], (m) => {
  const kid = kids[i];
  if (kid.carried) return babyInSling(m, { turn: 0, eyes: "open" }, 6, false);
  littleOne(m, kid, { turn: 0.12, hold: !!kid.blocks });
}, "portrait");

// ---- Next to a parent, a step closer to us, with their own quick little steps
function kidsAlong(person, dt) {
  const mine = kidsOf(person.id);
  if (!mine.length) return;
  person.kids ||= mine.map((kid) => ({ kid, x: person.x + 19, stride: 0, face: -1, still: 0 }));
  for (const k of person.kids) {
    const moving = person.walking || person.time !== undefined,
      // Ezra runs rings round his parents whenever they stop.
      to = person.x + (k.kid.wild && !moving ? 2 + Math.sin(guestClock * 1.5) * 21 : 19),
      far = to - k.x,
      go = Math.sign(far) * Math.min(Math.abs(far), dt * (k.kid.wild ? 58 : 44));
    k.x += go;
    if (Math.abs(go) > dt * 4) {
      k.face = Math.sign(go);
      k.stride += Math.abs(go) / 9;
      k.still = 0;
    } else k.still += dt;
  }
}
// Each as [how near, how to draw], for the queue to put in order.
function kidSprites(t) {
  const list = [];
  for (const person of [...leaving, ...waiting]) for (const k of person.kids || []) {
    const y = guestY() + 6 + farOf(person);
    const { kid } = k,
      s = guestClock + kid.of,
      // Ezra keeps his arms out while he turns round.
      walking = k.still < (kid.wild ? 0.3 : 0.08),
      talks = person.kidSaying?.until > t && person.kidSaying.who === k,
      f = walking ? ((Math.floor(k.stride * 8) % 8) + 8) % 8 : Math.floor(s * 3) % 8;
    let pose, slot;
    if (walking) {
      const [a, b] = [footfall(f / 8, 3.2), footfall(f / 8 + 0.5, 3.2)], swing = Math.cos((f / 8) * tau) * 4;
      pose = { turn: k.face * 0.8, bob: f % 4 === 1 ? -1 : 0, feet: [[k.face * a[0], a[1]], [k.face * b[0], b[1]]],
        // Ezra flies: both arms out, tipping from side to side
        hands: kid.wild ? [[-9.4, -11 + Math.sin((f / 8) * tau) * 2.4], [9.4, -11 - Math.sin((f / 8) * tau) * 2.4]] : [[-swing, -8], [swing, -8]], mouth: kid.wild ? "open" : "smile" };
      slot = "w" + f + k.face;
    } else if (talks || (kid.name === "Emry" && s % 9 < 1.6)) {
      // Arms up; a twirl if she's the one
      const g = Math.floor(s * 7) % 4;
      pose = { turn: talks ? 0 : [0, 0.8, 0, -0.8][g], bob: -(g % 2), hands: [[-7.5, -17 - (g % 2)], [7.5, -17 - (g % 2)]], eyes: "happy", mouth: "open" };
      slot = "t" + g + !!talks;
    } else {
      const wave = kid.name === "Zion" && s % 12 < 1.4, low = f > 4 ? 1 : 0;
      pose = { turn: [-0.3, 0, 0.3][Math.floor(s * 0.35) % 3], bob: low, eyes: s % 3.3 < 0.14 ? "shut" : "open", hold: !!kid.blocks, hands: [[-6.4, -8], wave ? [7.4, -17 + (f % 2)] : kid.blocks ? [7, -11] : [6.4, -8]] };
      slot = "i" + low + pose.turn + pose.eyes + wave;
    }
    list.push([y, () => {
    c.save();
    c.translate(snap(k.x), snap(y));
    if (floorPass !== "body") sunShadow(0, 0, 13, 9);
    const body = () => stamp("kid" + kid.name + slot, 0, 0, [-18, -44, 36, 48], (m) => littleOne(m, kid, pose));
    if (floorPass !== "body") mirrored(body);
    if (floorPass !== "mirror") litBy(k.x, body);
    c.restore();
    if (talks) talkBubble(k.x, y - 36 - kid.tall, person.kidSaying.text);
    }]);
  }
  return list;
}
// They answer when they're the one who was tapped, and Opal does too.
function greetKid(x, y) {
  const now = performance.now(),
    top = guestY();
  for (const person of [...waiting, ...leaving]) {
    let who = (person.kids || []).find((k) => Math.abs(k.x - x) < 10 && y > top - 26 - k.kid.tall && y < top + 12),
      kid = who?.kid;
    const baby = !who && lookOf(person.id).baby && Math.abs(person.x - x) < 7 && y > top - 28 && y < top - 8;
    if (baby) kid = kids[0];
    if (!kid) continue;
    // Whoever brought them says hello too, and lets the little one do the talking.
    sayHello(person, false);
    if (person.kidSaying?.until > now + 300) return true;
    const list = kid.says.filter((text) => text !== person.kidSaying?.text);
    hush();
    person.kidSaying = { who, text: list[Math.floor(Math.random() * list.length)], until: now + 1700 };
    if (baby) person.saying = { text: person.kidSaying.text, until: now + 1700 };
    hearts(who ? who.x : person.x, top - 32, 1);
    lastHello = now;
    sfx.pop();
    return true;
  }
}
