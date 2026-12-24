/* exported icon, cover, sketch */
const copper = "#b55a2c",
  green = "#17604f",
  gold = "#c59139";
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const path = (d, stroke = copper, w = 2, fill = "none") =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="${fill}"/>`;
const circle = (x, y, r, c, w = 2, f = "none") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
const group = (x, y, s, body, rotate = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${s})">${body}</g>`;
const svg = (box, body, desc = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" stroke-linecap="round" stroke-linejoin="round" ${desc ? `role="img" aria-label="${desc}"` : 'aria-hidden="true"'}>${body}</svg>`;
function bead(x, y, s = 1, i = 0) {
  const shade = ["#287853", "#539841", "#0e685b", "#8fae34"][i % 4];
  return group(
    x,
    y,
    s,
    `<path fill="${shade}" d="M-2-5H2L5 0 2 5H-2L-5 0Z"/><path fill="#fff" opacity=".56" d="M-2-5H2L-1 0H-5Z"/><path fill="#002f29" opacity=".44" d="M-1 0H5L2 5Z"/><path fill="#efef93" opacity=".54" d="M2-5 5 0H2Z"/>`,
    ((i * 19) % 28) - 14,
  );
}
function hook() {
  return (
    path("M-13-22Q0-28 13-22V17Q0 23-13 17Z", "#71959c", 2, "#e9f6f8") +
    path("M-8-17V12", "#fff", 4) +
    path("M0 2V22C0 36 21 29 17 14", "#749397", 6) +
    path("M0 2V22C0 36 21 29 17 14", "white", 3)
  );
}
function cutters() {
  return (
    path("M-22 32L-6 0 -11-25 0-15 11-25 6 0 22 32", "#465d5a", 4, "#a9bfbe") +
    path("M-22 32L-7 7M22 32L7 7", green, 10) +
    circle(0, 0, 6, "#4c6961", 2, "#cddada")
  );
}
function ruler(w) {
  return (
    path(`M0 0H${w}V24H0Z`, "#af8032", 1.5, "#f2d592") +
    times(41, (i) =>
      path(`M${(i * w) / 40} 0v${i % 5 ? 6 : 13}`, "#8d6325", 1.2),
    )
  );
}
function icon(i) {
  let drawing;
  if (i === 0)
    drawing = circle(50, 40, 32, gold, 5) + circle(50, 40, 32, "#ffe6a7", 2);
  if (i === 1 || i === 2 || i === 4) {
    const thread = i === 4 ? "#a77946" : copper;
    drawing = group(
      49,
      42,
      1,
      times(
        11,
        (j) =>
          `<ellipse cx="0" cy="${j * 2 - 12}" rx="32" ry="19" fill="none" stroke="${j % 2 ? thread : i === 4 ? "#dec192" : "#e69158"}" stroke-width="${i === 2 ? 1.4 : 3}"/>`,
      ) + path("M22 24Q36 28 42 10", thread, 2),
      -20,
    );
  }
  if (i === 3)
    drawing = times(15, (j) =>
      bead(
        18 + (j % 5) * 16 + Math.sin(j) * 3,
        20 + Math.floor(j / 5) * 20 + Math.cos(j) * 4,
        1.7,
        j,
      ),
    );
  if (i === 5) drawing = group(48, 38, 1.28, hook(), 20);
  if (i === 6) drawing = group(51, 36, 1.1, cutters(), -30);
  if (i === 7) drawing = group(7, 55, 1, ruler(88), -35);
  return svg("0 0 100 80", drawing);
}
const shine = (x, y, s) =>
  group(
    x,
    y,
    s,
    path("M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12Z", gold, 0, "#daa445"),
  );
function tree(n) {
  // Coordinates are centered on the hoop.
  let art =
    circle(0, 0, 120, "#956033", 6) +
    circle(0, 0, 120, "#e5ac58", 4) +
    circle(0, 0, 120, "#ffecae", 1.3);
  const tips = [-108, -80, -36, 29, 72, 105];
  const ys = tips.map((x) => -Math.sqrt(120 ** 2 - x * x));
  if (n >= 12)
    art +=
      path("M-4-119Q-24-165 0-176Q23-165 4-119Z", "#ac7a45", 3) +
      path("M-8-124l16 5m-15 0 15-5", "#886032", 3);
  if (n === 13) art = group(0, -195, 0.68, hook()) + art;
  for (let j = 0; j < 6; j++) {
    const a = j - 2.5,
      x = tips[j],
      y = ys[j],
      rx = a * 11;
    art += group(
      rx,
      Math.sqrt(120 ** 2 - rx ** 2),
      1,
      path("M-3 4v-9m4 10V-5m4 9v-9", copper, 2.9),
      -a * 6,
    );
    let d = `M${rx} 116`;
    if (n === 7) d += `Q${rx * 1.6} 34 ${a * 22} -80`;
    else {
      d += `Q${a * 2 - 15} 98 ${a * 2} 71T${a * 2} 26Q${a * 3 - 7} 15 ${a * 3} 0`;
      if (n === 8) d += `l${a * 2} -99`;
      else d += `C${x * 0.27} -45 ${x * 0.74} ${y + 35} ${x} ${y}`;
    }
    art += path(d, "#914521", 3.9) + path(d, j % 2 ? "#dc8247" : "#f3ad6b", 2);
    if (n >= 10)
      art += group(
        x,
        y,
        1,
        path("M-4 5V-5M0 5V-5M4 5V-5", copper, 3),
        Math.asin(x / 120) * 57.3,
      );
  }
  if (n >= 11) {
    for (let j = 0; j < 6; j++) {
      let x = tips[j],
        y = ys[j],
        a = (j - 2.5) * 3;
      for (let k = 0; k < 3; k++) {
        let t = 0.91 - k * 0.18,
          u = 1 - t;
        let bx =
          u ** 3 * a +
          3 * u * u * t * x * 0.27 +
          3 * u * t * t * x * 0.74 +
          t ** 3 * x;
        let by = -135 * u * u * t + 3 * u * t * t * (y + 35) + t ** 3 * y;
        let len = Math.min(
          82 + Math.sin(j * 2 + k * 4) * 23,
          Math.sqrt(115 ** 2 - bx ** 2) - by - 9,
        );
        art += path(`M${bx} ${by}q-6 1 0 5t0 -5v${len}`, copper, 1.25);
        art += times(10, (i) =>
          bead(
            bx,
            by + 6 + (i * (len - 6)) / 9,
            0.67 + 0.12 * Math.cos(i),
            i + k + j,
          ),
        );
      }
    }
  }
  return art;
}
function cover() {
  return svg(
    "-177 -158 354 302",
    circle(0, 0, 110, "none", 0, "#fffae3") +
      tree(12) +
      shine(132, -67, 1.3) +
      shine(146, -48, 0.55) +
      shine(-135, 39, 1) +
      shine(-145, -83, 0.6) +
      shine(104, 95, 0.8),
    "Finished suncatcher with green crystal strands hanging from copper branches inside a gold hoop",
  );
}
function sketch(n) {
  const label = (x, y, txt) =>
    `<text x="${x}" y="${y}" font-family="system-ui" font-size="18" font-weight="600" text-anchor="middle" fill="${green}">${txt}</text>`;
  const arrow = (x, y, rot = 0) =>
    group(x, y, 1, path("M-26 0H0L-8-7M0 0L-8 7", green, 3), rot);
  let art;
  if (n === 1 || n === 6) {
    art =
      group(43, 151, 1, ruler(240)) +
      path("M43 137H302", copper, n === 1 ? 2 : 4) +
      group(283, 111, 1.45, cutters(), 169) +
      label(160, 105, n === 1 ? "8 in" : "14 in") +
      label(166, 229, n === 1 ? "16–20 pieces" : "6 pieces");
  } else if (n === 2) {
    art =
      path("M26 114Q138 114 185 169", "#a78055", 2) +
      times(7, (i) => bead(39 + i * 17, 114 + i ** 2 * 0.6, 1.65, i)) +
      arrow(195, 128, 24) +
      times(10, (i) =>
        bead(
          208 + (i % 4) * 26 + Math.sin(i) * 9,
          171 + Math.floor(i / 4) * 25,
          2.25,
          i,
        ),
      );
  } else if (n <= 5) {
    art = path("M295 148H59a12 12 0 1 0-12 12q13 0 19-12", copper, 4);
    if (n === 3)
      art += arrow(59, 106, 155) + label(171, 216, "1 loop per wire");
    if (n === 4)
      art +=
        times(10, (i) => bead(78 + i * 18, 148, 1.75, i)) +
        arrow(258, 109, 180) +
        label(174, 216, "10–12 beads");
    if (n === 5)
      art +=
        times(3, (j) =>
          times(3, (i) => bead(80 + j * 78 + i * 18, 148, 1.74, i + j)),
        ) +
        times(2, (i) =>
          group(
            136 + i * 78,
            148,
            1,
            path("M-5 0q14-21 5-21t5 21", copper, 3) + arrow(0, -33, 90),
          ),
        );
  } else {
    art = group(
      170,
      n === 13 ? 187 : n === 12 ? 173 : 150,
      n === 13 ? 0.83 : n === 12 ? 0.93 : 1.04,
      tree(n),
    );
    if (n === 7) art += arrow(125, 260, 42) + arrow(215, 260, 138);
    if (n === 8)
      art +=
        path("M138 218c45 20 76-11 59-19", green, 3) + arrow(126, 162, -90);
    if (n === 9) art += arrow(42, 80, 210) + arrow(298, 80, -30);
    if (n === 10) art += arrow(46, 52, 60) + arrow(291, 49, 120);
    if (n === 11) art += arrow(40, 155, 90) + arrow(300, 155, 90);
    if (n === 12) art += arrow(212, 43, 180);
    if (n === 13) art += shine(55, 99, 1.3) + shine(280, 211, 1);
  }
  return svg(
    "0 0 340 300",
    art,
    [
      "",
      "Cut line aligned with the end of the measured wire",
      "Loose beads sliding off the string",
      "A little round curl at the bottom of the wire",
      "Beads slide toward the loop from the open end",
      "Little wire loops separate groups of beads",
      "Six equal lengths of thicker wire",
      "Six wraps clustered at the base",
      "Twisted copper trunk reaching halfway up",
      "Six branches spreading toward the rim",
      "Tight coils around the upper rim",
      "Strands suspended from all six branches",
      "A knotted hemp loop centered on the hoop",
      "The completed willow hanging by its cord on the hook",
    ][n],
  );
}
