import type { ReactNode } from "react";
import alBrief from "@/assets/lab86/al-brief.webp";
import alForm from "@/assets/lab86/al-form.webp";
import alMac from "@/assets/lab86/al-mac.webp";
import alPay from "@/assets/lab86/al-pay.webp";
import alRun from "@/assets/lab86/al-run.webp";
import alWeek from "@/assets/lab86/al-week.webp";
import chSearch from "@/assets/lab86/ch-search.webp";
import muLink from "@/assets/lab86/mu-link.webp";
import spAssignments from "@/assets/lab86/sp-app-assignments.webp";
import spQuiz from "@/assets/lab86/sp-app-quiz.webp";
import spToday from "@/assets/lab86/sp-app-today.webp";
import spPubmed from "@/assets/lab86/sp-pubmed.webp";
import spWelcome from "@/assets/lab86/sp-welcome.webp";
import {
  Banks,
  Breakout,
  Contents,
  Grader,
  Markdown,
  Modules,
  Nightly,
  Phones,
  Question,
  Recovery,
  Releases,
  Services,
  Shot,
  Steps,
  Times,
} from "./Figures";

export interface Detail {
  id: string;
  title: string;
  text: ReactNode;
  figure: ReactNode;
}

/** The pages to the side of each project, in reading order. */
export const DETAILS: Record<string, Detail[]> = {
  music: [
    {
      id: "music-match",
      title: "Finding the same recording",
      text: (
        <>
          <p>
            The hard part is telling a song apart from its live take, its remix
            and every cover with the same name.
          </p>
          <p>
            Most recordings carry an ID called an ISRC. When two services have
            the same one, the match is exact. The rest go through the checks
            here, and every result says how sure it is.
          </p>
        </>
      ),
      figure: (
        <Steps
          items={[
            {
              name: "Same ISRC?",
              line: "The ID belongs to one recording, so this settles it.",
              end: "Matched",
            },
            {
              name: "Same title and artist?",
              line: "Tribute and karaoke versions are thrown out first.",
              end: "Matched",
            },
            {
              name: "Close, but not the same?",
              line: "A small AI model compares the two and turns down live takes, remixes and covers.",
              end: "Matched or refused",
            },
            {
              name: "Still not sure?",
              line: "It shows you what it found and lets you pick.",
              end: "Your call",
            },
          ]}
        />
      ),
    },
    {
      id: "music-links",
      title: "One link for everyone",
      text: (
        <>
          <p>
            Every song gets its own page with a link for each service. Send that
            one link, and your friend opens the song wherever they listen.
          </p>
          <p>
            An iPhone Shortcut does the same from the share sheet. There’s a
            public API too, free and without a key:
          </p>
          <p>
            <code className="url">music.lab86.io/api/shortcut?url=…</code>
          </p>
          <p>
            <a href="https://music.lab86.io/link/spotify/track/4cOdK2wGLETKBW3PvgPWqT">
              Open this song’s page
            </a>
          </p>
        </>
      ),
      figure: (
        <Shot
          src={muLink.src}
          width={1600}
          height={1000}
          alt="A Lab86 Music page for Never Gonna Give You Up by Rick Astley, with buttons that open it on Spotify, Apple Music, Deezer, TIDAL and YouTube Music."
        />
      ),
    },
    {
      id: "music-playlists",
      title: "Whole playlists",
      text: (
        <>
          <p>
            Sign in to a service, choose a playlist and send it to another.
            Songs show up one by one as they’re matched, and anything it
            couldn’t place is left for you to match by hand.
          </p>
          <p>
            You can also share a public playlist without an account. The link
            lasts 48 hours, and whoever opens it can add the songs to their own
            library.
          </p>
        </>
      ),
      figure: <Services />,
    },
  ],

  albatross: [
    {
      id: "albatross-brief",
      title: "A brief each morning",
      text: (
        <>
          <p>
            Each morning Albatross goes through your mail, your calendar and
            your open jobs, and writes one page about the day ahead.
          </p>
          <p>
            It starts with what needs you: the person waiting on an answer, the
            invoice that’s late, the meeting to prepare for. You can reply right
            from the page.
          </p>
        </>
      ),
      figure: (
        <Shot
          src={alBrief.src}
          width={1440}
          height={900}
          alt="The Monday Brief in the Albatross Mac app. It says Sarah needs a head count by Friday and an invoice is five days past due, then lists who to answer."
          note="The Mac app, with sample mail."
        />
      ),
    },
    {
      id: "albatross-jobs",
      title: "Jobs it can finish",
      text: (
        <>
          <p>
            Give it a job, like signing you up for a first aid class. Albatross
            makes a plan, opens the website and works through the steps. You can
            change its mind while it works.
          </p>
          <p>
            It checks your calendar before it picks a date, asks when there’s a
            choice to make, and fills in the form with your details. Paying is
            always yours to do.
          </p>
        </>
      ),
      figure: (
        <Phones
          note="Sample data."
          screens={[
            {
              src: alRun.src,
              alt: "Albatross registering for a course and listing the steps it has done.",
              caption: "It works",
            },
            {
              src: alForm.src,
              alt: "Albatross asking the user to check a name, address and phone number.",
              caption: "It asks",
            },
            {
              src: alPay.src,
              alt: "Albatross saying everything is filled in, with a button to check and pay.",
              caption: "You pay",
            },
          ]}
        />
      ),
    },
    {
      id: "albatross-apps",
      title: "Mac and iPhone too",
      text: (
        <>
          <p>
            I’m building native Mac and iPhone apps next to the web app. All
            three share one Convex backend, so what you do in one shows up in
            the others right away.
          </p>
          <p>
            Ask it to watch a conversation and it tells you when the answer
            you’re waiting for arrives, even with every app closed. Every tool
            it uses has its own rule for what needs your approval and what can
            be undone.
          </p>
        </>
      ),
      figure: (
        <figure className="both">
          <img
            src={alMac.src}
            width={1440}
            height={900}
            loading="lazy"
            alt="The Albatross inbox on a Mac, with a conversation about an event venue open."
          />
          <img
            src={alWeek.src}
            width={600}
            height={1304}
            loading="lazy"
            alt="A week of the calendar in Albatross on an iPhone."
          />
        </figure>
      ),
    },
  ],

  statpearls: [
    {
      id: "statpearls-new",
      title: "What’s new",
      text: (
        <>
          <p>
            One old ASP.NET site runs everything: the articles, the learners’
            dashboard, the editors’ tools and the store. The new one replaces
            all of it.
          </p>
          <p>
            These are the biggest parts I built. I also worked on checkout and
            renewals with Stripe, the record of every email StatPearls sends,
            and invoices for contributors.
          </p>
        </>
      ),
      figure: (
        <Contents
          items={[
            {
              href: "#statpearls-question",
              name: "Question of the Day",
              line: "Answer straight from the email",
            },
            {
              href: "#statpearls-pubmed",
              name: "PubMed publishing",
              line: "Check, send and follow every article",
            },
            {
              href: "#statpearls-welcome",
              name: "A guided welcome",
              line: "A profile, one question at a time",
            },
            {
              href: "#statpearls-app",
              name: "A phone app",
              line: "Study with no signal",
            },
            {
              href: "#statpearls-ai",
              name: "AI for editors",
              line: "Grades with reasons, edits to accept",
            },
            {
              href: "#statpearls-data",
              name: "Moving in",
              line: "The old site’s records, every night",
            },
            {
              href: "#statpearls-speed",
              name: "Speed",
              line: "The next question in 11 ms",
            },
          ]}
        />
      ),
    },
    {
      id: "statpearls-question",
      title: "Question of the Day",
      text: (
        <>
          <p>
            StatPearls emails its readers a board-style question every morning.
            In my version each choice in the email is a link, so one tap answers
            it.
          </p>
          <p>
            A wrong answer is crossed out and you try again. Once you’re right
            you see why each choice is right or wrong, how other readers did,
            and the article behind it.
          </p>
          <p>
            Readers choose their specialty, or two of them in one email. Staff
            see who answered, preview the week ahead and swap questions out.
          </p>
        </>
      ),
      figure: <Question />,
    },
    {
      id: "statpearls-pubmed",
      title: "Publishing to PubMed",
      text: (
        <>
          <p>
            StatPearls articles are also on PubMed and the NCBI Bookshelf, and
            each update has to be sent there. That was the job of a separate C#
            program. I moved it into the new site.
          </p>
          <p>
            Every article is checked and compared with the copy PubMed already
            has. One button sends what passed, and the page follows it from
            upload to live.
          </p>
          <p>
            When NCBI writes back, the email lands on the same page, next to the
            article it’s about.
          </p>
        </>
      ),
      figure: (
        <Shot
          src={spPubmed.src}
          width={1190}
          height={815}
          alt="The PubMed publishing page. Two publishes are shown as five steps: uploaded, received, email confirmed, live on PubMed and problems."
          note="Sample data."
        />
      ),
    },
    {
      id: "statpearls-welcome",
      title: "A guided welcome",
      text: (
        <>
          <p>
            New accounts start with one question a screen. Each answer is saved
            as you give it and appears on a card beside the question, so you can
            stop halfway and pick it up later.
          </p>
          <p>
            It only asks what your profession needs. It looks up your NPI, the
            ID number US clinicians carry, and says what’s missing before you
            can claim credit.
          </p>
          <p>
            Contributors get their own version for their byline, training and
            disclosure. It can fill in their history from a CV.
          </p>
        </>
      ),
      figure: (
        <Shot
          src={spWelcome.src}
          width={1280}
          height={720}
          alt="A welcome screen asking for an NPI, with the matching clinician found by name and a profile card that is 67 percent complete."
          note="Sample data."
        />
      ),
    },
    {
      id: "statpearls-app",
      title: "A phone app",
      text: (
        <>
          <p>
            I built the first version of a StatPearls app for iPhone and Android
            in React Native. It isn’t in the app stores yet.
          </p>
          <p>
            Learners can download up to 100 questions, study on a plane, and
            have their answers sent once they’re back online. Search takes plain
            questions and forgives typos.
          </p>
          <p>
            It also has the articles, continuing education, certificates and the
            assignments a school sets.
          </p>
        </>
      ),
      figure: (
        <Phones
          note="Sample data."
          screens={[
            {
              src: spToday.src,
              alt: "The app’s Today screen, with assignments, continuing education and board review.",
              caption: "Today",
            },
            {
              src: spQuiz.src,
              alt: "A quiz question with the right answer in green and the chosen wrong one in red, each explained.",
              caption: "Board review",
            },
            {
              src: spAssignments.src,
              alt: "Assignments from a teaching clinic with their due dates.",
              caption: "Assignments",
            },
          ]}
        />
      ),
    },
    {
      id: "statpearls-ai",
      title: "AI for editors",
      text: (
        <>
          <p>
            Every new question gets a grade when it reaches an editor’s queue,
            with the reasons under it. A C or lower also brings suggested edits.
          </p>
          <p>
            The editor sees all of that before deciding, and accepts or rejects
            each edit. A revised question is graded against the published one,
            so it’s clear whether the change helped.
          </p>
          <p>
            Every run has a cost and a limit. Past the limit, it waits for a
            person.
          </p>
        </>
      ),
      figure: <Grader />,
    },
    {
      id: "statpearls-data",
      title: "Moving in",
      text: (
        <>
          <p>
            The old site stays open while we build, so the new one has to keep
            up. Every night an import I wrote reads the old database and brings
            over what changed, down to each quiz anyone has ever taken.
          </p>
          <p>
            It only reads the old site and never writes to it. Each kind of
            record runs on its own clock, so one slow part can’t hold up the
            rest.
          </p>
        </>
      ),
      figure: <Nightly />,
    },
    {
      id: "statpearls-speed",
      title: "Speed",
      text: (
        <>
          <p>
            I timed 24 everyday actions before and after a round of speed work.
            These five got clearly faster. The other 19 stayed about the same.
          </p>
          <p>
            The learners’ pages now make 84 requests for data where they used to
            make 184.
          </p>
          <p>
            The home page is 1.4 MB with 1,914 HTML elements, measured signed
            in. The old site’s is 2.5 MB with 4,576 on a first visit.
          </p>
        </>
      ),
      figure: <Times />,
    },
  ],

  cardhunt: [
    {
      id: "cardhunt-releases",
      title: "Shipping, and undoing it",
      text: (
        <>
          <p>
            GitHub Actions tests and builds each release and puts it on the
            server in its own folder. One link says which folder is live, so
            going back is a matter of pointing it at the old one.
          </p>
          <p>
            A release has to pass a health check before it counts. PM2 runs
            several copies of the site at once, behind Nginx on AWS. Changes go
            to a password-protected staging site first.
          </p>
        </>
      ),
      figure: <Releases />,
    },
    {
      id: "cardhunt-backups",
      title: "Backups you can trust",
      text: (
        <>
          <p>
            A backup nobody has checked is a guess. CardHunt’s databases are
            backed up on a timer, and each file is checked before it’s kept.
          </p>
          <p>
            I wrote the restore scripts and the runbook along with it. If the
            server is ever lost, getting it back is a list of steps.
          </p>
        </>
      ),
      figure: (
        <Steps
          items={[
            {
              name: "Postgres",
              line: "The main database goes first.",
            },
            {
              name: "Redis",
              line: "It waits until Postgres is done, then takes its turn.",
            },
            {
              name: "Checksum",
              line: "A SHA-256 fingerprint proves the file is whole.",
            },
            {
              name: "Clear out",
              line: "Copies past their keep date are deleted.",
            },
            {
              name: "Restore",
              line: "Scripts put it all back, and the runbook says in what order.",
            },
          ]}
        />
      ),
    },
    {
      id: "cardhunt-search",
      title: "Asking for a card",
      text: (
        <>
          <p>
            I’ve since moved into the product as well. Type “Jordan rookie PSA 8
            under $500” and CardHunt works out the player, the grade and the
            price for you.
          </p>
          <p>
            Or take a photo of the card, front and back, and it finds the card
            and its set.
          </p>
          <p>
            AI assistants can search it too, through an MCP server that also
            reaches your watchlist once you sign in.
          </p>
        </>
      ),
      figure: (
        <Shot
          src={chSearch.src}
          width={1440}
          height={900}
          alt="The CardHunt home page, with a search box that takes a description or a photo, and a row of cards with their lowest prices."
        />
      ),
    },
  ],

  wethehobby: [
    {
      id: "wethehobby-stream",
      title: "Back on air",
      text: (
        <>
          <p>
            At WeTheHobby the show is the shop, so every minute off air counts.
          </p>
          <p>
            I moved the streaming setup’s inputs and outputs onto virtual ones,
            so no single machine could take the show down. Getting a stream back
            went from 5 minutes to about 30 seconds.
          </p>
        </>
      ),
      figure: <Recovery />,
    },
    {
      id: "wethehobby-admin",
      title: "Tools for the staff",
      text: (
        <>
          <p>
            Adding a staff account used to mean editing the database by hand. I
            designed a screen for it, and split the code behind it so reading
            data and changing it take separate paths.
          </p>
          <p>
            I also brought Markdown to every description in the product. Each
            thing that has one implements the same C# interface,{" "}
            <code>IDescribable</code>, so one editor works everywhere and can
            change many at once.
          </p>
        </>
      ),
      figure: <Markdown />,
    },
  ],

  precision: [
    {
      id: "precision-breakout",
      title: "One port, or four",
      text: (
        <>
          <p>
            A QSFP port sends its data down four lanes and treats them as one
            fast connection. Breakout mode lets each lane be a port of its own,
            so one socket can feed four slower devices.
          </p>
          <p>
            I added it for the ports that face the network. I also moved the
            device’s SNMP tables, which monitoring tools read, to their new 2.0
            addresses.
          </p>
        </>
      ),
      figure: <Breakout />,
    },
    {
      id: "precision-modules",
      title: "Watching the modules",
      text: (
        <>
          <p>
            Optical modules get plugged in, pulled out and turned off while the
            equipment is running.
          </p>
          <p>
            I wrote the background worker that keeps looking at each one. When
            something changes, it raises an alarm and updates the module’s
            status light.
          </p>
        </>
      ),
      figure: <Modules />,
    },
    {
      id: "precision-fans",
      title: "Quieter fans",
      text: (
        <>
          <p>
            The fan controller keeps its settings in banks, and the code has to
            pick a bank before it can change anything in it. If two jobs pick at
            the same time, one of them changes the wrong fan.
          </p>
          <p>
            I replaced that code so the jobs take turns. The fans got quieter
            and more reliable.
          </p>
        </>
      ),
      figure: <Banks />,
    },
  ],
};
