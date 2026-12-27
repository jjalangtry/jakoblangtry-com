import {
  useCallback,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { BubbleSvg } from "@/components/ui/bubble-svg";
import { BubbleText } from "@/components/ui/bubble-text";
import { Button } from "@/components/ui/button";
import { Compare } from "@/components/ui/compare";
import { InkText } from "@/components/ui/ink-text";
import { PixelText } from "@/components/ui/pixel-text";
import { cn } from "@/lib/utils";
import albatross from "@/assets/lab86/albatross.webp";
import jakob from "@/assets/lab86/jakob.webp";
import music from "@/assets/lab86/music.webp";
import statpearlsLogo from "@/assets/lab86/statpearls.svg?raw";
import statpearlsNew from "@/assets/lab86/statpearls-new.webp";
import statpearlsOld from "@/assets/lab86/statpearls-old.webp";
import { Name } from "./Name";
import { Mark } from "./Mark";
import { Bird, Cards, Note, Pack, Transceiver } from "./Objects";
import { KINDS, Split } from "./Split";
import { DETAILS, type Detail } from "./details";
import { cardFor, Hire, type Pick } from "./Hire";
import { Begin, PLAYS, type Note as Written } from "./Plays";
import { usePages, type PageColors } from "./use-pages";

const COLORS: PageColors[] = [
  { bg: "#cbe2b8", ink: "#163a19", soft: "#2f7a2c" },
  { bg: "#1b1712", ink: "#fff3d6", soft: "#ffc94f" },
  {
    bg: "#2f3a1a",
    ink: "#f4f9de",
    soft: "#c6ea4b",
    name: "#ff7a59",
    line: "#10170a",
  },
  {
    bg: "#9cc9f5",
    ink: "#0a1838",
    soft: "#1746a8",
    role: "#f0371f",
    name: "#1257f0",
    line: "#0a1838",
  },
  { bg: "#e2f3ee", ink: "#0b2f4f", soft: "#016eb8" },
  { bg: "#1d43c6", ink: "#ffffff", soft: "#b3c8ff" },
  { bg: "#43c8d2", ink: "#06254f", soft: "#084f6d" },
  { bg: "#ffb43d", ink: "#3a1704", soft: "#8a3207" },
  { bg: "#17331b", ink: "#eaf6dd", soft: "#a4d68e" },
];
/** The first page is the one to hire me on. */
const HIRE = 0;
const JAKOB = 8;

const RESUME = "https://resume.lab86.io";

/** The bar at the bottom: the kinds of work, always in the same place, then the pages of the kind
    that is open. The numbers are the pages above. */
const INDEX: [page: number, id: string, name: string][] = [
  [2, "music", "Music"],
  [3, "albatross", "Albatross"],
  [4, "statpearls", "StatPearls"],
  [5, "cardhunt", "CardHunt"],
  [6, "wethehobby", "WeTheHobby"],
  [7, "precision", "Precision Optical"],
];
const PARTS = KINDS.map(({ name, to, work }) => ({
  name,
  to,
  pages: INDEX.filter(([, id]) => work.some((w) => w[0] === id)),
}));

/** All of it again on the first page, with what is happening now in front. */
const WORK: [page: number, id: string, name: string, what: string][] = [
  [4, "statpearls", "StatPearls", "Software consultant"],
  [5, "cardhunt", "CardHunt", "Head of engineering"],
  [2, "music", "Lab86 Music", "My song link app"],
  [3, "albatross", "Albatross", "My email app"],
  [6, "wethehobby", "WeTheHobby", "Co-op"],
  [7, "precision", "Precision Optical", "Co-op"],
];

/** The colours of each page, then of the pages to the side of it. */
const TONES: PageColors[][] = COLORS.map((cover, i) => [
  cover,
  ...(i === HIRE
    ? PLAYS
    : (DETAILS[INDEX.find(([page]) => page === i)?.[1] ?? ""] ?? [])
  ).map((d) => ({ ...cover, ...d.tone })),
]);

/** Each kind of work has its own lettering: Lab86 products bubble, consulting is inked, jobs are pixels. */
const LETTERING = {
  Lab86: BubbleText,
  Consulting: InkText,
  "Software engineer": PixelText,
};
type Role = keyof typeof LETTERING;
const ROLES: (Role | null)[] = [
  null,
  null,
  "Lab86",
  "Lab86",
  "Consulting",
  "Consulting",
  "Software engineer",
  "Software engineer",
  null,
];

const vars = ({ bg, ink, soft, role, name }: PageColors) =>
  ({
    "--bg": bg,
    "--ink": ink,
    "--soft": soft,
    "--role": role ?? soft,
    "--name": name ?? ink,
  }) as CSSProperties;

export default function Home() {
  const main = useRef<HTMLElement>(null);
  const ground = useRef<HTMLCanvasElement>(null);
  const at = usePages(main, ground, TONES);
  const [pick, setPick] = useState<Pick>(null);
  const [note, setNote] = useState<Written | null>(null);
  /** From a page beside the hand to the letter, with what it wrote. */
  const begin = useCallback((n: Written) => {
    setNote(n);
    setPick(n.rank);
  }, []);
  const shown = (i: number) =>
    at.paged ? at.active === i : at.seen.includes(i);

  /** Two neighbours with the same role keep that word still while the rest changes. */
  const role = (i: number) => {
    const [lo, hi] = at.between;
    const shared =
      at.paged &&
      (i === lo || i === hi) &&
      ROLES[lo] === ROLES[hi] &&
      at.level[lo] &&
      !at.side[lo] &&
      !at.side[hi];
    return shared
      ? { show: at.near === i, instant: true }
      : { show: shown(i), instant: false };
  };
  const project = (i: number, id: string, name: string) => ({
    id,
    tones: TONES[i],
    side: at.side[i] ?? 0,
    on: shown(i),
    turn: at.turn,
    kind: ROLES[i]!.split(" ")[0].toLowerCase(),
    title: (
      <Title
        id={id}
        role={ROLES[i]!}
        name={name}
        outline={COLORS[i].line}
        show={shown(i)}
        roleShow={role(i)}
      />
    ),
  });

  return (
    <>
      <canvas ref={ground} id="ground" aria-hidden="true" />
      <header className="bar">
        <a className="home" href="#top" aria-label="Lab86, back to the top">
          <Mark />
        </a>
        <a
          className="back"
          href="#work"
          hidden={!ROLES[at.near]}
          aria-label="Back to all work"
        >
          <Chevron d="M12.5 4 6.5 10l6 6" />
          All work
        </a>
        <a
          className="back"
          href="#hire"
          hidden={at.near !== HIRE || !at.side[HIRE]}
          aria-label="Back to all cards"
        >
          <Chevron d="M12.5 4 6.5 10l6 6" />
          All cards
        </a>
        <nav aria-label="Contact">
          <a href={RESUME}>Résumé</a>
          <Button asChild className="go">
            <a
              href="#hire"
              aria-current={at.near === HIRE || undefined}
              onClick={() => {
                // It opens with the card for the work they were looking at.
                const id = INDEX.find(([page]) => page === at.near)?.[1];
                const side = DETAILS[id ?? ""]?.[(at.side[at.near] ?? 0) - 1];
                const card = cardFor(
                  at.near === JAKOB ? "jakob" : id,
                  side?.id,
                );
                if (card) setPick(card);
              }}
            >
              Hire me
            </a>
          </Button>
        </nav>
      </header>

      <main ref={main}>
        <section
          className="page project hire"
          id="top"
          data-page
          style={vars(COLORS[HIRE])}
          aria-labelledby="top-t"
        >
          <div className="view">
            <div className="track">
              <div className="panel hold" id="hire">
                <Hire
                  show={shown(HIRE)}
                  pick={pick}
                  note={note}
                  onPick={setPick}
                >
                  <nav
                    className="seen"
                    aria-labelledby="seen-t"
                    inert={!!pick}
                    data-fade
                  >
                    <h2 id="seen-t">
                      <a href="#work">See my work</a>
                    </h2>
                    <ul>
                      {WORK.map(([page, id, name, what]) => (
                        <li key={id} style={vars(COLORS[page])}>
                          <a href={`#${id}`}>
                            <b>{name}</b> <span>{what}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </Hire>
              </div>
              <Begin value={begin}>
                <Posters
                  details={PLAYS}
                  tones={TONES[HIRE]}
                  live={shown(HIRE) ? (at.side[HIRE] ?? 0) : 0}
                />
              </Begin>
            </div>
            <Pager
              details={PLAYS}
              tones={TONES[HIRE]}
              side={at.side[HIRE] ?? 0}
              turn={at.turn}
            />
          </div>
        </section>

        <section
          className="page work"
          id="work"
          data-page
          style={vars(COLORS[1])}
          aria-labelledby="work-t"
        >
          <div className="view">
            <h2 id="work-t" className="sr-only">
              Choose a kind of work
            </h2>
            <Split show={shown(1)} />
          </div>
        </section>

        <Project
          {...project(2, "music", "Music")}
          charm={
            <BubbleSvg
              movable
              show={shown(2)}
              delay={0.35}
              ground={COLORS[2].bg}
            >
              <Note />
            </BubbleSvg>
          }
          stage={
            <Product
              src={music.src}
              alt="The Lab86 Music home page, with a box for pasting a song link and buttons to connect Spotify, Apple Music, TIDAL, YouTube Music and Deezer."
            />
          }
          more="How it works"
          go={<Go href="https://music.lab86.io">Open Lab86 Music</Go>}
        >
          <p className="lead">
            Paste a song link and get the same song on Spotify, Apple Music,
            Deezer, TIDAL, YouTube Music and Amazon Music. No account needed.
          </p>
          <ul>
            <li>
              Matches songs by ISRC, the ID every recording carries, then by
              fuzzy search, and scores how sure it is.
            </li>
            <li>
              Converts whole playlists, and comes with a public API, an iOS
              Shortcut and share links.
            </li>
          </ul>
          <p className="stack">
            Next.js, TypeScript, PostgreSQL, Drizzle, Apple MusicKit
          </p>
        </Project>

        <Project
          {...project(3, "albatross", "Albatross")}
          charm={
            <BubbleSvg
              movable
              show={shown(3)}
              delay={0.35}
              ground={COLORS[3].bg}
            >
              <Bird />
            </BubbleSvg>
          }
          stage={
            <Product
              src={albatross.src}
              alt="Albatross with an inbox on the left and its assistant on the right, showing a finished presentation and the files it used. The messages are sample data."
            />
          }
          more="What it does"
          go={<Go href="https://mail.lab86.io">Open Albatross</Go>}
        >
          <p className="lead">
            An email and calendar app that sorts your mail, shows your calendar
            and tasks, and writes you a brief each morning.
          </p>
          <ul>
            <li>
              Puts Google, Microsoft, iCloud and IMAP accounts in one place.
            </li>
            <li>
              Its assistant works through more than 200 typed tools to triage,
              summarize, draft, label and plan.
            </li>
          </ul>
          <p className="stack">
            Next.js, TypeScript, Convex, Nylas, Vercel AI SDK, Stripe
          </p>
        </Project>

        <Project
          {...project(4, "statpearls", "StatPearls")}
          stage={
            <div className="rebuild">
              <BubbleSvg
                movable
                markup={statpearlsLogo}
                label="StatPearls logo"
                show={shown(4)}
                delay={0.2}
                ground={COLORS[4].bg}
              />
              <div className="proof" data-fade>
                <Compare
                  show={shown(4)}
                  width={1440}
                  height={900}
                  label="How much of the old StatPearls home page to show"
                  before={{
                    src: statpearlsOld.src,
                    alt: "The old StatPearls home page, covered by a sale banner, an email form and a chat message.",
                  }}
                  after={{
                    src: statpearlsNew.src,
                    alt: "The new StatPearls home page, with search, a question box and links to articles, continuing education and board review.",
                  }}
                />
              </div>
            </div>
          }
          more="My part in it"
        >
          <p className="when">Software consultant, June 2026 to now</p>
          <p className="lead">
            StatPearls publishes medical reference articles and continuing
            education. It trusted a team of four with rewriting the whole
            company’s software, and I’ve written more of it than anyone.
          </p>
          <dl className="tally">
            <div>
              <dt>of the new code</dt>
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
          <ul>
            <li>
              Checkout, renewals, email, PubMed publishing and the phone app are
              each more than 90% my code.
            </li>
            <li>
              I also keep the C# and .NET system running that sends articles to
              PubMed and the NCBI Bookshelf.
            </li>
          </ul>
          <p className="stack">
            Next.js, TypeScript, Supabase, C#, .NET Framework, SQL Server
          </p>
        </Project>

        <Project
          {...project(5, "cardhunt", "CardHunt")}
          stage={
            <BubbleSvg
              movable
              className="object"
              show={shown(5)}
              delay={0.1}
              ground={COLORS[5].bg}
            >
              <Cards />
            </BubbleSvg>
          }
          more="How it works"
          go={<Go href="https://cardhunt.ai">Visit cardhunt.ai</Go>}
        >
          <p className="when">Head of engineering, March 2026 to now</p>
          <p className="lead">
            CardHunt finds sports and Pokémon cards for sale across
            marketplaces, so collectors can compare prices. I built most of its
            search and card pages.
          </p>
          <ul>
            <li>
              Search by plain words or by photo, which works out the card you
              mean.
            </li>
            <li>
              A page for each of more than 180,000 cards, so looking one up in
              Google leads to its price.
            </li>
            <li>Releases that can be undone, and backups that get checked.</li>
          </ul>
          <p className="stack">
            TypeScript, Node.js, Fastify, Elasticsearch, PostgreSQL, Redis, AWS
          </p>
        </Project>

        <Project
          {...project(6, "wethehobby", "WeTheHobby")}
          stage={
            <BubbleSvg
              movable
              className="object"
              show={shown(6)}
              delay={0.1}
              ground={COLORS[6].bg}
            >
              <Pack />
            </BubbleSvg>
          }
          more="What I built"
          go={<Go href="https://wethehobby.com">Visit wethehobby.com</Go>}
        >
          <p className="when">Co-op, June 2025 to March 2026</p>
          <p className="lead">
            WeTheHobby opens packs of sports cards live on stream. I worked on
            its admin tools, its backend and the streaming setup.
          </p>
          <ul>
            <li>Cut stream recovery from 5 minutes to about 30 seconds.</li>
            <li>
              Built user management, so nobody edits the database by hand.
            </li>
            <li>Added Markdown descriptions everywhere, with bulk editing.</li>
          </ul>
          <p className="stack">React, TypeScript, C#, ASP.NET Core, SQL, AWS</p>
        </Project>

        <Project
          {...project(7, "precision", "Precision Optical")}
          stage={
            <BubbleSvg
              movable
              className="object"
              show={shown(7)}
              delay={0.1}
              ground={COLORS[7].bg}
            >
              <Transceiver />
            </BubbleSvg>
          }
          more="What I built"
        >
          <p className="when">Co-op, August 2024 to May 2025</p>
          <p className="lead">
            Precision Optical Technologies, now part of Belden, makes equipment
            that sends data over fiber. I wrote C and C++ that runs inside it.
          </p>
          <ul>
            <li>
              Split one fast port into four slower ones, called breakout mode.
            </li>
            <li>
              Wrote the worker that spots a module being pulled out and raises
              the alarm.
            </li>
            <li>Made the fans quieter and more reliable.</li>
          </ul>
          <p className="stack">C, C++, Unix, NETCONF, YANG, SNMP, RPC</p>
        </Project>

        <section
          className="page me"
          id="jakob"
          data-page
          style={vars(COLORS[JAKOB])}
          aria-labelledby="jakob-t"
        >
          <div className="view">
            <h2 id="jakob-t" aria-label="Jakob Langtry">
              <Name show={shown(JAKOB)} bubble="#6fc257" stagger={0.065}>
                Jakob Langtry
              </Name>
            </h2>
            <div className="copy" data-fade>
              <img
                className="face"
                src={jakob.src}
                width="800"
                height="775"
                loading="lazy"
                alt="Jakob Langtry in front of a waterfall and a steel arch bridge in autumn."
              />
              <div className="bio">
                <p className="lead">
                  I graduated from RIT in May 2026 with a B.S. in software
                  engineering, and led its Society of Software Engineers as
                  president in my last year.
                </p>
                <p>
                  For my senior project I fixed memory leaks in BeyondRGB, an
                  open-source imaging app for archiving museum art. Away from
                  the screen it’s fountain pens, cardistry and the piano. The
                  logo is the three of clubs, my favorite card, with a pen nib
                  on top.
                </p>
              </div>
              <ul className="links">
                <li>
                  <Button asChild className="go">
                    <a href="#hire" onClick={() => setPick("J")}>
                      Hire me
                    </a>
                  </Button>
                </li>
                <li>
                  <a href={RESUME}>Résumé</a>
                </li>
                <li>
                  <a href="https://linkedin.com/in/jjalangtry">LinkedIn</a>
                </li>
                <li>
                  <a href="https://github.com/jjalangtry">GitHub</a>
                </li>
                <li>
                  <a href="https://jjalangtry.com">My old terminal site</a>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      <nav className="index" aria-label="Pages">
        {PARTS.map(({ name, to, pages }) => {
          const here = pages.findIndex(([page]) => page === at.near);
          // Every page of this kind and the pages beside it, in the order they come.
          const counts = pages.map(([, id]) => 1 + (DETAILS[id]?.length ?? 0));
          const sum = (n: number) =>
            counts.slice(0, n).reduce((a, b) => a + b, 0);
          return (
            <a
              key={name}
              className="part"
              href={`#${to}`}
              aria-current={here >= 0 || undefined}
            >
              {name}
              {here >= 0 && (
                <Way of={sum(9)} at={sum(here) + (at.side[at.near] ?? 0)} />
              )}
            </a>
          );
        })}
        <a
          className="part"
          href="#jakob"
          aria-current={at.near === JAKOB || undefined}
        >
          Jakob
        </a>
        {PARTS.map(({ name, pages }) => (
          <span
            key={name}
            className="inside"
            hidden={!pages.some(([page]) => page === at.near)}
          >
            {pages.map(([page, id, name]) => (
              <a key={id} href={`#${id}`}>
                {name}
                {at.near === page && (
                  <Way of={1 + DETAILS[id].length} at={at.side[page] ?? 0} />
                )}
              </a>
            ))}
          </span>
        ))}
      </nav>
    </>
  );
}

function Title({
  id,
  role,
  name,
  outline,
  show,
  roleShow,
}: {
  id: string;
  role: Role;
  name: string;
  /** for bubble lettering */
  outline?: string;
  show: boolean;
  roleShow: { show: boolean; instant: boolean };
}) {
  const Lettering = LETTERING[role];
  const extra = Lettering === BubbleText ? { outline, swell: 0.035 } : {};
  return (
    <h2 id={`${id}-t`} aria-label={`${role} ${name}`}>
      <span className="role">
        <Lettering data-real {...roleShow} {...extra}>
          {role}
        </Lettering>
      </span>{" "}
      <span className="name">
        <Lettering
          data-real
          show={show}
          delay={roleShow.instant ? 0 : 0.12}
          {...extra}
        >
          {name}
        </Lettering>
      </span>
    </h2>
  );
}

/** How far along its pages you are. */
const Way = ({ of, at }: { of: number; at: number }) => (
  <i
    className="way"
    aria-hidden
    style={{ "--of": of, "--at": at } as CSSProperties}
  />
);

const name = (d: Detail) => d.title.filter(Boolean).join(" ");

/** How wide each letter of the headlines is, in hundredths of an em. */
const LETTERS: Record<string, number> = Object.fromEntries(
  "a51b60c51d61e51f39g53h61i33j35k66l34m93n61o57p61q61r47s45t39u60v54w84x58y53z48A85B74C76D84E68F65G83H81I40J57K84L64M97N84O82P69Q82R79S62T70U83V81W114X81Y79Z70’31,32.32 23"
    .match(/\D\d+/g)!
    .map((s) => [s[0], +s.slice(1)]),
);
const wide = (s: string) =>
  [...s].reduce((w, c) => w + (LETTERS[c] ?? 58) - 1.5, 0) / 100;
/** Lets a headline be as big as the room it gets: on one line, and with each part on its own. */
const widths = ([a, b = ""]: Detail["title"]) =>
  ({
    "--one": wide(b ? `${a} ${b}` : a).toFixed(2),
    "--two": Math.max(wide(a), wide(b)).toFixed(2),
  }) as CSSProperties;

/** One project: a cover, and pages to the side that go into detail. */
function Project({
  id,
  tones,
  side,
  on,
  turn,
  kind,
  title,
  charm,
  stage,
  more,
  go,
  children,
}: {
  id: string;
  /** the colours of the cover, then of each page beside it */
  tones: PageColors[];
  /** which page across is showing; 0 is the cover */
  side: number;
  /** this project is on screen */
  on: boolean;
  turn: (by: number) => void;
  kind: string;
  title: ReactNode;
  /** a small soft object that sits at the end of the title */
  charm?: ReactNode;
  stage: ReactNode;
  /** what the button to the detail pages says */
  more: string;
  go?: ReactNode;
  children: ReactNode;
}) {
  const details = DETAILS[id];
  return (
    <section
      className={`page project ${kind}`}
      id={id}
      data-page
      style={vars(tones[0])}
      aria-labelledby={`${id}-t`}
    >
      <div className="view">
        <div className="track">
          <div className="panel cover">
            <div className="band">
              {title}
              {charm && <div className="charm">{charm}</div>}
            </div>
            <div className="copy" data-fade>
              {children}
              <div className="acts">
                <Button asChild className="go">
                  <a href={`#${details[0].id}`}>{more}</a>
                </Button>
                {go}
              </div>
            </div>
            <div className="stage">{stage}</div>
          </div>
          <Posters details={details} tones={tones} live={on ? side : 0} />
        </div>
        <Pager details={details} tones={tones} side={side} turn={turn} />
      </div>
    </section>
  );
}

/** The pages to the side. */
const Posters = ({
  details,
  tones,
  live,
}: {
  details: Detail[];
  /** the colours of the cover, then of each page beside it */
  tones: PageColors[];
  /** the one on screen, counted from 1 */
  live: number;
}) => (
  <>
    {details.map((d, i) => (
      <article
        key={d.id}
        id={d.id}
        className={cn("panel detail", d.look)}
        style={{ ...vars(tones[i + 1]), ...widths(d.title) }}
        aria-labelledby={`${d.id}-t`}
      >
        <h3 id={`${d.id}-t`} data-fade>
          <Headline live={live === i + 1} text={d.title[0]} />{" "}
          {d.title[1] && <Headline live={live === i + 1} text={d.title[1]} />}
        </h3>
        <div className="text" data-fade>
          {d.text}
        </div>
        <div className="figure" data-fade>
          {d.figure}
        </div>
      </article>
    ))}
  </>
);

/** The buttons that turn them. */
function Pager({
  details,
  tones,
  side,
  turn,
}: {
  details: Detail[];
  tones: PageColors[];
  side: number;
  turn: (by: number) => void;
}) {
  const next = details[side];
  return (
    <div className="pager" data-fade style={vars(tones[side])}>
      <Button
        aria-label="Previous page"
        disabled={!side}
        onClick={() => turn(-1)}
      >
        <Chevron d="M12.5 4 6.5 10l6 6" />
      </Button>
      <Button
        aria-label={next ? `Next page: ${name(next)}` : "Next page"}
        disabled={!next}
        onClick={() => turn(1)}
      >
        {next && <span>{name(next)}</span>}
        <Chevron d="M7.5 4 13.5 10l-6 6" />
      </Button>
    </div>
  );
}

/** The headline of a page. It answers the pointer like the titles do while its page is up. */
const Headline = ({ text, live }: { text: string; live: boolean }) => (
  <span>
    {live ? (
      <InkText still show>
        {text}
      </InkText>
    ) : (
      text
    )}
  </span>
);

const Chevron = ({ d }: { d: string }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden>
    <path
      d={d}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function Product({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      className="product"
      src={src}
      alt={alt}
      width="1440"
      height="936"
      data-fade
    />
  );
}

/** A way out to the real thing. */
function Go({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Button asChild className="go quiet">
      <a href={href}>{children}</a>
    </Button>
  );
}
