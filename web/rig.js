// The sprite maker. Characters, machines and foliage are built from rounded
// parts, lit from the upper left, then snapped to a few hand-tuned shades and
// outlined, so every pose of every sprite shares one light and one line.
function toHsl(hex) {
  const n = parseInt(hex.slice(1, 7), 16),
    [R, G, B] = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255],
    max = Math.max(R, G, B),
    d = max - Math.min(R, G, B),
    l = max - d / 2;
  const h = !d ? 0 : max === R ? ((G - B) / d + 6) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
}
function fromHsl(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(1, s));
  l = Math.max(0, Math.min(1, l));
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return (255 << 24) | (f(4) << 16) | (f(8) << 8) | f(0);
}
const css = (n) => "#" + [n & 255, (n >> 8) & 255, (n >> 16) & 255].map((v) => v.toString(16).padStart(2, "0")).join("");
// Shadows lean violet and highlights lean gold, never just darker or lighter.
const lean = (h, to, by) => {
  const d = ((to - h + 540) % 360) - 180;
  return h + Math.sign(d) * Math.min(Math.abs(d), by);
};
const rampCache = new Map();
function ramp(hex) {
  let set = rampCache.get(hex);
  if (!set) {
    const [h, s, l] = toHsl(hex),
      // Skin and pale oranges go blotchy if their shadows stay saturated.
      warm = h > 8 && h < 45 && l > 0.42,
      pale = l > 0.72 ? 0.5 : 1;
    set = [
      fromHsl(lean(h, 320, 26), s * 0.72 + 0.06, Math.min(0.27, l * 0.36 + 0.035)),
      fromHsl(lean(h, 300, warm ? 14 : 20), s * (warm ? 0.52 : 0.78 * pale), l * (warm ? 0.66 : 0.6)),
      fromHsl(lean(h, 320, warm ? 6 : 9), s * (warm ? 0.66 : 0.9 * pale), l * (warm ? 0.86 : 0.81)),
      fromHsl(h, s, l),
      fromHsl(lean(h, 52, 9), Math.min(1, s * 1.05), l + (1 - l) * 0.38),
      fromHsl(lean(h, 52, 14), s, l + (1 - l) * 0.72),
    ];
    rampCache.set(hex, set);
  }
  return set;
}
const shade = (hex, i) => css(ramp(hex)[i]);

