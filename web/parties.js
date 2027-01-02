// Things that grow over weeks: the parties your guests throw, the drinks that make a name
// for themselves, and the note about a big update. The counting happens in economy.js.

// ---- Parties, a page in Guests
let guestTab = "regulars";
function guestTabs() {
  if (!unlocked("parties")) return void (guestTab = "regulars");
  const tabs = node("", "tabs");
  for (const [id, label] of [["regulars", "Regulars"], ["parties", "Parties"]]) {
    const b = button(label, () => {
      guestTab = id;
      sfx.click();
      $("article").scrollTop = 0;
      openPanel("Guests");
    }, guestTab === id ? "on" : "");
    if (id === "parties") {
      const dot = document.createElement("i");
      dot.textContent = "!";
      b.append(dot);
      checks.push(() => (dot.hidden = !partyReady()));
    }
    tabs.append(b);
  }
  $("#tools").append(tabs);
}
const jobName = ([kind, , , drink]) => (kind === "drink" ? "Sell " + stations[drink][1] : partyJobs[kind][0]);
const jobIcon = ([kind, , , drink]) => (kind === "drink" ? '<div class="tile">' + machinePicture(drink) + "</div>" : icon({ cups: "cup", treats: "bakery", orders: "order", perfect: "cup", rushes: "bolt", goldens: "bean", pets: "heart", taps: "check" }[kind]));
const roundRow = (n) => '<span class="rounds">' + Array.from({ length: partyMost }, (_, k) => '<i class="' + (k < n ? "won" : "") + '"></i>').join("") + "</span>";
const plannerRank = () => plannerRanks.filter(([n]) => partyCount() >= n).at(-1)[1];
function partyPage(list) {
  const done = partyCount();
  list.append(node("<b>" + plannerRank() + "</b> · " + done + " of " + parties.length * partyMost + " parties · all sales +" + done * 3 + "%", "empty"));
  if (partyOn()) {
    const [host, name, ask] = parties[save.party.id],
      round = save.held[save.party.id] || 0;
    list.append(node('<div class="badge">' + portrait(host) + "</div><b>" + name + "</b>" + roundRow(round) + "<p>“" + ask + "”</p>", "intro van"));
    for (const job of save.party.jobs) {
      const row = node(jobIcon(job) + "<div><b>" + jobName(job) + '</b><div class="bar"><i></i><span></span></div></div>', "row");
      list.append(row);
      checks.push(() => {
        const got = partyDone(job), all = got >= job[2];
        row.querySelector(".bar i").style.width = (got / job[2]) * 100 + "%";
        setText(row.querySelector(".bar span"), all ? "Ready!" : short(Math.floor(got)) + " / " + short(job[2]));
        row.classList.toggle("ready", all);
      });
    }
    const go = button("Start the party!", startParty, "action");
    list.append(go);
    const drop = button("Call it off", () => openPanel("Call it off?"), "quiet");
    list.append(drop);
    checks.push(() => {
      go.disabled = !partyReady();
      drop.hidden = partyReady();
    });
    list.append(node("No rush: there’s no deadline. Cups and treats count while you’re away, too.", "empty"));
    return;
  }
  const offers = partyOffers();
  list.append(node(offers.length ? "Whose party shall it be? One at a time." : done >= parties.length * partyMost ? "Every party there is. They’ll talk about these for years." : "Meet more people in line, and somebody will throw a party.", "empty"));
  for (const i of offers) {
    const [host, name, ask] = parties[i],
      round = save.held[i] || 0,
      row = node(portrait(host) + "<div><b>" + name + "</b>" + roundRow(round) + "<small>“" + ask + "”</small><small>" + partyPlan(i).map((job) => short(job[2]) + " " + (job[0] === "drink" ? stations[job[3]][1] : partyJobs[job[0]][2])).join(" · ") + "</small></div>", "row invite"),
      b = button(icon("star") + "+" + partyStars[round], () => {
        if (!planParty(i)) return sfx.no();
        sfx.shiny();
        buzz([10, 30, 10]);
        persist();
        reopen();
      }, "buy");
    b.setAttribute("aria-label", "Say yes to " + name);
    row.append(b);
    list.append(row);
  }
}
sheets["Call it off?"] = (list) => {
  list.append(node("What you’ve done for this one so far won’t count for another. " + nameOf(parties[save.party.id]?.[0] ?? 0) + " won’t mind.", "story"));
  list.append(button("Keep going", () => openPanel("Guests"), "action"));
  list.append(button("Call it off", () => {
    save.party = { id: -1, jobs: [] };
    persist();
    openPanel("Guests");
  }, "quiet"));
};
let lastParty = null;
function startParty() {
  const party = holdParty();
  if (!party) return sfx.no();
  lastParty = party;
  partySeen = false;
  persist();
  sfx.fanfare();
  buzz([15, 30, 15, 30, 40]);
  if (home) goHome(false);
  openPanel("Thank you!");
}
sheets["Thank you!"] = (list) => {
  if (!lastParty) return;
  const { i, round, dp } = lastParty,
    [host, name, , thanks] = parties[i];
  list.append(node('<div class="badge">' + portrait(host) + "</div><b>" + name + "</b>" + roundRow(round + 1) + "<p>“" + thanks + "”</p>", "intro van"));
  list.append(node(icon("star") + "<div><b>" + dp + " Dream Points</b><small>From " + nameOf(host) + "</small></div>", "row"));
  list.append(node(icon("coin") + "<div><b>All sales +3%, for good</b><small>And ×2 while the party’s on, for a minute</small></div>", "row"));
  const rank = plannerRanks.find(([n]) => n === partyCount());
  if (rank) list.append(node(icon("party") + "<div><b>" + rank[1] + "</b><small>That’s what they call you now</small></div>", "row ready"));
  list.append(button("Let’s party!", () => {
    closePanel();
    confetti(0, 120, 34, 150);
  }, "action"));
};
// Says so once when everything is ready.
let partySeen = false,
  partyAt = 0;
