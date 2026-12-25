import { randomId, visitorId } from "./visitorCookie";

/**
 * Visits: which pages people read, where they came from, and how far they
 * got, written to our own database and nowhere else.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * THE PRIVACY POLICY DESCRIBES THIS FILE (components/privacy.tsx, section
 * 17), and supabase/site-events.sql must be run before a build that sends
 * to it is published. Recording something new means changing all three.
 * Never recorded: what anyone types, full addresses, query strings,
 * referrers, IP addresses, browser details, or anything at all on a
 * family's private pages (PRIVATE below).
 * ─────────────────────────────────────────────────────────────────────────
 *
 * An earlier version of this file loaded Plausible's script once a domain
 * was set. Nobody ever set it, so the site recorded nothing; and the policy
 * says usage information never goes to an analytics company, which switching
 * it on would have broken.
 *
 * What goes wrong, and what happens then:
 *   - No Supabase settings, a dev server, or an automated browser (the
 *     prerender and every QA script): nothing is sent at all.
 *   - The table is missing, or refuses us: 404, 401 or 403, and nothing more
 *     is sent until the next page load.
 *   - Offline, a blocker, a server error: that batch is lost. Counting
 *     visits is never worth a retry, or an error on somebody's page.
 */

const URL_BASE = import.meta.env?.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Every event the site sends. supabase/site-events.sql holds the same list. */
const EVENTS = [
  "page_view",
  /** Props: seconds the tab was visible since the last page_left. Sum them. */
  "page_left",
  "lead_submitted",
  "lead_failed",
  "contact_sent",
  "contact_failed",
  "contact_mailto",
  "contact_copy_email",
  "demo_requested",
  "demo_failed",
  "collaboration_proposed",
  "collaboration_failed",
  "film_play",
  "film_complete",
  "account_created",
  "account_failed",
  "account_confirmed",
  "signed_in",
  "signin_failed",
  "signed_out",
  "password_reset",
  "checkout_details",
  "offer_click",
  "offer_claimed_free",
  "offer_share",
  "founding_fit",
] as const;
type SiteEvent = (typeof EVENTS)[number];

/** The public pages, as App.tsx registers them. Anything else is "/404". */
const PAGES = new Set([
  "/",
  "/start",
  "/how-it-works",
  "/for-families",
  "/organizations",
  "/care-communities",
  "/pricing",
  "/compare",
  "/your-story",
  "/our-story",
  "/programs",
  "/contact",
  "/get-the-app",
  "/terms",
  "/privacy",
  "/questions",
  "/guides",
  "/thanks",
  "/sign-up",
  "/sign-in",
]);

/** A family's own pages and invitations, and the design preview. */
const PRIVATE = /^\/(join|__design)|^\/(p|contribute|c|l|account)(\/|$)/;

/**
 * The route a pathname belongs to, or null where nothing may be recorded.
 * Lowercased first because the router matches /P/rosa as /p/:slug too.
 */
export const pagePattern = (pathname: string): string | null => {
  const path = pathname.toLowerCase().replace(/(.)\/+$/, "$1");
  if (PRIVATE.test(path)) return null;
  if (PAGES.has(path)) return path;
  return /^\/guides\/[^/]+$/.test(path) ? "/guides/:slug" : "/404";
};

type Props = Record<string, string | number | boolean>;

/* The phone app's rule (its lib/analyticsEvents.js): numbers, flags and
   short labels. Anything longer or odder is dropped, so a sentence somebody
   typed cannot get through by accident. */
