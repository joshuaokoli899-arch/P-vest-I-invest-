/* eslint-disable @typescript-eslint/no-explicit-any */
import { createFileRoute } from "@tanstack/react-router";
import { PageShell as SitePageShell } from "@/components/site/PageShell";
import { motion } from "motion/react";
import {
  ArrowUpFromLine,
  Landmark,
  Clock,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  PhoneCall,
} from "lucide-react";
import { formatNaira } from "@/lib/plans";

export const Route = createFileRoute("/withdrawal-policy")({
  head: () => ({
    meta: [
      { title: "Withdrawal Policy — PrimeVest" },
      {
        name: "description",
        content: "Learn about withdrawal minimums, durations, bank audits, and fraud prevention.",
      },
    ],
  }),
  component: WithdrawalPolicyPage,
});

function WithdrawalPolicyPage() {
  return (
    <SitePageShell>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12">
        {/* Header Section */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-semibold text-amber-400 uppercase mb-4"
          >
            <ArrowUpFromLine size={14} /> Payout Operations Guideline
          </motion.div>
          <h1 className="text-4xl font-extrabold font-display leading-tight">Withdrawal Policy</h1>
          <p className="mt-4 text-muted-foreground text-sm">
            PrimeVest is committed to providing seamless, fast, and secure payment processing. Read
            our official regulations governing wallet withdraws.
          </p>
        </div>

        {/* Highlight Card */}
        <div className="glass p-8 border-l-4 border-l-primary mb-10 rounded-2xl relative overflow-hidden">
          <div className="absolute right-6 top-6 opacity-5 text-primary">
            <Landmark size={120} />
          </div>
          <h2 className="text-xl font-bold font-display mb-2">Platform Standard Minimum</h2>
          <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
            To optimize bank gateway routing and eliminate excessive fees for investors, the
            absolute minimum value for a single payout withdrawal request is:
          </p>
          <div className="text-3xl font-extrabold font-display text-primary mt-4">
            {formatNaira(3000)}{" "}
            <span className="text-xs font-sans text-muted-foreground font-semibold">
              NGN Minimum
            </span>
          </div>
        </div>

        {/* Grid of details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <PolicySectionCard
            title="Processing Timelines"
            icon={Clock}
            color="text-blue-400"
            desc="Standard bank transfers complete within 24 to 48 business hours. VIP accounts benefit from fast-tracked high-priority gateway slots completing within 12 hours."
          />
          <PolicySectionCard
            title="Supported Channels"
            icon={Landmark}
            color="text-emerald-400"
            desc="Payouts are executed directly via Bank Wire Transfer to any registered local financial institution. Ensure accurate bank and routing account numbers are set."
          />
          <PolicySectionCard
            title="Maturity Requirements"
            icon={CheckCircle2}
            color="text-purple-400"
            desc="Active product or VIP plans lock principal balances until the cycle completion (16 to 20 days). Only matured balances and accrued daily returns can be requested."
          />
          <PolicySectionCard
            title="Affiliate Bonus Rules"
            icon={ArrowUpFromLine}
            color="text-pink-400"
            desc="Referral bonuses are withdrawable directly once the downline's first deposit is audited. No separate locking cycle applies to validated affiliate rewards."
          />
        </div>

        {/* Security & Audit Card */}
        <div className="glass p-8 rounded-3xl space-y-6 border border-white/5 relative overflow-hidden">
          <div className="flex items-center gap-3 text-red-400">
            <ShieldAlert size={24} />
            <h3 className="text-lg font-bold font-display">
              Security Verification & Anti-Fraud Logs
            </h3>
          </div>

          <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
            <p>
              To protect member capital and prevent money laundering, PrimeVest employs automated
              security checks. If a withdrawal request triggers safety parameters, it will undergo a
              manual anti-fraud review.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono bg-white/5 p-5 rounded-2xl border border-white/5 mt-4">
              <div className="flex gap-2">
                <span className="text-red-400">●</span>
                <span>Duplicate accounts self-referring will result in payout delays.</span>
              </div>
              <div className="flex gap-2">
                <span className="text-red-400">●</span>
                <span>Mismatched beneficiary names may trigger validation holds.</span>
              </div>
              <div className="flex gap-2">
                <span className="text-red-400">●</span>
                <span>Suspicious activity logs may extend review timelines.</span>
              </div>
              <div className="flex gap-2">
                <span className="text-red-400">●</span>
                <span>The system reserves the right to hold flagged withdrawals.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Help footer */}
        <div className="mt-12 text-center text-sm text-muted-foreground">
          <p className="inline-flex items-center gap-1.5">
            <PhoneCall size={16} className="text-primary animate-pulse" /> Need support with a
            pending withdrawal? Contact us at{" "}
            <strong className="text-white">support@primevest.com</strong>
          </p>
        </div>
      </div>
    </SitePageShell>
  );
}

function PolicySectionCard({
  title,
  icon: Icon,
  color,
  desc,
}: {
  title: string;
  icon: any;
  color: string;
  desc: string;
}) {
  return (
    <div className="glass p-6 space-y-3 border border-white/5">
      <div className={`p-2.5 rounded-xl bg-white/5 w-fit ${color}`}>
        <Icon size={20} />
      </div>
      <h3 className="font-display font-bold text-base text-foreground">{title}</h3>
      <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  );
}
