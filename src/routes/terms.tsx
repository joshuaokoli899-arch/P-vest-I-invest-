import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell"; // Wait, is there a @/components/page-shell or is it @/components/site/PageShell?
// Let's check imports. In PageShell.tsx, it's exported from "@/components/site/PageShell"
import { PageShell as SitePageShell } from "@/components/site/PageShell";
import { motion } from "motion/react";
import { Scale, FileText, CheckCircle2, ShieldCheck, Mail } from "lucide-react";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — PrimeVest" },
      {
        name: "description",
        content: "Official Terms of Service for the PrimeVest wealth platform.",
      },
    ],
  }),
  component: TermsPage,
});

const SECTIONS = [
  { id: "acceptance", title: "1. Acceptance of Terms", icon: Scale },
  { id: "eligibility", title: "2. User Eligibility", icon: ShieldCheck },
  { id: "responsibilities", title: "3. Account Responsibilities", icon: CheckCircle2 },
  { id: "deposits", title: "4. Deposits & Payment Guides", icon: FileText },
  { id: "investments", title: "5. Investment Growth Plans", icon: FileText },
  { id: "withdrawals", title: "6. Withdrawals & Payout Policy", icon: FileText },
  { id: "referrals", title: "7. Referral Commission Program", icon: FileText },
  { id: "prohibited", title: "8. Prohibited Activities", icon: FileText },
  { id: "risks", title: "9. Risk Disclosure & Guarantees", icon: FileText },
  { id: "suspension", title: "10. Account Suspension", icon: FileText },
  { id: "privacy", title: "11. Privacy & Security", icon: FileText },
  { id: "liability", title: "12. Limitation of Liability", icon: FileText },
  { id: "changes", title: "13. Changes to Terms", icon: FileText },
  { id: "contact", title: "14. Contact Information", icon: Mail },
];

