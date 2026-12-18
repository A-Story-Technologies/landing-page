/**
 * /pricing - one honest screen (December 2026).
 *
 * The iPhone app going to the App Store has no purchases: every account gets
 * the whole of A Story free. The plans, prices and printed editions that
 * lived on this page contradicted that build and its store description, so
 * the page now says only what the store says (phone-app
 * docs/APP-STORE-TEXT.md, "FREE", "A BOOK OF HER LIFE" and "THE FAMILY ADDS
 * THEIR SIDE"). The address stays so old links still answer; the page is
 * out of the bar and the footer (lib/nav.ts). The previous page is in git
 * history (Pricing.tsx before this commit).
 */
import EditorialSeo from "../../components/ui/EditorialSeo";
import { START_HREF, START_LABEL } from "../../lib/app";
import { FREE_LINE } from "../../lib/pricing";
import { ArrowIcon, PageOpening } from "./kit/kit";
import { PrimaryAnchor, TextAnchor, TextLink } from "./kit/kit.styles";

export default function Pricing() {
  return (
    <>
      <EditorialSeo
        title="A Story is free in this version"
        path="/pricing"
        description={FREE_LINE}
      />
      <PageOpening
        variant="wide"
        ground="ivory"
        eyebrow="Free"
        title={
          <>
            A Story is free in <em>this version.</em>
          </>
        }
        lead={
          <>
            {FREE_LINE} Invite siblings, cousins and grandchildren, free.
          </>
        }
        actions={
          <>
            <PrimaryAnchor href={START_HREF}>
              {START_LABEL} <ArrowIcon />
            </PrimaryAnchor>
            <TextLink to="/questions">Questions &amp; answers</TextLink>
          </>
        }
        note={
          <>
            Questions:{" "}
            <TextAnchor href="mailto:contact@astoryapp.com">
              contact@astoryapp.com
            </TextAnchor>
          </>
        }
      />
    </>
  );
}
