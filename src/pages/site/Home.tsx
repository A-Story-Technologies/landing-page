import { useEffect } from "react";
import EditorialSeo from "../../components/ui/EditorialSeo";
import { refreshWhenSettled } from "../../lib/scrollMotion";
import { Link } from "react-router-dom";
import { Invitation } from "./kit/kit";
import { ORG_TAB_LABEL } from "../../lib/nav";
import CodeFromFamily from "./home/CodeFromFamily";
import Hero from "./home/Hero";
import { HeroBecomes, HeroSpread } from "./home/HeroOptions";
import OneCall from "./home/OneCall";
import WhatGetsLost from "./home/WhatGetsLost";
import WhoWeAre from "./home/WhoWeAre";
import Film from "./kit/Film";
import { FILM_READY } from "../../lib/film";
import { AVAILABLE_LINE } from "../../lib/app";
import EveryVoice from "./home/EveryVoice";
import FamilyBook from "./home/FamilyBook";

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
 *   2. OneCall       what one call leaves: four real screens.
 *   3. (the film)    kit/Film.tsx, when the December film is approved
 *                    (FILM_READY in lib/film.ts); nothing shows until then.
 *   4. WhatGetsLost  "It's the everyday": why it matters, and the note that
 *                    the photographs are illustrations.
 *   5. EveryVoice    one memory, the family's versions flying into it.
 *   6. FamilyBook    one spread; the way to /samples.
 *   7. WhoWeAre      the two founders, in their own words.
 *   8. Invitation    where A Story is today, and the one action.
 */
export default function Home() {
  // Arrivals measure the page; re-measure once fonts and images land.
  useEffect(refreshWhenSettled, []);
  return (
    <>
      <EditorialSeo
        title="A Story, the AI biographer for families"
        path="/"
        description="A Story calls your parent on their iPhone, asks about their life, and keeps every answer in their own voice, in a private book the whole family can add to. Free, by invite."
      />
      {/* Only when the address carries a family code (?ref=): the code,
          large, and the three steps to use it. */}
      <CodeFromFamily />
      <First />
      <OneCall />
      {FILM_READY && <Film />}
      <WhatGetsLost />
      <EveryVoice />
      <FamilyBook />
      <WhoWeAre />
      <Invitation
        title={
          <>
            It starts with <em>one call.</em>
          </>
        }
        line={
          <>
            Five minutes a day, at the hour you choose. {AVAILABLE_LINE}{" "}
            <Link to="/questions">Questions &amp; answers</Link>
            <br />
            Running a program or a care community?{" "}
            <Link to="/organizations">{ORG_TAB_LABEL}</Link>
          </>
        }
      />
    </>
  );
}
