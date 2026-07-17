import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  ArrowRight,
  Shield,
  TrendingUp,
  Layers,
  Headphones,
  Wallet,
  Landmark,
  Clock,
  Gift,
  Sparkles,
} from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { Reveal } from "@/components/site/Reveal";
import heroSafe from "@/assets/hero-safe-new.jpg";
import giftBox from "@/assets/referral-gift.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PrimeVest — Grow Your Wealth with Secure Returns" },
      {
        name: "description",
        content:
          "Invest with PrimeVest and earn high daily returns. Get a ₦500 welcome bonus, secure plans from ₦3,000, and 10% referral rewards.",
      },
      { property: "og:title", content: "PrimeVest — Grow Your Wealth with Secure Returns" },
      {
        property: "og:description",
        content: "Premium investment platform with high daily returns and secure payouts.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <PageShell>
      <Hero />
      <InfoCards />
      <ReferralPolicy />
      <WhyChoose />
      <CTA />
    </PageShell>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-6 pb-20 grid gap-10 lg:grid-cols-2 items-center">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs uppercase tracking-widest text-primary font-semibold"
          >
            <Sparkles size={14} className="animate-pulse" /> Grow Your Wealth with PrimeVest
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] tracking-tight font-display"
          >
            Grow Your Wealth
            <br />
            with <span className="gradient-text">PrimeVest</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-6 text-base text-muted-foreground max-w-lg leading-relaxed"
          >
            Secure investments, daily earnings, trusted payouts, and a rewarding referral program
            designed to help you build long-term financial growth.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <Link
              to="/auth"
              search={{ mode: "signup" }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl btn-primary-glow font-semibold hover:shadow-glow transition-all"
            >
              Start Investing <ArrowRight size={18} />
            </Link>
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/10 hover:bg-white/5 font-medium transition-colors"
            >
              Learn More
            </Link>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="relative"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 to-secondary/20 blur-3xl rounded-full" />
          <img
            src={heroSafe}
            alt="Premium purple vault with coins and growth chart"
            width={1200}
            height={1200}
            className="relative animate-float w-full max-w-[560px] mx-auto drop-shadow-[0_30px_60px_rgba(123,44,255,0.5)]"
          />
        </motion.div>
      </div>
    </section>
  );
}

function InfoCards() {
  const items = [
    { icon: Shield, label: "Minimum Deposit", value: "₦3,000" },
    { icon: Landmark, label: "Minimum Withdrawal", value: "₦3,000" },
    { icon: Clock, label: "Withdrawal Time", value: "Fri & Sun · 9AM–5PM" },
    { icon: Gift, label: "Referral Bonus", value: "10% of first investment" },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {items.map((it, i) => (
          <Reveal key={it.label} delay={i * 0.08}>
            <div className="glass p-5 h-full hover:-translate-y-1 transition-transform duration-300">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/15 text-primary mb-4">
                <it.icon size={22} />
              </div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">{it.label}</p>
              <p className="mt-1 text-lg font-bold">{it.value}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function ReferralPolicy() {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
      <Reveal>
        <div className="glass p-8 lg:p-12 grid gap-8 lg:grid-cols-[1fr_auto] items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-primary/30 to-secondary/30 text-xs font-semibold text-white mb-4">
              10% COMMISSION
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Earn <span className="gradient-text">10% Referral Bonus</span>
            </h2>
            <div className="space-y-3 text-muted-foreground max-w-3xl">
              <p>
                <strong className="text-foreground">
                  Invite your friends and earn rewards with PrimeVest.
                </strong>
              </p>
              <p>
                When someone registers through your referral link and makes their first investment,
                you instantly earn a 10% referral bonus based on the amount they invested.
              </p>
              <p>
                If you already have an active investment plan, your referral bonus becomes
                immediately available for withdrawal — subject to the platform's withdrawal rules.
              </p>
              <p>
                If you don't have an active investment, your referral bonus stays safely in your
                account but can't be withdrawn yet.
              </p>
              <p>
                To unlock your referral earnings, simply activate any investment plan. Once your
                investment is active, your accumulated referral bonus becomes withdrawable.
              </p>
            </div>
          </div>
          <img
            src={giftBox}
            alt="Referral gift"
            width={280}
            height={280}
            loading="lazy"
            className="w-40 lg:w-64 mx-auto animate-float drop-shadow-[0_20px_40px_rgba(168,85,247,0.5)]"
          />
        </div>
      </Reveal>
    </section>
  );
}

function WhyChoose() {
  const items = [
    {
      icon: Shield,
      title: "Secure & Reliable",
      desc: "Bank-grade security keeps your investments protected.",
    },
    {
      icon: TrendingUp,
      title: "High Daily Returns",
      desc: "Earn competitive daily payouts on every active plan.",
    },
    {
      icon: Layers,
      title: "Flexible Plans",
      desc: "Choose from Product and VIP plans that fit your goals.",
    },
    {
      icon: Headphones,
      title: "24/7 Support",
      desc: "Our team is here to help you anytime, anywhere.",
    },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
      <Reveal>
        <h2 className="text-3xl sm:text-4xl font-bold mb-2">
          Why Choose <span className="gradient-text">PrimeVest?</span>
        </h2>
        <p className="text-muted-foreground mb-10">
          Everything you need to grow your wealth with confidence.
        </p>
      </Reveal>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {items.map((it, i) => (
          <Reveal key={it.title} delay={i * 0.08}>
            <div className="glass p-6 h-full group hover:-translate-y-2 hover:shadow-[0_20px_60px_-20px_rgba(123,44,255,0.6)] transition-all duration-300">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white mb-4 group-hover:animate-pulse-glow">
                <it.icon size={22} />
              </div>
              <h3 className="font-display font-bold text-lg mb-1">{it.title}</h3>
              <p className="text-sm text-muted-foreground">{it.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
      <Reveal>
        <div
          className="relative overflow-hidden rounded-3xl p-10 lg:p-16 text-center"
          style={{ background: "var(--gradient-primary)" }}
        >
          <div className="absolute inset-0 opacity-30 shimmer" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur text-xs font-semibold text-white mb-4">
              <Wallet size={14} /> Ready to invest?
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold text-white max-w-3xl mx-auto">
              Ready to Start Your Investment Journey?
            </h2>
            <p className="mt-4 text-white/85 max-w-xl mx-auto">
              Create your account today and receive your ₦500 welcome bonus.
            </p>
            <Link
              to="/auth"
              search={{ mode: "signup" }}
              className="mt-8 inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-white text-primary font-semibold hover:bg-white/90 transition-all animate-pulse-glow"
            >
              Create Account <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
