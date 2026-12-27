import { solveField, type silhouette } from "./field";
import { renderer, type Field, type Renderer } from "./gl";
import {
  clamp,
  rand,
  smooth,
  spring,
  Touch,
  type Effect,
  type Pointer,
} from "./use-text-fx";

export interface BodySpec {
  shape: ReturnType<typeof silhouette>;
  color: [number, number, number];
  /** how far it swells; flat things like cards want about half */
  gain?: number;
  /** take the colour from the scene's artwork: gradients, overlaps */
  art?: boolean;
  /** when this one starts, in seconds */
  at: number;
}
interface Body extends BodySpec {
  field: Field;
  discs: number[];
  radius: number;
  squash: number;
  v: number;
  /** how far it is pulled out of place, and how fast it is going */
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  /** how far it has risen to the pointer; up is negative */
  up: number;
  vup: number;
  /** a coarse copy of the silhouette, to tell what the pointer is over */
  hits: Uint8Array;
}
export interface BodyScene {
  g: CanvasRenderingContext2D;
  w: number;
  h: number;
  bleed: number;
  dpr: number;
  /** the length everything is relative to: the font size, or the height of a drawing */
  size: number;
  ground: [number, number, number];
  art?: {
    canvas: HTMLCanvasElement;
    x: number;
    y: number;
    w: number;
    h: number;
  };
  shadow?: number;
  /** draw them flat, with an outline in this colour, instead of blown up */
  flat?: [number, number, number];
  /** how far around the pointer a blown up body swells, relative to `size` */
  swell?: number;
  /** how long one body takes to form, in seconds */
  span?: number;
  /** how far a body can be pulled out of place, relative to `size`. It springs back when let go. */
  pull?: number;
}

const MERGE = 0.34;
const GRID = 24;

/**
 * Soft bodies that bubble in: air bubbles rise, find their places and merge into the shape.
 * They swell under the pointer, can be pulled out of place, and wobble when let go.
 */
