import { useEffect } from "react";
import EditorialSeo from "../../components/ui/EditorialSeo";
import { refreshWhenSettled } from "../../lib/scrollMotion";
import CodeFromFamily from "./home/CodeFromFamily";
import Hero from "./home/Hero";
import { HeroBecomes, HeroSpread } from "./home/HeroOptions";
import OneCall from "./home/OneCall";
import WhatGetsLost from "./home/WhatGetsLost";
import WhoItsFor from "./home/WhoItsFor";
import Film from "./kit/Film";
import { FILM_READY } from "../../lib/film";
import FamilyBook from "./home/FamilyBook";
import PrivacyAndJoin from "./home/PrivacyAndJoin";

/* Which first screen this build shows (HeroOptions.tsx); unset means Hero. */
const First =
  import.meta.env.VITE_FIRST === "spread"
    ? HeroSpread
    : import.meta.env.VITE_FIRST === "becomes"
      ? HeroBecomes
      : Hero;

/**
 * Home, 26 December 2026 (docs/plans/2026-12-26-site-better.md). Each idea once:
 *
 *   1. Hero          what A Story is, beside a real call in the app.
 *   2. WhoItsFor     four rows, the same four the waitlist asks about.
 *   3. OneCall       how it works, in three steps on real screens;
 *      (the film)    kit/Film.tsx, when the December film is approved
 *                    (FILM_READY in lib/film.ts); nothing shows until then.
 *   4. WhatGetsLost  "It's the everyday": why it matters, and the note that
 *                    the photographs are illustrations.
 *   5. FamilyBook    one spread; the way to /samples.
 *   6. PrivacyAndJoin  who hears it, then the waitlist itself.
 *
 * EveryVoice and WhoWeAre left home on 30 December 2026: the third step says
 * the first, and /our-story the second. Both files stay for the full site.
 */
export default function Home() {
  // Arrivals measure the page; re-measure once fonts and images land.
  useEffect(refreshWhenSettled, []);
  return (
    <>
      <EditorialSeo
        title="A Story, the AI biographer for families"
        path="/"
        description="A Story calls your parent on their iPhone, asks about their life, and keeps what they tell in a private book the whole family can add to. Coming soon to the App Store."
      />
      {/* Only when the address carries a family code (?ref=): the code,
          large, and the three steps to use it. */}
      <CodeFromFamily />
      <First />
      <WhoItsFor />
      <OneCall />
      {FILM_READY && <Film />}
      <WhatGetsLost />
      <FamilyBook />
      <PrivacyAndJoin />
    </>
  );
}
