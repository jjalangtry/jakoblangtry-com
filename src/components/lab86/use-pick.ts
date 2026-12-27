import { useCallback, useEffect, useRef, useState } from "react";
import type { Pick } from "./Hire";

/** What this keeps with a step in the browser's history. */
interface Step {
  /** the card on the table; null is the whole hand */
  card?: Pick;
  /** the step before this one is the hand it was picked from */
  hand?: boolean;
}
const step = (): Step => history.state ?? {};
const note = (s: Step) => history.replaceState({ ...history.state, ...s }, "");

/**
 * The card that is picked. Picking one is a step in the browser's history, so its back button
 * puts the card back in the hand.
 */
export function usePick() {
  const [pick, setPick] = useState<Pick>(null);
  /** a card that a link to the first page is about to open */
  const coming = useRef<Pick>(null);

  useEffect(() => {
    const read = () => {
      const s = step();
      if (coming.current) {
        note({ card: coming.current, hand: false });
        setPick(coming.current);
        coming.current = null;
      } else if (s.card !== undefined) setPick(s.card);
      // A link to the cards is to all of them.
      else if (["", "#top", "#hire"].includes(location.hash)) setPick(null);
    };
    if (step().card) read();
    addEventListener("popstate", read);
    addEventListener("hashchange", read);
    return () => {
      removeEventListener("popstate", read);
      removeEventListener("hashchange", read);
    };
  }, []);

  /** Takes a card from the hand, or another one in place of the one that is out. */
  const take = useCallback(
    (card: Pick) => {
      if (pick) note({ card });
      else {
        note({ card: null, hand: false });
        history.pushState({ ...history.state, card, hand: true }, "");
      }
      setPick(card);
    },
    [pick],
  );

  /** Puts it back. */
  const back = useCallback(() => {
    const s = step();
    if (s.card && s.hand) return history.back();
    note({ card: null, hand: false });
    setPick(null);
  }, []);

  /** For a link to the first page that comes with a card. */
  const bring = useCallback((card: Pick) => {
    coming.current = card;
    setPick(card);
    // The page may have been there already, and then the link changes nothing.
    setTimeout(() => {
      if (coming.current !== card) return;
      coming.current = null;
      note({ card, hand: false });
    }, 300);
  }, []);

  return { pick, take, back, bring };
}