export async function bodies(
  specs: BodySpec[],
  scene: BodyScene,
): Promise<Effect | null> {
  const gl = renderer();
  if (!gl) return null;
  const all: Body[] = await Promise.all(
    specs.map(async (s) => {
      const { W, H, w, h, u, alpha } = s.shape;
      const r = await solveField({
        kind: "bubble",
        W,
        H,
        alpha,
        u,
        gain: s.gain ?? 1,
      });
      return {
        ...s,
        field: gl.field(W, H, w, h, r.out),
        discs: r.discs,
        radius: r.radius,
        hits: Uint8Array.from({ length: GRID * GRID }, (_, i) => {
          const x = Math.floor((((i % GRID) + 0.5) / GRID) * W);
          const y = Math.floor(((Math.floor(i / GRID) + 0.5) / GRID) * H);
          return r.out[(y * W + x) * 2] > -scene.size * 0.03 ? 1 : 0;
        }),
        squash: 0,
        v: 0,
        ox: 0,
        oy: 0,
        vx: 0,
        vy: 0,
        up: 0,
        vup: 0,
      };
    }),
  );
  const art = scene.art ? gl.art(scene.art.canvas) : null;
  const span = scene.span ?? 1;
  const lastAt = Math.max(0, ...all.map((b) => b.at));

  let mode: "in" | "out" | "rest" = "rest";
  let t0 = 0;
  let visible = false;
  let ptr: Pointer | null = null;
  let hit = -1;
  let held = -1;
  const from = { x: 0, y: 0 };
  const pull = { x: 0, y: 0 };
  /** How much more air a blown up body holds: a little under the pointer, more when pressed. */
  const puff = { x: 0, y: 0, s: 0, v: 0, body: -1 };
  /** Flat letters rise and fatten near the pointer, like all lettering. Blown up ones swell. */
  const touch = scene.flat ? new Touch(scene.size) : null;
  const drop = () => {
    held = -1;
    for (const b of all) b.ox = b.oy = b.vx = b.vy = b.up = b.vup = 0;
    touch?.reset();
  };

  const paint = (now: number, r: Renderer) => {
    const { size, bleed } = scene;
    const t = (now - t0) / 1000;
    const look = all.map((b, bi) => {
      const D = new Float32Array(80);
      const n = b.discs.length / 3;
      let m = 1;
      let k = 0;
      const stretch = ((Math.abs(b.ox) - Math.abs(b.oy)) / size) * 0.3;
      const grow = 1 + (bi === puff.body ? puff.s * 0.045 : 0);
      let sx = grow + b.squash + stretch;
      let sy = grow - b.squash - stretch;
      if (mode === "in") {
        const e = (t - b.at) / span;
        if (e <= 0) return null;
        m = smooth(MERGE, MERGE + 0.3, e);
        const j = e - MERGE - 0.12;
        if (j > 0) {
          const wob =
            0.075 * Math.exp(-5.2 * j * span) * Math.sin(15 * j * span);
          sx += wob;
          sy -= wob;
        }
        for (let i = 0; i < n; i++) {
          const wait = rand(i, bi) * 0.2;
          const g = spring((e - wait) * span, 15, 9);
          const rise = Math.exp(-7 * Math.max(0, e - wait));
          D[i * 4] =
            b.discs[i * 3] + Math.sin(e * 9 + i * 2) * rise * size * 0.05;
          D[i * 4 + 1] =
            b.discs[i * 3 + 1] + rise * size * (0.22 + 0.3 * rand(i, bi + 9));
          D[i * 4 + 2] = Math.max(0, b.discs[i * 3 + 2] * g);
        }
        k = size * (0.004 + 0.12 * smooth(0.12, MERGE + 0.2, e));
      } else if (mode === "out") {
        const e = t - b.at * 0.25;
        m = 1 - smooth(0, 0.1, e);
        for (let i = 0; i < n; i++) {
          const wait = rand(i, bi) * 0.12;
          const g = clamp((e - 0.05 - wait) / 0.3);
          D[i * 4] = b.discs[i * 3] * (1 + g * 0.35);
          D[i * 4 + 1] =
            b.discs[i * 3 + 1] * (1 + g * 0.2) - g * g * size * 0.3;
          D[i * 4 + 2] = b.discs[i * 3 + 2] * (1 - g * g);
        }
        if (e > 0.5) return null;
        k = size * 0.12 * (1 - smooth(0, 0.18, e));
      } else if (!visible) return null;
      return { D, n, m, k, sx, sy };
    });

    r.paint(
      scene.g,
      scene.g.canvas.width / scene.dpr,
      scene.g.canvas.height / scene.dpr,
      () => {
        const layers = scene.flat
          ? all.map((_, i) => [i, true] as const)
          : [false, true].flatMap((lit) =>
              all.map((_, i) => [i, lit] as const),
            );
        for (const [i, lit] of layers) {
          const b = all[i];
          const l = look[i];
          if (!l) continue;
          r.draw(
            "bubble",
            {
              field: b.field,
              x: bleed + b.shape.cx + b.ox - (lit ? 0 : size * 0.018),
              y: bleed + b.shape.cy + b.oy + b.up + (lit ? 0 : size * 0.075),
              sx: l.sx,
              sy: l.sy,
              pad: mode === "rest" && lit && !scene.flat ? 0 : size * 0.3,
            },
            {
              uD: l.D,
              uN: l.n,
              uM: l.m,
              uK: Math.max(l.k, 0.001),
              uR: b.radius,
              uAA: 0.6 / scene.dpr,
              uShadow: lit ? 0 : (scene.shadow ?? 0.42),
              uAlpha: 1,
              uFlat: scene.flat ? 1 : 0,
              uLine: scene.flat,
              uSize: size,
              uCol: b.color,
              uBounce: scene.ground,
              uDent: touch
                ? [
                    touch.x - b.shape.cx - b.ox,
                    touch.y - b.shape.cy - b.oy - b.up,
                    touch.reach,
                    touch.s,
                  ]
                : i === puff.body
                  ? [
                      puff.x - b.shape.cx - b.ox,
                      puff.y - b.shape.cy - b.oy,
                      size * (scene.swell ?? 0.3),
                      puff.s * -0.3,
                    ]
                  : [0, 0, 1, 0],
              uTilt: ptr
                ? [
                    ((ptr.x / scene.w) * 2 - 1) * 0.35,
                    ((ptr.y / scene.h) * 2 - 1) * 0.35,
                  ]
                : [0, 0],
              uHasArt: b.art && art ? 1 : 0,
              uArt: art,
              uArtBox: scene.art
                ? [
                    scene.art.x - b.shape.cx,
                    scene.art.y - b.shape.cy,
                    scene.art.w,
                    scene.art.h,
                  ]
                : [0, 0, 1, 1],
            },
          );
        }
      },
    );
  };

  return {
    enter(now) {
      mode = "in";
      visible = true;
      t0 = now;
      drop();
    },
    leave(now) {
      mode = "out";
      visible = false;
      t0 = now;
      ptr = null;
      puff.s = puff.v = 0;
      drop();
    },
    settle() {
      mode = "rest";
      visible = true;
    },
    point(p) {
      touch?.point(p);
      const press = !!p?.down && !ptr?.down;
      // What is pressed stays pressed until it is let go, however the hand moves.
      if (p && held < 0 && (press || !p.down || !!touch)) {
        // The topmost body under the pointer takes the push.
        const at = all.findLastIndex((b) => {
          const x = Math.floor(
            ((p.x - b.shape.cx - b.ox) / b.shape.w + 0.5) * GRID,
          );
          const y = Math.floor(
            ((p.y - b.shape.cy - b.oy - b.up) / b.shape.h + 0.5) * GRID,
          );
          return (
            x >= 0 &&
            y >= 0 &&
            x < GRID &&
            y < GRID &&
            b.hits[y * GRID + x] === 1
          );
        });
        if (touch && press && at >= 0) all[at].v += 1.6;
        else if (!touch && !p.down && at !== hit && at >= 0) all[at].v += 0.7;
        hit = at;
        if (at >= 0) puff.body = at;
        if (scene.pull && p.down && !p.touch && at >= 0) {
          held = at;
          from.x = p.x - all[at].ox;
          from.y = p.y - all[at].oy;
        }
      }
      if (!p?.down) held = -1;
      if (p && held >= 0) {
        // It gives less and less the further it is pulled.
        const max = scene.size * scene.pull!;
        const x = p.x - from.x;
        const y = p.y - from.y;
        const far = Math.hypot(x, y) || 1;
        const give = (max * (1 - Math.exp(-far / max))) / far;
        pull.x = x * give;
        pull.y = y * give;
      }
      if (p) {
        puff.x = p.x;
        puff.y = p.y;
      }
      ptr = p;
      return held >= 0 ? "held" : hit >= 0 && scene.pull ? "over" : undefined;
    },
    frame(now, dt) {
      const r = renderer();
      if (!r) return false;
      const t = (now - t0) / 1000;
      if (mode === "in" && t > lastAt + span * 1.9) mode = "rest";
      if (mode === "out" && t > lastAt * 0.25 + 0.5) mode = "rest";
      let busy = mode !== "rest";
      if (mode !== "out" && visible) {
        if (touch?.step(dt)) busy = true;
        const goal = ptr && hit >= 0 ? (ptr.down ? 1 : 0.3) : 0;
        puff.v += ((goal - puff.s) * 190 - puff.v * 11) * dt;
        puff.s += puff.v * dt;
        if (Math.abs(goal - puff.s) + Math.abs(puff.v) * 0.1 > 0.004)
          busy = true;
        for (const [i, b] of all.entries()) {
          // Neighbours lean the way the held one is pulled.
          const near =
            held < 0
              ? 0
              : i === held
                ? 1
                : 0.42 *
                  Math.exp(
                    -Math.hypot(
                      b.shape.cx - all[held].shape.cx,
                      b.shape.cy - all[held].shape.cy,
                    ) /
                      (scene.size * 0.7),
                  );
          const [k, c] = i === held ? [900, 48] : [210, 9.5];
          // Two half steps keep a stiff spring steady on a slow screen.
          for (let j = 0; j < 2; j++) {
            b.vx += ((pull.x * near - b.ox) * k - b.vx * c) * dt * 0.5;
            b.vy += ((pull.y * near - b.oy) * k - b.vy * c) * dt * 0.5;
            b.ox += b.vx * dt * 0.5;
            b.oy += b.vy * dt * 0.5;
          }
          if (
            Math.hypot(pull.x * near - b.ox, pull.y * near - b.oy) > 0.05 ||
            Math.hypot(b.vx, b.vy) > 1
          )
            busy = true;
          else if (!near) b.ox = b.oy = b.vx = b.vy = 0;
          if (touch) {
            const goal = -touch.lift(b.shape.cx);
            for (let j = 0; j < 2; j++) {
              b.vup += ((goal - b.up) * 260 - b.vup * 15) * dt * 0.5;
              b.up += b.vup * dt * 0.5;
            }
            if (Math.abs(goal - b.up) > 0.03 || Math.abs(b.vup) > 0.5)
              busy = true;
            else if (!goal) b.up = b.vup = 0;
          }
          b.v += (-b.squash * 260 - b.v * 8) * dt;
          b.squash += b.v * dt;
          if (Math.abs(b.squash) + Math.abs(b.v) * 0.05 > 0.0015) busy = true;
          else b.squash = b.v = 0;
        }
      }
      paint(now, r);
      return busy;
    },
    dispose() {
      for (const b of all) gl.free(b.field.tex);
      if (art) gl.free(art);
    },
  };
}
