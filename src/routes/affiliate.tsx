import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { Reveal } from "@/components/site/Reveal";
import giftBox from "@/assets/referral-gift.png";
import { Share2, Link as LinkIcon, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/affiliate")({
  head: () => ({
    meta: [
      { title: "Affiliate Program — Earn 10% with PrimeVest" },
      {
        name: "description",
        content: "Refer friends to PrimeVest and earn 10% commission on their first investment.",
      },
      { property: "og:title", content: "PrimeVest Affiliate Program" },
      {
        property: "og:description",
        content: "Share your link, earn 10% on every first investment your referral makes.",
      },
    ],
  }),
  component: AffiliatePage,
});

function AffiliatePage() {
  const steps = [
    {
      icon: LinkIcon,
      title: "Share your link",
      desc: "Grab your unique referral link from your dashboard.",
    },
    {
      icon: Share2,
      title: "Invite friends",
      desc: "Post it anywhere — WhatsApp, X, Instagram, or by email.",
    },
    {
      icon: TrendingUp,
      title: "Earn 10%",
      desc: "You earn 10% of every first investment your referral makes.",
    },
  ];
  return (
    <PageShell>
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 grid gap-10 lg:grid-cols-2 items-center">
        <Reveal>
          <p className="text-xs uppercase tracking-widest text-primary mb-3">Affiliate Program</p>
          <h1 className="text-4xl sm:text-6xl font-bold">
            Refer & earn <span className="gradient-text">10% commission</span>
          </h1>
          <p className="mt-5 text-muted-foreground max-w-lg">
            Turn your network into passive income. Every friend that joins PrimeVest through your
            link earns you 10% of their first investment.
          </p>
          <Link
            to="/auth"
            search={{ mode: "signup" }}
            className="mt-6 inline-flex px-6 py-3 rounded-xl btn-primary-glow font-semibold"
          >
            Get your link
          </Link>
        </Reveal>
        <img
          src={giftBox}
          alt="Referral gift"
          width={500}
          height={500}
          loading="lazy"
          className="w-64 sm:w-80 mx-auto animate-float"
        />
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-16 grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.1}>
            <div className="glass p-6">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/15 text-primary mb-4">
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
