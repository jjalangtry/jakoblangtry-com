import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import jakob from "@/assets/lab86/jakob.webp";
import { HEADS, Mark } from "./Mark";
import { Name } from "./Name";
import type { Note } from "./Plays";

const MAIL = "jakob@lab86.io";
/** A Cloudflare Worker that emails the letter on. Its source is in ~/services/letters-lab86. */
const POST = "https://lab86.io/api/letter";

export type Rank = "A" | "K" | "Q" | "J" | "10";
interface Offer {
  rank: Rank;
  name: string;
  line: string;
  /** where I have done it before */
  like: [text: string, href: string];
  /** the page beside the hand that goes with it */
  play: [text: string, href: string];
  /** what picking it writes in the letter */
  wants: string;
  /** what I would ask next */
  ask: string;
  art: ReactNode;
}

const CLUB =
  "M50 6a21 21 0 0 1 17.6 32.5A21 21 0 1 1 55 72.5Q56 85 66 92H34Q44 85 45 72.5A21 21 0 1 1 32.4 38.5 21 21 0 0 1 50 6Z";
const Club = (props: { className?: string }) => (
  <svg viewBox="0 0 100 100" aria-hidden {...props}>
    <path d={CLUB} fill="currentColor" />
  </svg>
);
const Art = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 120 80" aria-hidden>
    {children}
  </svg>
);

/** Ten of them, the way a ten has them. The last is the one that is live. */
const PIPS = [0, 1, 2].flatMap((row) =>
  (row === 1 ? [0, 1, 2, 3] : [0, 1, 2]).map((n) => [
    row === 1 ? 24 + n * 24 : 36 + n * 24,
    15 + row * 25,
  ]),
);

