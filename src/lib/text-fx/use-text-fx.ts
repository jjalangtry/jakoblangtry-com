import { useEffect, useRef, type RefObject } from "react";
import { rgb } from "./field";

/** What an effect gets to draw on. Lengths are css px, measured from the top left of the text. */
export interface Stage {
  text: HTMLElement;
  g: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** room around the text for swelling and shadows */
  bleed: number;
  dpr: number;
  size: number;
  color: [number, number, number];
  ground: [number, number, number];
}
export interface Pointer {
  x: number;
  y: number;
  down: boolean;
  /** a finger, which may be about to scroll the page */
  touch: boolean;
}
export interface Effect {
  enter(now: number): void;
  leave(now: number): void;
  /** jump straight to the finished look */
  settle(): void;
  /** draw one frame; return true while there is more to come */
  frame(now: number, dt: number): boolean;
  /** Returns "over" when the pointer could take hold of something and "held" once it has. */
  point?(p: Pointer | null): "over" | "held" | void;
  dispose?(): void;
}
export interface FxOptions {
  /** Leave it out to play when the text scrolls into view. */
  show?: boolean;
  /** Seconds to wait before the entrance. */
  delay?: number;
  /** Colour behind the text, for bounce light and shadow. */
  ground?: string;
  /** Room around the text, in em. */
  bleed: number;
  /** Hand over to the real text once the entrance ends. */
  restAsText?: boolean;
  /** Appear and disappear without moving, for a word that two views share. */
  instant?: boolean;
  /** The length effects are relative to. The font size unless given. */
  scale?: (box: DOMRect) => number;
  onShown?: () => void;
}

/* One animation loop for every effect on the page. It stops when nothing moves. */
const live = new Set<(now: number, dt: number) => boolean>();
let raf = 0;
let last = 0;
function tick(now: number) {
  raf = 0;
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  for (const f of [...live]) if (!f(now, dt)) live.delete(f);
  if (live.size) raf = requestAnimationFrame(tick);
}
function run(f: (now: number, dt: number) => boolean) {
  live.add(f);
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
}

type Make = (stage: Stage) => Promise<Effect | null> | Effect | null;

/**
 * Runs a canvas effect over real text. The text stays in the page the whole time: it can be
 * selected, searched and read aloud, and it is what shows if the effect cannot run.
 *
 * `data-fx` on the root says what is on screen: wait, live, text, off or plain.
 */
