/** Who A Story is for, on Home: four rows, the same four the waitlist asks about. */
import { Link } from "react-router-dom";
import styled from "styled-components";
import { ArrowIcon } from "../kit/kit";
import { Frame, Statement } from "../kit/kit.styles";
import { color, display, font, media, type } from "../../../styles/theme";

const ROWS = [
  { who: "A parent or grandparent", what: "You set it up. They answer the phone and talk.", to: "/for-families" },
  { who: "Yourself", what: "Your own life, a few minutes at a time.", to: "/your-story" },
  { who: "Someone who has died", what: "The family writes down what each of them remembers, under their own names." },
  { who: "An organization", what: "Schools, libraries, companies and care communities.", to: "/organizations" },
];

const Scene = styled.section`
  --ink: ${color.primary};
  --mark: ${color.accentText};
  background: ${color.ivory};
  padding: clamp(64px, 5.4vw, 96px) 0;
  .grid {
    display: grid;
    grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
    gap: clamp(28px, 6vw, 110px);
    align-items: start;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    border-top: 1px solid ${color.primaryLine};
  }
  li:last-child {
    border-bottom: 1px solid ${color.primaryLine};
  }
  .r {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 20px;
    column-gap: 24px;
    align-items: center;
    padding: clamp(18px, 1.7vw, 28px) 0;
    color: inherit;
    text-decoration: none;
  }
  b {
    display: block;
    font: 600 ${display.sm} / 1.15 ${font.display};
    color: ${color.primary};
  }
  span span {
    display: block;
    margin-top: 6px;
    font: 400 ${type.read} / 1.5 ${font.text};
    color: ${color.body};
  }
  svg {
    width: 20px;
    height: 20px;
    color: ${color.primary};
  }
  a.r:focus-visible {
    outline: 3px solid ${color.primary};
    outline-offset: 2px;
  }
  ${media.hover} {
    a.r:hover b {
      color: ${color.accentText};
    }
  }
  ${media.md} {
    .grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;

export default function WhoItsFor() {
  return (
    <Scene aria-labelledby="who-for-title">
      <Frame className="grid">
        <Statement id="who-for-title" $size="lg">
          Whose story <em>is it?</em>
        </Statement>
        <ul>
          {ROWS.map((r) => {
            const words = (
              <span>
                <b>{r.who}</b>
                <span>{r.what}</span>
              </span>
            );
            return (
              <li key={r.who}>
                {r.to ? (
                  <Link className="r" to={r.to}>
                    {words}
                    <ArrowIcon />
                  </Link>
                ) : (
                  <div className="r">{words}</div>
                )}
              </li>
            );
          })}
        </ul>
      </Frame>
    </Scene>
  );
}
