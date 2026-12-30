/**
 * /pricing: planned prices, and nothing on sale (30 December 2026).
 *
 * The four figures are the ones the full site carried on 29 December 2026
 * (branch website-full-launch, src/lib/pricing.ts, still in lib/pricing.ts).
 * No buttons to buy, and no list of what each plan would include: none of it
 * can be bought or shown yet. The first version of the app is planned to have
 * no purchases, and the page says so first.
 */
import styled from "styled-components";
import EditorialSeo from "../../components/ui/EditorialSeo";
import { START_HREF, START_LABEL } from "../../lib/app";
import { COST_LINE, PLANS } from "../../lib/pricing";
import { ArrowIcon, PageOpening } from "./kit/kit";
import { Chapter, Frame, PrimaryLink, TextLink } from "./kit/kit.styles";
import { display, font, media, space, type } from "../../styles/theme";

const plan = (id: (typeof PLANS)[number]["id"]) => PLANS.find((p) => p.id === id)!;
const ROWS = [
  { name: "Individual", who: "One storyteller", price: plan("individual").price, per: "a year" },
  { name: "Family", who: "Up to three storytellers", price: plan("family").price, per: "a year" },
  { name: "Express", who: "Thirty days, for a visit", price: plan("express").price, per: "one time" },
  { name: "Monthly", who: "One storyteller, month by month", price: "$19.99", per: "a month" },
];

const Planned = styled(Chapter)`
  .column {
    max-width: 860px;
  }
  h2 {
    margin: 0 0 ${space.lg};
    font: 600 ${display.md} / 1.1 ${font.display};
    color: var(--ink);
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
  }
  li:last-child {
    border-bottom: 1px solid var(--line);
  }
  b {
    display: block;
    font: 600 ${display.sm} / 1.2 ${font.display};
    color: var(--ink);
  }
  li span {
    font: 400 ${type.read} / 1.5 ${font.text};
    color: var(--text);
  }
  .price {
    text-align: right;
  }
  .after {
    margin: ${space.lg} 0 0;
    max-width: 60ch;
    font: 400 ${type.read} / 1.55 ${font.text};
    color: var(--text);
    text-wrap: pretty;
  }
  ${media.sm} {
    li {
      column-gap: ${space.md};
    }
  }
`;

export default function Pricing() {
  return (
    <>
      <EditorialSeo
        title="Planned prices - A Story"
        path="/pricing"
        description="Planned prices for A Story. Nothing is on sale yet. A Story is coming soon to the App Store."
      />
      <PageOpening
        variant="wide"
        ground="ivory"
        title={
          <>
            Planned prices. <em>Nothing is on sale yet.</em>
          </>
        }
        lead={COST_LINE.replace("Nothing is on sale yet. ", "")}
        actions={
          <>
            <PrimaryLink to={START_HREF}>
              {START_LABEL} <ArrowIcon />
            </PrimaryLink>
            <TextLink to="/questions">Questions &amp; answers</TextLink>
          </>
        }
      />
      <Planned $ground="paper" $tight aria-labelledby="planned-title">
        <Frame>
          <div className="column">
            <h2 id="planned-title">What we plan to charge later</h2>
            <ul>
              {ROWS.map((r) => (
                <li key={r.name}>
                  <span>
                    <b>{r.name}</b>
                    {r.who}
                  </span>
                  <span className="price">
                    <b>{r.price}</b>
                    {r.per}
                  </span>
                </li>
              ))}
            </ul>
            <p className="after">
              In US dollars. These may change before anything is sold, and we will say what each plan includes when it
              can be bought. Joining the waitlist costs nothing and commits you to nothing.
            </p>
          </div>
        </Frame>
      </Planned>
    </>
  );
}
