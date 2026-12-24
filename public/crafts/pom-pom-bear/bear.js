const select = (selector) => document.querySelector(selector);
const key = "craft.pom-pom-bear.step";
const inventory = {
  body: ["1 in brown pom-pom", 1],
  small: ["½ in brown pom-poms", 7],
  muzzle: ["Tan felt scrap", 1],
  scarf: ["Red or green felt strip", 1],
  eyes: ["Small black beads", 2],
  scissors: ["Small scissors", 1],
  gun: ["Hot glue gun", 1],
  glue: ["Matching glue sticks", 2],
};
const steps = [
  [
    "Gather your supplies",
    "Use brown Creatology pom-poms in two sizes.",
    Object.keys(inventory),
  ],
  ["The body", "Pick the 1 in brown pom-pom for the body.", ["body"]],
  ["The head", "Glue one ½ in pom-pom on top of the body.", ["small"], 1],
  [
    "The ears",
    "Glue two trimmed ½ in pom-poms to the top sides of the head.",
    ["small", "scissors"],
    2,
  ],
  [
    "The paws",
    "Glue four ½ in pom-poms in pairs at the sides and feet.",
    ["small"],
    4,
  ],
  [
    "The muzzle",
    "Cut a tiny tan felt oval and glue it low on the face.",
    ["muzzle", "scissors"],
  ],
  ["The eyes", "Glue a bead just above each side of the muzzle.", ["eyes"]],
  [
    "The scarf",
    "Cut a thin felt strip and tie it around the neck, or glue the ends together.",
    ["scarf", "scissors"],
  ],
  [
    "Merry Christmas!",
    "Your tiny bear is ready. Let the glue cool completely before wrapping.",
    [],
  ],
];

function pom(x, y, r) {
  return `<use href="#pom" transform="translate(${x} ${y}) scale(${r / 100})"/>`;
}
function eye(x, y) {
  return `<circle cx="${x}" cy="${y}" r="6.5" fill="#211411"/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="white"/>`;
}
function diagram(page) {
  const n = page || 8;
  const arrows = [
    "",
    "",
    "M180 15v27",
    "M70 24l37 21 M290 24l-37 21",
    "M28 150l36 26 M332 150l-36 26 M35 302l34-10 M325 302l-34-10",
    "M310 121H216",
    "M70 85l77 12 M290 85l-77 12",
    "M305 120l-64 33",
    "",
  ];
  const descriptions = [
    "",
    "One large brown pom-pom.",
    "Head centered on the body.",
    "One ear at each upper corner.",
    "Two arms and two feet, one of each on either side.",
    "Oval centered on the lower half of the head.",
    "A bead on each side, just above the oval.",
    "Scarf around the join between head and body.",
    "Finished brown bear in a red scarf.",
  ];
  const tufts = Array.from({ length: 120 }, (_, i) => {
    const a = (i * Math.PI) / 60,
      r = 99 + Math.sin(i * 31.94) * 4;
    return (
      (i ? "L" : "M") +
      Math.round(Math.cos(a) * r) +
      " " +
      Math.round(Math.sin(a) * r)
    );
  }).join("");
  return `<svg viewBox="0 0 360 346" role="img" aria-label="${descriptions[n]}">
 <defs>
 <radialGradient id="fur" cx=".34" cy=".25" r=".78"><stop stop-color="#cd8c57"/><stop offset=".6" stop-color="#aa6034"/><stop offset="1" stop-color="#71391e"/></radialGradient>
 <path id="pom" d="${tufts}Z" fill="url(#fur)" stroke="#834423" stroke-width="3"/>
 <marker id="tip" orient="auto" markerWidth="5" markerHeight="6" refX="4" refY="3"><path d="M0 0L5 3 0 6Z" fill="#af152e"/></marker>
 </defs>
 <ellipse cx="180" cy="${n === 1 ? 273 : 317}" rx="117" ry="12" fill="#305e5226"/>
 ${pom(180, n === 1 ? 175 : 218, 96)}
 ${n >= 3 ? pom(137, 61, 24) + pom(223, 61, 24) : ""}
 ${n >= 2 ? pom(180, 100, 57) : ""}
 ${n >= 4 ? pom(99, 192, 39) + pom(261, 192, 39) + pom(116, 278, 45) + pom(244, 278, 45) : ""}
 ${n >= 5 ? '<ellipse cx="180" cy="120" rx="23" ry="16" fill="#f5cf96"/>' : ""}
 ${n >= 6 ? eye(157, 98) + eye(203, 98) : ""}
 ${n >= 7 ? `<g stroke="#9c1726" stroke-width="2" fill="#d82938"><path d="M130 144Q180 164 230 144Q240 153 233 164Q180 186 127 164Q120 153 130 144Z"/><path d="M203 165q4 47 22 64l21-12q-21-27-21-58Z"/><path d="M204 162q-1 30-18 44l19 14q21-29 17-58Z"/><rect x="199" y="149" width="27" height="24" rx="9"/></g>` : ""}
 <path d="${arrows[n]}" stroke="#af152e" stroke-width="4" stroke-linecap="round" marker-end="url(#tip)"/>
 </svg>`;
}
function picture(id) {
  const icons = {
    body: pom(25, 25, 21),
    small: pom(16, 16, 12) + pom(33, 30, 13) + pom(14, 36, 10),
    muzzle: '<path d="M3 12L38 5 47 37 12 45Z" fill="#dfad71"/>',
    scarf:
      '<path d="M6 14L42 5 46 18 10 27Z" fill="#c81c38"/><path d="M5 33L41 24 45 37 9 46Z" fill="#20755b"/>',
    eyes: '<g transform="scale(2)">' + eye(7, 9) + eye(18, 16) + "</g>",
    scissors:
      '<path d="M17 32L38 4 30 25 20 32M33 32L12 4 20 25 30 32" fill="#82959c"/><g stroke="#ae2635" stroke-width="5" fill="none"><circle cx="13" cy="38" r="7"/><circle cx="37" cy="38" r="7"/></g>',
    gun: '<path d="M1 21L15 12H49V19Z" fill="#789399"/><path d="M10 11H39V24H32L39 44H27L21 25H10Z" fill="#177468"/><path d="M17 26L23 31" stroke="#ed893b" stroke-width="5"/>',
    glue: '<path d="M4 34L34 4M15 45L45 15" stroke="#aac5d0" stroke-width="9"/>',
  };
  return `<svg aria-hidden="true" class="thumb" viewBox="0 0 50 50">${icons[id]}</svg>`;
}

