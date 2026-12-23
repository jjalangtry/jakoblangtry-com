import { useEffect, useState, type RefObject } from "react";

export interface PageColors {
  bg: string;
  ink: string;
  soft: string;
  /** the two words of the title, where they need colours of their own */
  role?: string;
  name?: string;
}
export interface PagesState {
  /** one screen per page, held still while the scroll changes what is on it */
  paged: boolean;
  /** the page whose lettering is up, or -1 while two pages trade places */
  active: number;
  /** the page nearest the scroll position */
  near: number;
  /** the lower of the two pages the scroll is between */
  between: number;
  /** for scrolling normally: the pages that have been on screen */
  seen: number[];
  /** `level[i]` says the titles of pages i and i + 1 sit in the same place */
  level: boolean[];
  /** which page across each project is showing; 0 is its cover */
  side: number[];
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const smoothly = (): ScrollBehavior =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

/** Turns a project's pages `by` one or more to the side. */
export function sideways(track: HTMLElement, by: number) {
  const w = track.clientWidth;
  track.scrollTo({
    left: (Math.round(track.scrollLeft / w) + by) * w,
    behavior: smoothly(),
  });
}

/** Turns a stack of sections into pages: snap scrolling, a colour change in blocks, and who is on. */
export function usePages(
  main: RefObject<HTMLElement | null>,
  ground: RefObject<HTMLCanvasElement | null>,
  colors: PageColors[],
): PagesState {
  const [state, setState] = useState<PagesState>({
    paged: false,
    active: -1,
    near: 0,
    between: 0,
    seen: [],
    level: [],
    side: [],
  });

  useEffect(() => {
    const root = document.documentElement;
    const canvas = ground.current!;
    const g = canvas.getContext("2d", { alpha: false })!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const pages = [
      ...main.current!.querySelectorAll<HTMLElement>("[data-page]"),
    ].map((el) => ({
      el,
      view: el.querySelector<HTMLElement>(".view")!,
      track: el.querySelector<HTMLElement>(".track"),
      stages: [...el.querySelectorAll<HTMLElement>(".stage, .figure")],
      title: el.querySelector<HTMLElement>("h1,h2")!,
      fades: [...el.querySelectorAll<HTMLElement>("[data-fade]")],
      top: 0,
    }));
    const links = pages.map((p) =>
      document.querySelector(`.index a[href="#${p.el.id}"]`),
    );
    let vw = 0;
    let vh = 0;
    let step = 1;
    let paged = false;
    let prog = 0;
    let target = 0;
    let dir = 1;
    let last = 0;
    let raf = 0;
    let current = -1;
    const side = pages.map(() => 0);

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
      vw = root.clientWidth;
      vh = canvas.clientHeight; // the tallest the window gets, so a phone's toolbar can slide away
      canvas.width = vw;
      canvas.height = vh;
      // Hold the pages still only when everything on them fits on this screen.
      root.classList.remove("paged");
      root.classList.add("fitting");
      for (const p of pages) for (const f of p.fades) f.style.cssText = "";
      const screen = pages[0].el.offsetHeight;
      const fits = pages.every(
        (p) =>
          p.view.offsetHeight <= screen + 1 &&
          p.stages.every((s) => s.offsetHeight >= 72),
      );
      root.classList.remove("fitting");
      paged = fits && !calm.matches && screen >= 480;
      root.classList.toggle("paged", paged);
      step = paged ? screen : innerHeight;
      for (const p of pages) p.top = p.el.offsetTop;
      // A new width moves every page across; stay on the same one.
      for (const [i, p] of pages.entries())
        if (p.track && side[i])
          p.track.scrollTo({
            left: side[i] * p.track.clientWidth,
            behavior: "instant",
          });
      const tops = pages.map((p) => p.title.getBoundingClientRect().top);
      publish({
        paged,
        level: tops.map((t, i) => paged && Math.abs(t - tops[i + 1]) < 1),
      });
      wake();
    }

    function read() {
      const y = scrollY;
      let i = 0;
      while (i < pages.length - 1 && pages[i + 1].top <= y + 0.5) i++;
      const next = pages[i + 1];
      target = next ? i + clamp((y + step - next.top) / step) : i;
      wake();
    }

    function setCurrent(i: number) {
      if (i === current) return;
      current = i;
      root.style.setProperty("--bg", colors[i].bg);
      root.style.setProperty("--ink", colors[i].ink);
      document.querySelector<HTMLMetaElement>(
        'meta[name="theme-color"]',
      )!.content = colors[i].bg;
      pages.forEach((p, j) => {
        p.el.classList.toggle("on", j === i);
        if (j === i) links[j]?.setAttribute("aria-current", "true");
        else links[j]?.removeAttribute("aria-current");
      });
      // On a phone the list of pages is wider than the screen; keep the current one in sight.
      const link = links[i] as HTMLElement | null;
      const list = document.querySelector(".index")!;
      list.scrollTo({
        left: link
          ? link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2
          : 0,
        behavior: "smooth",
      });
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
      const gap = target - prog;
      if (gap) dir = Math.sign(gap);
      // Ease toward the scroll position, slowly enough that each change can be seen.
      if (!paged || Math.abs(gap) < 0.0005) prog = target;
      else {
        const cap = dt * 1.55 * Math.max(1, Math.abs(gap) * 1.4);
        prog += clamp(gap * (1 - Math.exp(-dt * 9)), -cap, cap);
        wake();
      }
      const near = Math.round(prog);
      setCurrent(near);
      if (!paged) return publish({ near });

      const lo = Math.min(Math.floor(prog), pages.length - 1);
      const t = prog - lo;
      drawGround(colors[lo], colors[Math.min(lo + 1, pages.length - 1)], t);
      pages.forEach((p, i) => {
        const d = Math.abs(prog - i);
        const was = p.el.classList.contains("near");
        p.el.classList.toggle("near", d < 0.999);
        // Once a project is out of sight it goes back to its cover.
        if (was && d >= 0.999)
          p.track?.scrollTo({ left: 0, behavior: "instant" });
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
              ? lo + 1
              : -1
          : t > 0.9
            ? lo + 1
            : t < 0.4
              ? lo
              : -1;
      publish({ active, near, between: lo });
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

    const slide = pages.map((p, i) => () => {
      const at = Math.round(p.track!.scrollLeft / p.track!.clientWidth);
      if (at === side[i]) return;
      side[i] = at;
      publish({ side: [...side] });
    });
    pages.forEach((p, i) =>
      p.track?.addEventListener("scroll", slide[i], { passive: true }),
    );
    /** Goes to the page or side page an address like #statpearls-app names. */
    const visit = (behavior: ScrollBehavior) => {
      const el = document.getElementById(location.hash.slice(1));
      const page = pages.find((p) => p.el === el || p.track?.contains(el));
      if (!page?.track || !el) return;
      page.el.scrollIntoView({ behavior });
      const across = [...page.track.children].indexOf(el.closest(".panel")!);
      page.track.scrollTo({
        left: Math.max(0, across) * page.track.clientWidth,
        behavior,
      });
    };
    const address = () => visit(smoothly());
    // The address may already be the one that was clicked, so listen to the click as well.
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href^="#"]');
      if (a && a.getAttribute("href") === location.hash) address();
    };
    const key = (e: KeyboardEvent) => {
      const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      const track = pages[current]?.track;
      if (!by || !track || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
        return;
      if ((e.target as Element).closest?.("input, textarea, select")) return;
      e.preventDefault();
      sideways(track, by);
    };
    addEventListener("hashchange", address);
    document.addEventListener("click", click);
    addEventListener("keydown", key);

    let timer = 0;
    let w = innerWidth;
    let h = innerHeight;
    const relayout = () => {
      layout();
      read();
    };
    const resize = () => {
      const toolbar =
        innerWidth === w &&
        Math.abs(innerHeight - h) < 170 &&
        matchMedia("(pointer: coarse)").matches;
      if (toolbar) return wake();
      w = innerWidth;
      h = innerHeight;
      clearTimeout(timer);
      timer = window.setTimeout(relayout, 80);
    };
    // Tabbing into a page that is off screen brings that page into view.
    const focus = (e: FocusEvent) => {
      const at = e.target as HTMLElement;
      const page = at.closest(".page");
      if (
        paged &&
        page &&
        !page.classList.contains("on") &&
        at.matches(":focus-visible")
      )
        page.scrollIntoView();
    };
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
        from = across
          ? Math.round(track!.scrollLeft / track!.clientWidth)
          : Math.round(scrollY / step);
      }
      push += by;
      clearTimeout(quiet);
      quiet = window.setTimeout(() => {
        quiet = 0;
        // Past half a page the snapping finishes the turn by itself.
        const far = Math.abs(push);
        const half = (across ? track!.clientWidth : step) / 2;
        const turn = far >= 40 && far < half ? Math.sign(push) : 0;
        if (across) {
          const w = track!.clientWidth;
          if (turn && Math.round(track!.scrollLeft / w) === from)
            track!.scrollTo({ left: (from + turn) * w, behavior: smoothly() });
          return;
        }
        const to = pages[from + turn];
        if (turn && to && Math.round(scrollY / step) === from) {
          // A focused control would pull the snapping back to its own page.
          (document.activeElement as HTMLElement | null)?.blur();
          to.el.scrollIntoView({ behavior: "smooth" });
        }
      }, 70);
    };
    addEventListener("wheel", wheel, { passive: true });
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", resize);
    calm.addEventListener("change", relayout);
    main.current!.addEventListener("focusin", focus);
    const el = main.current!;
    let dead = false;
    document.fonts.ready.then(() => {
      if (dead) return;
      relayout();
      visit("instant");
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
      io.disconnect();
      pages.forEach((p, i) => p.track?.removeEventListener("scroll", slide[i]));
      removeEventListener("hashchange", address);
      document.removeEventListener("click", click);
      removeEventListener("keydown", key);
      removeEventListener("wheel", wheel);
      removeEventListener("scroll", read);
      removeEventListener("resize", resize);
      calm.removeEventListener("change", relayout);
      el.removeEventListener("focusin", focus);
      root.classList.remove("paged", "settled");
    };
  }, [main, ground, colors]);

  return state;
}
