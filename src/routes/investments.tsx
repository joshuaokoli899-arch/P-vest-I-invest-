import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { PlanTables } from "@/components/site/PlanTables";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/investments")({
  head: () => ({
    meta: [
      { title: "Investment Plans — PrimeVest" },
      {
        name: "description",
        content:
          "Explore PrimeVest's Product Plans (10% daily) and VIP Plans (13% daily). Start from ₦3,000.",
      },
      { property: "og:title", content: "PrimeVest Investment Plans" },
      {
        property: "og:description",
        content:
          "Product Plans at 10% daily and VIP Plans at 13% daily. Choose the plan that fits your goals.",
      },
    ],
  }),
  component: InvestmentsPage,
});

function InvestmentsPage() {
  return (
    <PageShell>
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-12 text-center">
        <Reveal>
          <p className="text-xs uppercase tracking-widest text-primary mb-3">Investment Plans</p>
          <h1 className="text-4xl sm:text-6xl font-bold">
            Plans built for <span className="gradient-text">every investor</span>
          </h1>
          <p className="mt-5 text-muted-foreground">
            Choose a Product or VIP plan and start earning daily. All plans include instant
            activation once your deposit is confirmed.
          </p>
        </Reveal>
      </section>
      <PlanTables />
    </PageShell>
  );
}
