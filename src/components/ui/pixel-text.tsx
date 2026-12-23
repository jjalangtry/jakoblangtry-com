"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { readLettering } from "@/lib/text-fx/field";
import {
  clamp,
  fxCanvas,
  fxRoot,
  fxText,
  rand,
  useTextFx,
  Touch,
  type Effect,
  type Stage,
} from "@/lib/text-fx/use-text-fx";

export interface PixelTextProps extends React.ComponentProps<"span"> {
  show?: boolean;
  delay?: number;
  /** How many pixels tall a capital letter is. */
  rows?: number;
  /** Seconds the whole fade takes. */
  duration?: number;
  /** Appear in place, without the fade. */
  instant?: boolean;
  onShown?: () => void;
}

/**
 * The same letters on a coarse grid. Each pixel fades in on its own, stepping through four
 * shades the way an old handheld screen did, and twinkles for as long as the pointer is near it.
 */
export function PixelText({
  children,
  className,
  show,
  delay,
  rows = 11,
  duration = 1.1,
  instant,
  onShown,
  ...props
}: PixelTextProps) {
  const { root, text, canvas } = useTextFx<HTMLSpanElement>(
    (s) => pixels(s, rows, duration),
    { show, delay, instant, bleed: 0.2, near: 14, onShown },
    `${children} ${rows} ${duration}`,
  );
  return (
    <span
      ref={root}
      data-slot="pixel-text"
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

const SHADES = 4;
const STEP = 0.085; // seconds a pixel spends on each shade

function pixels(s: Stage, rows: number, duration: number): Effect {
  const { letters, font, cap } = readLettering(s.text);
  const cell = cap / rows;
  const fine = 8;
  const c = document.createElement("canvas");
  const cells: {
    x: number;
    y: number;
    level: number;
    at: number;
    off: number;
    /** the middle of its letter */
    mid: number;
    seed: number;
  }[] = [];

  letters.forEach((l, li) => {
    // Each letter gets its own grid, so stems start on a whole pixel and stay sharp.
    const up = Math.ceil((l.y - l.box.y) / cell - 0.15);
    const down = Math.ceil((l.box.y + l.box.h - l.y) / cell - 0.15);
    const cols = Math.ceil(l.box.w / cell - 0.15);
    c.width = cols * fine;
    c.height = (up + down) * fine;
    const g = c.getContext("2d", { willReadFrequently: true })!;
    const k = fine / cell;
    g.setTransform(((cols * cell) / l.box.w) * k, 0, 0, k, 0, 0);
    g.font = font;
    g.fillText(l.ch, l.x - l.box.x, l.y - (l.y - up * cell));
    const px = g.getImageData(0, 0, c.width, c.height).data;
    const gx = l.box.x + l.box.w / 2 - (cols * cell) / 2;
    for (let y = 0; y < up + down; y++)
      for (let x = 0; x < cols; x++) {
        let sum = 0;
        for (let j = 0; j < fine; j++)
          for (let i = 0; i < fine; i++)
            sum += px[((y * fine + j) * c.width + x * fine + i) * 4 + 3];
        const cover = sum / (255 * fine * fine);
        const level =
          cover > 0.62 ? SHADES : cover > 0.42 ? 2 : cover > 0.3 ? 1 : 0;
        if (!level) continue;
        const left = gx + x * cell;
        cells.push({
          x: left,
          y: l.y - up * cell + y * cell,
          level,
          at:
            (left / s.w) * duration * 0.45 +
            rand(x + li * 40, y) * (duration * 0.55 - STEP * SHADES),
          off: rand(y + li * 17, x) * 0.28,
          mid: l.box.x + l.box.w / 2,
          seed: rand(x + li * 31, y + 5),
        });
      }
  });

  let mode: "in" | "out" | "rest" = "rest";
  let visible = false;
  let t0 = 0;
  const touch = new Touch(s.size);
  const ink = s.color.map((v) => Math.round(v * 255)).join(" ");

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
      touch.reset();
    },
    settle() {
      mode = "rest";
      visible = true;
    },
    point: (p) => touch.point(p),
    frame(now, dt) {
      const t = (now - t0) / 1000;
      if (mode === "in" && t > duration) mode = "rest";
      if (mode === "out" && t > 0.28 + STEP * SHADES * 0.5) mode = "rest";
      const { g, dpr, bleed } = s;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, g.canvas.width, g.canvas.height);
      const busy = touch.step(dt);
      if (mode !== "rest" || visible) {
        const snap = (v: number) => Math.round((v + bleed) * dpr);
        for (const q of cells) {
          let on = q.level;
          if (mode === "in") on = Math.min(on, Math.floor((t - q.at) / STEP));
          else if (mode === "out")
            on = Math.min(on, SHADES - Math.floor((t - q.off) / (STEP * 0.5)));
          if (on <= 0) continue;
          let up = 0;
          if (touch.s) {
            // Letters rise by whole pixels, and each pixel keeps its own time.
            up = Math.round(touch.lift(q.mid) / cell) * cell;
            const near = touch.at(q.x + cell / 2, q.y + cell / 2 - up);
            const beat = Math.sin(now / 130 + q.seed * 40);
            if (near > 0.12)
              on = Math.max(1, on - Math.round(near * (1.3 + 1.5 * beat)));
          }
          g.fillStyle = `rgb(${ink} / ${clamp([0, 0.2, 0.45, 0.72, 1][on])})`;
          const x = snap(q.x);
          const y = snap(q.y - up);
          g.fillRect(x, y, snap(q.x + cell) - x, snap(q.y - up + cell) - y);
        }
      }
      return mode !== "rest" || busy || touch.s > 0;
    },
  };
}
