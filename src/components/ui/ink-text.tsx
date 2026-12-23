"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  detail,
  readLettering,
  rgb,
  silhouette,
  solveField,
} from "@/lib/text-fx/field";
import { renderer } from "@/lib/text-fx/gl";
import {
  fxCanvas,
  fxRoot,
  fxText,
  smooth,
  useTextFx,
  type Effect,
  type Pointer,
  type Stage,
} from "@/lib/text-fx/use-text-fx";

export interface InkTextProps extends React.ComponentProps<"span"> {
  show?: boolean;
  delay?: number;
  /** Seconds between one letter and the next. */
  stagger?: number;
  /** How fast ink runs through the strokes, in em per second. */
  flow?: number;
  /** Colour of the ink before it dries. */
  wet?: string;
  /** Appear in place, without the ink. */
  instant?: boolean;
  onShown?: () => void;
}

/** Ink runs through the strokes of each letter, bleeds a little into the page, then dries crisp. */
export function InkText({
  children,
  className,
  show,
  delay,
  stagger = 0.13,
  flow = 1.9,
  wet,
  instant,
  onShown,
  ...props
}: InkTextProps) {
  const { root, text, canvas } = useTextFx<HTMLSpanElement>(
    (s) => ink(s, { stagger, flow, wet }),
    { show, delay, instant, bleed: 0.12, restAsText: true, onShown },
    `${children} ${stagger} ${flow} ${wet}`,
  );
  return (
    <span
      ref={root}
      data-slot="ink-text"
      data-fx="wait"
      className={cn(fxRoot, className)}
      {...props}
    >
      <span ref={text} className={fxText}>
        {children}
      </span>
      <canvas ref={canvas} aria-hidden className={fxCanvas} />
    </span>
  );
}

const DRY = 0.75;

async function ink(
  s: Stage,
  { stagger, flow, wet }: { stagger: number; flow: number; wet?: string },
): Promise<Effect | null> {
  const gl = renderer();
  if (!gl) return null;
  const { letters, font } = readLettering(s.text);
  const all = await Promise.all(
    letters.map(async (l, i) => {
      const shape = silhouette(
        l.box,
        s.size * 0.09,
        detail(l.box, s.dpr) * 1.25,
        (g) => {
          g.font = font;
          g.fillText(l.ch, l.x, l.y);
        },
      );
      const { W, H, w, h, u, alpha } = shape;
      const f = await solveField({ kind: "ink", W, H, alpha, u, gain: 1 });
      return {
        shape,
        at: i * stagger,
        field: gl.field(W, H, w, h, f.out),
        radius: f.radius,
        reach: f.reach,
      };
    }),
  );
  // The last of the front has to clear the end of the stroke and the spread to its edges.
  const run = (b: (typeof all)[number]) => (b.reach / s.size + 0.75) / flow;
  const end = Math.max(...all.map((b) => b.at + run(b))) + DRY;
  const wetInk = wet
    ? rgb(wet)
    : (s.color.map((c) => c * 0.72 + 0.1) as [number, number, number]);

  let mode: "in" | "out" | "rest" = "rest";
  let visible = false;
  let t0 = 0;
  const drop = { x: 0, y: 0, s: 0, on: false };

  return {
    enter(now) {
      mode = "in";
      visible = true;
      t0 = now;
    },
    leave(now) {
      mode = "out";
      visible = false;
      t0 = now;
      drop.on = false;
    },
    settle() {
      mode = "rest";
      visible = true;
    },
    point(p: Pointer | null) {
      drop.on = !!p;
      if (p) {
        drop.x = p.x;
        drop.y = p.y;
      }
    },
    frame(now, dt) {
      const r = renderer();
      if (!r) return false;
      const t = (now - t0) / 1000;
      if (mode === "in" && t > end) mode = "rest";
      if (mode === "out" && t > 0.35) mode = "rest";
      const goal = drop.on ? 1 : 0;
      drop.s += (goal - drop.s) * (1 - Math.exp(-dt * (drop.on ? 7 : 2.6)));
      const w = s.g.canvas.width / s.dpr;
      const h = s.g.canvas.height / s.dpr;
      r.paint(s.g, w, h, () => {
        if (mode === "rest" && !visible) return;
        all.forEach((b, i) => {
          const e = t - b.at;
          if (mode === "in" && e <= 0) return;
          const done = run(b);
          r.draw(
            "ink",
            {
              field: b.field,
              x: s.bleed + b.shape.cx,
              y: s.bleed + b.shape.cy,
            },
            {
              uFront: mode === "in" ? e * flow * s.size : 1e4,
              uDry: mode === "in" ? smooth(done - 0.1, done + DRY, e) : 1,
              uR: b.radius,
              uAA: 0.6 / s.dpr,
              uSize: s.size,
              uSeed: i * 3.7,
              uAlpha: mode === "out" ? 1 - smooth(0, 0.3, t) : 1,
              uCol: s.color,
              uWet: wetInk,
              uDrop: [
                drop.x - b.shape.cx,
                drop.y - b.shape.cy,
                s.size * 0.2,
                drop.s,
              ],
            },
          );
        });
      });
      return mode !== "rest" || drop.on
        ? Math.abs(goal - drop.s) > 0.01 || mode !== "rest"
        : drop.s > 0.01;
    },
    dispose() {
      for (const b of all) gl.free(b.field.tex);
    },
  };
}
