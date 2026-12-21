// Golden hour, lanterns and the evening market
const heart = [
  ".rr.rr.",
  "rrrrrrr",
  "rrrrrrr",
  ".rrrrr.",
  "..rrr..",
  "...r...",
];
function sparkle(x, y, col, n = 2) {
  r(x - n + 1, y, n * 2 - 1, 1, col);
  r(x, y - n, 1, n * 2 + 1, col);
  r(x, y, 1, 1, cream);
}
function glow(x, y, size, col) {
  let g = c.createRadialGradient(x, y, 0, x, y, size);
  g.addColorStop(0, col);
  g.addColorStop(1, col.slice(0, 7) + "00");
  r(x - size, y - size, size * 2, size * 2, g);
}
function flower(x, y, p) {
  r(x - 2, y - 1, 5, 3, p);
  r(x - 1, y - 2, 3, 5, p);
  r(x, y, 1, 1, "#ffb34c");
}
function garland(x, y, n) {
  for (let i = 0; i < n; i++) {
    let u = x + rand() * 16 - 8,
      v = y + rand() * 9 - 5;
    oval(u, v, 2, 2, pick(["#28554b", "#398364", "#7cb858", "#a9cc6a"]));
    if (i % 4 === 0) flower(u, v, pick(["#fff7d2", "#ff7670", "#ffbcb3"]));
  }
}
function fireflies(t) {
  for (let i = 0; i < 32; i++) {
    let x = Math.floor(
      Math.cos(i * 22 + t * 0.35) * 13 + ((i * 113) % W) - W / 2,
    );
    let y = Math.floor(((i * 117) % H) + Math.sin(t + i) * 6);
    if (Math.sin(i * 41 + t * 2) > 0.32) {
      glow(x, y, 5, "#ffdf574f");
      sparkle(x, y, "#fff898", i % 4 === 0 ? 2 : 0);
    }
  }
}
function barista(x, t) {
  let y =
    164 +
    (performance.now() - lastPress < 140 ? 2 : Math.round(Math.sin(t * 2)));
  c.save();
  c.translate(Math.round(x), y);
  sprite(
    [
      "....oooooo.............",
      "...ohhhbhho............",
      "..ohhbbbhhhooooooo.....",
      "..ohhhhhhoohhhbbhhoo...",
      "...ooohhhbbbhhhhhhhho..",
      "...ohhbbbbaabbbhhhbhho.",
      "..ohbbbbbbbhhhhbbhhhho.",
      "..ohhggggggggggggggggo.",
      ".ohhglggggggggggggggggo",
      ".ohhggggggggggggggggggo",
      ".ohhhhhhhaahhhaahhhho..",
      ".ohhhhhaaaaahhaaaahho..",
      ".ohhhaaaaaaaaaaaaaahho.",
      ".ohhaaaooaaaaaaooaahho.",
      ".ohhaaaooaaaaaaooaahho.",
      ".ohhappaaaaaaa aaaappho.".replace(" ", ""),
      ".ohhhaaaaaaoaaaaaaahho.",
      ".ohhhhaaaaaaaaaaaahhho.",
      "..ohhhhoooooooooohhho..",
      "...ooogwgggggggwgoo....",
      "....owgwggggggwggwo....",
      "...owwgwwwwwwwwggwwo...",
      "...owwgwwwwwwwwggwwo...",
      "...oaagwwwrrrwwggaao...",
      "...oaagwwwwrwwwggaao...",
    ],
    -11,
    -25,
    {
      h: "#572638",
      b: "#9e483c",
      a: "#ffca92",
      g: "#407c68",
      l: "#9cd877",
      r: "#ee6655",
    },
  );
  flower(-8, -17, "#ff9582");
  r(-6, -18, 3, 1, "#9ad493");
  r(4, -18, 4, 1, "#9ad493");
  r(-4, -12, 1, 1, cream);
  r(4, -12, 1, 1, cream);
  if (t % 4.5 < 0.17) {
    r(-4, -12, 2, 1, "#ffca92");
    r(4, -12, 2, 1, "#ffca92");
  }
  c.restore();
}
function decorateRoom() {
  for (let i = -4; i <= 4; i++) {
    let x = i * 18,
      y = 79 - i * i;
    line(x - 9, y - i, x + 9, y - i * 2, wood);
    r(x, y, 1, 5, wood);
    oval(x, y + 5, 2, 3, sun);
    glow(x, y + 5, 10, "#ffe143aa");
  }
  for (let s of [-1, 1]) garland(s * 42, 69, 30);
  for (let i = 0; i < 5; i++) sprite(heart, -45 + i * 9, 182, { r: "#e5616a" });
  box(-75, 113, 24, 27, wood);
  box(-73, 115, 20, 23, cream);
  oval(-63, 124, 5, 5, sun);
  plant(-64, 136);
  for (let i = 0; i < 7; i++)
    box(
      52 + i * 4,
      114 - (i % 3) * 3,
      5,
      15 + (i % 3) * 3,
      pick([wood, pink, "#66b5a8", cream]),
    );
  box(50, 129, 34, 4, wood);
  if (save.items.includes(3)) {
    for (let x of [-58, -32, 0, 32, 58]) {
      line(x, 0, x, 26 + Math.abs(x) / 3, wood);
      sprite(art.star, x - 5, 26 + Math.abs(x) / 3, { p: sun, l: wood });
    }
  }
  if (save.items.includes(4)) {
    box(-79, 218, 24, 22, wood);
    box(-76, 208, 18, 13, "#dc9759");
    oval(-67, 215, 5, 3, ink);
    line(-68, 212, -68, 200, wood, 2);
    oval(-68, 199, 7, 6, sun);
    oval(-68, 199, 4, 4, wood);
  }
}

