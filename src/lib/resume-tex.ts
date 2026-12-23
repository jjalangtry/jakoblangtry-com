// Reads latex/resume.tex from the repo jjalangtry/resume, so that file stays the only place the
// résumé is written. It understands the handful of commands that file defines: \ResumeSection,
// \Role, \Meta, \Date, \Tech, \Action and \item.

/** Text with the parts the résumé highlights marked. */
export type Rich = { text: string; strong?: boolean }[];
export interface Entry {
  name: string;
  role: string;
  when: string;
  tech: string;
  points: Rich[];
}
export interface ResumeData {
  summary: string;
  experience: Entry[];
  projects: Entry[];
  leadership: Entry[];
  education: { name: string; what: string; when: string }[];
  skills: { name: string; list: string }[];
}

/** What is between the brace at or after `from` and the one that closes it, and where that ends. */
function braces(s: string, from: number): [inside: string, end: number] {
  const start = s.indexOf("{", from);
  if (start < 0) return ["", s.length];
  let depth = 0;
  for (let i = start; i < s.length; i++) {
    if (s[i] === "\\") i++;
    else if (s[i] === "{") depth++;
    else if (s[i] === "}" && !--depth) return [s.slice(start + 1, i), i + 1];
  }
  return [s.slice(start + 1), s.length];
}
const after = (s: string, command: string) => {
  const at = s.indexOf(command + "{");
  return at < 0 ? "" : braces(s, at)[0];
};

/** LaTeX to plain text. */
export const plain = (s: string) =>
  s
    .replace(/\\textasciitilde(\{\})?\s*/g, "~")
    .replace(
      /\\(?:youngserif|youngseriflight|bfseries|itshape|small|large)\b/g,
      "",
    )
    .replace(/\\color\{\w+\}/g, "")
    .replace(/\\\\(\[[^\]]*\])?/g, " ")
    .replace(/\\ /g, " ")
    .replace(/\\([&%$#_{}])/g, "\u0001$1")
    .replace(/\\[a-zA-Z]+\*?/g, "")
    .replace(/(^|[^\u0001])[{}]/g, "$1")
    .replace(/(^|[^\u0001])[{}]/g, "$1")
    .replace(/\u0001/g, "")
    .replace(/---/g, "—")
    .replace(/--/g, "–")
    .replace(/'/g, "’")
    .replace(/\s+/g, " ")
    .trim();

function rich(s: string): Rich {
  const out: Rich = [];
  const add = (raw: string, strong?: boolean) => {
    const text = plain(raw);
    if (!text) return;
    const gap = /^\s/.test(raw) && out.length ? " " : "";
    out.push({ text: gap + text + (/\s$/.test(raw) ? " " : ""), strong });
  };
  let at = 0;
  for (;;) {
    const next = s.indexOf("\\Action{", at);
    if (next < 0) break;
    add(s.slice(at, next));
    const [inside, end] = braces(s, next);
    add(inside, true);
    at = end;
  }
  add(s.slice(at).trimEnd());
  return out;
}

function entries(s: string): Entry[] {
  return s
    .split("{\\Role{")
    .slice(1)
    .map((part) => {
      const [head, end] = braces("{" + part, 0);
      const rest = ("{" + part).slice(end);
      const meta = head.indexOf("\\Meta{");
      const items = rest.match(
        /\\begin\{itemize\}([\s\S]*?)\\end\{itemize\}/,
      )?.[1];
      return {
        name: plain(meta < 0 ? head : head.slice(0, meta)),
        role: plain(after(head, "\\Meta")),
        when: plain(after(rest, "\\Date")),
        tech: plain(
          after(rest, "\\Tech") ||
            (rest.match(/\\Tech\{\}?([^\n]*)/)?.[1] ?? ""),
        ),
        points: (items ?? "").split("\\item").slice(1).map(rich),
      };
    });
}

export function readResume(tex: string): ResumeData {
  const source = tex.replace(/(^|[^\\])%.*$/gm, "$1");
  const body = source.slice(source.indexOf("\\begin{document}"));
  const parts = body.split("\\ResumeSection{").slice(1);
  const section = (name: string) =>
    parts.find((p) => p.startsWith(name + "}")) ?? "";
  const lines = (s: string) => [
    ...s.matchAll(/\{\\youngserif\\bfseries ([^}]*)\}([^\n]*)/g),
  ];
  const data = {
    summary: plain(
      body.match(/\{\\youngseriflight\\small\\color\{Slate\}([^\n]*)\}/)?.[1] ??
        "",
    ),
    experience: entries(section("Experience")),
    projects: entries(section("Projects")),
    leadership: entries(section("Leadership")),
    education: lines(section("Education")).map(([, name, rest]) => ({
      name: plain(name),
      what: plain(after(rest, "\\Meta")),
      when: plain(after(rest, "\\Date")),
    })),
    skills: lines(section("Skills")).map(([, name, rest]) => ({
      name: plain(name).replace(/:$/, ""),
      list: plain(rest),
    })),
  };
  if (!data.experience.length || !data.skills.length)
    throw new Error("resume.tex has changed shape");
  return data;
}

const SOURCE =
  "https://raw.githubusercontent.com/jjalangtry/resume/main/latex/resume.tex";
const FRESH = 5 * 60_000;
let known: { at: number; data: ResumeData } | undefined;

/** The résumé as it is in the repo now, at most five minutes old. Keeps the last good one. */
export async function resume(): Promise<ResumeData> {
  if (known && Date.now() - known.at < FRESH) return known.data;
  try {
    const r = await fetch(SOURCE, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error(`GitHub answered ${r.status}`);
    known = { at: Date.now(), data: readResume(await r.text()) };
  } catch (e) {
    if (!known) throw e;
    console.error("resume.tex:", e);
    known.at = Date.now();
  }
  return known.data;
}
