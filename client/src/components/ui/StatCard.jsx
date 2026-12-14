const TONES = {
  blue: { icon: 'from-blue-500 to-blue-600 shadow-blue-500/30', glow: 'bg-blue-500' },
  navy: { icon: 'from-navy-600 to-navy-900 shadow-navy-900/30', glow: 'bg-navy-600' },
  green: { icon: 'from-emerald-400 to-emerald-600 shadow-emerald-500/30', glow: 'bg-emerald-500' },
  red: { icon: 'from-rose-400 to-rose-600 shadow-rose-500/30', glow: 'bg-rose-500' },
  amber: { icon: 'from-amber-400 to-orange-500 shadow-amber-500/30', glow: 'bg-amber-500' },
  slate: { icon: 'from-slate-400 to-slate-600 shadow-slate-500/30', glow: 'bg-slate-500' },
};

export default function StatCard({ label, value, icon: Icon, tone = 'blue', hint }) {
  const t = TONES[tone] ?? TONES.blue;
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-card-hover sm:p-5">
      {/* soft colour wash in the corner */}
      <div className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-10 blur-xl transition-opacity group-hover:opacity-20 ${t.glow}`} aria-hidden />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase leading-snug tracking-wide text-slate-500 sm:truncate sm:text-xs" title={label}>{label}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 tabular-nums sm:text-3xl">{value}</p>
          {hint && <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:truncate">{hint}</p>}
        </div>
        {Icon && (
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 bg-gradient-to-br text-white shadow-lg ${t.icon}`}>
            <Icon className="h-5 w-5" aria-hidden />
          </div>
        )}
      </div>
    </div>
  );
}
