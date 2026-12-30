/**
 * /waitlist: where every "Join the waitlist" goes (30 Dec 2026). The form,
 * the app beside it, and the three doors for people who are already in.
 * /get-the-app, the invite page it replaces, sends people here.
 */
import styled from "styled-components";
import EditorialSeo from "../../components/ui/EditorialSeo";
import { AVAILABLE_LINE } from "../../lib/app";
import { SIGN_IN } from "../../lib/nav";
import AppScreen from "./kit/AppScreen";
import WaitlistForm from "./kit/WaitlistForm";
import { Chapter, Frame, TextAnchor, TextLink } from "./kit/kit.styles";
import { display, font, media, space, type } from "../../styles/theme";

const Opening = styled(Chapter)`
  padding: calc(clamp(40px, 5vw, 96px) * var(--sy)) 0 calc(clamp(56px, 6vw, 120px) * var(--sy));
  .row {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
    gap: clamp(${space.xl}, 6vw, 128px);
    align-items: center;
  }
  h1 {
    margin: 0;
    font: 600 ${display.lg} / 1.02 ${font.display};
    letter-spacing: -0.015em;
    color: var(--ink);
    text-wrap: balance;
  }
  h1 em {
    font-style: normal;
    color: var(--mark);
  }
  .lead {
    margin: ${space.md} 0 clamp(${space.lg}, 2.6vw, ${space.xxl});
    max-width: 44ch;
    font: 400 ${type.lead} / 1.45 ${font.text};
    color: var(--text);
    text-wrap: pretty;
  }
  .device {
    display: block;
    width: min(100%, 340px);
    height: auto;
    margin-inline: auto;
  }
  ${media.md} {
    padding-top: calc(28px * var(--sy));
    .row {
      grid-template-columns: minmax(0, 1fr);
      gap: ${space.xxl};
    }
    h1 {
      font-size: clamp(2.25rem, 9vw, 2.75rem);
    }
    .lead {
      font-size: 18px;
      margin-top: ${space.sm};
    }
    .device {
      width: min(100%, 260px);
    }
  }
`;

const Already = styled(Chapter)`
  h2 {
    margin: 0 0 ${space.lg};
    font: 600 ${display.md} / 1.1 ${font.display};
    color: var(--ink);
    text-wrap: balance;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 4px ${space.xl};
    align-items: baseline;
    padding: ${space.md} 0;
    border-top: 1px solid var(--line);
    font: 400 ${type.read} / 1.5 ${font.text};
    color: var(--text);
  }
  li:last-child {
    border-bottom: 1px solid var(--line);
  }
  ${media.sm} {
    li {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;

export default function Waitlist() {
  return (
    <>
      <EditorialSeo
        title="Join the waitlist - A Story"
        path="/waitlist"
        description="A Story is coming soon to the App Store. Join the waitlist and we will write to you when it is ready."
      />
      <Opening $ground="cloth" aria-labelledby="page-title">
        <Frame className="row">
          <div>
            <h1 id="page-title">
              Join the <em>waitlist.</em>
            </h1>
            <p className="lead">{AVAILABLE_LINE} Leave your name, and we will write to you when it is ready.</p>
            <WaitlistForm source="waitlist" />
          </div>
          <AppScreen name="call" className="device" sizes="340px" priority />
        </Frame>
      </Opening>
      <Already $ground="ivory" $tight aria-labelledby="already-title">
        <Frame>
          <h2 id="already-title">Already with us?</h2>
          <ul>
            <li>
              <span>Your family sent you a code or a link.</span>
              <TextLink to="/join">Open your invitation</TextLink>
            </li>
            <li>
              <span>You have an A Story account.</span>
              <TextAnchor href={SIGN_IN.to}>{SIGN_IN.label}</TextAnchor>
            </li>
            <li>
              <span>Someone asked you to tell your story.</span>
              <TextLink to="/how-it-works#being-asked">What to expect</TextLink>
            </li>
            <li>
              <span>You joined the waitlist and want to leave it.</span>
              <TextLink to="/waitlist/leave">Take me off the list</TextLink>
            </li>
          </ul>
        </Frame>
      </Already>
    </>
  );
}
