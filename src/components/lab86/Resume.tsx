import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { BubbleText } from "@/components/ui/bubble-text";
import { Button } from "@/components/ui/button";
import { InkText } from "@/components/ui/ink-text";
import { PixelText } from "@/components/ui/pixel-text";
import { Name } from "./Name";
import { vars } from "./night";
import type { Entry, ResumeData, Rich } from "@/lib/resume-tex";
import { Mark } from "./Mark";

// What it says comes from latex/resume.tex, the file the PDF is made from. This page only adds the
// colours, the lettering and the links to the work.
interface Look {
  kind: keyof typeof LETTERING;
  /** its pages on lab86.io */
  more?: string;
  bg: string;
  ink: string;
  soft: string;
}
const LETTERING = { Consulting: InkText, Internship: PixelText, Work: InkText };

/** By the first words of the name in the résumé. */
const LOOKS: Record<string, Look> = {
  StatPearls: {
    kind: "Consulting",
    more: "statpearls",
    bg: "#e2f3ee",
    ink: "#0b2f4f",
    soft: "#0062a3",
  },
  CardHunt: {
    kind: "Consulting",
    more: "cardhunt",
    bg: "#1d43c6",
    ink: "#ffffff",
    soft: "#c8d6ff",
  },
  WeTheHobby: {
    kind: "Internship",
    more: "wethehobby",
    bg: "#43c8d2",
    ink: "#06254f",
    soft: "#06405a",
  },
  "Precision Optical": {
    kind: "Internship",
    more: "precision",
    bg: "#ffb43d",
    ink: "#3a1704",
    soft: "#7a2b05",
  },
};
/** For a job added to the résumé before it has a look here. */
const NEW: Look = {
  kind: "Work",
  bg: "#1b1712",
  ink: "#fff3d6",
  soft: "#ffc94f",
};

/** The numbers about the StatPearls code, shown big, and the point without the sentence they were in. */
function tally(point: Rich): [numbers: [string, string][], rest: Rich] {
  const all = point.map((p) => p.text).join("");
  const code = all.match(/(\d+%) of the ([\d,]+)-line/);
  const commits = all.match(/([\d,]+) commits/);
  const merged = all.match(/([\d,]+) merged/);
  if (!code || !commits || !merged) return [[], point];
  let left = all.lastIndexOf(". ", code.index) + 1;
  const rest: Rich = [];
  for (const p of point) {
    if (left > 0) rest.push({ ...p, text: p.text.slice(0, left) });
    left -= p.text.length;
  }
  return [
    [
      [code[1], `of the ${code[2]} lines`],
      [commits[1], "commits"],
      [merged[1], "merged pull requests"],
    ],
    rest,
  ];
}

