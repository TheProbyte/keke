// The sixteen machines that are only found on the road, two for every stop. Each stands on
// y = 0, about 34 wide and 42 tall at most. f runs from 0 to 7 while it works.
const glassy = "#d5edf0", brassy = "#d9a24e", darkWood = "#6b4a3c";
const wave8 = (f, by = 0) => Math.sin(((f + by) / 8) * tau);
const roadArt = [
  // Acorn Grinder: the cap goes round with the crank
  (m, f) => {
    m.slab(-11, -9, 23, 9, "#a8683f", { corner: 1, gloss: 1 }).dot(-6, -6, 13, 1, solid("#7a4531")).dot(-1, -5, 3, 2, solid("#ffd98a"));
    m.next().ball(0, -19, 10.5, 12, "#c98a4a", { gloss: 1, floor: -8 }).dot(-5, -23, 1, 8, solid("#e8b878")).dot(3, -20, 1, 8, solid("#a8683f"));
    m.next().ball(0, -28, 12.4, 6.4, "#7a5236", { floor: -25 }).slab(-12, -27, 25, 3, "#7a5236", { corner: 1 });
    for (let i = -10; i < 11; i += 4) m.dot(i + (f & 1), -31 + Math.abs(i) * 0.22, 2, 1, solid("#a87a52")).dot(i + 2 - (f & 1), -28, 2, 1, solid("#a87a52"));
    const a = (f / 8) * tau;
    m.next().limb(0, -33, 1.2, 0, -37, 1.2, brassy, { gloss: 1 }).limb(0, -37, 1, Math.cos(a) * 11, -37 + Math.sin(a) * 2, 1, brassy).ball(Math.cos(a) * 11, -39 + Math.sin(a) * 2, 2, 2.4, "#d8694f", { gloss: 1 });
    m.next().slab(12, -5, 7, 5, "#fff6e6", { corner: 1 });
  },
  // Mushroom Percolator: coffee bubbles up the stem
  (m, f) => {
    m.slab(-9, -3, 19, 3, darkWood, { corner: 1 }).next().slab(-6, -20, 13, 18, glassy, { corner: 2, gloss: 1, round: 0.9 }).next().slab(-5, -13, 11, 10, "#7a4531", { corner: 1, round: 0.9 });
    for (let i = 0; i < 4; i++) m.dot(-3 + ((i * 5) % 8), -5 - ((f + i * 3) % 8), 1, 1, solid("#d9a06c"));
    m.next().limb(6, -15, 1.3, 11, -13, 1.3, inkTone).limb(11, -13, 1.3, 7, -6, 1.3, inkTone);
    const puff = wave8(f) * 0.6;
    m.next().ball(0, -23, 15.4, 3, "#ffe9d0").next().ball(0, -23, 16 + puff, 12.5 - puff, "#d9483c", { floor: -23, gloss: 1 });
    for (const [x, y, w] of [[-9, -28, 4], [0, -33, 5], [7, -27, 4], [-3, -26, 2], [12, -25, 2]]) m.next().ball(x, y, w / 2, w * 0.42, "#fff4e4");
  },
  // Milkshake Mixer: mint, with a steel cup that shivers
  (m, f) => {
    m.slab(-12, -4, 24, 4, "#8fd0b8", { corner: 2, gloss: 1 }).next().slab(-11, -34, 7, 31, "#8fd0b8", { corner: 2, gloss: 1 }).next().slab(-12, -39, 22, 11, "#a4e0c8", { corner: 4, gloss: 1 }).dot(-9, -34, 5, 1, solid("#fffaf0")).dot(6, -35, 2, 2, solid(f & 1 ? "#ffe45e" : "#e4705c"));
    m.next().limb(4, -28, 1, 4, -20, 1, steelTone);
    const k = f & 1;
    m.next().slab(-1 + k, -21, 11, 17, steelTone, { corner: 1, gloss: 1, round: 0.9 }).next().ball(4 + k, -21, 5.4, 2.4, "#ffb8c8", { gloss: 1 }).ball(2 + k, -23, 2.4, 2, "#ffd0dc").ball(7 + k, -23, 2, 1.8, "#ffd0dc");
    m.next().ball(14, -7, 4, 6, "#ffd0dc", { gloss: 1 }).next().ball(14, -13, 3.6, 2.4, "#fffaf0").next().ball(14, -16, 1.6, 1.6, "#d8394a", { gloss: 1 });
  },
  // Soda Fountain: chrome, three taps and a dome of bubbles
  (m, f) => {
    m.slab(-14, -4, 29, 4, inkTone, { corner: 1 }).next().slab(-12, -27, 25, 24, "#d5584e", { corner: 2, gloss: 1 }).dot(-11, -22, 23, 1, solid("#fff4e4")).dot(-11, -20, 23, 1, solid("#fff4e4"));
    m.next().ball(0, -29, 11, 11, "#cdeefa", { floor: -27, gloss: 1 }).next().ball(0, -28, 9, 4, "#8a4f38", { floor: -27 });
    for (let i = 0; i < 6; i++) m.dot(-6 + ((i * 5) % 13), -30 - ((f + i * 3) % 8), 1, 1, solid("#ffffff"));
    m.next().slab(-13, -28, 27, 3, steelTone, { corner: 1, gloss: 1 }).next().ball(0, -41, 2, 2, brassy, { gloss: 1 });
    for (const [i, x] of [-8, 0, 8].entries()) {
      m.next().slab(x - 1, -17, 3, 6, steelTone, { gloss: 1 }).next().ball(x, -18, 2.2, 2.2, ["#ffd76a", "#8fd0b8", "#ffb3c6"][i], { gloss: 1 });
      if (f >> 1 === i) m.dot(x, -11, 1, 5, solid("#8a4f38"));
      m.next().slab(x - 2, -8, 5, 5, "#e6f6fb", { corner: 1 });
    }
  },
  // Bubble Brewer: one big glass ball on a branch of coral
  (m, f) => {
    for (const [x, X, y] of [[-3, -12, -13], [0, 0, -10], [3, 12, -13]]) m.limb(x, 0, 2.6, X, y, 1.8, "#ff8f7a");
    m.limb(-12, -13, 1.6, -15, -20, 1.2, "#ff8f7a").limb(12, -13, 1.6, 15, -21, 1.2, "#ff8f7a").next().ball(0, -22, 13, 13, "#bfeaf2", { gloss: 1 }).next().ball(0, -20, 10.6, 9.4, "#7a4531").next().ball(0, -26 + wave8(f) * 0.7, 9.6, 2, "#b9794e");
    for (let i = 0; i < 7; i++) {
      const k = (f + i * 3) % 8;
      m.next().ball(-6 + ((i * 5) % 13) + wave8(f, i), -14 - k * 1.9, 1.2 + (i % 3) * 0.5, 1.2 + (i % 3) * 0.5, "#e8d0b8", { gloss: 1 });
    }
    m.dot(-7, -30, 2, 4, glint).dot(-5, -32, 2, 1, glint).next().limb(8, -32, 1.3, 11, -40, 1.3, "#ffd76a", { gloss: 1 }).limb(11, -40, 1.3, 15, -39, 1.3, "#ffd76a");
  },
  // Pearl Tea Maker: a clam that opens to pour
  (m, f) => {
    const open = 4 + Math.round((wave8(f) + 1) * 1.5);
    m.slab(-9, -5, 19, 5, "#e8d6b0", { corner: 2 }).next().ball(0, -24 - open, 15, 10, "#f5a8bc", { floor: -20 - open, gloss: 1 });
    for (let i = -2; i < 3; i++) m.next().limb(i * 1.5, -21 - open, 1, i * 5.6, -31 - open + Math.abs(i) * 2, 1, "#ffd0dc");
    m.next().ball(0, -16, 15, 9, "#f08fa8", { west: -16 }).next().ball(0, -20, 13, 3, "#7a3f4f").next().ball(0, -21, 4.6, 4.6, "#fdf4f0", { gloss: 1 }).dot(-2, -23, 2, 1, glint);
    for (let i = -2; i < 3; i++) m.next().limb(i * 1.6, -9, 0.8, i * 5.6, -16 + Math.abs(i), 0.8, "#ffc4d2");
    m.next().slab(12, -13, 8, 13, "#e6f6fb", { corner: 1, gloss: 1 }).next().slab(13, -10, 6, 9, "#d9a27a", { corner: 0 });
    for (const [x, y] of [[13, -3], [15, -2], [17, -3], [14, -5], [17, -5]]) m.dot(x, y, 1, 1, solid("#4a2a2c"));
    if (f > 3) m.dot(15, -19, 1, 7, solid("#c98f68"));
  },
  // Wok Roaster: beans up in the air over a big flame
  (m, f) => {
    m.slab(-10, -9, 21, 9, "#5a5262", { corner: 1, gloss: 1 }).dot(-6, -6, 13, 4, solid("#2f2838"));
    for (let i = 0; i < 5; i++) m.next().limb(-8 + i * 4, -9, 1.8, -8 + i * 4 + wave8(f, i * 3), -13 - ((i * 3 + f) % 4), 0.7, i % 2 ? "#ffb23c" : "#f0672e");
    m.next().ball(0, -20, 16, 8, "#4a4452", { gloss: 1, floor: -13 }).next().ball(0, -21, 15, 2.6, "#7a7284").next().ball(0, -21, 12, 1.8, "#7a4531").next().limb(15, -21, 1.4, 21, -25, 1.4, "#c98350");
    for (let i = 0; i < 7; i++) {
      const k = ((f + i * 1.7) % 8) / 8, up = Math.sin(k * Math.PI);
      m.next().ball(-9 + i * 3, -22 - up * (10 + (i % 3) * 4), 1.6, 1.2, ["#9a5338", "#b9693e", "#7a4531"][i % 3], { tilt: f + i, gloss: 1 });
    }
  },
  // Sugar-Art Stand: a copper drum and animals on sticks
  (m, f) => {
    m.slab(-13, -10, 27, 10, "#c9483e", { corner: 1, gloss: 1 }).dot(-11, -6, 23, 1, solid("#ffd76a")).next().ball(-3, -13, 11, 4.4, brassy, { gloss: 1 }).next().ball(-3, -14, 8.6, 2.8, "#a8683f");
    const a = (f / 8) * tau;
    m.next().ball(-3 + Math.cos(a) * 4, -15 + Math.sin(a), 5, 3, "#ffc4d8", { soft: 0.7 }).ball(-3 - Math.cos(a) * 4, -16 - Math.sin(a), 4, 2.6, "#ffe0ea", { soft: 0.7 });
    for (const [x, y] of [[-9, -28], [3, -33], [12, -26]]) m.next().limb(x, -12, 0.6, x, y, 0.6, "#fff4e2");
    m.next().ball(-9, -30, 4, 3.4, "#ffb23c", { gloss: 1 }).ball(-9, -34, 2.6, 2.4, "#ffb23c").limb(-10, -35, 0.9, -11, -39, 0.8, "#ffb23c").limb(-8, -35, 0.9, -7, -39, 0.8, "#ffb23c");
    m.next().ball(2, -35, 5, 3.2, "#ff7a6a", { gloss: 1 }).limb(6, -35, 1, 9, -38, 1.6, "#ff7a6a").limb(6, -35, 1, 9, -32, 1.6, "#ff7a6a").dot(-1, -36, 1, 1, dark);
    m.next().ball(12, -28, 3, 3, "#f59ad0", { gloss: 1 }).ball(9, -28, 2, 2, "#f7b4dc").ball(15, -28, 2, 2, "#f7b4dc").ball(12, -31, 2, 2, "#f7b4dc").ball(12, -25, 2, 2, "#f7b4dc");
  },
  // Turntable Brewer: the record is the filter
  (m, f) => {
    m.slab(-16, -8, 33, 8, "#b8743f", { corner: 1, gloss: 1 }).dot(-14, -5, 29, 1, solid("#8a5232")).next().ball(-2, -12, 13, 4.4, "#2f2a36", { gloss: 1 }).next().ball(-2, -13, 9, 2.8, "#453d4e").next().ball(-2, -13, 4, 1.5, "#e4705c");
    const a = (f / 8) * tau;
    m.dot(-2 + Math.cos(a) * 9, -13 + Math.sin(a) * 2.6, 2, 1, solid("#8a7f98")).dot(-2 - Math.cos(a) * 7, -13 - Math.sin(a) * 2, 2, 1, solid("#8a7f98"));
    m.next().limb(-2, -14, 0.8, -2, -20, 0.8, steelTone);
    for (let i = 0; i < 8; i++) m.slab(-9 + i * 0.7, -31 + i, 15 - i * 1.4, 1, "#fff6e6", { corner: 0, level: i < 2 ? 4 : 3 });
    m.next().ball(-2, -31, 6.6, 1.6, "#7a4531").dot(-2, -22, 1, 6, solid("#8a4f38"));
    m.next().limb(13, -9, 1.6, 13, -18, 1.2, steelTone, { gloss: 1 }).limb(13, -18, 1, 5, -15 + (f & 1) * 0.6, 1, steelTone).next().slab(3, -16 + (f & 1), 4, 3, "#e4705c", { corner: 0 });
  },
  // Amp Espresso: it goes to eleven
  (m, f) => {
    const beat = [2, 1, 0, 0, 2, 1, 0, 0][f];
    m.slab(-15, -25, 31, 25, "#3a3444", { corner: 1, gloss: 1 }).dot(-13, -23, 27, 21, solid("#57506a"));
    for (let y = -22; y < -3; y += 2) m.dot(-13 + (y % 4 ? 1 : 0), y, 27, 1, solid("#4a4458"));
    for (const x of [-6, 7]) m.next().ball(x, -11, 5.8, 5.8, "#2a2632", { gloss: 1 }).next().ball(x, -11, 3.6 + beat * 0.6, 3.6 + beat * 0.6, "#8a8296").next().ball(x, -11, 1.6, 1.6, "#d8694f");
    m.next().slab(-15, -33, 31, 9, "#d8a03c", { corner: 1, gloss: 1 });
    for (let i = 0; i < 5; i++) m.dot(-12 + i * 5, -30, 3, 3, solid("#3a3444")).dot(-11 + i * 5 + (i === f % 5 ? 1 : 0), -30, 1, 1, solid("#fff4d8"));
    m.dot(12, -30, 2, 3, solid(beat ? "#ff5a4a" : "#a8382e"));
    m.next().slab(-6, -39, 13, 6, steelTone, { corner: 1, gloss: 1 }).next().slab(-10, -41, 4, 8, "#fff6e6", { corner: 1 }).next().slab(8, -40, 6, 6, "#fff6e6", { corner: 1 });
  },
  // Sun Kettle: brews by daylight and smiles about it
  (m, f) => {
    m.ball(0, -3, 15, 3.6, "#cfd8e2", { gloss: 1 }).next().ball(0, -4, 11, 2, "#fff6c4").next();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * tau + (f / 8) * (tau / 10), far = 14 + (i + f) % 2 * 1.4;
      m.limb(Math.cos(a) * 9, -19 + Math.sin(a) * 9, 1.6, Math.cos(a) * far, -19 + Math.sin(a) * far, 0.8, "#ffb23c");
    }
    m.next().limb(9, -17, 2.4, 17, -25, 1.3, "#f2b134", { gloss: 1 }).next().ball(0, -19, 10.5, 10.5, "#ffcf4a", { gloss: 1 }).next().slab(-5, -31, 11, 3, "#e39a2c", { corner: 1 }).ball(0, -33, 1.8, 1.8, "#e39a2c", { gloss: 1 });
    const wink = f > 5;
    m.dot(-5, -21, 2, wink ? 1 : 2, solid("#7a4531")).dot(3, -21, 2, wink ? 1 : 2, solid("#7a4531")).dot(-7, -17, 2, 1, solid("#ff9a6a")).dot(5, -17, 2, 1, solid("#ff9a6a")).dot(-2, -16, 4, 1, solid("#7a4531")).dot(-3, -17, 1, 1, solid("#7a4531")).dot(2, -17, 1, 1, solid("#7a4531"));
  },
  // Honey Press: a hive with a screw on top
  (m, f) => {
    const down = Math.round((wave8(f) + 1) * 1.4);
    for (const x of [-13, 13]) m.limb(x, 0, 1.4, x, -36, 1.4, "#a8683f");
    m.next().slab(-15, -38, 31, 4, "#a8683f", { corner: 1, gloss: 1 }).next().limb(0, -40, 1.3, 0, -28 + down, 1.3, steelTone).limb(-6, -40 + down, 1, 6, -40 + down, 1, steelTone).next().slab(-8, -29 + down, 17, 3, "#7a4a30", { corner: 1 });
    for (const [y, w] of [[-24, 6], [-20, 9], [-16, 10.4], [-12, 10]]) m.next().ball(0, y + down * 0.4, w, 3.4, "#f0b83c", { gloss: 1 });
    m.next().ball(0, -13, 2.6, 2.4, "#5a3427").next().slab(-11, -8, 23, 3, "#8a5232", { corner: 1 });
    m.next().slab(-4, -6, 9, 6, "#e6f6fb", { corner: 1, gloss: 1 }).dot(-3, -4, 7, 3, solid("#f2a92c"));
    if (f % 4 < 3) m.dot(0, -10, 1, 5, solid("#ffc64a"));
    const a = (f / 8) * tau;
    m.dot(Math.cos(a) * 13, -24 + Math.sin(a * 2) * 6, 2, 1, solid("#ffd76a")).dot(Math.cos(a) * 13, -25 + Math.sin(a * 2) * 6, 1, 1, glint);
  },
  // Pillow Steamer: soft all the way through
  (m, f) => {
    const sigh = wave8(f) * 0.8;
    m.ball(0, -4, 17, 5 + sigh * 0.4, "#b9b0ea", { gloss: 0 }).dot(-13, -4, 2, 1, solid("#fff4ff")).dot(11, -4, 2, 1, solid("#fff4ff")).next().ball(1, -11 - sigh * 0.4, 14.6, 5 + sigh * 0.4, "#ffc8dc").next().ball(-1, -18 - sigh, 12.4, 5 + sigh * 0.4, "#c4e6f4");
    for (const x of [-8, -2, 4]) m.dot(x, -18 - sigh, 1, 1, glint).dot(x + 3, -11 - sigh * 0.4, 1, 1, glint);
    m.next().slab(-5, -31 - sigh, 11, 9, steelTone, { corner: 3, gloss: 1 }).next().limb(5, -28 - sigh, 1.4, 13, -32 - sigh, 1.1, steelTone);
    m.dot(-3, -28 - sigh, 2, 1, dark).dot(2, -28 - sigh, 2, 1, dark).dot(-1, -26 - sigh, 2, 1, solid("#ff9a99"));
    m.next().ball(0, -33 - sigh, 5, 2.4, "#8a78d0").limb(3, -34 - sigh, 2, 9, -38 - sigh, 0.9, "#8a78d0").ball(10, -38 - sigh, 1.8, 1.8, "#fff6e6");
  },
  // Dream Siphon: night above, morning below
  (m, f) => {
    m.slab(-10, -3, 21, 3, "#6a5aa8", { corner: 1 }).next().limb(10, -2, 1.2, 10, -38, 1.2, brassy, { gloss: 1 }).limb(10, -38, 1.1, 0, -41, 1, brassy).next().ball(-1, -11, 8, 8, "#d8d0fa", { gloss: 1 }).next().ball(-1, -9, 6.4, 5.4 - wave8(f) * 0.8, "#ff9ac0");
    m.next().slab(-2, -22, 3, 6, "#d8d0fa").next().ball(-1, -29, 9, 8.4, "#d8d0fa", { gloss: 1 }).next().ball(-1, -28, 7.4, 6.6, "#4a3f98");
    for (let i = 0; i < 6; i++) if ((i + (f >> 1)) % 3) m.dot(-6 + ((i * 7) % 11), -32 + ((i * 5) % 8), 1, 1, solid(i % 2 ? "#fff6b0" : "#ffffff"));
    m.next().ball(1, -29, 2.6, 2.6, "#fff0b0").dot(1, -31, 2, 2, solid("#4a3f98"));
    m.dot(-1, -21 + (f % 6), 1, 2, solid("#ffe0f0"));
  },
  // The First Drip, Reborn: the little box from the tent, in white and gold
  (m, f) => {
    m.slab(-13, -4, 27, 4, "#e6b64c", { corner: 1, gloss: 1 }).next().slab(-12, -32, 8, 28, "#fffaf0", { gloss: 1, corner: 1 }).next().slab(-12, -38, 26, 12, "#fffaf0", { corner: 3, gloss: 1 }).dot(-10, -28, 22, 1, solid("#f2bd3a")).dot(-10, -36, 22, 1, solid("#f2bd3a"));
    m.next().ball(4, -11, 8.4, 7.4, "#dff2f4", { gloss: 1 }).next().ball(4, -8.4, 7, 4.6, "#7a4531").next().slab(-1, -20, 10, 3, "#e6b64c", { gloss: 1 }).next().limb(11, -14, 1.2, 14, -8, 1.2, "#e6b64c");
    m.dot(3, -25, 6, 3, solid("#6b4a3c")).dot(4, -17 + (f % 4) * 2, 1, 2, solid("#8a4f38"));
    m.next().ball(-9, -33, 1.8, 1.8, "#ff6277").ball(-6, -33, 1.8, 1.8, "#ff6277").limb(-9, -32, 1.4, -7.5, -29.5, 0.6, "#ff6277").limb(-6, -32, 1.4, -7.5, -29.5, 0.6, "#ff6277");
    if (f < 4) m.dot(11, -40, 1, 3, glint).dot(10, -39, 3, 1, glint);
  },
  // The Giant Roaster: its chimney goes out through the roof
  (m, f) => {
    m.slab(7, -60, 7, 40, "#c9834e", { gloss: 1, round: 0.9, corner: 0 }).next().slab(-15, -4, 31, 4, inkTone, { corner: 1 }).next().slab(-15, -34, 31, 30, "#b8402f", { corner: 4, gloss: 1 }).next().slab(-16, -36, 33, 4, brassy, { corner: 1, gloss: 1 });
    m.next().ball(-1, -18, 11.4, 11.4, brassy, { gloss: 1 }).next().ball(-1, -18, 9, 9, "#4d2a22");
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7 + (f / 8) * tau, d = 2 + (i % 3) * 2.4;
      m.dot(-1.5 + Math.cos(a) * d, -18.5 + Math.sin(a) * d, 2, 2, solid(["#9a5338", "#c98a4f", "#b9693e"][i % 3]));
    }
    m.next();
    for (let i = 0; i < 7; i++) m.slab(-13 + i * 0.7, -44 + i, 14 - i * 1.4, 1, steelTone, { corner: 0, level: i < 2 ? 4 : 3 });
    m.dot(-14, -32, 3, 3, solid("#fff6e6")).dot(-13, -32, 1, 2, solid("#d8694f"));
  },
];
const roadArea = [-24, -62, 48, 66];
// It gets a stand of its own as it grows: copper, gold, then glass that glows.
const roadTier = (lv) => (lv >= 100 ? 4 : lv >= 50 ? 3 : lv >= 25 ? 2 : lv >= 10 ? 1 : 0);
function roadStand(m, tier) {
  if (!tier) return;
  const tone = ["", "#c9834e", "#f2bd3a", "#a9e6f4", "#d8b4ff"][tier];
  m.next().slab(-18, -1, 37, 3, tone, { corner: 1, gloss: 1 });
  if (tier > 1) for (const x of [-18, 18]) m.next().ball(x, -3, 2, 2.4, tone, { gloss: 1 });
  if (tier > 2) for (const x of [-18, 18]) m.dot(x, -6, 1, 2, glint).dot(x - 1, -5, 3, 1, glint);
}
const roadMachine = (art_, lv, x, y, f) => stamp(["road", art_, roadTier(lv), f].join(), x, y, roadArea, (m) => (roadArt[art_](m, f), roadStand(m, roadTier(lv))));
const roadPicture = (art_, lv = 1) => picture(["roadpic", art_, roadTier(lv)].join(), [-22, art_ === 15 ? -50 : -44, 44, art_ === 15 ? 53 : 47], (m) => (roadArt[art_](m, 0), roadStand(m, roadTier(lv))));
