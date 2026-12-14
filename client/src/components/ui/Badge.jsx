const TONES = {
  PRESENT: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  APPROVED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  ACTIVE: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  ABSENT: 'bg-red-50 text-red-700 ring-red-600/20',
  REJECTED: 'bg-red-50 text-red-700 ring-red-600/20',
  PENDING: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  INACTIVE: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  ARCHIVED: 'bg-slate-100 text-slate-500 ring-slate-500/20',
  UNMARKED: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  INFO: 'bg-blue-50 text-blue-700 ring-blue-600/20',
};

export default function Badge({ status, children }) {
  const label = children ?? (status ? status.charAt(0) + status.slice(1).toLowerCase() : '');
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${TONES[status] ?? TONES.INFO}`}>
      {label}
    </span>
  );
}
