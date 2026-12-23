import { useEffect, useRef, useState, type ReactNode } from "react";
import { BubbleText } from "@/components/ui/bubble-text";
import { InkText } from "@/components/ui/ink-text";
import { PixelText } from "@/components/ui/pixel-text";

/** When each material arrives, in seconds. The letters underneath never change. */
const BUBBLE = 1.75;
const INK = 4.1;

/** A name that goes from pixels to bubbles to ink. Click it to see that again. */
export function Name({
  children,
  show,
  ground,
  bubble,
  stagger = 0.14,
  className,
}: {
  children: ReactNode;
  show: boolean;
  ground: string;
  /** the colour of the bubble letters */
  bubble: string;
  /** seconds between one letter and the next */
  stagger?: number;
  className?: string;
}) {
  const [stage, setStage] = useState<0 | 1 | 2 | 3>(0);
  const [run, setRun] = useState(0);
  const played = useRef(false);

  useEffect(() => {
    if (!show) return setStage(0);
    // The whole show runs once. Coming back to the page only brings the ink back.
    if (
      played.current ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return setStage(3);
    setStage(1);
    const timers = [
      setTimeout(() => setStage(2), BUBBLE * 1000),
      setTimeout(() => {
        played.current = true;
        setStage(3);
      }, INK * 1000),
    ];
    return () => timers.forEach(clearTimeout);
  }, [show, run]);

  const again = () => {
    if (!show || stage !== 3) return;
    played.current = false;
    setRun((r) => r + 1);
  };
  const over = `absolute inset-0 pointer-events-none select-none ${className}`;
  return (
    <span className="relative inline-block" onClick={again}>
      <InkText
        data-real
        show={stage === 3}
        delay={played.current ? 0.12 : 0.05}
        stagger={stagger}
        className={className}
      >
        {children}
      </InkText>
      <PixelText aria-hidden show={stage === 1} className={over}>
        {children}
      </PixelText>
      <BubbleText
        aria-hidden
        show={stage === 2}
        stagger={stagger}
        ground={ground}
        className={over}
        style={{ color: bubble }}
      >
        {children}
      </BubbleText>
    </span>
  );
}
