const nameOf = (id) => regulars[id]?.[0] || (id === "santa" ? "Santa" : "the critic");
// ---- Things they say, in a bubble over their head for a moment
// The bubble is a small label over the scene. Each frame says who is talking.
let talking = null,
  sayHalf = 0;
const talkBubble = (x, y, text) => (talking = [x, y, text]);
function showTalk() {
  const el = $("#say"),
    now = panel || menu || slide ? null : talking;
  talking = null;
  if (el.hidden === !!now) el.hidden = !now;
  if (!now) return;
  if (el.dataset.text !== now[2]) {
    setText(el, (el.dataset.text = now[2]));
    sayHalf = el.offsetWidth / 2 + 6;
  }
  const [x, y] = toClient(now[0], now[1]);
  el.style.transform = "translate3d(" + Math.max(sayHalf, Math.min(innerWidth - sayHalf, x)).toFixed(1) + "px," + y.toFixed(1) + "px,0) translate(-50%,-100%)";
}
// What everybody says: something silly when they order, something else when you
// tap them. "id: [ordering, tapped]", in the same order as the regulars.
const lines = {
  0: [["One latte in the key of G!", "Do, re, mi... caffeine for me!", "Something warm for the high notes."], ["La la la latte!", "Is Hunter working? Act natural.", "I hit a high note. A dog answered.", "Harmony? I’ll have two."]],
  1: [["Espresso. Keep going. Keep going...", "Four shots. One for each Gospel.", "Let there be espresso!"], ["Can I get an amen? And a refill?", "Today’s sermon is three shots long.", "I can hear colors.", "Bless this mug."]],
  2: [["Whatever my baby makes best!", "A large, with extra hugs.", "Is there a mom discount?"], ["That’s my daughter! THAT ONE!", "Did you eat today, honey?", "I told the whole line about you."]],
  3: [["The usual. And your number?", "One coffee and one wife, please.", "I’d marry this barista. Oh wait."], ["Hey, beautiful.", "I’m not loitering. I’m in love.", "Is it hot, or is it just the espresso?", "Best view in town."]],
  4: [["Surprise me! But the same surprise.", "Iced. I know it’s cold. Iced."], ["Okay, you will NOT believe this.", "Is there a bestie discount?", "Five more minutes. I said that already?"]],
  5: [["The pretty one, with the foam art!", "Coffee first. Then words."], ["Good coffee, good day. It’s science.", "I came, I saw, I ordered two.", "This cup gets me."]],
  6: [["Quick, dear, my run isn’t over!", "Black. Like my racing shoes."], ["Race you to the counter!", "I did forty lunges in this line.", "Old? I’m just warmed up.", "Try to keep up, sweetheart."]],
  7: [["Skinny latte, then leg day!", "Extra shot. I teach at six.", "It’s lovely, honey. Mine’s better.", "I had mine at home, but... okay!"], ["It’s good! It’s just not MY coffee.", "Have you tried how I make it?", "Next time I’ll bring you my beans.", "Mmm! My kitchen’s is stronger.", "Are you two drinking water?", "How’s my son? Is he eating?", "Plank while you wait? Just kidding. Or am I?"]],
  8: [["Hey.", "Hey... coffee.", "Hey. Twelve-hour shift."], ["Hey.", "Hey :)", "...hey.", "Oh, hey.", "Drink water too."]],
  9: [["One mug of the strong stuff, arr.", "Black as the deep, please."], ["The sea says hi.", "I parked the boat badly."]],
  10: [["Cold brew. Colder. Colder!", "Hold the ice. No, let me hold it."], ["Totally a human. Look: legs!", "Seaweed? In my hair? Fashion."]],
  11: [["Something bright. It’s my job.", "One to keep the light on."], ["Blink twice if you need sugar.", "I’m a night person. Literally."]],
  12: [["A quiet cup for a quiet morning.", "One for me, one for the tree."], ["The tree told me a secret.", "Petals are nature’s confetti."]],
  13: [["I shall pay in leaves.", "Something foxy, please."], ["You saw a tail? No you didn’t.", "Lulu knows what I am."]],
  14: [["Slowly, please. Slower. Perfect.", "Whatever the mountain is having."], ["I climbed all this way for the foam.", "Wisdom is just a long nap."]],
  15: [["Hot! As hot as it goes!", "Anything I can hold with mittens."], ["I carved you in ice. You melted.", "My eyelashes froze. Worth it."]],
  16: [["The dog will have the same.", "Two. One is for the dog."], ["Good boy! Oh, not you. Well, you too.", "Avalanche? No, that was my stomach."]],
  17: [["Something that sparkles, please.", "Warm. But not too warm for me."], ["I left frost on your window. Sorry!", "The sky is my nightlight."]],
  18: [["One small sip for man...", "Ground control, I need caffeine."], ["Houston, we have a refill.", "Long commute. Great coffee."]],
  19: [["TAKE ME TO YOUR LATTE.", "One matcha, Earth size."], ["We come in peace and for snacks.", "Your dog is our king."]],
  20: [["ONE OIL. I MEAN COFFEE.", "ORDER: YES."], ["BEEP. THAT WAS A LAUGH.", "I AM 40 PERCENT FOAM."]],
  21: [["No rush, sweetie. I brought cookies.", "Something warm, like you."], ["You have the kindest face.", "I saved you a butterscotch.", "Slow is how you see the flowers."]],
  22: [["I like my coffee like my jokes: dad.", "Have a brew-tiful day!"], ["Espresso yourself!", "This coffee got mugged. Get it?", "Who touched the thermostat?"]],
  23: [["Two coffees. He’ll want mine.", "Decaf. Kidding! So kidding."], ["Please don’t laugh at his jokes.", "He’s told that one nine times.", "Okay, that one was funny."]],
  24: [["Iced. And no, I’m not sharing.", "Ugh, fine. PLEASE."], ["Did Kade dress himself today?", "Whatever. ...Thanks, though.", "I’m not short. I’m concentrated.", "Don’t make it weird."]],
  25: [["Oat milk, in a mug with a story.", "Do you have this on vinyl?"], ["I liked this stand before it was cool.", "Eric, stop filming the foam.", "These beans are so analog."]],
  26: [["Pour it slower. I’m filming.", "Coffee, take one... action!"], ["Hold that pose. Beautiful light!", "That steam? Pure cinema.", "Onward! Right after this coffee."]],
  27: [["Whatever my girl’s pouring.", "Coffee. Strong enough for both legs."], ["That’s my daughter back there.", "This leg? Newer than my truck.", "I’ve got one good knee and one great one.", "Need anything fixed? I brought tools.", "Jaime’s the smart one. I’m the leg.", "My leg’s charged. Now me."]],
  28: [["Large. It’s a long sermon.", "Something warm, by the grace of beans."], ["Peace be with brew.", "It’s a puffer. I’m never cold.", "I can see your roof from here.", "Shane had how many shots?"]],
  29: [["Something you’ve never heard of.", "Cold brew. It’s for the aesthetic."], ["Is my brother working?", "I had the mullet first.", "You probably don’t know this band.", "This cup is so lo-fi.", "Hunter’s glasses aren’t even vintage."]],
  30: [["Down here! Hi! One small, please.", "Can I get a tiny one? To match."], ["I’m not short, the counter’s tall.", "Can somebody pass me a napkin?", "Amber, lift me up. I want to see!", "Tell Keke her favorite cousin’s here."]],
  31: [["Something warm, sugar. I’m warm already.", "One coffee. And Carl’s fine."], ["Come here, let me look at you.", "Did you eat? You look thin.", "I’ve got a mint in here somewhere.", "That’s my niece’s place, you know."]],
  32: [["Got anything on tap?", "I’ll have a beer. She’ll have the coffee."], ["It’s five o’clock at the stand.", "Coffee’s alright. If you like coffee.", "Yep.", "Poopsie’s driving."]],
  33: [["The biggest one. I have two kids.", "One coffee, before it gets cold again."], ["Yes, it’s a Christmas sweater. Always.", "Harrison, don’t build on that.", "Emry, inside voice, honey.", "I hear nothing. It’s lovely."]],
  34: [["Two, please. One’s for Ashley.", "Something strong. We were up at five."], ["Harrison, five more minutes.", "I’ve got snacks in every pocket.", "I’m the family luggage.", "Good coffee. Really good coffee."]],
  35: [["Sing to me, Paolo!", "One coffee. This is what dreams are made of."], ["Hey now. Hey now.", "In Rome I’m basically famous.", "That latte is so fetch.", "You’re killing me, Smalls."]],
  36: [["Black. No small talk.", "Coffee. Correctly."], ["I am smiling.", "The line should be straighter.", "That was four grams too many.", "Hm."]],
  37: [["Something with a kick, please.", "A big one. For the hair."], ["See you Sunday?", "It’s humid. The hair knows.", "Kate, did you get the good one?", "Save me a seat up front."]],
  38: [["One for me, one for Tomas.", "Something light, please."], ["He styles it himself, you know.", "Are you coming Sunday?", "This is my favorite stop."]],
  39: [["SURPRISE ME! Wait. No. Yes!", "Whatever has the most foam!"], ["I had a dream about this cup!", "Joe, play the coffee song!", "I’m calm. This is me calm.", "Can I name the espresso machine?"]],
  40: [["Double shot. In four-four time.", "One coffee, two, three, four!"], ["Ba-dum tss.", "Your counter’s in tune.", "I’m not nervous, it’s a fill.", "She’s like this before coffee, too."]],
  41: [["One for me, a small for Gail.", "Something cozy, please."], ["Gail can’t see over that. I barely can.", "We’re not twins. I’m the tall one.", "She started it."]],
  42: [["Keep the change, honey. All of it.", "Just a small one. And a big tip."], ["You work so hard, sweetheart.", "Put that toward something fun.", "Good coffee deserves it."]],
  43: [["There’s my Punkydoo.", "Just a coffee, Punkydoo. No hurry.", "Whatever’s easy for you, Punkydoo."], ["Well, hello there, Punkydoo.", "Hi, Punkydoo.", "Take your time. I like it here.", "You’re doing a wonderful job, Punkydoo.", "Nana’s way ahead of me. Always was."]],
  44: [["One coffee. I’ve got papers to grade.", "Something warm, please and thank you."], ["Gold star for you.", "No running in line, Terry.", "That foam gets an A-plus.", "I read the whole menu. Twice.", "Best part of my day, right after recess."]],
  45: [["Whatever’s the most work to make.", "One coffee. Handmade, right?"], ["This counter’s solid. Who built it?", "They don’t make them like this anymore.", "Back to the shop. 1979 won’t craft itself.", "Boots stay on. Always."]],
  46: [["Just a little one, please.", "Iced, please. And thank you."], ["Oh! Hi. I was just leaving. Not really.", "It’s windy. Hold my ponytail.", "This is exactly what I needed.", "I’ll scoot. There’s room."]],
  47: [["Black.", "The darkest one you’ve got."], ["It’s not a phase. It’s a shirt.", "The mustache does the talking.", "Nice. Moody. I like it.", "Got anything in black?"]],
  48: [["KEKE! The BIG one! Let’s GO!", "In a world... with one coffee..."], ["Keke! Have you SEEN it? You have to SEE it!", "Two thumbs up. Four, if I had them!", "Okay, the sequel? BETTER. I said it.", "Don’t spoil it! I’ll spoil it.", "This latte deserves an award season.", "Do you even LIFT... your cup?"]],
  49: [["Large, please. Long day of meetings.", "Coffee. Put it on Northpointe."], ["I’m not your boss anymore. Good job, though.", "How’s the weather down there?", "Let’s circle back to that muffin.", "Are you on break? Just kidding. Mostly."]],
  50: [["Something for the voice, please.", "Two coffees and a capo, please."], ["Sorry, the click track’s talking to me.", "One more time from the bridge!", "Nice hat? Thanks. It’s the hat.", "Ask my kids. I’m hilarious.", "Give me a little more latte in my ears."]],
  51: [["Iced. It’s basically camp.", "Whatever the students can’t handle."], ["You can see me?", "Shoes? In this economy?", "We’re playing a game later. Bring a towel.", "I’ve got pizza in the truck. Always."]],
  santa: [["Ho ho... a large, please. Long night.", "Something warm. It’s cold up there."], ["You’re on the nice list. Top of it.", "Reindeer are parked around the corner.", "Shh. I was never here."]],
  critic: [["Impress me.", "I’ll know in one sip."], ["Hmm. Interesting napkins.", "I’m writing that down."]],
  hunter: [[], ["Business in front, barista in back.", "Is Meghan here? How’s my hair?", "The mustache adds flavor.", "Heard! Whatever it was.", "It’s hot as balls out here."]],
  destiny: [[], ["I got this. I got all of this.", "Pink stripe means I’m fast.", "Hot, hot, coming through!", "Employee of the month. Every month."]],
  brady: [[], ["Oh. Hey. You too. Wait.", "It’s chill. I’m chill. Is it chill?", "I waved back. They weren’t waving at me.", "Nice. ...Nice.", "Cool cool cool."]],
  mikayla: [[], ["Already on it!", "I labeled everything. Twice.", "Destiny taught me the tray thing.", "Fresh one, coming up!"]],
  gabby: [[], ["Who needs a refill?", "I can carry four. Watch me.", "Turn this song up!", "Smells like a good day in here."]],
};
// Never the same line twice running.
const lastLine = {};
function lineFor(id, kind) {
  const list = lines[id]?.[kind] || [],
    fresh = list.length > 1 ? list.filter((x) => x !== lastLine[id]) : list;
  return (lastLine[id] = fresh[Math.floor(Math.random() * fresh.length)]);
}
const readingTime = (text) => 1300 + 48 * text.length;
// kind: 0 when ordering, 1 when tapped.
// The first time Papa comes in, he says hello by her name.
const papasHello = (person) => person.id === 43 && !stat("papa") && !home && !menu && !panel;
function speakUp(person, now, kind = 1) {
  const hello = papasHello(person),
    text = hello ? lines[43][0][0] : kind === 0 && person.id === 3 && noteToday() ? noteToday() : person.flowers ? flowerLines[Math.floor(Math.random() * flowerLines.length)] : kind === 0 && person.special && Math.random() < 0.7 ? monthlyNamed(person.special)[5][Math.floor(Math.random() * monthlyNamed(person.special)[5].length)] : lineFor(person.id, kind);
  // One voice at a time, and nobody talks over the note.
  if (!text || (text !== noteToday() && [...waiting, ...leaving].some((p) => p.saying?.until > now && p.saying.text === noteToday()))) return false;
  hush();
  if (hello) count("papa");
  lastChat = now;
  person.saying = { text, until: now + readingTime(text) + (hello ? 2500 : 0) + (noteToday() === text ? 4000 : 0) };
  return true;
}
let lastChat = -1e6;
const someoneTalks = (t) => crew.some((w) => staffTalk[w.id]?.until > t) || [...waiting, ...leaving].some((p) => p.saying?.until > t);
function hush() {
  for (const p of [...waiting, ...leaving]) if (p.saying) p.saying.until = 0;
  for (const w of crew) staffTalk[w.id] = null;
}
// Now and then somebody says something while ordering. Never in a rush.
const chatty = (t, id) => (id !== 35 || Math.random() < 0.4) && !inRush() && !pouring && t - lastChat > (tappingFast() ? 45000 : 28000) && Math.random() < 0.6;
// The crew answers too.
const staffTalk = {};
function tapStaff(x, y) {
  const now = performance.now(),
    say = (who, spot, x, y) => {
      const last = staffTalk[who];
      nudge(spot);
      noticed(x, y, 2);
      sfx.pop();
      // Let them finish the sentence.
      if (last && now < last.until - 400) return true;
      const text = lineFor(who, 1);
      hush();
      staffTalk[who] = { text, until: now + readingTime(text) };
      return true;
    };
  const [dx, dy] = floorSpot(),
    onFloor = crewAt("floor"),
    atBar = crewAt("bar");
  if (onFloor && Math.abs(x - dx) < 15 && y > dy - 54 && y < dy + 6) return say(onFloor.id, "floor", dx, dy - 28);
  if (atBar && Math.abs(x - hunterX()) < 13 && y > barTop - 42 && y < barTop) return say(atBar.id, "bar", hunterX(), barTop - 22);
}
function paintStaffTalk(t) {
  const now = performance.now();
  if (staffTalk.kade?.until > now && onShift()) talkBubble(shiftSpot(), barTop - 40, staffTalk.kade.text);
  for (const { id, spot } of crew) if (staffTalk[id]?.until > now && crewAt(spot)?.id === id) {
    if (spot === "bar") talkBubble(hunterX(), barTop - 40, staffTalk[id].text);
    else talkBubble(floorSpot()[0], floorSpot()[1] - 54, staffTalk[id].text);
  }
}
// ---- A note for one day of the year. Kade brings it in person.
const dayNotes = { "12-25": "Merry Christmas my love :) Hope you have the best day!" };
const noteToday = () => dayNotes[monthDay(new Date())];
// It counts as delivered once it has really been on screen, so it can't be missed.
const hasNote = (id) => id === 3 && !!noteToday() && save.today.note !== dayKey();
function noteSeen(person, dt) {
  if (panel || person.saying.text !== noteToday()) return;
  person.shown = (person.shown || 0) + dt;
  if (person.shown > 2.5 && save.today.note !== dayKey()) {
    save.today.note = dayKey();
    persist();
  }
}

