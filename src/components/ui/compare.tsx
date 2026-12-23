"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface Side {
  src: string;
  alt: string;
}
export interface CompareProps extends React.ComponentProps<"div"> {
  before: Side;
  after: Side;
  width: number;
  height: number;
  /** Turns true when the comparison comes on screen, which sweeps the divider into place. */
  show?: boolean;
  /** Where the divider comes to rest, in percent from the left. */
  rest?: number;
  label?: string;
}

/** Two pictures of the same thing with a divider to drag. It is a range input, so arrow keys work too. */
export function Compare({
  before,
  after,
  width,
  height,
  show = true,
  rest = 46,
  label = "How much of the old version to show",
  className,
  ...props
}: CompareProps) {
  const [at, setAt] = React.useState(rest);
  const touched = React.useRef(false);

  React.useEffect(() => {
    if (
      !show ||
      touched.current ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let raf = 0;
    let t0 = 0;
    const step = (now: number) => {
      t0 ||= now + 500;
      const t = Math.min(1, Math.max(0, (now - t0) / 1300));
      if (touched.current) return;
      setAt(100 + (rest - 100) * (1 - (1 - t) ** 4));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [show, rest]);

  return (
    <div
      data-slot="compare"
      className={cn(
        "relative overflow-hidden has-focus-visible:outline-3 has-focus-visible:outline-offset-4",
        className,
      )}
      style={{ aspectRatio: `${width} / ${height}` }}
      {...props}
    >
      <img
        src={after.src}
        alt={after.alt}
        width={width}
        height={height}
        className="absolute inset-0 size-full object-cover"
      />
      <img
        src={before.src}
        alt={before.alt}
        width={width}
        height={height}
        className="absolute inset-0 size-full object-cover"
        style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}
      />
      <span
        aria-hidden
        className="absolute inset-y-0 -ml-[1.5px] w-[3px] bg-white"
        style={{ left: `${at}%` }}
      >
        <span className="absolute top-1/2 left-1/2 flex size-9 -translate-1/2 items-center justify-center rounded-full bg-white text-black shadow-md">
          <svg
            viewBox="0 0 20 20"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7.5 6 3.5 10l4 4M12.5 6l4 4-4 4" />
          </svg>
        </span>
      </span>
      <input
        type="range"
        min={0}
        max={100}
        step={0.5}
        value={at}
        aria-label={label}
        aria-valuetext={`${Math.round(at)}%`}
        onChange={(e) => {
          touched.current = true;
          setAt(+e.target.value);
        }}
        className="absolute inset-0 m-0 size-full cursor-ew-resize touch-pan-y appearance-none opacity-0"
      />
    </div>
  );
}
