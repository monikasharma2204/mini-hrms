export default function Card({ title, icon: Icon, action, className = '', children }) {
  return (
    <section className={`rounded-2xl border border-slate-200/80 bg-white shadow-card ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5 sm:px-5">
          {title && (
            <h2 className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              {Icon && (
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
              )}
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}
