import Link from "next/link";
import Container from "@/components/ui/container";

const footerLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Services", href: "/services" },
  { label: "Sign In", href: "/sign-in" },
  { label: "Sign Up", href: "/sign-up" },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-paper-warm text-ink-soft">
      <Container className="grid gap-12 py-14 lg:grid-cols-[1.2fr_0.7fr_0.8fr] lg:py-16">
        <div>
          <p className="font-display text-3xl text-ink">GlamSlot</p>
          <p className="mt-4 max-w-md text-base leading-8 text-muted">
            A calm, considered booking experience for modern salons. Discover services,
            reserve your time, and arrive to something beautiful.
          </p>
          <p className="mt-8 text-xs uppercase tracking-[0.24em] text-accent">
            Beauty, thoughtfully scheduled
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-ink">Quick Links</h2>
          <ul className="mt-5 space-y-3">
            {footerLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="rounded text-sm text-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-ink">Studio</h2>
          <ul className="mt-5 space-y-3 text-sm leading-7 text-muted">
            <li>
              <span className="block text-ink">Visit</span>
              12 Rosewood Avenue, Dhaka
            </li>
            <li>
              <span className="block text-ink">Call</span>
              <a href="tel:+8801700000000" className="rounded px-0.5 transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                +880 1700-000000
              </a>
            </li>
            <li>
              <span className="block text-ink">Email</span>
              <a href="mailto:hello@glamslot.studio" className="rounded px-0.5 transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                hello@glamslot.studio
              </a>
            </li>
          </ul>
          <div className="mt-6 flex gap-4 text-sm text-muted">
            <a href="https://www.instagram.com" target="_blank" rel="noreferrer" className="rounded px-0.5 transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              Instagram
            </a>
            <a href="https://www.facebook.com" target="_blank" rel="noreferrer" className="rounded px-0.5 transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              Facebook
            </a>
          </div>
        </div>
      </Container>
      <div className="border-t border-line">
        <Container className="flex flex-col gap-3 py-5 text-xs tracking-[0.02em] text-taupe-deep sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} GlamSlot. All rights reserved.</p>
          <p>Crafted for unhurried beauty appointments.</p>
        </Container>
      </div>
    </footer>
  );
}
