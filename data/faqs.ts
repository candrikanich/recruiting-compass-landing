export interface Faq {
  id: string;
  question: string;
  answer: string;
}

import { iosLive } from "./site";

// Once founding sign-up has closed, the cost answer is past tense. Wording for
// the closed state is landing's own until web/iOS add it to the canonical FAQ.
const postFoundingCostAnswer =
  "Founding sign-up closed on January 31, 2027. Families who signed up by then keep full access free for life, for as long as the family account stays active and we offer the service. A parent who joined by then and is still in a founding family can add another athlete's family later, and it's free on the same terms. New families get a 30-day free trial with no card required. After it, the account becomes read-only until you subscribe: $99/year or $12.99/month for one athlete, and $147.99/year or $19.49/month for two athletes. These are US prices. For three or more athletes, email support@therecruitingcompass.com.";

// Canonical `availability` has Pre-launch and Live wording; the landing page
// follows the iosLive switch so App Store approval is a one-line change.
export function availabilityAnswer(live: boolean): string {
  return live
    ? "On the web at myrecruitingcompass.com and on iPhone and iPad — download it from the App Store. Same account and data everywhere."
    : "Right now on the web at myrecruitingcompass.com, on any computer, tablet, or phone browser. The iPhone and iPad app is on its way to the App Store.";
}

// Mirrors the canonical FAQ in recruiting-compass-web components/Help/faqEntries.ts;
// the in-app help FAQ on web and iOS uses the same ids and text.
// The FAQ as it reads while founding sign-up is open. Render with `faqsFor`.
export const faqs: Faq[] = [
  {
    id: "cost",
    question: "How much does The Recruiting Compass cost?",
    answer:
      "It's free right now. Every family that signs up by January 31, 2027 keeps full access free for life, for as long as the family account stays active and we offer the service. No card required. A parent who joined by that date and is still in a founding family can add another athlete's family later, and it's free on the same terms. After the founding window closes, new families get a 30-day free trial, then pricing is per athlete: $99/year or $12.99/month for one athlete, and $147.99/year or $19.49/month for two athletes. These are US prices. For three or more athletes, email support@therecruitingcompass.com.",
  },
  {
    id: "availability",
    question: "Where can I use it?",
    answer: availabilityAnswer(iosLive),
  },
  {
    id: "web-vs-ios",
    question: "What's the difference between the web app and the iOS app?",
    answer:
      "Same account, same data, synced automatically — use whichever is handy. The iOS app covers everyday recruiting work; a few tools (reports, advanced search, recommendation letters) are web-only for now.",
  },
  {
    id: "sports",
    question: "What sports do you support?",
    answer:
      "19 sports: baseball, softball, basketball, football, soccer, volleyball, beach volleyball, lacrosse, field hockey, ice hockey, track & field, cross country, swimming, wrestling, rowing, water polo, gymnastics, tennis, and golf. Each has sport-specific positions and performance metrics.",
  },
  {
    id: "calendars",
    question: "How do the recruiting calendars work?",
    answer:
      "Each school's page shows what coaches there can do right now, based on the official 2026-27 NCAA calendars for Division I and II. Division III and the NAIA have no recruiting calendar, but contact rules still apply. We don't have calendar information for junior colleges. Always confirm dates with the NCAA or the school before acting on them.",
  },
  {
    id: "templates",
    question: "What are the communication templates?",
    answer:
      "30+ built-in email and text templates for every stage — introductions, follow-ups, visit requests, thank-you notes, and more. They fill in your name, sport, stats, and school details. Before your sport's NCAA contact window opens, intro templates automatically switch to a pre-window version so your first message fits the rules.",
  },
  {
    id: "recruiting-service",
    question: "Do I need to hire a recruiting service?",
    answer:
      "No. The Recruiting Compass gives you the tools to manage recruiting yourself. You'll know what to do, when to do it, and how to reach out to coaches — without paying thousands for a service.",
  },
  {
    id: "family",
    question: "Can parents and athletes share an account?",
    answer:
      "Yes. Parents and athletes join one family account — by email invite or Family Code — and see the same schools, coaches, interactions, and timeline. Each family is built around one athlete; a parent with more than one athlete joins each athlete's family and switches between them from the header.",
  },
  {
    id: "family-required",
    question: "Why am I asked to create or join a family?",
    answer:
      "Every account belongs to a family, which is created for you at signup. If you were invited, you join that family instead. If you're removed from your only family or it is deleted, you'll be asked to create a new one or join one with a Family Code. Invited but still asked to create or join? Open the invite link from your email, or join with a Family Code.",
  },
  {
    id: "privacy",
    question: "Is my data private?",
    answer:
      "Your recruiting data is private to your family, and we don't sell it. A public athlete profile only exists if you publish one, and you choose who gets the link. You can export your data or delete your account anytime — deletion is final after 30 days, and you can cancel it before then.",
  },
  {
    id: "too-early",
    question: "I'm a freshman. Is it too early to start?",
    answer:
      "No. The recruiting timeline starts in 9th grade. The earlier you begin tracking schools and building your profile, the more prepared you'll be when coaches start paying attention. Most families wish they'd started sooner.",
  },
  {
    id: "different",
    question: "How is this different from other recruiting platforms?",
    answer:
      "Most options are either expensive recruiting services that do the work for you, or spreadsheets. The Recruiting Compass is a management tool — structure, templates, calendars, and tracking to run your own recruiting process. You stay in control.",
  },
  {
    id: "why-no-athletic-fit",
    question: "Why don't you show an Athletic Fit or Opportunity Fit score?",
    answer:
      "We intentionally don't — only a coach knows what they're looking for and what roster spots are open. A fabricated score would give false confidence. Talk to the coach directly for that read.",
  },
];

export function faqsFor(foundingOpen: boolean): Faq[] {
  return foundingOpen
    ? faqs
    : faqs.map((faq) =>
        faq.id === "cost" ? { ...faq, answer: postFoundingCostAnswer } : faq,
      );
}
