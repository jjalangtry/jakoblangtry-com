import { describe, expect, it } from "vitest";
import { plain, readResume } from "../../src/lib/resume-tex";

const TEX = String.raw`
\newcommand{\Role}[1]{#1}
\begin{document}
{\youngseriflight\small\color{Slate}Engineer \& consultant.} % a comment
\ResumeSection{Education}
{\youngserif\bfseries A College \Meta{B.S. Software}} \hfill \Date{May 2026}
\ResumeSection{Experience}
{\Role{Acme \Meta{Head of Things}}} \hfill \Date{Jan 2026 -- Present}\\
\Tech{C\#, Node.js}
\begin{itemize}
\item Cut it to \Action{\textasciitilde{}30 seconds, 50\% less}; done.
\item Second.
\end{itemize}
{\Role{Old Job \Meta{Intern}}} \hfill \Date{2021}
\ResumeSection{Skills}
{\youngserif\bfseries Languages:} C\#, SQL \\
\end{document}`;

describe("resume.tex", () => {
  it("turns LaTeX into plain text", () => {
    expect(plain(String.raw`C\# \& \texttt{IThing} costs \$40 -- it's`)).toBe(
      "C# & IThing costs $40 – it’s",
    );
  });
  it("reads jobs, points and highlights", () => {
    const { experience } = readResume(TEX);
    expect(experience).toHaveLength(2);
    expect(experience[0]).toMatchObject({
      name: "Acme",
      role: "Head of Things",
      when: "Jan 2026 – Present",
      tech: "C#, Node.js",
    });
    expect(experience[0].points[0]).toEqual([
      { text: "Cut it to " },
      { text: "~30 seconds, 50% less", strong: true },
      { text: "; done." },
    ]);
    expect(experience[1].points).toEqual([]);
  });
  it("reads skills, and says so when the file has another shape", () => {
    expect(readResume(TEX).skills).toEqual([
      { name: "Languages", list: "C#, SQL" },
    ]);
    expect(() => readResume(String.raw`\begin{document}`)).toThrow();
  });
});
