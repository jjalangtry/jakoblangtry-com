import type { ComponentProps, ComponentType, CSSProperties } from "react";
import { BubbleText } from "@/components/ui/bubble-text";
import { InkText } from "@/components/ui/ink-text";
import { PixelText } from "@/components/ui/pixel-text";
import { dim } from "./night";

interface Kind {
  name: string;
  /** the page this kind starts at */
  to: string;
  what: string;
  bg: string;
  ink: string;
  Lettering: ComponentType<{ show: boolean; delay?: number; children: string }>;
  work: [id: string, name: string, role: string][];
}

const Bubbles = (props: ComponentProps<typeof BubbleText>) => (
  <BubbleText
    outline="#10250b"
    swell={0.03}
    style={{ color: "#fdffe6" }}
    {...props}
  />
);

/** The three kinds of work, in the order their pages come in, with their lettering. */
export const KINDS: Kind[] = [
  {
    name: "Consulting",
    to: "statpearls",
    what: "Software for other companies",
    bg: "#3a5fd0",
    ink: "#ffffff",
    Lettering: InkText,
    work: [
      ["statpearls", "StatPearls", "Software consultant"],
      ["cardhunt", "CardHunt", "Head of engineering"],
    ],
  },
  {
    name: "Projects",
    to: "music",
    what: "Products I make and run myself",
    bg: "#8ed05f",
    ink: "#10250b",
    Lettering: Bubbles,
    work: [
      ["music", "Lab86 Music", "Song links for any app"],
      ["albatross", "Albatross", "Email, calendar and tasks"],
    ],
  },
  {
    name: "Internships",
    to: "wethehobby",
    what: "Co-ops while I was at RIT",
    bg: "#ff9d3b",
    ink: "#331302",
    Lettering: PixelText,
    work: [
      ["wethehobby", "WeTheHobby", "Live card breaks"],
      ["precision", "Precision Optical", "Fiber networking gear"],
    ],
  },
];

/** Three panes of glass, one for each kind of work. Choosing one goes to its first page. */
export const Split = ({ show }: { show: boolean }) => (
  <ul className="panes" data-fade>
    {KINDS.map(({ name, to, what, bg, ink, Lettering, work }, i) => (
      <li
        key={name}
        style={
          { "--day": bg, "--day-on": ink, "--night": dim(bg) } as CSSProperties
        }
      >
        <h3>
          <a href={`#${to}`} aria-label={`${name}: ${what}`}>
            <Lettering show={show} delay={0.1 + i * 0.12}>
              {name}
            </Lettering>
          </a>
        </h3>
        <div>
          <p>{what}</p>
          <ul>
            {work.map(([id, name, role]) => (
              <li key={id}>
                <a href={`#${id}`}>{name}</a> <span>{role}</span>
              </li>
            ))}
          </ul>
        </div>
      </li>
    ))}
  </ul>
);