function watchParty(now) {
  if (now < partyAt || menu) return;
  partyAt = now + 1000;
  if (!partyReady()) partySeen = false;
  else if (!partySeen && !panel) {
    partySeen = true;
    guestTab = "parties";
    notice("Everything’s ready for " + nameOf(parties[save.party.id][0]) + "’s party! Look in Guests", portrait(parties[save.party.id][0]));
  }
  watchDrinks();
}
// Paper garlands, balloons and a few notes while one is on
const partyColors = ["#ff8f86", "#ffd25e", "#7cc8f2", "#a8d98a", "#c5a8f0"];
const partyLeft = () => (save.boosts.party?.until || 0) - Date.now();
function paintParty(s) {
  const left = partyLeft();
  if (left <= 0) return;
  const L = Math.ceil(W / 2),
    drop = Math.min(1, (60000 - left) / 700, left / 700),
    top = (inside() ? 58 : 50) - Math.round((1 - drop) * 40);
  for (const [from, to, row] of [[-L, 0, 0], [0, L, 1]]) for (let x = from; x < to; x++) {
    const k = (x - from) / (to - from),
      y = top + Math.round(Math.sin(k * Math.PI) * 9);
    r(x, y, 1, 1, "#fff6e6");
    const n = Math.floor((x - from) / 9), at = (x - from) % 9;
    if (at < 7) r(x, y + 1, 1, Math.max(1, 7 - Math.abs(at - 3) * 2 + Math.round(Math.sin(s * 2.4 + n) * 0.6)), partyColors[(n + row * 2) % 5]);
  }
  balloons(s, partyColors);
  if (!calm && !panel && Math.random() < 0.05) add("note", spread(W / 2), 150 + Math.random() * 40, { vy: -16, life: 1.7, color: partyColors[Math.floor(Math.random() * 5)] });
}

