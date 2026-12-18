import Link from "next/link";

const baseStyles =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium tracking-[0.01em] transition duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-60 active:translate-y-px";

const variants = {
  primary: "bg-accent-deep text-paper hover:brightness-110",
  secondary: "border border-line-strong bg-transparent text-ink-soft hover:border-accent hover:text-accent",
  ghost: "px-3 py-2 text-ink-soft hover:bg-line-faint",
  danger: "bg-error text-paper hover:brightness-95",
};

function classes(variant, className) {
  return `${baseStyles} ${variants[variant] || variants.primary} ${className}`.trim();
}

export function Button({ variant = "primary", className = "", type = "button", ...props }) {
  return <button type={type} className={classes(variant, className)} {...props} />;
}

export function ButtonLink({ href, variant = "primary", className = "", children, ...props }) {
  return (
    <Link href={href} className={classes(variant, className)} {...props}>
      {children}
    </Link>
  );
}
