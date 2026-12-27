import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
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

interface Topic {
  id: string;
  name: string;
  did: string;
  /** how much of its code is mine, in percent */
  share?: number;
  /** it has a page of its own; the others are only told about here */
  page?: boolean;
}

/** Everything in a project by name, and a line about the one pointed at. */
export function Contents({
  groups,
}: {
  groups: { name: string; items: Topic[] }[];
}) {
  const all = groups.flatMap((g) => g.items);
  const [on, setOn] = useState(all[0].id);
  const now = all.find((t) => t.id === on)!;

  // A link to one without a page of its own opens the list with that one picked.
  useEffect(() => {
    const ids = groups.flatMap((g) => g.items.map((t) => t.id));
    const pick = () => {
      const id = location.hash.slice(1);
      if (ids.includes(id)) setOn(id);
    };
    pick();
    addEventListener("hashchange", pick);
    return () => removeEventListener("hashchange", pick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="topics">
      <p className="reading" aria-live="polite">
        <strong>{now.name}</strong>
        <span>{now.did}</span>
      </p>
      {groups.map((g) => (
        <section key={g.name}>
          <h4>{g.name}</h4>
          <ul>
            {g.items.map(({ id, name, share, page }) => {
              const point = {
                onPointerEnter: (e: PointerEvent) =>
                  e.pointerType === "mouse" && setOn(id),
                onFocus: () => setOn(id),
              };
              return (
                <li key={id} data-on={id === on || undefined}>
                  {page ? (
                    <a href={`#${id}`} {...point}>
                      {name}
                    </a>
                  ) : (
                    <button
                      type="button"
                      id={id}
                      aria-pressed={id === on}
                      onClick={() => setOn(id)}
                      {...point}
                    >
                      {name}
                    </button>
                  )}
                  {share && <small>{share}%</small>}
                </li>
              );
            })}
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
