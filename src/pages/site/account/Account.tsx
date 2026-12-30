/**
 * /account — where an account lands before the app is open to it.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * THIS IS NOT THE PRODUCT, AND MUST NOT TRY TO BE. The storytelling happens
 * on the phone. This page answers what somebody who has just made an account
 * wants to know — did it work, where do I stand, what happens next — and
 * points at the one thing to do: /reserve.
 * ─────────────────────────────────────────────────────────────────────────
 */
import { Navigate, useNavigate } from "react-router-dom";
import Seo from "../../../components/ui/Seo";
import { signOut, useAccount } from "../../../lib/auth";
import { waitlistLabel } from "../../../lib/founding";
import { track } from "../../../lib/analytics";
import AccountShell from "./AccountShell";

const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });

export default function Account() {
  const navigate = useNavigate();
  const account = useAccount();

  if (account === null) return <Navigate to="/sign-in?next=/account" replace />;
  if (account === undefined) return <div style={{ minHeight: "70vh" }} />;

  const holds = Boolean(account.reservedAt || account.foundingRequestedAt);

  const onSignOut = async () => {
    await signOut();
    track("signed_out");
    navigate("/", { replace: true });
  };

  return (
    <>
      <Seo title="Your account - A Story" description="Your A Story account." path="/account" noindex />
      <AccountShell
        labelledBy="account-title"
        photo="34"
        eyebrow="Your account"
        title={
          <>
            {account.firstName ? `Hello, ${account.firstName}.` : "Hello."} <em>You’re in.</em>
          </>
        }
        lead="This is the same account you will sign into in the app. A Story is coming soon to the App Store, and we will write to you when it is ready."
        steps={[
          "We write to you when A Story is ready.",
          "You get the app and sign in with this email and password.",
          "You tell it whose story this is, and choose the day their phone first rings.",
        ]}
        label="Your family’s place"
        heading={holds ? "Your place is held." : "One more thing."}
        intro={
          holds
            ? "Nothing more to do today. We will email you when A Story is ready."
            : "A Story is coming soon to the App Store. We will write to you when it is ready."
        }
      >
        <dl className="details">
          <dt>Name</dt>
          <dd>{[account.firstName, account.lastName].filter(Boolean).join(" ") || " - "}</dd>
          <dt>Email</dt>
          <dd>{account.email}</dd>
          {account.reservedAt && (
            <>
              <dt>Reserved</dt>
              <dd>Place held since {longDate(account.reservedAt)}</dd>
            </>
          )}
          {account.foundingRequestedAt && (
            <>
              <dt>Founding</dt>
              <dd>Place taken {longDate(account.foundingRequestedAt)}</dd>
            </>
          )}
          {account.foundingWaitlist && !account.foundingRequestedAt && (
            <>
              <dt>Waitlist</dt>
              <dd>
                For {waitlistLabel()}
                {account.foundingWaitlistAt && ` · since ${longDate(account.foundingWaitlistAt)}`}
              </dd>
            </>
          )}
        </dl>
        <div style={{ display: "grid", gap: 18, marginTop: 28 }}>
          <div className="quiet" style={{ justifyContent: "center" }}>
            <button type="button" onClick={onSignOut}>
              Sign out
            </button>
          </div>
        </div>
      </AccountShell>
    </>
  );
}
