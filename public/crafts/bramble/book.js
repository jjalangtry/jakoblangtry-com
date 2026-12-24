const parts = {
  pegs: ["Creatology 3″ peg people", "4 figures"],
  door: ["Make Market green fairy door", "1 mini door"],
  moss: ["Ashland preserved green moss", "1 bag"],
  wood: ["Wood circle or plaque", "1 base"],
  cord: ["Hemp cord", "10″ (25 cm)"],
  felt: ["Felt scraps", "3 pieces"],
  gun: ["Low-temp glue gun", "1 gun"],
  sticks: ["Hot glue sticks", "2 to start"],
  scissors: ["Scissors", "1 pair"],
  tag: ["Blank gift tag", "1 tag"],
  pen: ["Pen", "1 pen"],
  bowl: ["Cold water", "1 bowl"],
};
const glue = { gun: null, sticks: "1 in the gun" };
const steps = [
  [
    "Glue moss to the base.",
    { wood: null, moss: "1 layer", ...glue },
    "The bare spots are for the door and four figures.",
  ],
  [
    "Glue the door upright at the back.",
    { wood: "1 mossy base", door: null, ...glue },
    "The flat edge goes on the bare strip of wood.",
  ],
  [
    "Glue a moss cloak around Bramble’s shoulders.",
    { pegs: "1 figure", moss: "1 small tuft", ...glue },
    "A small tuft at the back leaves the front open.",
  ],
  [
    "Cut a 10-inch length of hemp cord.",
    { cord: null, scissors: null },
    "The extra length leaves room for a bow.",
  ],
  [
    "Tie the cord around Bramble’s waist.",
    { pegs: "1 cloaked Bramble", cord: "1 cut length" },
    "The bow sits in front, halfway down the cloak.",
  ],
  [
    "Cut one cape from each felt scrap.",
    { felt: null, scissors: null },
    "Each cape is narrower at the neck and just shorter than the peg’s body.",
  ],
  [
    "Glue a cape to each bare peg.",
    { pegs: "3 figures", felt: "3 cut capes", ...glue },
    "The narrow edge goes just below the head.",
  ],
  [
    "Glue all four figures to the base.",
    { pegs: "4 dressed figures", wood: "1 base with door", ...glue },
    "Two figures on each side leave a path to the door.",
  ],
  [
    "Write the legend on the gift tag.",
    { tag: null, pen: null },
    "A sample legend to copy by hand",
  ],
];
const legend =
  "<blockquote><strong>Bramble, Keeper of the Small Doors</strong><br>On Christmas Eve, Bramble leaves one small door open so lost wishes can find their way home.</blockquote>";
const palette = ["#758c37", "#b13835", "#367673", "#ce8729"];
function peg(x, y, c, belt = false) {
  return `<g transform="translate(${x} ${y})" stroke="#684428" stroke-width="2">
 <path fill="#efc78d" d="M-13-60Q-21-57-19-32L-20-3Q0 3 20-3L19-32Q21-57 13-60Z"/>
 <path fill="${palette[c]}" d="M-14-60Q-24-59-27-9Q-10-12 0-55Q10-12 27-9Q24-59 14-60Z"/>
 ${
   c === 0
     ? [-1, 1]
         .map(
           (side) => `<g transform="scale(${side} 1)" stroke="none">
 <path fill="#527236" d="M10-55Q21-66 21-46Q29-41 23-32Q31-22 25-13L17-15Z"/>
 <g fill="#95ae45"><circle cx="14" cy="-52" r="6"/><circle cx="17" cy="-35" r="5"/><circle cx="21" cy="-20" r="5"/></g>
 <path d="M17-51l3 6m1 16-3 4" stroke="#c3cf75" stroke-linecap="round"/></g>`,
         )
         .join("")
     : ""
 }
 <path stroke="#d6a364" fill="none" stroke-width="1.3" d="M-6-5q4-8 3-17M0-8q3-6 2-15"/>
 <circle cy="-76" r="21" fill="#f3d29e"/>
 ${belt ? '<path fill="none" stroke="#663c19" stroke-width="3.5" stroke-linecap="round" d="M-24-31Q0-25 24-31M0-28C-20-46-22-18 0-28C20-46 22-18 0-28L10-13M0-28L-9-16"/>' : ""}
 </g>`;
}
const door = `<g stroke="#634522" stroke-width="3"><path fill="#c99859" d="M131 118V70Q132 24 180 6Q228 24 229 70V118Z"/><path fill="#43733b" d="M142 111V70Q142 34 180 18Q218 34 218 70V111Z"/><path stroke="#295633" d="M180 19V111M161 31V111M199 31V111"/><circle cx="203" cy="82" r="6" fill="#ffce63"/><path stroke="#ffd26e" fill="none" d="M180 31Q211 65 180 58Q149 65 180 31ZM156 60Q180 30 204 60Q180 70 156 60Z"/></g>`;
const base = `<ellipse cx="180" cy="157" rx="154" ry="40" fill="#b17a44"/><ellipse cx="180" cy="146" rx="154" ry="40" fill="#eac18a" stroke="#996533" stroke-width="2"/><ellipse cx="180" cy="142" rx="151" ry="39" fill="#79913d"/>${Array.from({ length: 65 }, (_, i) => `<circle cx="${180 + 146 * Math.cos(i * 2.4) * Math.sqrt(i / 65)}" cy="${141 + 37 * Math.sin(i * 2.4) * Math.sqrt(i / 65)}" r="${4 + (i % 5)}" fill="${["#9cae54", "#627e33", "#85a043"][i % 3]}"/>`).join("")}`;
const places = [
  [121, 171],
  [63, 144],
  [296, 144],
  [239, 171],
];
const finished =
  base + door + places.map(([x, y], i) => peg(x, y, i, i === 0)).join("");
