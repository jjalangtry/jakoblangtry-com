import type { SVGProps } from "react";

// Flat drawings on a 100 by 100 sheet. BubbleSvg turns each shape into its own soft body.
type Shape = SVGProps<SVGPathElement> & { gain?: number; round?: number };

/** A filled path. `round` fattens it and rounds its corners. */
function P({ gain, round, fill, ...rest }: Shape) {
  return (
    <path
      fill={fill}
      stroke={round ? fill : undefined}
      strokeWidth={round ? round * 2 : undefined}
      strokeLinejoin="round"
      strokeLinecap="round"
      data-gain={gain}
      {...rest}
    />
  );
}
const Sheet = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    {children}
  </svg>
);

const n = (v: number) => +v.toFixed(2);
const poly = (pts: number[][]) =>
  `M${pts.map((p) => p.map(n).join(" ")).join("L")}Z`;

export const Note = () => (
  <Sheet>
    <P
      d="M31 30L85 16V64H78V38L38 48V76H31Z"
      fill="#c6ea4b"
      round={3.5}
      gain={1.05}
    />
    <ellipse
      rx="16"
      ry="12"
      transform="translate(23.5 77) rotate(-22)"
      fill="#6fd23c"
      data-gain="1.15"
    />
    <ellipse
      rx="16"
      ry="12"
      transform="translate(70.5 66) rotate(-22)"
      fill="#ff5a4e"
      data-gain="1.15"
    />
  </Sheet>
);

// The Albatross mascot, from its own 512px drawing.
const bird = (pts: number[][]) =>
  poly(pts.map(([x, y]) => [(x - 275) * 0.29 + 50, (y - 340) * 0.29 + 49]));

export const Bird = () => (
  <Sheet>
    <P
      d={bird([
        [232, 402],
        [240, 402],
        [241, 424],
        [254, 437],
        [218, 437],
        [231, 424],
      ])}
      fill="#15161c"
      round={1.6}
    />
    <P
      d={bird([
        [278, 402],
        [286, 402],
        [287, 424],
        [300, 437],
        [264, 437],
        [277, 424],
      ])}
      fill="#15161c"
      round={1.6}
    />
    <P
      d={bird([
        [358, 268],
        [370, 279],
        [398, 279],
        [398, 305],
        [354, 305],
      ])}
      fill="#ffb21c"
      round={2}
    />
    <P
      d={bird([
        [397, 279],
        [424, 279],
        [424, 331],
        [397, 304],
      ])}
      fill="#f5281f"
      round={2}
    />
    <P
      d={bird([
        [259, 268],
        [288, 242],
        [331, 242],
        [358, 270],
        [358, 306],
        [348, 317],
        [357, 332],
        [357, 378],
        [328, 406],
        [183, 406],
        [150, 378],
        [165, 342],
        [245, 305],
        [259, 304],
      ])}
      fill="#fff6e2"
      round={4}
      gain={0.85}
    />
    <P
      d={bird([
        [125, 360],
        [166, 341],
        [182, 378],
        [155, 378],
      ])}
      fill="#0a1838"
      round={2}
    />
    <P
      d={bird([
        [164, 342],
        [245, 305],
        [261, 305],
        [291, 336],
        [258, 378],
        [180, 378],
      ])}
      fill="#1257f0"
      round={2.8}
      gain={0.95}
    />
    <circle cx="64.8" cy="30.2" r="2.8" fill="#101014" data-gain="1.2" />
  </Sheet>
);

const star = poly(
  Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 ? 7 : 14.5;
    return [Math.cos(a) * r, Math.sin(a) * r - 6.5];
  }),
);

export const Cards = () => (
  <Sheet>
    <rect
      x="-24"
      y="-33"
      width="48"
      height="66"
      rx="5"
      transform="translate(55 46) rotate(13)"
      fill="#ffc928"
      data-gain="0.55"
    />
    <g transform="translate(41 48) rotate(-9)">
      <rect
        x="-24"
        y="-33"
        width="48"
        height="66"
        rx="5"
        fill="#ffffff"
        data-gain="0.55"
      />
      <rect
        x="-18.5"
        y="-27.5"
        width="37"
        height="42"
        rx="3"
        fill="#86b6ff"
        data-gain="0.4"
      />
      <P d={star} fill="#ffc928" round={2.2} gain={0.8} />
    </g>
    <path
      d="M81 82L91 92"
      fill="none"
      stroke="#ff5a3c"
      strokeWidth="10"
      strokeLinecap="round"
    />
    <circle
      cx="70"
      cy="71"
      r="15.5"
      fill="none"
      stroke="#ff5a3c"
      strokeWidth="7.5"
    />
  </Sheet>
);

const zig = (from: number, to: number, y: number, dip: number) =>
  Array.from({ length: 21 }, (_, i) => [
    from + ((to - from) * i) / 20,
    y + (i % 2 ? dip : 0),
  ]);