let current = 0;
function show(page) {
  if (!Number.isInteger(page) || !steps[page]) return;
  current = page;
  try {
    localStorage.setItem(key, String(page));
  } catch {
    /* Private browsing may disable storage. */
  }
  const [heading, action, parts, count] = steps[page];
  const cover = page === 0;
  const finished = page === 8;
  const glue = page >= 2 && !finished;
  document.body.classList.toggle("cover", cover);
  select("h1").hidden = !cover;
  select("#counter").textContent = cover
    ? "Parts"
    : finished
      ? "Complete"
      : `Step ${page} of 7`;
  select("progress").value = Math.min(page, 7);
  select("#drawing").innerHTML = diagram(page);
  select("#title").textContent = heading;
  select("#instruction").hidden = !action;
  select("#instruction").textContent = action;
  const items = glue ? [...parts, "gun", "glue"] : parts;
  select("#parts").innerHTML = items
    .map((id) => {
      const [label, total] = inventory[id];
      const used = id === "small" && count ? count : total;
      const amount =
        id === "glue" && glue
          ? (count || 1) + " tiny " + (count > 1 ? "dots" : "dot")
          : used + " ×";
      return `<li>${picture(id)}<span><strong>${amount}</strong>${used === 1 ? label.replace("pom-poms", "pom-pom") : label}</span></li>`;
    })
    .join("");
  select("aside").hidden = page === 1;
  select("#burn").hidden = finished;
  select("#beads").hidden = !(cover || page === 6 || finished);
  select("#back").disabled = cover;
  select("#next span").textContent = finished
    ? "Start over"
    : page === 7
      ? "Finish"
      : "Next";
  window.scrollTo(0, 0);
}
select("#next").onclick = () => show((current + 1) % steps.length);
select("#back").onclick = () => show(current - 1);
select("#reset").onclick = () => show(0);
document.addEventListener("keydown", (event) => {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === "ArrowRight") show(current + 1);
  if (event.key === "ArrowLeft") show(current - 1);
});
let start;
document.addEventListener(
  "touchstart",
  (event) => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  },
  { passive: true },
);
document.addEventListener(
  "touchend",
  (event) => {
    if (!start) return;
    const end = event.changedTouches[0],
      dx = end.clientX - start.clientX,
      dy = end.clientY - start.clientY;
    if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.6)
      show(current - Math.sign(dx));
    start = null;
  },
  { passive: true },
);
let saved = 0;
try {
  saved = Number(localStorage.getItem(key));
} catch {
  /* Start on the parts page. */
}
show(Number.isInteger(saved) && steps[saved] ? saved : 0);
