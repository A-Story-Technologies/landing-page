import { COST_LINE } from "../../lib/pricing";
import { CHAPTER_COUNT, QUESTION_COUNT } from "../../lib/product";
import { WHO_HEARS, WHO_OWNS } from "../../lib/hears";

/** Round 3 fix 1: each answer on /questions has its own address, made from
    its question ("What if a question feels too personal?" →
    #what-if-a-question-feels-too-personal). Questions.tsx opens it. */
export const faqAnchor = (q: string) =>
  q
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** The storyteller's answer: decline a question, pause, change the subject. */
export const DECLINE_HREF = "/questions#what-if-a-question-feels-too-personal";
/*
 * Group B round 2 (chief log B3.4): the first group is for the relative who
 * was invited and the parent who is being asked. It reuses two existing
 * answers (moved here, not copied, so the FAQ schema lists each question
 * once) and adds two, each from a cited source:
 * - "Do I need an account to add something?": home/EveryVoice.tsx:532.
 * - "Will it ring on another phone or tablet?": Reserve.tsx:807, and nothing
 *   more about iPads or Android (flag F-r1-3).
 * The AI-guided interviewer answer leads the first general group.
 * The title doubles as the topic pill on /questions, so it stays short enough
 * to fit the pill row at 390 px (review fix: the full sentence ran past the
 * scroller and under its end fade).
 */
export const groups = [
  {
    title: "Invited, or being asked",
    items: [
      {
        q: "Who can see our stories?",
        a: "Your archive is private by default. The storyteller decides who can see it and what is shared. Public-story and contribution links are controlled by the family; contributions are reviewed before publication. See the Privacy policy for details.",
      },
      {
        q: "Can relatives add a different version?",
        a: "Yes. Invite them with your family code or link. They read the memories the family keeps and add their side, with photographs. There is no fee per relative.",
      },
      {
        q: "Do I need an account to add something?",
        a: "No. Each person adds what they remember, under their own name, through one link and with no account needed. Nothing replaces anything else, and nothing appears until the storyteller says yes.",
      },
      {
        q: "Will it ring on another phone or tablet?",
        a: "A Story rings on an iPhone. On other phones, it reminds them to write instead.",
      },
    ],
  },
  {
    title: "Getting started",
    items: [
      {
        q: "What is A Story?",
        a: "A Story helps families build a living archive through conversation. Guided calls become memory cards to read and full transcripts. Photographs and family contributions add context, and you can turn the archive into a book, to read in the app or keep as a free PDF.",
      },
      {
        q: "Who asks the questions?",
        a: `An AI-guided interviewer asks from ${QUESTION_COUNT} questions across ${CHAPTER_COUNT} chapters and follows up on what the storyteller shares. You can explore the scripted sample on How it works.`,
      },
      {
        /* Phone-first plan task 4: A Story starts with the iPhone app, by
           invite (plan :13, :16). The rest of the answer is this file's
           "Does my family member need to install an app?" and "Can
           relatives add a different version?". The old answer sent
           strangers to make an account in the browser. */
        q: "How do I start?",
        a: "A Story is coming soon to the App Store. Join the waitlist, and we will write to you when it is ready. If your family is already in, their code or link lets you read and add in any browser.",
      },
      {
        q: "When will it be ready?",
        a: "Soon. We do not have a date to promise, so we will not guess at one. People on the waitlist hear from us when the app is on the App Store.",
      },
      {
        q: "Does my family member need to install an app?",
        a: "To be called, yes. The calls ring in the A Story iPhone app. It is coming soon to the App Store. Your parent installs it once on their iPhone, and if you get stuck you can write to us. After that, the app rings at the hour your family picked and they answer and talk. To read or add to the archive, no app is needed: any browser works, through the family’s link.",
      },
      {
        q: "Can I use A Story on a computer?",
        a: "Yes, once your family is in. At app.astoryapp.com you can write, read the archive, see the family tree and read the book, in any browser. The calls ring in the A Story iPhone app.",
      },
      {
        q: "Can I record my own story?",
        a: "Yes. Start with a guided conversation or write a memory yourself. You choose where to begin and who, if anyone, you invite to read it.",
      },
    ],
  },
  {
    title: "Conversation, archive & family",
    items: [
      {
        q: "What if a question feels too personal?",
        a: "Leave it for another day. The storyteller can decline a question, pause, or change the subject. There is no obligation to tell a memory before they want to.",
      },
      {
        q: "Is the summary the whole record?",
        a: "No. The memory card is a short summary. The full verbatim transcript stays underneath it, and the call audio is kept. Photographs and other relatives’ memories can sit alongside the story.",
      },
    ],
  },
  {
    title: "Cost, gifts & books",
    items: [
      /* App Store build, December 2026: no purchases. Every line here is
         from the store description (phone-app docs/APP-STORE-TEXT.md,
         "FREE", "A BOOK OF HER LIFE", "THE FAMILY ADDS THEIR SIDE"). */
      {
        q: "What does it cost?",
        a: COST_LINE + " Prices we may charge later are on the Planned prices page.",
      },
      {
        q: "Can I have the book?",
        a: "Yes. Turn it into a book whenever you’re ready. Read it in the app, or have the whole book and its cover emailed to you as a free PDF.",
      },
      {
        q: "How does giving A Story work?",
        a: "There is nothing to buy or redeem today. Once A Story is on the App Store, you set up the archive for your relative and choose a good time for the first call. Your relative comes in through the family’s six-letter code, or the link that carries it. Siblings, cousins and grandchildren join free.",
      },
    ],
  },
  {
    title: "Privacy & ownership",
    items: [
      /* Round 3 (B2): the privacy summary's own words (lib/hears.ts, from
         components/privacy.tsx:93-98), for the gift buyer. */
      {
        q: "Who hears the recordings?",
        a: `${WHO_HEARS} ${WHO_OWNS} They decide who can see, hear or download anything.`,
      },
      {
        q: "What if I stop using A Story?",
        a: "Nothing is taken away. Your recordings, transcripts and photographs remain yours, your archive stays open, and the family you invited can still read it.",
      },
      {
        q: "Can I take the archive with me?",
        a: "Yes. You can request a PDF or an archive of your audio and transcripts. Your recordings remain yours to keep.",
      },
    ],
  },
];
