/**
 * The two people behind A Story, on Home (26 Dec 2026). Every other face on
 * the page is an illustration; these are real. Words are verbatim from
 * their notes on /our-story.
 */
import styled from "styled-components";
import { ArrowIcon } from "../kit/kit";
import { Frame, Statement, TextLink } from "../kit/kit.styles";
import { WHO_HEARS_SHORT } from "../../../lib/hears";
import { color, font, media } from "../../../styles/theme";

const PEOPLE = [
  {
    photo: "/our-story/daniel-320.webp",
    name: "Daniel Hoang Nguyen",
    role: "Co-founder and CEO",
    words:
      "Two of my uncles had strokes within months of each other. I watched men who had carried our family’s history, who knew the names and the reasons and the way we got here, struggle to find words that had always come easily.",
  },
  {
    photo: "/our-story/bao-320.webp",
    name: "Bao Vo",
    role: "Co-founder",
    words:
      "In my family, a story rarely belonged to one person. Someone would start telling it at dinner. Someone else would interrupt, because they remembered it differently.",
  },
];

const Scene = styled.section`
  --ink: ${color.primary};
  --mark: ${color.accentText};
  background: ${color.ivory};
  padding: clamp(64px, 5.4vw, 96px) 0;
  .people {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: clamp(40px, 6vw, 110px);
    margin: clamp(32px, 4vw, 64px) 0 clamp(28px, 3vw, 44px);
  }
  figure {
    margin: 0;
    display: grid;
    grid-template-columns: 104px minmax(0, 1fr);
    gap: 8px 28px;
  }
  img {
    grid-row: 1 / 3;
    width: 104px;
    height: 104px;
    border-radius: 50%;
    object-fit: cover;
  }
  blockquote {
    margin: 0;
    font: 400 clamp(1.25rem, 1.05rem + 0.5vw, 1.6rem) / 1.5 ${font.text};
    color: ${color.body};
    text-wrap: pretty;
  }
  figcaption {
    margin-top: 8px;
    font: 400 16px/1.45 ${font.ui};
    color: ${color.bodyMuted};
  }
  figcaption b {
    display: block;
    font-weight: 600;
    color: ${color.primary};
  }
  .hears {
    margin-top: 28px;
    max-width: 62ch;
    font: 400 18px/1.5 ${font.text};
    color: ${color.body};
  }
  ${media.md} {
    padding: 56px 0;
    .people {
      grid-template-columns: minmax(0, 1fr);
    }
    figure {
      grid-template-columns: 72px minmax(0, 1fr);
      gap: 14px 16px;
      align-items: center;
    }
    img {
      grid-row: 1;
      width: 72px;
      height: 72px;
    }
    figcaption {
      grid-row: 1;
      margin: 0;
    }
    blockquote {
      grid-column: 1 / -1;
    }
  }
`;

export default function WhoWeAre() {
  return (
    <Scene aria-labelledby="who-title">
      <Frame>
        <Statement id="who-title" $size="lg">
          Why we are <em>building it.</em>
        </Statement>
        <div className="people">
          {PEOPLE.map((p) => (
            <figure key={p.name}>
              <img src={p.photo} width={320} height={320} alt={p.name} loading="lazy" decoding="async" />
              <blockquote>{p.words}</blockquote>
              <figcaption>
                <b>{p.name}</b>
                {p.role}
              </figcaption>
            </figure>
          ))}
        </div>
        <TextLink to="/our-story">
          Read our story <ArrowIcon />
        </TextLink>
        <p className="hears">
          {WHO_HEARS_SHORT} <TextLink to="/privacy#legal-short">Privacy, in short</TextLink>
        </p>
      </Frame>
    </Scene>
  );
}
