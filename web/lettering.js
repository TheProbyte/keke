// Hand-set five-column bitmap lettering. Rows are masks, top to bottom.
const type = {
  C: [14, 17, 16, 16, 16, 17, 14],
  D: [30, 17, 17, 17, 17, 17, 30],
  K: [17, 18, 20, 24, 20, 18, 17],
  E: [31, 16, 16, 30, 16, 16, 31],
  S: [15, 16, 16, 14, 1, 1, 30],
  O: [14, 17, 17, 17, 17, 17, 14],
  R: [30, 17, 17, 30, 20, 18, 17],
  I: [7, 2, 2, 2, 2, 2, 7],
  G: [14, 17, 16, 23, 17, 17, 14],
  N: [17, 25, 25, 21, 19, 19, 17],
  M: [17, 27, 21, 21, 17, 17, 17],
  U: [17, 17, 17, 17, 17, 17, 14],
  "’": [3, 3, 1, 2, 0, 0, 0],
  " ": [0],
  e: [0, 0, 14, 17, 31, 16, 15],
  k: [8, 8, 9, 10, 12, 10, 9],
  s: [0, 0, 7, 8, 6, 1, 14],
  r: [0, 0, 11, 12, 8, 8, 8],
  i: [1, 0, 1, 1, 1, 1, 1],
  g: [0, 0, 15, 17, 17, 15, 1, 14],
  n: [0, 0, 30, 17, 17, 17, 17],
  o: [0, 0, 14, 17, 17, 17, 14],
  m: [0, 0, 26, 21, 21, 21, 21],
  P: [30, 17, 17, 30, 16, 16, 16],
  l: [3, 1, 1, 1, 1, 1, 1],
  a: [0, 0, 14, 1, 15, 17, 15],
  y: [0, 0, 17, 17, 17, 15, 1, 14],
  u: [0, 0, 17, 17, 17, 17, 15],
  p: [0, 0, 30, 17, 17, 30, 16, 16],
  c: [0, 0, 7, 8, 8, 8, 7],
  b: [16, 16, 30, 17, 17, 17, 30],
  d: [1, 1, 15, 17, 17, 17, 15],
  f: [3, 4, 14, 4, 4, 4, 4],
  h: [16, 16, 30, 17, 17, 17, 17],
  j: [1, 0, 1, 1, 1, 1, 5, 2],
  q: [0, 0, 15, 17, 17, 15, 1, 1],
  t: [4, 4, 14, 4, 4, 4, 3],
  v: [0, 0, 17, 17, 17, 10, 4],
  w: [0, 0, 17, 17, 21, 21, 10],
  x: [0, 0, 17, 10, 4, 10, 17],
  z: [0, 0, 31, 2, 4, 8, 31],
  "&": [12, 18, 20, 8, 21, 18, 13],
  "(": [1, 2, 2, 2, 2, 2, 1],
  ")": [2, 1, 1, 1, 1, 1, 2],
  "“": [5, 5, 0, 0, 0, 0, 0],
  "”": [5, 5, 0, 0, 0, 0, 0],
  "♥": [0, 10, 31, 31, 14, 4, 0],
  "/": [1, 1, 2, 2, 2, 4, 4],
  ":": [0, 0, 1, 0, 0, 1, 0],
  "%": [25, 26, 2, 4, 8, 11, 19],
  1: [2, 6, 2, 2, 2, 2, 7],
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  F: [31, 16, 16, 30, 16, 16, 16],
  H: [17, 17, 17, 31, 17, 17, 17],
  J: [7, 2, 2, 2, 2, 18, 12],
  L: [16, 16, 16, 16, 16, 16, 31],
  Q: [14, 17, 17, 17, 21, 18, 13],
  T: [31, 4, 4, 4, 4, 4, 4],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 27, 17],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 19, 21, 25, 17, 14],
  2: [14, 17, 1, 6, 8, 16, 31],
  3: [30, 1, 1, 14, 1, 1, 30],
  4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 30, 1, 1, 17, 14],
  6: [14, 16, 16, 30, 17, 17, 14],
  7: [31, 1, 2, 4, 4, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 1, 14],
  $: [4, 15, 20, 14, 5, 30, 4],
  "+": [0, 4, 4, 31, 4, 4, 0],
  "-": [0, 0, 0, 7, 0, 0, 0],
  ".": [0, 0, 0, 0, 0, 0, 1],
  ",": [0, 0, 0, 0, 0, 1, 1, 2],
  "!": [1, 1, 1, 1, 1, 0, 1],
  "?": [14, 17, 1, 6, 4, 0, 4],
  "×": [0, 0, 17, 10, 4, 10, 17],
};
function letters(text) {
  let pixels = [],
    w = 0;
  for (let ch of text) {
    let rows = type[ch] || type[ch.toUpperCase()] || type[" "],
      width = Math.max(1, Math.max(...rows).toString(2).length);
    rows.forEach((row, y) => {
      for (let j = 0; j < width; j++)
        if (row & (1 << (width - j - 1))) pixels.push([w + j, y]);
    });
    w += ch === " " ? 5 : width + 1;
  }
  return { pixels, width: w - 1 };
}
function lettering(text, x, y, color, shadow) {
  let { pixels, width } = letters(text);
  let left = x - Math.floor(width / 2);
  if (shadow) for (let [a, b] of pixels) r(left + a, y + b + 1, 1, 1, shadow);
  for (let [a, b] of pixels) r(left + a, y + b, 1, 1, color);
}
function wordmark(text, unit, outline = false) {
  let { pixels, width } = letters(text);
  let path = pixels.map(([x, y]) => "M" + x + " " + y + "h1v1h-1Z").join("");
  let stroke = outline
    ? '<path d="' +
      path +
      '" transform="translate(0 .65)" stroke="#432339" stroke-width="1.3"/><path d="' +
      path +
      '" stroke="#432339" stroke-width="1.1"/><path d="' +
      path +
      '" transform="translate(0 .5)" fill="#bc5044" stroke="#bc5044" stroke-width=".2"/>'
    : "";
  return (
    '<svg class="word" aria-hidden="true" shape-rendering="crispEdges" style="width:' +
    (width + 2) * unit +
    "px;height:" +
    11 * unit +
    'px" viewBox="-1 -1 ' +
    (width + 2) +
    ' 11">' +
    stroke +
    '<path fill="currentColor" d="' +
    path +
    '"/></svg>'
  );
}
function logo() {
  const unit = Math.max(
    2,
    Math.floor(
      Math.min(innerWidth / 45, innerHeight / 130) * devicePixelRatio,
    ) / devicePixelRatio,
  );
  $("#brand").innerHTML =
    wordmark("Origin", unit * 1.5, true);
}
