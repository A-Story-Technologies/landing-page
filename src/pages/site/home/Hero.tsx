/**
 * The first screen (2026-10-24, back from the past home, bd23f2f, at Bao's
 * request: "the home page is much stronger in the past ver").
 *
 * Photograph 27 fills the window under the bar: someone mid-story at Sunday
 * dinner, everyone listening, nobody writing it down - the thing A Story is
 * trying to catch. The headline is the app's own line ("Every life holds a
 * story worth keeping.", Bao 2026-10-23), then one sentence on what A Story
 * is, the door (Get the iPhone app, lib/app.ts), and the honest small print:
 * the calls ring in the A Story iPhone app, in private beta, and the family
 * reads and adds in any browser (faqData.ts:69).
 *
 * Type floor (Bao, 2026-10-24: "i despised the small text everywhere"): the
 * sentence is EB Garamond at 20px or more (18px on a phone), the small print
 * 16px, the buttons 16px.
 *
 * Motion: the photograph settles from a slight scale, the headline rises by
 * line and the rest follows, about a second and a half, with nothing waiting
 * on a 5-second cover (Intro.tsx stays off Home). Scrolling away, the
 * photograph drifts slower than the page. Under reduced motion the screen is
 * simply there.
 */
import styled from "styled-components";
import { ArrowIcon, Picture } from "../kit/kit";
import { Frame, PrimaryLink, onDarkActions } from "../kit/kit.styles";
import { gsap, openMasks, SplitText, useScene } from "../../../lib/scrollMotion";
import { color, font, media } from "../../../styles/theme";
import { START_HREF, START_LABEL } from "../../../lib/app";

const Scene = styled.section`
  --ink: ${color.onDark};
  --focus: ${color.gold};
  --focus-halo: ${color.chocolateDeep};
  --mark: ${color.gold};
  position: relative;
  min-height: max(calc(100svh - var(--nav-total, 88px)), 640px);
  display: flex;
  align-items: flex-end;
  color: ${color.onDark};
  background: ${color.chocolate};
  overflow: hidden;
  ${onDarkActions};

  .hero-photo {
    position: absolute;
    inset: 0;
    overflow: hidden;
  }
  .hero-photo img {
    width: 100%;
    height: 116%;
    object-fit: cover;
    object-position: 50% 34%;
  }
  /* Legibility comes from the brand chocolate, never a neutral black wash. */
  .hero-photo::after {
    content: "";
    position: absolute;
    inset: 0;
    background:
      linear-gradient(
        to top,
        color-mix(in srgb, ${color.chocolateInk} 96%, transparent) 0%,
        color-mix(in srgb, ${color.chocolateInk} 70%, transparent) 34%,
        color-mix(in srgb, ${color.chocolateInk} 12%, transparent) 64%,
        transparent 80%
      ),
      linear-gradient(
        to right,
        color-mix(in srgb, ${color.chocolateInk} 55%, transparent),
        transparent 62%
      );
  }

  .hero-body {
    position: relative;
    padding: clamp(96px, 14svh, 180px) 0 clamp(56px, 8svh, 112px);
  }
  h1 {
    margin: 0 0 clamp(22px, 2.6vw, 40px) -0.02em;
    font: 600 clamp(3.2rem, 1.1rem + 5.4vw, 9.5rem) / 0.98 ${font.display};
    letter-spacing: -0.02em;
    color: ${color.onDark};
    max-width: 22ch;
    text-wrap: balance;
  }
  h1 em {
    font-style: normal;
    white-space: nowrap;
    color: ${color.gold};
  }
  .hero-lead {
    font: 400 clamp(1.25rem, 1.05rem + 0.5vw, 1.75rem) / 1.5 ${font.text};
    color: ${color.onDark};
    max-width: 40ch;
    text-wrap: pretty;
  }
  .hero-actions {
    display: flex;
    gap: 14px 32px;
    align-items: center;
    flex-wrap: wrap;
    margin-top: clamp(26px, 2.6vw, 40px);
  }
  /* The text door on the photograph: ivory, 16px. */
  .hero-actions a + a {
    font-size: 16px;
    color: ${color.onDark};
  }
  .hero-small {
    margin-top: clamp(20px, 2vw, 28px);
    max-width: 52ch;
    font: 400 16px/1.6 ${font.ui};
    color: ${color.onDarkMuted};
  }

  ${media.md} {
    .hero-photo img {
      object-position: 70% 30%;
    }
    .hero-body {
      padding-top: clamp(220px, 34svh, 320px);
    }
    h1 {
      font-size: clamp(2.5rem, 10.2vw, 3.6rem);
    }
    .hero-lead {
      font-size: 18px;
    }
    .hero-actions a:first-child {
      flex: 1 1 100%;
    }
  }
`;

export default function Hero() {
  const ref = useScene<HTMLElement>((root) => {
    const photo = root.querySelector(".hero-photo img");
    const title = root.querySelector("h1")!;
    gsap.fromTo(photo, { scale: 1.12 }, { scale: 1, duration: 2.4, ease: "house-out" });
    /* Phone-first fix 2 (item 13, Maya #8): the lead and the small print
       fade in; the action only slides, at full strength from the first
       frame, so the button never looks disabled. Same order and timing as
       the one stagger it replaces (0.45 s, then 0.08 s apart). */
    const rise = { y: 0, duration: 1.1, ease: "house-out" };
    root.querySelectorAll(".hero-lead, .hero-actions, .hero-small").forEach((el, i) => {
      const delay = 0.45 + i * 0.08;
      if (el.classList.contains("hero-actions")) {
        gsap.fromTo(el, { y: 24 }, { ...rise, delay });
      } else {
        gsap.fromTo(el, { autoAlpha: 0, y: 24 }, { ...rise, autoAlpha: 1, delay });
      }
    });
    SplitText.create(title, {
      type: "lines",
      mask: "lines",
      autoSplit: true,
      onSplit: (split) => {
        openMasks(split.masks);
        /* Phone-first fix 3 (item 9, Maya #7): a shorter, earlier rise so
           the whole headline is read by 600 ms on a slow phone (was 1.2 s,
           0.1 s apart, after 0.1 s). Timing only: the settled layout, the
           reduced-motion and no-JS paths are unchanged. */
        return gsap.from(split.lines, {
          yPercent: 110,
          duration: 0.7,
          ease: "house-out",
          stagger: 0.06,
          delay: 0,
        });
      },
    });
    // Leaving: the photograph drifts slower than the page.
    gsap.to(photo, {
      yPercent: 10,
      ease: "none",
      scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
    });
  });

  return (
    <Scene ref={ref} aria-labelledby="hero-title">
      <div className="hero-photo">
        <Picture
          id="27"
          alt="A grandfather telling a story at Sunday dinner while the whole family listens, around 1980"
          sizes="100vw"
          priority
        />
      </div>
      <Frame className="hero-body">
        <h1 id="hero-title">
          Every life holds a story <em>worth keeping.</em>
        </h1>
        <p className="hero-lead">
          A Story is an AI biographer that calls your parents and grandparents,
          asks about their lives, and keeps what they tell in a private book the
          whole family can add to.
        </p>
        <div className="hero-actions">
          <PrimaryLink to={START_HREF}>
            {START_LABEL} <ArrowIcon />
          </PrimaryLink>
        </div>
        <p className="hero-small">
          The calls ring in the A Story app on your parent’s iPhone. The family reads and adds in any browser.
        </p>
      </Frame>
    </Scene>
  );
}
