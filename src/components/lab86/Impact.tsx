import { useState, type CSSProperties, type PointerEvent } from "react";

// How much of the StatPearls rewrite Jakob wrote. Counted from its main branch on December 23,
// 2026: every line by who last wrote it (git blame), without blank lines, generated files and
// data files. 230,170 of 502,817 lines, 1,273 of 2,643 commits (merges left out) and 251 of 676
// merged pull requests.

/** One square is 1,000 lines: what an area holds, how many are mine, and what those do. */
const AREAS: [
  name: string,
  all: number,
  mine: number,
  share: number,
  did: string,
][] = [
  [
    "PubMed",
    27,
    26,
    98,
    "checking articles, sending them and tracking what came back",
  ],
  ["Phone app", 23, 22, 98, "sign-in, quizzes, articles and the assistant"],
  [
    "Email",
    33,
    31,
    92,
    "sending, opting out, the staff pages and Question of the Day",
  ],
  [
    "Store and billing",
    50,
    32,
    64,
    "payments, renewals, refunds, discount codes and their tests",
  ],
  [
    "Accounts and welcome",
    12,
    7,
    59,
    "the guided welcome, profiles and recruiting",
  ],
  [
    "AI and chat",
    39,
    20,
    52,
    "suggested edits, model comparisons and the staff assistant",
  ],
  [
    "Shared parts",
    51,
    24,
    47,
    "faster page loads, search and the accessibility checks",
  ],
  [
    "Staff tools",
    47,
    21,
    45,
    "the front desk, bug reports and the health page",
  ],
  [
    "Moving old data",
    30,
    11,
    36,
    "the first nightly import, for articles and people",
  ],
  [
    "Writing and editing",
    45,
    10,
    22,
    "article pages, tagging and quicker queues",
  ],
  [
    "Courses and credit",
    74,
    16,
    21,
    "class lists, assignments and faster reports",
  ],
  [
    "Question banks",
    37,
    6,
    16,
    "the quiz player, which keeps answers on a bad connection",
  ],
  [
    "Database",
    34,
    4,
    13,
    "the tool that updates it, and tables for my own parts",
  ],
];

const cx = (v: Record<string, string | number>) => v as CSSProperties;

/** The whole rewrite as squares of 1,000 lines each. The filled ones are mine. */
export function Blocks() {
  const [on, setOn] = useState(0);
  const [name, , , share, did] = AREAS[on];
  return (
    <figure className="blocks">
      <p className="reading" aria-live="polite">
        <strong>{name}</strong>
        <span>
          {share}% mine: {did}.
        </span>
      </p>
      <ul>
        {AREAS.map(([name, all, mine, share], i) => (
          <li key={name} style={cx({ "--n": all })}>
            <button
              type="button"
              aria-pressed={i === on}
              aria-label={`${name}: ${share}% mine, ${mine} of ${all} squares`}
              onClick={() => setOn(i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)}
            >
              <span>{name}</span>
              <b>{share}%</b>
              <span className="squares">
                {Array.from({ length: all }, (_, j) => (
                  <i key={j} className={j < mine ? "mine" : undefined} />
                ))}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <figcaption>
        Counted December 23, 2026, by who last wrote each line. Tests are in,
        generated files are out.
      </figcaption>
    </figure>
  );
}
