import { useEffect, useRef, type RefObject } from "react";
import { lines, rgb } from "./field";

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
  /**
   * Under a finger, hand over to the real text whenever nothing moves. With a mouse the drawing
   * stays, because letters that change hands under the pointer seem to change size.
   */
  restAsText?: boolean;
  /** Appear and disappear without moving, for a word that two views share. */
  instant?: boolean;
  /** Text that is simply there from the start. The effect only answers the pointer. */
  still?: boolean;
  /**
   * The pointer counts on the lines of letters, from their highest point to their lowest, and this
   * many css px around them. Leave it out and it counts on the whole box.
   */
  near?: number;
  /** The length effects are relative to. The font size unless given. */
  scale?: (box: DOMRect) => number;
  onShown?: () => void;
}

/* One animation loop for every effect on the page. It stops when nothing moves. */
const live = new Set<(now: number, dt: number) => boolean>();
let raf = 0;
let last = 0;
function tick(now: number) {
  // The first frame can carry a time from before it was asked for.
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;
  // An effect may ask to run again from inside its own frame. `raf` stays set until all of them
  // are done, so that never books a second frame next to this one.
  for (const f of [...live]) if (!f(now, dt)) live.delete(f);
  raf = live.size ? requestAnimationFrame(tick) : 0;
}
function run(f: (now: number, dt: number) => boolean) {
  live.add(f);
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
}

/* Where the mouse is, for every effect at once. Lettering asks for it instead of waiting for
   events of its own, so it also answers when it arrives under a mouse that is standing still, or
   when something lies on top of it. */
let mouse: { x: number; y: number; down: boolean; touch: boolean } | null =
  null;
