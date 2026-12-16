import Link from "next/link";

const baseStyles =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium tracking-[0.01em] transition duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a6a4f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f3ee] disabled:pointer-events-none disabled:opacity-60";

const variants = {
  primary: "bg-[#2b2622] text-[#f8f4ef] hover:bg-[#8a6a4f]",
  secondary: "border border-[#2b2622]/20 bg-transparent text-[#2b2622] hover:border-[#8a6a4f] hover:text-[#8a6a4f]",
  ghost: "px-3 py-2 text-[#2b2622] hover:bg-[#2b2622]/5",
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
