"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { bodies, type BodySpec } from "@/lib/text-fx/bodies";
import { useDrag } from "@/lib/text-fx/drag";
import { detail, rgb, silhouette } from "@/lib/text-fx/field";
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
  /** Seconds between one shape and the next. */
  stagger?: number;
  /** Shapes lie on top of each other and shade the ones below. */
  layered?: boolean;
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
 * Inflates any flat SVG. Every shape becomes its own soft body with its own colour, gradient
 * or overlap, bubbles in, and dents under the pointer. `data-gain` on a shape sets how far it swells.
 */
export function BubbleSvg({
  markup,
  label,
  children,
  className,
  show,
  delay,
  stagger = 0.07,
  layered,
  movable,
  ground,
  onShown,
  ...props
}: BubbleSvgProps) {
  const { root, text, canvas } = useTextFx<HTMLSpanElement>(
    (s) => inflate(s, stagger, !!layered),
    { show, delay, ground, bleed: 0.6, scale: (b) => b.height * 0.4, onShown },
    `${markup} ${stagger} ${layered} ${ground}`,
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

function blended(el: Element, stop: Element) {
  for (let e: Element | null = el; e && e !== stop; e = e.parentElement)
    if (getComputedStyle(e).mixBlendMode !== "normal") return true;
  return false;
}

async function inflate(s: Stage, stagger: number, layered: boolean) {
  const svg = s.text.querySelector("svg");
  if (!svg) return null;
  const specs: BodySpec[] = [];
  let art = false;
  for (const el of svg.querySelectorAll<SVGGeometryElement>(SHAPES)) {
    if (el.closest("defs,clipPath,mask,symbol,pattern")) continue;
    const m = el.getCTM();
    const cs = getComputedStyle(el);
    const fill = cs.fill !== "none";
    const line = cs.stroke !== "none" ? parseFloat(cs.strokeWidth) : 0;
    if (!m || (!fill && !line)) continue;
    const b = el.getBBox();
    const xs: number[] = [];
    const ys: number[] = [];
    for (const [x, y] of [
      [b.x - line / 2, b.y - line / 2],
      [b.x + b.width + line / 2, b.y - line / 2],
      [b.x - line / 2, b.y + b.height + line / 2],
      [b.x + b.width + line / 2, b.y + b.height + line / 2],
    ]) {
      xs.push(m.a * x + m.c * y + m.e);
      ys.push(m.b * x + m.d * y + m.f);
    }
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    const box = { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
    const paint = fill ? cs.fill : cs.stroke;
    const own = paint.startsWith("url(") || blended(el, svg);
    art ||= own;
    const path = outline(el);
    // A thin line across a big box needs more texels than a solid shape of that size.
    const texels = fill
      ? detail(box, s.dpr)
      : Math.min(600, Math.max(box.w, box.h) * s.dpr * 0.9);
    specs.push({
      at: specs.length * stagger,
      art: own,
      color: own ? [0.5, 0.5, 0.5] : rgb(paint),
      gain: parseFloat(el.dataset.gain ?? "1"),
      shape: silhouette(
        box,
        Math.max(2, Math.min(box.w, box.h) * 0.06),
        Math.max(72, texels),
        (g) => {
          g.transform(m.a, m.b, m.c, m.d, m.e, m.f);
          if (fill) g.fill(path);
          if (line) {
            g.lineWidth = line;
            g.stroke(path);
          }
        },
      ),
    });
  }
  if (!specs.length) return null;
  return bodies(specs, {
    ...s,
    layered,
    dent: 0.38,
    art: art
      ? { canvas: await artwork(svg, s), x: 0, y: 0, w: s.w, h: s.h }
      : undefined,
  });
}

/** The drawing as pixels, with its colours carried past every edge so soft outlines stay clean. */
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
  for (const r of [1, 2, 4, 7, 11])
    for (let i = 0; i < 12; i++)
      g.drawImage(
        img,
        Math.cos(i * 0.5236) * r,
        Math.sin(i * 0.5236) * r,
        c.width,
        c.height,
      );
  return c;
}
