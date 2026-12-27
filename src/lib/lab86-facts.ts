// What Lab86 tells people who find it through a search engine or an AI assistant. The services page,
// the structured data and llms.txt are all written from here, so they can't disagree.
// Keep it to what the home page and the résumé say.

export const SITE = "https://lab86.io";
export const RESUME = "https://resume.lab86.io/";
export const MAIL = "jakob@lab86.io";
export const PLACE = "Rochester, New York";

export const SUMMARY =
  "Lab86 is the software company of Jakob Langtry in Rochester, New York. It builds web apps, phone apps and AI assistants, replaces old systems, and works on online checkout and subscriptions.";

interface Service {
  id: string;
  name: string;
  /** what a search would call it */
  type: string;
  what: string;
  /** where it was done before */
  proof: string;
  see: [text: string, href: string];
}

export const SERVICES: Service[] = [
  {
    id: "build",
    name: "Build something new",
    type: "Custom web, mobile and AI app development",
    what: "A web app, a phone app or an AI assistant, from the idea to launch. You don’t need a spec to start.",
    proof:
      "I built Albatross, an email and calendar app whose assistant works through more than 200 typed tools, and Lab86 Music, which finds the same song on six music services.",
    see: ["See Albatross", "/#albatross"],
  },
  {
    id: "replace",
    name: "Replace an old system",
    type: "Legacy software replacement",
    what: "A rewrite of the software your company has outgrown, moved over a part at a time while the old one stays open.",
    proof:
      "StatPearls, a medical publisher, trusted a team of four with rewriting the whole company’s software. I’ve written 46% of the new code, and I keep the C# and .NET publishing system running while we replace it.",
    see: ["See StatPearls", "/#statpearls"],
  },
  {
    id: "sell",
    name: "Sell more online",
    type: "Checkout, subscription and Stripe development",
    what: "Checkout, subscriptions, renewals and the emails that bring people back.",
    proof:
      "For StatPearls I built checkout on Stripe with cards, Apple Pay and Google Pay, three more tries over a week when a renewal fails, and a twelve-month renewal forecast for staff.",
    see: ["See the renewals", "/#statpearls-renewals"],
  },
  {
    id: "release",
    name: "Make releases safe",
    type: "Deployment, staging and backup setup",
    what: "A staging site, releases you can undo, and backups that get checked.",
    proof:
      "At CardHunt I set up releases that go back to the last good one, a password-protected staging site, and Postgres and Redis backups that are checked before they’re kept.",
    see: ["See CardHunt’s releases", "/#cardhunt-releases"],
  },
];

export const TOOLS: [kind: string, names: string][] = [
  [
    "Web and phone",
    "TypeScript, React, Next.js, React Native, Node.js, Fastify",
  ],
  ["Microsoft", "C#, .NET Framework, ASP.NET Core, SQL Server"],
  ["Data and search", "PostgreSQL, Supabase, Convex, Redis, Elasticsearch"],
  ["Payments and AI", "Stripe, OpenAI API, Vercel AI SDK, MCP servers"],
  ["Hosting", "AWS, Docker, GitHub Actions, Nginx"],
  ["Embedded", "C, C++, Unix, SNMP, NETCONF, YANG"],
];

export const QUESTIONS: [question: string, answer: string][] = [
  [
    "Who is behind Lab86?",
    "Jakob Langtry, a full-stack software engineer. I graduated from Rochester Institute of Technology in May 2026 with a B.S. in software engineering.",
  ],
  ["Where is Lab86?", "In Rochester, New York."],
  [
    "Who has Lab86 worked for?",
    "I’ve been a software consultant at StatPearls since June 2026 and head of engineering at CardHunt since March 2026. Lab86 also makes two products of its own, Lab86 Music and Albatross.",
  ],
  [
    "Do I need a spec before I write?",
    "No. Say what the app has to do and who it’s for, or what runs your business today and what’s wrong with it. That’s enough to start.",
  ],
  [
    "Does our old software have to go offline while you replace it?",
    "It doesn’t have to. At StatPearls the old site stays open while we build the new one. The hard part is choosing what moves first.",
  ],
  [
    "Is Jakob Langtry open to a full-time job?",
    "Yes, I’m open to software engineering roles. My résumé is at resume.lab86.io.",
  ],
];

const id = (name: string) => `${SITE}/#${name}`;
const PERSON = { "@id": id("person") };
const COMPANY = { "@id": id("company") };

