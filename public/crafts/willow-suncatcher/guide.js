/* global sketch, cover */
const items = [
  ["Hoop", "1 × 7–8 in"],
  ["20-gauge copper wire", "1 coil · trunk"],
  ["26-gauge copper wire", "1 coil · strands"],
  ["Green Preciosa bicone beads", "≈248 × 4 mm"],
  ["Hemp cord", "1 length"],
  ["Clear window hook", "1 hook"],
  ["Wire cutters", "1 pair"],
  ["Ruler", "1 ruler"],
];
const photos = [
  "hoop",
  "trunk",
  "strand",
  "beads",
  "hemp",
  "hook",
  "cutters",
  "ruler",
];
const cutWarning =
  "Watch for sharp ends. Wear eye protection and hold both sides of the wire when cutting.";
const steps = [
  [
    "Cut 16–20 thin wires to about 8 inches each.",
    [[2, "16–20 × 8 in"], [6], [7]],
    cutWarning,
  ],
  ["Slide the green beads off their strings.", [[3, "About 248 beads"]]],
  [
    "Curl one end of each thin wire into a tiny stop loop.",
    [[2, "16–20 pieces"]],
    "The loop should be wider than the bead hole, with the sharp tip turned inward.",
  ],
  [
    "Thread 10–12 beads onto each wire.",
    [
      [3, "10–12 per wire"],
      [2, "16–20 looped wires"],
    ],
    "Leave room between groups of beads and a bare tail at the top.",
  ],
  [
    "Make a tiny twist in the wire every few beads.",
    [[3, "16–20 beaded strands"]],
    "A twist between groups of 3 or 4 beads keeps them from sliding together.",
  ],
  ["Cut six 14-inch trunk wires.", [[1, "6 × 14 in"], [6], [7]], cutWarning],
  [
    "Coil each trunk wire around the base of the hoop.",
    [[0], [1, "6 trunk wires"]],
    "Two tight turns per wire will anchor the roots. Watch the sharp tips.",
  ],
  [
    "Twist the six wires together up to the center of the hoop.",
    [
      [0, "1 hoop with roots"],
      [1, "6 attached wires"],
    ],
  ],
  [
    "Fan the loose wires out into six branches.",
    [
      [0, "1 hoop with trunk"],
      [1, "6 loose ends"],
    ],
    "Keep the sharp ends away from your face.",
  ],
  [
    "Wrap each branch tip around the top of the hoop.",
    [
      [0, "1 hoop with tree"],
      [1, "6 branch tips"],
    ],
    "Keep the sharp wire ends tucked against the hoop.",
  ],
  [
    "Wrap the beaded strands around the branches.",
    [
      [0, "1 tree frame"],
      [3, "16–20 beaded strands"],
    ],
    "Wrap just the bare ends so the beads hang like willow leaves. Watch for sharp tips.",
  ],
  [
    "Tie the hemp cord into a hanging loop at the top.",
    [[0, "1 beaded tree"], [4]],
  ],
  ["Hang the loop on the clear window hook.", [[0, "1 suncatcher"], [5]]],
];
const book = document.querySelector("#book"),
  back = document.querySelector("#back"),
  next = document.querySelector("#next"),
  bar = document.querySelector("progress");
const key = "willow-suncatcher:step";
let step = 0;
try {
  const saved = Number(localStorage.getItem(key));
  if (Number.isInteger(saved) && saved >= 0 && saved <= steps.length)
    step = saved;
} catch {
  /* Private browsing may disable storage. */
}
function part(i, count = items[i][1]) {
  const name = items[i][0];
  return `<li><button class="photo" aria-label="Enlarge ${name.toLowerCase()} photo" aria-haspopup="dialog"><img class="${photos[i]}" src="./${photos[i]}.jpg" alt="${name}"></button><div><b>${name}</b><span>${count}</span></div></li>`;
}
function warning(note) {
  return `<aside><svg viewBox="0 0 24 24"><path d="M10 4Q12 1 14 4L23 19Q24 22 21 22H3Q0 22 1 19Z M12 9v5m0 3v1"/></svg><div>${note}</div></aside>`;
}
function render() {
  const end = step === steps.length;
  if (!step) {
    book.innerHTML = `<header><div><h1>Willow<br>suncatcher</h1><p>Build a beaded willow in ${steps.length} steps.</p></div>${cover()}</header>
 <section class="supplies"><div><h2>Parts</h2><ul>${items
   .slice(0, 6)
   .map((_, i) => part(i))
   .join(
     "",
   )}</ul></div><div><h2>Tools</h2><ul>${part(6)}${part(7)}</ul></div></section>
 ${warning("<b>Before you start</b> · Watch for sharp wire ends and cutters. No glue is needed. Hot glue and gun tips burn. Adults handle the gun. Use a low-temp gun if possible and keep a bowl of cold water nearby.")}`;
  } else {
    const [action, parts, note] = steps[step - 1];
    book.innerHTML = `<div class="top"><strong>Willow suncatcher</strong><button id="reset">Start over</button></div><article>
 <figure><button class="diagram" aria-haspopup="dialog" aria-label="Enlarge step ${step} diagram">${sketch(step)}<svg class="zoom" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6M10 7v6"/></svg></button></figure>
 <section><p class="number">Step ${step} of ${steps.length}</p><h1>${action}</h1>
 ${/sharp/i.test(note) ? warning(note) : ""}
 <h2>For this step</h2><ul>${parts.map(([i, count]) => part(i, count)).join("")}</ul>
 ${note && !/sharp/i.test(note) ? `<p class="tip">${note}</p>` : ""}</section></article>`;
    document.querySelector("#reset").onclick = () => go(0);
  }
  back.disabled = !step;
  bar.max = steps.length;
  bar.value = step;
  document.querySelector("#position").textContent = step
    ? `${step} / ${steps.length}`
    : "Parts";
  next.querySelector("span").textContent = end ? "Parts" : "Next";
}
function go(n) {
  if (n === step || n < 0 || n > steps.length) return;
  step = n;
  try {
    localStorage.setItem(key, String(step));
  } catch {
    /* Keep navigation available. */
  }
  render();
  window.scrollTo(0, 0);
}
const detail = document.querySelector("dialog");
book.addEventListener("click", (e) => {
  const source = e.target.closest(".diagram,.photo");
  if (!source) return;
  const picture = source.firstElementChild.cloneNode(true);
  detail.querySelector("div").replaceChildren(picture);
  detail.querySelector("p").textContent = picture.alt || steps[step - 1][0];
  detail.showModal();
});
detail.onclick = () => detail.close();
back.onclick = () => go(step - 1);
next.onclick = () => go(step === steps.length ? 0 : step + 1);
document.addEventListener("keydown", (e) => {
  if (detail.open || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "ArrowLeft") go(step - 1);
  if (e.key === "ArrowRight") go(step + 1);
});
let start;
document.addEventListener(
  "touchstart",
  (e) => {
    start = !detail.open && e.touches.length === 1 ? e.touches[0] : null;
  },
  { passive: true },
);
document.addEventListener(
  "touchend",
  (e) => {
    if (!start) return;
    const t = e.changedTouches[0],
      dx = t.clientX - start.clientX,
      dy = t.clientY - start.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6)
      go(step - Math.sign(dx));
    start = null;
  },
  { passive: true },
);
render();
