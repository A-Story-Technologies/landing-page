/** The last two things on Home: who hears it, then the waitlist itself. */
import styled from "styled-components";
import { AVAILABLE_LINE } from "../../../lib/app";
import WaitlistForm from "../kit/WaitlistForm";
import { Chapter, Frame, Statement, TextAnchor } from "../kit/kit.styles";
import { color, font, media, space, type } from "../../../styles/theme";

const POINTS = [
  ["Only your family hears it.", "Nobody at A Story listens, unless you ask us to help or someone reports something."],
  ["The storyteller decides.", "They choose who can read and hear each memory, and can stop at any time."],
  ["We never sell your data.", "Not the stories, and not your details. The AI is OpenAI’s, and it does not train on them."],
] as const;

const Private = styled.section`
  --ink: ${color.primary};
  --mark: ${color.accentText};
  background: ${color.ivory};
  padding: clamp(64px, 5.4vw, 96px) 0;
  dl {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: ${space.lg} clamp(28px, 4vw, 72px);
    margin: clamp(28px, 3vw, 52px) 0 ${space.lg};
  }
  dl > div {
    padding-top: 18px;
    border-top: 1px solid ${color.primaryLine};
  }
  dt {
    font: 600 1.6rem/1.2 ${font.display};
    color: ${color.primary};
  }
  dd {
    margin: 8px 0 0;
    font: 400 ${type.read} / 1.5 ${font.text};
    color: ${color.body};
    text-wrap: pretty;
  }
  ${media.md} {
    dl {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;

const Join = styled(Chapter)`
  .row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 580px);
    gap: clamp(32px, 6vw, 120px);
    align-items: start;
  }
  .line {
    margin-top: ${space.md};
    max-width: 34ch;
    font: 400 ${type.lead} / 1.45 ${font.text};
    color: var(--text);
  }
  ${media.lg} {
    .row {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;

export default function PrivacyAndJoin() {
  return (
    <>
      <Private aria-labelledby="private-title">
        <Frame>
          <Statement id="private-title" $size="lg">
            Private, <em>by default.</em>
          </Statement>
          <dl>
            {POINTS.map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
          <TextAnchor href="/privacy/#legal-short">Privacy, in short</TextAnchor>
        </Frame>
      </Private>
      <Join $ground="cloth" $tight id="join" aria-labelledby="invitation-title">
        <Frame className="row">
          <div>
            <Statement id="invitation-title" $size="lg">
              Join the <em>waitlist.</em>
            </Statement>
            <p className="line">{AVAILABLE_LINE} We will write to you when it is ready.</p>
          </div>
          <WaitlistForm source="home" heading="h3" />
        </Frame>
      </Join>
    </>
  );
}
