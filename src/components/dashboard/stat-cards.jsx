export function StatCards({ stats }) {
  return (
    <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4 xl:gap-5">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-[1.5rem] border border-line bg-cream p-5 shadow-warm-sm sm:p-6"
        >
          <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-faint">{stat.label}</dt>
          <dd className="mt-3 font-display text-3xl leading-none tabular-nums text-ink sm:text-4xl">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function StatCardsSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 xl:gap-5" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="rounded-[1.5rem] border border-line bg-cream p-5 shadow-warm-sm sm:p-6">
          <div className="h-3 w-20 animate-pulse rounded-full bg-line" />
          <div className="mt-4 h-9 w-14 animate-pulse rounded-full bg-line-faint" />
        </div>
      ))}
    </div>
  );
}
