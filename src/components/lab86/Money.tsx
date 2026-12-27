import { useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";

// Working miniatures of what I built for StatPearls. Every name, price and count in them is made up.

const cx = (v: Record<string, string | number>) => v as CSSProperties;

/** A till receipt you can put a code on and pay. */
export function Till() {
  const [off, setOff] = useState(false);
  const [paid, setPaid] = useState<string>();
  return (
    <div className="till" data-paid={paid ? "" : undefined}>
      <div className="slip">
        <p>
          <strong>Annual access</strong>
          <b>$200</b>
        </p>
        <p>
          {off ? (
            <>
              <span>20% off</span>
              <b>−$40</b>
            </>
          ) : (
            <button
              type="button"
              className="again"
              disabled={!!paid}
              onClick={() => setOff(true)}
            >
              Have a discount code?
            </button>
          )}
        </p>
        <p className="sum">
          <span>Total</span>
          <b>${off ? 160 : 200}</b>
        </p>
        <div className="ways">
          {["Apple Pay", "Google Pay", "Card"].map((w) => (
            <Button
              key={w}
              className="go"
              disabled={!!paid}
              onClick={() => setPaid(w)}
            >
              {w}
            </Button>
          ))}
        </div>
        {paid && (
          <button
            type="button"
            className="stamp"
            onClick={() => {
              setPaid(undefined);
              setOff(false);
            }}
          >
            Paid
          </button>
        )}
      </div>
      <p className="why" aria-live="polite">
        {paid
          ? `Paid with ${paid === "Card" ? "a card" : paid}. Tap the stamp to start over.`
          : "A made-up order. Pay for it."}
      </p>
    </div>
  );
}

const TRIES = [
  ["0", "First charge"],
  ["3", "Try again"],
  ["5", "Try again"],
  ["7", "Last try"],
  ["9", "Subscription ends"],
];

/** The days on which a failed renewal is tried again, drawn like a train line. */
export function Tries() {
  const [on, setOn] = useState(2);
  return (
    <div className="tries">
      <ol style={cx({ "--on": on })}>
        {TRIES.map(([day, what], i) => (
          <li key={day} data-is={i < on ? "past" : i === on ? "here" : "later"}>
            <button
              type="button"
              aria-pressed={i === on}
              aria-label={`Day ${day}: ${what}`}
              onClick={() => setOn(i)}
            >
              <b>{day}</b>
              <i />
              <span>
                {i === 4 && i === on
                  ? "Ended"
                  : i < on
                    ? "Declined"
                    : i === on
                      ? "Paid"
                      : what}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="say" aria-live="polite">
        {on === 0
          ? "The card works the first time."
          : on === 4
            ? "Four tries and no payment, so it ends."
            : `The card works on day ${TRIES[on][0]}, and nobody lost access.`}
      </p>
      <p className="why">Pick the day the card starts working.</p>
    </div>
  );
}