export const Pack = () => (
  <Sheet>
    <P
      d={poly([...zig(21, 79, 5, 3), ...zig(79, 21, 95, -3)])}
      fill="#ffc13b"
      round={0.6}
      gain={0.3}
    />
    <rect
      x="20.4"
      y="17"
      width="59.2"
      height="66"
      rx="2"
      fill="#123a8c"
      data-gain="0.72"
    />
    {[11.2, 14.6, 85.4, 88.8].map((y) => (
      <path
        key={y}
        d={`M25 ${y}H75`}
        fill="none"
        stroke="#ffe08a"
        strokeWidth="1.5"
        strokeLinecap="round"
        data-gain="0.9"
      />
    ))}
    <P d="M41 36V64L65 50Z" fill="#ffffff" round={5} gain={0.95} />
  </Sheet>
);

/** A fibre-optic transceiver, the part that turns light in a cable into data. */
export const Transceiver = () => (
  <Sheet>
    <g transform="translate(55 38) rotate(-16)" strokeLinecap="round">
      <path
        d="M-40 -6C-60 -6 -58 45 -26 45S14 47 30 42"
        fill="none"
        stroke="#0fb3bd"
        strokeWidth="5.5"
        data-gain="0.9"
      />
      <path
        d="M-40 7C-49 8 -47 31 -24 31S10 34 22 30"
        fill="none"
        stroke="#0fb3bd"
        strokeWidth="5.5"
        data-gain="0.9"
      />
      <circle cx="30" cy="42" r="2.4" fill="#fffbe0" />
      <circle cx="22" cy="30" r="2.4" fill="#fffbe0" />
      <rect x="-42" y="-12.5" width="17" height="11" rx="2.5" fill="#1f5fe0" />
      <rect x="-42" y="1.5" width="17" height="11" rx="2.5" fill="#1f5fe0" />
      <rect
        x="22"
        y="-12"
        width="20"
        height="24"
        rx="2"
        fill="#1f8a4c"
        data-gain="0.5"
      />
      {[-9, -6, -3, 0, 3, 6, 9].map((y) => (
        <path
          key={y}
          d={`M34 ${y}H40.5`}
          fill="none"
          stroke="#ffd84f"
          strokeWidth="1.6"
        />
      ))}
      <rect
        x="-28"
        y="-16.5"
        width="59"
        height="33"
        rx="3"
        fill="#cfd8e4"
        data-gain="0.6"
      />
      <rect
        x="-19"
        y="-9.5"
        width="27"
        height="19"
        rx="2.5"
        fill="#ffffff"
        data-gain="0.45"
      />
      <path
        d="M-13 -3.500H2M-13 2.500H-4"
        fill="none"
        stroke="#8a3207"
        strokeWidth="2.2"
        data-gain="0.7"
      />
      <circle cx="20" cy="-7.5" r="3.4" fill="#35d366" data-gain="1.1" />
    </g>
  </Sheet>
);

const SPADE =
  "M32 2.5C35 13 57 23.5 57 38.5C57 47 50.5 52 44 52C40.2 52 37 50.3 35 47.5C35.6 53.5 38 58 42 61.5H22C26 58 28.4 53.5 29 47.5C27 50.3 23.8 52 20 52C13.5 52 7 47 7 38.5C7 23.5 29 13 32 2.5Z";
const PANES = [
  ["#ffc94f", "M32 0V33.5Q22 27 15 18L15 0Z"],
  ["#ffb52e", "M32 0V33.5Q42 27 49 18V0Z"],
  ["#f0702f", "M32 33.5Q42 27 49 18H64V37Q46 31 32 33.5Z"],
  ["#63b348", "M32 33.5Q46 31 64 37V54H36L35 47.5Z"],
  ["#3f63c9", "M32 33.5L29 47.5L18 64H46L35 47.5Z"],
  ["#3d9a45", "M32 33.5Q18 31 0 37V54H28L29 47.5Z"],
  ["#f58a3a", "M32 33.5Q22 27 15 18H0V37Q18 31 32 33.5Z"],
];

/** The Lab86 mark: a spade off a playing card that is also a pen nib, made of leaded glass. */
export const Mark = () => (
  <svg className="mark" viewBox="5 0 54 64" aria-hidden="true">
    <clipPath id="lab86-spade">
      <path d={SPADE} />
    </clipPath>
    <g clipPath="url(#lab86-spade)">
      <path d={SPADE} fill="#2a2620" />
      {PANES.map(([fill, d], i) => (
        <path
          key={d}
          className="pane"
          fill={fill}
          d={d}
          style={{ "--i": i } as React.CSSProperties}
        />
      ))}
      <path
        d="M32 0V33.5M15 18Q22 27 32 33.5Q42 27 49 18M0 37Q18 31 32 33.5Q46 31 64 37M22 61.5C26 58 28.4 53.5 29 47.5L32 33.5L35 47.5C35.6 53.5 38 58 42 61.5"
        fill="none"
        stroke="#14110f"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </g>
    <circle
      cx="32"
      cy="33.5"
      r="4.7"
      fill="#fff3c4"
      stroke="#14110f"
      strokeWidth="2"
    />
    <path
      d={SPADE}
      fill="none"
      stroke="#14110f"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
  </svg>
);
