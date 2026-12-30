/**
 * The waitlist form, the same one on /waitlist, on Home and on the quiet page
 * for a memorial's guests. Both boxes start unticked; a text needs a number
 * and its own yes. Errors sit under the field they are about, and the first
 * one takes the focus.
 */
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  EMAIL_WORDING,
  REASONS,
  TEXT_WORDING,
  joinWaitlist,
  looksLikeMobile,
  type Reason,
  type WaitlistSource,
} from "../../../lib/waitlist";
import { looksLikeEmail } from "../../../lib/leads";
import { track } from "../../../lib/analytics";
import { SITE } from "../../../lib/seo";
import { Form } from "./form.styles";
import { ArrowIcon } from "./kit";
import { PrimaryButton } from "./kit.styles";
import { Sheet } from "./waitlist.styles";

type Errors = Partial<Record<"name" | "email" | "phone" | "consent" | "form", string>>;
const SAY = {
  name: "Please tell us your first name.",
  email: "Please check the email address. It should look like name@example.com.",
  phoneBad: "Please check the mobile number. For example: 217 555 0143.",
  phoneNone: "Add a mobile number so we can text you, or untick the text box.",
  phoneNoYes: "Tick the text box so we may text this number, or clear the number.",
  consent: "Tick at least one box, so we may tell you when A Story is ready.",
  busy: "A lot of people are signing up from this connection. Please try again in an hour. Your answers are still here.",
  failed: `That did not go through. Your answers are still here, so please try again. If it keeps happening, write to ${SITE.email}.`,
};

