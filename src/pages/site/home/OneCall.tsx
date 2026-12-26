/**
 * What one call leaves (26 Dec 2026): the app itself, four real screens.
 * On a laptop one phone turns through them beside four lines, once, by
 * itself; a line can be chosen by pointer or keyboard. On a phone each
 * screen is a slide to swipe. Words from phone-app docs/APP-STORE-TEXT.md.
 */
import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import AppScreen, { type AppScreenName } from "../kit/AppScreen";
import { Frame, Statement } from "../kit/kit.styles";
import { color, font, media } from "../../../styles/theme";

const LINES: { screen: AppScreenName; title: string; text: string }[] = [
  { screen: "talk", title: "They talk.", text: "Five minutes a day, at the hour you choose. The family can talk too: here Jamie is asked about Rose." },
  { screen: "memory", title: "It becomes a memory.", text: "Their voice, the words written down and the photograph, kept together." },
  { screen: "family", title: "The family adds their side.", text: "Siblings, cousins and grandchildren join free, each under their own name." },
  { screen: "book", title: "It becomes a book.", text: "Read it in the app, or have the whole book emailed to you as a free PDF." },
];

const Scene = styled.section`
  --ink: ${color.primary};
  --mark: ${color.accentText};
  background: ${color.ivory};
  padding: clamp(64px, 5.4vw, 96px) 0;
  .grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 0.8fr);
    column-gap: clamp(48px, 7vw, 130px);
    align-items: center;
  }
  h2 {
    margin-bottom: clamp(20px, 2.4vw, 40px);
  }
  ol {
    position: relative;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .words {
    all: unset;
    box-sizing: border-box;
    display: block;
    width: 100%;
    padding: clamp(14px, 1.5vw, 24px) 0;
    border-top: 1px solid ${color.primaryLine};
    cursor: pointer;
  }
  li:last-child .words {
    border-bottom: 1px solid ${color.primaryLine};
  }
  .words:focus-visible {
    outline: 2px solid ${color.accentText};
    outline-offset: 4px;
  }
  .words b {
    display: block;
    font: 600 clamp(1.6rem, 1.1rem + 1.1vw, 2.3rem) / 1.15 ${font.display};
    color: ${color.primary};
    transition: color 400ms ease;
  }
  .words span {
    display: block;
    margin-top: 6px;
    max-width: 38ch;
    font: 400 clamp(18px, 1rem + 0.2vw, 20px) / 1.5 ${font.text};
    color: ${color.bodyMuted};
  }
  [data-on="true"] .words b {
    color: ${color.accentText};
  }
  .small {
    margin-top: 20px;
    font: 400 15px/1.5 ${font.ui};
    color: ${color.bodyMuted};
  }
  .phone {
    position: relative;
    justify-self: center;
    width: min(330px, 100%, calc((100svh - 150px) * 0.466));
    aspect-ratio: 972 / 2084;
    filter: drop-shadow(0 34px 40px rgba(42, 31, 24, 0.32));
  }
  .phone img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    transition: opacity 700ms ease;
  }
  .phone img[data-on="true"] {
    opacity: 1;
  }
  li > img {
    display: none;
  }
  ${media.md} {
    padding: 56px 0 44px;
    .grid {
      display: block;
    }
    .phone {
      display: none;
    }
    ol {
      display: flex;
      gap: 18px;
      margin-inline: calc(var(--page-gutter, 20px) * -1);
      padding: 0 var(--page-gutter, 20px) 8px;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      scroll-padding-inline: var(--page-gutter, 20px);
      scrollbar-width: none;
    }
    ol::-webkit-scrollbar {
      display: none;
    }
    li {
      flex: 0 0 min(78%, 300px);
      display: flex;
      flex-direction: column;
      scroll-snap-align: start;
    }
    li > img {
      display: block;
      order: 2;
      width: 100%;
      height: auto;
    }
    .words,
    li:last-child .words {
      flex: 1;
      padding: 0 0 18px;
      border: 0;
      cursor: default;
    }
    .words b,
    [data-on="true"] .words b {
      font-size: 1.6rem;
      color: ${color.primary};
    }
  }
  ${media.motion} {
    .phone img,
    .words b {
      transition: none;
    }
  }
`;

export default function OneCall() {
  const [on, setOn] = useState(0);
  const root = useRef<HTMLElement>(null);
  const chosen = useRef(false);
  const choose = (i: number) => {
    chosen.current = true;
    setOn(i);
  };

  /* Turns through the four once, while in view, and rests on the memory. */
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce), (max-width: 860px)").matches) return;
    let timer = 0;
    let step = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        window.clearInterval(timer);
        if (!e.isIntersecting || step >= LINES.length) return;
        timer = window.setInterval(() => {
          step += 1;
          if (chosen.current || step > LINES.length) return window.clearInterval(timer);
          setOn(step === LINES.length ? 1 : step);
        }, 3000);
      },
      { threshold: 0.5 },
    );
    if (root.current) io.observe(root.current);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  return (
    <Scene ref={root} aria-labelledby="one-call-title">
      <Frame className="grid">
        <div>
          <Statement id="one-call-title" $size="lg">
            What one call <em>leaves behind.</em>
          </Statement>
          <ol tabIndex={0} aria-label="What one call leaves behind">
            {LINES.map((l, i) => (
              <li key={l.screen} data-on={on === i}>
                <button
                  type="button"
                  className="words"
                  aria-pressed={on === i}
                  onClick={() => choose(i)}
                  onFocus={() => choose(i)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && choose(i)}
                >
                  <b>{l.title}</b>
                  <span>{l.text}</span>
                </button>
                <AppScreen name={l.screen} sizes="300px" />
              </li>
            ))}
          </ol>
          <p className="small">Screens from the A Story app. The Millers are a sample family.</p>
        </div>
        <div className="phone" aria-hidden="true">
          {LINES.map((l, i) => (
            <span key={l.screen}>
              <PhoneScreen name={l.screen} on={on === i} />
            </span>
          ))}
        </div>
      </Frame>
    </Scene>
  );
}

const PhoneScreen = ({ name, on }: { name: AppScreenName; on: boolean }) => (
  <img
    data-on={on}
    src={`/app-dec/${name}-720.webp`}
    width={972}
    height={2084}
    alt=""
    loading="lazy"
    decoding="async"
  />
);
