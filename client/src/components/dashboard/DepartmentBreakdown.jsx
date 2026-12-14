/** Single-series magnitude -> simple labelled bars (no legend needed, values printed as text). */
export default function DepartmentBreakdown({ departments }) {
  const max = Math.max(...departments.map((d) => d.total), 1);
  return (
    <ul className="space-y-3">
      {departments.map((d) => (
        <li key={d.department}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="font-medium text-slate-700">{d.department}</span>
            <span className="text-slate-500">
              {d.active} active / {d.total}
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100" title={`${d.department}: ${d.total} employees`}>
            <div className="h-2 rounded-full bg-blue-600" style={{ width: `${(d.total / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
