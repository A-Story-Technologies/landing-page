import Seo from "./ui/Seo";
import {
  LegalLayout,
  PlainSummary,
  TableOfContents,
} from "../pages/site/LegalLayout";
import {
  breadcrumbSchema,
  organizationSchema,
  websiteSchema,
} from "../lib/seo";
import {
  CardView,
  Label,
  HeroSection,
  HeroTitle,
  HeroSub,
  LegalMeta,
  BodySection,
  LegalContent,
  Notice,
  Section,
  SectionNum,
  SectionTitle,
  Paragraph,
  LegalLink,
  Bold,
} from "../pages/site/legalPrimitives";

type SectionData = {
  num: number;
  id: string;
  title: string;
  content: React.ReactNode;
};

const sections: SectionData[] = [
  {
    num: 1,
    id: "s1",
    title: "Agreement to these terms",
    content: (
      <Paragraph>
        These Terms of Service ("Terms") govern your access to and use of our
        website and the A Story app and related services (together, the
        "service"). By accessing or using the service, you agree to these Terms.
        If you do not agree, please do not use the service.
      </Paragraph>
    ),
  },
  {
    num: 2,
    id: "s2",
    title: "Who we are",
    content: (
      <Paragraph>
        The service is provided by A Story Technologies, Inc., a Delaware
        corporation ("A Story," "we," "us"). You can contact us at{" "}
        <LegalLink href="mailto:contact@astoryapp.com">
          contact@astoryapp.com
        </LegalLink>
        .
      </Paragraph>
    ),
  },
  {
    num: 3,
    id: "s3",
    title: "Eligibility",
    content: (
      <Paragraph>
        You must be at least 13 years old and able to enter into a binding
        contract to create an account. By using the
        service, you represent that you meet these requirements.
      </Paragraph>
    ),
  },
  {
    num: 4,
    id: "s4",
    title: "What we provide",
    content: (
      <Paragraph>
        A Story is a memory-keeping service for families: guided conversations
        with A Story, a daily call that rings like a phone call, written
        memories, voice recordings and photographs, a shared family tree,
        questions family send each other, sealed letters, a private archive,
        and the book of a life, which you can read in the app or receive as a
        free PDF by email. Features may change over time; the app shows what is
        available to you.
      </Paragraph>
    ),
  },
  {
    num: 5,
    id: "s5",
    title: "Your account",
    content: (
      <>
        <Paragraph>
          You can make an account with your email address, or sign in with
          Apple. You are responsible for the
          accuracy of the information you provide, for keeping your sign-in
          secure, and for activity that occurs under your account.
        </Paragraph>
        <Paragraph>
          Please notify us promptly at{" "}
          <LegalLink href="mailto:contact@astoryapp.com">
            contact@astoryapp.com
          </LegalLink>{" "}
          if you believe your account or a sharing link has been used without
          your authorization. We can revoke any link at any time.
        </Paragraph>
      </>
    ),
  },
  {
    num: 6,
    id: "s6",
    title: "Your content and ownership",
    content: (
      <Paragraph>
        The storyteller and their family own their memories, recordings,
        transcripts, photographs, and stories ("Your Content").{" "}
        <Bold>
          Setting up A Story for someone, or inviting them, does not give you
          ownership of, or a right of access to, the content they record.
        </Bold>{" "}
        Access is granted by the storyteller and can be withdrawn by them at any
        time, including from the person who invited them. You grant A Story a
        limited, non-exclusive license to use Your Content solely to provide
        the service: to hold conversations, build and host your archive, make
        your book, and support you. We will not sell Your
        Content, show it to advertisers, or use it to train outside
        artificial-intelligence models. The storyteller controls with whom Your
        Content is shared.
      </Paragraph>
    ),
  },
  {
    num: 7,
    id: "s7",
    title: "Consent and accuracy",
    content: (
      <>
        <Paragraph>
          Consent comes from the person speaking. Before recording begins, the
          storyteller is shown what is being captured, who will be able to see
          it, and how to stop, and nothing is recorded until they agree.
          Setting A Story up for them does not consent on their behalf, and
          neither does handing them the phone.
        </Paragraph>
        <Paragraph>
          You confirm that you have the right to share any photographs and
          information you upload, and that anyone else audible in a recording
          you contribute has agreed to it. A Story shapes stories as they are
          told and does not independently verify the factual accuracy of
          personal recollections.
        </Paragraph>
      </>
    ),
  },
  {
    num: 8,
    id: "s8",
    title: "What it costs",
    content: (
      <>
        <Paragraph>
          A Story is free in this version, with no purchases: three guided
          questions a day, unlimited writing, five photos a week, the family
          tree, the free PDF of the book, and five minutes a day of
          conversation with A Story.
          There are no subscriptions, no trial and nothing to buy in the app,
          and we do not ask for a card.
        </Paragraph>
        <Paragraph>
          The five minutes are counted per account and start again each day.
          When they are used, only the conversation with A Story pauses until
          the next day; everything else keeps working.
        </Paragraph>
        <Paragraph>
          If we ever offer something paid, we will tell you before it starts,
          show the price before you agree to anything, and update these Terms
          first. Nothing you have already recorded will be placed behind a
          payment.
        </Paragraph>
      </>
    ),
  },
  {
    num: 9,
    id: "s9",
    title: "Your archive does not expire",
    content: (
      <>
        <Paragraph>
          Your archive does not expire. You keep the ability to read, search,
          add to and export it, and everyone the storyteller has invited keeps
          their access, for as long as we operate the service. We will not
          delete an archive, restrict access to material already recorded, or
          place any of it behind a later payment.
        </Paragraph>
        <Paragraph>
          <Bold>If you started under an earlier offer.</Bold> If you began
          using A Story under different terms, those terms continue to apply
          to your
          archive. We will not close an archive because the offer it was
          created under has ended. Questions about an earlier offer:{" "}
          <LegalLink href="mailto:contact@astoryapp.com">
            contact@astoryapp.com
          </LegalLink>
          .
        </Paragraph>
      </>
    ),
  },
  {
    num: 10,
    id: "s10",
    title: "App store terms",
    content: (
      <>
        <Paragraph>
          If you download A Story from the Apple App Store, these Terms are
          between you and A Story only, not with Apple, and A Story, not Apple,
          is responsible for the app and its content. We grant you a
          non-transferable license to use the app on Apple-branded devices you
          own or control, as the App Store's Usage Rules allow. Apple has no
          obligation to provide maintenance or support for the app. If the app
          fails to meet a warranty that applies to it, you may tell Apple, and
          Apple will refund the purchase price, if any; beyond that, Apple has
          no warranty obligation. A Story, not Apple, is responsible for
          addressing any claims about the app, including product liability,
          failure to meet legal or regulatory requirements, consumer
          protection, and claims that the app infringes someone's intellectual
          property. You confirm that you are not in a country under a U.S.
          embargo and are not on a U.S. government list of prohibited parties.
          Apple and its subsidiaries are third-party beneficiaries of these
          Terms and may enforce them against you.
        </Paragraph>
        <Paragraph>
          You agree to comply with any third-party terms that apply when you
          use the app, including your mobile carrier's.
        </Paragraph>
      </>
    ),
  },
  {
    num: 11,
    id: "s11",
    title: "Family content, reporting and blocking",
    content: (
      <>
        <Paragraph>
          A Story is shared among family, so what you add can be seen by the
          people the storyteller chooses. There is no tolerance for abusive,
          hateful, harassing, sexually explicit or otherwise objectionable
          content, or for abusive users. You may not use A Story to harass or
          threaten anyone, to record someone who has not agreed, to impersonate
          anyone, to add false or harmful claims about a real person, or to
          upload anything illegal or that infringes someone else's rights.
        </Paragraph>
        <Paragraph>
          A memory, photo or detail that someone else added can be reported from
          the app,
          and any person can be blocked, so that they can no longer reach you
          through A Story. We review reports within 24 hours, and we may remove
          content and suspend or close the account of anyone who breaks these
          rules.
        </Paragraph>
      </>
    ),
  },
  {
    num: 12,
    id: "s12",
    title: "Conversations, calls and AI",
    content: (
      <>
        <Paragraph>
          A Story's conversations, transcripts, summaries and retellings are
          made with artificial intelligence. They can mishear, misremember or
          get a name, place or date wrong, so A Story shows you what it wrote
          before it is kept, and you can change or remove it at any time. AI
          output is not professional, medical, legal or financial advice.
        </Paragraph>
        <Paragraph>
          The daily call rings at the time you choose and can be turned off at
          any time. A Story is not a telephone service and cannot be used to
          call emergency services.
        </Paragraph>
      </>
    ),
  },
  {
    num: 13,
    id: "s13",
    title: "Letters",
    content: (
      <Paragraph>
        A sealed letter is opened only by the person it is written for. If you
        do not open A Story for six months, your sealed letters pass to the
        trusted person you named, or, if you named nobody, to the closest
        relative with an account in your family, as the Privacy Policy
        describes. By writing a letter, you ask us to do this. You can change
        your trusted person or delete a letter at any time before then.
      </Paragraph>
    ),
  },
  {
    num: 14,
    id: "s14",
    title: "Acceptable use",
    content: (
      <Paragraph>
        You agree not to misuse the service, for example by attempting to
        disrupt or interfere with it, accessing it unlawfully or without
        authorization, reading another family's archive, reverse-engineering
        it except where the law allows, or using automated means to collect
        anything from it.
      </Paragraph>
    ),
  },
  {
    num: 15,
    id: "s15",
    title: "Ending your account",
    content: (
      <Paragraph>
        You can stop using A Story at any time, and delete your account in the
        app (tap your picture at the top of Home, then Delete account) or by
        writing to us; the
        Privacy Policy says what is deleted and when. Ask for an export first
        if you want a copy. We may suspend or close an account that breaks
        these Terms, after telling you why where we can, and if we ever close
        the service itself we will give you at least 90 days' notice and a
        way to download everything your family recorded.
      </Paragraph>
    ),
  },
  {
    num: 16,
    id: "s16",
    title: "Our intellectual property",
    content: (
      <Paragraph>
        The A Story name, logo, app, website, and our editorial and production
        materials are owned by A Story Technologies, Inc. and are protected by
        intellectual-property laws. You may not use them without our prior
        written permission. Nothing in these Terms affects your ownership of
        Your Content.
      </Paragraph>
    ),
  },
  {
    num: 17,
    id: "s17",
    title: "Third-party services",
    content: (
      <Paragraph>
        We rely on third parties to operate the service, for example hosting,
        artificial-intelligence and email providers; the Privacy Policy names
        them. We are not responsible for the
        acts or omissions of these third parties, and their services may be
        subject to their own terms.
      </Paragraph>
    ),
  },
  {
    num: 18,
    id: "s18",
    title: "Disclaimers",
    content: (
      <Paragraph>
        The service is provided on an "as is" and "as available" basis. To the
        maximum extent permitted by law, we disclaim all warranties not
        expressly stated in these Terms, including implied warranties of
        merchantability, fitness for a particular purpose, and non-infringement.
        We do not warrant that the service will be uninterrupted, error-free, or
        completely secure.
      </Paragraph>
    ),
  },
  {
    num: 19,
    id: "s19",
    title: "Limitation of liability",
    content: (
      <>
        <Paragraph>
          To the maximum extent permitted by law, A Story will not be liable for
          any indirect, incidental, special, consequential, or punitive damages,
          or for any loss of data, even where we have been advised of the
          possibility of such damages. To the maximum extent permitted by law, A
          Story's total liability for all claims arising out of or relating to
          the service will not exceed the greater of (a) the total amount you
          paid to A Story in the twelve months before the event giving rise to
          the claim, or (b) one hundred U.S. dollars (US $100).
        </Paragraph>
        <Paragraph>
          Because the recordings and stories you entrust to us are
          irreplaceable, we encourage you to keep your own copies of any content
          that is important to you.
        </Paragraph>
      </>
    ),
  },
  {
    num: 20,
    id: "s20",
    title: "Indemnification",
    content: (
      <Paragraph>
        You agree to indemnify and hold harmless A Story and its officers,
        employees, and agents from any claims, damages, and expenses, including
        reasonable legal fees, arising out of your breach of these Terms, your
        misuse of the service, or Your Content.
      </Paragraph>
    ),
  },
  {
    num: 21,
    id: "s21",
    title: "Governing law",
    content: (
      <Paragraph>
        These Terms are governed by the laws of the State of Delaware, without
        regard to its conflict-of-laws principles. Subject to the Dispute
        Resolution section below, any claims not subject to arbitration will be
        brought exclusively in the state or federal courts located in Delaware,
        and you consent to the jurisdiction of those courts.
      </Paragraph>
    ),
  },
  {
    num: 22,
    id: "s22",
    title: "Dispute resolution and arbitration",
    content: (
      <>
        <Paragraph>
          Please read this section carefully, as it affects your legal rights.
        </Paragraph>
        <Paragraph>
          Before bringing a formal claim, you agree to first contact us at{" "}
          <LegalLink href="mailto:contact@astoryapp.com">
            contact@astoryapp.com
          </LegalLink>{" "}
          and attempt to resolve the dispute informally; if we cannot resolve it
          within 60 days, either party may proceed as set out below.
        </Paragraph>
        <Paragraph>
          Except for the exceptions noted here, any dispute arising out of or
          relating to these Terms or the service will be resolved by binding
          individual arbitration administered by the American Arbitration
          Association under its Consumer Arbitration Rules, rather than in
          court. Either party may instead bring an individual claim in
          small-claims court, and either party may seek injunctive relief to
          protect its intellectual property.
        </Paragraph>
        <Paragraph>
          All disputes will be conducted only on an individual basis, and not as
          a class, consolidated, or representative action. You may opt out of
          arbitration within 30 days of first accepting these Terms by emailing{" "}
          <LegalLink href="mailto:contact@astoryapp.com">
            contact@astoryapp.com
          </LegalLink>{" "}
          with your name and a statement that you wish to opt out; if you opt
          out, disputes will be resolved in the courts identified in the
          Governing Law section.
        </Paragraph>
      </>
    ),
  },
  {
    num: 23,
    id: "s23",
    title: "Changes to these terms",
    content: (
      <Paragraph>
        We may update these Terms from time to time. When we do, we will post
        the revised version here with a new "Last updated" date, and we will
        tell you about material changes by email or in the app before they take
        effect. Your continued use of the service after changes take effect
        means you accept the updated Terms.
      </Paragraph>
    ),
  },
  {
    num: 24,
    id: "s24",
    title: "Contact us",
    content: (
      <Paragraph>
        If you have any questions about these Terms, please email us at{" "}
        <LegalLink href="mailto:contact@astoryapp.com">
          contact@astoryapp.com
        </LegalLink>
        . We respond to every message.
      </Paragraph>
    ),
  },
];

