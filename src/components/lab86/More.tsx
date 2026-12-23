import { useState, type CSSProperties } from "react";
import art from "@/assets/lab86/al-art.webp";

const cx = (v: Record<string, string | number>) => v as CSSProperties;

const TAKES = [
  { name: "Same song", line: "from another service", ok: true },
  { name: "Live", line: "at a stadium" },
  { name: "Karaoke", line: "without the singer" },
  { name: "Sped up", line: "by a third" },
];

/** Four records with one title. Only one is the song you asked for. */
export function Records() {
  const [open, setOpen] = useState([true, true, false, false]);
  return (
    <div className="records">
      <ul>
        {TAKES.map((t, i) => (
          <li key={t.name}>
            <button
              type="button"
              aria-pressed={open[i]}
              data-ok={t.ok}
              onClick={() => setOpen(open.map((v, j) => (i === j ? !v : v)))}
            >
              <span>
                <b>{t.name}</b>
                <small>{t.line}</small>
              </span>
              {open[i] && <em>{t.ok ? "Matched" : "Refused"}</em>}
            </button>
          </li>
        ))}
      </ul>
      <p className="why">Tap a record to judge it.</p>
    </div>
  );
}

/** https://music.lab86.io, one row of squares per word. */
const CODE =
  "juikf a6gch ek7dp eksbh ekuhp a6p8h jvfy7 27eo eu3cs d90v6 h61nv 2l2wh 5m5zr i8gx6 cntrv bxlf5 a5q7o 1teg ju993 a7j88 el6uv ek2xr ekpvx a6eyh jv37j";
const SIZE = 25;

export const Scan = () => (
  <a
    className="scan"
    href="https://music.lab86.io"
    aria-label="Open music.lab86.io"
  >
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      shapeRendering="crispEdges"
      aria-hidden
    >
      <path
        fill="currentColor"
        d={CODE.split(" ")
          .flatMap((row, y) =>
            [...parseInt(row, 36).toString(2).padStart(SIZE, "0")].map(
              (c, x) => (c === "1" ? `M${x} ${y}h1v1h-1z` : ""),
            ),
          )
          .join("")}
      />
    </svg>
  </a>
);

const OWED = [
  { what: "Tell Sarah how many are coming", from: "Mail", when: "Today" },
  { what: "Send the signed lease back", from: "Mail", when: "Today" },
  { what: "Say yes or no to Thursday", from: "Slack", when: "This week" },
  { what: "Fix the date on the poster", from: "Jira", when: "This week" },
];

/** One line for each thing you owe somebody. */
export function Owed() {
  const [done, setDone] = useState([false, true, false, false]);
  return (
    <ul className="owed">
      {OWED.map((o, i) => (
        <li key={o.what}>
          <button
            type="button"
            aria-pressed={done[i]}
            onClick={() => setDone(done.map((v, j) => (i === j ? !v : v)))}
          >
            <i aria-hidden />
            <strong>{o.what}</strong>
            <span>
              {done[i] ? "Done" : `${o.from}, ${o.when.toLowerCase()}`}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export const Painting = () => (
  <figure className="painting">
    <div>
      <img
        src={art.src}
        width={1200}
        height={1071}
        loading="lazy"
        alt="A sunlit street of pale wooden houses running down to a harbor, with a white schooner on dark blue water."
      />
    </div>
    <figcaption>
      Down to the Harbor, George G. Adomeit, 1925. The Cleveland Museum of Art.
    </figcaption>
  </figure>
);

const STOPS = 20;
/** The three colours of a stop. Lightness never moves, so the text stays as easy to read. */
const stop = (i: number) => {
  const hue = (156 + (i * 360) / STOPS) % 360;
  return {
    bg: `oklch(0.84 0.105 ${hue})`,
    ink: `oklch(0.25 0.06 ${hue})`,
    soft: `oklch(0.42 0.12 ${(hue + 249) % 360})`,
  };
};
const at = (deg: number, r: number) =>
  `${(50 + r * Math.sin((deg * Math.PI) / 180)).toFixed(2)} ${(50 - r * Math.cos((deg * Math.PI) / 180)).toFixed(2)}`;

/** A wheel of twenty colours that repaints the page it is on. */
export function Wheel() {
  const [on, setOn] = useState(12);
  const turn = (i: number, el: Element) => {
    setOn(i);
    el.dispatchEvent(
      new CustomEvent("tone", { detail: stop(i), bubbles: true }),
    );
  };
  const step = 360 / STOPS;
  return (
    <div className="wheel">
      <svg viewBox="0 0 100 100" aria-hidden>
        <g style={{ rotate: `${-on * step}deg` }}>
          {Array.from({ length: STOPS }, (_, i) => (
            <path
              key={i}
              d={`M${at((i - 0.5) * step, 24)}L${at((i - 0.5) * step, 49)}A49 49 0 0 1 ${at((i + 0.5) * step, 49)}L${at((i + 0.5) * step, 24)}A24 24 0 0 0 ${at((i - 0.5) * step, 24)}Z`}
              fill={`oklch(0.62 0.15 ${(156 + i * step) % 360})`}
              onClick={(e) => turn(i, e.currentTarget)}
            />
          ))}
        </g>
        <path className="tip" d="M50 21.5l-5.5 9h11z" />
      </svg>
      <input
        type="range"
        min={0}
        max={STOPS - 1}
        value={on}
        aria-label="Color of the page"
        onChange={(e) => turn(+e.target.value, e.target)}
      />
    </div>
  );
}

const PAINT = ["#ffc933", "#ff6b57", "#f7f3e8", "#7fc4ff", "#1c1f3a"];

/** A wall of cards that runs off every side. */
export const Wall = () => (
  <div className="wall" aria-hidden>
    {Array.from({ length: 84 }, (_, i) => {
      const a = (i * 7 + ((i / 12) | 0) * 3) % PAINT.length;
      return (
        <i
          key={i}
          style={cx({
            "--a": PAINT[a],
            "--b": PAINT[(a + 1 + (i % 3)) % PAINT.length],
          })}
        />
      );
    })}
  </div>
);
