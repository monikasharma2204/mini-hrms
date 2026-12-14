import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatShortDate, formatWeekday } from '../../utils/format';

// Validated palette (CVD-safe pair); identity also carried by legend + tooltip text.
const SERIES = { present: '#2563eb', absent: '#f59e0b' };

export default function AttendanceChart({ data }) {
  const rows = data.map((d) => ({ ...d, label: `${formatWeekday(d.date)} ${formatShortDate(d.date)}` }));
  return (
    <div className="h-64 w-full" role="img" aria-label="Present and absent employees per day for the last 7 days">
      <ResponsiveContainer>
        <BarChart data={rows} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} />
          <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: 8, fontSize: 12, borderColor: '#e2e8f0' }} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: '#334155' }} />
          <Bar dataKey="present" name="Present" stackId="a" fill={SERIES.present} stroke="#fff" strokeWidth={2} isAnimationActive={false} />
          <Bar dataKey="absent" name="Absent" stackId="a" fill={SERIES.absent} stroke="#fff" strokeWidth={2} radius={[4, 4, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
