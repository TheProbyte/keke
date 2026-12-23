// Keke's room above the plaza. Every piece of furniture is drawn here.
const has = (i) => save.items.includes(i);
function room() {
  seed = 86;
  r(-W, 0, W * 2, H, "#ffdcaf");
  for (let x = -W; x < W; x += 8) r(x, 0, 2, 189, "#ffd1a4");
  for (let y = 190; y < H; y += 12)
    for (let x = -W + (((y / 12) | 0) % 2) * 25; x < W; x += 50)
      box(x, y, 51, 13, "#e49960", "#c8774b");
  r(-W, 182, W * 2, 9, wood);
  box(-38, 68, 76, 86, "#75cde0", wood);
  cloud(-15, 94, 6);
  leaves(6, 138, 24, 9, blossom);
  r(-2, 69, 4, 85, cream);
  r(-37, 107, 74, 4, cream);
  for (let x of [-44, 32]) box(x, 67, 13, 91, "#91b984");
  box(-48, 64, 96, 6, wood);
  box(-43, 152, 86, 6, wood);
  box(-75, 165, 82, 43, wood);
  box(-73, 168, 78, 32, cream);
  box(-71, 170, 21, 17, "#fffafa");
  box(-49, 168, 54, 32, pink);
  for (let x = -44; x < 3; x += 10) r(x, 170, 3, 28, "#ffbfb0");
  box(25, 165, 46, 42, wood);
  for (let y of [167, 186]) {
    box(27, y, 42, 18, "#e99954");
    r(45, y + 6, 6, 3, sun);
  }
  oval(0, 232, 66, 22, "#af5c52");
  oval(0, 232, 63, 20, cream);
  oval(0, 232, 59, 18, "#ea876b");
  lettering("Keke’s room", 0, 48, ink, cream);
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
}