function arrow(x, y, angle = 0) {
  return `<path transform="translate(${x} ${y}) rotate(${angle})" d="M0-32V0M-9-9L0 0L9-9" stroke="#a53721" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const spots = places
  .map(
    ([x, y]) =>
      `<ellipse cx="${x}" cy="${y - 3}" rx="21" ry="7" fill="#f0c891" stroke="#a16b32" stroke-dasharray="4 3"/>`,
  )
  .join("");
const forest = [
  [6, 126, 0.9],
  [46, 130, 1.15],
  [107, 115, 0.8],
  [258, 105, 0.95],
  [308, 132, 1.2],
  [355, 130, 0.85],
]
  .map(
    ([x, y, size], i) =>
      `<path fill="${i % 2 ? "#276051" : "#1f5448"}" transform="translate(${x} ${y}) scale(${size})" d="M0-106L-20-65L-11-67L-32-32L-17-36L-42 0H42L17-36L32-32L11-67L20-65Z"/>`,
  )
  .join("");
const stars = [
  [10, 23, 1],
  [74, 13, 0.7],
  [102, 47, 1],
  [137, 20, 0.5],
  [236, 18, 0.75],
  [268, 39, 1],
  [330, 13, 0.8],
  [348, 66, 0.7],
]
  .map(
    ([x, y, size]) =>
      `<path transform="translate(${x} ${y}) scale(${size})" fill="#ffe69c" d="M0-11L2-2L8 0L2 2L0 11L-2 2L-8 0L-2-2Z"/>`,
  )
  .join("");
const snow = Array.from(
  { length: 54 },
  (_, i) =>
    `<circle cx="${(i * 113) % 358}" cy="${(i * i * 17) % 135}" r="${1 + (i % 3) / 2}" fill="#fffbed" opacity=".8"/>`,
).join("");
const coverArt = forest + snow + stars + finished;
const cuts =
  '<g fill="none" stroke="#284c48" stroke-width="4"><circle cx="40" cy="62" r="11"/><circle cx="40" cy="96" r="11"/><path d="M49 68L110 105M49 90L110 53"/></g>';
