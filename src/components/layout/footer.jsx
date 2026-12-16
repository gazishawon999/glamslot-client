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
    <footer className="border-t border-[#2b2622]/10 bg-[#efe8df] text-[#2b2622]">
      <Container className="grid gap-12 py-14 lg:grid-cols-[1.2fr_0.7fr_0.8fr] lg:py-16">
        <div>
          <p className="font-display text-3xl text-[#1f1b18]">GlamSlot</p>
          <p className="mt-4 max-w-md text-base leading-8 text-[#5f5751]">
            A calm, considered booking experience for modern salons. Discover services,
            reserve your time, and arrive to something beautiful.
          </p>
          <p className="mt-8 text-xs uppercase tracking-[0.24em] text-[#8a6a4f]">
            Beauty, thoughtfully scheduled
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-[#1f1b18]">Quick Links</h2>
          <ul className="mt-5 space-y-3">
            {footerLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-[#5f5751] transition hover:text-[#1f1b18]">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-[#1f1b18]">Studio</h2>
          <ul className="mt-5 space-y-3 text-sm leading-7 text-[#5f5751]">
            <li>
              <span className="block text-[#1f1b18]">Visit</span>
              12 Rosewood Avenue, Dhaka
            </li>
            <li>
              <span className="block text-[#1f1b18]">Call</span>
              <a href="tel:+8801700000000" className="transition hover:text-[#1f1b18]">
                +880 1700-000000
              </a>
            </li>
            <li>
              <span className="block text-[#1f1b18]">Email</span>
              <a href="mailto:hello@glamslot.studio" className="transition hover:text-[#1f1b18]">
                hello@glamslot.studio
              </a>
            </li>
          </ul>
          <div className="mt-6 flex gap-4 text-sm text-[#5f5751]">
            <a href="https://www.instagram.com" target="_blank" rel="noreferrer" className="transition hover:text-[#1f1b18]">
              Instagram
            </a>
            <a href="https://www.facebook.com" target="_blank" rel="noreferrer" className="transition hover:text-[#1f1b18]">
              Facebook
            </a>
          </div>
        </div>
      </Container>
      <div className="border-t border-[#2b2622]/10">
        <Container className="flex flex-col gap-3 py-5 text-xs tracking-[0.02em] text-[#6b635c] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} GlamSlot. All rights reserved.</p>
          <p>Crafted for unhurried beauty appointments.</p>
        </Container>
      </div>
    </footer>
  );
}
