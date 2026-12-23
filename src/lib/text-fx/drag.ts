import { useEffect, type RefObject } from "react";
import { clamp } from "./use-text-fx";

/** How long a finger rests on something to pick it up, in ms. */
const REST = 170;

/**
 * Picks an element up by the shapes painted in it. It swings with the hand, keeps going when
 * thrown, bounces off the edges of the window and stays where it stops. Double-click sends it
 * home, and so does turning `show` off. A finger has to rest on it for a moment first, so that a
 * swipe across it still turns the page.
 */
export function useDrag(
  root: RefObject<HTMLElement | null>,
  on: boolean,
  show?: boolean,
) {
  useEffect(() => {
    const el = root.current;
    if (!on || !el || show === false) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const p = { x: 0, y: 0, vx: 0, vy: 0, turn: 0, spin: 0 };
    const grab = { x: 0, y: 0 };
    let box = { l: 0, r: 0, t: 0, b: 0 };
    let held = false;
    let home = false;
    let raf = 0;
    let last = 0;
    let was = { x: 0, y: 0 };
    let rest = 0;
    let finger = { x: 0, y: 0 };

    const painted = (e: Event) =>
      e.target instanceof SVGElement && el.contains(e.target);
    const write = () => {
      el.style.translate = p.x || p.y ? `${p.x}px ${p.y}px` : "";
      el.style.rotate = p.turn ? `${p.turn}deg` : "";
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    function frame(now: number) {
      raf = 0;
      const dt = clamp((now - last) / 1000, 0.001, 0.04);
      last = now;
      if (held) {
        const mix = 1 - Math.exp(-dt * 22);
        p.vx += ((p.x - was.x) / dt - p.vx) * mix;
        p.vy += ((p.y - was.y) / dt - p.vy) * mix;
        was = { x: p.x, y: p.y };
      } else if (home) {
        p.vx += (-p.x * 120 - p.vx * 15) * dt;
        p.vy += (-p.y * 120 - p.vy * 15) * dt;
      } else {
        const drag = Math.exp(-dt * 3.4);
        p.vx *= drag;
        p.vy *= drag;
      }
      if (!held) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (!home) {
          if (p.x < box.l || p.x > box.r) p.vx *= -0.55;
          if (p.y < box.t || p.y > box.b) p.vy *= -0.55;
          p.x = clamp(p.x, box.l, box.r);
          p.y = clamp(p.y, box.t, box.b);
        }
      }
      const lean = held || !home ? clamp(p.vx * 0.014, -16, 16) : 0;
      p.spin += ((lean - p.turn) * 130 - p.spin * 11) * dt;
      p.turn += p.spin * dt;
      const still =
        Math.hypot(p.vx, p.vy) < 6 &&
        Math.abs(p.turn) + Math.abs(p.spin) < 0.4 &&
        (!home || Math.hypot(p.x, p.y) < 0.5);
      if (still && !held) {
        p.vx = p.vy = p.turn = p.spin = 0;
        if (home) p.x = p.y = 0;
        home = false;
      } else raf = requestAnimationFrame(frame);
      write();
    }

    const down = (e: PointerEvent) => {
      if (e.button || !painted(e)) return;
      const on = e.target as Element;
      finger = { x: e.clientX, y: e.clientY };
      clearTimeout(rest);
      if (e.pointerType !== "touch") take(on, e.pointerId);
      else if (e.isPrimary)
        rest = window.setTimeout(() => take(on, e.pointerId), REST);
    };
    const take = (on: Element, id: number) => {
      rest = 0;
      try {
        on.setPointerCapture(id);
      } catch {
        return; // the finger is already gone
      }
      const b = el.getBoundingClientRect();
      // At least two thirds of it stays inside the window.
      const w = b.width / 3;
      const h = b.height / 3;
      box = {
        l: p.x - b.left - w,
        r: p.x + innerWidth - b.right + w,
        t: p.y - b.top - h,
        b: p.y + innerHeight - b.bottom + h,
      };
      held = true;
      home = false;
      el.dataset.held = "";
      grab.x = finger.x - p.x;
      grab.y = finger.y - p.y;
      was = { x: p.x, y: p.y };
      p.vx = p.vy = 0;
      wake();
    };
    const move = (e: PointerEvent) => {
      if (rest && Math.hypot(e.clientX - finger.x, e.clientY - finger.y) > 7) {
        clearTimeout(rest);
        rest = 0;
      }
      if (!held) return;
      p.x = clamp(e.clientX - grab.x, box.l, box.r);
      p.y = clamp(e.clientY - grab.y, box.t, box.b);
      write();
    };
    const up = () => {
      clearTimeout(rest);
      rest = 0;
      if (!held) return;
      held = false;
      delete el.dataset.held;
      const speed = Math.hypot(p.vx, p.vy);
      if (calm.matches) p.vx = p.vy = 0;
      else if (speed > 2600) {
        p.vx *= 2600 / speed;
        p.vy *= 2600 / speed;
      }
      wake();
    };
    const back = (e: MouseEvent) => {
      if (!painted(e)) return;
      home = true;
      wake();
    };
    // Once it is picked up the finger moves the drawing and not the page.
    const hold = (e: Event) => {
      if (held && e.cancelable) e.preventDefault();
    };
    const reset = () => {
      clearTimeout(rest);
      rest = 0;
      cancelAnimationFrame(raf);
      raf = 0;
      held = home = false;
      delete el.dataset.held;
      Object.assign(p, { x: 0, y: 0, vx: 0, vy: 0, turn: 0, spin: 0 });
      write();
    };
    write();
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("dblclick", back);
    el.addEventListener("touchmove", hold, { passive: false });
    el.addEventListener("contextmenu", hold);
    addEventListener("resize", reset);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("dblclick", back);
      el.removeEventListener("touchmove", hold);
      el.removeEventListener("contextmenu", hold);
      clearTimeout(rest);
      removeEventListener("resize", reset);
      cancelAnimationFrame(raf);
      held = false;
      delete el.dataset.held;
      // It leaves from where it lies. Once it is gone, it goes back for next time.
      setTimeout(() => {
        el.style.translate = el.style.rotate = "";
      }, 550);
    };
  }, [root, on, show]);
}
