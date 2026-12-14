const TONES = {
  PRESENT: ['bg-emerald-50 text-emerald-700 ring-emerald-600/20', 'bg-emerald-500'],
  APPROVED: ['bg-emerald-50 text-emerald-700 ring-emerald-600/20', 'bg-emerald-500'],
  ACTIVE: ['bg-emerald-50 text-emerald-700 ring-emerald-600/20', 'bg-emerald-500'],
  ABSENT: ['bg-rose-50 text-rose-700 ring-rose-600/20', 'bg-rose-500'],
  REJECTED: ['bg-rose-50 text-rose-700 ring-rose-600/20', 'bg-rose-500'],
  PENDING: ['bg-amber-50 text-amber-800 ring-amber-600/25', 'bg-amber-500'],
  INACTIVE: ['bg-slate-100 text-slate-600 ring-slate-500/20', 'bg-slate-400'],
  ARCHIVED: ['bg-slate-100 text-slate-500 ring-slate-500/20', 'bg-slate-300'],
  UNMARKED: ['bg-slate-100 text-slate-600 ring-slate-500/20', 'bg-slate-400'],
  INFO: ['bg-blue-50 text-blue-700 ring-blue-600/20', 'bg-blue-500'],
};

export default function Badge({ status, children }) {
  const label = children ?? (status ? status.charAt(0) + status.slice(1).toLowerCase() : '');
  const [tone, dot] = TONES[status] ?? TONES.INFO;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tone}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden />
      {label}
    </span>
  );
}
