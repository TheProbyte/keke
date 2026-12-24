// The big green button, at the stand and in the bakery. A tap buys once. Holding keeps
// buying whatever is best next, faster and faster, and moves along from one machine to
// another by itself. When the money runs short it waits for more instead of letting go.
let buying = null,
  buyingEnded = -1e6,
  resting = null,
  stickyUntil = 0;
const holdDelay = 260;
// Buys a second after holding for k seconds
const buyPace = (k) => Math.min(80, 4 + 5 * k + 2.6 * k * k);
const isBuying = () => !!buying?.live;
const greenButtons = {
  next: {
    tap: () => buyNext(),
    // Stay on one machine for a moment, so it climbs in a run rather than hopping about.
    look(now) {
      if (now > stickyUntil || !nextUp || costOfNext() > save.cash) {
        const was = nextUp?.id;
        if (save.cash >= (nextUp?.cost || 0)) nextUp = null;
        chooseNext();
        if (nextUp?.id !== was) stickyUntil = now + 170;
      }
      return nextUp;
    },
    ready: () => costOfNext() <= save.cash,
    // Opening the shop is worth a press of its own.
    ask: () => nextUp.id === "open",
    special: () => nextUp.station === undefined || !owned(nextUp.station),
    buy: () => buyNext(),
    show: () => showNext(),
    spot: () => nextUp?.station !== undefined && !home && machineSpot(nextUp.station),
    cheer: () => nextUp?.station !== undefined && upgraded(nextUp.station),
  },
  "bake-next": {
    tap() {
      chooseBake();
      if (bakeNext !== null) buyInBakery(bakeNext);
    },
    look(now) {
      if (now < stickyUntil && buying.last < bakes.length && save.bakery.lv[buying.last] < bakeMost && save.bakery.n >= priceOf(buying.last)) bakeNext = buying.last;
      else {
        chooseBake();
        stickyUntil = now + 170;
      }
      return bakeNext === null ? null : { id: bakeNext };
    },
    ready: () => save.bakery.n >= priceOf(bakeNext),
    ask: () => false,
    special: () => bakeNext === "tool" || !save.bakery.lv[bakeNext],
    buy() {
      buying.last = bakeNext;
      buyInBakery(bakeNext, true);
    },
    show: () => bakeryHud(),
    spot: () => atBakery() && typeof bakeNext === "number" && [-72 + bakeNext * 20.6, 196],
    cheer() {},
  },
};
function costOfNext() {
  const item = nextUp.station === undefined && cartUpgrades().find((u) => u.id === nextUp.id);
  // Bought some other way in the meantime
  if (nextUp.station === undefined && !item) return (nextUp.cost = 0);
  return (nextUp.cost = item ? item.cost : costOf(nextUp.station));
}
function greenButton(id) {
  const el = button('<div class="tile"></div><span><small>Next up</small><b></b><em></em></span><strong></strong><u><i></i></u>', () => {
    // The click that ends a hold isn't another purchase.
    if (performance.now() - buyingEnded < 90) return;
    greenButtons[id].tap();
  }, "next");
  el.id = id;
  el.onpointerdown = (e) => {
    if (el.disabled || e.button > 0 || buying) return;
    startAudio();
    buyingEnded = -1e6;
    resting = null;
    buying = { id, finger: e.pointerId, since: performance.now(), owed: 0, got: 0, pause: 0, dry: 0, last: 0, beat: 0, hop: 0, pulse: 0, shine: 0, live: false };
    el.classList.add("held");
  };
  el.oncontextmenu = (e) => e.preventDefault();
  return el;
}
function stopBuying() {
  if (!buying) return;
  const { id, live, got, finger } = buying,
    el = document.getElementById(id);
  buying = null;
  if (el) {
    el.classList.remove("held", "hot", "short");
    el.style.removeProperty("--heat");
    el.querySelector(".tile").style.scale = "";
  }
  const count_ = document.querySelector("#spree");
  if (count_) {
    count_.className = "done";
    setTimeout(() => count_.className === "done" && count_.remove(), 700);
  }
  if (!live) return;
  // Until the finger lifts, however long that takes, its click doesn't count.
  buyingEnded = Infinity;
  resting = finger;
  greenButtons[id].show();
  hudNow();
  if (got > 4) sfx.spreeEnd();
  persist();
}
for (const type of ["pointerup", "pointercancel"])
  addEventListener(type, (e) => {
    if (buying?.finger === e.pointerId) stopBuying();
    if (resting === e.pointerId) (buyingEnded = performance.now()), (resting = null);
  }, true);
addEventListener("blur", stopBuying);
document.addEventListener("visibilitychange", stopBuying);

