import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { Reveal } from "@/components/site/Reveal";
import { UserPlus, Wallet, TrendingUp, Banknote } from "lucide-react";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How It Works — PrimeVest" },
      {
        name: "description",
        content:
          "Sign up, fund your account, pick a plan, and start earning daily returns with PrimeVest.",
      },
      { property: "og:title", content: "How PrimeVest Works" },
      { property: "og:description", content: "Four simple steps to start earning daily returns." },
    ],
  }),
  component: HowItWorksPage,
});

function HowItWorksPage() {
  const steps = [
    {
      icon: UserPlus,
      title: "Create an account",
      desc: "Sign up in seconds and claim your ₦500 welcome bonus.",
    },
    {
      icon: Wallet,
      title: "Fund your wallet",
      desc: "Deposit as little as ₦3,000 via bank transfer.",
    },
    {
      icon: TrendingUp,
      title: "Activate a plan",
      desc: "Pick any Product or VIP plan and start earning immediately.",
    },
    {
      icon: Banknote,
      title: "Withdraw earnings",
      desc: "Cash out on Fridays and Sundays between 9AM and 5PM.",
    },
  ];
  return (
    <PageShell>
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-12 text-center">
        <Reveal>
          <p className="text-xs uppercase tracking-widest text-primary mb-3">How It Works</p>
          <h1 className="text-4xl sm:text-6xl font-bold">
            Start earning in <span className="gradient-text">4 easy steps</span>
          </h1>
        </Reveal>
      </section>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-16 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.08}>
            <div className="glass p-6 h-full">
              <div className="text-xs text-primary font-mono mb-3">STEP {i + 1}</div>
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white mb-4">
                <s.icon size={22} />
              </div>
              <h3 className="font-display font-bold text-lg mb-1">{s.title}</h3>
              <p className="text-sm text-muted-foreground">{s.desc}</p>
            </div>
          </Reveal>
        ))}
      </section>
    </PageShell>
  );
}
