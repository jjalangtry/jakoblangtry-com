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

const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );
const TRACK = [62, 48, 71, 66, 90, 118, 142, 96, 84, 77, 58, 104];
const RISK = [5, 9, 6, 14, 8, 11, 22, 9, 17, 6, 12, 10];
const TOP = 170;

/** A year of coming renewals, split into those on track and those at risk. */
export function Forecast() {
  const [on, setOn] = useState(6);
  return (
    <figure className="forecast">
      <p className="reading" aria-live="polite">
        <strong>{MONTHS[on]}</strong>
        <span>
          <i /> {TRACK[on]} on track
        </span>
        <span>
          <i className="risk" /> {RISK[on]} at risk
        </span>
      </p>
      <ol>
        {MONTHS.map((m, i) => (
          <li key={m}>
            <button
              type="button"
              aria-pressed={i === on}
              aria-label={`${m}: ${TRACK[i]} on track, ${RISK[i]} at risk`}
              onClick={() => setOn(i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)}
            >
              <i className="risk" style={cx({ "--h": RISK[i] / TOP })} />
              <i style={cx({ "--h": TRACK[i] / TOP })} />
              <span>{m[0]}</span>
            </button>
          </li>
        ))}
      </ol>
      <figcaption>
        Made-up numbers. Pick a month to read its renewals.
      </figcaption>
    </figure>
  );
}

const DEAL = [
  ["20% off", "$50 off"],
  ["for everyone", "for nurses", "for physicians"],
  ["with no end date", "until Friday"],
  ["as often as you like", "for the first 100"],
];

