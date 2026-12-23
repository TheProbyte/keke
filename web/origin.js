// Inside Origin Coffee. The street windows look onto whichever town you're in.
const pickup = -51,
  register = 51;
const view = document.createElement("canvas");
function interior() {
  view.width = W;
  view.height = H;
  const before = c;
  c = view.getContext("2d");
  c.translate(Math.floor(W / 2), 0);
  paintTown();
  c = before;
  const left = -Math.ceil(W / 2),
    dark = "#302937",
    brass = "#e2a666",
    night = phase() === "night";
  seed = 84;
  // Exposed ducts, oak soffit and steel-framed street windows.
  r(left, 0, W + 2, H, night ? "#746075" : "#dcb497");
  r(left, 0, W + 2, 82, "#272733");
  for (let i = left; i < W / 2; i += 26) {
    line(i, 0, i * 1.6, 65, "#54505c", 2);
  }
  for (let y of [11, 34, 55]) {
    r(left, y, W + 2, 6, "#191c29");
    r(left, y, W + 2, 1, "#605869");
  }
  r(left, 42, W + 2, 11, "#474553");
  r(left, 44, W + 2, 2, "#625e68");
  for (let x = -260; x < 280; x += 54) r(x, 41, 3, 13, dark);
  r(left, 62, W + 2, 21, "#a36045");
  for (let x = -280; x < 280; x += 6) {
    r(x, 62, 4, 20, "#ce8556");
    r(x, 62, 1, 19, brass);
  }
  r(left, 81, W + 2, 4, dark);
  c.drawImage(view, 0, [78, 74, 84, 66, 70][save.place], W, 64, -Math.floor(W / 2), 85, W, 64);
  for (let x = -275; x < 300; x += 22) r(x, 85, 3, 65, dark);
  r(left, 103, W + 2, 3, dark);
  r(-55, 85, 110, 66, "#eac9ae");
  for (let y = 86; y < 150; y += 6) {
    r(-54, y, 108, 1, "#bd9789");
    for (let x = -55 + (y % 12); x < 54; x += 12) r(x, y, 1, 6, "#bd9789");
  }
  for (let x of [-56, 54]) r(x, 85, 3, 65, dark);
  const gold = save.cafe >= 6;
  box(-41, 62, 83, 26, gold ? brass : dark);
  box(-39, 64, 79, 22, "#343041", gold ? cream : "#885948");
  if (gold) glow(0, 75, 40, "#ffb44388");
  c.save();
  c.translate(0, 68);
  c.scale(2, 2);
  lettering("ORIGIN", 0, 0, gold ? "#fffcae" : cream, "#784335");
  c.restore();
  for (let x of [-72, -50, 50, 72]) {
    const y = Math.abs(x) > 60 ? 93 : 78;
    r(x - 1, 33, 2, y - 33, "#211f2c");
    box(x - 3, y - 9, 7, 7, brass);
    glow(x, y, 24, "#ffb545bb");
    oval(x, y, 7, 7, "#f4be72");
    oval(x, y - 1, 6, 6, "#fff9d9");
  }
  for (let s of [-1, 1]) {
    const x = s * 35;
    box(x - 14, 96, 29, 20, "#344242");
    if ((s < 0 && save.cafe >= 2) || (s > 0 && save.cafe >= 5)) {
      for (let i = 0; i < 4; i++) {
        const a = x - 12 + i * 6;
        box(a, 104, 6, 11, [pink, sun, "#81c09f", "#cb8254"][i]);
        r(a + 1, 108, 4, 3, cream);
        if (s > 0) r(a + 2, 100, 2, 5, ink);
      }
    } else
      for (let i = 0; i < 4; i++) {
        r(x - 11, 100 + i * 4, 9 + (i % 3) * 3, 1, cream);
        r(x + 7, 100 + i * 4, 4, 1, sun);
      }
    box(x - 16, 115, 33, 4, wood);
    if (save.cafe >= 3) {
      for (let j = 0; j < 3; j++) {
        const a = s * (75 + j * 5);
        line(a, 61, a, 99, dark);
        for (let i = 0; i < 9 + j * 2; i++)
          oval(
            a + 2 * (i % 2),
            100 + i * 2,
            2,
            2,
            i % 2 ? "#83b95b" : "#326850",
          );
      }
      box(s * 80 - 9, 93, 19, 8, "#c6794b");
    }
  }
  // Terrazzo floor and late afternoon window light.
  for (let y = 202; y < H; y += 18) {
    r(left, y, W + 2, 1, "#47384440");
    for (let x = -300 + (y % 36); x < 300; x += 36) r(x, y, 1, 18, "#47384440");
  }
  for (let i = 0; i < 540; i++)
    r(
      left + rand() * W,
      204 + rand() * 185,
      2,
      1,
      i % 2 ? "#402e3826" : "#fff9d241",
    );
  for (let i = 0; i < 3; i++)
    for (let y = 210; y < H; y++)
      r(
        16 + i * 46 - (y - 210) * 0.82,
        y,
        37,
        1,
        night ? "#b0afff22" : "#fff7be66",
      );
  r(left, 144, W + 2, 24, "#855044");
  r(left, 145, W + 2, 4, cream);
  for (let x of [-78, 77]) plant(x, 145);
  oval(0, 208, 95, 8, "#3b23375c");
  box(-90, 162, 181, 46, "#79433a");
  for (let x = -87; x < 88; x += 5) {
    r(x, 170, 4, 35, "#be7851");
    r(x, 170, 1, 35, "#f0ad69");
  }
  r(-89, 169, 179, 4, "#864638");
  r(-88, 173, 177, 2, "#ffdf98");
  box(-93, 158, 187, 12, "#dbc1ae");
  r(-91, 159, 183, 6, "#fff4df");
  if (save.cafe >= 4) {
    r(-90, 165, 181, 3, "#c96f48");
    r(-89, 165, 179, 1, "#ffbc82");
  }
  for (let [x, label] of [
    [pickup, "PICKUP"],
    [register, "ORDER"],
  ]) {
    box(x - 21, 176, 43, 15, dark);
    lettering(label, x, 180, cream);
  }
  // Tiered pastry case and a card reader facing the street.
  if (save.cafe >= 1) {
    box(-81, 135, 27, 26, "#819195");
    for (let y of [145, 156]) {
      r(-80, y, 25, 2, cream);
      for (let x of [-76, -68, -60]) {
        oval(x, y - 3, 3, 2, "#8e482f");
        oval(x, y - 4, 3, 2, sun);
        r(x, y - 5, 2, 1, cream);
      }
    }
    line(-79, 151, -69, 136, "#ffffff70", 2);
  }
  box(47, 158, 18, 4, dark);
  r(54, 151, 4, 8, ink);
  box(45, 139, 23, 16, dark);
  r(47, 141, 19, 11, "#69b5ad");
  for (let i = 0; i < 3; i++) r(49, 143 + i * 3, 8 - i, 1, cream);
  r(60, 147, 4, 3, sun);
}
function originFrame(sec, t) {
  const
    steel = save.cafe >= 4 ? "#de8251" : "#94a4b2",
    black = "#312937";
  c.save();
  c.beginPath();
  c.rect(-80, 90, 160, 68);
  c.clip();
  box(-8, 119, 17, 20, aprons[save.apron][2]);
  r(-5, 126, 11, 3, aprons[save.apron][3]);
  c.translate(0, -42);
  barista(0, sec);
  c.restore();
  c.save();
  c.beginPath();
  c.rect(36, 102, 45, 40);
  c.clip();
  person(49, 151 + Math.round(Math.sin(sec * 3)), "#523343", "#478880", 0);
  c.restore();
  // Espresso group heads and chrome steam wand.
  box(-40, 131, 43, 30, black);
  box(-39, 132, 41, 10, steel);
  r(-38, 133, 39, 2, cream);
  for (let x of [-30, -12]) {
    oval(x, 138, 2, 2, black);
    r(x, 137, 1, 2, sun);
    box(x - 4, 142, 9, 4, steel);
    r(x + 2, 143, 8, 2, black);
    r(x, 146, 1, 8, "#b26a36");
    box(x - 4, 151, 9, 7, cream);
    if (Math.sin(sec * 2 + x) > 0) r(x - 3, 153, 7, 4, wood);
  }
  r(-39, 158, 40, 2, steel);
  line(0, 141, 4, 154, cream, 2);
  for (let j = 0; j < 3; j++) {
    const x = 11 + j * 11;
    box(x - 5, 139, 11, 22, black);
    box(x - 4, 141, 9, 9, steel);
    r(x - 2, 151, 5, 6, "#65515a");
    r(x - 3, 158, 7, 1, cream);
    box(x - 5, 124, 11, 13, "#88a4ac");
    r(x - 4, 128 + j, 9, 8 - j, "#633632");
    r(x - 4, 125, 2, 9, "#ffffff80");
    r(x - 5, 123, 11, 3, black);
    r(x - 3, 136, 7, 4, black);
  }
  for (let i = 0; i < 3; i++)
    r(
      -32 + Math.sin(sec * 4 + i) * 2,
      128 - ((sec * 7 + i * 4) % 12),
      1,
      4,
      cream,
    );
  // Glass with brass uprights and specular streaks.
  r(-42, 119, 85, 44, "#d7faff15");
  for (let x of [-42, 41]) {
    r(x, 117, 2, 46, "#be8445");
    r(x, 117, 1, 45, cream);
    box(x - 2, 160, 6, 4, sun);
  }
  r(-42, 117, 85, 1, cream);
  for (let x of [-38, 13]) {
    line(x, 151, x + 18, 120, "#ffffff38", 3);
    line(x + 6, 151, x + 24, 120, "#ffffff40");
  }
  if (owned(8)) siphon(-47, 160, sec);
  if (owned(9)) roaster(78, 158, sec);
  if (Object.keys(save.stock).length) sprite(cup, pickup - 9, 150);
  const hand = leaving[leaving.length - 1];
  if (hand) {
    const progress = (t - hand.time) / 380;
    if (progress < 1) {
      const { rows, color } = drinkArt(hand.drink);
      cached("cup" + hand.drink, pickup - 6 - progress * 9, 150 + progress * 83, [0, 0, 12, 12], () => sprite(rows, 0, 0, { g: color }));
    }
  }
}