// Collects parts back to front, then renders them in one go.
class Model {
  constructor() {
    this.parts = [];
    this.group = 1;
    this.dx = this.dy = 0;
  }
  // Parts in one group melt together; a new group gets a soft edge.
  next() {
    this.group++;
    return this;
  }
  ball(x, y, rx, ry, color, o = {}) {
    this.parts.push({ kind: 0, x: x + this.dx, y: y + this.dy, rx, ry, color, group: this.group, tilt: 0, ...o });
    return this;
  }
  limb(x, y, a, X, Y, b, color, o = {}) {
    this.parts.push({ kind: 1, x: x + this.dx, y: y + this.dy, X: X + this.dx, Y: Y + this.dy, a, b, color, group: this.group, ...o });
    return this;
  }
  // A box with soft corners. round: how much the light rolls around it.
  slab(x, y, w, h, color, o = {}) {
    this.parts.push({ kind: 2, x: x + this.dx, y: y + this.dy, w, h, color, group: this.group, corner: 1, round: 0.5, ...o });
    return this;
  }
  dot(x, y, w, h, color, on) {
    this.parts.push({ kind: 3, x: Math.round(x + this.dx), y: Math.round(y + this.dy), w, h, color, on });
    return this;
  }
  // Everything so far, at another size. Redrawn from its shapes, so it stays crisp.
  resize(k) {
    for (const p of this.parts) {
      for (const key of ["x", "y", "X", "Y", "rx", "ry", "a", "b", "floor", "east", "west"]) if (typeof p[key] === "number") p[key] *= k;
      if (p.kind === 3) Object.assign(p, { x: Math.round(p.x), y: Math.round(p.y), w: Math.max(1, Math.round(p.w * k)), h: Math.max(1, Math.round(p.h * k)) });
      else if (p.kind === 2) Object.assign(p, { w: Math.max(1.6, p.w * k), h: Math.max(1.6, p.h * k) });
    }
    return this;
  }
  // Two joints between a fixed point and a hand or foot.
  reach(x, y, X, Y, len, bend, r1, r2, color, o) {
    const d = Math.max(0.01, Math.hypot(X - x, Y - y)),
      half = Math.min(d / 2, len - 0.01),
      out = Math.sqrt(Math.max(0, len * len - half * half)) * bend,
      mx = (x + X) / 2 - ((Y - y) / d) * out,
      my = (y + Y) / 2 + ((X - x) / d) * out;
    this.limb(x, y, r1, mx, my, (r1 + r2) / 2, color, o);
    return this.limb(mx, my, (r1 + r2) / 2, X, Y, r2, color, o);
  }
  render([left, top, w, h], { outline = true, grain = 0 } = {}) {
    const n = w * h,
      level = new Int8Array(n).fill(-1),
      owner = new Int16Array(n).fill(-1),
      raw = new Uint32Array(n),
      light = (nx, ny) => {
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)),
          v = nx * -0.42 + ny * -0.66 + nz * 0.62;
        return v > 0.93 ? 5 : v > 0.76 ? 4 : v > 0.3 ? 3 : v > -0.02 ? 2 : 1;
      };
    this.parts.forEach((p, id) => {
      let x0, x1, y0, y1;
      if (p.kind === 0) {
        const m = p.tilt ? Math.max(p.rx, p.ry) : 0;
        [x0, x1, y0, y1] = [p.x - (m || p.rx), p.x + (m || p.rx), p.y - (m || p.ry), p.y + (m || p.ry)];
      } else if (p.kind === 1) {
        const m = Math.max(p.a, p.b);
        [x0, x1, y0, y1] = [Math.min(p.x, p.X) - m, Math.max(p.x, p.X) + m, Math.min(p.y, p.Y) - m, Math.max(p.y, p.Y) + m];
      } else [x0, x1, y0, y1] = [p.x, p.x + p.w - 1, p.y, p.y + p.h - 1];
      const cos = Math.cos(p.tilt || 0),
        sin = Math.sin(p.tilt || 0);
      for (let py = Math.max(0, Math.floor(y0 - top)); py <= Math.min(h - 1, Math.ceil(y1 - top)); py++)
        for (let px = Math.max(0, Math.floor(x0 - left)); px <= Math.min(w - 1, Math.ceil(x1 - left)); px++) {
          const x = px + left,
            y = py + top,
            i = py * w + px;
          let nx, ny;
          if (p.kind === 0) {
            const dx = x - p.x,
              dy = y - p.y;
            nx = (dx * cos + dy * sin) / p.rx;
            ny = (dy * cos - dx * sin) / p.ry;
            if (nx * nx + ny * ny > 1) continue;
            if (p.tilt) [nx, ny] = [nx * cos - ny * sin, ny * cos + nx * sin];
          } else if (p.kind === 1) {
            const vx = p.X - p.x,
              vy = p.Y - p.y,
              k = Math.max(0, Math.min(1, ((x - p.x) * vx + (y - p.y) * vy) / (vx * vx + vy * vy || 1))),
              m = p.a + (p.b - p.a) * k;
            nx = (x - p.x - vx * k) / m;
            ny = (y - p.y - vy * k) / m;
            if (nx * nx + ny * ny > 1) continue;
          } else {
            if (x < x0 || x > x1 || y < y0 || y > y1) continue;
            if (p.kind === 3) {
              // Patterns printed on cloth stay on the cloth.
              if (p.on && (level[i] < 0 || this.parts[owner[i]]?.color !== p.on)) continue;
              raw[i] = p.color;
              level[i] = Math.max(0, level[i]);
              continue;
            }
            const ex = Math.min(x - x0, x1 - x),
              ey = Math.min(y - y0, y1 - y);
            if (ex + ey < p.corner) continue;
            nx = (((x - x0) / Math.max(1, x1 - x0)) * 2 - 1) * p.round;
            ny = (((y - y0) / Math.max(1, y1 - y0)) * 2 - 1) * p.round * 0.8;
          }
          // Parts can be cut off: a hem, or the parting in two-tone hair.
          if (y > p.floor || x > p.east || x < p.west) continue;
          if (p.soft) (nx *= p.soft), (ny *= p.soft);
          let v = p.level ?? light(nx, ny);
          if (!p.gloss && v === 5) v = 4;
          if (grain && Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 < grain) v = Math.max(1, Math.min(5, v + (((x * 7 + y * 3) & 1) ? 1 : -1)));
          if (p.weave) v = Math.max(1, Math.min(5, v + weave(p, x, y)));
          level[i] = v;
          owner[i] = id;
          raw[i] = 0;
        }
    });
    const img = document.createElement("canvas");
    img.width = w;
    img.height = h;
    const g = img.getContext("2d"),
      data = g.createImageData(w, h),
      out = new Uint32Array(data.data.buffer);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x,
          near = [y ? i - w : -1, x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y < h - 1 ? i + w : -1];
        if (level[i] < 0) {
          if (!outline) continue;
          for (const k of near) if (k >= 0 && owner[k] >= 0) {
            out[i] = ramp(this.parts[owner[k]].color)[0];
            break;
          }
          continue;
        }
        if (raw[i]) {
          out[i] = raw[i];
          continue;
        }
        const me = this.parts[owner[i]];
        let v = level[i];
        near.forEach((k, side) => {
          const it = k >= 0 && owner[k] >= 0 && this.parts[owner[k]];
          if (it && it.group > me.group) v = Math.min(v, side === 0 ? 1 : 2);
        });
        out[i] = ramp(me.color)[v];
      }
    g.putImageData(data, 0, 0);
    return img;
  }
}
// Cloth. Each kind darkens a few threads, and creases follow the way it swings.
const weaves = {
  knit: (x, y) => (y & 1 ? 0 : (x + (y >> 1)) % 3 === 0),
  denim: (x, y) => (x + y) % 4 === 0 && y % 2 === 0,
  plaid: (x, y) => x % 4 === 0 || y % 4 === 0,
  wool: (x, y) => (x + (y % 6 < 3 ? y : 6 - y)) % 5 === 0,
  jersey: () => false,
};
function weave(p, x, y) {
  // Threads belong to the cloth, not the screen: they go where the sleeve goes.
  const X = Math.round(x) - Math.round(p.X === undefined ? p.x : (p.x + p.X) / 2) + 60,
    Y = Math.round(y) - Math.round(p.Y === undefined ? p.y : (p.y + p.Y) / 2) + 120;
  if (weaves[p.weave](X, Y)) return -1;
  if (!p.crease) return 0;
  const { at, lean: way, mid = 0, wide = 3 } = p.crease;
  for (const [k, row] of at.entries()) {
    const dx = x - mid - way * (k ? -2 : 2);
    if (Math.abs(dx) <= wide && Math.round(y - row - dx * 0.45 * (way || (k ? -0.6 : 0.6))) === 0) return -1;
  }
  return 0;
}
const solid = (hex) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
};
// Render once, keep for good. Returns the canvas; stamp() draws it.
const models = new Map();
// Live things stand in the same light as the painted scene behind them. Each
// picture gets a shaded copy, made once.
const shades = { night: "#9b93d8", dusk: "#ffdcc8", lantern: "#e6cfe0", inside: "#dcc2d4", room: "#e2c7b0", roomDark: "#7f7cb0" };
let shadeNow = "",
  shaded = new WeakMap();
