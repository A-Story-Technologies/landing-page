/**
 * The everyday (kept from the founders' favourite version of Home, bd23f2f).
 * "It's the everyday." sits in a scatter of ordinary prints that drift as
 * you scroll; then three things that go missing. On 26 Dec 2026 the pile of
 * milestones before it became one line above the words, the room after it
 * left (the app itself now says what A Story catches), and the note that
 * these pictures are illustrations came out of the footer into plain sight.
 * The families are fictional (lib/homeExamples.ts).
 */
import styled from "styled-components";
import { EVERYDAY, LOST } from "../../../lib/homeExamples";
import { mission } from "../../../lib/mission";
import { Picture } from "../kit/kit";
import { Frame } from "../kit/kit.styles";
import { chocolateCloth } from "../kit/cloth";
import { gsap, riseLines, useScene } from "../../../lib/scrollMotion";
import { color, font, media } from "../../../styles/theme";

/* ── The everyday ───────────────────────────────────────────────────── */

const Everyday = styled.section`
  position: relative;
  ${chocolateCloth};
  color: ${color.onDark};
  overflow: hidden;

  /* Height-aware: the prints are placed in percentages, so the pile simply
     packs a little tighter on a short screen. */
  .collage {
    position: relative;
    height: clamp(520px, min(60vw, 80svh), 900px);
  }
  .collage h2 {
    position: absolute;
    z-index: 3;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    margin: 0;
    padding: 0.3em 0.6em;
    text-align: center;
    white-space: nowrap;
    font: 600 clamp(3.4rem, 1rem + 7.4vw, 10rem) / 1 ${font.display};
    letter-spacing: -0.02em;
    color: ${color.onDark};
  }
  .collage h2::before {
    /* a pool of the cloth's own shade behind the words, so they never sit on a print */
    content: "";
    position: absolute;
    inset: -40% -14%;
    z-index: -1;
    background: radial-gradient(
      closest-side,
      color-mix(in srgb, ${color.chocolate} 92%, transparent) 50%,
      transparent
    );
  }
  .collage h2 span {
    display: block;
    margin-bottom: 0.7em;
    font: 400 clamp(1.25rem, 1rem + 0.8vw, 1.8rem) / 1.35 ${font.text};
    letter-spacing: 0;
    white-space: normal;
  }
  .note {
    margin-top: clamp(36px, 4vw, 64px);
    font: 400 16px/1.5 ${font.ui};
    color: ${color.onDarkMuted};
  }
  .collage h2 b {
    font-weight: 600;
    color: ${color.gold};
  }
  .snap {
    position: absolute;
    padding: clamp(5px, 0.5vw, 9px);
    background: ${color.paperPure};
    box-shadow: 0 24px 40px -20px rgba(0, 0, 0, 0.7);
  }
  .snap img {
    display: block;
    width: 100%;
    height: auto;
    filter: sepia(0.1) saturate(0.9);
  }

  .moments {
    padding: calc(clamp(40px, 4vw, 80px) * var(--sy)) 0
      calc(clamp(56px, 6vw, 100px) * var(--sy));
  }
  .moments ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: clamp(32px, 4.4vw, 88px);
    align-items: start;
  }
  .moments li:nth-child(2) {
    margin-top: calc(clamp(24px, 5vw, 120px) * var(--sy));
  }
  .polaroid {
    margin: 0 0 clamp(26px, 2.6vw, 40px);
    padding: clamp(10px, 0.9vw, 16px) clamp(10px, 0.9vw, 16px) 0;
    background: ${color.paperPure};
    box-shadow: 0 30px 50px -26px rgba(0, 0, 0, 0.75);
    transform: rotate(var(--tilt));
  }
  .polaroid .window {
    aspect-ratio: 4 / 3.1;
    overflow: hidden;
  }
  .polaroid img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .polaroid figcaption {
    padding: clamp(12px, 1.1vw, 18px) 4px clamp(14px, 1.3vw, 20px);
    font: 500 clamp(22px, 1.1rem + 0.4vw, 28px) / 1 ${font.script};
    color: ${color.primary};
  }
  .moments .line {
    font: 600 clamp(1.6rem, 1.2rem + 0.9vw, 2.5rem) / 1.2 ${font.display};
    color: ${color.onDark};
    text-wrap: pretty;
  }
  .moments .more {
    margin-top: 14px;
    font: 400 clamp(18px, 1rem + 0.3vw, 22px) / 1.55 ${font.text};
    color: ${color.onDarkMuted};
    max-width: 36ch;
  }

  ${media.md} {
    .collage {
      height: 600px;
    }
    .collage h2 {
      font-size: 11.6vw;
    }
    .collage .snap:nth-child(n + 8) {
      display: none;
    }
    .moments ol {
      display: flex;
      gap: 22px;
      margin-inline: calc(var(--page-gutter, 20px) * -1);
      padding: 10px var(--page-gutter, 20px);
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      scroll-padding-inline: var(--page-gutter, 20px);
      scrollbar-width: none;
    }
    .moments ol::-webkit-scrollbar {
      display: none;
    }
    .moments li {
      flex: 0 0 min(80%, 320px);
      scroll-snap-align: start;
    }
    .moments li:nth-child(2) {
      margin-top: 0;
    }
    .polaroid {
      width: auto;
    }
  }
`;

