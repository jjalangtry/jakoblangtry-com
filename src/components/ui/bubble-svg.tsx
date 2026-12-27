"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { bodies } from "@/lib/text-fx/bodies";
import { useDrag } from "@/lib/text-fx/drag";
import { silhouette } from "@/lib/text-fx/field";
import {
  fxCanvas,
  fxRoot,
  useTextFx,
  type Stage,
} from "@/lib/text-fx/use-text-fx";

export interface BubbleSvgProps extends React.ComponentProps<"span"> {
  /** An `<svg>` as markup, for logos kept in a file. Pass an `<svg>` element as a child otherwise. */
  markup?: string;
  /** What the picture shows, read aloud in its place. */
  label?: string;
  show?: boolean;
  delay?: number;
  /** How far it swells. Flat things like cards want less than round ones. */
  gain?: number;
  /**
   * Pick it up by any painted part, throw it, and leave it where it lands. Double-click sends it
   * home. A finger rests on it for a moment first; a swipe across it still scrolls.
   */
  movable?: boolean;
  /** Colour behind the drawing. */
  ground?: string;
  onShown?: () => void;
}

/**
 * Inflates any flat SVG into one soft body with the drawing printed on it, colours, gradients and
 * all. It bubbles in, swells under the pointer and puffs up when pressed, as a single thing.
 */
export function BubbleSvg({
  markup,
  label,
  children,
  className,
  show,
  delay,
  gain = 0.6,
  movable,
  ground,
  onShown,
  ...props
}: BubbleSvgProps) {
  const { root, text, canvas } = useTextFx<HTMLSpanElement>(
    (s) => inflate(s, gain),
    { show, delay, ground, bleed: 0.6, scale: (b) => b.height * 0.4, onShown },
    `${markup} ${gain} ${ground}`,
  );
  useDrag(root, !!movable, show);
  const inner = cn(
    "block opacity-0 group-data-[fx=plain]/fx:opacity-100 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full",
    // Only the painted shapes can be grabbed, and only while they show, so nothing else is blocked.
    movable &&
      show !== false &&
      "[&_svg_*]:pointer-events-auto [&_svg_*]:cursor-grab group-data-held/fx:[&_svg_*]:cursor-grabbing",
  );
  return (
    <span
      ref={root}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-slot="bubble-svg"
      data-fx="wait"
      className={cn(
        fxRoot,
        movable &&
          "pointer-events-none z-2 select-none [-webkit-touch-callout:none] hover:scale-[1.03] data-held:scale-[1.06] motion-safe:transition-[scale]",
        className,
      )}
      {...props}
    >
      {markup ? (
        <span
          ref={text}
          className={inner}
          dangerouslySetInnerHTML={{ __html: markup }}
        />
      ) : (
        <span ref={text} className={inner}>
          {children}
        </span>
      )}
      <canvas ref={canvas} aria-hidden className={fxCanvas} />
    </span>
  );
}

const SHAPES = "path,circle,ellipse,rect,polygon,polyline,line";

function outline(el: SVGGeometryElement) {
  const n = (k: string) => parseFloat(el.getAttribute(k) ?? "0") || 0;
  const p = new Path2D();
  switch (el.tagName) {
    case "path":
      return new Path2D(el.getAttribute("d") ?? "");
    case "circle":
      p.arc(n("cx"), n("cy"), n("r"), 0, 7);
      return p;
    case "ellipse":
      p.ellipse(n("cx"), n("cy"), n("rx"), n("ry"), 0, 0, 7);
      return p;
    case "rect":
      p.roundRect(n("x"), n("y"), n("width"), n("height"), n("rx") || n("ry"));
      return p;
    case "line":
      return new Path2D(`M${n("x1")} ${n("y1")}L${n("x2")} ${n("y2")}`);
    default:
      return new Path2D(
        `M${el.getAttribute("points")}${el.tagName === "polygon" ? "Z" : ""}`,
      );
  }
}

async function inflate(s: Stage, gain: number) {
  const svg = s.text.querySelector("svg");
  if (!svg) return null;
  const paints: ((g: CanvasRenderingContext2D) => void)[] = [];
  let l = Infinity;
  let t = Infinity;
  let r = -Infinity;
  let b = -Infinity;
  for (const el of svg.querySelectorAll<SVGGeometryElement>(SHAPES)) {
    if (el.closest("defs,clipPath,mask,symbol,pattern")) continue;
    const m = el.getCTM();
    const cs = getComputedStyle(el);
    const fill = cs.fill !== "none";
    const line = cs.stroke !== "none" ? parseFloat(cs.strokeWidth) : 0;
    if (!m || (!fill && !line)) continue;
    const q = el.getBBox();
    for (const x of [q.x - line / 2, q.x + q.width + line / 2])
      for (const y of [q.y - line / 2, q.y + q.height + line / 2]) {
        l = Math.min(l, m.a * x + m.c * y + m.e);
        r = Math.max(r, m.a * x + m.c * y + m.e);
        t = Math.min(t, m.b * x + m.d * y + m.f);
        b = Math.max(b, m.b * x + m.d * y + m.f);
      }
    const path = outline(el);
    paints.push((g) => {
      g.save();
      g.transform(m.a, m.b, m.c, m.d, m.e, m.f);
      if (fill) g.fill(path);
      if (line) {
        g.lineWidth = line;
        g.stroke(path);
      }
      g.restore();
    });
  }
  if (!paints.length) return null;
  const box = { x: l, y: t, w: r - l, h: b - t };
  // Small lettering in a wide logo needs a fine grid; a square drawing is big enough without.
  const most = Math.sqrt(
    (3.6e5 * Math.max(box.w, box.h)) / Math.min(box.w, box.h),
  );
  const shape = silhouette(
    box,
    Math.max(2, Math.min(box.w, box.h) * 0.04),
    Math.min(most, Math.max(72, Math.max(box.w, box.h) * s.dpr * 1.15)),
    (g) => paints.forEach((paint) => paint(g)),
  );
  return bodies([{ at: 0, art: true, color: [0.5, 0.5, 0.5], gain, shape }], {
    ...s,
    swell: 0.6,
    art: { canvas: await artwork(svg, s), x: 0, y: 0, w: s.w, h: s.h },
  });
}

/** The drawing as pixels, with its colours carried on past every edge, for the bubbles it starts as. */
async function artwork(svg: SVGSVGElement, s: Stage) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(s.w * s.dpr);
  c.height = Math.ceil(s.h * s.dpr);
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width", `${c.width}`);
  copy.setAttribute("height", `${c.height}`);
  const img = new Image();
  img.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await img.decode();
  const g = c.getContext("2d")!;
  g.drawImage(img, 0, 0, c.width, c.height);
  g.globalCompositeOperation = "destination-over";
  // Ever smaller copies, blown up again behind it, spread each colour out to the corners.
  const small = document.createElement("canvas");
  const k = small.getContext("2d")!;
  for (let d = 2; Math.min(c.width, c.height) / d >= 2; d *= 2) {
    small.width = Math.ceil(c.width / d);
    small.height = Math.ceil(c.height / d);
    k.drawImage(c, 0, 0, small.width, small.height);
    for (let i = 0; i < 12; i++) g.drawImage(small, 0, 0, c.width, c.height);
  }
  return c;
}