let targetX = 0, targetY = 235, kx = 0, ky = 235;
function paintRoom(s, dt) {
  const go = dt * 52,
    moving = Math.abs(kx - targetX) > 1 || Math.abs(ky - targetY) > 1;
  kx += Math.sign(targetX - kx) * Math.min(go, Math.abs(targetX - kx));
  ky += Math.sign(targetY - ky) * Math.min(go, Math.abs(targetY - ky));
  const L = W / 2,
    night = phase() === "night";
  if (night) {
    r(-36, 70, 72, 82, "#1b1d4a99");
    for (let i = 0; i < 9; i++) if (Math.sin(s * 2 + i * 4) > -0.3) r(-32 + i * 8, 76 + ((i * 23) % 40), 1, 1, cream);
  }
  if (has(9)) {
    box(-80, 78, 27, 30, wood);
    box(-78, 80, 23, 26, "#8fd3f0");
    for (const [x, y, w, h] of [[-73, 87, 4, 3], [-64, 90, 5, 5], [-71, 97, 2, 4], [-60, 99, 3, 2]]) oval(x, y, w, h, "#7ab459");
    for (const [x, y] of [[-72, 87], [-63, 91], [-60, 99]]) r(x, y, 2, 2, "#e8724d");
  }
  if (has(5))
    for (let x = -L; x < L; x += 9) {
      const y = 21 + Math.sin(x * 0.12) * 4;
      r(x, y - 2, 9, 1, wood);
      const on = Math.sin(s * 3 + x) > -0.2;
      if (on) glow(x + 4, y + 2, 9, "#ffd06a88");
      oval(x + 4, y + 1, 1, 2, on ? ["#fff0a0", "#ffb0b8", "#a8f0d8"][Math.abs(Math.round(x / 9)) % 3] : "#c98a5a");
    }
  if (has(3))
    [-58, -32, 0, 32, 58].forEach((x, i) => {
      const y = 28 + Math.abs(x) / 3 + Math.sin(s * 1.4 + i) * 2;
      line(x, 0, x, y, wood);
      cached("gold star", x - 5, y, [0, 0, 11, 10], () => sprite(art.star, 0, 0, { p: sun, l: wood }));
    });
  if (has(11)) {
    line(12, 0, 12, 20, "#6b5a68");
    oval(12, 27, 8, 8, "#7f8aa8");
    for (let i = 0; i < 16; i++) r(6 + (i % 4) * 4, 21 + Math.floor(i / 4) * 4, 3, 3, Math.sin(s * 5 + i * 3) > 0.2 ? "#ffffff" : ["#c9b6ff", "#ffb6d0", "#a8e6ff"][i % 3]);
    for (let i = 0; i < 22; i++) {
      const a = s * 0.5 + i * 0.9,
        x = ((Math.sin(a) * 90 + i * 17 + 400) % W) - L;
      c.globalAlpha = 0.4;
      r(x, 40 + ((i * 47) % 230), 4, 3, ["#ffe0f0", "#d6ccff", "#fff6b8"][i % 3]);
      c.globalAlpha = 1;
    }
  }
  if (has(0)) {
    c.save();
    c.translate(38, 165);
    c.scale(2, 2);
    cached("steve", 0, 0, [-7, -12, 15, 14], () => plant(0, 0));
    c.restore();
  }
  if (has(1)) {
    box(54, 144, 3, 21, wood);
    box(48, 141, 15, 10, sun);
    glow(55, 148, 26, "#ffdf8a88");
  }
  if (has(10)) {
    line(66, 214, 73, 192, "#5a4654", 2);
    line(80, 214, 73, 192, "#5a4654", 2);
    line(73, 214, 73, 194, "#5a4654", 2);
    line(62, 178, 82, 196, ink, 7);
    line(63, 179, 82, 196, "#5f7fb8", 5);
    line(63, 178, 76, 189, "#9fc0ec", 1);
  }
  if (has(8)) {
    box(-90, 172, 24, 46, "#5a3f8f");
    box(-88, 175, 20, 6, "#ffcb3f");
    box(-88, 183, 20, 15, "#141a33");
    const x = -84 + ((s * 6) % 12);
    r(x, 192, 3, 2, "#7dffd0");
    for (let i = 0; i < 4; i++) r(-86 + i * 5, 186 + (Math.floor(s * 2 + i) % 2), 2, 2, "#ff7f8f");
    box(-89, 199, 22, 5, "#7d5fc0");
    r(-85, 197, 2, 4, "#ff5a5a");
    r(-76, 200, 2, 2, sun);
    r(-72, 200, 2, 2, "#7dffd0");
  }
  if (has(4)) {
    box(-79, 226, 24, 22, wood);
    box(-76, 216, 18, 13, "#dc9759");
    oval(-67, 223, 5, 3, ink);
    r(-67 + Math.cos(s * 3) * 3, 223 + Math.sin(s * 3), 1, 1, cream);
    line(-68, 220, -68, 208, wood, 2);
    oval(-68, 207, 7, 6, sun);
    oval(-68, 207, 4, 4, wood);
    const k = (s * 0.5) % 1;
    c.globalAlpha = 1 - k;
    sprite(art.note, -62 + k * 12, 196 - k * 18, { p: "#e88fb4" });
    c.globalAlpha = 1;
  }
  if (has(7)) {
    box(48, 226, 34, 22, "#6fc6e0", "#5a4654");
    r(49, 227, 32, 3, "#bfeeff");
    r(49, 243, 32, 4, "#e6cf98");
    r(53, 236, 2, 8, "#4f9a57");
    r(74, 234, 2, 10, "#4f9a57");
    for (let i = 0; i < 2; i++) {
      const x = 65 + Math.sin(s * (0.7 + i * 0.3) + i * 2) * 11,
        way = Math.cos(s * (0.7 + i * 0.3) + i * 2) > 0 ? 1 : -1;
      oval(x, 234 + i * 5, 2, 1, i ? "#ffd06a" : "#ff8f4d");
      r(x - way * 4, 233 + i * 5, 2, 3, i ? "#ffd06a" : "#ff8f4d");
    }
    r(58 + (s % 2), 242 - ((s * 7) % 12), 1, 1, "#ffffff");
  }
  if (has(6)) {
    oval(-34, 258, 17, 9, ink);
    oval(-34, 257, 16, 9, "#d9684f");
    oval(-36, 253, 11, 5, "#f08f72");
    r(-35, 249, 1, 14, "#a8483a");
  }
  if (has(2)) {
    oval(36, 262, 17, 7, "#7a4b3a");
    oval(36, 260, 15, 5, "#f0c9a0");
    cat(36, 261, s, 1, "nap");
  }
  person(kx, ky, "#633538", aprons[save.apron][2], moving ? Math.sign(Math.sin(s * 12)) : 0, true, aprons[save.apron][3]);
}