/** The best hand there is, all in clubs. The jack is Jakob. */
const OFFERS: Offer[] = [
  {
    rank: "A",
    name: "Build something new",
    line: "A web app, a phone app or an AI assistant, from the idea to launch.",
    like: ["Like Albatross", "#albatross"],
    play: ["Draw it first", "#hire-sketch"],
    wants: "We want to build something new.",
    ask: "What should it do, and who is it for?",
    art: (
      // The top club of the logo.
      <svg viewBox="33 9 34 40" fill="currentColor" aria-hidden>
        <path d="M49 33H51V40Q51.4 44.5 54.5 46.8H45.5Q48.6 44.5 49 40Z" />
        <path d="M42 34.5H58V36.5H42Z" />
        {HEADS.slice(6).map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    ),
  },
  {
    rank: "K",
    name: "Replace an old system",
    line: "A rewrite of the software your company has outgrown.",
    like: ["Like StatPearls", "#statpearls"],
    play: ["Plan the move", "#hire-move"],
    wants: "We need to replace an old system.",
    ask: "What runs it today, and what is wrong with it?",
    art: (
      <Art>
        <g transform="rotate(-7 45 34)">
          <path d="M14 8H76V58H14Z" fill="#c3bfb2" />
          <path d="M14 58V8H76" fill="none" stroke="#efece2" strokeWidth="2" />
          <path d="M76 8V58H14" fill="none" stroke="#7d7a70" strokeWidth="2" />
          <path d="M17 11H73V18H17Z" fill="#7d7a70" />
          <path
            d="M20 24H50M20 31H44M20 38H48"
            stroke="#7d7a70"
            strokeWidth="3"
          />
        </g>
        <rect x="44" y="24" width="66" height="48" rx="6" fill="#1257f0" />
        <rect
          x="44"
          y="24"
          width="66"
          height="48"
          rx="6"
          fill="none"
          stroke="var(--card)"
          strokeWidth="3"
        />
        <rect x="52" y="33" width="50" height="9" rx="4.5" fill="#ffffff" />
        <rect x="52" y="48" width="23" height="16" rx="3" fill="#ffc933" />
        <rect x="79" y="48" width="23" height="16" rx="3" fill="#9cc9f5" />
      </Art>
    ),
  },
  {
    rank: "Q",
    name: "Sell more online",
    line: "Checkout, subscriptions, renewals and the emails that bring people back.",
    like: ["Like StatPearls renewals", "#statpearls-renewals"],
    play: ["Work out what’s at stake", "#hire-stake"],
    wants: "We want to sell more online.",
    ask: "What do you sell, and where do people drop off?",
    art: (
      <Art>
        <path
          d="M32 6H80V72L74 67 68 72 62 67 56 72 50 67 44 72 38 67 32 72Z"
          fill="#ffd75e"
        />
        <path
          d="M40 18H60M40 28H54M40 38H58M66 18H72M66 28H72M66 38H72"
          stroke="#7a4300"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path d="M40 48H72" stroke="#7a4300" strokeWidth="1.6" />
        <circle
          cx="82"
          cy="52"
          r="17"
          fill="#14613b"
          stroke="var(--card)"
          strokeWidth="3"
        />
        <path
          d="M74.5 52.5 80 58 90 46.5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Art>
    ),
  },
  {
    rank: "J",
    name: "Hire me full-time",
    line: "I’m open to software engineering roles. I graduated in May 2026.",
    like: ["Read my résumé", "https://resume.lab86.io"],
    play: ["See what fits your role", "#hire-role"],
    wants: "We’re hiring a software engineer.",
    ask: "What is the role, and where is the team?",
    art: <img src={jakob.src} alt="" width="800" height="775" loading="lazy" />,
  },
  {
    rank: "10",
    name: "Make releases safe",
    line: "A staging site, releases you can undo, and backups that get checked.",
    like: ["Like CardHunt", "#cardhunt-releases"],
    play: ["Check your releases", "#hire-check"],
    wants: "We need safer releases.",
    ask: "Where does it run, and what keeps going wrong?",
    art: (
      <Art>
        {PIPS.map(([x, y], i) => (
          <path
            key={i}
            transform={`translate(${x - 10} ${y - 10}) scale(.2)`}
            d={CLUB}
            fill={i === 9 ? "#1f9d4d" : "var(--print)"}
          />
        ))}
      </Art>
    ),
  },
];
const PLAIN = {
  wants: "I have something else in mind.",
  ask: "What is it?",
};

/** The card that goes with the page someone was on when they decided to write. */
export const cardFor = (page?: string, side = ""): Rank | null =>
  /checkout|renewals|forecast|codes|seats|invoices|mail/.test(side)
    ? "Q"
    : /releases|backups/.test(side)
      ? "10"
      : ((
          {
            music: "A",
            albatross: "A",
            statpearls: "K",
            cardhunt: "A",
            wethehobby: "J",
            precision: "J",
            jakob: "J",
          } as Record<string, Rank>
        )[page ?? ""] ?? null);

export type Pick = Rank | "other" | null;

/** Pick a card to say what you need, and the letter to me has already begun. */
export function Hire({
  show,
  pick,
  note,
  onPick,
  onBack,
  children,
}: {
  show: boolean;
  pick: Pick;
  /** what the page beside the hand wrote, for the letter of its card */
  note: Note | null;
  onPick: (pick: Pick) => void;
  onBack: () => void;
  /** what lies under the hand */
  children: ReactNode;
}) {
  const offer = OFFERS.find((o) => o.rank === pick);
  const hand = useRef<HTMLUListElement>(null);
  const letter = useRef<HTMLFormElement>(null);
  const table = useRef<HTMLDivElement>(null);
  const put = (rank: Pick) => {
    onPick(rank);
    // On to the first blank, but not on a phone, where that would bring up the keyboard.
    if (rank && matchMedia("(pointer: fine)").matches)
      setTimeout(
        () =>
          letter.current
            ?.querySelector<HTMLInputElement>("input")
            ?.focus({ preventScroll: true }),
        420,
      );
  };
  // Back in the hand, by whichever way, the keyboard is on the card that was out.
  const last = useRef<Pick>(null);
  useEffect(() => {
    const was = last.current;
    last.current = pick;
    const at = document.activeElement;
    if (!was || pick || !show) return;
    if (at !== document.body && !table.current?.contains(at)) return;
    const i = Math.max(
      0,
      OFFERS.findIndex((o) => o.rank === was),
    );
    hand.current?.querySelectorAll("button")[i]?.focus({ preventScroll: true });
  }, [pick, show]);
  useEffect(() => {
    if (!pick || !show) return;
    const key = (e: globalThis.KeyboardEvent) =>
      e.key === "Escape" && !e.isComposing && onBack();
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [pick, show, onBack]);
  // A press on the bare table puts the card back as well. It has to begin there too, or
  // selecting what is in the letter could end it; and with a finger the first one only puts the
  // keyboard away.
  const bare = useRef(false);
  const press = (e: PointerEvent) => {
    bare.current =
      !!pick &&
      !(e.target as Element).closest(".card, .letter, h1") &&
      !(
        e.pointerType !== "mouse" &&
        document.activeElement?.matches("input, textarea")
      );
  };
  const release = (e: MouseEvent) => {
    if (bare.current && !(e.target as Element).closest(".card, .letter, h1"))
      onBack();
    bare.current = false;
  };
  let k = 0;
  return (
    <div
      ref={table}
      onPointerDown={press}
      onClick={release}
      className={cn(
        "felt",
        show && "dealt",
        pick && "writing",
        pick === "other" && "none",
      )}
    >
      <div className="call" data-fade>
        <h1 id="top-t" aria-label="Lab86">
          <Name show={show} bubble="#48a83a">
            Lab86
          </Name>
        </h1>
        <div className="how" inert={!!pick}>
          <p className="lead">
            I’m Jakob Langtry, and Lab86 is my software company in Rochester,
            NY.{" "}
            <span>
              I’m rewriting StatPearls with a team of four and leading
              engineering at CardHunt.
            </span>
          </p>
          <h2>Pick a card to hire me</h2>
          <p>
            <button type="button" onClick={() => put("other")}>
              Write about something else
            </button>{" "}
            <span>
              or email <a href={`mailto:${MAIL}`}>{MAIL}</a>.
            </span>
          </p>
        </div>
      </div>
      <ul className="hand" ref={hand} data-fade>
        {OFFERS.map((o, i) => (
          <li
            key={o.rank}
            className={cn("card", o.rank === pick && "picked")}
            style={
              { "--i": i, "--k": o.rank === pick ? 4 : k++ } as CSSProperties
            }
          >
            <div className="front">
              <Corner rank={o.rank} />
              <div className="art">{o.art}</div>
              <div className="offer">
                <h3>
                  <button
                    type="button"
                    aria-pressed={o.rank === pick}
                    onClick={() => (o.rank === pick ? onBack() : put(o.rank))}
                  >
                    {o.name}
                  </button>
                </h3>
                <p>{o.line}</p>
                <a className="play" href={o.play[1]}>
                  {o.play[0]}
                </a>
                <a href={o.like[1]}>{o.like[0]}</a>
              </div>
              <Corner rank={o.rank} />
            </div>
            <div className="reverse" aria-hidden>
              <Mark />
            </div>
          </li>
        ))}
      </ul>
      {children}
      <div className="blotter" data-fade inert={!pick}>
        <Letter
          form={letter}
          wants={(offer ?? PLAIN).wants}
          ask={(offer ?? PLAIN).ask}
          play={offer?.play}
          note={note && note.rank === pick ? note.text : ""}
          open={!!pick}
          back={onBack}
        />
      </div>
    </div>
  );
}

const Corner = ({ rank }: { rank: Rank }) => (
  <span className="corner" aria-hidden>
    {rank}
    <Club />
  </span>
);

type State = "writing" | "sending" | "sent" | "failed";

function Letter({
  form,
  wants,
  ask,
  play,
  note,
  open,
  back,
}: {
  form: React.RefObject<HTMLFormElement | null>;
  wants: string;
  ask: string;
  play?: Offer["play"];
  note: string;
  open: boolean;
  back: () => void;
}) {
  const id = useId();
  const [state, setState] = useState<State>("writing");
  const [by, setBy] = useState({
    name: "",
    email: "",
    company: "",
    message: "",
  });
  const done = useRef<HTMLParagraphElement>(null);
  const field = (name: keyof typeof by) => ({
    id: id + name,
    name,
    value: by[name],
    onChange: (e: { target: { value: string } }) =>
      setBy((b) => ({ ...b, [name]: e.target.value })),
  });
  // The note goes in front of whatever they wrote themselves, and gives way to the next one.
  const had = useRef("");
  useEffect(() => {
    const old = had.current;
    had.current = note;
    if (note === old) return;
    if (note) setState("writing");
    setBy((b) => {
      const own = b.message.startsWith(old)
        ? b.message.slice(old.length).trimStart()
        : b.message;
      return { ...b, message: [note, own].filter(Boolean).join("\n") };
    });
  }, [note]);
  useEffect(() => {
    if (state === "sent") done.current?.focus({ preventScroll: true });
  }, [state]);

  // Once a sent one is off the table, the next is a new one.
  useEffect(() => {
    if (open || state !== "sent") return;
    const t = setTimeout(() => {
      setBy((b) => ({ ...b, message: "" }));
      setState("writing");
    }, 400);
    return () => clearTimeout(t);
  }, [open, state]);

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "sending") return;
    const website = new FormData(e.currentTarget).get("website");
    setState("sending");
    try {
      const r = await fetch(POST, {
        method: "POST",
        // Plain text, so that no other request has to go first to ask whether it may.
        body: JSON.stringify({ ...by, wants, website }),
        signal: AbortSignal.timeout(12_000),
      });
      setState(r.ok ? "sent" : "failed");
    } catch {
      setState("failed");
    }
  };
  const mail = `mailto:${MAIL}?subject=${encodeURIComponent(wants)}&body=${encodeURIComponent(
    `Dear Jakob,\n\nI’m ${by.name}${by.company && ` from ${by.company}`}. ${wants}\n\n${by.message}\n\nWrite back to me at ${by.email}.`,
  )}`;

  return (
    <div className={cn("letter", state === "sent" && "turned")}>
      <form
        ref={form}
        className="paper"
        onSubmit={send}
        inert={state === "sent"}
        aria-label="Letter to Jakob"
      >
        <p className="dear">Dear Jakob,</p>
        <p className="who">
          <span>
            <label htmlFor={id + "name"}>I’m</label>{" "}
            <input
              {...field("name")}
              required
              maxLength={100}
              autoComplete="name"
              placeholder="your name"
            />
          </span>{" "}
          <span>
            <label htmlFor={id + "company"}>from</label>{" "}
            <input
              {...field("company")}
              maxLength={120}
              autoComplete="organization"
              placeholder="your company"
            />
          </span>
        </p>
        <p className="wants" aria-live="polite">
          <span key={wants}>{wants}</span>
        </p>
        <textarea
          {...field("message")}
          aria-label={ask}
          placeholder={ask}
          maxLength={8000}
          rows={4}
        />
        {play && (
          <p className="help">
            {note ? "Something to change?" : "Not sure what to write?"}{" "}
            <a href={play[1]}>{play[0]}</a>
          </p>
        )}
        <p className="who">
          <span>
            <label htmlFor={id + "email"}>Write back to me at</label>{" "}
            <input
              {...field("email")}
              type="email"
              required
              maxLength={200}
              autoComplete="email"
              placeholder="your email"
            />
          </span>
        </p>
        <input
          className="trap"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
        />
        <div className="acts">
          <Button className="go" disabled={state === "sending"}>
            {state === "sending" ? "Sending" : "Send letter"}
          </Button>
        </div>
        {state === "failed" && (
          <p className="failed" role="alert">
            That didn’t go through.{" "}
            <a href={mail}>Send it from your own email</a>, with everything you
            wrote already in it.
          </p>
        )}
        <button
          type="button"
          className="close"
          aria-label="Back to all cards"
          onClick={back}
        >
          <svg viewBox="0 0 20 20" aria-hidden>
            <path d="M4 4l12 12M16 4 4 16" />
          </svg>
        </button>
      </form>
      <div className="reverse sent" inert={state !== "sent"}>
        <Mark />
        <p ref={done} tabIndex={-1}>
          Sent. I’ll write back to {by.email}.
        </p>
        <Button type="button" className="go" onClick={back}>
          Back to the cards
        </Button>
      </div>
    </div>
  );
}
