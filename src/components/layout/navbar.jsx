"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { publicNavLinks } from "@/constants/navigation";
import Container from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { useAuth } from "@/components/providers/AuthProvider";
import { notify } from "@/lib/toast";
import { getRoleDashboard } from "@/lib/redirect";

function isActive(pathname, href) {
  if (href === "/") return pathname === "/";
  return pathname === href;
}

function UserInitial({ name }) {
  const initial = (name || "?").trim().charAt(0).toUpperCase() || "?";
  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent font-display text-base text-paper"
    >
      {initial}
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isPending, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef(null);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!menuOpen) return undefined;

    const onPointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    setMenuOpen(false);
    setOpen(false);
    await signOut();
    notify.success("You have been signed out.");
    router.push("/");
    router.refresh();
    setSigningOut(false);
  };

  const dashboardHref = getRoleDashboard(user?.role);
  const mobileLinks = user
    ? publicNavLinks.filter((link) => link.href !== "/sign-in" && link.href !== "/sign-up")
    : publicNavLinks;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/92 backdrop-blur-md">
      <Container className="flex min-h-20 items-center justify-between gap-6 py-4">
        <Link href="/" className="group inline-flex flex-col" aria-label="GlamSlot home">
          <span className="font-display text-2xl tracking-[0.02em] text-ink">GlamSlot</span>
          <span className="text-[11px] uppercase tracking-[0.32em] text-accent">Salon Studio</span>
        </Link>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-ink-soft transition hover:border-accent hover:text-accent md:hidden"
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
                className={`rounded-full px-1 py-1 text-sm tracking-[0.01em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  active ? "text-ink" : "text-muted hover:text-ink"
                }`}
              >
                <span className="relative">
                  {link.label}
                  <span className={`absolute -bottom-2 left-0 h-px bg-accent transition-[width] ${active ? "w-full" : "w-0"}`} />
                </span>
              </Link>
            );
          })}
          {user ? (
            <Link
              href={dashboardHref}
              className={`rounded-full px-1 py-1 text-sm tracking-[0.01em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                isActive(pathname, dashboardHref) ? "text-ink" : "text-muted hover:text-ink"
              }`}
            >
              <span className="relative">
                Dashboard
                <span className={`absolute -bottom-2 left-0 h-px bg-accent transition-[width] ${isActive(pathname, dashboardHref) ? "w-full" : "w-0"}`} />
              </span>
            </Link>
          ) : null}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isPending ? (
            <span className="h-11 w-44 animate-pulse rounded-full bg-line-faint" aria-hidden="true" />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((value) => !value)}
                className="inline-flex items-center gap-3 rounded-full border border-line bg-white/50 py-1.5 pl-1.5 pr-4 text-sm font-medium text-ink-soft transition hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
              >
                <UserInitial name={user.name} />
                <span className="max-w-32 truncate">{user.name || "Account"}</span>
                <svg viewBox="0 0 24 24" className={`h-4 w-4 transition-transform ${menuOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {menuOpen ? (
                <div
                  role="menu"
                  aria-label="Account menu"
                  className="absolute right-0 top-[calc(100%+10px)] w-64 rounded-2xl border border-line bg-white p-2 shadow-[0_24px_50px_-20px_rgba(43,38,34,0.4)]"
                >
                  <div className="px-3 pb-2 pt-2">
                    <p className="truncate text-sm font-medium text-ink">{user.name || "GlamSlot account"}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                    <p className="mt-1 text-xs capitalize text-accent">{user.role || "customer"}</p>
                  </div>
                  <div className="my-1 h-px bg-line" />
                  <Link
                    role="menuitem"
                    href={dashboardHref}
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-xl px-3 py-2.5 text-sm text-ink-soft transition hover:bg-line-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    My Dashboard
                  </Link>
                  <Link
                    role="menuitem"
                    href="/services"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-xl px-3 py-2.5 text-sm text-ink-soft transition hover:bg-line-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    Browse Services
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="block w-full rounded-xl px-3 py-2.5 text-left text-sm text-ink-soft transition hover:bg-line-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60"
                  >
                    {signingOut ? "Signing out…" : "Sign Out"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <ButtonLink href="/sign-in" variant="ghost" className="px-4">
                Sign In
              </ButtonLink>
              <ButtonLink href="/sign-up" variant="primary">
                Sign Up
              </ButtonLink>
            </>
          )}
        </div>
      </Container>

      <div
        id="mobile-nav"
        className={`border-t border-line bg-paper md:hidden ${open ? "block" : "hidden"}`}
      >
        <Container className="flex flex-col gap-2 py-5">
          {user ? (
            <div className="mb-2 flex items-center gap-3 rounded-2xl px-3 py-2">
              <UserInitial name={user.name} />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{user.name || "GlamSlot account"}</p>
                <p className="truncate text-xs text-muted">{user.email}</p>
              </div>
            </div>
          ) : null}
          {mobileLinks.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`rounded-2xl px-4 py-3 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  active ? "bg-ink-soft text-paper" : "text-ink-mid hover:bg-line-faint"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          {user ? (
            <>
              <Link
                href={dashboardHref}
                onClick={() => setOpen(false)}
                className={`rounded-2xl px-4 py-3 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive(pathname, dashboardHref) ? "bg-ink-soft text-paper" : "text-ink-mid hover:bg-line-faint"
                }`}
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="rounded-2xl px-4 py-3 text-left text-sm text-ink-mid transition hover:bg-line-faint disabled:opacity-60"
              >
                {signingOut ? "Signing out…" : "Sign Out"}
              </button>
            </>
          ) : null}
        </Container>
      </div>
    </header>
  );
}