/** A coupon that changes as you choose what the code does. */
export function Coupon() {
  const [pick, setPick] = useState([0, 1, 1, 1]);
  const [amount, who, until, limit] = pick.map((p, i) => DEAL[i][p]);
  return (
    <div className="coupon">
      <div className="ticket" aria-live="polite">
        <b>{amount}</b>
        <span>
          {who}, {until}, {limit}
        </span>
      </div>
      <div className="picks">
        {DEAL.map((row, i) => (
          <div key={row[0]} role="group">
            {row.map((name, j) => (
              <button
                key={name}
                type="button"
                aria-pressed={pick[i] === j}
                onClick={() => setPick(pick.map((p, k) => (k === i ? j : p)))}
              >
                {name}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const SEATS = 40;

/** A room of seats. An invitation holds one until it is answered. */
export function Seats() {
  const [used, setUsed] = useState(33);
  const [held, setHeld] = useState(3);
  const left = SEATS - used - held;
  return (
    <div className="seats">
      <ul aria-hidden>
        {Array.from({ length: SEATS }, (_, i) => (
          <li
            key={i}
            data-is={i < used ? "used" : i < used + held ? "held" : "free"}
          />
        ))}
      </ul>
      <p className="say" aria-live="polite">
        {used} in use, {held} held, {left} left
      </p>
      <p className="decide">
        <Button
          className="go"
          disabled={!left}
          onClick={() => setHeld(held + 1)}
        >
          {left ? "Invite someone" : "No seat to offer"}
        </Button>
        <Button
          className="go quiet"
          disabled={!held}
          onClick={() => {
            setHeld(held - 1);
            setUsed(used + 1);
          }}
        >
          They accept
        </Button>
        <Button
          className="go quiet"
          disabled={!held}
          onClick={() => setHeld(held - 1)}
        >
          Cancel one
        </Button>
      </p>
    </div>
  );
}

const WORK = [
  { what: "Articles reviewed", rate: 40, n: 6 },
  { what: "Questions edited", rate: 12, n: 15 },
  { what: "Figures checked", rate: 5, n: 8 },
];

/** An invoice that arrives filled in and is edited where it is read. */
export function Bill() {
  const [n, setN] = useState(WORK.map((w) => w.n));
  const [sent, setSent] = useState(false);
  const total = WORK.reduce((t, w, i) => t + w.rate * n[i], 0);
  const add = (i: number, by: number) =>
    setN(n.map((v, j) => (i === j ? Math.max(0, v + by) : v)));
  return (
    <div className="bill" data-sent={sent || undefined}>
      <table>
        <caption>
          Invoice
          <em>{sent ? "Submitted" : "Filled in from your work"}</em>
        </caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Work</th>
            <th scope="col">Quantity</th>
            <th scope="col">Amount</th>
          </tr>
        </thead>
        <tbody>
          {WORK.map((w, i) => (
            <tr key={w.what}>
              <th scope="row">
                {w.what}
                <small>${w.rate} each</small>
              </th>
              <td>
                <button
                  type="button"
                  aria-label={`Fewer ${w.what.toLowerCase()}`}
                  disabled={sent}
                  onClick={() => add(i, -1)}
                >
                  −
                </button>
                <b>{n[i]}</b>
                <button
                  type="button"
                  aria-label={`More ${w.what.toLowerCase()}`}
                  disabled={sent}
                  onClick={() => add(i, 1)}
                >
                  +
                </button>
              </td>
              <td>${w.rate * n[i]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="sum">
        <b aria-live="polite">${total}</b>
        <Button className="go" onClick={() => setSent(!sent)}>
          {sent ? "Take it back" : "Submit invoice"}
        </Button>
      </p>
    </div>
  );
}

const SLIPS = [
  {
    kind: "Sales inquiry",
    text: "We’re a residency program with 40 people. What would seats cost?",
  },
  {
    kind: "Contact page",
    text: "My certificate has my old last name on it.",
  },
  {
    kind: "Problem report",
    text: "The quiz stopped on question 12.",
  },
];
const DO = ["Take it", "Mark it answered", "Open it again"];

/** Messages on a front desk, each with somebody's name on it. */
export function Desk() {
  const [at, setAt] = useState([1, 0, 0]);
  return (
    <ul className="desk">
      {SLIPS.map((s, i) => (
        <li key={s.kind} data-is={at[i]}>
          <span>
            {s.kind}
            <em>{["New", "Yours", "Answered"][at[i]]}</em>
          </span>
          <q>{s.text}</q>
          <button
            type="button"
            className="again"
            onClick={() => setAt(at.map((v, j) => (i === j ? (v + 1) % 3 : v)))}
          >
            {DO[at[i]]}
          </button>
        </li>
      ))}
    </ul>
  );
}

const MAIL = [
  "Question of the Day",
  "Order confirmation",
  "Renewal reminder",
  "Payment failed",
  "Cancellation",
  "Certificate issued",
];

/** The emails the site sends by itself, each with a switch. */
export function Switches() {
  const [on, setOn] = useState([true, true, true, true, false, true]);
  return (
    <ul className="switches">
      {MAIL.map((m, i) => (
        <li key={m}>
          <button
            type="button"
            role="switch"
            aria-checked={on[i]}
            onClick={() => setOn(on.map((v, j) => (i === j ? !v : v)))}
          >
            <span>{m}</span>
            <i />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** The same question, answered for two people. */
export function Chat() {
  const [can, setCan] = useState(false);
  return (
    <div className="chat">
      <p className="ask">How do I publish this article?</p>
      <p className="answer" aria-live="polite">
        {can
          ? "Everything before it is done, so open the article and publish it."
          : "You can’t publish it yourself. Your step is Mark ready to publish. Someone with the publishing role takes it from there."}
      </p>
      <div className="picks">
        <div role="group" aria-label="Who is asking">
          <button
            type="button"
            aria-pressed={!can}
            onClick={() => setCan(false)}
          >
            Asked by an editor
          </button>
          <button type="button" aria-pressed={can} onClick={() => setCan(true)}>
            Asked by a publisher
          </button>
        </div>
      </div>
    </div>
  );
}
