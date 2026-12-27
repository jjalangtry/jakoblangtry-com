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
import { Blocks, Race } from "./Impact";
import {
  Bill,
  Chat,
  Coupon,
  Desk,
  Forecast,
  Seats,
  Switches,
  Till,
  Tries,
} from "./Money";
import { Owed, Painting, Records, Scan, Wall, Wheel } from "./More";
import type { PageColors } from "./use-pages";

export interface Detail {
  id: string;
  /** One line or two. Two join up where they fit side by side. */
  title: [string, string?];
  /** colours of its own; anything left out is the project's */
  tone?: Partial<PageColors>;
  /**
   * Where the headline goes: across the page over text and figure, in a column beside the
   * figure, or across the page with the figure on the floor.
   */
  look?: "beside" | "floor";
  text: ReactNode;
  figure: ReactNode;
}

/** The colours the pages are printed in. */
export const TONE = {
  navy: { bg: "#0b2f4f", ink: "#eef8ff", soft: "#8fd3ff" },
  blue: { bg: "#0061b0", ink: "#ffffff", soft: "#cde8ff" },
  sky: { bg: "#9cc9f5", ink: "#0a1838", soft: "#123f9c" },
  butter: { bg: "#ffd75e", ink: "#2f2104", soft: "#7a4300" },
  coral: { bg: "#ff8268", ink: "#330a04", soft: "#7c1608" },
  pink: { bg: "#ffb3cf", ink: "#3d0a22", soft: "#96104a" },
  mint: { bg: "#86dfbc", ink: "#06301f", soft: "#08583a" },
  lilac: { bg: "#cbbcff", ink: "#1d1045", soft: "#4a2cab" },
  forest: { bg: "#14613b", ink: "#f6ffe6", soft: "#d8f26a" },
  lime: { bg: "#c6ea4b", ink: "#1b2607", soft: "#3f5a08" },
  tomato: { bg: "#c8301c", ink: "#fff6ea", soft: "#ffeedd" },
  night: { bg: "#101b3c", ink: "#eef3ff", soft: "#ffc933" },
};

