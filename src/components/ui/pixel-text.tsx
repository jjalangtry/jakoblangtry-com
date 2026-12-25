"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { readLettering } from "@/lib/text-fx/field";
import {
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
  /** How many pixels tall a capital letter is. Small text gets fewer, so they can still be seen. */
  rows?: number;
  /** Seconds the whole fade takes. */
  duration?: number;
  /** Appear in place, without the fade. */
  instant?: boolean;
  onShown?: () => void;
}

/**
 * The same letters on a grid of solid pixels. They arrive as a few big blocks that split, and split
 * again, until the letters are sharp. Around the pointer they go back to bigger blocks.
 */
export function PixelText({
  children,
  className,
  show,
  delay,
  rows = 20,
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

/** Block sizes, in pixels, from how the letters arrive to how they stay. */
const SIZES = [4, 2, 1];
const STEP = 0.16; // seconds between one split and the next
const LEAVE = 0.3;
/** The smallest pixel, in css px. */
const LEAST = 1.5;

interface Block {
  x: number;
  y: number;
  /** its solid squares at each of the sizes: x, y, x, y, … */
  squares: number[][];
  /** when it arrives, and when it leaves */
  at: number;
  off: number;
  /** the middle of its letter */
  mid: number;
  seed: number;
}

function pixels(s: Stage, rows: number, duration: number): Effect {
  const { letters, font, cap } = readLettering(s.text);
  // Whole screen pixels, so that every one of ours is the same size and has hard edges.
  const cell = Math.round(Math.max(LEAST, cap / rows) * s.dpr) / s.dpr;
  const big = SIZES[0];
  const fine = 6;
  const c = document.createElement("canvas");
  const blocks: Block[] = [];

  letters.forEach((l, li) => {
    // Each letter gets its own grid, so stems start on a whole pixel and stay sharp.
    const whole = (v: number) => Math.ceil(Math.ceil(v / cell - 0.15) / big);
    const up = whole(l.y - l.box.y) * big;
    const down = whole(l.box.y + l.box.h - l.y) * big;
    const wide = Math.max(1, Math.round(l.box.w / cell));
    const cols = Math.ceil(wide / big) * big;
    c.width = cols * fine;
    c.height = (up + down) * fine;
    const g = c.getContext("2d", { willReadFrequently: true })!;
    const k = fine / cell;
    g.setTransform(((wide * cell) / l.box.w) * k, 0, 0, k, 0, 0);
    g.font = font;
    g.fillText(l.ch, l.x - l.box.x, up * cell);
    const px = g.getImageData(0, 0, c.width, c.height).data;
    const cover = new Float32Array(cols * (up + down));
    for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++)
        cover[Math.floor(y / fine) * cols + Math.floor(x / fine)] +=
          px[(y * c.width + x) * 4 + 3] / (255 * fine * fine);
    /** how much of the square of `n` pixels at x, y is ink */
    const ink = (x: number, y: number, n: number) => {
      let sum = 0;
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) sum += cover[(y + j) * cols + x + i];
      return sum / (n * n);
    };
    const left = l.box.x + l.box.w / 2 - (wide * cell) / 2;
    const top = l.y - up * cell;
    for (let y = 0; y < up + down; y += big)
      for (let x = 0; x < cols; x += big) {
        const squares = SIZES.map((n) => {
          const out: number[] = [];
          for (let j = 0; j < big; j += n)
            for (let i = 0; i < big; i += n)
              if (ink(x + i, y + j, n) > (n === 1 ? 0.5 : 0.4))
                out.push(i * cell, j * cell);
          return out;
        });
        if (!squares.some((q) => q.length)) continue;
        blocks.push({
          x: left + x * cell,
          y: top + y * cell,
          squares,
          at:
            (left / s.w) * duration * 0.4 +
            rand(x + li * 40, y) * (duration * 0.6 - STEP * SIZES.length),
          off: rand(y + li * 17, x) * LEAVE,
          mid: l.box.x + l.box.w / 2,
          seed: rand(x + li * 31, y + 5),
        });
      }
  });

  let mode: "in" | "out" | "rest" = "rest";
  let visible = false;
  let t0 = 0;
  const touch = new Touch(s.size);
  const sharp = SIZES.length - 1;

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
      if (mode === "out" && t > LEAVE + STEP) mode = "rest";
      const { g, dpr, bleed } = s;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, g.canvas.width, g.canvas.height);
      const busy = touch.step(dt);
      if (mode !== "rest" || visible) {
        g.fillStyle = `rgb(${s.color.map((v) => Math.round(v * 255)).join(" ")})`;
        const snap = (v: number) => Math.round((v + bleed) * dpr);
        const half = (big * cell) / 2;
        for (const b of blocks) {
          let look = sharp;
          if (mode === "in") look = Math.floor((t - b.at) / STEP);
          else if (mode === "out")
            look = sharp - 1 - Math.floor((t - b.off) / (STEP / 2));
          if (look < 0) continue;
          let up = 0;
          if (touch.s) {
            // Letters rise by whole pixels, and each block keeps its own time.
            up = Math.round(touch.lift(b.mid) / cell) * cell;
            const near = touch.at(b.x + half, b.y + half - up);
            const beat = Math.sin(now / 260 + b.seed * 40) * 0.16;
            if (near > 0.12)
              look = Math.min(
                look,
                near + beat > 0.8 ? 0 : near + beat > 0.3 ? 1 : 2,
              );
          }
          look = Math.min(look, sharp);
          const x = snap(b.x);
          const y = snap(b.y - up);
          const size = Math.round(SIZES[look] * cell * dpr);
          const q = b.squares[look];
          for (let i = 0; i < q.length; i += 2)
            g.fillRect(
              x + Math.round(q[i] * dpr),
              y + Math.round(q[i + 1] * dpr),
              size,
              size,
            );
        }
      }
      return mode !== "rest" || busy || touch.s > 0;
    },
  };
}