// Every frame, while a finger rests on it
function keepBuying(dt) {
  if (!buying) return;
  const now = performance.now(),
    b = buying,
    what = greenButtons[b.id],
    el = document.getElementById(b.id),
    k = (now - b.since - holdDelay) / 1000;
  if (!el || panel || menu || pouring || fun || slide) return stopBuying();
  if (k < 0) return;
  if (!b.live) {
    b.live = true;
    b.owed = 1;
  }
  const before = b.got;
  if (now > b.pause) {
    b.owed = Math.min(8, b.owed + buyPace(k) * dt);
    while (b.owed >= 1) {
      if (!what.look(now) || what.ask()) return stopBuying();
      if (!what.ready()) {
        b.owed = Math.min(b.owed, 1);
        b.dry ||= now;
        break;
      }
      const special = what.special();
      b.what = what.spot();
      what.buy();
      b.owed--;
      b.got++;
      if (buying !== b) return;
      b.dry = 0;
      // Something new gets a moment to be seen, and a shorter one the longer you hold.
      if (special) {
        b.pause = now + 320 - Math.min(1, k / 4) * 210;
        b.owed = 1;
        break;
      }
    }
  }
  if (b.got > before) {
    b.pulse = 1;
  }
  const heat = Math.min(1, k / 4),
    short_ = b.dry > 0 && now - b.dry > 380;
  what.show();
  el.classList.toggle("short", short_);
  el.classList.add("hot");
  // The picture beats with every level, and the shine sweeps faster the longer you hold.
  b.pulse *= Math.exp(-dt * 11);
  b.shine = (b.shine + dt * (0.7 + heat * 1.5)) % 1.25;
  if (!calm) {
    el.querySelector(".tile").style.scale = (1 + b.pulse * 0.1).toFixed(3);
    el.querySelector("u i").style.transform = "translateX(" + (b.shine * 340 - 80).toFixed(1) + "%) skewX(-18deg)";
  }
  el.style.setProperty("--heat", (short_ ? 0 : 0.25 + heat * 0.75).toFixed(2));
  if (b.got > before) spree(b, el, heat, now, what);
}
// How many so far, a soft note that climbs, and sparks that fly to the machine.
function spree(b, el, heat, now, what) {
  let tag = document.querySelector("#spree");
  if (!tag || tag.className) {
    tag?.remove();
    tag = node("");
    tag.id = "spree";
    document.body.append(tag);
  }
  if (b.got > 1) setText(tag, "+" + b.got);
  const box = el.getBoundingClientRect();
  tag.style.left = box.left + 14 + "px";
  tag.style.top = box.top - 17 + "px";
  if (!calm) tag.style.scale = (1 + heat * 0.25 + b.pulse * 0.08).toFixed(3);
  if (now - b.hop > 460) {
    b.hop = now;
    what.cheer();
  }
  if (now < b.beat) return;
  b.beat = now + 150 - heat * 45;
  sfx.spree(b.got);
  buzz(5);
  if (calm || !b.what) return;
  const [x, y] = toScene(box.left + 34 + Math.random() * 30, box.top + 8);
  for (let i = 0; i < 1 + Math.round(heat * 2); i++)
    add("spark", x + spread(8), y, {
      vx: spread(50), vy: -40 - Math.random() * 40, drag: 1.5, life: 3, color: ["#fff3b0", "#c9f58a", "#ffffff"][i % 3],
      target: [b.what[0] + spread(5), b.what[1] - 10 + spread(5)], homeAt: 0.12 + Math.random() * 0.1,
    });
}
// Another machine's turn: its picture and name roll in from below.
function rollNext(el, picture) {
  const tile = el.querySelector(".tile"),
    old = tile.querySelector(".pic")?.cloneNode(true);
  tile.innerHTML = picture;
  const now = performance.now();
  if (calm || !old || !el.isConnected || now - (el.rolled || 0) < 140) return;
  el.rolled = now;
  old.classList.add("leaving");
  tile.append(old);
  const roll = { duration: 260, easing: "cubic-bezier(.2,1.3,.4,1)" };
  old.animate([{ translate: "0 0", opacity: 1 }, { translate: "0 -34px", opacity: 0 }], { duration: 200, easing: "ease-in", fill: "forwards" }).onfinish = () => old.remove();
  tile.querySelector(".pic:not(.leaving)")?.animate([{ translate: "0 34px" }, { translate: "0 0" }], roll);
  el.querySelector("span").animate([{ translate: "0 9px", opacity: 0.2 }, { translate: "0 0", opacity: 1 }], roll);
}
