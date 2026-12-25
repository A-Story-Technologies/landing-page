/**
 * The site's one cookie, and the answer to being asked about it.
 *
 * `as_visitor` is a random number that lets us tell a returning visitor from
 * a new one. Nothing else reads it: it is host-only, so app.astoryapp.com
 * never receives it, and it is never tied to a name, an email or an account.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * NO COOKIE BEFORE A YES. The privacy policy (section 17) promises that, and
 * that a browser sending Global Privacy Control or Do Not Track is never
 * asked and never given one. Anything new stored in the browser needs the
 * same yes, and a line in that section.
 * ─────────────────────────────────────────────────────────────────────────
 *
 * A yes is remembered by the cookie itself, so when it runs out after 180
 * days the visitor is asked again. A no is remembered as the word "no" in
 * localStorage and nothing more.
 */

const COOKIE = "as_visitor";
const DAYS = 180;
const DECLINED = "as_visitor_choice";

/** Our random ids: 32 hex characters, the shape supabase/site-events.sql checks. */
const ID = /^[a-f0-9]{32}$/;
export const randomId = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");

export type CookieChoice =
  | "unasked"
  | "yes"
  | "no"
  /** The browser has already said no for them (GPC or Do Not Track). */
  | "browser-says-no";

/** A "no" that holds for this page load when the browser refuses storage. */
let declinedHere = false;
const listeners = new Set<() => void>();

const browserSaysNo = (): boolean => {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  return n.globalPrivacyControl === true || n.doNotTrack === "1";
};

const write = (value: string, maxAge: number) => {
  document.cookie = `${COOKIE}=${value}; Max-Age=${maxAge}; Path=/; SameSite=Lax; Secure`;
};

const read = (): string | null => {
  try {
    const found = document.cookie
      .split("; ")
      .find((c) => c.startsWith(COOKIE + "="))
      ?.slice(COOKIE.length + 1);
    return found && ID.test(found) ? found : null;
  } catch {
    /* A sandboxed frame throws on document.cookie, and the prompt reads this
       while rendering: no cookie, rather than no page. */
    return null;
  }
};

const declined = (): boolean => {
  try {
    return declinedHere || localStorage.getItem(DECLINED) === "no";
  } catch {
    return declinedHere;
  }
};

/** The cookie's number, or null for anyone who has not said yes. */
export const visitorId = (): string | null => {
  const id = read();
  if (id && browserSaysNo()) {
    /* The signal was switched on after a yes: it wins, and the cookie goes. */
    write("", 0);
    return null;
  }
  return id;
};

export const cookieChoice = (): CookieChoice => {
  if (browserSaysNo()) return "browser-says-no";
  if (read()) return "yes";
  return declined() ? "no" : "unasked";
};

export const chooseCookie = (yes: boolean): void => {
  if (browserSaysNo()) return;
  write(yes ? randomId() : "", yes ? DAYS * 24 * 60 * 60 : 0);
  /* A browser that blocks cookies drops the yes; do not ask on every page. */
  declinedHere = !read();
  try {
    if (yes) localStorage.removeItem(DECLINED);
    else localStorage.setItem(DECLINED, "no");
  } catch {
    /* Storage is blocked: declinedHere holds the answer until the tab closes. */
  }
  listeners.forEach((tell) => tell());
};

/** For useSyncExternalStore, so the prompt and the privacy page agree. */
export const onCookieChoice = (tell: () => void) => {
  listeners.add(tell);
  return () => {
    listeners.delete(tell);
  };
};
