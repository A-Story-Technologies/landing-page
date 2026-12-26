/**
 * Two other first screens for Daniel to compare (26 Dec 2026). Same words as
 * Hero.tsx; only the picture changes. Built with VITE_FIRST=spread or
 * VITE_FIRST=becomes; the ordinary build shows Hero.tsx and drops this file.
 * When one is chosen, it becomes Hero.tsx and this file goes.
 */
import styled, { css } from "styled-components";
import { ArrowIcon, Picture } from "../kit/kit";
import { Frame, PrimaryLink, onDarkActions } from "../kit/kit.styles";
import { color, font, media } from "../../../styles/theme";
import { chocolateCloth } from "../kit/cloth";
import { AVAILABLE_LINE, START_HREF, START_LABEL } from "../../../lib/app";
import AppScreen from "../kit/AppScreen";

const words = css`
  h1 {
    margin: 0 0 clamp(20px, 2vw, 34px) -0.02em;
    font: 600 clamp(3.4rem, 1.2rem + 4vw, 6.6rem) / 0.98 ${font.display};
    letter-spacing: -0.02em;
    max-width: 11ch;
  }
  h1 em {
    font-style: normal;
    white-space: nowrap;
  }
  .lead {
    font: 400 clamp(1.25rem, 1.05rem + 0.5vw, 1.7rem) / 1.5 ${font.text};
    max-width: 34ch;
    text-wrap: pretty;
  }
  .act {
    margin-top: clamp(26px, 2.6vw, 40px);
  }
  .small {
    margin-top: clamp(20px, 2vw, 28px);
    max-width: 40ch;
    font: 400 16px/1.6 ${font.ui};
  }
  ${media.md} {
    h1 {
      font-size: clamp(2.7rem, 11.4vw, 3.8rem);
      margin-bottom: 16px;
    }
    .lead {
      font-size: 19px;
      line-height: 1.45;
    }
    .act {
      display: flex;
      margin-top: 22px;
    }
    .act a {
      flex: 1;
    }
    .small {
      margin-top: 14px;
      font-size: 15px;
    }
  }
`;

const Words = () => (
  <>
    <h1 id="hero-title">
      The AI biographer <em>for families.</em>
    </h1>
    <p className="lead">
      A Story calls your parent on their iPhone, asks about their life, and
      keeps every answer in their own voice, in a private book the whole
      family can add to.
    </p>
    <div className="act">
      <PrimaryLink to={START_HREF}>
        {START_LABEL} <ArrowIcon />
      </PrimaryLink>
    </div>
    <p className="small">{AVAILABLE_LINE}</p>
  </>
);

const tall = "clamp(620px, calc(100svh - var(--nav-total, 88px)), 1000px)";

/* The open spread: words on the left page, the photograph printed to the
   edges of the right one, uncovered. */
const Spread = styled.section`
  position: relative;
  display: flex;
  align-items: center;
  min-height: ${tall};
  overflow: hidden;
  color: ${color.body};
  background: ${color.paper};
  ${words};
  h1 {
    color: ${color.primary};
  }
  h1 em {
    color: ${color.goldOnLight};
  }
  .small {
    color: ${color.bodyMuted};
  }
  .left {
    position: relative;
    z-index: 1;
    padding-block: 48px;
  }
  .plate {
    position: absolute;
    inset: 0 0 0 46%;
    overflow: hidden;
  }
  .plate > img:not(.call),
  .plate > picture img {
    /* Larger than the page and held at its right edge, so the storyteller
       stands clear of the phone. */
    position: absolute;
    top: 0;
    right: 0;
    width: 122%;
    height: 122%;
    max-width: none;
    object-fit: cover;
    object-position: 100% 0;
  }
  /* The fold: both pages dip into the binding. */
  .fold {
    position: absolute;
    inset: 0 auto 0 calc(46% - 90px);
    width: 180px;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(42, 28, 18, 0.1) 40%,
      rgba(42, 28, 18, 0.42) 50%,
      rgba(42, 28, 18, 0.16) 58%,
      transparent
    );
  }
  .call {
    position: absolute;
    right: 4.2vw;
    bottom: -8%;
    height: 78%;
    width: auto;
    filter: drop-shadow(0 22px 30px rgba(20, 12, 6, 0.5));
  }
  ${media.md} {
    display: block;
    min-height: 0;
    .left {
      padding-block: 28px 24px;
    }
    .plate {
      position: relative;
      inset: auto;
      height: 400px;
    }
    .plate > img:not(.call),
    .plate > picture img {
      width: 134%;
      height: 134%;
      object-position: 100% 0;
    }
    .fold {
      display: none;
    }
    .call {
      right: 16px;
      bottom: auto;
      top: 40px;
      height: auto;
      width: 172px;
    }
  }
`;

/* The call, and what it becomes: two real screens on the cloth. */
const Becomes = styled.section`
  --ink: ${color.onDark};
  --focus: ${color.gold};
  --focus-halo: ${color.chocolateDeep};
  position: relative;
  display: flex;
  align-items: center;
  min-height: ${tall};
  overflow: hidden;
  color: ${color.onDark};
  ${chocolateCloth};
  ${onDarkActions};
  ${words};
  h1 {
    color: ${color.onDark};
  }
  h1 em {
    color: ${color.gold};
  }
  .small {
    color: ${color.onDarkMuted};
  }
  .left {
    position: relative;
    z-index: 1;
    padding-block: 48px;
  }
  .pair {
    position: absolute;
    top: 0;
    bottom: 0;
    right: max(4vw, calc(50vw - 700px));
    display: flex;
    align-items: center;
    gap: clamp(20px, 2.4vw, 40px);
  }
  .pair img {
    height: min(76%, 660px);
    width: auto;
    filter: drop-shadow(0 26px 34px rgba(20, 12, 6, 0.5));
  }
  /* The second stands higher: the line climbs from the call to the memory. */
  .pair img:first-child {
    margin-top: 64px;
  }
  .pair img:last-child {
    margin-bottom: 64px;
  }
  @media (max-width: 1180px) and (min-width: 861px) {
    .pair img:last-child {
      display: none;
    }
  }
  ${media.md} {
    display: block;
    min-height: 0;
    .left {
      padding-block: 30px 0;
    }
    .pair {
      position: relative;
      right: auto;
      justify-content: center;
      align-items: flex-start;
      gap: 14px;
      height: 384px;
      margin-top: 22px;
      padding-inline: 20px;
      overflow: hidden;
    }
    .pair img {
      flex: 1 1 0;
      min-width: 0;
      max-width: 200px;
      height: auto;
      filter: none;
    }
    .pair img:first-child {
      margin-top: 26px;
    }
    .pair img:last-child {
      margin-bottom: 0;
    }
  }
`;

export function HeroSpread() {
  return (
    <Spread aria-labelledby="hero-title">
      <Frame className="left">
        <Words />
      </Frame>
      <div className="plate">
        <Picture
          id="27"
          alt="A grandfather telling a story at Sunday dinner while the whole family listens, around 1980"
          sizes="(max-width: 860px) 100vw, 80vw"
          priority
        />
        <AppScreen name="call" className="call" sizes="330px" priority />
      </div>
      <div className="fold" aria-hidden="true" />
    </Spread>
  );
}

export function HeroBecomes() {
  return (
    <Becomes aria-labelledby="hero-title">
      <Frame className="left">
        <Words />
      </Frame>
      <div className="pair">
        <AppScreen name="call" sizes="310px" priority />
        <AppScreen name="memory" sizes="310px" priority />
      </div>
    </Becomes>
  );
}