export default function Resume({ data }: { data: ResumeData }) {
  const jobs = data.experience.filter((e) => e.points.length);
  const before = data.experience.filter((e) => !e.points.length);

  // The page behind everything, and the browser's own bars, take the colour of the band at the top.
  useEffect(() => {
    const bands = [...document.querySelectorAll<HTMLElement>("[data-band]")];
    const themes = document.querySelectorAll<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    const dark = matchMedia("(prefers-color-scheme: dark)");
    let was = "";
    const paint = () => {
      const top =
        bands.findLast((b) => b.getBoundingClientRect().top <= 8) ?? bands[0];
      const bg = getComputedStyle(top).getPropertyValue("--bg").trim();
      if (bg === was) return;
      was = bg;
      themes.forEach((m) => (m.content = bg));
      document.documentElement.style.setProperty("--bg", bg);
    };
    paint();
    addEventListener("scroll", paint, { passive: true });
    dark.addEventListener("change", paint);
    return () => {
      removeEventListener("scroll", paint);
      dark.removeEventListener("change", paint);
    };
  }, []);

  return (
    <>
      <header className="bar">
        <a className="home" href="https://lab86.io/" aria-label="Lab86">
          <Mark />
        </a>
        <nav aria-label="Links">
          <a href="https://lab86.io/#work">My work</a>
          <a href="https://github.com/jjalangtry">GitHub</a>
          <a href="https://linkedin.com/in/jjalangtry">LinkedIn</a>
        </nav>
      </header>
      <main className="cv">
        <Band bg="#17331b" ink="#eaf6dd" soft="#a4d68e" className="intro">
          <h1 aria-label="Jakob Langtry">
            <Name show bubble="#6fc257" stagger={0.065}>
              Jakob Langtry
            </Name>
          </h1>
          <div>
            <p className="lead">{data.summary}</p>
            <p className="acts">
              <Button asChild className="go">
                <a href="/resume.pdf?latest">Get the PDF</a>
              </Button>
              <Button asChild className="go quiet">
                <a href="mailto:jakob@lab86.io">Email jakob@lab86.io</a>
              </Button>
              <a href="https://resume.jjalangtry.com">Older versions</a>
            </p>
          </div>
        </Band>

        {jobs.map((job) => (
          <Work key={job.name} job={job} />
        ))}

        <Band bg="#cbe2b8" ink="#163a19" soft="#285f24">
          <Heading Lettering={BubbleText} color="#48a83a" outline="#163a19">
            Projects
          </Heading>
          <ul className="made">
            {data.projects.map(({ name, role, when, tech, points }) => (
              <li key={name}>
                <h3>{name}</h3>
                <p className="when">
                  {role}, {when}
                </p>
                {points.map((p, i) => (
                  <p key={i}>
                    <Text of={p} />
                  </p>
                ))}
                <p className="stack">{tech}</p>
              </li>
            ))}
          </ul>
        </Band>

        <Band bg="#1b1712" ink="#fff3d6" soft="#ffc94f" className="rest">
          <section>
            <h2>Leadership</h2>
            {data.leadership.map(({ name, role, when, points }) => (
              <Fragment key={name}>
                <h3>
                  {name}, {role}
                </h3>
                <p className="when">{when}</p>
                <Points of={points} />
              </Fragment>
            ))}
          </section>
          <section>
            <h2>Education</h2>
            {data.education.map(({ name, what, when }) => (
              <Fragment key={name}>
                <h3>{name}</h3>
                <p className="when">
                  {what}, {when}
                </p>
              </Fragment>
            ))}
          </section>
          {before.length > 0 && (
            <section>
              <h2>Before that</h2>
              {before.map(({ name, role, when }) => (
                <Fragment key={name}>
                  <h3>{name}</h3>
                  <p className="when">
                    {role}, {when}
                  </p>
                </Fragment>
              ))}
            </section>
          )}
          <section className="skills">
            <h2>Skills</h2>
            <dl>
              {data.skills.map(({ name, list }) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{list}</dd>
                </div>
              ))}
            </dl>
          </section>
        </Band>
      </main>
    </>
  );
}

function Band({
  bg,
  ink,
  soft,
  className = "",
  children,
}: {
  bg: string;
  ink: string;
  soft: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      data-band
      className={`strip ${className}`}
      style={vars({ bg, ink, soft })}
    >
      {children}
    </section>
  );
}

const Text = ({ of }: { of: Rich }) =>
  of.map(({ text, strong }, i) =>
    strong ? <b key={i}>{text}</b> : <Fragment key={i}>{text}</Fragment>,
  );

const Points = ({ of }: { of: Rich[] }) => (
  <ul className="points">
    {of.map((p, i) => (
      <li key={i}>
        <Text of={p} />
      </li>
    ))}
  </ul>
);

function Work({ job }: { job: Entry }) {
  const known = Object.keys(LOOKS).find((k) => job.name.startsWith(k));
  const { kind, more, ...tone } = known ? LOOKS[known] : NEW;
  const [numbers, first] = tally(job.points[0]);
  return (
    <Band {...tone}>
      <div className="who">
        <p className="kind">{kind}</p>
        <Heading Lettering={LETTERING[kind]}>{known ?? job.name}</Heading>
        <p className="lead">{job.role}</p>
        <p className="when">{job.when}</p>
        {more && (
          <Button asChild className="go quiet">
            <a href={`https://lab86.io/#${more}`}>See the work</a>
          </Button>
        )}
      </div>
      <div className="did">
        {numbers.length > 0 && (
          <dl className="tally">
            {numbers.map(([n, of]) => (
              <div key={of}>
                <dt>{of}</dt>
                <dd>{n}</dd>
              </div>
            ))}
          </dl>
        )}
        <Points of={[first, ...job.points.slice(1)]} />
        <p className="stack">{job.tech}</p>
      </div>
    </Band>
  );
}

/** A name in the lettering of its kind. It comes in when it is first scrolled to. */
function Heading({
  Lettering,
  color,
  outline,
  children,
}: {
  Lettering: typeof InkText | typeof PixelText | typeof BubbleText;
  color?: string;
  outline?: string;
  children: string;
}) {
  const el = useRef<HTMLHeadingElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el.current!);
    return () => io.disconnect();
  }, []);
  const extra = outline ? { outline, swell: 0.03 } : {};
  return (
    <h2
      ref={el}
      style={{ color, "--wide": children.length * 0.545 } as CSSProperties}
      aria-label={children}
    >
      <Lettering data-real show={seen} {...extra}>
        {children}
      </Lettering>
    </h2>
  );
}
