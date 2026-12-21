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
function sky(L) {
  let night = save.night;
  let g = c.createLinearGradient(0, 0, 0, 147);
  let palette = night
    ? ["#28245d", "#564599", "#c76e9f", "#ffad86"]
    : ["#719add", "#f297aa", "#ffd183", "#fffada"];
  palette.forEach((v, i) => g.addColorStop(i / 3, v));
  r(-L, 0, W + 1, 160, g);
  let sunX = 31;
  glow(sunX, 56, 54, "#fff5ab99");
  oval(sunX, 56, 12, 12, night ? "#fffcea" : "#fffac1");
  for (let j = 0; j < W / 4; j++) {
    let x = rand() * W - L,
      y = rand() * 105;
    if (night) {
      sparkle(x, y, "#fff3e591", rand() < 0.85 ? 0 : 2);
      continue;
    }
    for (let i = 0; i < 4; i++)
      r(x + rand() * 7, y + rand() * 3, rand() * 14, 1, "#fff4d550");
  }
  for (let j = 0; j < 3; j++)
    for (let x = -L; x < L; x++) {
      let h =
        88 +
        j * 10 +
        Math.sin(x * 0.043 + j) * 8 +
        Math.sin(x * 0.13) * 2 +
        rand() * 2;
      r(
        x,
        h,
        1,
        56,
        (night
          ? ["#8c5a97", "#5b4886", "#423779"]
          : ["#e78783", "#b86a81", "#845b80"])[j],
      );
    }
  r(-L, 122, W + 1, 38, night ? "#463d83" : "#de8486");
  for (let i = 0; i < W * 1.5; i++) {
    let x = rand() * W - L;
    r(
      x,
      123 + rand() * 28,
      rand() * 10 + 1,
      1,
      Math.abs(x - sunX) < rand() * 25
        ? "#fff1a1"
        : night
          ? "#9782dc"
          : "#ffbc85",
    );
  }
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
function finishPlaza() {
  let L = Math.ceil(W / 2);
  // Dappled shade on the paving
  for (let s of [-1, 1]) {
    for (let i = 0; i < 230; i++) {
      let x = rand() * L,
        y = rand() * (H - 180) + 180;
      if (x < 64 + Math.sin(y / 14) * 18 && y < 270) continue;
      oval(
        x * s,
        y,
        Math.floor(rand() * 12) + 2,
        Math.floor(rand() * 4) + 1,
        "#78365719",
      );
    }
    for (let i = 0; i < 190; i++) {
      let x = s * (rand() * 38 + L - 27),
        y = rand() * (H - 250) + 246;
      oval(x, y, 5, 4, pick(["#375351", "#22605a", "#417457", "#659356"]));
      if (i % 2) flower(x, y, pick([cream, "#ff7768", "#ffbf74"]));
    }
    // hanging flower baskets, ivy, climbing vines
    for (let i = 0; i < 40; i++) {
      let x = s * (73 + Math.sin(i * 0.4) * 2);
      oval(x, i + 110, 2, 1, pick(green));
      if (i % 9 === 3) flower(x, i + 110, cream);
    }
    for (let j = 0; j < 3; j++) garland((55 + j * 8) * s, 103 + j * 2, 24);
    for (let j = 0; j < 3; j++) garland((23 + j * 11) * s, 174, 26);
    garland(64 * s, 185, 30);
    for (let i = 0; i < 150; i++) {
      let y = rand() * 84,
        x = rand() * L;
      if (x < Math.min(L - 15, 56 + Math.sin(y * 0.09) * 10)) continue;
      if (rand() < 0.3)
        flower(s * x, y, pick(["#ffc2ac", "#ffe3bc", "#ea677a"]));
      else r(s * x, y, 3, 2, "#ffcbac88");
    }
    // Tall festival lamps
    let x = 81 * s;
    box(x - 2, 143, 5, 62, "#64394a");
    box(x - 5, 200, 11, 7, "#553348");
    box(x - 7, 126, 15, 21, "#ff784a");
    box(x - 5, 124, 11, 4, ink);
    box(x - 5, 146, 11, 3, ink);
    r(x - 4, 128, 9, 17, "#ffc557");
    r(x - 2, 128, 5, 17, "#fff18c");
    for (let i = 0; i < 4; i++) r(x - 6, 130 + i * 4, 13, 1, "#f35b3655");
  }
  // cool ambient shadows contrast with pools of light
  let g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, save.night ? "#1c14598c" : "#ff93570d");
  g.addColorStop(0.35, save.night ? "#38236175" : "#fe644819");
  g.addColorStop(0.68, save.night ? "#201763aa" : "#ce5c5722");
  g.addColorStop(1, save.night ? "#160e47ec" : "#6a34489e");
  r(-L, 0, W + 1, H, g);
  glow(0, 102, 64, save.night ? "#ffb95f34" : "#ffc65808");
  glow(0, 174, 99, save.night ? "#ffad4844" : "#ffca461a");
  for (let s of [-1, 1]) {
    glow(81 * s, 137, 34, "#ff9b3988");
    glow(81 * s, 137, 15, "#fff46788");
    glow(81 * s, 206, 30, "#ffc85655");
    for (let j = 0; j < 5; j++) {
      let i = 5 + j * 9,
        y = 119 + Math.round(Math.sin((i * Math.PI) / 42) * 8);
      glow((31 + i) * s, y, 12, "#ffb52ea6");
      oval((31 + i) * s, y, 1, 2, "#fffecd");
    }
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
  let el = $("#order");
  el.hidden = menu || home;
  $("#brand").hidden = !menu;
  if (el.hidden) return;
  let { name, goal, tip, done, star } = ticket();
  el.classList.toggle("ready", done);
  el.innerHTML =
    icon(done ? "coin" : "cup") +
    "<span>" +
    (done
      ? "Claim $" + tip + (star ? " + 1 DP" : "")
      : name + " · " + save.served + "/" + goal) +
    '</span><i style="width:' +
    Math.min(100, (save.served / goal) * 100) +
    '%"></i>';
  el.setAttribute("aria-label", el.innerText);
  let canBuy =
    (save.main === 6 && save.rank < 5 && save.cash >= rankCost()) ||
    machines.some((m, i) =>
      m[5] !== undefined
        ? save.main === m[5] && save.cash >= m[4]
        : i > 0 &&
          !save.side.includes(i) &&
          save.cash >= m[4] &&
          (i !== 7 || save.mods.includes("Milk")),
    );
  $("nav button:nth-child(2)")?.classList.toggle("notify", canBuy);
  rushDisplay();
}
function claim() {
  let { name, goal, tip, done, star } = ticket();
  if (!done)
    return toast(
      "Sell " +
        (goal - save.served) +
        " more for a $" +
        tip +
        " tip" +
        (star ? " and 1 DP" : ""),
    );
  save.orders++;
  save.served = 0;
  save.cash += tip;
  if (star) save.dp++;
  persist();
  celebrate(innerWidth / 2, innerHeight * 0.14);
  if (save.orders === 2) {
    save.night = true;
    persist();
    resize();
    toast("Moonlight unlocked! Change in Settings");
  } else if (star) toast("Night market complete! +1 Dream Point");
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
function rushDisplay() {
  if (home || menu) return;
  let b = $("footer .action");
  if (!b) return;
  let left = Math.max(0, save.rush - Date.now());
  b.classList.toggle("hot", left > 0);
  b.style.setProperty(
    "--full",
    (left ? left / 100 : (save.heat * 100) / 12) + "%",
  );
  const value = machines[save.main][3] * rankBonus() * (left ? 2 : 1);
  const payout = "+" + cash(value).replace(/\.00$/, "");
  const hint = left
    ? "Double cash · " + Math.ceil(left / 1000) + "s left"
    : 12 -
      save.heat +
      (save.heat === 11 ? " tap" : " taps") +
      " to double cash";
  if (b.querySelector("small").textContent !== hint)
    b.querySelector("small").textContent = hint;
  if (b.querySelector("span").textContent !== payout)
    b.querySelector("span").textContent = payout;
}
function brew(x, y) {
  lastPress = performance.now();
  earn(false, true);
  if (save.rush <= Date.now()) {
    save.heat++;
    tone(
      [330, 392, 440, 494, 523, 587, 659, 784, 880, 988, 1047, 1175][
        save.heat - 1
      ],
      0.21,
      0,
      "triangle",
    );
    if (save.heat >= 12) {
      save.heat = 0;
      save.rush = Date.now() + 10000;
      celebrate(x, y);
      toast("Coffee rush! Double sales for 10s");
    }
    persist();
  } else tone(880, 0.16);
}
function sale(total) {
  lastSale = performance.now();
  const x = innerWidth / 2 + (Math.random() - 0.5) * 70,
    y = (innerHeight * 192) / H;
  let el = document.createElement("div");
  el.className = "pop";
  el.textContent = "+" + cash(total);
  el.style.left = x + "px";
  el.style.top = y + "px";
  document.body.append(el);
  setTimeout(() => el.remove(), 1200);
  burst(x, y, save.rush > Date.now() ? 4 : 2, true);
  $("#money").animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.12)" },
      { transform: "scale(1)" },
    ],
    290,
  );
  tone(1047, 0.24);
  tone(1319, 0.26, 0.065);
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
function rankArt() {
  if (!save.rank) return;
  const color = canopy[save.rank];
  for (let s of [-1, 1]) {
    for (let i = 4; i < 41; i++) {
      let w = Math.floor(3 + 73 * Math.pow(i / 42, 1.35));
      for (let j of [0.15, 0.57]) {
        let a = Math.floor(j * w),
          b = Math.floor((j + 0.22) * w);
        r(s === 1 ? a : -b, 61 + i, b - a, 1, color);
      }
    }
  }
  for (let i = 0; i < save.rank; i++) {
    let x = 12 * (i - (save.rank - 1) / 2);
    sprite(art.star, x - 5, 80, { p: "#ffcd53", l: "#dd7637" });
  }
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
