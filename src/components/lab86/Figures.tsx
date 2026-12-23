import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

/** A picture of the real thing. */
export function Shot({
  src,
  alt,
  width,
  height,
  note,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  note?: string;
}) {
  return (
    <figure
      className="shot"
      style={{ "--ratio": width / height } as React.CSSProperties}
    >
      <img src={src} alt={alt} width={width} height={height} loading="lazy" />
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}

/** Screens from a phone, side by side. */
export function Phones({
  screens,
  note,
}: {
  screens: { src: string; alt: string; caption?: string }[];
  note?: string;
}) {
  return (
    <figure className="phones">
      <ul>
        {screens.map((s) => (
          <li key={s.src}>
            <img
              src={s.src}
              alt={s.alt}
              width={600}
              height={1304}
              loading="lazy"
            />
            {s.caption && <span>{s.caption}</span>}
          </li>
        ))}
      </ul>
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}

/** The table of contents for a long project, with how much of each part is mine where that can be told. */
export function Contents({
  groups,
}: {
  groups: {
    name: string;
    items: [id: string, name: string, share?: number][];
  }[];
}) {
  return (
    <div className="topics">
      {groups.map((g) => (
        <section key={g.name}>
          <h4>{g.name}</h4>
          <ul>
            {g.items.map(([id, name, share]) => (
              <li key={id}>
                <a href={`#${id}`}>{name}</a>
                {share && <small>{share}%</small>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

const CHOICES = [
  {
    text: "An oral antihistamine",
    why: "Antihistamines help with hives and itching. They don’t open the airway or raise the blood pressure.",
  },
  {
    text: "Intramuscular epinephrine",
    right: true,
    why: "Right. Epinephrine works on both problems at once: the swelling airway and the falling blood pressure.",
  },
  {
    text: "An inhaled bronchodilator",
    why: "A bronchodilator eases wheezing in the lungs. The stridor here comes from swelling higher up.",
  },
  {
    text: "A corticosteroid",
    why: "Steroids take hours to work, and this patient has minutes.",
  },
];

/** A small working copy of the Question of the Day page. */
export function Question() {
  const [tried, setTried] = useState<number[]>([]);
  const last = tried.at(-1);
  const done = last !== undefined && !!CHOICES[last].right;
  return (
    <div className="question">
      <p className="ask">
        A patient develops stridor and hypotension after an allergen. What is
        the first-line treatment?
      </p>
      <ul>
        {CHOICES.map((c, i) => {
          const wrong = tried.includes(i) && !c.right;
          return (
            <li key={c.text}>
              <button
                type="button"
                data-state={
                  wrong ? "wrong" : done && c.right ? "right" : "open"
                }
                disabled={wrong || done}
                onClick={() => setTried([...tried, i])}
              >
                <i aria-hidden>{"ABCD"[i]}</i>
                {c.text}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="why" aria-live="polite">
        {last === undefined
          ? "A sample question that works like the real page. Tap an answer."
          : CHOICES[last].why}
        {last !== undefined && !done && " Try again."}
        {done && (
          <button type="button" className="again" onClick={() => setTried([])}>
            Start over
          </button>
        )}
      </p>
    </div>
  );
}

/** A graded question with one suggested edit to accept or reject. */
export function Grader() {
  const [choice, setChoice] = useState<"accept" | "reject">();
  const better = choice === "accept";
  return (
    <div className="grader">
      <div className="grade">
        <b aria-label={`Grade ${better ? "A" : "C"}`}>{better ? "A" : "C"}</b>
        <span>{better ? "Up from C" : "AI grade"}</span>
      </div>
      <div className="notes">
        <ul>
          <li data-fixed={better || undefined}>
            It asks for the answer that isn’t true, so it tests reading more
            than medicine.
          </li>
          <li data-fixed={better || undefined}>
            It never describes a patient.
          </li>
        </ul>
        <p className="edit">
          {choice !== "accept" && (
            <del>Which of these is not true about asthma?</del>
          )}{" "}
          {choice !== "reject" && (
            <ins>
              An adult wheezes on and off, mostly at night. Which test best
              confirms asthma?
            </ins>
          )}
        </p>
        <p className="decide" aria-live="polite">
          {choice ? (
            <>
              {better
                ? "Saved as a new revision."
                : "Rejected. The question stays as it was."}
              <button
                type="button"
                className="again"
                onClick={() => setChoice(undefined)}
              >
                Start over
              </button>
            </>
          ) : (
            <>
              <Button className="go" onClick={() => setChoice("accept")}>
                Accept the edit
              </Button>
              <Button className="go quiet" onClick={() => setChoice("reject")}>
                Reject it
              </Button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

const AREAS = [
  "People",
  "Organizations",
  "Articles",
  "Questions",
  "Credits",
  "Billing",
  "Quiz history",
];
const HOURS = Array.from({ length: 15 }, (_, i) => 9 + 35 / 60 + i);

/** A day of copying the old site into the new one. */
export function Nightly() {
  const at = (h: number) => `${(h / 24) * 100}%`;
  return (
    <figure className="nightly">
      <div className="lanes">
        {AREAS.map((name, i) => (
          <div key={name} className="lane">
            <span>{name}</span>
            <div>
              <i
                style={{
                  left: at(1.08 + i * 0.857),
                  width: at(0.8),
                }}
              />
              {(name === "People" || name === "Articles") &&
                HOURS.map((h) => <b key={h} style={{ left: at(h) }} />)}
            </div>
          </div>
        ))}
        <div className="lane hours" aria-hidden>
          <span />
          <div>
            {["Midnight", "6 AM", "Noon", "6 PM"].map((t, i) => (
              <em key={t} style={{ left: at(i * 6) }}>
                {t}
              </em>
            ))}
          </div>
        </div>
      </div>
      <figcaption>
        Overnight, everything that changed. Through the day, new accounts and
        article edits every hour. The night’s blocks are drawn the same length;
        the real ones vary.
      </figcaption>
    </figure>
  );
}

const TIMES = [
  ["Next quiz question", 97, 11],
  ["Save your profile", 81, 14],
  ["Remove a saved activity", 162, 27],
  ["Open a question from a queue", 315, 214],
  ["Open the school reports", 465, 402],
] as const;

/** Paired bars: how long an action took before and after. */
export function Times() {
  const max = 465;
  return (
    <figure className="times">
      <p className="key" aria-hidden>
        <span>
          <i className="old" /> Before
        </span>
        <span>
          <i /> After
        </span>
      </p>
      <table>
        <caption className="sr-only">
          Milliseconds from the press to the result
        </caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Action</th>
            <th scope="col">Before and after</th>
          </tr>
        </thead>
        <tbody>
          {TIMES.map(([name, before, after]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>
                <span
                  className="length old"
                  style={{ "--len": before / max } as React.CSSProperties}
                >
                  <i />
                  {before} ms
                </span>
                <span
                  className="length"
                  style={{ "--len": after / max } as React.CSSProperties}
                >
                  <i />
                  <b>{after} ms</b>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption>
        Middle of five timed runs on a test server, December 2026.
      </figcaption>
    </figure>
  );
}

/** Steps that happen in order, each with what comes out of it. */
export function Steps({
  items,
}: {
  items: { name: string; line: ReactNode; end?: string }[];
}) {
  return (
    <ol className="steps">
      {items.map((s) => (
        <li key={s.name}>
          <strong>{s.name}</strong>
          <span>{s.line}</span>
          {s.end && <em>{s.end}</em>}
        </li>
      ))}
    </ol>
  );
}

const SERVICES = [
  ["Spotify", "Yes", "Yes", "Yes"],
  ["Apple Music", "Yes", "Yes", "Yes"],
  ["TIDAL", "Yes", "Yes", "Yes"],
  ["YouTube Music", "Yes", "Yes", "Yes"],
  ["Deezer", "Yes", "Yes", "With extra setup"],
  ["Amazon Music", "Search", "No", "No"],
];
export const Services = () => (
  <table className="services">
    <thead>
      <tr>
        <td />
        <th scope="col">Song links</th>
        <th scope="col">Playlists from</th>
        <th scope="col">Playlists to</th>
      </tr>
    </thead>
    <tbody>
      {SERVICES.map(([name, ...cells]) => (
        <tr key={name}>
          <th scope="row">{name}</th>
          {cells.map((c, i) => (
            <td key={i} data-no={c === "No" || undefined}>
              {c}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

const RELEASES = [
  { name: "Release 43", line: "Built an hour ago" },
  { name: "Release 42", line: "Built yesterday" },
  { name: "Release 41", line: "Built last week" },
];

/** Three builds on a server and the one link that says which is live. */
export function Releases() {
  const [live, setLive] = useState(0);
  return (
    <div className="releases">
      <p className="visitor">cardhunt.ai</p>
      <ul style={{ "--live": live } as React.CSSProperties}>
        {RELEASES.map((r, i) => (
          <li key={r.name}>
            <button
              type="button"
              aria-pressed={live === i}
              onClick={() => setLive(i)}
            >
              <strong>{r.name}</strong>
              <span>{live === i ? "Live" : r.line}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="why" aria-live="polite">
        {live
          ? `Rolled back to ${RELEASES[live].name.toLowerCase()}. Nothing had to be rebuilt.`
          : "An example you can try. Pick an older release to roll back."}
      </p>
    </div>
  );
}

export const Recovery = () => (
  <figure className="recovery">
    <dl>
      <div>
        <dt>Before</dt>
        <dd>
          <i style={{ "--len": 1 } as React.CSSProperties} />
          <b>5 minutes</b>
        </dd>
      </div>
      <div className="now">
        <dt>After</dt>
        <dd>
          <i style={{ "--len": 0.1 } as React.CSSProperties} />
          <b>About 30 seconds</b>
        </dd>
      </div>
    </dl>
    <figcaption>Time to get a stream back, drawn to scale.</figcaption>
  </figure>
);

const inline = (s: string) =>
  s
    .split(/(\*\*[^*]+\*\*|\*[^*]+\*)/)
    .map((t, i) =>
      t.startsWith("**") && t.length > 4 ? (
        <strong key={i}>{t.slice(2, -2)}</strong>
      ) : t.startsWith("*") && t.length > 2 ? (
        <em key={i}>{t.slice(1, -1)}</em>
      ) : (
        t
      ),
    );

/** Type Markdown on one side, read it on the other. */
export function Markdown() {
  const [text, setText] = useState(
    "# Hobby box, 2024\nTwenty packs with **one autograph** in every box.\n- Four cards a pack\n- Opened *live* on stream",
  );
  const out: ReactNode[] = [];
  let list: ReactNode[] = [];
  const close = () => {
    if (list.length) out.push(<ul key={`l${out.length}`}>{list}</ul>);
    list = [];
  };
  text.split("\n").forEach((line, i) => {
    if (line.startsWith("- ")) {
      list.push(<li key={i}>{inline(line.slice(2))}</li>);
      return;
    }
    close();
    if (line.startsWith("# "))
      out.push(<h4 key={i}>{inline(line.slice(2))}</h4>);
    else if (line.trim()) out.push(<p key={i}>{inline(line)}</p>);
  });
  close();
  return (
    <div className="markdown">
      <label>
        <span>What staff type</span>
        <textarea
          value={text}
          rows={6}
          spellCheck={false}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <div>
        <span>What buyers read</span>
        <div className="read">{out}</div>
      </div>
    </div>
  );
}

const LANES = [0, 1, 2, 3];

/** One port that can act as four. */
export function Breakout() {
  const [split, setSplit] = useState(true);
  return (
    <div className="breakout" data-split={split || undefined}>
      <svg
        viewBox="0 0 600 320"
        role="img"
        aria-label={
          split
            ? "One port on the left with four lanes, each going to its own port on the right."
            : "One port on the left with four lanes bundled into one cable to a single port on the right."
        }
      >
        <rect className="box" x="14" y="70" width="118" height="180" rx="14" />
        {LANES.map((i) => (
          <circle key={i} className="dot" cx="106" cy={100 + i * 40} r="8" />
        ))}
        <g className="one">
          {LANES.map((i) => (
            <path
              key={i}
              d={`M106 ${100 + i * 40}C190 ${100 + i * 40} 190 ${148 + i * 8} 270 ${148 + i * 8}H494`}
            />
          ))}
          <rect
            className="box"
            x="468"
            y="70"
            width="118"
            height="180"
            rx="14"
          />
          <circle className="dot" cx="494" cy="160" r="17" />
        </g>
        <g className="four">
          {LANES.map((i) => (
            <g key={i}>
              <path
                d={`M106 ${100 + i * 40}C250 ${100 + i * 40} 300 ${40 + i * 80} 494 ${40 + i * 80}`}
              />
              <rect
                className="box"
                x="468"
                y={10 + i * 80}
                width="118"
                height="60"
                rx="12"
              />
              <circle className="dot" cx="494" cy={40 + i * 80} r="8" />
            </g>
          ))}
        </g>
      </svg>
      <p>
        <Button className="go" onClick={() => setSplit(!split)}>
          {split ? "Join them again" : "Break it out"}
        </Button>
        <span aria-live="polite">
          {split ? "Four ports, one lane each" : "One port, four lanes"}
        </span>
      </p>
    </div>
  );
}

/** A row of ports watched by a worker. Pull a module and the light follows. */
export function Modules() {
  const [plugged, setPlugged] = useState([true, true, true, true]);
  const [seen, setSeen] = useState(plugged);
  const [log, setLog] = useState<string>();
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const toggle = (i: number) => {
    const next = plugged.map((p, j) => (i === j ? !p : p));
    setPlugged(next);
    clearTimeout(timer.current);
    // The worker notices on its next look, not at the moment itself.
    timer.current = window.setTimeout(() => {
      setSeen(next);
      setLog(
        next[i]
          ? `Port ${i + 1}: module back in. Alarm cleared, light green.`
          : `Port ${i + 1}: module gone. Alarm raised, light red.`,
      );
    }, 650);
  };
  return (
    <div className="modules">
      <ul>
        {plugged.map((p, i) => (
          <li key={i} data-seen={seen[i] ? "in" : "out"}>
            <i className="light" />
            <button
              type="button"
              aria-pressed={p}
              aria-label={`Module in port ${i + 1}`}
              onClick={() => toggle(i)}
            >
              <span />
            </button>
            {i + 1}
          </li>
        ))}
      </ul>
      <p className="why" aria-live="polite">
        {log ?? "Pull a module out and wait a moment for the worker to notice."}
      </p>
    </div>
  );
}

/** Two jobs sharing one bank switch, before and after they learned to take turns. */
export const Banks = () => (
  <div className="banks">
    <section>
      <h4>Before</h4>
      <ol>
        <li className="a">Job A picks bank 1</li>
        <li className="b">Job B picks bank 2</li>
        <li className="a bad">Job A sets its fan, in the wrong bank</li>
      </ol>
    </section>
    <section>
      <h4>After</h4>
      <ol>
        <li className="a">Job A picks bank 1</li>
        <li className="a">Job A sets its fan</li>
        <li className="b">Job B picks bank 2</li>
        <li className="b">Job B sets its fan</li>
      </ol>
    </section>
  </div>
);
