/**
 * The App Store waitlist, from the browser's side. The server
 * (supabase/functions/waitlist) checks everything again and keeps the exact
 * words below with the time and the page. Change a sentence there first.
 */
export const EMAIL_WORDING = "Email me when A Story is ready.";
export const TEXT_WORDING =
  "Text me when A Story is ready. Message and data rates may apply. Reply STOP to opt out.";

export const REASONS = [
  ["own-story", "My own story"],
  ["parent-or-grandparent", "A parent or grandparent"],
  ["someone-who-has-died", "Someone who has died"],
  ["organization", "An organization"],
] as const;
export type Reason = (typeof REASONS)[number][0];
/** Where the form stood: the page's own name on the list. */
export type WaitlistSource = "waitlist" | "home" | "memorial-guest";

/** The same rule as the server's `phoneNumber`. */
export function looksLikeMobile(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  if (raw.trim().startsWith("+")) return digits.length >= 8 && digits.length <= 15;
  const us = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(us);
}

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export type WaitlistAnswer =
  | { ok: true }
  | { ok: false; error: "email" | "name" | "phone" | "consent" | "busy" | "failed" };

async function send(body: Record<string, unknown>): Promise<WaitlistAnswer> {
  if (!url || !key) return { ok: false, error: "failed" };
  const stop = new AbortController();
  const timer = window.setTimeout(() => stop.abort(), 25_000);
  try {
    const res = await fetch(`${url}/functions/v1/waitlist`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}` },
      body: JSON.stringify(body),
      signal: stop.signal,
    });
    const out = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (res.ok && out.ok === true) return { ok: true };
    const known = ["email", "name", "phone", "consent", "busy"] as const;
    return { ok: false, error: known.find((k) => k === out.error) ?? "failed" };
  } catch {
    return { ok: false, error: "failed" };
  } finally {
    window.clearTimeout(timer);
  }
}

export const joinWaitlist = (form: {
  firstName: string;
  email: string;
  phone: string;
  reason: Reason | "";
  byEmail: boolean;
  byText: boolean;
  source: WaitlistSource;
  /** The hidden box, and how long the form was open. */
  extra: string;
  took: number;
}) =>
  send({
    firstName: form.firstName.trim(),
    email: form.email.trim(),
    phone: form.byText ? form.phone.trim() : undefined,
    reason: form.reason || undefined,
    emailWording: form.byEmail ? EMAIL_WORDING : undefined,
    textWording: form.byText ? TEXT_WORDING : undefined,
    source: form.source,
    page: window.location.pathname,
    extra: form.extra,
    took: form.took,
  });

export const leaveWaitlist = (email: string) => send({ action: "leave", email: email.trim() });
