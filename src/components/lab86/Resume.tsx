import {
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
import { Mark } from "./Objects";

// The same résumé as the PDF, which is made from latex/resume.tex in the repo jjalangtry/resume.
// Change both together.
interface Job {
  name: string;
  role: string;
  when: string;
  tech: string;
  /** its pages on lab86.io */
  more: string;
  bg: string;
  ink: string;
  soft: string;
  points: ReactNode[];
  numbers?: [string, string][];
}

const CONSULTING: Job[] = [
  {
    name: "StatPearls",
    role: "Software consultant",
    when: "June 2026 to now",
    tech: "Next.js, React, React Native, TypeScript, Supabase, PostgreSQL, Stripe, C#, .NET Framework, SQL Server, PubMed/NCBI API",
    more: "statpearls",
    bg: "#e2f3ee",
    ink: "#0b2f4f",
    soft: "#0062a3",
    numbers: [
      ["46%", "of the 500,000 lines"],
      ["1,273", "commits"],
      ["251", "merged pull requests"],
    ],
    points: [
      <>
        One of four engineers trusted to{" "}
        <b>rewrite the whole company’s software</b>: store, courses, phone app,
        editorial tools and publishing. I have the most code, commits and merged
        pull requests on the team.
      </>,
      <>
        Built <b>checkout and subscription renewals</b> on Stripe: guest
        checkout, Apple Pay and Google Pay, local currencies, discount codes,
        automatic retries for failed cards, and a 12-month renewal forecast for
        staff.
      </>,
      <>
        Moved <b>PubMed and NCBI Bookshelf publishing</b> out of a separate C#
        program into the new platform, with checks before sending and tracking
        from upload to live. I also maintain the C#/.NET system it replaces.
      </>,
      <>
        Built the first version of the <b>iOS and Android app</b> in React
        Native, with board-review questions that work offline and sync later.
      </>,
      <>
        Built staff-editable email with delivery tracking, guided sign-up with
        NPI lookup, and an AI assistant that respects staff permissions.
      </>,
    ],
  },
  {
    name: "CardHunt",
    role: "Head of engineering",
    when: "March 2026 to now",
    tech: "GitHub Actions, PM2, Nginx, AWS EC2, Docker, PostgreSQL, Redis, systemd, Bash, Node.js, TypeScript, Fastify",
    more: "cardhunt",
    bg: "#1d43c6",
    ink: "#ffffff",
    soft: "#c8d6ff",
    points: [
      <>
        Lead engineering for a production sports-card search site, and built its{" "}
        <b>release pipeline</b> with GitHub Actions, PM2 cluster mode and Nginx
        on AWS EC2.
      </>,
      <>
        Set up a <b>locked-down staging site</b> with its own process, and
        releases that <b>roll back instantly</b>.
      </>,
      <>
        Built <b>backup and recovery</b>: verified, automated Postgres and Redis
        backups, restore scripts, health checks before a deploy, and a runbook.
      </>,
    ],
  },
];

const INTERNSHIPS: Job[] = [
  {
    name: "WeTheHobby",
    role: "Software engineering co-op",
    when: "June 2025 to March 2026",
    tech: "React, TypeScript, C#, .NET, ASP.NET Core, MUI, AWS, SQL, streaming infrastructure",
    more: "wethehobby",
    bg: "#43c8d2",
    ink: "#06254f",
    soft: "#06405a",
    points: [
      <>
        Designed an admin page for managing users and the CQRS refactor behind
        it, so <b>nobody creates users in the database by hand</b>.
      </>,
      <>
        Deployed I/O virtualization across the streaming stack.{" "}
        <b>Stream recovery went from 5 minutes to about 30 seconds</b>, with no
        single point of failure.
      </>,
      <>
        Added <b>Markdown descriptions</b> across the product, with bulk
        editing.
      </>,
    ],
  },
  {
    name: "Precision Optical",
    role: "Software engineering co-op",
    when: "August 2024 to May 2025",
    tech: "C, C++, Make, Unix, NETCONF, RPC, SNMP, YANG, optical networking",
    more: "precision",
    bg: "#ffb43d",
    ink: "#3a1704",
    soft: "#7a2b05",
    points: [
      <>
        Enabled <b>breakout mode for QSFP NNI ports</b>, and moved the SNMP
        tables to the 2.0 OID range.
      </>,
      <>
        Wrote a <b>polling worker</b> that watches admin state and transceivers,
        raises alarms and updates the LEDs.
      </>,
      <>
        Replaced the fan control code, which made the fans{" "}
        <b>quieter and more reliable</b>.
      </>,
    ],
  },
];

const PROJECTS: [name: string, when: string, what: string, tech: string][] = [
  [
    "Albatross",
    "May 2026 to now",
    "An AI email and calendar app for Google, Microsoft, iCloud and IMAP accounts. Its assistant works through more than 200 typed tools.",
    "Next.js, TypeScript, Convex, Clerk, Nylas, Vercel AI SDK, Stripe",
  ],
  [
    "Lab86 Music",
    "December 2025 to now",
    "Finds the same song on other streaming services by ISRC and fuzzy matching. Has a public API, an iOS Shortcut and share links.",
    "Next.js, TypeScript, PostgreSQL, Drizzle, Spotify OAuth, Apple MusicKit",
  ],
  [
    "Treecaching",
    "May 2026 to now",
    "A real-time geocaching app for iPhone, with a map, caches in several stages and push notifications.",
    "Swift, SwiftUI, MapKit, WeatherKit, Convex, Clerk, APNs",
  ],
  [
    "BeyondRGB",
    "October 2025 to May 2026",
    "My senior project at RIT. I fixed memory leaks and error handling in an open-source imaging app for archiving museum art.",
    "C++, Electron, React, TypeScript, CMake",
  ],
  [
    "TheSSEquel",
    "January to May 2026",
    "The site of RIT’s Society of Software Engineers: invites, events, attendance and mass email, with access by role.",
    "Next.js, TypeScript, Prisma, NextAuth, PostgreSQL",
  ],
];

const SKILLS = [
  ["Languages", "TypeScript, C++, C, C#, Swift, Python, SQL, JavaScript, Java"],
  [
    "Frameworks",
    "React, Next.js, .NET, ASP.NET Core, Prisma, Drizzle, Electron, SwiftUI, Tailwind CSS, Convex",
  ],
  [
    "Infrastructure",
    "PostgreSQL, Redis, AWS, Docker, Nginx, PM2, Terraform, CI/CD, Linux, Git",
  ],
  [
    "Networking",
    "NETCONF/YANG, SNMP, RPC, optical networking, streaming infrastructure",
  ],
];

const vars = (bg: string, ink: string, soft: string) =>
  ({ "--bg": bg, "--ink": ink, "--soft": soft }) as CSSProperties;

export default function Resume() {
  // The page behind everything, and the browser's own bars, take the colour of the band at the top.
  useEffect(() => {
    const bands = [...document.querySelectorAll<HTMLElement>("[data-band]")];
    const theme = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    )!;
    let was = "";
    const paint = () => {
      const top =
        bands.findLast((b) => b.getBoundingClientRect().top <= 8) ?? bands[0];
      const bg = top.style.getPropertyValue("--bg");
      if (bg === was) return;
      was = theme.content = bg;
      document.documentElement.style.setProperty("--bg", bg);
    };
    paint();
    addEventListener("scroll", paint, { passive: true });
    return () => removeEventListener("scroll", paint);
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
            <p className="lead">
              Full-stack software engineer and consultant. I build web and
              embedded systems, from shipping product features to debugging
              networked devices.
            </p>
            <p className="acts">
              <Button asChild className="go">
                <a href="/resume.pdf">Get the PDF</a>
              </Button>
              <Button asChild className="go quiet">
                <a href="mailto:jakob@lab86.io">Email jakob@lab86.io</a>
              </Button>
            </p>
          </div>
        </Band>

        {CONSULTING.map((job) => (
          <Work key={job.name} job={job} kind="Consulting" />
        ))}
        {INTERNSHIPS.map((job) => (
          <Work key={job.name} job={job} kind="Internship" />
        ))}

        <Band bg="#cbe2b8" ink="#163a19" soft="#285f24">
          <Heading Lettering={BubbleText} color="#48a83a" outline="#163a19">
            Projects
          </Heading>
          <ul className="made">
            {PROJECTS.map(([name, when, what, tech]) => (
              <li key={name}>
                <h3>{name}</h3>
                <p className="when">{when}</p>
                <p>{what}</p>
                <p className="stack">{tech}</p>
              </li>
            ))}
          </ul>
        </Band>

        <Band bg="#1b1712" ink="#fff3d6" soft="#ffc94f" className="rest">
          <section>
            <h2>Leading</h2>
            <h3>President, RIT Society of Software Engineers</h3>
            <p className="when">August 2025 to May 2026</p>
            <ul className="points">
              <li>
                Finished the rework of sse.rit.edu, and got hundreds of alumni
                from 2005 to 2026 to add their contact details.
              </li>
              <li>
                Won approval for a $40,000, five-year renovation of the lab.
              </li>
            </ul>
          </section>
          <section>
            <h2>Education</h2>
            <h3>Rochester Institute of Technology</h3>
            <p className="when">B.S. Software Engineering, May 2026</p>
            <h3>Corning Community College</h3>
            <p className="when">A.S. Computer Science, December 2021</p>
          </section>
          <section>
            <h2>Before that</h2>
            <h3>Apple</h3>
            <p className="when">
              Product specialist, October 2023 to February 2024
            </p>
            <h3>Hardinge</h3>
            <p className="when">IT and computer science intern, summer 2021</p>
          </section>
          <section className="skills">
            <h2>Skills</h2>
            <dl>
              {SKILLS.map(([name, list]) => (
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
      style={vars(bg, ink, soft)}
    >
      {children}
    </section>
  );
}

const LETTERING = { Consulting: InkText, Internship: PixelText };

function Work({ job, kind }: { job: Job; kind: keyof typeof LETTERING }) {
  const { name, role, when, tech, more, points, numbers } = job;
  return (
    <Band {...job}>
      <div className="who">
        <p className="kind">{kind}</p>
        <Heading Lettering={LETTERING[kind]}>{name}</Heading>
        <p className="lead">{role}</p>
        <p className="when">{when}</p>
        <Button asChild className="go quiet">
          <a href={`https://lab86.io/#${more}`}>See the work</a>
        </Button>
      </div>
      <div className="did">
        {numbers && (
          <dl className="tally">
            {numbers.map(([n, of]) => (
              <div key={of}>
                <dt>{of}</dt>
                <dd>{n}</dd>
              </div>
            ))}
          </dl>
        )}
        <ul className="points">
          {points.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
        <p className="stack">{tech}</p>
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
