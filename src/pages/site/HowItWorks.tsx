/**
 * How it works, 26 December 2026 (docs/plans/2026-12-26-site-better.md).
 * The page explained the same call three times over 14 phone screens. Now:
 *
 * 1. Opening: the call, as it arrives.
 * 2. Six steps, each on its real December screen (how-it-works/SetupSteps).
 * 3. For the person being asked (#being-asked; /join and the menu link here).
 * 4. One scripted sample call at a time (home/Listen.tsx).
 * 5. Other ways in, and where A Story is today.
 *
 * Product truth: the calls ring in the A Story iPhone app and the parent
 * installs it. Never a regular phone call, never "no app". The film's place
 * is on Home (lib/film.ts).
 */
import { useLayoutEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import styled from "styled-components";
import EditorialSeo from "../../components/ui/EditorialSeo";
import CallStills from "./home/Listen";
import { ArrowIcon, Invitation, PageOpening } from "./kit/kit";
import Scroller from "./kit/Scroller";
import { useReveals } from "./kit/reveals";
import { PhonePairs } from "./rooms/phonePairs";
import {
  Chapter,
  Frame,
  Lead,
  PrimaryLink,
  SplitHead,
  Statement,
  TextAnchor,
  TextLink,
} from "./kit/kit.styles";
import { color, display, font, media, shadow, space, type } from "../../styles/theme";
import { START_HREF, START_LABEL } from "../../lib/app";
import TodayNow from "./TodayNow";
import SetupSteps from "./how-it-works/SetupSteps";
import { DECLINE_HREF } from "./faqData";

const QUESTION = "What did the garage smell like when you were fixing things?";

/* ── The opening's object: the call, as it arrives ────────────────────── */

const Slip = styled.figure`
  position: relative;
  width: min(100%, 820px);
  margin: 0;
  padding: clamp(30px, 3.2vw, 64px) clamp(28px, 3.2vw, 56px)
    clamp(26px, 2.6vw, 44px);
  color: ${color.primary};
  background: ${color.paperPure};
  box-shadow: ${shadow.lie};
  transform: rotate(-1.2deg);
  &::before {
    content: "";
    position: absolute;
    inset: clamp(8px, 0.8vw, 14px);
    border: 1px solid ${color.foil};
    pointer-events: none;
  }
  .when {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 14px;
    font: 600 ${type.label} / 1.3 ${font.ui};
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: ${color.accentText};
  }
  /* A slow ring: the dot breathes while the call waits to be answered. */
  .when i {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: ${color.accentText};
  }
  @media (prefers-reduced-motion: no-preference) {
    .when i {
      animation: ring 1.6s cubic-bezier(0.23, 1, 0.32, 1) infinite;
    }
  }
  @keyframes ring {
    0% {
      box-shadow: 0 0 0 0 color-mix(in srgb, ${color.accentText} 55%, transparent);
    }
    100% {
      box-shadow: 0 0 0 14px transparent;
    }
  }
  blockquote {
    margin: clamp(18px, 2vw, 28px) 0 0;
    font: italic 400 ${display.md} / 1.16 ${font.display};
    letter-spacing: -0.01em;
    text-wrap: balance;
  }
  figcaption {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 6px 20px;
    margin-top: clamp(22px, 2.4vw, 34px);
    padding-top: 16px;
    border-top: 1px solid ${color.primaryLine};
    font: 400 ${type.read} / 1.5 ${font.text};
    color: ${color.bodyMuted};
  }
  figcaption b {
    font-weight: 500;
    color: ${color.primary};
  }
  /* On a phone the question is a statement, not a headline: 24px, three
     lines (jury 2 R2 U7, taste-skill's statement rule). */
  ${media.sm} {
    blockquote {
      font-size: 1.5rem;
    }
  }
  ${media.motion} {
    transform: none;
  }
`;

function CallSlip() {
  return (
    <Slip aria-label="A sample call arriving in the A Story app">
      <p className="when">
        <i aria-hidden="true" /> Tuesday, 10:00 · A Story is calling
      </p>
      <blockquote>“{QUESTION}”</blockquote>
      <figcaption>
        <span>
          <b>In the A Story app</b>, on their iPhone
        </span>
        <span>They answer, and talk.</span>
      </figcaption>
    </Slip>
  );
}

/* The call card sits at the top of its column, level with the title, so
   the right side of the hero is not an empty field above it (CHIEF-LOG
   B2.3). `display: contents` keeps the wrapper out of the layout. */
const HeroTop = styled.div`
  display: contents;
  section[data-variant="object"] .opening-grid:not(.solo) {
    align-items: start;
  }
  section[data-variant="object"] .opening-object {
    align-items: start;
  }
`;

/* ── For the storyteller ────────────────────────────────────────────────── */

/*
 * Harold's section (spec §4A): four lines for the person being asked, made
 * only of sentences already on the site, turned to "you":
 *   home/ThreeSteps.tsx:47  "It rings in the app at the hour you picked.
 *                            Nothing to save. They just talk, or type if they’d rather."
 *   home/FamilyLoop.tsx:47  "Nothing appears until the storyteller says yes."
 *   the old nav hint        "Their story belongs to them."
 * No new facts (no call length, no device claim).
 */
const Asked = styled(Chapter)`
  .asked {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    gap: ${space.lg} ${space.xxl};
  }
  ul {
    display: grid;
    gap: ${space.sm};
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    font: 400 ${type.read} / 1.55 ${font.text};
    color: ${color.body};
  }
  /* Two lines that each carry a link sit 8px apart at their 44px hit
     areas (taste rule 20). */
  li:has(a) + li:has(a) {
    margin-top: ${space.md};
  }
  /* A link inside a line of the list stays in the line's serif. */
  li a {
    color: inherit;
    font-family: inherit;
    font-weight: 500;
  }
  /* Phone-first fix 1 (item 11): the line that names Daniel, with his face. */
  li.daniel {
    display: flex;
    align-items: flex-start;
    gap: ${space.md};
  }
  li.daniel .face {
    flex: 0 0 48px;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    object-fit: cover;
  }
  ${media.md} {
    .asked {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;

/** AppDoor.tsx CALLER_LINE, word for word (sources listed there). Round 3
    fix 2 (item 7, Tuan #8): "Daniel, who started A Story" (OurStory.tsx:589
    and :617, his note: "So I started building A Story"). */
const CALLER_LINE =
  "It’s a computer that calls and asks, not a person. Nobody at A Story reads or listens to what you say unless you ask us to help, or someone reports something. If you write to us, you hear back from Daniel, who started A Story.";

function BeingAsked() {
  return (
    <Asked
      id="being-asked"
      $ground="ivory"
      $tight
      aria-labelledby="asked-title"
    >
      <Frame className="asked">
        <Statement id="asked-title" $size="md">
          If you’re the one being asked.
        </Statement>
        <ul>
          {/* Round 3 (plan task 1): the hour is the family's choice, not the
              storyteller's (Harold). */}
          <li>
            It rings in the app at the hour your family picked. Nothing to
            save. You just talk, or type if you’d rather.
          </li>
          {/* Round 3 fix 2 (item 8, Harold #5): the device line said
              openly here, not only in a closed answer on /questions
              (faqData.ts:48, turned to "you"). */}
          <li>
            A Story rings on an iPhone. On other phones,
            it reminds you to write instead.
          </li>
          {/* Round 3 fix 1 (item 4, Harold and Tuan): the storyteller's
              reassurance sits in the storyteller's section. Moved from
              beside the film (kit/Film.tsx, which keeps its first sentence);
              the same sentence is on /join (AppDoor.tsx CALLER_LINE).
              "Who is behind A Story" goes to /our-story. The decline line is
              faqData.ts:73 turned to "you", linked to that answer. */}
          {/* Phone-first fix 1 (item 11, Harold #5, Tuan #8): Daniel's
              photograph from /our-story (OurStory.tsx:593) beside the line
              that names him, 48px and round. */}
          <li className="daniel">
            <img
              className="face"
              src="/our-story/daniel-320.webp"
              width={48}
              height={48}
              alt="Daniel Hoang Nguyen, co-founder"
              loading="lazy"
              decoding="async"
            />
            <span>
              {CALLER_LINE}{" "}
              <TextLink to="/our-story">Who is behind A Story</TextLink>
            </span>
          </li>
          {/* Round 3 fix 2 (item 7, Harold #4, Tuan #6): plain text like
              its neighbours; only the word "decline" links to the answer. */}
          <li>
            You can <Link to={DECLINE_HREF}>decline</Link> a question, pause,
            or change the subject.
          </li>
          <li>Nothing appears until you say yes.</li>
          <li>
            Your story belongs to you.{" "}
            <TextLink to="/privacy/">Read our privacy policy</TextLink>
          </li>
        </ul>
      </Frame>
    </Asked>
  );
}

/* ── Everyone has a way in ─────────────────────────────────────────────── */

const WAYS = [
  {
    k: "Telling about someone",
    t: "“Rose is here with me.”",
    d: "A cousin or an aunt talks with A Story about Rose. The questions turn around for them, and what they add is credited to them.",
  },
  {
    k: "Writing it down",
    t: "A companion for the blank page.",
    d: "A question to answer, another if that one doesn’t fit, and tidying that leaves your words yours.",
  },
  {
    k: "Already written",
    t: "Bring in what’s written.",
    d: "A Word or text file becomes one memory per chapter. A Story reads it first, so it never asks again what’s there.",
  },
  /* "Call the family together" (four phones on one call) left on 26 Dec 2026:
     the app ships with it off (phone-app src/lib/serverFeatures.js,
     familyCall: false). It can come back when that flag turns on. */
];

const Ways = styled(Chapter)`
  .list {
    margin-top: calc(${space.xxl} * var(--sy));
  }
  /* A Scroller on a phone (spec §3.9: one row, the next way peeking). From
     641px the same list is a grid of three. */
  @media (min-width: 641px) {
    .scroller {
      margin-inline: 0;
      overflow: visible;
      mask-image: none;
    }
    .scroller .scroller-track {
      grid-auto-flow: row;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: ${space.xxl};
      width: auto;
      padding-inline: 0;
    }
  }
  li {
    padding-top: 18px;
    border-top: 1px solid ${color.primaryLineStrong};
  }
  small {
    display: block;
    font: 600 ${type.label} / 1.3 ${font.ui};
    letter-spacing: 0.01em;
    color: ${color.accentText};
  }
  h3 {
    margin-top: 12px;
    font: 400 ${display.sm} / 1.2 ${font.display};
    color: ${color.primary};
  }
  p {
    margin-top: 10px;
    font: 400 ${type.read} / 1.55 ${font.text};
    color: ${color.body};
  }
`;

/* ── The book ──────────────────────────────────────────────────────────── */


/*
 * Round 3 (2026-11-03, plan task 1): a deep link to #being-asked
 * showed the top of the page for up to two seconds (measured on the local
 * build with motion on: the ScrollTrigger refresh that fonts.ready and load
 * fire scrolls the window to 0 while it measures the pinned scenes, and the
 * router's own follow only catches up later; any wheel or touch in between
 * cancels it, which is how Maya "sat at the top"). This holds the target in
 * place: an instant jump on the first commit, again after those two events,
 * and on every frame for a short while, until the reader moves. The offset
 * is the router's (RouteTransition.tsx): the header's height plus 24px.
 */
function useArrivalAnchor() {
  const { hash } = useLocation();
  useLayoutEffect(() => {
    const id = hash.slice(1);
    if (!id) return;
    let stopped = false;
    const jump = () => {
      const el = document.getElementById(id);
      if (!el || stopped) return;
      const root = document.documentElement;
      const nav =
        parseFloat(getComputedStyle(root).getPropertyValue("--nav-total")) ||
        88;
      const top = Math.round(
        el.getBoundingClientRect().top + window.scrollY - nav - 24,
      );
      if (Math.abs(window.scrollY - top) < 2) return;
      /* An instant jump, whatever the stylesheet's scroll-behavior says. */
      const previous = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      void getComputedStyle(root).scrollBehavior;
      window.scrollTo({ top, left: 0, behavior: "instant" });
      root.style.scrollBehavior = previous;
    };
    const stop = () => {
      stopped = true;
    };
    const inputs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    inputs.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    jump();
    let raf = 0;
    const until = performance.now() + 3000;
    const follow = () => {
      if (stopped) return;
      jump();
      if (performance.now() < until) raf = requestAnimationFrame(follow);
    };
    raf = requestAnimationFrame(follow);
    const settled = () => setTimeout(jump, 0);
    document.fonts?.ready.then(settled);
    window.addEventListener("load", settled, { once: true });
    return () => {
      stop();
      cancelAnimationFrame(raf);
      window.removeEventListener("load", settled);
      inputs.forEach((e) => window.removeEventListener(e, stop));
    };
  }, [hash]);
}

export default function HowItWorks() {
  const ways = useReveals<HTMLElement>();
  useArrivalAnchor();

  return (
    <>
      <EditorialSeo
        title="How A Story works, from the first call to the book"
        path="/how-it-works"
        description="Choose the hour once. A Story rings in its iPhone app, listens and follows what they actually say. Six steps, on the app’s own screens."
      />
      <HeroTop>
      <PhonePairs>
        <PageOpening
          variant="object"
          title={
            <>
              A Story does the <em>asking.</em>
            </>
          }
          /* Phone-first plan task 4: where the call rings and the family's
             side, in the lead (lib/today.ts:13, home/ThreeSteps.tsx:47,
             faqData.ts:69). That it is coming soon is said once, in "Where A
             Story is today" below (TodayNow), so the note is gone. */
          lead="You choose the hour once. A Story rings them in its iPhone app, asks about their life and follows whatever they say. The family reads and adds in any browser."
          actions={
            <>
              <PrimaryLink to={START_HREF}>
                {START_LABEL} <ArrowIcon />
              </PrimaryLink>
              {/* Round 3 fix 2 (item 8, Harold #3): the storyteller's door
                  in the first screen. A navigation label (nav.ts:78). */}
              <TextAnchor href="#being-asked">
                Asked to tell your story? Start here
              </TextAnchor>
            </>
          }
          object={<CallSlip />}
        />
      </PhonePairs>
      </HeroTop>

      <SetupSteps />

      {/* The storyteller's door (CHIEF-LOG B2.3); /join and the menu link
          to #being-asked, and the hero links to it. */}
      <BeingAsked />

      {/* One gold word for every other h2 at most (spec §3.1): this title
          and "a way in" stay plain. */}
      <CallStills
        id="calls"
        more={false}
        title={<>Good listening changes the next question.</>}
      />

      <Ways ref={ways} $ground="paper" $tight aria-labelledby="ways-title">
        <Frame>
          <SplitHead>
            <div>
              <Statement id="ways-title" $size="lg" data-lines>
                Everyone in the family has a way in.
              </Statement>
            </div>
            <Lead data-rise>
              Everyone who knows her stories can add their part, and a life story
              someone typed years ago comes in as it is.
            </Lead>
          </SplitHead>
          <div className="list" data-rise>
            <Scroller label="Ways in">
              {WAYS.map((w) => (
                <li key={w.k}>
                  <small>{w.k}</small>
                  <h3>{w.t}</h3>
                  <p>{w.d}</p>
                </li>
              ))}
            </Scroller>
          </div>
        </Frame>
      </Ways>

      <TodayNow ground="sand" />

      <Invitation next={["/samples", "/for-families", "/questions"]} />
    </>
  );
}
