/**
 * The first screen (26 Dec 2026, plan 2026-12-26-site-better). A stranger
 * should know in ten seconds what A Story is, so the first line is the
 * company's own ("The AI biographer for families", the App Store subtitle)
 * and the app is in the picture: the December call screen in front of the
 * Sunday dinner. On a phone the words sit on the cloth and the call rises
 * from the foot of the screen.
 */
import styled from "styled-components";
import { ArrowIcon, Picture } from "../kit/kit";
import { Frame, PrimaryLink, onDarkActions } from "../kit/kit.styles";
import { alreadyRead, gsap, openMasks, SplitText, useScene } from "../../../lib/scrollMotion";
import { color, font, media } from "../../../styles/theme";
import { chocolateCloth } from "../kit/cloth";
import { AVAILABLE_LINE, START_HREF, START_LABEL } from "../../../lib/app";
import AppScreen from "../kit/AppScreen";

const Scene = styled.section`
  --ink: ${color.onDark};
  --focus: ${color.gold};
  --focus-halo: ${color.chocolateDeep};
  --mark: ${color.gold};
  position: relative;
  min-height: clamp(620px, calc(100svh - var(--nav-total, 88px)), 1000px);
  display: flex;
  align-items: center;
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
    position: absolute;
    left: -30%;
    width: 130%;
    max-width: none;
    height: 112%;
    object-fit: cover;
    object-position: 50% 30%;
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
    z-index: 2;
    padding-block: 48px;
  }
  .hero-call {
    position: absolute;
    z-index: 1;
    top: 50%;
    right: max(4vw, calc(50vw - 800px));
    height: min(calc(100% - 72px), 760px);
    width: auto;
    transform: translateY(-50%);
    filter: drop-shadow(0 26px 34px rgba(20, 12, 6, 0.5));
  }
  h1 {
    margin: 0 0 clamp(20px, 2vw, 34px) -0.02em;
    font: 600 clamp(3.4rem, 1.4rem + 4vw, 7rem) / 0.98 ${font.display};
    letter-spacing: -0.02em;
    color: ${color.onDark};
    max-width: 11ch;
  }
  h1 em {
    font-style: normal;
    white-space: nowrap;
    color: ${color.gold};
  }
  .hero-lead {
    font: 400 clamp(1.25rem, 1.05rem + 0.5vw, 1.75rem) / 1.5 ${font.text};
    color: ${color.onDark};
    max-width: 34ch;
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

  @media (max-width: 1100px) and (min-width: 861px) {
    .hero-photo img {
      left: -10%;
      width: 110%;
    }
  }
  ${media.md} {
    display: block;
    min-height: 0;
    ${chocolateCloth};
    .hero-photo {
      display: none;
    }
    .hero-body {
      padding-block: 30px 0;
    }
    h1 {
      font-size: clamp(2.7rem, 11.4vw, 3.8rem);
      margin-bottom: 16px;
    }
    .hero-lead {
      font-size: 19px;
      line-height: 1.45;
    }
    .hero-actions {
      margin-top: 22px;
    }
    .hero-actions a:first-child {
      flex: 1 1 100%;
    }
    .hero-small {
      margin-top: 14px;
      font-size: 15px;
    }
    /* The call rises from the foot of the screen, cut below its photograph. */
    .hero-call {
      position: relative;
      top: auto;
      right: auto;
      display: block;
      width: 258px;
      height: 400px;
      margin: 26px auto 0;
      object-fit: cover;
      object-position: top;
      transform: none;
      filter: none;
    }
  }
`;

export default function Hero() {
  const ref = useScene<HTMLElement>((root) => {
    const photo = root.querySelector(".hero-photo img");
    // Leaving: the photograph drifts slower than the page.
    gsap.to(photo, {
      yPercent: 10,
      ease: "none",
      scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
    });
    /* On a phone the words stand still from the first frame. */
    if (alreadyRead() || matchMedia("(max-width: 860px)").matches) return;
    const title = root.querySelector("h1")!;
    gsap.from(".hero-call", { opacity: 0, duration: 1.1, ease: "house-out", delay: 0.15 });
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
          The AI biographer <em>for families.</em>
        </h1>
        <p className="hero-lead">
          A Story calls your parent on their iPhone, asks about their life, and
          keeps every answer in their own voice, in a private book the whole
          family can add to.
        </p>
        <div className="hero-actions">
          <PrimaryLink to={START_HREF}>
            {START_LABEL} <ArrowIcon />
          </PrimaryLink>
        </div>
        <p className="hero-small">
          {AVAILABLE_LINE}
        </p>
      </Frame>
      <AppScreen name="call" className="hero-call" sizes="350px" priority />
    </Scene>
  );
}
