import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { Reveal } from "@/components/site/Reveal";
import { Mail, Phone, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact PrimeVest" },
      {
        name: "description",
        content: "Get in touch with the PrimeVest team. Email, phone, and support form.",
      },
      { property: "og:title", content: "Contact PrimeVest" },
      {
        property: "og:description",
        content: "We're here 24/7 to help you invest with confidence.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [sending, setSending] = useState(false);
  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <Reveal>
          <p className="text-xs uppercase tracking-widest text-primary mb-3">Contact Us</p>
          <h1 className="text-4xl sm:text-5xl font-bold">
            Talk to <span className="gradient-text">our team</span>
          </h1>
          <p className="mt-5 text-muted-foreground">
            We're available 24/7 to answer your questions.
          </p>
          <ul className="mt-8 space-y-4">
            <li className="glass p-4 flex items-center gap-3">
              <Mail className="text-primary" size={20} />
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="font-semibold">support@primevest.com</p>
              </div>
            </li>
            <li className="glass p-4 flex items-center gap-3">
              <Phone className="text-primary" size={20} />
              <div>
                <p className="text-xs text-muted-foreground">Phone</p>
                <p className="font-semibold">+234 800 123 4397</p>
              </div>
            </li>
          </ul>
        </Reveal>
        <Reveal delay={0.1}>
          <form
            className="glass p-6 lg:p-8 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setSending(true);
              setTimeout(() => {
                setSending(false);
                toast.success("Message sent. We'll respond shortly.");
                (e.target as HTMLFormElement).reset();
              }, 800);
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm text-muted-foreground">Name</span>
                <input
                  required
                  className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:border-primary outline-none"
                />
              </label>
              <label className="block">
                <span className="text-sm text-muted-foreground">Email</span>
                <input
                  required
                  type="email"
                  className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:border-primary outline-none"
                />
              </label>
            </div>
            <label className="block">
              <span className="text-sm text-muted-foreground">Subject</span>
              <input
                required
                className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:border-primary outline-none"
              />
            </label>
            <label className="block">
              <span className="text-sm text-muted-foreground">Message</span>
              <textarea
                required
                rows={5}
                className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:border-primary outline-none"
              />
            </label>
            <button
              disabled={sending}
              type="submit"
              className="w-full inline-flex justify-center items-center gap-2 px-6 py-3 rounded-xl btn-primary-glow font-semibold disabled:opacity-60"
            >
              <Send size={16} /> {sending ? "Sending..." : "Send message"}
            </button>
          </form>
        </Reveal>
      </section>
    </PageShell>
  );
}