function TermsPage() {
  return (
    <SitePageShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        {/* Header section */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary uppercase mb-4"
          >
            <Scale size={14} /> Regulatory & Compliance
          </motion.div>
          <h1 className="text-4xl font-extrabold font-display leading-tight">Terms of Service</h1>
          <p className="mt-4 text-muted-foreground text-sm">
            Please read these Terms of Service carefully before utilizing the PrimeVest platform. By
            creating an account, you agree to be bound by these regulations.
          </p>
          <p className="text-[11px] text-muted-foreground font-mono mt-2">
            Last Updated: July 2026
          </p>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-10 items-start">
          {/* Section links sidebar (hidden on mobile) */}
          <aside className="sticky top-28 hidden lg:block space-y-1 bg-white/5 border border-white/5 p-4 rounded-2xl">
            <h3 className="text-xs font-bold uppercase text-muted-foreground px-2 mb-3 tracking-wider">
              Quick Navigation
            </h3>
            {SECTIONS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all"
              >
                {sec.title}
              </a>
            ))}
          </aside>

          {/* Main Terms Sections */}
          <div className="space-y-10">
            <div id="acceptance" className="glass p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-primary">
                <Scale size={20} />
                <h2 className="text-xl font-bold font-display">1. Acceptance of Terms</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                By registering an account with PrimeVest, downloading our application, or
                interacting with our web-based dashboards, you explicitly declare that you have
                read, understood, and agreed to be legally bound by these entire Terms of Service,
                including our separate Withdrawal Policy and Privacy Policies. If you do not accept
                these conditions, you are forbidden from using the service.
              </p>
            </div>

            <div id="eligibility" className="glass p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-primary">
                <ShieldCheck size={20} />
                <h2 className="text-xl font-bold font-display">2. User Eligibility</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                You must be at least 18 years of age and possess full cognitive and legal capacity
                under local laws to enter into this contract. Creating accounts under false
                identities, utilizing proxies to mask origins, or signing up on behalf of minors is
                strictly prohibited and constitutes a direct breach of contract.
              </p>
            </div>

            <div id="responsibilities" className="glass p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-primary">
                <CheckCircle2 size={18} />
                <h2 className="text-xl font-bold font-display">3. Account Responsibilities</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                You are entirely responsible for preserving the confidentiality of your credentials
                (including login email, password, and session cookies). You agree to notify
                PrimeVest immediately of any suspected unauthorized account entry. PrimeVest is not
                liable for financial losses caused by weak password selection or credential sharing.
              </p>
            </div>

            <div id="deposits" className="glass p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-primary">
                <FileText size={18} />
                <h2 className="text-xl font-bold font-display">4. Deposits & Payment Guides</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                All deposits are subject to verification. The minimum single deposit amount on
                PrimeVest is ₦3,000. Funds are credited to user wallets only after official payment
                confirmation. You agree to submit authentic payment slips/receipts for manual audit
                whenever requested. Sending fraudulent receipt mockups is flagged automatically.
              </p>
            </div>

            <div id="investments" className="glass p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-primary">
                <FileText size={18} />
                <h2 className="text-xl font-bold font-display">5. Investment Growth Plans</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                PrimeVest offers predefined product and VIP investment plans with fixed durations
                (ranging from 16 to 20 days) and dynamic daily returns (ranging from 10% to 13%).
                Principal investments are locked in active smart contracts until cycle completion.
                ROI calculations are updated automatically on a daily basis within your dashboard.
              </p>
            </div>

            <div id="withdrawals" className="glass p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-primary">
                <FileText size={18} />
                <h2 className="text-xl font-bold font-display">6. Withdrawals & Payout Policy</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Withdrawals are subject to the guidelines outlined in our official Withdrawal
                Policy. The minimum withdrawal amount is ₦3,000. Payout processing durations
                typically complete within 24 to 48 hours but can be extended in cases where
                compliance or security auditing requires manual validation.
              </p>
            </div>

            <div id="referrals" className="glass p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-primary">
                <FileText size={18} />
                <h2 className="text-xl font-bold font-display">7. Referral Commission Program</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Investors can earn affiliate bonuses by referring downlines using their custom
                referral links. Referral rewards (defaulting to 10% commission of the referred plan
                value) are added to your balance. System-wide abuse (including creating duplicate
                fake accounts to self-refer) is strictly prohibited and leads to immediate referral
                bonus cancellation.
              </p>
            </div>

            <div id="prohibited" className="glass p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-primary">
                <FileText size={18} />
                <h2 className="text-xl font-bold font-display">8. Prohibited Activities</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                You agree not to engage in reverse-engineering of the PrimeVest platform, using
                automated scrapers, deploying denial-of-service vectors, utilizing malicious scripts
                to compromise our database, or executing coordinate scams. Any attempt to
                artificially manipulate portal balances will trigger legal action.
              </p>
            </div>

            <div id="risks" className="glass p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-primary">
                <FileText size={18} />
                <h2 className="text-xl font-bold font-display">9. Risk Disclosure & Guarantees</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Fintech trading and wealth plans carry inherent market volatility. While PrimeVest
                structures balanced hedging portfolios to guarantee plan ROI targets, capital
                markets fluctuate. Users are encouraged to diversify plans and participate using
                discretionary disposable savings.
              </p>
            </div>

            <div id="suspension" className="glass p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-primary">
                <FileText size={18} />
                <h2 className="text-xl font-bold font-display">10. Account Suspension</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                PrimeVest reserves the unilateral right to suspend, freeze, or permanently terminate
                accounts found in violation of our core agreements, security policies, or regional
                anti-fraud standards. Suspended accounts lose login access immediately pending
                manual review.
              </p>
            </div>

            <div id="privacy" className="glass p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-primary">
                <FileText size={18} />
                <h2 className="text-xl font-bold font-display">11. Privacy & Security</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                We handle personal information (names, emails, cell numbers, logs) using modern
                end-to-end encryption protocols and secure database policies. We never sell, lease,
                or license user records to unrelated third-party marketing entities.
              </p>
            </div>

            <div id="liability" className="glass p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-primary">
                <FileText size={18} />
                <h2 className="text-xl font-bold font-display">12. Limitation of Liability</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                To the maximum extent permitted by applicable law, PrimeVest and its affiliates,
                directors, or representatives shall not be liable for any indirect, incidental,
                special, or consequential damages resulting from portal downtime, network latency,
                or market variations.
              </p>
            </div>

            <div id="changes" className="glass p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-primary">
                <FileText size={18} />
                <h2 className="text-xl font-bold font-display">13. Changes to Terms</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                PrimeVest reserves the right to modify these Terms of Service at any time. Amended
                guidelines will be posted on this page with an updated timestamp. Continued portal
                participation after terms modification constitutes direct agreement to the updated
                framework.
              </p>
            </div>

            <div id="contact" className="glass p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-primary">
                <Mail size={18} />
                <h2 className="text-xl font-bold font-display">14. Contact Information</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                For questions regarding compliance, account verification, terms queries, or
                corporate partnership opportunities, please reach our administrative desk:
              </p>
              <div className="mt-2 text-xs font-mono space-y-1.5 text-muted-foreground bg-white/5 p-4 rounded-xl border border-white/5">
                <div>
                  Corporate Email: <strong className="text-white">support@primevest.com</strong>
                </div>
                <div>
                  Support Hotline: <strong className="text-white">+234 800 123 4397</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SitePageShell>
  );
}
