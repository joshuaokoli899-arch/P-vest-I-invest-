import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { Reveal } from "@/components/site/Reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ — PrimeVest" },
      {
        name: "description",
        content:
          "Answers to common questions about deposits, withdrawals, plans, and referrals on PrimeVest.",
      },
      { property: "og:title", content: "PrimeVest FAQ" },
      {
        property: "og:description",
        content: "Everything you need to know about investing with PrimeVest.",
      },
    ],
  }),
  component: FaqPage,
});

const faqs = [
  {
    q: "What is the minimum deposit?",
    a: "You can start investing on PrimeVest with as little as ₦3,000.",
  },
  {
    q: "When can I withdraw?",
    a: "Withdrawals are processed on Fridays and Sundays between 9AM and 5PM. Minimum withdrawal is ₦3,000.",
  },
  {
    q: "How does the referral bonus work?",
    a: "When someone signs up with your link and makes their first investment, you earn 10% of that amount. The bonus becomes withdrawable once you have an active investment plan.",
  },
  {
    q: "How are daily payouts calculated?",
    a: "Product Plans pay 10% daily for 20 days. VIP Plans pay 13% daily for 16 days.",
  },
  {
    q: "Is my money safe?",
    a: "Yes. PrimeVest uses bank-grade encryption, segregated wallets, and transparent accounting to protect every deposit.",
  },
  {
    q: "How do I contact support?",
    a: "Email support@primevest.com or call +234 800 123 4397. We reply within 24 hours.",
  },
];

function FaqPage() {
  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
        <Reveal>
          <p className="text-xs uppercase tracking-widest text-primary mb-3 text-center">FAQ</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-center">
            Frequently asked <span className="gradient-text">questions</span>
          </h1>
        </Reveal>
        <Reveal delay={0.15}>
          <div className="glass p-2 sm:p-4 mt-10">
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((f, i) => (
                <AccordionItem key={i} value={`i-${i}`} className="border-white/5">
                  <AccordionTrigger className="text-left px-4">{f.q}</AccordionTrigger>
                  <AccordionContent className="px-4 text-muted-foreground">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </Reveal>
      </section>
    </PageShell>
  );
}
