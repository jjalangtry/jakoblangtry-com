import {
  createContext,
  useContext,
  useId,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import type { Rank } from "./Hire";
import { TONE, type Detail } from "./details";

// One page beside the hand for each card. Each does something for the visitor first, and what they
// tell it goes into their letter.

const cx = (v: Record<string, string | number>) => v as CSSProperties;

/** "a", "a and b", "a, b and c" */
const list = (words: string[]) =>
  words.length < 2
    ? words.join("")
    : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;

/** What a page wrote for the letter that goes with its card. */
export interface Note {
  rank: Rank;
  text: string;
}
export const Begin = createContext<(note: Note) => void>(() => {});

/** The line that goes in the letter, as it comes to be written. */
function Draft({
  rank,
  text,
  hint,
}: Note & {
  /** what it says until there is anything to write */
  hint: string;
}) {
  const begin = useContext(Begin);
  return (
    <div className="draft" data-blank={text ? undefined : ""}>
      <p aria-live="polite">{text || hint}</p>
      <Button asChild className="go">
        <a href="#hire" onClick={() => begin({ rank, text })}>
          {text ? "Put it in a letter" : "Start a letter"}
        </a>
      </Button>
    </div>
  );
}

// ---------- The ace: say what it needs, and a pen draws it ----------

/** The same wobble every time, so the drawing holds still. */
const wobble = (seed: number) => {
  let n = seed;
  return (by: number) => {
    n = (n * 16807) % 2147483647;
    return (n / 2147483647 - 0.5) * 2 * by;
  };
};
type Stroke = [d: string, kind?: "thin" | "bold" | "wash"];

/** A pen that draws like a hand: lines bow a little and run past the corners. */
function pen(seed: number) {
  const w = wobble(seed * 7919 + 17);
  const n = (v: number) => v.toFixed(1);
  const line = (x1: number, y1: number, x2: number, y2: number, over = 2) => {
    const l = Math.hypot(x2 - x1, y2 - y1) || 1;
    const [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l];
    const bow = w(Math.min(3, l / 40));
    return `M${n(x1 - ux * over)} ${n(y1 - uy * over)}Q${n((x1 + x2) / 2 - uy * bow)} ${n((y1 + y2) / 2 + ux * bow)} ${n(x2 + ux * over + w(0.8))} ${n(y2 + uy * over + w(0.8))}`;
  };
  // A nib held at an angle: lines across come out thin, lines down come out thick.
  const across = (x: number, y: number, to: number, over?: number): Stroke => [
    line(x, y, to, y, over),
    "thin",
  ];
  const down = (x: number, y: number, to: number, over?: number): Stroke => [
    line(x, y, x, to, over),
  ];
  const box = (x: number, y: number, wide: number, high: number): Stroke[] => [
    across(x, y, x + wide, 4),
    down(x + wide, y, y + high, 3),
    across(x + wide, y + high, x, 4),
    down(x, y + high, y, 3),
  ];
  const ring = (x: number, y: number, r: number): Stroke => [
    `M${n(x + r * 0.7)} ${n(y - r * 0.8)}C${n(x - r * 0.4)} ${n(y - r * 1.5)} ${n(x - r * 1.4)} ${n(y - r * 0.4)} ${n(x - r)} ${n(y + r * 0.3)}C${n(x - r * 0.6)} ${n(y + r * 1.3)} ${n(x + r * 0.9)} ${n(y + r * 1.2)} ${n(x + r)} ${n(y)}C${n(x + r * 1.05)} ${n(y - r * 0.5)} ${n(x + r * 0.6)} ${n(y - r * 1.05)} ${n(x + r * 0.2)} ${n(y - r)}`,
  ];
  /** colour put down beside the lines rather than inside them */
  const wash = (x: number, y: number, wide: number, high: number): Stroke => [
    `M${n(x + 6 + w(3))} ${n(y + 5 + w(3))}L${n(x + wide + 5 + w(3))} ${n(y + 7 + w(3))}L${n(x + wide + 7 + w(3))} ${n(y + high + 6 + w(3))}L${n(x + 4 + w(3))} ${n(y + high + 7 + w(3))}Z`,
    "wash",
  ];
  return { across, down, box, ring, wash };
}

interface Part {
  name: string;
  /** how it reads in the letter */
  as: string;
  /** where I have built one */
  did: ReactNode;
  color: string;
  draw: (p: ReturnType<typeof pen>) => Stroke[];
}
const PARTS: Part[] = [
  {
    name: "Search",
    as: "search",
    did: (
      <>
        In the StatPearls phone app, search takes plain questions and forgives
        typos. <a href="#statpearls-app">See the app</a>
      </>
    ),
    color: "#ffd75e",
    draw: ({ box, ring, across, wash }) => [
      wash(172, 30, 240, 24),
      ...box(172, 30, 240, 24),
      ring(188, 41, 5),
      ["M192 46L198 51"],
      across(208, 43, 300),
    ],
  },
  {
    name: "Accounts",
    as: "accounts",
    did: (
      <>
        New StatPearls accounts get a guided welcome I built.{" "}
        <a href="#statpearls-welcome">See what I built there</a>
      </>
    ),
    color: "#ffb3cf",
    draw: ({ ring, wash }) => [
      wash(462, 24, 34, 34),
      ring(482, 42, 18),
      ring(482, 37, 6),
      ["M470 55C473 46 491 46 494 55"],
    ],
  },
  {
    name: "Payments",
    as: "payments",
    did: (
      <>
        I built the StatPearls checkout, one page with cards, Apple Pay and
        Google Pay. <a href="#statpearls-checkout">Try it</a>
      </>
    ),
    color: "#86dfbc",
    draw: ({ box, across, wash }) => [
      wash(346, 254, 152, 96),
      ...box(346, 254, 152, 96),
      ["M344 280L500 279", "bold"],
      ["M345 286L499 286", "bold"],
      across(360, 308, 420),
      across(360, 326, 400),
      ...box(446, 312, 36, 22),
    ],
  },
  {
    name: "Email",
    as: "email",
    did: (
      <>
        Every email the new StatPearls sends can be switched off, reworded and
        tested by staff. <a href="#statpearls-mail">See what I built there</a>
      </>
    ),
    color: "#9cc9f5",
    draw: ({ box, wash }) => [
      wash(158, 92, 150, 92),
      ...box(158, 92, 150, 92),
      ["M158 93Q204 142 234 148"],
      ["M308 92Q262 140 232 148", "thin"],
      ["M160 182L212 134", "thin"],
      ["M306 183L254 134", "thin"],
    ],
  },
  {
    name: "A calendar",
    as: "a calendar",
    did: (
      <>
        Albatross, my own app, puts your calendars, mail and tasks together.{" "}
        <a href="#albatross">See Albatross</a>
      </>
    ),
    color: "#ff8268",
    draw: ({ box, across, down, ring, wash }) => [
      wash(158, 220, 150, 26),
      ...box(158, 220, 150, 132),
      across(158, 246, 308),
      across(158, 282, 308),
      across(158, 317, 308),
      down(208, 246, 352),
      down(258, 246, 352),
      down(182, 212, 228),
      down(284, 212, 228),
      ring(233, 300, 12),
    ],
  },
  {
    name: "An AI assistant",
    as: "an AI assistant",
    did: (
      <>
        The one in Albatross works through more than 200 typed tools.{" "}
        <a href="#albatross-jobs">See what it does</a>
      </>
    ),
    color: "#cbbcff",
    draw: ({ box, across, down, wash }) => [
      wash(346, 90, 116, 46),
      ...box(346, 90, 116, 46),
      ["M360 136L354 152L378 137"],
      across(360, 106, 446),
      across(360, 121, 420),
      ...box(386, 170, 112, 42),
      ["M484 212L490 228L466 213"],
      across(400, 191, 456),
      down(476, 180, 202, 0),
      across(465, 191, 487, 0),
      ["M469 184L483 198", "thin"],
      ["M483 184L469 198", "thin"],
    ],
  },
  {
    name: "Tools for staff",
    as: "tools for staff",
    did: (
      <>
        At WeTheHobby I built the screens that ended editing the database by
        hand. <a href="#wethehobby-admin">See them</a>
      </>
    ),
    color: "#c6ea4b",
    draw: ({ across, down, ring, wash }) => [
      wash(20, 66, 104, 306),
      down(130, 66, 376),
      ...[102, 142, 182, 222].flatMap((y, i) => [
        across(36, y, 114),
        ring([52, 92, 70, 100][i], y, 7),
      ]),
      across(36, 272, 108),
      across(36, 292, 90),
      across(36, 312, 100),
    ],
  },
  {
    name: "A phone app",
    as: "a phone app",
    did: (
      <>
        I built the first StatPearls app for iPhone and Android, and it works on
        a plane. <a href="#statpearls-app">See the app</a>
      </>
    ),
    color: "#ffb43d",
    draw: ({ box, across, ring, wash }) => [
      ["M508 150H624V390H508Z", "wash"],
      wash(522, 198, 90, 58),
      ["M520 146Q506 146 506 162"],
      ["M506 160L507 372Q507 388 522 388"],
      ["M520 388L612 387", "thin"],
      ["M610 388Q626 388 626 372"],
      ["M626 374L625 162Q625 146 610 146"],
      ["M612 146L518 147", "thin"],
      across(552, 160, 580),
      across(522, 182, 578),
      ...box(522, 196, 88, 58),
      across(522, 278, 610),
      across(522, 296, 598),
      across(522, 314, 604),
      ...box(522, 336, 88, 26),
      ring(566, 349, 5),
    ],
  },
];
const FRAME: Stroke[] = (() => {
  const { box, across, ring } = pen(3);
  return [
    ...box(16, 18, 496, 360),
    across(16, 65, 512, 1),
    ring(36, 42, 6),
    ring(58, 42, 6),
    ring(80, 42, 6),
  ];
})();
const DRAWN = PARTS.map(({ draw }, i) => draw(pen(i + 11)));

const Strokes = ({ of }: { of: Stroke[] }) => (
  <>
    {of.map(([d, kind], i) => (
      <path
        key={i}
        d={d}
        className={kind}
        pathLength={kind === "wash" ? undefined : 1}
        style={cx({ "--n": i / of.length })}
      />
    ))}
  </>
);

function Sketch() {
  const [on, setOn] = useState(["Search", "Accounts"]);
  const [last, setLast] = useState<string>();
  const part = PARTS.find((p) => p.name === last);
  const parts = PARTS.filter((p) => on.includes(p.name));
  return (
    <div className="sketch">
      <svg
        viewBox="0 0 640 404"
        role="img"
        aria-label={`A pen drawing of an app${parts.length ? ` with ${list(parts.map((p) => p.as))}` : ""}.`}
        data-phone={on.includes("A phone app") ? "" : undefined}
      >
        <g className="sheet">
          <Strokes of={FRAME} />
          {PARTS.map((p, i) => (
            <g
              key={p.name}
              className="bit"
              data-in={on.includes(p.name) ? "" : undefined}
              style={cx({ "--wash": p.color })}
            >
              <Strokes of={DRAWN[i]} />
            </g>
          ))}
        </g>
      </svg>
      <div className="picks">
        <div role="group" aria-label="What it needs">
          {PARTS.map(({ name }) => (
            <button
              key={name}
              type="button"
              aria-pressed={on.includes(name)}
              onClick={() => {
                setLast(name);
                setOn((o) =>
                  o.includes(name) ? o.filter((n) => n !== name) : [...o, name],
                );
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <p className="why">
        {part && on.includes(part.name)
          ? part.did
          : "Tap what yours needs. I’ve built every one of these before."}
      </p>
      <Draft
        rank="A"
        text={
          last && parts.length
            ? `It needs ${list(parts.map((p) => p.as))}.`
            : ""
        }
        hint="What you pick goes in your letter."
      />
    </div>
  );
}

// ---------- The king: move out of the old building, one room at a time ----------

const ROOMS: { name: string; as: string; did: ReactNode; color: string }[] = [
  {
    name: "Store",
    as: "the store",
    did: (
      <>
        StatPearls’ became one page that takes cards, Apple Pay and Google Pay.{" "}
        <a href="#statpearls-checkout">Try it</a>
      </>
    ),
    color: "#ffd75e",
  },
  {
    name: "Accounts",
    as: "accounts",
    did: (
      <>
        New StatPearls accounts get asked one question a screen.{" "}
        <a href="#statpearls-welcome">See what I built there</a>
      </>
    ),
    color: "#ffb3cf",
  },
  {
    name: "Publishing",
    as: "publishing",
    did: (
      <>
        At StatPearls this was a separate C# program. I moved it into the new
        site. <a href="#statpearls-pubmed">See how it publishes</a>
      </>
    ),
    color: "#9cc9f5",
  },
  {
    name: "Staff tools",
    as: "staff tools",
    did: (
      <>
        At StatPearls, inquiries and problem reports now land in one inbox.{" "}
        <a href="#statpearls-desk">See what I built there</a>
      </>
    ),
    color: "#c6ea4b",
  },
  {
    name: "Email",
    as: "email",
    did: (
      <>
        StatPearls’ emails were buried in code. Now staff can edit each one.{" "}
        <a href="#statpearls-mail">See what I built there</a>
      </>
    ),
    color: "#cbbcff",
  },
  {
    name: "Old records",
    as: "the old records",
    did: (
      <>
        At StatPearls an import brings over each night what changed that day.{" "}
        <a href="#statpearls-data">See what I built there</a>
      </>
    ),
    color: "#86dfbc",
  },
];

const Empty = () =>
  ROOMS.map(({ name }, i) => (
    <i key={name} style={cx({ "--x": i % 2, "--y": Math.floor(i / 2) })} />
  ));

function Moving() {
  const [moved, setMoved] = useState<number[]>([]);
  const last = moved.at(-1);
  const all = moved.length === ROOMS.length;
  const names = moved.map((i) => ROOMS[i].as);
  return (
    <div className="moving">
      <div className="street">
        <div className="house was" aria-hidden>
          <Empty />
          <span className="sign">{all ? "Moved" : "Open"}</span>
        </div>
        <div className="house new" aria-hidden>
          <Empty />
          <span className="sign" data-dark={moved.length ? undefined : ""}>
            {moved.length ? "Open" : "Soon"}
          </span>
        </div>
        <ul aria-label="Parts of the old system">
          {ROOMS.map(({ name, color }, i) => {
            const at = moved.indexOf(i);
            const slot = at < 0 ? i : at;
            return (
              <li
                key={name}
                data-moved={at < 0 ? undefined : ""}
                style={cx({
                  "--x": slot % 2,
                  "--y": Math.floor(slot / 2),
                  "--paint": color,
                })}
              >
                <button
                  type="button"
                  aria-pressed={at >= 0}
                  onClick={() =>
                    setMoved((m) =>
                      m.includes(i) ? m.filter((n) => n !== i) : [...m, i],
                    )
                  }
                >
                  {name}
                  {at >= 0 && <b aria-hidden>{at + 1}</b>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="why" aria-live="polite">
        {last === undefined
          ? "Tap the room that gives you the most trouble. It moves first."
          : ROOMS[last].did}
      </p>
      <Draft
        rank="K"
        text={
          names.length
            ? `The first thing to move is ${names[0]}${names.length > 1 ? `, then ${list(names.slice(1))}` : ""}.`
            : ""
        }
        hint="The order you pick goes in your letter."
      />
    </div>
  );
}

// ---------- The queen: what failed payments come to in a year ----------

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const count = (n: number) => Math.round(n).toLocaleString("en-US");

function Stake() {
  const id = useId();
  const [people, setPeople] = useState("2,000");
  const [price, setPrice] = useState("25");
  const [monthly, setMonthly] = useState(true);
  const [share, setShare] = useState(5);
  const [mine, setMine] = useState(false);
  const own =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setMine(true);
    };
  const n = Number(people.replace(/\D/g, ""));
  const each = Number(price.replace(/[^\d.]/g, "")) || 0;
  const fail = (n * share) / 100;
  const year = fail * each * (monthly ? 12 : 1);
  const often = monthly ? "month" : "year";
  const digits = (v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 8);
    return d && Number(d).toLocaleString("en-US");
  };
  return (
    <div className="stake">
      <div className="slip">
        <p>
          <label htmlFor={id + "n"}>People who subscribe</label>
          <input
            id={id + "n"}
            inputMode="numeric"
            autoComplete="off"
            value={people}
            onChange={(e) => own(setPeople)(digits(e.target.value))}
          />
        </p>
        <div className="row">
          <label htmlFor={id + "p"}>Price in dollars</label>
          <input
            id={id + "p"}
            inputMode="decimal"
            autoComplete="off"
            value={price}
            onChange={(e) =>
              own(setPrice)(e.target.value.replace(/[^\d.]/g, "").slice(0, 8))
            }
          />
          <span className="often" role="group" aria-label="How often they pay">
            {[true, false].map((m) => (
              <button
                key={String(m)}
                type="button"
                aria-pressed={monthly === m}
                onClick={() => own(setMonthly)(m)}
              >
                {m ? "a month" : "a year"}
              </button>
            ))}
          </span>
        </div>
        <p>
          <label htmlFor={id + "s"}>Payments that fail</label>
          <input
            id={id + "s"}
            type="range"
            min={1}
            max={20}
            value={share}
            aria-valuetext={`${share}%`}
            onChange={(e) => own(setShare)(Number(e.target.value))}
          />
          <b>{share}%</b>
        </p>
        <p className="sum">
          <span>At stake in a year</span>
          <b style={cx({ "--long": Math.max(7, money(year).length) })}>
            {money(year)}
          </b>
        </p>
      </div>
      <p className="why">
        {mine
          ? "That’s every payment that fails the first time. Some would pay later anyway, so what you lose is less."
          : "These numbers are only an example. Put in yours. Your payment provider can tell you how many fail."}
      </p>
      <Draft
        rank="Q"
        text={
          mine && year
            ? `About ${count(fail)} of our ${count(n)} payments fail each ${often}. That’s ${money(year)} a year.`
            : ""
        }
        hint="Your numbers go in your letter, and nowhere else."
      />
    </div>
  );
}

// ---------- The jack: three pages to read for the role ----------

type Proof = [big: string, rest: string, href: string];
const SEATS: { name: string; as: string; proof: Proof[] }[] = [
  {
    name: "Full stack",
    as: "It’s a full-stack role.",
    proof: [
      [
        "46%",
        "of the new StatPearls code, the most on a team of four",
        "#statpearls-rewrite",
      ],
      [
        "1 page",
        "to pay on, with cards, Apple Pay and Google Pay",
        "#statpearls-checkout",
      ],
      [
        "6 services",
        "that one song link opens on, in my own Lab86 Music",
        "#music",
      ],
    ],
  },
  {
    name: "Frontend",
    as: "It’s a frontend role.",
    proof: [
      [
        "20 stops",
        "on a wheel that recolors all of Albatross and keeps it readable",
        "#albatross-color",
      ],
      [
        "1 question",
        "a screen when you join StatPearls, and only the ones you need",
        "#statpearls-welcome",
      ],
      [
        "No signal",
        "needed to study in the phone app I built in React Native",
        "#statpearls-app",
      ],
    ],
  },
  {
    name: "Backend",
    as: "It’s a backend role.",
    proof: [
      [
        "3 more tries",
        "for a renewal that fails, and no surprise charges",
        "#statpearls-renewals",
      ],
      [
        "98%",
        "of the code that sends StatPearls articles to PubMed",
        "#statpearls-pubmed",
      ],
      [
        "Every night",
        "an import brings over what changed on the old site",
        "#statpearls-data",
      ],
    ],
  },
  {
    name: "AI",
    as: "It’s an AI role.",
    proof: [
      [
        "32 of 32",
        "trick songs matched right, where the old scoring got 13",
        "#music-versions",
      ],
      [
        "200+ tools",
        "that the assistant in Albatross can work with",
        "#albatross-jobs",
      ],
      [
        "92%",
        "of the code in the assistant StatPearls staff ask for help",
        "#statpearls-assistant",
      ],
    ],
  },
  {
    name: "Infrastructure",
    as: "It’s an infrastructure role.",
    proof: [
      [
        "30 seconds",
        "to get WeTheHobby back on air, down from 5 minutes",
        "#wethehobby-stream",
      ],
      [
        "1 link",
        "to point back at the last release, and CardHunt’s is undone",
        "#cardhunt-releases",
      ],
      [
        "Checked",
        "is what every CardHunt backup has to be before it’s kept",
        "#cardhunt-backups",
      ],
    ],
  },
  {
    name: "Embedded",
    as: "It’s an embedded role.",
    proof: [
      [
        "1 into 4",
        "is how I split a fast fiber port, in C and C++",
        "#precision-breakout",
      ],
      [
        "Pulled out",
        "and the alarm goes, from a worker that watches every module",
        "#precision-modules",
      ],
      [
        "Quieter",
        "fans, once two jobs couldn’t change the wrong one",
        "#precision-fans",
      ],
    ],
  },
];

function Seat() {
  const [on, setOn] = useState(0);
  const [mine, setMine] = useState(false);
  return (
    <div className="seat">
      <div className="picks">
        <div role="group" aria-label="The role">
          {SEATS.map(({ name }, i) => (
            <button
              key={name}
              type="button"
              aria-pressed={i === on}
              onClick={() => {
                setOn(i);
                setMine(true);
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <ul key={on}>
        {SEATS[on].proof.map(([big, rest, href], i) => (
          <li key={href} style={cx({ "--i": i })}>
            <a href={href}>
              <strong>{big}</strong> <span>{rest}</span>
            </a>
          </li>
        ))}
      </ul>
      <Draft
        rank="J"
        text={mine ? SEATS[on].as : ""}
        hint="The role you pick goes in your letter."
      />
    </div>
  );
}

// ---------- The ten: five questions, two clubs each ----------

const CHECKS: [ask: string, no: string][] = [
  ["Do changes go to a staging site first?", "we have no staging site"],
  ["Does a release have to pass a check?", "nothing checks a release"],
  ["Can you undo a bad one in minutes?", "undoing a bad one takes too long"],
  ["Does anything check your backups?", "nobody checks our backups"],
  ["Is it written down how to recover?", "recovery isn’t written down"],
];
const CLUB =
  "M50 6a21 21 0 0 1 17.6 32.5A21 21 0 1 1 55 72.5Q56 85 66 92H34Q44 85 45 72.5A21 21 0 1 1 32.4 38.5 21 21 0 0 1 50 6Z";
/** Where a ten has its clubs. The bottom half is upside down. */
const PIPS = [
  [30, 26],
  [70, 26],
  [50, 41],
  [30, 56],
  [70, 56],
  [30, 86],
  [70, 86],
  [50, 101],
  [30, 116],
  [70, 116],
];

function Ten() {
  const [said, setSaid] = useState<(boolean | undefined)[]>(
    CHECKS.map(() => undefined),
  );
  const done = said.every((s) => s !== undefined);
  const yes = said.filter(Boolean).length;
  const no = CHECKS.filter((_, i) => said[i] === false).map(([, n]) => n);
  const says = list(no);
  return (
    <div className="ten">
      <svg viewBox="0 0 100 142" aria-hidden>
        <rect width="100" height="142" rx="7" />
        {PIPS.map(([x, y], i) => (
          <path
            key={i}
            d={CLUB}
            data-in={i < yes * 2 ? "" : undefined}
            transform={`translate(${x} ${y}) ${y > 71 ? "rotate(180)" : ""} scale(.19) translate(-50 -50)`}
          />
        ))}
        {[0, 180].map((r) => (
          <text key={r} transform={`rotate(${r} 50 71)`} x="5" y="17">
            {yes * 2 || 0}
          </text>
        ))}
      </svg>
      <div className="row" aria-hidden>
        {PIPS.map((_, i) => (
          <svg key={i} viewBox="0 0 100 100">
            <path d={CLUB} data-in={i < yes * 2 ? "" : undefined} />
          </svg>
        ))}
      </div>
      <ol>
        {CHECKS.map(([ask], i) => (
          <li key={ask}>
            <span id={`ten-${i}`}>{ask}</span>
            <span role="group" aria-labelledby={`ten-${i}`}>
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  aria-pressed={said[i] === v}
                  onClick={() =>
                    setSaid((s) => s.map((o, j) => (j === i ? v : o)))
                  }
                >
                  {v ? "Yes" : "No"}
                </button>
              ))}
            </span>
          </li>
        ))}
      </ol>
      <Draft
        rank="10"
        text={says && `${says[0].toUpperCase()}${says.slice(1)}.`}
        hint={
          done
            ? "A full ten. You don’t need me for this one."
            : "Each no goes in your letter."
        }
      />
    </div>
  );
}

/** The pages beside the hand, in the order of the cards. */
export const PLAYS: (Detail & { rank: Rank })[] = [
  {
    rank: "A",
    id: "hire-sketch",
    title: ["Draw it", "first"],
    tone: TONE.lilac,
    look: "beside",
    text: (
      <>
        <p>
          You don’t need a spec to start. Say what your app has to do, and
          you’ll have a first drawing before you’ve written to me.
        </p>
        <p>
          I’ve taken two apps of my own from an idea to people using them,{" "}
          <a href="#music">Lab86 Music</a> and{" "}
          <a href="#albatross">Albatross</a>.
        </p>
      </>
    ),
    figure: <Sketch />,
  },
  {
    rank: "K",
    id: "hire-move",
    title: ["Stay open", "and move"],
    tone: TONE.sky,
    look: "beside",
    text: (
      <>
        <p>
          Replacing old software doesn’t have to mean closing for it. At
          StatPearls the old site stays open while we build the new one.
        </p>
        <p>
          The hard part is choosing what goes first. Move the rooms in your
          order, and see what became of the same one there.
        </p>
      </>
    ),
    figure: <Moving />,
  },
  {
    rank: "Q",
    id: "hire-stake",
    title: ["What failed", "cards cost"],
    tone: TONE.butter,
    look: "beside",
    text: (
      <>
        <p>
          Cards expire and banks say no, and a subscriber who meant to stay is
          gone. Work out what rides on that for you.
        </p>
        <p>
          For StatPearls I built{" "}
          <a href="#statpearls-renewals">three more tries over a week</a>, a
          reminder before each charge and{" "}
          <a href="#statpearls-forecast">a forecast of what’s at risk</a>.
        </p>
      </>
    ),
    figure: <Stake />,
  },
  {
    rank: "J",
    id: "hire-role",
    title: ["Which seat", "is empty?"],
    tone: TONE.forest,
    look: "beside",
    text: (
      <>
        <p>
          Pick the role you’re filling, and I’ll deal you the three things to
          look at first.
        </p>
        <p>
          The rest is in <a href="https://resume.lab86.io">my résumé</a>.
        </p>
      </>
    ),
    figure: <Seat />,
  },
  {
    rank: "10",
    id: "hire-check",
    title: ["Could you", "undo it?"],
    tone: TONE.night,
    look: "beside",
    text: (
      <>
        <p>
          Think of your last release, and what you’d have done if it broke. Each
          yes is worth two clubs.
        </p>
        <p>
          CardHunt has all five. I set up{" "}
          <a href="#cardhunt-releases">its releases</a> and{" "}
          <a href="#cardhunt-backups">its backups</a>.
        </p>
      </>
    ),
    figure: <Ten />,
  },
];