// ---- Eric's photos. A snapshot is remembered as who, where and when, and drawn
// again whenever the album is opened.
const captions = ["Beautiful light.", "Nobody blinked!", "Frame this one.", "Okay, one more. For safety.", "Caught you smiling.", "Pure cinema.", "The good old days: today.", "Act natural. Perfect."];
let flashAt = -1e4;
function takePhoto(people) {
  const now = Date.now();
  if (now - (save.photos.at(-1)?.at || 0) < 12 * 60e3 && save.photos.length) return;
  keepPhoto({ at: now, who: people.filter((id) => id !== 26 && regulars[id]).slice(0, 2), place: save.place, open: save.open, sky: phase(), text: Math.floor(Math.random() * captions.length) });
  notice("Eric took a photo. It’s in Guests, under Photos.");
  persist();
}
function paintFlash() {
  const k = (performance.now() - flashAt) / 420;
  if (k > 1) return;
  c.globalAlpha = (1 - k) * 0.55;
  r(-W, 0, W * 2, H, "#fffdf2");
  c.globalAlpha = 1;
}
const photoCache = new Map();
function photoPicture(photo) {
  const id = JSON.stringify(photo);
  if (photoCache.has(id)) return photoCache.get(id);
  const glassBefore = panes,
    keep = [c, save.place, save.sky, save.open, shadeNow],
    crop = document.createElement("canvas");
  Object.assign(save, { place: photo.place, sky: photo.sky });
  // The town behind them, then everyone lined up and happy.
  paintView();
  crop.width = 96;
  crop.height = 84;
  c = crop.getContext("2d");
  c.drawImage(view, Math.floor(W / 2) - 48, ([92, 104, 96, 110, 100][photo.place] ?? 104), 96, 84, 0, 0, 96, 84);
  const walls = photo.open && photo.open !== 2;
  if (walls) {
    r(0, 0, 96, 84, "#c98468");
    for (let y = 0; y < 60; y += 5) for (let x = (y % 2) * 5 - 5; x < 96; x += 10) r(x, y, 9, 4, (x * 7 + y) % 3 ? "#cf8c70" : "#bf7a5e");
    lettering("ORIGIN", 48, 8, "#ffe6a8", "#3b3644");
  }
  r(0, 72, 96, 12, photo.open ? "#c98350" : "#d9cdbd");
  shadeNow = photo.sky === "night" && !walls ? "night" : "";
  const row = [...photo.who.slice(0, 1), "keke", ...photo.who.slice(1)],
    gap = row.length > 2 ? 30 : 34;
  row.forEach((who, i) => {
    const x = 48 + (i - (row.length - 1) / 2) * gap;
    if (who === "keke") stamp("photokeke" + save.apron, x, 79, [-34, -60, 68, 62], (m) => kekeModel(m, "wave", 1, false));
    else guest(who, x, 80, "happy", 0.5, { seconds: 1.5 });
  });
  if (photo.lulu) {
    c.translate(72, 81);
    c.scale(-1, 1);
    stamp("photolulu" + save.coat, 0, 0, [-20, -34, 44, 37], (m) => dogModel(m, "sit", 2, true));
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  [c, save.place, save.sky, save.open, shadeNow] = keep;
  panes = glassBefore;
  const url = crop.toDataURL();
  photoCache.set(id, url);
  return url;
}
