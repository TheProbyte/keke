// Little things that happen when nobody expects them to count. They aren't listed until
// the first one is found, and then only as a hint. Each is worth a Dream Point and 1%.
const secrets = [
  ["midnight", "Midnight oil", "Some coffee is only made very late", () => new Date().getHours() < 4],
  ["early", "Early bird", "Be here before the birds", () => new Date().getHours() === 5 || new Date().getHours() === 6],
  ["sevens", "Lucky sevens", "Watch the money for a certain number", () => short(save.cash).startsWith("777")],
  ["broke", "Spent every penny", "Have everything but money", () => owned(2) && save.cash < 1],
  ["quads", "All in a row", "Four machines, one level", () => { const n = {}; return save.lv.some((lv) => lv >= 10 && (n[lv] = (n[lv] || 0) + 1) >= 4); }],
  ["pets", "Who’s a good girl?", "Lulu wouldn’t mind a few more", () => stat("pets") - secretStart.pets >= 25],
  ["hello", "Friendly face", "Say hello, a lot", () => stat("hellos") >= 25],
  ["punky", "There’s my Punkydoo", "Somebody has a name for Keke", () => stat("papa") >= 1],
  ["fetch", "Good arm", "Play with somebody small", () => stat("fetches") >= 5],
  ["beat", "In the groove", "Stay with the song", () => groove.run >= 24],
  ["foam", "Eight in a row", "Pour like you mean it", () => save.streak >= 8],
  ["night", "Night rush", "A rush in the dark", () => phase() === "night" && inRush() && !home],
  ["wet", "Singing in the rain", "Don’t stop for the weather", () => raining() && inRush()],
  ["sock", "Laundry day", "Things get lost. Lulu finds them", () => stat("socks") >= 3],
  ["photo", "Say cheese", "Somebody keeps taking pictures", () => save.photos.length >= 5],
  ["dress", "Something to wear", "Open the wardrobe", () => save.wear.length >= 4],
  ["fashion", "Best dressed dog", "She gets cold", () => save.coats.length >= 3],
  ["pair", "Two of a kind", "Some people always come together", () => waiting.some((p) => couples[p.id] !== undefined && waiting.some((q) => q.id === couples[p.id]))],
  ["cookie", "Quality control", "They have to be golden", () => stat("batches") >= 5],
  ["order", "Never forgets", "Remember who ordered what", () => stat("whose") >= 4],
  ["long", "Steady as a rock", "Hold on for a while", () => secretStart.held > 40],
  ["friends", "Full house", "Three good friends, one line", () => waiting.filter((p) => typeof p.id === "number" && heartsOf(p.id) >= 3).length >= 3],
  ["rare", "One in a million", "The van sometimes gets lucky", () => finds.some((f, i) => f[3] === 3 && save.finds[i])],
  ["whale", "Bigger than the stand", "High up, something very large goes by", () => save.place === 5 && momentOn() && !home],
  ["glow", "Lights out", "Hurry, while everything glows", () => save.place === 6 && momentOn() && inRush()],
  ["blue", "The wrong color", "Stay for the evening, very far from home", () => save.place === 7 && phase() === "dusk" && !home],
  ["disco", "It still spins", "Something shiny hangs over the ranch", () => stat("discos") >= 5],
  ["mayor", "Madam Mayor", "Pay your respects to the golden one", () => stat("mayor") >= 3],
  ["bear", "Don’t feed the bear", "He already has one. Scratch his ears instead", () => stat("bears") >= 5],
  ["capy", "No thoughts", "Nobody is calmer than they are. Keep petting", () => stat("capys") >= 15],
  ["castle", "Building inspector", "By the sea, somebody built something small and very grand", () => stat("castles") >= 5],
  ["pigeon", "Finders keepers", "Somebody in the city isn’t letting go of lunch", () => stat("pigeons") >= 5],
  ["honk", "Honk honk", "A classic is parked downtown", () => stat("honks") >= 5],
  ["kiss", "Right under the beam", "You know what the gate is for", () => stat("kisses") >= 7],
  ["cream", "Better safe", "Where it’s warmest, put some more on", () => stat("creams") >= 5],
  ["signal", "Is anybody there?", "Keep listening, far from everything", () => stat("signals") >= 9],
  ["steve", "Out of the workshop", "Somebody rarely has time for coffee", () => save.visits[45] >= 1],
  ["party", "Two at once", "A rush at a party", () => save.boosts.party?.until > Date.now() && inRush()],
  ["fireflies", "Old friends", "Someone lives in the red one", () => stat("folk_moss") >= 5],
  ["double", "Double feature", "See how the movie ends, twice", () => stat("event_1") >= 2],
  ["dave", "Hi, Dave", "He’s shy. He only comes for a parade", () => atRoad() && roadLook() === 2 && roadPartyOn()],
  ["paw", "It waved back", "The market has a cat. It isn’t alive", () => stat("luckycats") >= 7],
  ["encore", "Encore", "Play one more, in the valley", () => stat("event_4") >= 3],
  ["bees", "The bees voted", "Keep talking to whoever keeps the hives", () => stat("folk_bea") >= 8],
  ["moonnap", "Shhh", "Somebody big is trying to sleep", () => stat("moons") >= 3],
  ["firstagain", "Where we came in", "Stand on Origin Street with somebody who was there early on", () => atRoad() && roadLook() === 7 && roadStop().boss >= 0 && heartsOf(roadStop().boss) >= 5],
  ["parcel", "Return to sender", "Things drift by, out there", () => stat("parcels") >= 10],
  ["crowned", "Fully loaded", "Not one free spot on her", () => save.road.bus >= busParts.length],
  ["moments", "Local", "Be there when it happens, often", () => stat("moments") >= 20],
];
const secretStart = { pets: stat("pets"), next: 0, held: 0 };
function lookForSecrets(now) {
  if (menu || now < secretStart.next || !unlocked("goals")) return;
  secretStart.next = now + 1000;
  secretStart.held = steady ? secretStart.held + 1 : 0;
  const found = secrets.find(([id, , , when]) => !save.secrets.includes(id) && when());
  if (!found) return;
  save.secrets.push(found[0]);
  save.dp++;
  // One at a time, so that each gets its moment
  secretStart.next = now + 9000;
  sfx.shiny();
  notice("Secret found: " + found[1] + " · +1 ★", icon("star"));
  persist();
}
let goalsTab = "goals";
function goalTabs() {
  if (!save.secrets.length) return void (goalsTab = "goals");
  const tabs = node("", "tabs");
  for (const [id, label] of [["goals", "Goals"], ["secrets", "Secrets"]]) tabs.append(button(label, () => {
    goalsTab = id;
    sfx.click();
    $("article").scrollTop = 0;
    openPanel("Goals");
  }, goalsTab === id ? "on" : ""));
  $("#tools").append(tabs);
}
// Nobody hears about the road before the bus is there.
const roadSecrets = ["fireflies", "double", "dave", "paw", "encore", "bees", "moonnap", "firstagain", "parcel", "crowned"];
// Nor about a town before anybody has been there.
const farSecrets = { glow: 6, blue: 7, disco: 8, mayor: 9, bear: 10, capy: 11, castle: 12, pigeon: 13, honk: 14, kiss: 15, cream: 16, signal: 17 };
function secretPage(list) {
  const shown = secrets.filter(([id]) => save.secrets.includes(id) || (id in farSecrets ? save.towns.includes(farSecrets[id]) : save.road.open || !roadSecrets.includes(id)));
  list.append(node("Found <b>" + save.secrets.length + "</b> of " + shown.length + ". Each adds 1% to all sales.", "empty"));
  shown.sort((a, b) => save.secrets.includes(b[0]) - save.secrets.includes(a[0])).forEach(([id, name, hint]) => {
    const got = save.secrets.includes(id);
    list.append(node(icon(got ? "star" : "lock") + "<div><b>" + (got ? name : "???") + "</b><small>" + hint + "</small></div>", "row" + (got ? "" : " locked")));
  });
}