// ---- Signature drinks, a page in Upgrade
const drinkMedal = (lv) => drinkMedals.filter(([n]) => lv >= n).at(-1);
function drinksPage(list) {
  list.append(node("Every cup you sell of a drink makes it worth more, here and in every town to come. <b>" + drinkMedalCount() + "</b> of " + stations.length * drinkMedals.length + " medals.", "empty"));
  stations.forEach(([, drink], i) => {
    if (!save.drinks[i] && !owned(i)) return;
    const row = node('<div class="tile">' + machinePicture(i) + "<em></em></div><div><b>" + drink + '</b><small></small><div class="bar"><i></i><span></span></div></div><span class="medal"></span>', "row"),
      [note, bar, text, level, medal] = ["small", ".bar i", ".bar span", ".tile em", ".medal"].map((q) => row.querySelector(q));
    list.append(row);
    checks.push(() => {
      const lv = drinkLevel(i),
        won = drinkMedal(lv),
        next = drinkMedals.find(([n]) => n > lv),
        from = drinkCups(lv),
        to = drinkCups(lv + 1);
      setText(level, String(lv));
      setText(note, "Pays ×" + short(1 + lv * 0.04) + (next ? " · " + next[1] + " at level " + next[0] : " · as good as it gets"));
      bar.style.width = (lv >= drinkMost ? 100 : ((save.drinks[i] - from) / (to - from)) * 100) + "%";
      setText(text, short(Math.floor(save.drinks[i])) + (lv >= drinkMost ? " cups" : " / " + short(to) + " cups"));
      medal.style.setProperty("--won", won ? won[2] : "transparent");
      medal.classList.toggle("none", !won);
      medal.title = won ? won[1] : "";
    });
  });
}
// A medal is worth some Dream Points. stats.medals counts the ones already paid.
function watchDrinks() {
  if (!unlocked("drinks") || panel) return;
  const n = drinkMedalCount();
  if (n <= stat("sipmedals")) return;
  let paid = 0;
  const news = [];
  stations.forEach(([, drink], i) => {
    const had = stat("sip" + i), now = medalsFor(drinkLevel(i));
    for (let k = had; k < now; k++) paid += drinkMedals[k][3];
    if (now > had) (save.stats["sip" + i] = now), news.push(drinkMedals[now - 1][1] + " for " + drink);
  });
  save.stats.sipmedals = n;
  if (!paid) return;
  save.dp += paid;
  notice(news[0] + (news.length > 1 ? " and " + (news.length - 1) + " more" : "") + "! +" + paid + " ★", icon("medal"));
  sfx.shiny();
  persist();
}

// ---- The note about a big update. It can't be closed by accident: the button wakes up
// after a few seconds. Nobody who starts fresh sees it, everything is new to them anyway.
const newsDue = () => save.news < newsNow;
const newsHold = 4000;
let newsFrom = -1e9;
const newsTitle = "The map got bigger!";
const newsHeld = () => panel === newsTitle && performance.now() - newsFrom < newsHold;
const newsLines = [
  ["Travel", "More towns. Some you’ll know. One is very warm."],
  ["Upgrade", "Every shop has one more floor. The view is worth it."],
  ["heart", "There’s a big wooden frame somewhere. You’ll know what to do."],
  ["lock", "And a few more things nobody’s going to tell you about."],
];
// For whoever missed the road
const roadNews = [
  ["bus", "The last town isn’t the end anymore."],
  ["Travel", "Places nobody’s put on a map."],
  ["Upgrade", "Machines you’ve never seen, and the old ones keep getting prettier."],
  ["Guests", "Everybody’s looking for something to do. They’d like to help."],
  ["heart", "Nothing starts over. What you build out there stays."],
];
// For whoever slept through the one before
const olderNews = [
  ["Guests", "Some new faces in line. You might know a few."],
  ["party", "People have started making plans, and you’re invited."],
  ["medal", "Your drinks are building a reputation."],
  ["Travel", "Every town has its own ways now. And the last one… isn’t."],
  ["bakery", "Something smells good next door."],
  ["lock", "A few things nobody’s going to tell you about."],
];
function tellNews() {
  if (!newsDue()) return false;
  newsFrom = performance.now();
  openPanel(newsTitle);
  sfx.fanfare();
  return true;
}
sheets[newsTitle] = (list) => {
  list.append(node("Changes and additions", "empty"));
  [...newsLines, ...(save.news < 2 ? roadNews : []), ...(save.news < 1 ? olderNews : [])].forEach(([art, text], k) => {
    const row = node(icon(art) + "<div><small>" + text + "</small></div>", "row news");
    row.style.animationDelay = 0.25 + k * 0.4 + "s";
    list.append(row);
  });
  list.append(node("No need to remember any of it. Each thing is explained when you get there.", "empty"));
  const b = button("Let’s see!", () => {
    if (newsHeld()) return;
    save.news = newsNow;
    persist();
    closePanel();
  }, "action wait");
  b.style.setProperty("--hold", newsHold + "ms");
  list.append(b);
  checks.push(() => {
    b.disabled = newsHeld();
    b.classList.toggle("wait", newsHeld());
    $("#close").hidden = newsHeld();
  });
};
