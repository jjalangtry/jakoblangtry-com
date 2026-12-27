import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { night, vars } from "./night";

export interface PageColors {
  bg: string;
  ink: string;
  soft: string;
  /** the two words of the title, where they need colours of their own */
  role?: string;
  name?: string;
  /** the outline of bubble lettering */
  line?: string;
}
export interface PagesState {
  /** one screen per page, held still while the scroll changes what is on it */
  paged: boolean;
  /** the page whose lettering is up, or -1 while two pages trade places */
  active: number;
  /** the page nearest the scroll position */
  near: number;
  /** the two pages that are trading places, the lower one first */
  between: number[];
  /** for scrolling normally: the pages that have been on screen */
  seen: number[];
  /** `level[i]` says the titles of pages i and i + 1 sit in the same place */
  level: boolean[];
  /** which page across each project is showing; 0 is its cover */
  side: number[];
}
/** Where a finger is, and which way it turned out to be going. */
interface Swipe {
  id: number;
  x: number;
  y: number;
  axis: "" | "x" | "y";
  /** it began on something that moves sideways itself */
  own: boolean;
  page: number;
  /** where the pages were, and which one they were at or on the way to */
  from: number;
  home: number;
  /** Where the finger came down. */
  down: { x: number; y: number };
  trail: { x: number; y: number; t: number }[];
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * Turns a stack of sections into pages, with a colour change in blocks from one to the next.
 *
 * With a mouse, the pages follow the window's own scrolling and its snapping. Under a finger
 * they follow the finger and nothing scrolls. Safari on iOS snaps back to the page it came from
 * when the page changes on the way (WebKit bugs 173830, 245722 and 300086), and this one always
 * does.
 *
 * A link to a page further off turns straight to it. The pages in between never show, up and down
 * or sideways.
 *
 * `colors[i]` holds the colours of page i, then of each page to the side of it.
 */
export function usePages(
  main: RefObject<HTMLElement | null>,
  ground: RefObject<HTMLCanvasElement | null>,
  colors: PageColors[][],
): PagesState & { turn: (by: number) => void } {
  const turner = useRef<(by: number) => void>(undefined);
  /** Turns the pages of the project on screen to the side. */
  const turn = useCallback((by: number) => turner.current?.(by), []);
  const [state, setState] = useState<PagesState>({
    paged: false,
    active: -1,
    near: 0,
    between: [0, 1],
    seen: [],
    level: [],
    side: [],
  });

  useEffect(() => {
    const root = document.documentElement;
    const canvas = ground.current!;
    const g = canvas.getContext("2d", { alpha: false })!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = matchMedia("(pointer: coarse)");
    const dark = matchMedia("(prefers-color-scheme: dark)");
    const pages = [
      ...main.current!.querySelectorAll<HTMLElement>("[data-page]"),
    ].map((el) => ({
      el,
      view: el.querySelector<HTMLElement>(".view")!,
      track: el.querySelector<HTMLElement>(".track"),
      panels: [...el.querySelectorAll<HTMLElement>(".panel")],
      stages: [...el.querySelectorAll<HTMLElement>(".stage, .figure")],
      title: el.querySelector<HTMLElement>("h1,h2")!,
      fades: [...el.querySelectorAll<HTMLElement>("[data-fade]")],
      top: 0,
      /** which page to the side is on */
      side: 0,
      /** where the track is on its way there; only used under a finger */
      x: 0,
      /** on the way to a side page further off: page `from` stands where page `via` belongs */
      hop: null as { from: number; via: number; to: number } | null,
    }));
    let vw = 0;
    let vh = 0;
    let step = 1;
    let paged = false;
    let touch = false;
    let swipe: Swipe | null = null;
    let prog = 0;
    let target = 0;
    /** A turn between two pages that are not neighbours. `prog` is already where it ends. */
    let leap: { lo: number; hi: number; t: number; to: number } | null = null;
    /** the page a link or a key asked for, until the way there is clear */
    let dest = -1;
    let dir = 1;
    let last = 0;
    let raf = 0;
    let settling = 0;
    let current = -1;
    let tone: PageColors | undefined;

    const smoothly = (): ScrollBehavior => (calm.matches ? "auto" : "smooth");
    /** colours that something on a page has changed */
    const changed = new Map<HTMLElement, PageColors>();
    const colorsOf = (i: number) => {
      const { side, panels } = pages[i];
      const day = changed.get(panels[side]) ?? colors[i][side] ?? colors[i][0];
      return dark.matches ? night(day) : day;
    };
    const publish = (next: Partial<PagesState>) =>
      setState((s) =>
        (Object.keys(next) as (keyof PagesState)[]).some(
          (k) => String(s[k]) !== String(next[k]),
        )
          ? { ...s, ...next }
          : s,
      );
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    function layout() {
      const was = paged;
      touch = coarse.matches;
      vw = root.clientWidth;
      // Hold the pages still only when everything on them fits on this screen.
      root.classList.remove("paged");
      root.classList.toggle("touch", touch);
      root.classList.add("fitting");
      for (const p of pages) for (const f of p.fades) f.style.cssText = "";
      // Every page is at least a screen high, and some are too full for it.
      const screen = Math.min(...pages.map((p) => p.el.offsetHeight));
      // A page that is too full for the screen leaves out what it can.
      const details = pages.flatMap((p) => p.panels.slice(1));
      for (const q of details) q.classList.remove("tight");
      const full = details.filter((q) => q.offsetHeight > screen + 1);
      for (const q of full) q.classList.add("tight");
      const fits = pages.every(
        (p) =>
          p.view.offsetHeight <= screen + 1 &&
          p.stages.every((s) => s.offsetHeight >= 72),
      );
      root.classList.remove("fitting");
      paged = fits && !calm.matches && screen >= 480;
      if (!paged) for (const q of full) q.classList.remove("tight");
      root.classList.toggle("paged", paged);
      vh = canvas.clientHeight;
      canvas.width = vw;
      canvas.height = vh;
      step = paged ? screen : innerHeight;
      for (const p of pages) p.top = p.el.offsetTop;
      // Between one way of paging and the other, stay on the same page.
      if (touch && was && !paged)
        pages[current]?.el.scrollIntoView({ behavior: "instant" });
      if (!paged || !was) {
        leap = null;
        dest = -1;
      }
      if (touch && paged && !was) {
        if (current >= 0) target = prog = current;
        scrollTo({ top: 0, behavior: "instant" });
      }
      for (const [i, p] of pages.entries()) {
        if (!p.track) continue;
        land(i);
        if (touch) place(i);
        // A new width moves every page across.
        else {
          p.track.style.transform = "";
          for (const q of p.panels) q.style.visibility = "";
          if (p.side)
            p.track.scrollTo({
              left: p.side * p.track.clientWidth,
              behavior: "instant",
            });
        }
      }
      const tops = pages.map((p) => p.title.getBoundingClientRect().top);
      publish({
        paged,
        level: tops.map((t, i) => paged && Math.abs(t - tops[i + 1]) < 1),
      });
      wake();
    }

    function read() {
      wake();
      if (touch && paged) return;
      const y = scrollY;
      let i = 0;
      while (i < pages.length - 1 && pages[i + 1].top <= y + 0.5) i++;
      const next = pages[i + 1];
      target = next ? i + clamp((y + step - next.top) / step) : i;
    }

    /** Puts a track where its `x` says. Only the pages in sight are there at all. */
    function place(i: number) {
      const { track, panels, x, side, hop } = pages[i];
      track!.style.transform = x ? `translate3d(${-x * 100}%,0,0)` : "";
      panels.forEach((q, j) => {
        const at = j === hop?.from ? hop.via : j;
        const seen = Math.abs(x - at) < 1 || j === side;
        q.style.visibility = seen && j !== hop?.via ? "" : "hidden";
      });
    }

    /** Moves the side page on screen next to the one it is to give way to. */
    function hop(i: number, to: number) {
      const p = pages[i];
      const from = p.side;
      const via = to - Math.sign(to - from);
      p.hop = { from, via, to };
      p.panels[from].style.transform = `translateX(${(via - from) * 100}%)`;
      p.panels[via].style.visibility = "hidden";
      if (touch) p.x += via - from;
      else
        p.track!.scrollTo({
          left: via * p.track!.clientWidth,
          behavior: "instant",
        });
    }
    /** Puts the pages of a track back in their own places. */
    function land(i: number) {
      const p = pages[i];
      if (!p.hop) return;
      p.panels[p.hop.from].style.transform = "";
      p.panels[p.hop.via].style.visibility = "";
      p.hop = null;
      if (touch) place(i);
    }

    const setSide = (i: number, to: number) => {
      const p = pages[i];
      if (p.side === to) return;
      p.side = to;
      publish({ side: pages.map((q) => q.side) });
      wake();
    };

    /** Goes to a page, and to one of the pages beside it: that one without a slide if `straight`. */
    function go(i: number, side?: number, now = false, straight = false) {
      const p = pages[i];
      const jump = now || calm.matches;
      const away = !!leap || Math.abs(prog - i) >= 1;
      const far = !!leap || Math.abs(prog - i) > 1;
      if (now) leap = null;
      dest = paged && far && !now ? i : -1;
      if (touch && paged) {
        target = i;
        if (jump) prog = i;
      } else if (now || i !== current || Math.abs(target - i) > 0.01)
        p.el.scrollIntoView({ behavior: now || far ? "instant" : smoothly() });
      if (side === undefined || !p.track) return wake();
      const to = clamp(side, 0, p.panels.length - 1);
      land(i);
      const still = jump || straight || (away && i !== current);
      if (!still && Math.abs(to - p.side) > 1) hop(i, to);
      if (touch) {
        if (still) p.x = to;
        setSide(i, to);
        place(i);
      } else {
        if (p.hop) setSide(i, to);
        p.track.scrollTo({
          left: to * p.track.clientWidth,
          behavior: still ? "instant" : smoothly(),
        });
        // Whatever the browser had moved it by itself is added to the jump, so once that has
        // stopped it jumps again.
        if (straight)
          setTimeout(() => {
            if (p.side === to && !p.hop)
              p.track!.scrollTo({
                left: to * p.track!.clientWidth,
                behavior: "instant",
              });
          }, 60);
      }
      wake();
    }
    turner.current = (by) => {
      const p = pages[current];
      if (p?.track) go(current, p.side + by);
    };

    function setCurrent(i: number) {
      const next = colorsOf(i);
      if (next !== tone) {
        tone = next;
        root.style.setProperty("--bg", next.bg);
        root.style.setProperty("--ink", next.ink);
        root.style.setProperty("--soft", next.soft);
        document
          .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
          .forEach((m) => (m.content = next.bg));
      }
      if (i === current) return;
      current = i;
      pages.forEach((p, j) => p.el.classList.toggle("on", j === i));
    }

    /** Once everything is still, the address names the page on screen, to share or reload. */
    function address() {
      if (!paged || swipe || !root.classList.contains("settled")) return;
      if (target !== Math.round(target)) return;
      const { el, panels, side } = pages[current];
      const id = current || side ? panels[side]?.id || el.id : "";
      if (location.hash.slice(1) !== id)
        history.replaceState(
          history.state,
          "",
          id ? `#${id}` : location.pathname + location.search,
        );
    }

    function drawGround(a: PageColors, b: PageColors, t: number) {
      g.fillStyle = a.bg;
      g.fillRect(0, 0, vw, vh);
      const k = clamp((t - 0.14) / 0.72);
      if (k <= 0) return;
      g.fillStyle = b.bg;
      if (k >= 1) return g.fillRect(0, 0, vw, vh);
      const cell = Math.max(vw, vh) / 26;
      const cols = Math.ceil(vw / cell);
      const rows = Math.ceil(vh / cell);
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const order = (1 - (y + 0.5) / rows) * 0.62 + hash(x, y) * 0.38;
          const s = clamp((k * 1.35 - order) / 0.35);
          if (s <= 0) continue;
          const z = Math.ceil(cell * s) + (s >= 1 ? 1 : 0);
          g.fillRect(
            Math.round((x + 0.5) * cell - z / 2),
            Math.round((y + 0.5) * cell - z / 2),
            z,
            z,
          );
        }
    }

    function frame(now: number) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;

      // Sideways, under a finger: with it while it is down, then on to the page it chose.
      if (touch)
        pages.forEach((p, i) => {
          if (!p.track || p.x === p.side) return;
          if (swipe?.axis === "x" && swipe.page === i) return;
          const gap = p.side - p.x;
          if (calm.matches || Math.abs(gap) < 0.0008) p.x = p.side;
          else {
            p.x += gap * (1 - Math.exp(-dt * 11));
            wake();
          }
          if (p.x === p.side) land(i);
          place(i);
        });

      // Ease toward the target, slowly enough that each change can be seen.
      const ease = (gap: number, held = false) => {
        dir = Math.sign(gap);
        const cap = held ? 1 : dt * 1.55 * Math.max(1, Math.abs(gap) * 1.4);
        wake();
        return clamp(gap * (1 - Math.exp(-dt * (held ? 24 : 9))), -cap, cap);
      };
      // This close to a page nothing of the other one shows, so a waiting turn can begin.
      const close = 0.02;
      if (leap && dest >= 0) {
        // Asked for one of its two pages it goes there. For any other, it first clears the way.
        const ends = [leap.lo, leap.hi];
        leap.to = ends.includes(dest) ? ends.indexOf(dest) : Math.round(leap.t);
        prog = ends[leap.to];
        if (prog === dest) dest = -1;
      }
      if (leap) {
        const gap = leap.to - leap.t;
        if (Math.abs(gap) < (dest < 0 ? 0.0005 : close)) leap = null;
        else leap.t += ease(gap);
      }
      if (!leap) {
        let aim = target;
        if (dest >= 0) {
          const here = Math.round(prog);
          if (Math.abs(dest - prog) <= 1) dest = -1;
          else if (Math.abs(prog - here) > close) aim = here;
          else {
            const to = dest > here ? 1 : 0;
            leap = {
              lo: Math.min(here, dest),
              hi: Math.max(here, dest),
              t: 1 - to,
              to,
            };
            aim = prog = dest;
            dest = -1;
            leap.t += ease(to - leap.t);
          }
        }
        const gap = aim - prog;
        if (leap) wake();
        else if (!paged || Math.abs(gap) < 0.0005) prog = aim;
        else prog += ease(gap, swipe?.axis === "y");
      }
      const near = leap ? (leap.t > 0.5 ? leap.hi : leap.lo) : Math.round(prog);
      setCurrent(near);
      clearTimeout(settling);
      settling = window.setTimeout(address, 300);
      if (!paged) return publish({ near });

      const lo = leap?.lo ?? Math.min(Math.floor(prog), pages.length - 1);
      const hi = leap?.hi ?? Math.min(lo + 1, pages.length - 1);
      const t = leap?.t ?? prog - lo;
      root.classList.toggle("turning", t > 0);
      drawGround(colorsOf(lo), colorsOf(hi), t);
      pages.forEach((p, i) => {
        const d = i === lo ? t : i === hi ? 1 - t : 1;
        p.el.classList.toggle("near", d < 0.999);
        if (d < 1)
          for (const f of p.fades)
            f.style.opacity = d ? String(clamp(1.15 - d * 3.4)) : "";
      });
      // Old lettering leaves as soon as the page starts to turn; new lettering waits its turn.
      const active =
        dir > 0
          ? t < 0.1
            ? lo
            : t > 0.6
              ? hi
              : -1
          : t > 0.9
            ? hi
            : t < 0.4
              ? lo
              : -1;
      publish({ active, near, between: [lo, hi] });
    }

    const io = new IntersectionObserver(
      (es) => {
        const on = es
          .filter((e) => e.isIntersecting)
          .map((e) => pages.findIndex((p) => p.el === e.target));
        if (on.length)
          setState((s) => ({ ...s, seen: [...new Set([...s.seen, ...on])] }));
      },
      { rootMargin: "-30% 0px -30% 0px" },
    );
    for (const p of pages) io.observe(p.el);

    // ---------- With a mouse, a trackpad or keys ----------

    const slide = pages.map((p, i) => () => {
      if (touch) return;
      const x = p.track!.scrollLeft / p.track!.clientWidth;
      if (p.hop && Math.abs(x - p.hop.to) * vw >= 1) return;
      land(i);
      setSide(i, Math.round(x));
    });
    /** Whatever stopped it, a track at rest has its pages in place. */
    const rest = pages.map((p, i) => () => {
      const x = p.track!.scrollLeft / p.track!.clientWidth;
      if (touch || !p.hop || Math.abs(x - p.hop.via) < 0.005) return;
      land(i);
      setSide(i, Math.round(x));
    });
    pages.forEach((p, i) => {
      p.track?.addEventListener("scroll", slide[i], { passive: true });
      p.track?.addEventListener("scrollend", rest[i]);
    });
    // Snapping alone sends a short flick back where it started. Any deliberate one turns the page,
    // up and down through the projects or sideways through one of them.
    let push = 0;
    let across = false;
    let from = 0;
    let quiet = 0;
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      if (!quiet) {
        across = Math.abs(e.deltaX) > Math.abs(e.deltaY);
        push = 0;
      }
      const track = pages[current]?.track;
      if (across ? !track : !paged) return;
      const by = across ? e.deltaX : e.deltaY;
      if (!quiet || push * by < 0) {
        push = 0;
        from = across ? pages[current].side : Math.round(target);
      }
      push += by;
      clearTimeout(quiet);
      quiet = window.setTimeout(() => {
        quiet = 0;
        // Past half a page the snapping finishes the turn by itself.
        const far = Math.abs(push);
        const half = touch ? Infinity : (across ? vw : step) / 2;
        const by = far >= 40 && far < half ? Math.sign(push) : 0;
        if (!by) return;
        if (across) {
          if (pages[current].side === from) go(current, from + by);
        } else if (pages[from + by] && Math.round(target) === from) {
          // A focused control would pull the snapping back to its own page.
          (document.activeElement as HTMLElement | null)?.blur();
          go(from + by);
        }
      }, 70);
    };
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.shiftKey) return;
      if ((e.target as Element).closest?.("input, textarea, select")) return;
      // To either end, the way a Mac or any other keyboard asks for it.
      const end = e.metaKey
        ? { ArrowUp: 0, ArrowDown: pages.length - 1 }[e.key]
        : { Home: 0, End: pages.length - 1 }[e.key];
      if (paged && end !== undefined) {
        e.preventDefault();
        return go(end);
      }
      if (e.metaKey) return;
      const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      const down =
        touch && paged
          ? { ArrowUp: -1, PageUp: -1, ArrowDown: 1, PageDown: 1 }[e.key]
          : undefined;
      if (by && pages[current]?.track) go(current, pages[current].side + by);
      else if (down) go(clamp(Math.round(target) + down, 0, pages.length - 1));
      else return;
      e.preventDefault();
    };

    /** A `tone` event from anything on a page repaints that page. */
    const repaint = (e: Event) => {
      const panel = (e.target as Element).closest<HTMLElement>(".panel");
      if (!panel) return;
      const next = (e as CustomEvent<PageColors>).detail;
      changed.set(panel, next);
      for (const [k, v] of Object.entries(vars(next)))
        panel.style.setProperty(k, v);
      wake();
    };

    // ---------- Under a finger ----------

    /** Someone is writing, so half the screen may be keyboard. The page stays as it is. */
    const writing = () =>
      touch &&
      !!document.activeElement?.matches('input:not([type="range"]), textarea');
    const start = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || !touch || writing()) return;
      const at = e.target as Element;
      // A second finger is a pinch, and a page that is zoomed in has to pan.
      if (!e.isPrimary || (visualViewport?.scale ?? 1) > 1.02) return finish();
      if (at.closest?.("textarea:not(.paper *), select")) return;
      swipe = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        axis: "",
        own: !!at.closest?.('input[type="range"], .index'),
        page: paged ? Math.round(target) : current,
        from: 0,
        home: 0,
        down: { x: e.clientX, y: e.clientY },
        trail: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }],
      };
    };
    const follow = (e: PointerEvent) => {
      if (!swipe || e.pointerId !== swipe.id) return;
      const dx = e.clientX - swipe.x;
      const dy = e.clientY - swipe.y;
      if (!swipe.axis) {
        if (Math.hypot(dx, dy) < 8) return;
        const flat = Math.abs(dx) > Math.abs(dy);
        const p = pages[swipe.page];
        // Something else has it: a picked-up drawing, a slider, or the window's own scrolling.
        if (
          document.querySelector("[data-held]") ||
          (flat ? swipe.own || !p?.track : !paged)
        ) {
          swipe = null;
          return;
        }
        swipe.axis = flat ? "x" : "y";
        if (flat) land(swipe.page);
        else dest = -1;
        swipe.from = flat ? p.x : prog;
        swipe.home = flat ? p.side : Math.round(target);
        // Start from here, so nothing jumps by the distance it took to tell.
        swipe.x = e.clientX;
        swipe.y = e.clientY;
      }
      swipe.trail.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
      if (swipe.trail.length > 12) swipe.trail.shift();
      const flat = swipe.axis === "x";
      const last = flat
        ? pages[swipe.page].panels.length - 1
        : pages.length - 1;
      const by = flat
        ? (swipe.x - e.clientX) / vw
        : (swipe.y - e.clientY) / (step * 0.7);
      const to = clamp(swipe.from + by, swipe.home - 1, swipe.home + 1);
      // Past either end it gives a little and no more.
      const soft =
        to < 0 ? to * 0.25 : to > last ? last + (to - last) * 0.25 : to;
      if (flat) {
        pages[swipe.page].x = soft;
        place(swipe.page);
      } else target = clamp(soft, 0, last);
      wake();
    };
    /** Lifting the finger turns the page if it was flicked, or had gone far enough. */
    const finish = (e?: PointerEvent) => {
      if (!swipe || (e && e.pointerId !== swipe.id)) return;
      const { axis, home, page, trail, down } = swipe;
      swipe = null;
      if (!axis) return;
      const flat = axis === "x";
      const end = trail.at(-1)!;
      const now = e?.timeStamp ?? end.t;
      // A phone that is busy sends a whole flick as one or two moves, so with only the last of them
      // to go by, measure from the one before. After a rest there is none, and no speed.
      const i = trail.findIndex((p) => now - p.t < 90);
      const recent = trail[i === trail.length - 1 ? Math.max(0, i - 1) : i];
      const far = flat ? down.x - end.x : down.y - end.y;
      const speed = recent
        ? (flat ? recent.x - end.x : recent.y - end.y) /
          Math.max(12, end.t - recent.t)
        : 0;
      const flick = Math.abs(speed) > 0.22 && speed * far > 0;
      const by =
        flick || Math.abs(far) > (flat ? vw * 0.2 : step * 0.12)
          ? Math.sign(far)
          : 0;
      if (flat)
        setSide(page, clamp(home + by, 0, pages[page].panels.length - 1));
      else target = clamp(home + by, 0, pages.length - 1);
      wake();
    };

    // ---------- Addresses, focus and size ----------

    /** Goes to the page or side page an address like #statpearls-app names. */
    const visit = (now = false, hash = location.hash, straight = false) => {
      const id = hash.slice(1);
      // Going back to the address without a page in it means the first one.
      if (!id && paged && !now) return go(0, 0);
      const el = document.getElementById(id);
      const i = pages.findIndex((p) => p.el === el || p.track?.contains(el));
      if (!el || i < 0) return;
      const side = pages[i].panels.indexOf(el.closest(".panel")!);
      go(i, Math.max(0, side), now, straight);
    };
    /** the address of a link that has been followed before the browser says so */
    let asked: string | null = null;
    // For an address typed or pasted in, the browser is moving sideways to it as well, and would
    // cut a slide off halfway.
    const follows = () => {
      if (location.hash !== asked) visit(false, location.hash, true);
      asked = null;
    };
    // Following the click itself gets there before the browser starts to scroll past every page on
    // the way. It still moves the address and the focus.
    const click = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.('a[href^="#"]');
      const hash = a?.getAttribute("href");
      if (!hash) return;
      asked = hash === location.hash ? null : hash;
      if (paged) {
        root.style.scrollBehavior = "auto";
        setTimeout(() => (root.style.scrollBehavior = ""), 60);
      }
      visit(false, hash);
    };
    let timer = 0;
    let w = innerWidth;
    let h = innerHeight;
    const relayout = () => {
      layout();
      read();
    };
    const resize = () => {
      const toolbar =
        innerWidth === w && Math.abs(innerHeight - h) < 170 && coarse.matches;
      if (toolbar || (innerWidth === w && writing())) return wake();
      w = innerWidth;
      h = innerHeight;
      clearTimeout(timer);
      timer = window.setTimeout(relayout, 80);
    };
    // Tabbing into a page that is off screen brings that page into view.
    const focus = (e: FocusEvent) => {
      const at = e.target as HTMLElement;
      const i = pages.findIndex((p) => p.el.contains(at));
      if (paged && i >= 0 && i !== current && at.matches(":focus-visible"))
        go(i);
    };

    /** Puts back what the browser moved to make room for the keyboard. */
    const wrote = () =>
      setTimeout(() => {
        if (!touch || !paged || writing()) return;
        scrollTo({ top: 0, behavior: "instant" });
        resize();
      }, 120);

    const el = main.current!;
    const on = [
      [window, "scroll", read],
      [window, "resize", resize],
      [window, "wheel", wheel],
      [window, "keydown", key],
      [window, "hashchange", follows],
      [document, "click", click],
      [document, "pointerdown", start],
      [document, "pointermove", follow],
      [document, "pointerup", finish],
      [document, "pointercancel", finish],
      [el, "focusin", focus],
      [el, "focusout", wrote],
      [el, "tone", repaint],
      [calm, "change", relayout],
      [coarse, "change", relayout],
      [dark, "change", relayout],
    ] as [EventTarget, string, EventListener][];
    for (const [who, what, f] of on)
      who.addEventListener(what, f, { passive: what !== "keydown" });

    let dead = false;
    document.fonts.ready.then(() => {
      if (dead) return;
      // Whoever scrolled before this was ready stays where they got to.
      const early = Math.round(scrollY / innerHeight);
      layout();
      read();
      if (touch && paged && early) target = clamp(early, 0, pages.length - 1);
      visit(true);
      read();
      prog = target; // a link straight to one page starts there
      // The tracks may have reached the address before anything here was listening.
      timer = window.setTimeout(() => {
        pages.forEach((p, i) => p.track && slide[i]());
        root.classList.add("settled");
      }, 200);
    });
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      clearTimeout(quiet);
      clearTimeout(settling);
      io.disconnect();
      pages.forEach((p, i) => {
        p.track?.removeEventListener("scroll", slide[i]);
        p.track?.removeEventListener("scrollend", rest[i]);
      });
      for (const [who, what, f] of on) who.removeEventListener(what, f);
      root.classList.remove("paged", "settled", "touch", "turning");
    };
  }, [main, ground, colors]);

  return { ...state, turn };
}