const Terms = () => {
  return (
    <>
      <Seo
        title="Terms of service - A Story"
        description="The terms that govern use of A Story, written to be read rather than skipped."
        path="/terms"
        image="/og/terms.jpg"
        schema={[
          organizationSchema(),
          websiteSchema(),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Terms of service", path: "/terms" },
          ]),
        ]}
      />
      <HeroSection>
        <CardView>
          <Label>Legal</Label>
          <HeroTitle>Terms of Service</HeroTitle>
          <HeroSub>The agreement between you and A Story.</HeroSub>
          <LegalMeta>
            Last updated: December 25, 2026 &middot; A Story Technologies, Inc.
          </LegalMeta>
        </CardView>
      </HeroSection>

      <BodySection>
        <CardView>
          <LegalContent>
            <Notice>
              Please read these Terms carefully before using A Story. By
              accessing or using the service, you agree to be bound by them. If
              you do not agree, please do not use the service.
            </Notice>

            <PlainSummary
              intro="Often one person sets A Story up and another tells the stories. That split is the reason several of these clauses exist, so here is the plain version first."
              points={[
                {
                  label: "It’s free in this version.",
                  text: "No purchases and no subscriptions. Writing has no limit. There are three guided questions and five minutes of conversation a day, and five photos a week.",
                },
                {
                  label: "Setting it up does not make it yours.",
                  text: "The person telling the stories owns them and controls access, including whether the person who set it up ever sees them.",
                },
                {
                  label: "Your archive does not expire.",
                  text: "Nothing you recorded is deleted or locked behind a payment.",
                },
                {
                  label: "AI can get things wrong.",
                  text: "You see what A Story wrote before it is kept, and you can change it.",
                },
                {
                  label: "Everybody recorded gets a say.",
                  text: "We need consent from the person speaking, not just from whoever set it up.",
                },
                {
                  label: "Use it for your own family.",
                  text: "Do not record people who have not agreed, and do not use A Story to break the law.",
                },
                {
                  label: "Disputes go to arbitration.",
                  text: "Under Delaware law, individually - with a small-claims and an opt-out route, both spelled out below.",
                },
              ]}
              caveat="This summary is here to be read, not to be relied on. Where it and the terms below differ, the terms govern."
            />

            <LegalLayout>
              <TableOfContents sections={sections} />
              <div>
                {sections.map((s) => (
                  <Section key={s.id} id={s.id}>
                    <SectionNum>{s.num}</SectionNum>
                    <SectionTitle>{s.title}</SectionTitle>
                    {s.content}
                  </Section>
                ))}
              </div>
            </LegalLayout>
          </LegalContent>
        </CardView>
      </BodySection>
    </>
  );
};

export default Terms;