// Repeatable orders count idle sales too. Rush time applies only to live play.
let lastPress = -10000,
  lastSale = -10000;
function ticket() {
  let index = save.orders % 5,
    round = Math.floor(save.orders / 5);
  let [name, qty, tip] = [
    ["Picnic pair", 2, 4],
    ["Book club", 5, 8],
    ["Studio crew", 8, 15],
    ["Garden party", 12, 25],
    ["Night market", 18, 50],
  ][index];
  let goal = qty + Math.min(24, round * 3);
  return {
    name,
    goal,
    tip: tip * (round + 1),
    done: save.served >= goal,
    star: index === 4,
  };
}
function hud() {
  $("#brand").hidden = !menu;
  if (menu || home || !$(".upgrade")) return;
  const prices = machines.filter((_, i) => offered(i)).map((m) => m[4]);
  if (save.main === 6 && save.rank < 5) prices.push(rankCost());
  if (staffCosts[save.staff]) prices.push(staffCosts[save.staff]);
  const cost = Math.min(...prices);
  const hint = Number.isFinite(cost)
    ? save.cash >= cost
      ? "Available"
      : "From $" + cost
    : "View cart";
  if ($(".upgrade small")?.textContent !== hint)
    $(".upgrade").innerHTML = "Upgrade<small>" + hint + "</small>";
  pourDisplay();
}
// As in earlier versions, an offline catch-up can fill one pending order.
function collectTip(sold) {
  const { goal, tip, star } = ticket();
  save.served += sold;
  if (save.served < goal) return 0;
  save.orders++;
  save.served = 0;
  save.cash += tip;
  if (star) save.dp++;
  return tip;
}
function tone(freq, duration, delay = 0, type = "sine") {
  if (!audio || !save.sound) return;
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    at = audio.currentTime + delay;
  osc.type = type;
  osc.frequency.value = freq;
  osc.connect(gain);
  gain.connect(audio.destination);
  gain.gain.setValueAtTime(0.001, at);
  gain.gain.linearRampToValueAtTime(0.08, at + 0.016);
  gain.gain.exponentialRampToValueAtTime(0.001, at + duration);
  osc.start(at);
  osc.stop(at + duration);
}
function burst(x, y, num, coins = false) {
  let dest = $("#money").getBoundingClientRect();
  for (let i = 0; i < num; i++) {
    let piece = document.createElement("b");
    piece.className = "particle";
    piece.style.left = x + "px";
    piece.style.top = y + "px";
    let dx = (Math.random() - 0.5) * 210,
      dy = -30 - Math.random() * 90;
    if (coins) piece.innerHTML = icon("coin");
    else
      piece.style.background = [
        "#fff2a7",
        "#ff746b",
        "#fff",
        "#ffba47",
        "#bd92ff",
      ][i % 5];
    document.body.append(piece);
    let end = coins
      ? [dest.x + 20 - x, dest.y + 10 - y]
      : [dx * 2, 100 + Math.random() * 160];
    let flight = piece.animate(
      [
        { transform: "translate(0,0) scale(.4)" },
        {
          transform: "translate(" + dx + "px," + dy + "px) rotate(180deg)",
          offset: 0.35,
          opacity: 1,
        },
        {
          transform:
            "translate(" +
            end[0] +
            "px," +
            end[1] +
            "px) rotate(540deg) scale(.5)",
          opacity: 0,
        },
      ],
      { duration: coins ? 630 : 1150, delay: i * 7, fill: "both" },
    );
    flight.onfinish = () => piece.remove();
  }
}
function celebrate(x, y) {
  burst(x, y, 26);
  burst(x, y, 5, true);
  [523, 659, 784, 1047, 1319].forEach((n, i) => tone(n, 0.45, i * 0.077));
}
function sale(tip) {
  lastSale = performance.now();
  if (!tip) return;
  const x = innerWidth / 2 + (Math.random() - 0.5) * 70,
    y = (innerHeight * 192) / H;
  let el = document.createElement("div");
  el.className = "pop";
  el.textContent = "+$" + tip + " tip";
  el.style.left = x + "px";
  el.style.top = y + "px";
  document.body.append(el);
  setTimeout(() => el.remove(), 1200);
}

