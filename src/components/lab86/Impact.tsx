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

/** Commits by the end of each week, starting September 14. */
const ME = [
  0, 0, 0, 85, 125, 285, 308, 515, 647, 701, 734, 1128, 1259, 1265, 1273,
];
const THEM = [
  35, 117, 180, 225, 395, 711, 778, 882, 1001, 1047, 1074, 1151, 1242, 1332,
  1370,
];
const WEEKS =
  "Sep 20,Sep 27,Oct 4,Oct 11,Oct 18,Oct 25,Nov 1,Nov 8,Nov 15,Nov 22,Nov 29,Dec 6,Dec 13,Dec 20,Dec 23".split(
    ",",
  );
const JOINED = 2;
const MOST = 1400;

/** Two lines: my commits, and those of the other three put together. */
export function Race() {
  const [on, setOn] = useState(WEEKS.length - 1);
  const x = (i: number) => (i / (WEEKS.length - 1)) * 100;
  const y = (v: number) => 100 - (v / MOST) * 100;
  const path = (v: number[], from = 0) =>
    "M" +
    v
      .slice(from)
      .map((n, i) => `${x(i + from).toFixed(2)} ${y(n).toFixed(2)}`)
      .join("L");
  const read = (e: PointerEvent<HTMLElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - b.left) / b.width) * (WEEKS.length - 1));
    setOn(Math.min(WEEKS.length - 1, Math.max(0, i)));
  };
  return (
    <figure className="race">
      <dl>
        <div>
          <dt>of the code</dt>
          <dd>46%</dd>
        </div>
        <div>
          <dt>commits</dt>
          <dd>1,273</dd>
        </div>
        <div>
          <dt>merged pull requests</dt>
          <dd>251</dd>
        </div>
      </dl>
      <div className="plot">
        <p className="reading" aria-live="polite">
          <strong>By {WEEKS[on]}</strong>
          <span>
            <i className="me" /> {ME[on].toLocaleString("en-US")} by me
          </span>
          <span>
            <i /> {THEM[on].toLocaleString("en-US")} by the other three
          </span>
        </p>
        <div
          className="lines"
          onPointerMove={read}
          onPointerDown={read}
          style={cx({ "--x": x(on) })}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <path className="them" d={path(THEM)} />
            <path className="me" d={path(ME, JOINED)} />
          </svg>
          <u />
          <b style={cx({ "--y": y(THEM[on]) })} />
          <b className="me" style={cx({ "--y": y(ME[on]) })} />
          <span className="joined" style={cx({ "--at": x(JOINED) })}>
            I join
          </span>
        </div>
        <figcaption>
          Commits so far, from September 14 to December 23, 2026.
        </figcaption>
        <div className="sr-only">
          <table>
            <caption>Commits by the end of each week</caption>
            <thead>
              <tr>
                <th scope="col">Week to</th>
                <th scope="col">Me</th>
                <th scope="col">The other three</th>
              </tr>
            </thead>
            <tbody>
              {WEEKS.map((w, i) => (
                <tr key={w}>
                  <th scope="row">{w}</th>
                  <td>{ME[i]}</td>
                  <td>{THEM[i]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </figure>
  );
}
