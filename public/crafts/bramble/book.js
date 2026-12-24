const parts = {
  pegs: ["Creatology 3″ peg people", "4 figures"],
  door: ["Make Market green fairy door", "1 mini door"],
  moss: ["Ashland preserved green moss", "1 bag"],
  wood: ["Wood circle or plaque", "1 base"],
  cord: ["Hemp cord", "1 length · 10″"],
  felt: ["Felt scraps", "3 pieces"],
  gun: ["Low-temp glue gun", "1 gun"],
  sticks: ["Hot glue sticks", "2 to start"],
  scissors: ["Scissors", "1 pair"],
  tag: ["Blank gift tag", "1 tag"],
  pen: ["Pen", "1 pen"],
};
const glue = { gun: null, sticks: "1 as needed" };
const steps = [
  [
    "Glue moss to the wooden base.",
    { wood: null, moss: "1 layer", ...glue },
    "A thin bed of moss over the wood, with spaces for the door and four figures.",
  ],
  [
    "Glue the door upright at the back of the base.",
    { wood: "1 mossy base", door: null, ...glue },
    "The flat bottom of the door sits on the bare strip of wood at the back.",
  ],
  [
    "Glue a moss cloak around Bramble’s shoulders.",
    { pegs: "1 figure", moss: "1 small tuft", ...glue },
    "Moss wraps around the back of one peg just below the head, leaving the front open.",
  ],
  [
    "Cut a 10-inch length of hemp cord.",
    { cord: null, scissors: null },
    "Scissors cut a single length of cord measuring 10 inches.",
  ],
  [
    "Tie the cord around Bramble’s waist.",
    { pegs: "1 cloaked Bramble", cord: "1 cut length" },
    "A small bow holds the cord around the middle of the moss cloak.",
  ],
  [
    "Cut one cape from each felt scrap.",
    { felt: null, scissors: null },
    "Three capes, each narrower at the neck and slightly shorter than a peg body.",
  ],
  [
    "Glue a cape to each of the three remaining pegs.",
    { pegs: "3 figures", felt: "3 cut capes", ...glue },
    "The narrow edge of each cape sits just below the head, with the opening in front.",
  ],
  [
    "Glue all four figures to the base.",
    { pegs: "4 dressed figures", wood: "1 base with door", ...glue },
    "Bramble and three caped friends stand two to each side of the open path to the door.",
  ],
  [
    "Write the legend on the gift tag.",
    { tag: null, pen: null },
    "A pen and a paper tag for the legend.",
  ],
];
const legend =
  "<blockquote><strong>Bramble, Keeper of the Small Doors</strong><br>On Christmas Eve, Bramble leaves one small door open so lost wishes can find their way home.</blockquote>";
const palette = ["#758c37", "#b13835", "#367673", "#ce8729"];
function peg(x, y, c, belt = false) {
  return `<g transform="translate(${x} ${y})" stroke="#684428" stroke-width="2">
 <path fill="#efc78d" d="M-13-60Q-21-57-19-32L-20-3Q0 3 20-3L19-32Q21-57 13-60Z"/>
 <path fill="${palette[c]}" d="M-14-60Q-24-59-27-9Q-10-12 0-55Q10-12 27-9Q24-59 14-60Z"/>
 <circle cy="-76" r="21" fill="#f3d29e"/>
 ${belt ? '<path fill="none" stroke="#815027" stroke-width="4" d="M-24-31Q0-25 24-31M0-28C-20-46-22-18 0-28C20-46 22-18 0-28L10-13M0-28L-9-16"/>' : ""}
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
const cuts =
  '<g fill="none" stroke="#284c48" stroke-width="4"><circle cx="40" cy="62" r="11"/><circle cx="40" cy="96" r="11"/><path d="M49 68L110 105M49 90L110 53"/></g>';
const diagrams = [
  base +
    '<rect x="129" y="110" width="102" height="12" rx="6" fill="#f0c891"/>' +
    places
      .map(
        ([x, y]) =>
          `<ellipse cx="${x}" cy="${y - 3}" rx="21" ry="7" fill="#f0c891"/>`,
      )
      .join("") +
    '<path fill="#66822e" d="M111 33q0-18 21-14q22-22 49-4q42-12 46 9q43 26-29 30h-78q-34-9-9-21Z"/><path d="M180 64v31l-10-10m10 10 10-10" fill="none" stroke="#9f3826" stroke-width="5"/>',
  base + door,
  '<g transform="translate(180 190) scale(1.83)">' + peg(0, 0, 0) + "</g>",
  cuts +
    '<path d="M79 30V117Q79 139 102 139H319" stroke="#9e6833" fill="none" stroke-width="6"/><text x="184" y="176" text-anchor="middle" font-size="22">10 in / 25 cm</text>',
  '<g transform="translate(180 190) scale(1.83)">' +
    peg(0, 0, 0, true) +
    "</g>",
  cuts +
    palette
      .slice(1)
      .map(
        (color, i) =>
          `<path transform="translate(${110 + i * 80} 58)" fill="${color}" stroke="#563621" stroke-dasharray="5 4" stroke-width="2" d="M0 78L16 0Q35 12 54 0L70 78Q35 91 0 78Z"/>`,
      )
      .join(""),
  '<g transform="scale(1.55)">' +
    [1, 2, 3].map((i) => peg(40 + 76 * (i - 1), 114, i)).join("") +
    "</g>",
  finished,
  '<path d="M58 69L96 36H290V165H96L58 132Z" fill="#e5be82" stroke="#946e3b" stroke-width="2"/><circle cx="83" cy="100" r="9" fill="#fff"/><path d="M115 80H226M115 101H244M115 122H190" stroke="#503520" stroke-width="3"/><path d="M206 125L306 25L320 39L220 139L198 147Z" fill="#24483d"/>',
];
const svg = (drawing, label = "") =>
  `<svg viewBox="0 0 360 205" role="img" aria-label="${label}">${drawing}</svg>`;
const el = (id) => document.getElementById(id);
el("scene").innerHTML = svg(finished);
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
  el("page").innerHTML =
    current === end
      ? `<h2>Bramble’s door is ready.</h2><figure>${svg(finished, "Four friends at the green fairy door")}</figure>`
      : `<h2>${step ? step[0] : "Parts & tools"}</h2>
 ${step ? `<figure>${svg(diagrams[current - 1], step[2])}</figure>` : ""}
 ${current === steps.length ? legend : ""}
 <ul>${Object.keys(items)
   .map(
     (id) =>
       `<li><img src="./${id}.jpg" alt=""><div>${parts[id][0]}<b>${(step && items[id]) || parts[id][1]}</b></div></li>`,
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
const move = (delta) => show(Math.max(0, Math.min(end, current + delta)));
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