export function useTextFx<T extends HTMLElement>(
  make: Make,
  options: FxOptions,
  key: unknown,
): {
  root: RefObject<T | null>;
  text: RefObject<HTMLSpanElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
} {
  const root = useRef<T>(null);
  const text = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const opts = useRef(options);
  opts.current = options;
  const makeRef = useRef(make);
  makeRef.current = make;
  const setShow = useRef<(on: boolean) => void>(undefined);

  useEffect(() => {
    const r = root.current!;
    const t = text.current!;
    const c = canvas.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let fx: Effect | null = null;
    let want = opts.current.show ?? false;
    let shown = false;
    let entering = false;
    let dead = false;
    let seq = 0;
    let timer = 0;
    let settleTimer = 0;
    const set = (v: string) => (r.dataset.fx = v);

    const frame = (now: number, dt: number) => {
      if (!fx) return false;
      const busy = fx.frame(now, dt);
      if (busy) return true;
      if (entering) {
        entering = false;
        opts.current.onShown?.();
      }
      if (!shown) set("off");
      else if (opts.current.restAsText) set("text");
      return false;
    };
    const apply = () => {
      clearTimeout(timer);
      if (!fx || want === shown) return;
      if (opts.current.instant) {
        shown = want;
        entering = false;
        if (want) {
          set("live");
          fx.settle();
          run(frame);
        } else set("off");
      } else if (want) {
        timer = window.setTimeout(
          () => {
            shown = entering = true;
            set("live");
            fx?.enter(performance.now());
            run(frame);
          },
          (opts.current.delay ?? 0) * 1000,
        );
      } else {
        shown = entering = false;
        set("live");
        fx.leave(performance.now());
        run(frame);
      }
    };
    setShow.current = (on) => {
      want = on;
      if (r.dataset.fx === "plain") r.style.opacity = on ? "" : "0";
      apply();
    };

    const build = async () => {
      const me = ++seq;
      const cs = getComputedStyle(t);
      await document.fonts
        .load(
          `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`,
          t.textContent ?? "",
        )
        .catch(() => {});
      if (dead || me !== seq) return;
      const box = t.getBoundingClientRect();
      const home = r.getBoundingClientRect();
      const size = opts.current.scale?.(box) ?? parseFloat(cs.fontSize);
      const bleed = Math.ceil(size * opts.current.bleed);
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const g = c.getContext("2d");
      let next: Effect | null = null;
      if (g && box.width && !calm.matches) {
        c.width = Math.ceil((box.width + bleed * 2) * dpr);
        c.height = Math.ceil((box.height + bleed * 2) * dpr);
        c.style.cssText = `left:${box.left - home.left - bleed}px;top:${box.top - home.top - bleed}px;width:${c.width / dpr}px;height:${c.height / dpr}px`;
        next = await makeRef.current({
          text: t,
          g,
          w: box.width,
          h: box.height,
          bleed,
          dpr,
          size,
          color: rgb(cs.color),
          ground: rgb(opts.current.ground ?? "#ffffff"),
        });
      }
      if (dead || me !== seq) return next?.dispose?.();
      fx?.dispose?.();
      fx = next;
      if (!fx) {
        set("plain");
        r.style.opacity = want ? "" : "0";
        if (want) opts.current.onShown?.();
      } else if (shown) {
        fx.settle();
        run(frame);
      } else {
        apply();
      }
    };

    let grip: "over" | "held" | void;
    const point = (e: PointerEvent, over: boolean) => {
      if (!fx?.point || !shown || entering) return;
      const b = t.getBoundingClientRect();
      if (over && opts.current.restAsText) set("live");
      grip = fx.point(
        over
          ? {
              x: e.clientX - b.left,
              y: e.clientY - b.top,
              down: e.buttons > 0,
              touch: e.pointerType === "touch",
            }
          : null,
      );
      r.style.cursor = grip ? (grip === "held" ? "grabbing" : "grab") : "";
      run(frame);
    };
    const move = (e: PointerEvent) => point(e, true);
    const out = (e: PointerEvent) => point(e, false);
    const down = (e: PointerEvent) => {
      if (e.button) return;
      point(e, true);
      if (grip === "held") r.setPointerCapture(e.pointerId);
    };
    // Pulling a letter should not select the text under it.
    const press = (e: MouseEvent) => {
      if (grip === "held") e.preventDefault();
    };
    r.addEventListener("pointermove", move);
    r.addEventListener("pointerdown", down);
    r.addEventListener("mousedown", press);
    r.addEventListener("pointerup", out);
    r.addEventListener("pointercancel", out);
    r.addEventListener("pointerleave", out);

    let W = 0;
    const ro = new ResizeObserver(() => {
      const w = t.getBoundingClientRect().width;
      if (Math.abs(w - W) < 0.5) return;
      const first = !W;
      W = w;
      clearTimeout(settleTimer);
      settleTimer = window.setTimeout(build, first ? 0 : 140);
    });
    ro.observe(t);
    let io: IntersectionObserver | undefined;
    if (opts.current.show === undefined) {
      io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          io?.disconnect();
          setShow.current?.(true);
        },
        { threshold: 0.4 },
      );
      io.observe(r);
    }
    calm.addEventListener("change", build);

    return () => {
      dead = true;
      clearTimeout(timer);
      clearTimeout(settleTimer);
      live.delete(frame);
      ro.disconnect();
      io?.disconnect();
      calm.removeEventListener("change", build);
      r.removeEventListener("pointermove", move);
      r.removeEventListener("pointerdown", down);
      r.removeEventListener("mousedown", press);
      r.removeEventListener("pointerup", out);
      r.removeEventListener("pointercancel", out);
      r.removeEventListener("pointerleave", out);
      fx?.dispose?.();
    };
  }, [key]);

  useEffect(() => {
    if (options.show !== undefined) setShow.current?.(options.show);
  }, [options.show]);

  return { root, text, canvas };
}

export const fxRoot = "group/fx relative inline-block";
export const fxText =
  "[-webkit-text-fill-color:transparent] group-data-[fx=plain]/fx:[-webkit-text-fill-color:currentcolor] group-data-[fx=text]/fx:[-webkit-text-fill-color:currentcolor]";
export const fxCanvas =
  "pointer-events-none absolute max-w-none select-none group-data-[fx=off]/fx:invisible group-data-[fx=plain]/fx:invisible group-data-[fx=text]/fx:invisible";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** 0 to 1 with a little overshoot, `t` in seconds. */
export const spring = (t: number, freq = 13, damp = 6.5) =>
  t <= 0
    ? 0
    : 1 -
      Math.exp(-damp * t) *
        (Math.cos(freq * t) + (damp / freq) * Math.sin(freq * t));
/** Steady noise per index, so every visit looks the same. */
export const rand = (i: number, j = 0) => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