const diagrams = [
  base +
    '<rect x="129" y="110" width="102" height="12" rx="6" fill="#f0c891"/>' +
    spots +
    '<path fill="#66822e" d="M111 33q0-18 21-14q22-22 49-4q42-12 46 9q43 26-29 30h-78q-34-9-9-21Z"/><path d="M130 63L93 111L91 97M93 111L107 108M230 63L267 111L269 97M267 111L253 108" fill="none" stroke="#9f3826" stroke-width="5"/>',
  base + spots + door + arrow(115, 114, -25) + arrow(245, 114, 25),
  '<g transform="translate(180 190) scale(1.83)">' +
    peg(0, 0, 0) +
    "</g>" +
    arrow(132, 93, -90) +
    arrow(228, 93, 90),
  cuts +
    '<path d="M79 30V117Q79 139 102 139H319" stroke="#9e6833" fill="none" stroke-width="6"/><text x="184" y="176" text-anchor="middle" font-size="22">10 in / 25 cm</text>',
  '<g transform="translate(180 190) scale(1.83)">' +
    peg(0, 0, 0, true) +
    "</g>" +
    arrow(233, 135, 90),
  cuts +
    palette
      .slice(1)
      .map(
        (color, i) =>
          `<path transform="translate(${110 + i * 80} 58)" fill="${color}" stroke="#563621" stroke-dasharray="5 4" stroke-width="2" d="M0 78L16 0Q35 12 54 0L70 78Q35 91 0 78Z"/>`,
      )
      .join(""),
  '<g transform="translate(20 24) scale(1.38)">' +
    [1, 2, 3]
      .map(
        (i) =>
          peg(40 + 76 * (i - 1), 114, i) + arrow(18 + 76 * (i - 1), 60, -25),
      )
      .join("") +
    "</g>",
  finished + places.map(([x, y]) => arrow(x, y - 102)).join(""),
  '<path d="M58 69L96 36H290V165H96L58 132Z" fill="#e5be82" stroke="#946e3b" stroke-width="2"/><circle cx="83" cy="100" r="9" fill="#fff"/><path d="M115 80H226M115 101H244M115 122H190" stroke="#503520" stroke-width="3"/><path d="M206 125L306 25L320 39L220 139L198 147Z" fill="#24483d"/>',
];
const svg = (drawing, label = "") =>
  `<svg viewBox="0 0 360 205" role="img" aria-label="${label}">${drawing}</svg>`;
const el = (id) => document.getElementById(id);
el("scene").innerHTML = svg(coverArt);
const key = "bramble.book.v1";
let current = 0;
try {
  current = Number(localStorage.getItem(key));
} catch {
  /* Private browsing may disable storage. */
}
const end = steps.length + 1;
function show(n) {
  current = Number.isInteger(n) && n >= 0 && n <= end ? n : 0;
  const step = steps[current - 1];
  const items = step ? step[1] : parts;
  document.body.classList.toggle("inside", !!current);
  el("page").classList.toggle("finished", current === end);
  el("page").innerHTML =
    current === end
      ? `<h2>Bramble’s door is ready.</h2><figure>${svg(coverArt, "Four friends at the green fairy door")}</figure>`
      : `<h2>${step ? step[0] : "Parts & tools"}</h2>
 ${step ? `<figure>${svg(diagrams[current - 1], step[0])}<figcaption>${step[2]}</figcaption></figure>` : ""}
 ${current === steps.length ? legend : ""}
 <ul>${Object.keys(items)
   .map(
     (id) =>
       `<li><img src="./${id}.jpg?v=2" alt=""><div>${parts[id][0]}<b>${(step && items[id]) || parts[id][1]}</b></div></li>`,
   )
   .join("")}</ul>`;
  el("warning").hidden = current !== 0 && (!step || !("gun" in items));
  el("back").disabled = !current;
  el("reset").hidden = !current || current === end;
  el("count").textContent = !current
    ? "Parts"
    : step
      ? `Step ${current} of ${steps.length}`
      : "Finished";
  const bar = document.querySelector("progress");
  bar.max = steps.length;
  bar.value = Math.min(current, steps.length);
  el("next").innerHTML =
    current === end
      ? "Start over"
      : (current === steps.length ? "Finish" : "Next") +
        ' <span aria-hidden="true">›</span>';
  try {
    localStorage.setItem(key, String(current));
  } catch {
    /* Continue without saving. */
  }
  window.scrollTo(0, 0);
}
const move = (delta) => {
  if (current + delta >= 0 && current + delta <= end) show(current + delta);
};
el("back").onclick = () => move(-1);
el("next").onclick = () => (current === end ? show(0) : move(1));
el("reset").onclick = () => show(0);
document.addEventListener("keydown", (event) => {
  if (event.metaKey || event.altKey || event.ctrlKey) return;
  if (event.key === "ArrowRight") move(1);
  if (event.key === "ArrowLeft") move(-1);
});
let start;
document.addEventListener(
  "touchstart",
  (event) => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  },
  { passive: true },
);
document.addEventListener("touchcancel", () => {
  start = null;
});
document.addEventListener("touchend", (event) => {
  if (!start) return;
  const pt = event.changedTouches[0],
    dx = pt.clientX - start.clientX;
  if (
    Math.abs(dx) > 55 &&
    Math.abs(dx) > 1.6 * Math.abs(pt.clientY - start.clientY)
  )
    move(dx < 0 ? 1 : -1);
  start = null;
});
show(current);
