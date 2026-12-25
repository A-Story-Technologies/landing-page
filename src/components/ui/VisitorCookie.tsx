/**
 * Asking about the site's one cookie (lib/visitorCookie.ts), and changing
 * your mind about it.
 *
 * The two answers are the same button, in the same size: a "no" that is
 * harder to find is not a question. The prompt waits at the foot of the
 * window without stopping anyone reading. On a phone it rises above the
 * sticky start button (kit/StickyStart.tsx) while that is showing. It comes
 * first in the page's tab order, so a keyboard reaches it at once.
 */
import { useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";
import styled from "styled-components";
import { SecondaryButton } from "../../pages/site/kit/kit.styles";
import { color, font, media, motion, radius, shadow, space, type } from "../../styles/theme";
import { analyticsEnabled, pagePattern } from "../../lib/analytics";
import { chooseCookie, cookieChoice, onCookieChoice, type CookieChoice } from "../../lib/visitorCookie";

const useCookieChoice = () => useSyncExternalStore(onCookieChoice, cookieChoice);

const Choices = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.sm};
`;
const Choice = styled(SecondaryButton)`
  flex: 1 1 auto;
  min-height: 44px;
  padding: 0 ${space.md};
  white-space: nowrap;
`;

const Card = styled.section`
  position: fixed;
  /* Over the sticky start bar (90), under the header and its menu (100). */
  z-index: 95;
  /* On the right: an opening's words and button are on the left. */
  right: ${space.lg};
  bottom: ${space.lg};
  width: min(400px, calc(100vw - 2 * ${space.md}));
  display: grid;
  gap: ${space.sm};
  padding: ${space.md};
  background: ${color.paperPure};
  border: 1px solid ${color.primaryLineStrong};
  border-radius: ${radius.md};
  box-shadow: ${shadow.md};
  p {
    margin: 0;
    font: 400 ${type.label} / 1.5 ${font.ui};
    color: ${color.body};
  }
  button {
    flex: 1 1 0;
    padding: 0 ${space.sm};
  }
  a {
    color: inherit;
    text-underline-offset: 3px;
  }
  ${media.md} {
    right: ${space.md};
    /* 77px is the start bar at its tallest (home). */
    bottom: calc(77px + ${space.sm} + env(safe-area-inset-bottom, 0px));
    transition: bottom ${motion.move};
    body:not(:has([data-sticky-start][data-shown="true"])) & {
      bottom: calc(${space.md} + env(safe-area-inset-bottom, 0px));
    }
  }
  ${media.motion} {
    transition: none;
  }
`;

export function CookiePrompt() {
  const { pathname } = useLocation();
  const choice = useCookieChoice();
  if (!analyticsEnabled() || choice !== "unasked" || !pagePattern(pathname))
    return null;
  return (
    <Card aria-label="A question about one cookie">
      <p>
        May we keep <a href="/privacy/#s17">one small cookie</a>, so we can
        tell if you’ve visited before?
      </p>
      <Choices>
        <Choice type="button" onClick={() => chooseCookie(true)}>
          Yes, that’s fine
        </Choice>
        <Choice type="button" onClick={() => chooseCookie(false)}>
          No, thanks
        </Choice>
      </Choices>
    </Card>
  );
}

const Setting = styled.div`
  margin-bottom: 18px;
  p {
    margin-bottom: ${space.sm};
    font: 600 ${type.note} / 1.5 ${font.ui};
  }
  ${Choice} {
    flex-grow: 0;
  }
`;

const NOW: Record<CookieChoice, string> = {
  unasked: "You haven’t chosen yet, so there is no cookie.",
  yes: "You said yes, so the cookie is on.",
  no: "You said no, so there is no cookie.",
  "browser-says-no":
    "Your browser asks sites not to track you, so there is no cookie and we won’t ask.",
};

/** The same choice, on the privacy page, where it can be changed. */
export function CookieSetting() {
  const choice = useCookieChoice();
  return (
    <Setting>
      <p role="status">{NOW[choice]}</p>
      {choice !== "browser-says-no" && (
        <Choices>
          {choice !== "yes" && (
            <Choice type="button" onClick={() => chooseCookie(true)}>
              Allow the cookie
            </Choice>
          )}
          {choice !== "no" && (
            <Choice type="button" onClick={() => chooseCookie(false)}>
              {choice === "yes" ? "Remove the cookie" : "No cookie"}
            </Choice>
          )}
        </Choices>
      )}
    </Setting>
  );
}
