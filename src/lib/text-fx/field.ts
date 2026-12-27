import type { FieldJob, FieldResult } from "./worker";

let worker: Worker | undefined;
let next = 0;
const waiting = new Map<number, (r: FieldResult) => void>();

export function solveField(job: Omit<FieldJob, "id">): Promise<FieldResult> {
  if (!worker) {
    worker = new Worker(new URL("./worker.ts", import.meta.url), {
      type: "module",
    });
    worker.onmessage = ({ data }: MessageEvent<FieldResult>) => {
      waiting.get(data.id)?.(data);
      waiting.delete(data.id);
    };
  }
  return new Promise((done) => {
    const id = ++next;
    waiting.set(id, done);
    worker!.postMessage({ ...job, id }, [job.alpha.buffer as ArrayBuffer]);
  });
}

export interface Letter {
  ch: string;
  /** left edge and baseline, in css px from the top left of the element */
  x: number;
  y: number;
  /** ink box around the glyph, in the same space */
  box: { x: number; y: number; w: number; h: number };
}
export interface Lettering {
  letters: Letter[];
  font: string;
  size: number;
  cap: number;
}

const probe = () => document.createElement("canvas").getContext("2d")!;

/** Finds every letter where the browser really put it: kerning, wrapping and all. */
export function readLettering(el: HTMLElement): Lettering {
  const cs = getComputedStyle(el);
  const size = parseFloat(cs.fontSize);
  const font = `${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;
  const g = probe();
  g.font = font;
  const home = el.getBoundingClientRect();
  const letters: Letter[] = [];
  const range = document.createRange();
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const split = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  while (walk.nextNode()) {
    const node = walk.currentNode as Text;
    for (const { segment: ch, index } of split.segment(node.data)) {
      if (!ch.trim()) continue;
      range.setStart(node, index);
      range.setEnd(node, index + ch.length);
      const r = range.getBoundingClientRect();
      if (!r.width) continue;
      const m = g.measureText(ch);
      const x = r.left - home.left;
      const y = r.top - home.top + m.fontBoundingBoxAscent;
      letters.push({
        ch,
        x,
        y,
        box: {
          x: x - m.actualBoundingBoxLeft,
          y: y - m.actualBoundingBoxAscent,
          w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
          h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent,
        },
      });
    }
  }
  return {
    letters,
    font,
    size,
    cap: g.measureText("H").actualBoundingBoxAscent,
  };
}

/** The lines of an element's text, each as wide and as high as its letters are painted. */
export function lines(el: HTMLElement) {
  const out: { y: number; l: number; r: number; t: number; b: number }[] = [];
  for (const { y, box } of readLettering(el).letters) {
    let at = out.find((o) => Math.abs(o.y - y) < 1);
    if (!at) {
      at = { y, l: Infinity, r: -Infinity, t: Infinity, b: -Infinity };
      out.push(at);
    }
    at.l = Math.min(at.l, box.x);
    at.r = Math.max(at.r, box.x + box.w);
    at.t = Math.min(at.t, box.y);
    at.b = Math.max(at.b, box.y + box.h);
  }
  return out.map(({ l, r, t, b }) => ({ x: l, y: t, w: r - l, h: b - t }));
}

/** Texels worth spending on the longest side of a shape, given its size on screen. */
export const detail = (box: { w: number; h: number }, dpr: number) =>
  Math.min(240, Math.max(72, Math.max(box.w, box.h) * dpr * 1.15));

/** Paints a silhouette into a padded box and returns its coverage. */
export function silhouette(
  box: { x: number; y: number; w: number; h: number },
  pad: number,
  texels: number,
  paint: (g: CanvasRenderingContext2D) => void,
) {
  const w = box.w + pad * 2;
  const h = box.h + pad * 2;
  const k = Math.min(texels / Math.max(w, h), 3);
  const W = Math.max(8, Math.ceil(w * k));
  const H = Math.max(8, Math.ceil(h * k));
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.setTransform(k, 0, 0, k, (pad - box.x) * k, (pad - box.y) * k);
  g.lineJoin = g.lineCap = "round";
  paint(g);
  const px = g.getImageData(0, 0, W, H).data;
  const alpha = new Uint8Array(W * H);
  for (let i = 0; i < alpha.length; i++) alpha[i] = px[i * 4 + 3];
  return {
    W,
    H,
    alpha,
    u: 1 / k,
    /** size and centre of the box the texels cover */
    w: W / k,
    h: H / k,
    cx: box.x - pad + W / k / 2,
    cy: box.y - pad + H / k / 2,
  };
}

/** Any CSS colour as 0..1 rgb. `var(--name)` is what that is on `el`. */
export function rgb(color: string, el?: Element): [number, number, number] {
  const name = color.match(/^var\((--[\w-]+)\)$/)?.[1];
  if (name && el) color = getComputedStyle(el).getPropertyValue(name).trim();
  const g = probe();
  g.fillStyle = color;
  g.fillRect(0, 0, 1, 1);
  const [r, gg, b] = g.getImageData(0, 0, 1, 1).data;
  return [r / 255, gg / 255, b / 255];
}
