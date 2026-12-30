/**
 * /waitlist/leave: one field, and the person is off the list. The answer is
 * the same whether or not the address was on it, so nobody can use this page
 * to find out who joined.
 */
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import styled from "styled-components";
import Seo from "../../components/ui/Seo";
import { looksLikeEmail } from "../../lib/leads";
import { SITE } from "../../lib/seo";
import { leaveWaitlist } from "../../lib/waitlist";
import { Form } from "./kit/form.styles";
import { ArrowIcon } from "./kit/kit";
import { Chapter, Frame, PrimaryButton } from "./kit/kit.styles";
import { Sheet } from "./kit/waitlist.styles";
import { display, font, space, type } from "../../styles/theme";

const Page = styled(Chapter)`
  h1 {
    margin: 0;
    font: 600 ${display.lg} / 1.04 ${font.display};
    color: var(--ink);
    text-wrap: balance;
  }
  .lead {
    margin: ${space.md} 0 ${space.xl};
    max-width: 46ch;
    font: 400 ${type.lead} / 1.45 ${font.text};
    color: var(--text);
  }
`;

export default function WaitlistLeave() {
  const id = useId();
  const done = useRef<HTMLHeadingElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [state, setState] = useState<"open" | "sending" | "done">("open");
  useEffect(() => {
    if (state === "done") done.current?.focus();
  }, [state]);

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (state === "sending") return;
    if (!looksLikeEmail(email)) {
      setError("Please check the email address. It should look like name@example.com.");
      field.current?.focus();
      return;
    }
    setError("");
    setState("sending");
    const out = await leaveWaitlist(email);
    if (out.ok) return setState("done");
    setState("open");
    setError(
      out.error === "busy"
        ? "Too many tries from this connection. Please try again in an hour."
        : `That did not go through. Please try again, or write to ${SITE.email} and we will do it for you.`,
    );
  };

  return (
    <>
      <Seo
        title="Leave the waitlist - A Story"
        path="/waitlist/leave"
        description="Take your name, email and number off the A Story waitlist."
        noindex
      />
      <Page $ground="cloth" $tight aria-labelledby="page-title">
        <Frame>
          <h1 id="page-title">Leave the waitlist</h1>
          <p className="lead">
            Type the email you joined with. We delete your name, your email and your number from the list.
          </p>
          <Sheet>
            {state === "done" ? (
              <div className="done" role="status">
                <h2 ref={done} tabIndex={-1}>
                  Done.
                </h2>
                <p>
                  <b>{email.trim()}</b> is not on the waitlist. You will not hear from us about it.
                </p>
              </div>
            ) : (
              <Form onSubmit={onSubmit} noValidate aria-label="Leave the waitlist">
                <label className="field" data-invalid={error ? "true" : undefined}>
                  <span>Email</span>
                  <input
                    ref={field}
                    type="email"
                    name="email"
                    autoComplete="email"
                    inputMode="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${id}-e` : undefined}
                  />
                </label>
                {error && (
                  <p className="error" id={`${id}-e`} role="alert">
                    {error}
                  </p>
                )}
                <PrimaryButton type="submit" className="go" disabled={state === "sending"}>
                  {state === "sending" ? "Sending…" : "Take me off the list"} <ArrowIcon />
                </PrimaryButton>
              </Form>
            )}
          </Sheet>
        </Frame>
      </Page>
    </>
  );
}
