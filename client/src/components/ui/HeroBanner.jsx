/** Gradient welcome banner used at the top of the dashboards. */
export default function HeroBanner({ eyebrow, title, subtitle, actions, children }) {
  return (
    <section className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-blue-800 to-indigo-700 p-6 text-white shadow-xl shadow-blue-900/20 sm:p-8">
      <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-indigo-400/20 blur-3xl" aria-hidden />
      <svg className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-[0.07]" aria-hidden>
        <defs>
          <pattern id="hero-dots" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.5" fill="white" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hero-dots)" />
      </svg>

      <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          {eyebrow && <p className="text-xs font-semibold uppercase tracking-widest text-blue-200">{eyebrow}</p>}
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-2 max-w-xl text-sm text-blue-100/90">{subtitle}</p>}
          {children}
        </div>
        {actions && <div className="flex shrink-0 flex-col gap-2 sm:flex-row [&>*]:whitespace-nowrap">{actions}</div>}
      </div>
    </section>
  );
}