function inShade(img) {
  const kind = shadeNow + edgeNow;
  if (!kind) return img;
  let set = shaded.get(img);
  if (!set) shaded.set(img, (set = {}));
  if (!set[kind]) {
    const copy = (set[kind] = document.createElement("canvas"));
    copy.width = img.width;
    copy.height = img.height;
    const g = copy.getContext("2d");
    g.drawImage(img, 0, 0);
    if (shadeNow) {
      g.globalCompositeOperation = "multiply";
      g.fillStyle = shades[shadeNow];
      g.fillRect(0, 0, img.width, img.height);
      g.globalCompositeOperation = "destination-in";
      g.drawImage(img, 0, 0);
      g.globalCompositeOperation = "source-over";
    }
    if (edgeNow) paintEdge(g, img);
  }
  return set[kind];
}
// feet: how far the soles lag behind, so a planted foot stays where it was put down.
function stamp(id, x, y, area, build, options, feet = 0) {
  area = area.map((v, i) => (i < 2 ? Math.floor(v) : Math.ceil(v)));
  let img = models.get(id);
  if (!img) {
    // Forget the oldest few, never everything at once.
    if (models.size > 1800) for (const old of [...models.keys()].slice(0, 150)) models.delete(old);
    const m = new Model();
    build(m);
    models.set(id, (img = m.render(area, options)));
  }
  img = inShade(img);
  if (mirrorNow) return reflect(img, x, y, area, feet);
  if (!feet) return void c.drawImage(img, snap(x) + area[0], snap(y) + area[1]);
  const cut = -area[1] - 5;
  c.drawImage(img, 0, 0, area[2], cut, snap(x) + area[0], snap(y) + area[1], area[2], cut);
  c.drawImage(img, 0, cut, area[2], area[3] - cut, snap(x) + area[0] + feet, snap(y) + area[1] + cut, area[2], area[3] - cut);
}
