import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { Reveal } from "@/components/site/Reveal";
import { Shield, TrendingUp, Users, Award } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About PrimeVest — Trusted Investment Platform" },
      {
        name: "description",
        content:
          "Learn about PrimeVest, a premium investment platform helping thousands grow their wealth with secure daily returns.",
      },
      { property: "og:title", content: "About PrimeVest" },
      {
        property: "og:description",
        content:
          "Premium investment platform built on security, transparency, and consistent daily returns.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const stats = [
    { icon: Users, label: "Active Investors", value: "25,000+" },
    { icon: TrendingUp, label: "Paid Out", value: "₦2.1B+" },
    { icon: Shield, label: "Uptime", value: "99.9%" },
    { icon: Award, label: "Years Trusted", value: "5+" },
  ];
  return (
    <PageShell>
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-16 text-center">
        <Reveal>
          <p className="text-xs uppercase tracking-widest text-primary mb-3">About Us</p>
          <h1 className="text-4xl sm:text-6xl font-bold">
            Building <span className="gradient-text">wealth</span> together
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">
            PrimeVest is a registered investment platform designed to make premium investment
            products accessible to everyone in Nigeria. We combine bank-grade security with generous
            daily payouts so you can grow your money with confidence.
          </p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-16">
        <div className="grid gap-4 md:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <div className="glass p-6 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-primary/15 text-primary mb-3">
                  <s.icon size={22} />
                </div>
                <p className="text-2xl font-bold gradient-text">{s.value}</p>
                <p className="text-xs text-muted-foreground mt-1 uppercase tracking-widest">
                  {s.label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 sm:px-6 pb-16">
        <Reveal>
          <div className="glass p-8 lg:p-12 space-y-4 text-muted-foreground">
            <h2 className="text-2xl font-bold text-foreground">Our Mission</h2>
            <p>
              To empower every Nigerian with the tools and opportunities needed to build long-term
              wealth through disciplined, secure investing.
            </p>
            <h2 className="text-2xl font-bold text-foreground pt-4">Our Values</h2>
            <p>
              <strong className="text-foreground">Security first.</strong> Every deposit is
              protected with layered security and transparent accounting.
            </p>
            <p>
              <strong className="text-foreground">Consistent returns.</strong> We honor every daily
              payout on schedule — no surprises.
            </p>
            <p>
              <strong className="text-foreground">Support that cares.</strong> Our team is available
              around the clock to help you succeed.
            </p>
          </div>
        </Reveal>
      </section>
    </PageShell>
  );
}