const canopy = [
  "#fffbee",
  "#ff927f",
  "#93cfb4",
  "#97a8ee",
  "#e695b9",
  "#ffce65",
];
function rankCost() {
  return 1000 * 2 ** save.rank;
}
function rankBonus() {
  return 1 + save.rank * 0.5;
}
// The cat carries one unclaimed gift, including when the player is away.
function gift() {
  if (save.count < save.nextGift || home || menu || panel) return;
  save.nextGift = save.count + 24;
  let amount = Math.round(6 * machines[save.main][3] * rankBonus());
  save.cash += amount;
  persist();
  let x = innerWidth * (0.5 + 56 / W),
    y = (innerHeight * 204) / H;
  celebrate(x, y);
  toast("A tip from Mochi! +$" + amount);
}
function catGift(t) {
  if (save.count < save.nextGift || menu) return;
  let y = 197 + Math.round(Math.sin(t * 4) * 2);
  glow(56, y + 6, 18, "#fff466d9");
  sprite(
    [
      "..ooo.ooo..",
      "..oyoooyo..",
      "...oyyyo...",
      "ooooooooooo",
      "oryywyyrroo",
      "ooooooooooo",
      ".orrwyrrro.",
      ".orrwyrrro.",
      ".orrwyrrro.",
      ".ooooooooo.",
    ],
    45,
    y - 6,
    { r: "#f54b56" },
    2,
  );
  sparkle(42, y + Math.cos(t * 6) * 5, cream, 3);
  sparkle(70, y + Math.sin(t * 6) * 6, cream, 3);
}
function visitorHat(i, x, y) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  if (i === 0) {
    box(-9, -34, 19, 6, "#dd694b");
    box(-12, -30, 18, 3, "#ff9964");
    r(-5, -33, 3, 2, cream);
  } else if (i === 1) {
    flower(-7, -28, "#fff5c9");
    flower(-10, -25, "#ff7a8b");
  } else {
    box(-8, -24, 8, 5, "#714052");
    box(1, -24, 8, 5, "#714052");
    r(-1, -23, 3, 1, ink);
    for (let j of [-6, 3]) r(j, -23, 2, 1, cream);
  }
  c.restore();
}
