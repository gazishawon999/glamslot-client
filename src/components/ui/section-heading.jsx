export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  className = "",
}) {
  const alignment = align === "center" ? "mx-auto text-center" : "";
  const isDark = tone === "dark";

  return (
    <div className={`max-w-2xl ${alignment} ${className}`.trim()}>
      {eyebrow ? (
        <p
          className={`mb-4 text-xs font-semibold uppercase tracking-[0.28em] ${
            isDark ? "text-sand-num" : "text-accent"
          }`}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2
        className={`font-display text-3xl leading-tight text-balance sm:text-4xl lg:text-5xl ${
          isDark ? "text-paper" : "text-ink"
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p className={`mt-5 text-base leading-8 sm:text-lg ${isDark ? "text-cream-muted" : "text-muted"}`}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