const watching = new Set<() => void>();
const note = (e: PointerEvent) => {
  const touch = e.pointerType === "touch";
  const up = e.type === "pointerup" || e.type === "pointercancel";
  // A finger that lifts is gone. A mouse that lets go is still there.
  mouse =
    touch && up
      ? null
      : { x: e.clientX, y: e.clientY, down: e.buttons > 0, touch };
  for (const f of watching) f();
};
const gone = (e: PointerEvent) => {
  if (e.relatedTarget) return;
  mouse = null;
  for (const f of watching) f();
};
const EVENTS = [
  "pointermove",
  "pointerdown",
  "pointerup",
  "pointercancel",
] as const;
function watch(f: () => void) {
  if (!watching.size) {
    // Heard on the way down, so that an effect already knows when its own text is pressed.
    for (const e of EVENTS)
      addEventListener(e, note, { passive: true, capture: true });
    document.addEventListener("pointerout", gone);
  }
  watching.add(f);
  return () => {
    watching.delete(f);
    if (watching.size) return;
    for (const e of EVENTS) removeEventListener(e, note, { capture: true });
    document.removeEventListener("pointerout", gone);
    mouse = null;
  };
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
    let over = false;
    let pressed = false;
    let grip: "over" | "held" | void;
    /** where the pointer counts, from the top left of the text */
    let spots: { x: number; y: number; w: number; h: number }[] = [];
    /** the size and screen that the drawing was made for */
    let made = "";
    const set = (v: string) => (r.dataset.fx = v);
    const hands = matchMedia("(hover: none)");
    const asText = () => !!opts.current.restAsText && hands.matches;

    /** Tells the effect where the pointer is, if it is on the text or right next to it. */
    const feel = () => {
      if (!fx?.point || !shown) return;
      let p: Pointer | null = null;
      if (mouse) {
        const b = t.getBoundingClientRect();
        const x = mouse.x - b.left;
        const y = mouse.y - b.top;
        const by = opts.current.near ?? 0;
        if (
          grip === "held" ||
          spots.some(
            (s) =>
              x > s.x - by &&
              y > s.y - by &&
              x < s.x + s.w + by &&
              y < s.y + s.h + by,
          )
        )
          p = { x, y, down: mouse.down && pressed, touch: mouse.touch };
      }
      if (!p && !over) return;
      over = !!p;
      if (over) set("live");
      grip = fx.point(p);
      r.style.cursor = grip ? (grip === "held" ? "grabbing" : "grab") : "";
      run(frame);
    };
    const frame = (now: number, dt: number) => {
      if (!fx) return false;
      // The page may still be moving under the pointer.
      if (entering) feel();
      const busy = fx.frame(now, dt);
      if (busy) return true;
      if (entering) {
        entering = false;
        opts.current.onShown?.();
      }
      if (!shown) set("off");
      else if (asText() && !over) set("text");
      return false;
    };
    const apply = () => {
      clearTimeout(timer);
      if (!fx || want === shown) return;
      if (opts.current.still) {
        shown = want;
        fx.settle();
        set(asText() ? "text" : "live");
        run(frame);
        feel();
      } else if (opts.current.instant) {
        shown = want;
        entering = false;
        if (want) {
          set("live");
          fx.settle();
          run(frame);
          feel();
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
        shown = entering = over = false;
        grip = undefined;
        r.style.cursor = "";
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
      spots =
        opts.current.near === undefined
          ? [{ x: 0, y: 0, w: box.width, h: box.height }]
          : lines(t);
      let next: Effect | null = null;
      if (g && box.width && !calm.matches) {
        c.width = Math.ceil((box.width + bleed * 2) * dpr);
        c.height = Math.ceil((box.height + bleed * 2) * dpr);
        // In em, so that it grows and shrinks with the text until it is drawn again.
        const em = parseFloat(getComputedStyle(c).fontSize);
        const at = (px: number) => `${px / em}em`;
        c.style.cssText = `left:${at(box.left - home.left - bleed)};top:${at(box.top - home.top - bleed)};width:${at(c.width / dpr)};height:${at(c.height / dpr)}`;
        next = await makeRef.current({
          text: t,
          g,
          w: box.width,
          h: box.height,
          bleed,
          dpr,
          size,
          color: rgb(cs.color),
          ground: rgb(opts.current.ground ?? "#ffffff", t),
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

    // Only a press that starts on the text can take hold of it.
    const down = (e: PointerEvent) => {
      if (e.button) return;
      pressed = true;
      feel();
      if (grip === "held") r.setPointerCapture(e.pointerId);
    };
    const up = () => {
      pressed = false;
      feel();
    };
    // Pulling a letter should not select the text under it.
    const press = (e: MouseEvent) => {
      if (grip === "held") e.preventDefault();
    };
    const unwatch = watch(feel);
    r.addEventListener("pointerdown", down);
    r.addEventListener("mousedown", press);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);

    /** Draws it again if the text has another size now, or is on a screen of another density. */
    const check = () => {
      const w = Math.round(t.getBoundingClientRect().width * 2);
      const now = `${w} ${getComputedStyle(t).fontSize} ${devicePixelRatio}`;
      if (!w || now === made) return;
      const first = !made;
      made = now;
      clearTimeout(settleTimer);
      settleTimer = window.setTimeout(build, first ? 0 : 140);
    };
    // The root, because browsers don't report the size of inline text.
    const ro = new ResizeObserver(check);
    ro.observe(r);
    addEventListener("resize", check);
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
    // The other theme has other colours.
    const dark = matchMedia("(prefers-color-scheme: dark)");
    dark.addEventListener("change", build);

    return () => {
      dead = true;
      clearTimeout(timer);
      clearTimeout(settleTimer);
      live.delete(frame);
      ro.disconnect();
      removeEventListener("resize", check);
      io?.disconnect();
      calm.removeEventListener("change", build);
      dark.removeEventListener("change", build);
      unwatch();
      r.removeEventListener("pointerdown", down);
      r.removeEventListener("mousedown", press);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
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

/** How far around the pointer lettering answers it, and how high a letter rises, in em. */
const REACH = 0.42;
const LIFT = 0.1;

/**
 * The pointer as lettering feels it, the same in every material: letters rise under it and the
 * ink, the paint or the pixels around it change. It takes hold at once, stays for as long as the
 * pointer does, moving or not, and lets go slowly.
 */
export class Touch {
  x = 0;
  y = 0;
  /** how strongly it is felt, 0 to 1 */
  s = 0;
  reach: number;
  private to: Pointer | null = null;
  constructor(private size: number) {
    this.reach = size * REACH;
  }
  point(p: Pointer | null) {
    if (p && this.s < 0.02) {
      this.x = p.x;
      this.y = p.y;
    }
    this.to = p;
  }
  /** Moves on by `dt` seconds. True while it is still changing. */
  step(dt: number) {
    const goal = this.to ? 1 : 0;
    this.s += (goal - this.s) * (1 - Math.exp(-dt * (goal ? 14 : 5)));
    let far = 0;
    if (this.to) {
      const k = 1 - Math.exp(-dt * 20);
      const dx = this.to.x - this.x;
      const dy = this.to.y - this.y;
      this.x += dx * k;
      this.y += dy * k;
      far = Math.hypot(dx, dy);
    }
    if (Math.abs(goal - this.s) < 0.004) this.s = goal;
    return this.s !== goal || far > 0.2;
  }
  /** How strongly something at this place feels it. */
  at(x: number, y = this.y) {
    if (!this.s) return 0;
    const dx = (x - this.x) / this.reach;
    const dy = (y - this.y) / this.reach;
    return this.s * Math.exp(-dx * dx - dy * dy);
  }
  /** How far a letter centred here has risen, in css px. */
  lift(x: number) {
    return this.at(x) * this.size * LIFT;
  }
  reset() {
    this.s = 0;
    this.to = null;
  }
}
