import { Link } from "@tanstack/react-router";
import {
  Facebook,
  Instagram,
  Send,
  Twitter,
  Mail,
  Phone,
  Landmark,
  CreditCard,
} from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/5 bg-[color:var(--surface)]/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14 grid gap-10 md:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl btn-primary-glow font-display font-bold">
              P
            </div>
            <span className="font-display text-xl font-bold">
              Prime<span className="gradient-text">Vest</span>
            </span>
          </Link>
          <p className="mt-4 text-sm text-muted-foreground">
            PrimeVest is a registered investment platform offering secure and profitable investment
            opportunities.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/" className="hover:text-foreground">
                Home
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-foreground">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/investments" className="hover:text-foreground">
                Investments
              </Link>
            </li>
            <li>
              <Link to="/how-it-works" className="hover:text-foreground">
                How It Works
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-4">Support</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/faq" className="hover:text-foreground">
                FAQ
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-foreground">
                Contact Us
              </Link>
            </li>
            <li>
              <Link to="/affiliate" className="hover:text-foreground">
                Affiliate
              </Link>
            </li>
            <li>
              <Link to="/withdrawal-policy" className="hover:text-foreground">
                Withdrawal Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-foreground">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-4">Contact</h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <Mail size={16} className="text-primary" /> support@primevest.com
            </li>
            <li className="flex items-center gap-2">
              <Phone size={16} className="text-primary" /> +234 800 123 4397
            </li>
          </ul>
          <div className="mt-5">
            <p className="text-xs text-muted-foreground mb-2">We Accept</p>
            <div className="flex items-center gap-2">
              <span className="glass px-3 py-2 text-xs flex items-center gap-1">
                <CreditCard size={14} /> Mastercard
              </span>
              <span className="glass px-3 py-2 text-xs flex items-center gap-1">
                <Landmark size={14} /> Bank Transfer
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} PrimeVest. All rights reserved.
          </p>
          <div className="flex items-center gap-3 text-muted-foreground">
            <a
              href="#"
              aria-label="Facebook"
              className="p-2 rounded-lg hover:bg-white/5 hover:text-foreground"
            >
              <Facebook size={16} />
            </a>
            <a
              href="#"
              aria-label="Twitter"
              className="p-2 rounded-lg hover:bg-white/5 hover:text-foreground"
            >
              <Twitter size={16} />
            </a>
            <a
              href="#"
              aria-label="Telegram"
              className="p-2 rounded-lg hover:bg-white/5 hover:text-foreground"
            >
              <Send size={16} />
            </a>
            <a
              href="#"
              aria-label="Instagram"
              className="p-2 rounded-lg hover:bg-white/5 hover:text-foreground"
            >
              <Instagram size={16} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
