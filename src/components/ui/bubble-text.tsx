"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { bodies } from "@/lib/text-fx/bodies";
import { detail, readLettering, silhouette } from "@/lib/text-fx/field";
import { fxCanvas, fxRoot, fxText, useTextFx } from "@/lib/text-fx/use-text-fx";

export interface BubbleTextProps extends React.ComponentProps<"span"> {
  /** Leave it out to play when the text scrolls into view. */
  show?: boolean;
  delay?: number;
  /** Extra air, in em. Makes thin strokes fat enough to hold it. */
  swell?: number;
  /** How far a letter can be pulled out of line, in em. It springs back when let go. */
  pull?: number;
  /** Seconds between one letter and the next. */
  stagger?: number;
  /** Appear in place, without the bubbles. */
  instant?: boolean;
  /** Colour behind the text. It bounces back up into the shine. */
  ground?: string;
  onShown?: () => void;
}

/**
 * Air bubbles rise, find the strokes of each letter and merge into it. Pull a letter and it
 * stretches, drags its neighbours along and springs back. Works with any font.
 */
export function BubbleText({
  children,
  className,
  show,
  delay,
  swell = 0.03,
  pull = 0.4,
  stagger = 0.11,
  instant,
  ground,
  onShown,
  ...props
}: BubbleTextProps) {
  const { root, text, canvas } = useTextFx<HTMLSpanElement>(
    async (s) => {
      const { letters, font } = readLettering(s.text);
      const fat = s.size * swell;
      return bodies(
        letters.map((l, i) => ({
          at: i * stagger,
          color: s.color,
          shape: silhouette(
            l.box,
            fat + s.size * 0.06,
            detail(l.box, s.dpr),
            (g) => {
              g.font = font;
              g.lineWidth = fat * 2;
              g.fillText(l.ch, l.x, l.y);
              if (fat) g.strokeText(l.ch, l.x, l.y);
            },
          ),
        })),
        { ...s, pull },
      );
    },
    { show, delay, ground, instant, bleed: 0.4 + pull, onShown },
    `${children} ${swell} ${pull} ${stagger} ${ground}`,
  );
  return (
    <span
      ref={root}
      data-slot="bubble-text"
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
