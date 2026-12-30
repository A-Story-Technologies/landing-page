/**
 * /still-time: one quiet page for someone who shared a memory at a service
 * and is thinking of their own family. Nothing links here and it is kept out
 * of search. A link from any memorial page needs that funeral home's written
 * yes first. It names no family and no
 * funeral home, and it asks for nothing before it has given something.
 */
import styled from "styled-components";
import Seo from "../../components/ui/Seo";
import WaitlistForm from "./kit/WaitlistForm";
import { Chapter, Frame } from "./kit/kit.styles";
import { display, font, media, space, type } from "../../styles/theme";

const Page = styled(Chapter)`
  .column {
    max-width: 760px;
  }
  h1 {
    margin: 0;
    font: 600 ${display.lg} / 1.04 ${font.display};
    letter-spacing: -0.015em;
    color: var(--ink);
    text-wrap: balance;
  }
  p {
    margin: ${space.lg} 0 0;
    max-width: 54ch;
    font: 400 ${type.lead} / 1.5 ${font.text};
    color: var(--text);
    text-wrap: pretty;
  }
  h2 {
    margin: 0;
    font: 600 ${display.md} / 1.12 ${font.display};
    color: var(--ink);
    text-wrap: balance;
  }
  ul {
    margin: ${space.lg} 0 0;
    padding: 0;
    list-style: none;
  }
  li {
    padding: ${space.md} 0;
    border-top: 1px solid var(--line);
    font: italic 500 ${display.sm} / 1.3 ${font.display};
    color: var(--ink);
  }
  li:last-child {
    border-bottom: 1px solid var(--line);
  }
  .form {
    margin-top: ${space.xl};
  }
  ${media.sm} {
    h1 {
      font-size: clamp(2.25rem, 9.4vw, 2.75rem);
    }
  }
`;

export default function StillTime() {
  return (
    <>
      <Seo
        title="The stories you still have time to ask for - A Story"
        path="/still-time"
        description="Three questions to ask someone in your own family, and a way to keep the answers."
        noindex
      />
      <Page $ground="cloth" $tight aria-labelledby="page-title">
        <Frame>
          <div className="column">
            <h1 id="page-title">The stories you still have time to ask for.</h1>
            <p>
              You shared a memory of someone. Perhaps it brought another person to mind: a parent, an aunt, an old
              friend you can still sit down with.
            </p>
          </div>
        </Frame>
      </Page>
      <Page $ground="ivory" $tight aria-labelledby="ask-title">
        <Frame>
          <div className="column">
            <h2 id="ask-title">Three questions to begin with.</h2>
            <ul>
              <li>What did your kitchen smell like when you were small?</li>
              <li>Who taught you something you still do?</li>
              <li>What is a day you would happily live again?</li>
            </ul>
            <p>Ask one the next time you are together, and let them wander. You don’t need us for that.</p>
          </div>
        </Frame>
      </Page>
      <Page $ground="paper" $tight aria-labelledby="keep-title">
        <Frame>
          <div className="column">
            <h2 id="keep-title">If you would like help keeping the answers.</h2>
            <p>
              A Story is an app that calls someone you love, asks about their life, and keeps what they say in a private
              book your family can add to. It is coming soon to the App Store. Leave your name only if you would like us
              to write when it is ready.
            </p>
            <div className="form">
              <WaitlistForm source="memorial-guest" heading="h3" />
            </div>
          </div>
        </Frame>
      </Page>
    </>
  );
}
