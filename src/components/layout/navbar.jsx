"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { publicNavLinks } from "@/constants/navigation";
import Container from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";

function isActive(pathname, href) {
  if (href === "/") return pathname === "/";
  return pathname === href;
}

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#2b2622]/10 bg-[#f7f3ee]/92 backdrop-blur-md">
      <Container className="flex min-h-20 items-center justify-between gap-6 py-4">
        <Link href="/" className="group inline-flex flex-col" aria-label="GlamSlot home">
          <span className="font-display text-2xl tracking-[0.02em] text-[#1f1b18]">GlamSlot</span>
          <span className="text-[11px] uppercase tracking-[0.32em] text-[#8a6a4f]">Salon Studio</span>
        </Link>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#2b2622]/15 text-[#2b2622] transition hover:border-[#8a6a4f] hover:text-[#8a6a4f] md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">Menu</span>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            {open ? (
              <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
            ) : (
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {publicNavLinks.slice(0, 2).map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm tracking-[0.01em] transition ${
                  active ? "text-[#1f1b18]" : "text-[#5f5751] hover:text-[#1f1b18]"
                }`}
              >
                <span className="relative">
                  {link.label}
                  <span className={`absolute -bottom-2 left-0 h-px bg-[#8a6a4f] transition-all ${active ? "w-full" : "w-0"}`} />
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ButtonLink href="/sign-in" variant="ghost" className="px-4">
            Sign In
          </ButtonLink>
          <ButtonLink href="/sign-up" variant="primary">
            Sign Up
          </ButtonLink>
        </div>
      </Container>

      <div
        id="mobile-nav"
        className={`border-t border-[#2b2622]/10 bg-[#f7f3ee] md:hidden ${open ? "block" : "hidden"}`}
      >
        <Container className="flex flex-col gap-2 py-5">
          {publicNavLinks.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`rounded-2xl px-4 py-3 text-sm transition ${
                  active ? "bg-[#2b2622] text-[#f8f4ef]" : "text-[#3f3a35] hover:bg-[#2b2622]/5"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </Container>
      </div>
    </header>
  );
}