export default function WaitlistForm({ source, heading = "h2" }: { source: WaitlistSource; heading?: "h2" | "h3" }) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const opened = useRef(0);
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState<Reason | "">("");
  const [byEmail, setByEmail] = useState(false);
  const [byText, setByText] = useState(false);
  const [extra, setExtra] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"open" | "sending" | "done">("open");
  const Heading = heading;

  useEffect(() => {
    opened.current = performance.now();
  }, []);
  useEffect(() => {
    if (state !== "done") return;
    const h = root.current?.querySelector<HTMLElement>("[data-done]");
    h?.focus({ preventScroll: true });
    root.current?.scrollIntoView({ block: "center" });
  }, [state]);
  useEffect(() => {
    if (!Object.keys(errors).length) return;
    root.current?.querySelector<HTMLElement>("[aria-invalid='true'], [data-form-error]")?.focus();
  }, [errors]);

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (state === "sending") return;
    const found: Errors = {};
    if (!firstName.trim()) found.name = SAY.name;
    if (!looksLikeEmail(email)) found.email = SAY.email;
    if (byText && !phone.trim()) found.phone = SAY.phoneNone;
    else if (byText && !looksLikeMobile(phone)) found.phone = SAY.phoneBad;
    else if (!byText && phone.trim()) found.phone = SAY.phoneNoYes;
    if (!byEmail && !byText && !found.phone) found.consent = SAY.consent;
    setErrors(found);
    if (Object.keys(found).length) return;

    setState("sending");
    const out = await joinWaitlist({
      firstName,
      email,
      phone,
      reason,
      byEmail,
      byText,
      source,
      extra,
      took: Math.round(performance.now() - opened.current),
    });
    if (out.ok) {
      track("lead_submitted", { source, intent: "waitlist" });
      setState("done");
      return;
    }
    setState("open");
    setErrors(
      out.error === "phone"
        ? { phone: SAY.phoneBad }
        : out.error === "busy" || out.error === "failed"
          ? { form: SAY[out.error] }
          : { [out.error]: SAY[out.error] },
    );
  };

  /* Clears a field's message as soon as the person changes the field. */
  const clear = (...keys: (keyof Errors)[]) =>
    keys.some((k) => errors[k]) &&
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !keys.includes(k as keyof Errors))));
  const wrong = (k: keyof Errors) =>
    errors[k] ? { "aria-invalid": true as const, "aria-describedby": `${id}-${k}` } : {};
  const say = (k: keyof Errors) =>
    errors[k] && (
      <p className="error" id={`${id}-${k}`}>
        {errors[k]}
      </p>
    );

  return (
    <Sheet ref={root}>
      {state === "done" ? (
        <div className="done" role="status">
          <Heading data-done tabIndex={-1}>
            You’re on the list, {firstName.trim()}.
          </Heading>
          <p>
            When A Story is ready, we’ll{" "}
            {byEmail && (
              <>
                email <b>{email.trim()}</b>
              </>
            )}
            {byEmail && byText && " and "}
            {byText && (
              <>
                text <b>{phone.trim()}</b>
              </>
            )}
            .
          </p>
          <p>There is nothing else to do.</p>
          <p>
            <a href="/samples">Turn the pages of a sample book</a>
          </p>
          <p className="fine">
            Changed your mind? <a href="/waitlist/leave/">Take me off the list</a>
          </p>
        </div>
      ) : (
        <Form onSubmit={onSubmit} noValidate aria-label="Join the waitlist">
          <label className="field" data-invalid={errors.name ? "true" : undefined}>
            <span>First name</span>
            <input
              name="given-name"
              autoComplete="given-name"
              maxLength={80}
              required
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                clear("name");
              }}
              {...wrong("name")}
            />
          </label>
          {say("name")}
          <label className="field" data-invalid={errors.email ? "true" : undefined}>
            <span>Email</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              maxLength={254}
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clear("email");
              }}
              {...wrong("email")}
            />
          </label>
          {say("email")}
          <label className="field" data-invalid={errors.phone ? "true" : undefined}>
            <span>
              Mobile number <small>(optional)</small>
            </span>
            <input
              type="tel"
              name="tel"
              autoComplete="tel"
              inputMode="tel"
              maxLength={40}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                clear("phone");
              }}
              {...wrong("phone")}
            />
          </label>
          {say("phone")}
          <fieldset>
            <legend>
              What brings you here? <small>(optional)</small>
            </legend>
            <div className="chips">
              {REASONS.map(([value, label]) => (
                <label className="chip" key={value}>
                  <input
                    type="radio"
                    name={`${id}-reason`}
                    value={value}
                    checked={reason === value}
                    onChange={() => setReason(value)}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset aria-describedby={errors.consent ? `${id}-consent` : undefined}>
            <legend>How should we tell you?</legend>
            <div className="ticks">
              <label className="tick">
                <input
                  type="checkbox"
                  name="by-email"
                  checked={byEmail}
                  onChange={(e) => {
                    setByEmail(e.target.checked);
                    clear("consent");
                  }}
                  {...wrong("consent")}
                />
                <span>{EMAIL_WORDING}</span>
              </label>
              <label className="tick">
                <input
                  type="checkbox"
                  name="by-text"
                  checked={byText}
                  onChange={(e) => {
                    setByText(e.target.checked);
                    clear("consent", "phone");
                  }}
                />
                <span>{TEXT_WORDING}</span>
              </label>
            </div>
          </fieldset>
          {say("consent")}
          <label className="trap" aria-hidden="true">
            Leave this empty
            <input tabIndex={-1} name="extra-line" autoComplete="off" value={extra} onChange={(e) => setExtra(e.target.value)} />
          </label>
          {errors.form && (
            <p className="error" data-form-error tabIndex={-1} role="alert">
              {errors.form}
            </p>
          )}
          <PrimaryButton type="submit" className="go" disabled={state === "sending"}>
            {state === "sending" ? "Sending…" : "Join the waitlist"} <ArrowIcon />
          </PrimaryButton>
          <p className="fine">
            You don’t have to tick either box to buy anything from us, now or later. We never sell your details.{" "}
            <a href="/privacy/#waitlist">How we use them</a>
          </p>
        </Form>
      )}
    </Sheet>
  );
}
