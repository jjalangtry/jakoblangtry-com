import type { CSSProperties } from "react";
import type { PageColors } from "./use-pages";

// The dark theme. Nobody picks its colours: every page keeps its own hue and goes deep, and what
// is printed on it comes forward. It follows the system.

type Lch = [l: number, c: number, h: number];

/** From `#rrggbb` or `oklch(l c h)`. */
function lch(color: string): Lch {
  if (color.startsWith("oklch"))
    return color.match(/[\d.]+/g)!.map(Number) as Lch;
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(color.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    Math.hypot(x, y),
    ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360,
  ];
}

/** To `#rrggbb`, with less colour where a screen can't show that much of it. */
function hex([L, c, h]: Lch): string {
  const x = c * Math.cos((h * Math.PI) / 180);
  const y = c * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * x + 0.2158037573 * y) ** 3;
  const m = (L - 0.1055613458 * x - 0.0638541728 * y) ** 3;
  const s = (L - 0.0894841775 * x - 1.291485548 * y) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  if (c > 0.004 && rgb.some((v) => v < -0.0005 || v > 1.0005))
    return hex([L, c - 0.004, h]);
  return `#${rgb
    .map((v) => {
      const u = Math.min(1, Math.max(0, v));
      const w = u <= 0.0031308 ? u * 12.92 : 1.055 * u ** (1 / 2.4) - 0.055;
      return Math.round(w * 255)
        .toString(16)
        .padStart(2, "0");
    })
    .join("")}`;
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

const known = new WeakMap<PageColors, PageColors>();

/** The same page after dark. */
export function night(day: PageColors): PageColors {
  const had = known.get(day);
  if (had) return had;
  const [l, c, h] = lch(day.bg);
  const [, softC, softH] = lch(day.soft);
  /** a colour of its own for lettering, bright enough to read */
  const bright = (color?: string) => {
    if (!color) return undefined;
    const [l, c, h] = lch(color);
    return hex([Math.max(l, 0.7), c, h]);
  };
  const made: PageColors = {
    bg: hex([Math.min(0.245, l * 0.8), clamp(c * 0.6, 0.026, 0.075), h]),
    ink: hex([0.945, clamp(c * 0.3, 0.012, 0.035), h]),
    soft: hex([0.82, clamp(softC, 0.07, 0.14), softH]),
    role: bright(day.role),
    name: bright(day.name),
    line: day.line && hex([0.13, 0.03, h]),
  };
  known.set(day, made);
  return made;
}

/** A coloured pane with the lights down: still glass, but nothing that glares. */
export const dim = (pane: string) => {
  const [l, c, h] = lch(pane);
  return hex([Math.min(0.4, l), c * 0.8, h]);
};

const KEYS = ["bg", "ink", "soft", "role", "name", "line"] as const;

/** Both sets, for the stylesheet to choose from. That way the first paint is right already. */
export function vars(day: PageColors): CSSProperties {
  const set = (c: PageColors, when: string) =>
    KEYS.map((k) => [
      `--${when}-${k}`,
      c[k] ?? (k === "role" ? c.soft : c.ink),
    ]);
  return Object.fromEntries([...set(day, "day"), ...set(night(day), "night")]);
}