const LABEL = /^[A-Za-z0-9 &'_:.,-]{1,40}$/;
const MAX_KEYS = 12;
const cleanProps = (props: Props = {}): Props =>
  Object.fromEntries(
    Object.entries(props)
      .filter(
        ([key, value]) =>
          /^[a-z][A-Za-z0-9_]{0,30}$/.test(key) &&
          (typeof value === "boolean" ||
            Number.isFinite(value) ||
            (typeof value === "string" && LABEL.test(value))),
      )
      .slice(0, MAX_KEYS),
  );

/** Referring sites worth telling apart, by the end of their hostname. */
const REFERRERS: [RegExp, string][] = [
  [/(^|\.)astoryapp\.com$/, "site"],
  [/(^|\.)google\.[a-z.]{2,6}$/, "google"],
  [/(^|\.)bing\.com$/, "bing"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "facebook"],
  [/(^|\.)instagram\.com$/, "instagram"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, "linkedin"],
  [/(^|\.)tiktok\.com$/, "tiktok"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"],
  [/(^|\.)(x\.com|twitter\.com|t\.co)$/, "x"],
  [/(^|\.)reddit\.com$/, "reddit"],
  [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, "chatgpt"],
];

/** Where the visit came from: a campaign's short name, or a known site. */
const findSource = (search: string, referrer: string): string => {
  const campaign = new URLSearchParams(search).get("utm_source")?.toLowerCase();
  if (campaign && /^[a-z0-9_-]{1,24}$/.test(campaign)) return campaign;
  if (!referrer) return "direct";
  const host = new URL(referrer).hostname;
  return REFERRERS.find(([pattern]) => pattern.test(host))?.[1] ?? "other";
};

const device = () =>
  innerWidth <= 640 ? "phone" : innerWidth <= 1024 ? "tablet" : "computer";

/** True when this page load may record its visit. */
export const analyticsEnabled = (): boolean =>
  Boolean(URL_BASE && KEY) &&
  !import.meta.env?.DEV &&
  typeof window !== "undefined" &&
  !navigator.webdriver;

/** How long events wait for company before a batch goes out. */
const BATCH_MS = 3000;

let started = false;
let stopped = false;
let source = "direct";
let visitId = "";
let lastVisitor: string | null = null;
let queue: object[] = [];
let timer = 0;

/** The page on screen: its route, and the time it has been visible. */
let view: { path: string; ms: number; since: number | null } | null = null;

const flush = () => {
  clearTimeout(timer);
  timer = 0;
  if (!queue.length || stopped) return;
  const body = JSON.stringify(queue);
  queue = [];
  /* A plain fetch rather than supabase-js, which is 53 KB nobody reading a
     page should download. keepalive lets the last batch outlive the page. */
  fetch(`${URL_BASE}/rest/v1/site_events`, {
    method: "POST",
    keepalive: true,
    headers: {
      apikey: KEY!,
      Authorization: `Bearer ${KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body,
  }).then(
    (res) => {
      if ([401, 403, 404].includes(res.status)) stopped = true;
    },
    () => {},
  );
};

const record = (event: SiteEvent, path: string, props?: Props) => {
  if (stopped) return;
  const visitor = visitorId();
  /* Someone who takes their yes back starts a new visit, so what follows
     cannot be joined to the number they just deleted. */
  if (lastVisitor && !visitor) visitId = randomId();
  lastVisitor = visitor;
  queue.push({
    event,
    path,
    props: cleanProps(props),
    visit_id: visitId,
    visitor_id: visitor,
    source,
    device: device(),
  });
  timer ||= window.setTimeout(flush, BATCH_MS);
};

const pauseClock = () => {
  if (view?.since == null) return;
  view.ms += performance.now() - view.since;
  view.since = null;
};
const resumeClock = () => {
  if (view && view.since === null && !document.hidden)
    view.since = performance.now();
};
const recordTimeSeen = () => {
  pauseClock();
  if (!view) return;
  const seconds = Math.round(view.ms / 1000);
  if (seconds < 1) return;
  view.ms = 0;
  record("page_left", view.path, { seconds });
};

/** Runs a recording step; counting visits must never be able to break a page. */
const safely = (step: () => void) => {
  if (!started) return;
  try {
    step();
  } catch {
    /* Nothing to do: the visit goes uncounted. */
  }
};

/** Once, before the first render, while the landing address is still there. */
export const initAnalytics = (): void => {
  if (started || !analyticsEnabled()) return;
  started = true;
  safely(() => {
    visitId = randomId();
    source = findSource(location.search, document.referrer);
  });
  /* A phone may never fire anything after "hidden", so that is when the time
     and the batch go out; coming back starts the clock again. */
  const leave = () =>
    safely(() => {
      recordTimeSeen();
      flush();
    });
  document.addEventListener("visibilitychange", () =>
    document.hidden ? leave() : resumeClock(),
  );
  window.addEventListener("pagehide", leave);
  window.addEventListener("pageshow", resumeClock);
};

/** Called by App.tsx on every route change. */
export const pageViewed = (pathname: string): void =>
  safely(() => {
    recordTimeSeen();
    const path = pagePattern(pathname);
    view = path ? { path, ms: 0, since: null } : null;
    resumeClock();
    if (path) record("page_view", path);
  });

/** Records a step someone took. Safe to call anywhere, configured or not. */
export const track = (event: SiteEvent, props?: Props): void =>
  safely(() => {
    const path = pagePattern(location.pathname);
    if (path && EVENTS.includes(event)) record(event, path, props);
  });
