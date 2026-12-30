/**
 * waitlist: the one way on to, and off, the App Store waitlist.
 *
 * The browser never touches the tables (supabase/launch-waitlist.sql). This
 * function checks everything again, keeps the exact words the person ticked,
 * and answers the same way whether or not an address was already on the list,
 * so nobody can use it to find out who is. It sends no email and no text.
 *
 *   supabase functions deploy waitlist --project-ref naxvjujewggrwflkvvzc
 *   (JWT verification stays ON: the site calls it with the public anon key.)
 *
 * A wording must be one of WORDINGS. When a sentence on the form changes, add
 * the new one here first and keep the old one for pages already open.
 */
import { createClient } from "npm:@supabase/supabase-js@2";

const WORDINGS = {
  email: ["Email me when A Story is ready."],
  text: ["Text me when A Story is ready. Message and data rates may apply. Reply STOP to opt out."],
};
const REASONS = ["own-story", "parent-or-grandparent", "someone-who-has-died", "organization"];
const SOURCES = ["waitlist", "home", "memorial-guest"];

const serverKey = (() => {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}") as Record<string, string>;
    return keys.default ?? Object.values(keys)[0] ?? "";
  } catch {
    return "";
  }
})();
const db = createClient(Deno.env.get("SUPABASE_URL")!, serverKey, { auth: { persistSession: false } });

const ORIGIN = /^https:\/\/((www\.)?astoryapp\.com|[a-z0-9-]+\.d388b4ospt3e4z\.amplifyapp\.com|preview\.d2wz8ykswetaqq\.amplifyapp\.com)$|^http:\/\/(localhost|127\.0\.0\.1):\d+$/;
const headers = (req: Request) => {
  const origin = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGIN.test(origin) ? origin : "https://astoryapp.com",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json",
    Vary: "Origin",
  };
};

const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\p{Cc}+/gu, " ").trim().slice(0, max) : "");

/** The connection, as a keyed hash, so no address is ever stored. */
async function who(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(serverKey), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, enc.encode("waitlist:" + ip));
  return Array.from(new Uint8Array(mac).slice(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** "(217) 555-0143" becomes +12175550143; null when it cannot be a mobile number. */
export function phoneNumber(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (raw.trim().startsWith("+")) return digits.length >= 8 && digits.length <= 15 ? "+" + digits : null;
  const us = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(us) ? "+1" + us : null;
}

Deno.serve(async (req) => {
  const h = headers(req);
  const answer = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: h });
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  if (req.method !== "POST") return answer(405, { ok: false, error: "method" });

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 4000) return answer(413, { ok: false, error: "size" });
    body = JSON.parse(raw);
    if (!body || typeof body !== "object") throw 0;
  } catch {
    return answer(400, { ok: false, error: "json" });
  }

  const allowed = await db.rpc("launch_waitlist_allow", { p_who: await who(req) });
  if (allowed.error) {
    console.error("[waitlist] allow:", allowed.error.code);
    return answer(500, { ok: false, error: "server" });
  }
  if (!allowed.data) return answer(429, { ok: false, error: "busy" });

  const email = text(body.email, 255).toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return answer(422, { ok: false, error: "email" });

  if (body.action === "leave") {
    const left = await db.rpc("launch_waitlist_leave", { p_email: email });
    if (left.error) {
      console.error("[waitlist] leave:", left.error.code);
      return answer(500, { ok: false, error: "server" });
    }
    return answer(200, { ok: true });
  }

  /* A hidden box only a script fills in, and a form sent faster than a person
     could type it. Said plainly rather than faked, in case it is a person. */
  if (text(body.extra, 200) || !(Number(body.took) >= 1500)) return answer(422, { ok: false, error: "spam" });

  const firstName = text(body.firstName, 80);
  if (!firstName || /https?:|www\.|[<>]/i.test(firstName)) return answer(422, { ok: false, error: "name" });

  const emailWording = body.emailWording == null ? null : String(body.emailWording);
  const textWording = body.textWording == null ? null : String(body.textWording);
  if (emailWording === null && textWording === null) return answer(422, { ok: false, error: "consent" });
  if (emailWording !== null && !WORDINGS.email.includes(emailWording)) return answer(422, { ok: false, error: "wording" });
  if (textWording !== null && !WORDINGS.text.includes(textWording)) return answer(422, { ok: false, error: "wording" });

  /* A number is kept only with its own yes. */
  const phone = textWording === null ? null : phoneNumber(text(body.phone, 40));
  if (textWording !== null && !phone) return answer(422, { ok: false, error: "phone" });

  const saved = await db.rpc("launch_waitlist_join", {
    p_first_name: firstName,
    p_email: email,
    p_phone: phone,
    p_reason: REASONS.includes(String(body.reason)) ? body.reason : null,
    p_source: SOURCES.includes(String(body.source)) ? body.source : "waitlist",
    p_page: text(body.page, 200).split(/[?#]/)[0],
    p_email_wording: emailWording,
    p_text_wording: textWording,
  });
  if (saved.error) {
    console.error("[waitlist] join:", saved.error.code);
    return answer(500, { ok: false, error: "server" });
  }
  return answer(200, { ok: true });
});