const company = {
  "@type": "ProfessionalService",
  ...COMPANY,
  name: "Lab86",
  url: `${SITE}/`,
  description: SUMMARY,
  email: MAIL,
  logo: `${SITE}/lab86/logo/icon-512.png`,
  image: `${SITE}/lab86/logo/og.png`,
  founder: PERSON,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Rochester",
    addressRegion: "NY",
    addressCountry: "US",
  },
  makesOffer: SERVICES.map((s) => ({
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      "@id": `${SITE}/services#${s.id}`,
      name: s.name,
      serviceType: s.type,
      description: s.what,
      provider: COMPANY,
    },
  })),
};

const person = {
  "@type": "Person",
  ...PERSON,
  name: "Jakob Langtry",
  url: `${SITE}/#jakob`,
  jobTitle: "Software engineer and consultant",
  email: MAIL,
  worksFor: COMPANY,
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Rochester Institute of Technology",
    url: "https://www.rit.edu/",
  },
  knowsAbout: TOOLS.flatMap(([, names]) => names.split(", ")),
  sameAs: [
    "https://github.com/jjalangtry",
    "https://linkedin.com/in/jjalangtry",
    "https://jjalangtry.com/",
    RESUME,
  ],
};

const site = {
  "@type": "WebSite",
  "@id": id("website"),
  name: "Lab86",
  url: `${SITE}/`,
  inLanguage: "en-US",
  publisher: COMPANY,
};

const app = (
  name: string,
  url: string,
  applicationCategory: string,
  description: string,
) => ({
  "@type": "WebApplication",
  name,
  url,
  applicationCategory,
  operatingSystem: "Web",
  description,
  creator: COMPANY,
});

const APPS = [
  app(
    "Lab86 Music",
    "https://music.lab86.io/",
    "MultimediaApplication",
    "Paste a song link and get the same song on Spotify, Apple Music, Deezer, TIDAL, YouTube Music and Amazon Music. No account needed.",
  ),
  app(
    "Albatross",
    "https://mail.lab86.io/",
    "BusinessApplication",
    "An email and calendar app that sorts your mail, shows your calendar and tasks, and writes you a brief each morning.",
  ),
];

/** For a script tag. A `<` in it could end the tag early. */
const graph = (...nodes: object[]) =>
  JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(
    /</g,
    "\\u003c",
  );

export const homeData = () => graph(site, company, person, ...APPS);

export const servicesData = () =>
  graph(site, company, person, {
    "@type": "FAQPage",
    "@id": `${SITE}/services`,
    url: `${SITE}/services`,
    name: "Software consulting in Rochester, NY",
    isPartOf: { "@id": site["@id"] },
    about: COMPANY,
    mainEntity: QUESTIONS.map(([name, text]) => ({
      "@type": "Question",
      name,
      acceptedAnswer: { "@type": "Answer", text },
    })),
  });

/** https://llmstxt.org: the site in Markdown, for assistants that would rather not read a web page. */
export const llms = () => `# Lab86

> ${SUMMARY}

To hire Lab86, email ${MAIL} or write a letter at ${SITE}/#hire.

## Services

${SERVICES.map((s) => `- [${s.name}](${SITE}/services#${s.id}): ${s.what} ${s.proof}`).join("\n")}

## Products

${APPS.map((a) => `- [${a.name}](${a.url}): ${a.description}`).join("\n")}

## Tools

${TOOLS.map(([kind, names]) => `- ${kind}: ${names}`).join("\n")}

## Questions

${QUESTIONS.map(([q, a]) => `### ${q}\n\n${a}`).join("\n\n")}

## Pages

- [Home](${SITE}/): the work, with pictures and details of each project
- [Services](${SITE}/services): what Lab86 does for clients
- [Résumé](${RESUME}): Jakob Langtry’s experience, education and skills
- [GitHub](https://github.com/jjalangtry)
- [LinkedIn](https://linkedin.com/in/jjalangtry)
`;

/** The pages worth finding. The app serves other sites and private pages too, which stay out. */
export const PAGES = [`${SITE}/`, `${SITE}/services`, RESUME];

export const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map((url) => `  <url><loc>${url}</loc></url>`).join("\n")}
</urlset>
`;

/** One file for every domain this app answers on, so it only says what is true of all of them. */
export const robots = () => `# Search engines and AI assistants are welcome.
User-agent: *
Content-Signal: search=yes, ai-input=yes
Allow: /

Sitemap: ${SITE}/sitemap.xml
`;
