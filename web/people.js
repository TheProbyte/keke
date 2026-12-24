// Guests can be renamed and restyled on the phone. What's typed there lives in
// the save on that phone and nowhere else.
const hairStyles = [["short", "Short"], ["messy", "Messy"], ["wavy", "Short + wavy"], ["mullet", "Mullet"], ["curly", "Curly"], ["curls", "Big curls"], ["medium", "Medium"], ["long", "Long"], ["waves", "Long + wavy"], ["braids", "Braids"], ["puff", "Puff"], ["buns", "Two buns"], ["granny", "Bun on top"], ["beard", "Short + beard"], ["bigbeard", "Short + big beard"], ["perm", "Perm"], ["wolf", "Wolf cut"], ["bob", "Bob"], ["none", "Bald"], ["sage", "Bald + long beard"]];
const outfits = [["tee", "Striped tee"], ["hoodie", "Hoodie"], ["coat", "Coat"], ["flowy", "Flowy blouse"], ["knit", "Patterned sweater"], ["cardigan", "Cardigan"], ["jacket", "Open jacket"], ["flannel", "Flannel"], ["polo", "Polo"], ["track", "Track jacket"], ["dress", "Dress"], ["overalls", "Overalls"]];
const extras = [["", "Nothing"], ["cap", "Cap"], ["beanie", "Beanie"], ["sunhat", "Sun hat"], ["beret", "Beret"], ["shades", "Sunglasses"], ["phones", "Headphones"], ["flowers", "Flowers"]];
const hairTones = ["#2b2430", "#4a2f2a", "#6e3f2c", "#94562f", "#c25f32", "#d99a4e", "#f0cd82", "#b9b3c4", "#f1eef4", "#d95878", "#4f86b8"];
const skinTones = ["#ffe0cc", "#ffd0aa", "#f4be95", "#e0a273", "#c98a5e", "#a86a44", "#8a5236", "#653a2a"];
const clothTones = ["#e76054", "#e89239", "#f2c230", "#518659", "#409fa0", "#4480ae", "#2f4f86", "#725baf", "#d95878", "#f4f0ea", "#6d6a78", "#33303d"];
const personOf = (id) => save.people[id] || {};
const nameOf = (id) => (id === "critic" ? "the critic" : personOf(id).name || regulars[id][0]);
const isNamed = (id) => !!personOf(id).name;
// Pictures of somebody are cached, so a new look has to clear them.
function refreshPeople() {
  for (const k of Object.keys(lookCache)) delete lookCache[k];
  for (const k of Object.keys(pictures)) if (/^p(\d|help)/.test(k)) delete pictures[k];
  models.clear();
  $("#order").dataset.n = "";
}
function setPerson(id, change) {
  save.people = cleanPeople({ ...save.people, [id]: { ...personOf(id), ...change } });
  refreshPeople();
  persist();
}
// A code with only the people in it, to send from one phone to another.
const peopleMark = "FRIENDS1.";
const packPeople = () => peopleMark + btoa(unescape(encodeURIComponent(JSON.stringify({ people: save.people, dates: save.dates }))));
function unpackPeople(code) {
  const text = code.replace(/\s/g, "");
  if (!text.startsWith(peopleMark)) throw Error("Not a people code");
  const data = JSON.parse(decodeURIComponent(escape(atob(text.slice(peopleMark.length)))));
  save.people = cleanPeople({ ...save.people, ...data.people });
  save.dates = cleanDates([...save.dates, ...(Array.isArray(data.dates) ? data.dates : [])]);
  refreshPeople();
  persist();
}
// ---- Things they say, in a bubble over their head for a moment
function wrapWords(text, wide) {
  const rows = [""];
  for (const word of text.split(" ")) {
    const now = rows[rows.length - 1];
    if (now && letters(now + " " + word).width > wide) rows.push(word);
    else rows[rows.length - 1] = now ? now + " " + word : word;
  }
  return rows.slice(0, 5);
}
function talkBubble(x, y, text) {
  const rows = wrapWords(text, 108),
    w = Math.max(...rows.map((row) => letters(row).width)) + 11,
    h = rows.length * 10 + 7,
    mid = Math.round(Math.max(-W / 2 + w / 2 + 3, Math.min(W / 2 - w / 2 - 3, x))),
    left = mid - Math.floor(w / 2),
    top = Math.round(y - h);
  r(left + 1, top - 1, w - 2, h + 2, ink);
  r(left - 1, top + 1, w + 2, h - 2, ink);
  r(left, top, w, h, ink);
  r(left + 1, top, w - 2, h, "#fffaf0");
  r(left, top + 1, w, h - 2, "#fffaf0");
  for (let i = 0; i < 4; i++) {
    r(x - 4 + i, y + i, 8 - i * 2, 1, ink);
    if (i < 3) r(x - 3 + i, y - 1 + i, 6 - i * 2, 1, "#fffaf0");
  }
  rows.forEach((row, i) => lettering(row, mid, top + 4 + i * 10, "#4a2f38"));
}
