import styled from "styled-components";
import { color, display, font, media, radius, shadow, space, type } from "../../../styles/theme";
import { Form } from "./form.styles";

/** A leaf of paper on whatever ground it lies on. */
export const Sheet = styled.div`
  width: 100%;
  max-width: 580px;
  padding: clamp(24px, 2.6vw, 40px);
  border-radius: ${radius.lg};
  background: ${color.paper};
  color: ${color.body};
  box-shadow: ${shadow.lie};
  --ring: ${color.chocolate};
  --ink: ${color.primary};
  --focus: ${color.chocolate};

  ${Form} {
    gap: 22px;
  }
  ${Form} .field > span,
  ${Form} legend {
    justify-content: flex-start;
    gap: 8px;
    font: 600 ${type.ui} / 1.35 ${font.ui};
    letter-spacing: 0;
    text-transform: none;
    color: ${color.primary};
  }
  ${Form} .field > span small,
  ${Form} legend small {
    font-weight: 400;
    letter-spacing: 0;
    color: ${color.bodyMuted};
  }
  ${Form} .field {
    align-content: start;
  }
  .ticks {
    display: grid;
    gap: 4px;
  }
  .tick {
    display: grid;
    grid-template-columns: 24px minmax(0, 1fr);
    gap: 14px;
    align-items: start;
    min-height: 44px;
    padding: 9px 0;
    cursor: pointer;
    font: 400 18px/1.4 ${font.text};
    color: ${color.body};
  }
  ${Form} .tick input {
    width: 24px;
    height: 24px;
    min-height: 24px;
    margin: 1px 0 0;
    padding: 0;
    border: revert;
    accent-color: ${color.primary};
    cursor: pointer;
  }
  ${Form} .tick input:focus-visible {
    outline: 3px solid ${color.goldDeep};
    outline-offset: 2px;
    box-shadow: none;
  }
  ${Form} .error {
    margin: 0;
    font-size: 16px;
  }
  .go {
    justify-self: stretch;
    justify-content: center;
  }
  .fine {
    margin: 0;
    font: 400 ${type.note} / 1.55 ${font.ui};
    color: ${color.bodyMuted};
  }
  .fine a,
  .done a {
    color: ${color.primary};
    text-underline-offset: 3px;
  }
  .done h2,
  .done h3 {
    margin: 0;
    outline: none;
    font: 600 ${display.md} / 1.1 ${font.display};
    color: ${color.primary};
    overflow-wrap: anywhere;
  }
  .done p {
    margin: ${space.sm} 0 0;
    font: 400 ${type.read} / 1.5 ${font.text};
    color: ${color.body};
  }
  .done b {
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  ${media.sm} {
    padding: 24px 20px;
    ${Form} .two {
      gap: 22px;
    }
  }
`;