/** Where each everyday print lies: left/top in %, width in vw, tilt, drift speed. */
const SCATTER: [number, number, number, number, number][] = [
  [3, 6, 15, -6, 0.6],
  [22, 2, 12, 4, 1.1],
  [74, 4, 14, 7, 0.8],
  [87, 30, 12, -5, 1.3],
  [2, 44, 13, 5, 1.2],
  [66, 64, 16, -4, 0.7],
  [34, 70, 13, 6, 1.0],
  [44, 3, 10, -3, 1.4],
  [14, 76, 11, -8, 0.9],
  [85, 72, 11, 8, 1.2],
  [56, 36, 9, 10, 1.5],
  [30, 38, 8, -9, 1.6],
];

function EverydayRoom() {
  const ref = useScene<HTMLElement>((root) => {
    riseLines(root.querySelector(".collage h2")!);
    // Each print drifts at its own depth, so the pile reads as a table, not a grid.
    gsap.utils.toArray<HTMLElement>(".snap", root).forEach((snap) => {
      const speed = Number(snap.dataset.speed);
      gsap.fromTo(
        snap,
        { yPercent: 40 * speed },
        {
          yPercent: -40 * speed,
          ease: "none",
          scrollTrigger: {
            trigger: root.querySelector(".collage"),
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    });
    root.querySelectorAll(".moments li").forEach((li, i) => {
      gsap
        .timeline({ scrollTrigger: { trigger: li, start: "top 86%", once: true } })
        .from(
          li.querySelector(".polaroid"),
          { y: 80, rotate: i % 2 ? -8 : 8, opacity: 0, duration: 1.4, ease: "house-out" },
          i * 0.12,
        )
        .from(
          li.querySelectorAll(".line, .more"),
          { y: 24, opacity: 0, duration: 1, ease: "house-out", stagger: 0.08 },
          i * 0.12 + 0.25,
        );
    });
  });

  return (
    <Everyday ref={ref} id="why-a-story" aria-labelledby="everyday-title">
      <div className="collage">
        {EVERYDAY.map((id, i) => {
          const [left, top, w, tilt, speed] = SCATTER[i];
          const dim = mission[id];
          return (
            <span
              key={id}
              className="snap"
              data-speed={speed}
              style={{
                left: `${left}%`,
                top: `${top}%`,
                width: `max(${w}vw, ${Math.round(w * 9)}px)`,
                rotate: `${tilt}deg`,
              }}
              aria-hidden="true"
            >
              <img
                src={`/mission/${id}-640.webp`}
                width={dim.width}
                height={dim.height}
                alt=""
                loading="lazy"
                decoding="async"
              />
            </span>
          );
        })}
        <h2 id="everyday-title">
          <span>The wedding and the graduation are in the album.</span>
          It’s the <b>everyday.</b>
        </h2>
      </div>

      <Frame className="moments">
        <ol aria-label="What slips away" tabIndex={0}>
          {LOST.map((item, i) => (
            <li key={item.slot}>
              <figure
                className="polaroid"
                style={{ ["--tilt" as string]: `${[-2.2, 1.6, -1.2][i]}deg` }}
              >
                <div className="window">
                  <Picture id={item.photo} alt={item.alt} sizes="(max-width: 860px) 88vw, 32vw" />
                </div>
                <figcaption>{item.caption}</figcaption>
              </figure>
              <p className="line">{item.line}</p>
              <p className="more">{item.more}</p>
            </li>
          ))}
        </ol>
        <p className="note">
          The family photographs on this site are illustrations made with AI,
          and the families are fictional.
        </p>
      </Frame>
    </Everyday>
  );
}

export default EverydayRoom;