function siphon(x, y, s) {
  // Two glass globes over a flame; the coffee climbs and falls.
  const up = (Math.sin(s * 1.3) + 1) / 2;
  box(x - 6, y - 2, 13, 3, "#6b4a3c");
  r(x + 6, y - 30, 2, 29, "#c9a06a");
  oval(x, y - 9, 5, 5, "#d8f3fa");
  oval(x, y - 8, 4, 2 + Math.round(2 * (1 - up)), "#b0483f");
  r(x - 1, y - 18, 3, 5, "#e9fbff");
  box(x - 5, y - 28, 11, 11, "#d8f3fa", "#8fb3c2");
  const h = Math.round(1 + 7 * up);
  r(x - 4, y - 18 - h, 9, h, "#c9584a");
  r(x - 3, y - 27, 1, 8, "#ffffff");
  r(x - 1, y - 4 - (Math.floor(s * 9) % 2), 3, 2, "#5fb0ff");
}
function roaster(x, y, s) {
  // A copper drum with a turning hopper window.
  r(x - 2, 84, 5, 38, "#8a5a45");
  r(x - 2, 84, 1, 38, "#d99d72");
  box(x - 13, y - 34, 27, 30, "#c9703f", ink);
  r(x - 12, y - 33, 25, 3, "#ffbc82");
  r(x + 9, y - 30, 3, 24, "#93492f");
  for (const dx of [-11, 8]) r(x + dx, y - 4, 4, 5, ink);
  oval(x - 1, y - 17, 8, 8, ink);
  oval(x - 1, y - 17, 7, 7, "#4d2a22");
  for (let i = 0; i < 7; i++) {
    const a = s * 2.4 + i * 0.9;
    r(x - 1 + Math.cos(a) * 5, y - 17 + Math.sin(a) * 5, 2, 2, i % 2 ? "#9a5338" : "#c98a4f");
  }
  box(x - 7, y - 41, 14, 8, "#a5b2bd", ink);
  r(x + 6, y - 8, 4, 3, Math.sin(s * 5) > 0 ? "#ffd649" : "#ff7f4d");
}
