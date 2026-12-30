/**
 * How it works, in six steps, each beside the real screen it happens on
 * (public/app-dec/SOURCES.md; never a drawn phone). On a phone they are
 * slides to swipe. Facts: phone-app docs/APP-STORE-TEXT.md and
 * lib/scheduledCall.js (a real call on an iPhone; "not today" rings again
 * tomorrow).
 */
import styled from "styled-components";
import AppScreen, { type AppScreenName } from "../kit/AppScreen";
import { Chapter, Frame, Statement } from "../kit/kit.styles";
import { color, font, media, type } from "../../../styles/theme";

const STEPS: { screen: AppScreenName; line: string; detail: string }[] = [
  {
    screen: "home",
    line: "Choose the hour.",
    detail: "Your parent installs A Story on their iPhone, and you pick the time of the daily call. We help you set it up.",
  },
  {
    screen: "call",
    line: "Their phone rings.",
    detail: "It rings like any call. They answer, or say not today and A Story calls again tomorrow.",
  },
  {
    screen: "talk",
    line: "They talk.",
    detail: "Out loud, one question at a time, five minutes a day. The family can talk too: here Jamie is asked about Rose.",
  },
  {
    screen: "memory",
    line: "It becomes a memory.",
    detail: "Their voice, every word written down, and the photograph, kept together.",
  },
  {
    screen: "family",
    line: "The family adds theirs.",
    detail: "Each person adds what they remember under their own name. The original stays as it was.",
  },
  {
    screen: "book",
    line: "It becomes a book.",
    detail: "Read it in the app, or have the whole book emailed to you as a free PDF.",
  },
];

const Section = styled(Chapter)`
  ol {
    counter-reset: step;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: clamp(48px, 5vw, 88px) clamp(28px, 4vw, 72px);
    margin: clamp(32px, 4vw, 60px) 0 0;
    padding: 0;
    list-style: none;
  }
  li {
    counter-increment: step;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 26px;
  }
  .words {
    padding-top: 18px;
    border-top: 1px solid ${color.primaryLine};
    flex: 1;
  }
  h3 {
    font: 600 clamp(1.6rem, 1.2rem + 0.9vw, 2.1rem) / 1.15 ${font.display};
    color: ${color.primary};
  }
  h3::before {
    content: counter(step) "  ";
    white-space: pre;
    font-variant-numeric: lining-nums;
    color: ${color.accentText};
  }
  .words p {
    margin-top: 8px;
    max-width: 36ch;
    font: 400 ${type.read} / 1.5 ${font.text};
    color: ${color.body};
  }
  img {
    display: block;
    width: min(100%, 270px);
    height: auto;
    filter: drop-shadow(0 26px 30px rgba(42, 31, 24, 0.26));
  }
  .src {
    margin-top: clamp(32px, 3vw, 48px);
    font: 400 ${type.note} / 1.5 ${font.ui};
    color: ${color.bodyMuted};
  }
  ${media.md} {
    ol {
      display: flex;
      gap: 20px;
      margin-inline: calc(var(--page-gutter, 20px) * -1);
      padding: 0 var(--page-gutter, 20px) 30px;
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
      scroll-snap-align: start;
      gap: 20px;
    }
    .src {
      margin-top: 8px;
    }
  }
`;

export default function SetupSteps() {
  return (
    <Section id="setup" $ground="ivory" $tight aria-labelledby="setup-title">
      <Frame>
        <Statement id="setup-title" $size="lg">
          From the first ring <em>to the book.</em>
        </Statement>
        <ol tabIndex={0} aria-label="How A Story works, in six steps">
          {STEPS.map((s, i) => (
            <li key={s.screen} data-step={i + 1}>
              <div className="words">
                <h3>{s.line}</h3>
                <p>{s.detail}</p>
              </div>
              <AppScreen name={s.screen} sizes="270px" />
            </li>
          ))}
        </ol>
        <p className="src">Screens from the A Story app. The Millers are a sample family.</p>
      </Frame>
    </Section>
  );
}
