// The Origin pop-up stall, viewed from the footpath.
function scenery() {
  seed = 942;
  const L = Math.ceil(W / 2),
    night = save.night;
  const metal = "#363847",
    slate = "#58606b",
    white = "#fffefa";
  const sky = c.createLinearGradient(0, 0, 0, 100);
  sky.addColorStop(0, night ? "#202051" : "#5bacee");
  sky.addColorStop(1, night ? "#bb7290" : "#cbefff");
  r(-L, 0, W + 1, H, sky);
  if (night) {
    for (let i = 0; i < W * 0.38; i++)
      r(rand() * W - L, rand() * 75, 1, 1, cream);
    oval(54, 31, 10, 10, cream);
    glow(54, 31, 24, "#ffe2b257");
  } else {
    cloud(-76, 46, 8);
    cloud(26, 32, 5);
    cloud(-10, 65, 9);
  }
  // Two recessed shopfronts, cedar door and steel pergola.
  r(-L, 66, W + 1, 118, "#ccc4b2");
  r(-L, 62, W + 1, 7, metal);
  r(-L, 69, W + 1, 5, "#8c8785");
  r(-L, 105, W + 1, 79, "#374353");
  for (let x = -L; x < L; x += 38) {
    r(x, 106, 4, 78, "#252634");
    r(x + 4, 109, 33, 26, "#53636a");
    line(x + 8, 133, x + 22, 111, "#61727b", 2);
  }
  r(42, 66, L, 118, "#9b9790");
  r(45, 83, 19, 101, "#c9c1b3");
  r(64, 83, 4, 101, "#797579");
  r(68, 94, L, 90, metal);
  for (let i = 0; i < 24; i++)
    r(72, 98 + i * 3, L, 3, pick(["#875643", "#634239", "#714536"]));
  r(76, 132, 2, 25, "#dbb782");
  for (let x = 77; x < L + 50; x += 12) {
    line(x, 54, x - 23, 83, metal, 5);
    line(x, 54, x - 23, 83, slate, 2);
  }
  r(51, 80, L, 5, metal);
  r(51, 80, L, 1, "#99a4a1");
  // Sunlit street trees
  for (let x = -L - 12; x < 20; x += 48) {
    line(x, 184, x - 2, 94, "#473739", 8);
    line(x, 161, x + 23, 104, "#483936", 5);
    line(x, 151, x - 26, 112, "#493839", 4);
    for (let j = 0; j < 18; j++) {
      let y = 126 - j * 4;
      leaves(
        x + rand() * 53 - 24,
        y,
        18,
        12,
        j < 9
          ? ["#213c40", "#264b44", "#356257", "#4c7860"]
          : ["#386152", "#518054", "#86ad4d", "#cadb68"],
      );
    }
  }
  // Concrete paving and perspective joints
  r(-L, 182, W + 1, H, "#e7cfaf");
  for (let y of [188, 208, 235, 273, 326, 398]) {
    r(-L, y, W + 1, 1, "#bea98d");
    r(-L, y + 1, W + 1, 1, "#fae3c5");
  }
  for (let x = -L - 100; x < L + 100; x += 54)
    line(x, 182, x * 2.5, H, "#c2ad99");
  for (let i = 0; i < W * 5; i++)
    r(
      rand() * W - L,
      183 + rand() * (H - 183),
      rand() * 3,
      1,
      pick(["#f3e1bc", "#d6bfaa"]),
    );
  for (let x = 55; x < L + 100; x += 12)
    line(x, 184, x + 76, 275, "#47516455", 6);
  for (let y of [190, 222, 257]) r(57 + (y - 184) * 0.8, y, L, 4, "#41506136");
  for (let i = 0; i < 440; i++) {
    let x = rand() * W - L,
      y = 186 + rand() * (H - 186);
    if (x < -63 + Math.sin(y * 0.1) * 12 || Math.abs(x) > L - 16)
      oval(x, y, Math.floor(rand() * 11) + 1, 2, "#47405b14");
  }
  for (let y = 0; y < 41; y++)
    r(-60 - y * 0.5, y + 181, 128 + y * 0.48, 1, "#3e425149");
  // Planted edges and falling leaves
  for (let side of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      let x = Math.max(85, L + 5 - i * 2);
      leaves(side * x, 265 + i * 12, 16, 9, green);
      for (let j = 0; j < 6; j++)
        flower(
          side * (x + rand() * 24 - 12),
          262 + i * 12 + rand() * 8,
          pick([sun, cream, pink]),
        );
    }
  }
  for (let i = 0; i < W * 0.32; i++)
    r(
      rand() * W - L,
      215 + rand() * 125,
      2,
      1,
      pick(["#e2ad70", "#f9e6ab", "#bbac67"]),
    );
  if (save.shop >= 2 || save.rank) {
    // Tensioned white canvas, piping and aluminium braces
    for (let x of [-51, 46, -70, 66]) {
      box(x, 105, 4, 106, "#b4bacc", slate);
      r(x + 1, 109, 1, 99, white);
      for (let y of [124, 167, 193]) r(x, y, 4, 2, slate);
      oval(x + 2, 210, 5, 2, metal);
    }
    for (let s of [-1, 1]) {
      for (let i = 0; i < 12; i++)
        r(s < 0 ? -68 + i * 2 : 0, 109 + i, 69 - i * 2, 1, "#a7aab1");
      line(0, 119, s * 66, 105, white, 2);
      line(s * 67, 108, s * 49, 125, "#ecede8", 2);
      line(0, 107, s * 43, 119, "#e5e5de", 2);
    }
    for (let i = 0; i <= 34; i++) {
      let w = Math.round(2 + 69 * (i / 34) ** 1.58);
      r(-w - 1, 65 + i, 2 * w + 3, 3, "#566375");
      r(-w, 65 + i, 2 * w + 1, 2, white);
      r(-w, 65 + i, w * 0.31, 2, "#e1e7ee");
      r(w * 0.28, 65 + i, w * 0.72, 2, "#e7edf6");
      r(w * 0.45, 65 + i, w * 0.37, 2, "#f5f7fa");
      for (let s of [-1, 1]) r(s * w * 0.63, 65 + i, 1, 2, "#d1d8e4");
    }
    box(-72, 98, 145, 13, "#fbfcfa", slate);
    r(-70, 99, 142, 2, white);
    r(-71, 107, 143, 3, "#d3d8df");
    r(-71, 108, 143, 1, canopy[save.rank]);
    lettering("KEKE’S ORIGIN", 0, 100, metal);
    if (save.rank)
      for (let j = 0; j < save.rank; j++)
        sprite(art.star, (j - (save.rank - 1) / 2) * 11 - 5, 87, {
          p: sun,
          l: wood,
        });
  } else {
    for (let x = -L; x < L; x += 20) leaves(x, 173, 12, 9, green);
  }
  if (save.shop >= 5) {
    // Printed menu behind the bar
    box(-15, 122, 66, 39, "#f6f1e3", metal);
    lettering("Origin", 2, 129, metal);
    for (let j = 0; j < 6; j++) {
      r(21, 126 + j * 3, 17 + (j % 3) * 2, 1, slate);
      r(44, 126 + j * 3, 4, 1, slate);
    }
    for (let x = -14; x < 34; x += 6) oval(x, 123, 4, 1, green[1]);
  }
  if (save.shop >= 6) {
    // Stone veneer on two separate mobile counters
    for (let x of [-55, 1]) {
      for (let dx of [3, 45]) box(x + dx, 195, 6, 7, metal);
      box(x, 166, 54, 32, slate, metal);
      for (let j = 0; j < 9; j++) {
        let left = x + 1;
        while (left < x + 53) {
          const size = Math.min(x + 53 - left, Math.floor(5 + rand() * 14));
          r(
            left,
            169 + j * 3,
            size,
            3,
            pick(["#9f9791", "#888586", "#b5ada3", "#aba49c"]),
          );
          r(left, 169 + j * 3, size - 1, 1, "#c8c2af");
          r(left, 171 + j * 3, size, 1, "#736c6a");
          left += size;
        }
      }
      box(x - 2, 163, 58, 6, "#834833", ink);
      r(x - 1, 164, 56, 1, "#f3ad69");
    }
  } else {
    let width = save.shop >= 3 ? 57 : 37;
    if (save.shop < 3 && (save.staff || save.side.includes(7)))
      box(-58, 163, 24, 6, wood);
    if (save.shop >= 3) box(-2, 192, 4, 9, wood);
    for (let x of [-width + 3, width - 8]) box(x, 184, 6, 18, wood);
    box(-width, 165, width * 2, 28, wood);
    for (let i = 0; i < 4; i++) {
      r(1 - width, 166 + i * 6, width * 2 - 2, 5, "#c88550");
      r(1 - width, 166 + i * 6, width * 2 - 2, 1, "#ffc882");
    }
    box(-width - 2, 163, width * 2 + 4, 6, "#ad5b33");
    r(-width, 164, width * 2, 1, sun);
  }
  if (save.shop >= 3 && save.shop < 6) r(-1, 169, 3, 24, "#714536");
  if (save.shop >= 4) {
    for (let side of [-1, 1]) {
      box(63 * side - 6, 188, 12, 12, "#ce7046");
      garland(63 * side, 184, 24);
    }
  }
  box(-17, 176, 35, 13, "#34343d", "#e8ce9e");
  lettering("Origin", 0, 179, cream);
  if (save.shop >= 7) {
    // A bean shelf comes with the grinders, above the main machine.
    box(-45, 129, 29, 4, wood);
    for (let i = 0; i < 3; i++) {
      const x = -44 + i * 9;
      box(x, 119, 8, 11, [sun, cream, "#8fcabe"][i]);
      r(x, 119, 8, 2, ink);
      oval(x + 4, 125, 2, 2, wood);
      r(x + 4, 124, 1, 3, sun);
    }
  }
  if (save.shop >= 10) {
    // White freestanding poster and dark brochure pockets
    box(70, 132, 18, 66, "#f5f1eb", slate);
    box(71, 135, 16, 26, "#3b414e");
    sprite(cup, 74, 144);
    for (let x of [72, 79]) box(x, 165, 7, 9, metal);
    r(68, 197, 22, 3, "#eae3db");
  }
  if (save.shop >= 9) {
    // A-frame sign and low queue rails leave the serving lane open.
    for (let s of [-1, 1]) {
      const x = s * 35;
      for (let i = 0; i < 28; i++)
        r(x + s * i, 187 + Math.sin(i / 9) * 3, 2, 2, metal);
      for (let a of [x, s * 62]) {
        oval(a, 216, 7, 2, "#343242");
        r(a - 1, 184, 3, 32, metal);
        r(a - 1, 185, 1, 28, "#656777");
        oval(a, 184, 2, 2, "#282733");
      }
    }
  }
  if (save.shop >= 1) {
    line(-59, 200, -68, 236, metal, 2);
    line(-42, 200, -34, 236, metal, 2);
    box(-62, 201, 23, 29, "#ffb749", ink);
    r(-60, 203, 19, 2, "#ffe792");
    sprite(cup, -60, 208, { w: cream }, 2);
  }
  // Greenery and the edge of the pergola shadow.
  for (let side of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const x = side * (L + rand() * 10 - 3);
      leaves(x, 270 + i * 12, 12, 7, green);
      for (let j = 0; j < 4; j++)
        flower(
          x + rand() * 15 - 8,
          270 + i * 12 + rand() * 6,
          pick([cream, pink, sun]),
        );
    }
  }
  if (save.shop >= 5)
    for (let i = 0; i < 9; i++) {
      const x = -16 + i * 4;
      oval(x, 122, 3, 2, pick(green));
      r(x, 122, 1, rand() * 5, green[1]);
    }
  // Flood light and evening lamps
  r(39, 46, 2, 17, slate);
  box(33, 41, 14, 8, night ? cream : "#b6b7ad", metal);
  if (save.shop >= 11)
    for (let x of [-60, 60]) {
      line(x - 6, 111, x, 134, ink);
      line(x + 6, 111, x, 134, ink);
      box(x - 6, 132, 12, 8, wood);
      garland(x, 131, 32);
    }
  if (save.shop >= 12)
    for (let i = 0; i < 13; i++) {
      const x = i * 10 - 60,
        y = 111 + Math.round(Math.cos(x * 0.1) * 2);
      for (let j = 0; j < 9; j++)
        r(x - 4 + j / 2, y + j, 9 - j, 1, [sun, pink, "#85c8ba"][i % 3]);
    }
  if (save.shop >= 8)
    for (let x = -60; x <= 60; x += 15) {
      r(x, 110, 1, 6, ink);
      oval(x, 117, 2, 3, "#fa9c38");
      oval(x, 117, 1, 2, cream);
    }
  if (night) {
    r(-L, 0, W + 1, H, "#211a5888");
    glow(40, 46, 29, "#ffe3988a");
    if (save.shop >= 8)
      for (let x = -60; x <= 60; x += 15) {
        r(x, 110, 1, 5, ink);
        oval(x, 115, 2, 2, cream);
        glow(x, 115, 16, "#ffc957a0");
      }
    glow(0, 158, 75, "#ffac4252");
    if (save.shop >= 2 || save.rank) {
      r(-71, 99, 143, 9, "#e9dfcd");
      lettering("KEKE’S ORIGIN", 0, 100, "#342632");
    }
    lettering("Origin", 0, 179, cream);
  }
}
function grinder(x) {
  box(x - 5, 142, 11, 22, "#39373f");
  box(x - 6, 135, 13, 10, "#a5b7bc");
  r(x - 5, 139, 11, 4, "#653a2c");
  r(x - 4, 136, 2, 5, "#fff9db");
  r(x - 6, 134, 13, 2, "#2c2534");
  r(x - 3, 147, 7, 4, "#98c2c7");
  r(x - 2, 153, 5, 6, ink);
  r(x - 3, 160, 7, 2, "#a6a8ad");
}
