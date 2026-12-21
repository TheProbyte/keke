// Each renovation changes the plaza and boosts future drink prices.
const improvements = [
  ["Sidewalk sign", 4],
  ["White canopy", 12],
  ["Double counter", 35],
  ["Herb planters", 70],
  ["Printed menu", 110],
  ["Stone cladding", 190],
  ["Twin grinders", 320],
  ["String lights", 550],
  ["Queue rails", 900],
  ["Street poster", 1450],
  ["Flower baskets", 2800],
  ["Festival bunting", 5200],
];
const shopBonus = () => (1 + save.shop * 0.15) * (1 + save.cafe * 0.25);
function drinkArt(name) {
  const iced = name.includes("Cold") || name.includes("Iced");
  const color = name.includes("Matcha")
    ? "#7ab459"
    : name.includes("Latte")
      ? "#ecab67"
      : name.includes("Espresso")
        ? "#8a4641"
        : name.includes("Pour")
          ? "#5496b6"
          : name.includes("Handmade")
            ? "#9c6bb4"
            : "#b9693e";
  let rows = iced
    ? [
        ".......oo...",
        "......ogo...",
        ".....ogo....",
        ".oooooooooo.",
        ".owwwwwwwwo.",
        ".oooooooooo.",
        "..ogwwggwo..",
        "..owwggwgo..",
        "..oggggggo..",
        "..ogwwgggo..",
        "..oggggggo..",
        "...oooooo...",
      ]
    : [
        "...o..o.....",
        "..o..o......",
        "...o..o.....",
        "............",
        ".oooooooo...",
        ".owbbbbwoo..",
        ".ogggggowwo.",
        ".ogwwggogwo.",
        ".ogwwggowo..",
        ".owwwwwoo...",
        "..oooooo....",
        "oooooooooo..",
      ];
  return { rows, color };
}
function pendingCents() {
  return Object.values(save.receipts).reduce(
    (sum, item) => sum + item.cents,
    0,
  );
}
function stack(name, count, amount) {
  const item = (save.tray[name] ??= { count: 0, cents: 0 });
  item.count += count;
  item.cents += Math.round(amount * 100);
}
function drawTray() {
  const tray = $(".tray");
  if (!tray) return;
  const cents = pendingCents();
  const sell = $(".sell");
  sell.disabled = !cents;
  sell.innerHTML = "Collect all<small>" + cash(cents / 100) + "</small>";
  if (!cents) {
    delete tray.dataset.state;
    tray.innerHTML =
      icon("coin") +
      "<span>" +
      (Object.keys(save.tray).length ? "Serving…" : "Brewing…") +
      "</span>";
    return;
  }
  const signature = JSON.stringify(save.receipts);
  if (tray.dataset.state === signature) return;
  tray.dataset.state = signature;
  const oldCounts = new Map(
    [...tray.children].map((tile) => [tile.dataset.name, tile.dataset.count]),
  );
  const left = tray.scrollLeft;
  tray.replaceChildren();
  for (const [name, item] of Object.entries(save.receipts)) {
    const tile = document.createElement("div"),
      { rows, color } = drinkArt(name);
    tile.className = "stack";
    tile.setAttribute("aria-label", item.count + " " + name);
    tile.innerHTML =
      icon("drink", rows, color) +
      "<strong>×" +
      item.count +
      "</strong><small>" +
      cash(item.cents / 100) +
      "</small>";
    tile.dataset.name = name;
    tile.dataset.count = item.count;
    tray.append(tile);
    if (oldCounts.get(name) !== String(item.count))
      tile.animate(
        [
          { transform: "translateY(8px)", opacity: 0.4 },
          { transform: "translateY(-3px)" },
          { transform: "none", opacity: 1 },
        ],
        260,
      );
  }
  tray.scrollLeft = left;
}
// Ready stock keeps its original value, even after a price upgrade. Split
// rounded cents across customers without ever dropping the remainder.
function serveOne() {
  const name = Object.keys(save.tray)[0];
  if (!name) return null;
  const item = save.tray[name];
  const cents = Math.round(item.cents / item.count);
  item.cents -= cents;
  if (--item.count === 0) delete save.tray[name];
  const paid = recordPayment(name, 1, cents, false);
  persist();
  return { name, paid };
}

function recordPayment(name, count, cents, offline) {
  const item = (save.receipts[name] ??= { count: 0, cents: 0 });
  const paid = cents + collectTip(count) * 100;
  item.count += count;
  item.cents += paid;
  if (save.count < 50 && save.count + count >= 50) {
    save.dp++;
    if (!offline && !home && !panel) toast("50 cups sold! +1 Dream Point");
  }
  save.count += count;
  return paid;
}

function collectAll() {
  const cents = pendingCents();
  if (!cents) return;
  save.cash = (Math.round(save.cash * 100) + cents) / 100;
  save.receipts = {};
  persist();
  const rect = $(".sell").getBoundingClientRect();
  burst(rect.x + rect.width / 2, rect.y, 5, true);
  tone(659, 0.22);
  tone(988, 0.28, 0.09);
}