/** The pages to the side of each project, in reading order. */
export const DETAILS: Record<string, Detail[]> = {
  music: [
    {
      id: "music-match",
      title: ["Finding the", "same recording"],
      tone: TONE.lime,
      text: (
        <>
          <p>
            Most recordings carry an ID called an ISRC. When two services have
            the same one, the match is exact.
          </p>
          <p>
            The rest go through the checks here, and every result says how sure
            it is.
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
              line: "A small AI model compares the two.",
              end: "Matched or refused",
            },
            {
              name: "Still not sure?",
              line: "It shows you what it found.",
              end: "Your call",
            },
          ]}
        />
      ),
    },
    {
      id: "music-versions",
      title: ["Not the", "karaoke one"],
      tone: TONE.tomato,
      look: "beside",
      text: (
        <>
          <p>
            A song shares its title with its live take, its remix and every
            cover. The model has to be at least 90% sure before it picks one for
            you.
          </p>
          <p>
            I wrote 16 trick cases and ran each one twice. The new matcher got
            all 32 right. The scoring it replaced got 13.
          </p>
        </>
      ),
      figure: <Records />,
    },
    {
      id: "music-links",
      title: ["One link", "for everyone"],
      tone: TONE.butter,
      look: "beside",
      text: (
        <>
          <p>
            Every song, album and artist gets its own page with a link for each
            service and a 30-second preview. Your friend opens it wherever they
            listen.
          </p>
          <p>
            An iPhone Shortcut does the same from the share sheet. There’s a
            public API too, free and without a key.{" "}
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
      title: ["Whole", "playlists"],
      tone: TONE.forest,
      text: (
        <>
          <p>
            Sign in to a service, choose a playlist and send it to another.
            Songs show up one by one as they’re matched, and you place the ones
            it couldn’t.
          </p>
          <p>
            You can also share a public playlist without an account. The link
            lasts 48 hours.
          </p>
        </>
      ),
      figure: <Services />,
    },
    {
      id: "music-scan",
      title: ["Point a", "phone at it"],
      tone: { bg: "#ff7a59", ink: "#2b0b03", soft: "#6d1a06" },
      look: "beside",
      text: (
        <>
          <p>
            Every link page has its own QR code, so a song can go from your
            laptop to somebody’s phone across a table. This one opens the site.
          </p>
          <p>
            You don’t need a link to start. Type the name of a song and it finds
            it. Your last ten stay in your browser and nowhere else.
          </p>
        </>
      ),
      figure: <Scan />,
    },
  ],

  albatross: [
    {
      id: "albatross-brief",
      title: ["A brief", "each morning"],
      tone: TONE.butter,
      look: "beside",
      text: (
        <>
          <p>
            Each morning Albatross goes through your mail, your calendar and
            your open jobs, and writes one page about the day ahead.
          </p>
          <p>
            It starts with what needs you: the person waiting on an answer, the
            invoice that’s late, the meeting to prepare for.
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
      id: "albatross-needs",
      title: ["What you", "owe people"],
      tone: { bg: "#1257f0", ink: "#ffffff", soft: "#e4ecff" },
      text: (
        <>
          <p>
            A mail app counts messages. This page counts promises: one line for
            each thing somebody is waiting on, whether it came by mail, Slack or
            Jira.
          </p>
          <p>
            It replaces the notification for every new email, and it’s built to
            interrupt you four times an hour at most.
          </p>
        </>
      ),
      figure: <Owed />,
    },
    {
      id: "albatross-jobs",
      title: ["Jobs it", "can finish"],
      tone: { bg: "#f0523c", ink: "#2a0503", soft: "#430502" },
      look: "beside",
      text: (
        <>
          <p>
            Give it a job, like signing you up for a first aid class. Albatross
            makes a plan, opens the website and works through the steps.
          </p>
          <p>
            It checks your calendar before it picks a date and asks when there’s
            a choice to make. Paying is always yours to do.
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
      id: "albatross-color",
      title: ["Pick any", "color"],
      tone: {
        bg: "oklch(0.84 0.105 12)",
        ink: "oklch(0.25 0.06 12)",
        soft: "oklch(0.42 0.12 261)",
      },
      look: "beside",
      text: (
        <>
          <p>
            One wheel recolors the whole app. Its three colors turn together, so
            buttons, headings and badges always suit each other.
          </p>
          <p>
            How light each one is never changes, so the text stays readable at
            all 20 stops. Turn it, and this page changes the same way.
          </p>
        </>
      ),
      figure: <Wheel />,
    },
    {
      id: "albatross-art",
      title: ["A painting", "every day"],
      tone: { bg: "#17351f", ink: "#f5f2dc", soft: "#e9c46a" },
      look: "beside",
      text: (
        <>
          <p>
            Every brief hangs a different picture, and everyone sees the same
            one that day. There are 409 so far, from four museums that give
            their art away.
          </p>
          <p>
            Each one gets a frame from its own time. I drew 16 of the 21 frames
            in code.
          </p>
        </>
      ),
      figure: <Painting />,
    },
    {
      id: "albatross-apps",
      title: ["Mac and", "iPhone too"],
      tone: TONE.lilac,
      look: "beside",
      text: (
        <>
          <p>
            I’m building native Mac and iPhone apps next to the web app. All
            three share one Convex backend, so what you do in one shows up in
            the others right away.
          </p>
          <p>
            Codes that arrive by email fill themselves in on both, and a widget
            shows who is waiting.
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
      id: "statpearls-rewrite",
      title: ["A whole company,", "rewritten"],
      tone: TONE.forest,
      look: "floor",
      text: (
        <>
          <p>
            StatPearls trusted four engineers with replacing the software it
            runs on. Each square is 1,000 lines of the new code, and the filled
            ones are mine: 230 of 502, the most on the team.
          </p>
          <p>
            It’s everything from the store, the courses and the phone app to the
            tools staff use to write articles, answer readers and publish to
            PubMed.
          </p>
        </>
      ),
      figure: <Blocks />,
    },
    {
      id: "statpearls-numbers",
      title: ["One of four,", "almost half"],
      tone: TONE.night,
      look: "floor",
      text: (
        <>
          <p>
            The rewrite was 18 days old when I joined it on October 5. Since
            then I’ve made more commits than the other three engineers put
            together.
          </p>
          <p>
            Of the four of us, I have the most commits, the most merged pull
            requests and the most lines still in the code.
          </p>
        </>
      ),
      figure: <Race />,
    },
    {
      id: "statpearls-new",
      title: ["What I built"],
      tone: TONE.lime,
      look: "floor",
      text: (
        <p>
          These are my biggest parts, starting with the ones that bring in
          money. The number is how much of that part’s code I wrote.
        </p>
      ),
      figure: (
        <Contents
          groups={[
            {
              name: "Selling",
              items: [
                ["statpearls-checkout", "Checkout", 93],
                ["statpearls-renewals", "Renewals", 99],
                ["statpearls-forecast", "The forecast", 95],
                ["statpearls-codes", "Discount codes", 94],
                ["statpearls-seats", "Seats for schools"],
                ["statpearls-desk", "The front desk", 97],
              ],
            },
            {
              name: "Reading and learning",
              items: [
                ["statpearls-question", "Question of the Day", 99],
                ["statpearls-welcome", "A guided welcome", 99],
                ["statpearls-app", "A phone app", 99],
              ],
            },
            {
              name: "Running it",
              items: [
                ["statpearls-invoices", "Invoices", 70],
                ["statpearls-mail", "Email", 91],
                ["statpearls-assistant", "The assistant", 92],
                ["statpearls-ai", "AI for editors", 48],
                ["statpearls-pubmed", "PubMed", 98],
                ["statpearls-data", "Moving in", 42],
                ["statpearls-speed", "Speed"],
              ],
            },
          ]}
        />
      ),
    },
    {
      id: "statpearls-checkout",
      title: ["One page", "to pay"],
      tone: TONE.butter,
      look: "beside",
      text: (
        <>
          <p>
            Checkout is one page, and it turns into the receipt. I built the
            payments behind it with Stripe: cards, Apple Pay, Google Pay and
            discount codes.
          </p>
          <p>
            You can buy without an account and claim the purchase later. Readers
            abroad pay in their own currency. Walk away, and the order keeps its
            price for an hour.
          </p>
        </>
      ),
      figure: <Till />,
    },
    {
      id: "statpearls-renewals",
      title: ["Three", "more tries"],
      tone: TONE.coral,
      look: "floor",
      text: (
        <>
          <p>
            Cards expire, and a subscription shouldn’t end because of it. When a
            renewal fails, it’s tried three more times over a week, and the
            reader keeps their access while that goes on.
          </p>
          <p>
            Nobody is charged by surprise either. A reminder goes out at least a
            day ahead, and if it wasn’t sent, the card isn’t charged.
          </p>
        </>
      ),
      figure: <Tries />,
    },
    {
      id: "statpearls-forecast",
      title: ["Next year’s", "renewals"],
      tone: TONE.blue,
      look: "floor",
      text: (
        <>
          <p>
            Staff can see twelve months of renewals before they happen. Each
            month shows what’s on track and what’s at risk, because a charge
            failed or the card runs out first.
          </p>
          <p>
            The same page gives refunds, in full or in part, and lists every
            charge that’s coming up.
          </p>
        </>
      ),
      figure: <Forecast />,
    },
    {
      id: "statpearls-codes",
      title: ["A code for", "anyone"],
      tone: TONE.pink,
      look: "beside",
      text: (
        <>
          <p>
            Sales makes its own discount codes, without asking an engineer.
            Percent or dollars off, which products, which professions, until
            when and how many times.
          </p>
          <p>
            Checkout works the price out itself, so a code can’t be stretched
            past what it was made for.
          </p>
        </>
      ),
      figure: <Coupon />,
    },
    {
      id: "statpearls-seats",
      title: ["Save me", "a seat"],
      tone: TONE.mint,
      text: (
        <>
          <p>
            Schools and hospitals buy a number of seats. An invitation used to
            go out even with no seat free, and the person found out when they
            tried to join.
          </p>
          <p>
            Now an invitation holds its seat from the moment it’s sent until
            it’s accepted, canceled or runs out.
          </p>
        </>
      ),
      figure: <Seats />,
    },
    {
      id: "statpearls-desk",
      title: ["The front", "desk"],
      tone: TONE.lilac,
      look: "beside",
      text: (
        <>
          <p>
            Sales inquiries, contact messages and problem reports land in one
            inbox. Each is new, answered or closed, and has one person’s name on
            it.
          </p>
          <p>
            They show up in that person’s task list too, so a school asking for
            a price doesn’t wait in somebody’s spam folder.
          </p>
        </>
      ),
      figure: <Desk />,
    },
    {
      id: "statpearls-question",
      title: ["Question", "of the Day"],
      tone: TONE.sky,
      look: "beside",
      text: (
        <>
          <p>
            StatPearls emails its readers a board-style question every morning.
            In my version each choice in the email is a link, so one tap answers
            it.
          </p>
          <p>
            Then you see why each choice is right or wrong, how other readers
            did, and the article behind it. Staff preview the week ahead and
            swap questions out.
          </p>
        </>
      ),
      figure: <Question />,
    },
    {
      id: "statpearls-welcome",
      title: ["A guided", "welcome"],
      tone: TONE.tomato,
      look: "beside",
      text: (
        <>
          <p>
            New accounts start with one question a screen, and only the ones
            their profession needs. Stop halfway and pick it up later.
          </p>
          <p>
            It looks up your NPI, the ID number US clinicians carry, and says
            what’s missing before you can claim credit. Contributors can fill
            theirs in from a CV.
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
      title: ["Study on", "a plane"],
      tone: TONE.butter,
      look: "beside",
      text: (
        <>
          <p>
            I built the first version of a StatPearls app for iPhone and Android
            in React Native. It isn’t in the app stores yet.
          </p>
          <p>
            Download up to 100 questions, answer them with no signal, and they
            send themselves once you’re back online. Search takes plain
            questions and forgives typos.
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
      id: "statpearls-invoices",
      title: ["Invoices that", "fill themselves in"],
      tone: TONE.mint,
      text: (
        <>
          <p>
            Contributors bill StatPearls for their work. The site already knows
            what they did, so the invoice opens with every line on it. Change
            what’s wrong right on the page, and send it.
          </p>
          <p>
            Finance approves them in bulk, sees any rate that isn’t the agreed
            one, and can send one back with a note.
          </p>
        </>
      ),
      figure: <Bill />,
    },
    {
      id: "statpearls-mail",
      title: ["Every email", "has a switch"],
      tone: TONE.navy,
      text: (
        <>
          <p>
            Receipts, reminders and certificates used to be buried in code. Now
            staff can turn each one off, rewrite it next to a live preview and
            send themselves a test.
          </p>
          <p>
            They can also look up every email one reader was sent, and whether
            it arrived, was opened or bounced.
          </p>
        </>
      ),
      figure: <Switches />,
    },
    {
      id: "statpearls-assistant",
      title: ["It knows", "your job"],
      tone: TONE.coral,
      look: "beside",
      text: (
        <>
          <p>
            The staff side has an assistant that answers how-to questions and
            can walk you through a page.
          </p>
          <p>
            It checks what you’re allowed to do first. If a step isn’t yours, it
            says so, names the one that is, and tells you which role comes next.
          </p>
        </>
      ),
      figure: <Chat />,
    },
    {
      id: "statpearls-ai",
      title: ["A grade, and", "the reasons"],
      tone: TONE.lilac,
      text: (
        <>
          <p>
            Every new question gets a grade when it reaches an editor, with the
            reasons under it. A C or lower also brings suggested edits.
          </p>
          <p>
            The editor accepts or rejects each one. Every run has a cost and a
            limit, and past the limit it waits for a person.
          </p>
        </>
      ),
      figure: <Grader />,
    },
    {
      id: "statpearls-pubmed",
      title: ["Straight", "to PubMed"],
      tone: TONE.blue,
      look: "beside",
      text: (
        <>
          <p>
            StatPearls articles are also on PubMed and the NCBI Bookshelf.
            Sending updates there was the job of a separate C# program. I moved
            it into the new site.
          </p>
          <p>
            One button sends what passed the checks, and the page follows it
            from upload to live. When NCBI writes back, the email lands next to
            the article it’s about.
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
      id: "statpearls-data",
      title: ["Moving in", "overnight"],
      tone: TONE.navy,
      text: (
        <>
          <p>
            The old site stays open while we build. Every night an import brings
            over what changed, down to each quiz anyone has ever taken. I wrote
            the first version, and the team has built on it since.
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
      title: ["Next question", "in 11 ms"],
      tone: TONE.pink,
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
        </>
      ),
      figure: <Times />,
    },
  ],

  cardhunt: [
    {
      id: "cardhunt-search",
      title: ["Ask for", "a card"],
      tone: TONE.butter,
      look: "beside",
      text: (
        <>
          <p>
            Type “Jordan rookie PSA 8 under $500” and CardHunt works out the
            player, the grade and the price. Or take a photo, front and back,
            and it finds the card and its set.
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
    {
      id: "cardhunt-wall",
      title: ["A page for", "every card"],
      tone: TONE.night,
      look: "beside",
      text: (
        <>
          <p>
            More than 180,000 cards have a page of their own, so a collector who
            looks one up in Google lands on its price and not on a search box.
          </p>
          <p>
            Players have pages for what you can get under $25, $100 and $500.
            Put up to three cards side by side and it explains the difference.
          </p>
        </>
      ),
      figure: <Wall />,
    },
    {
      id: "cardhunt-releases",
      title: ["Shipping, and", "undoing it"],
      tone: TONE.sky,
      text: (
        <>
          <p>
            GitHub Actions tests and builds each release and puts it on the
            server in its own folder. One link says which folder is live, so
            going back is a matter of pointing it at the old one.
          </p>
          <p>
            A release has to pass a health check before it counts, and changes
            go to a password-protected staging site first.
          </p>
        </>
      ),
      figure: <Releases />,
    },
    {
      id: "cardhunt-backups",
      title: ["Backups you", "can trust"],
      tone: TONE.tomato,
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
              line: "It waits until Postgres is done.",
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
              line: "Scripts put it back, in the order the runbook gives.",
            },
          ]}
        />
      ),
    },
  ],

  wethehobby: [
    {
      id: "wethehobby-stream",
      title: ["Back on air", "in 30 seconds"],
      tone: TONE.butter,
      look: "floor",
      text: (
        <>
          <p>
            At WeTheHobby the show is the shop, so every minute off air counts.
          </p>
          <p>
            I moved the streaming setup’s inputs and outputs onto virtual ones,
            so no single machine could take the show down.
          </p>
        </>
      ),
      figure: <Recovery />,
    },
    {
      id: "wethehobby-admin",
      title: ["Tools for", "the staff"],
      tone: TONE.pink,
      text: (
        <>
          <p>
            Adding a staff account used to mean editing the database by hand. I
            designed a screen for it, and split the code behind it so reading
            data and changing it take separate paths.
          </p>
          <p>
            I also brought Markdown to every description. Each thing that has
            one implements the same C# interface, <code>IDescribable</code>, so
            one editor works everywhere.
          </p>
        </>
      ),
      figure: <Markdown />,
    },
  ],

  precision: [
    {
      id: "precision-breakout",
      title: ["One port,", "or four"],
      tone: TONE.night,
      text: (
        <>
          <p>
            A QSFP port sends its data down four lanes and treats them as one
            fast connection. Breakout mode lets each lane be a port of its own,
            so one socket can feed four slower devices.
          </p>
          <p>
            I added it for the ports that face the network, and moved the
            device’s SNMP tables to their new 2.0 addresses.
          </p>
        </>
      ),
      figure: <Breakout />,
    },
    {
      id: "precision-modules",
      title: ["Pull one", "out"],
      tone: TONE.coral,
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
      title: ["Quieter", "fans"],
      tone: TONE.mint,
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
