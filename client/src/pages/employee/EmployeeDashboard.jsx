import { CalendarCheck, CalendarDays, CalendarPlus, CircleSlash, Clock, ClipboardCheck, History, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import ApplyLeaveModal from '../../components/leaves/ApplyLeaveModal';
import LeaveTable from '../../components/leaves/LeaveTable';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import HeroBanner from '../../components/ui/HeroBanner';
import StatCard from '../../components/ui/StatCard';
import { EmptyState, QueryState } from '../../components/ui/States';
import { Table, Td } from '../../components/ui/Table';
import { useGetEmployeeDashboardQuery } from '../../services/dashboardApi';
import { formatDate, formatWeekday, initials } from '../../utils/format';

export default function EmployeeDashboard() {
  const query = useGetEmployeeDashboardQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const [applying, setApplying] = useState(false);
  const d = query.data;

  return (
    <>
      <HeroBanner
        eyebrow="Employee portal"
        title={d ? `Hello, ${d.profile.fullName.split(' ')[0]} 👋` : 'My Dashboard'}
        subtitle={d ? `Today is ${formatDate(d.date)}. Here's your attendance and leave at a glance.` : undefined}
        actions={
          <button
            type="button"
            onClick={() => setApplying(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 shadow-lg transition hover:bg-blue-50 active:scale-[0.98]"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden /> Apply for leave
          </button>
        }
      >
        {d && (
          <div className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-sm ring-1 ring-white/20 backdrop-blur">
            <span className="text-blue-100">Today&apos;s attendance:</span>
            <Badge status={d.today.status}>{d.today.status === 'UNMARKED' ? 'Not marked yet' : undefined}</Badge>
            {d.today.record?.checkIn && (
              <span className="text-blue-100">
                {d.today.record.checkIn} – {d.today.record.checkOut ?? '…'}
              </span>
            )}
          </div>
        )}
      </HeroBanner>
      <QueryState query={query}>
        {d && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-3">
              <Card title="My profile" icon={UserRound}>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-lg font-bold text-white shadow-lg shadow-blue-500/25">
                    {initials(d.profile.fullName)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-navy-900">{d.profile.fullName}</p>
                    <p className="truncate text-sm text-slate-500">
                      {d.profile.designation} · {d.profile.department}
                    </p>
                  </div>
                </div>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-3 border-t border-slate-100 pt-4 text-sm">
                  {[
                    ['Employee ID', d.profile.employeeId],
                    ['Joined', formatDate(d.profile.joiningDate)],
                    ['Email', d.profile.email],
                    ['Phone', d.profile.phone],
                  ].map(([k, v]) => (
                    <div key={k} className="min-w-0">
                      <dt className="text-xs text-slate-500">{k}</dt>
                      <dd className="truncate font-medium text-navy-900" title={v}>
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
                <Link to="/employee/attendance" className="mt-4 inline-flex text-sm font-semibold text-blue-600 hover:underline">
                  View attendance history →
                </Link>
              </Card>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-2">
                <StatCard label="Days present" value={d.attendance.present} icon={CalendarCheck} tone="green" />
                <StatCard label="Days absent" value={d.attendance.absent} icon={CircleSlash} tone="red" />
                <StatCard label="Pending leaves" value={d.leaves.PENDING} icon={Clock} tone="amber" />
                <StatCard label="Approved leaves" value={d.leaves.APPROVED} icon={ClipboardCheck} tone="blue" />
              </div>
            </div>

            <div className="grid gap-6">
              <Card title="Recent attendance" icon={History}>
                {d.recentAttendance.length ? (
                  <Table columns={[{ label: 'Date' }, { label: 'Status' }, { label: 'Hours' }]} caption="Recent attendance">
                    {d.recentAttendance.map((r) => (
                      <tr key={r._id}>
                        <Td>
                          {formatWeekday(r.date)}, {formatDate(r.date)}
                        </Td>
                        <Td>
                          <Badge status={r.status} />
                        </Td>
                        <Td className="text-slate-500">{r.checkIn ? `${r.checkIn} – ${r.checkOut ?? '…'}` : '—'}</Td>
                      </tr>
                    ))}
                  </Table>
                ) : (
                  <EmptyState title="No attendance yet" />
                )}
              </Card>
              <Card
                title="Recent leave requests"
                icon={CalendarDays}
                action={
                  <Link to="/employee/leaves" className="text-sm font-medium text-blue-600 hover:underline">
                    View all
                  </Link>
                }
              >
                {d.recentLeaves.length ? (
                  <LeaveTable leaves={d.recentLeaves} />
                ) : (
                  <EmptyState title="No leave requests yet" action={<Button size="sm" onClick={() => setApplying(true)}>Apply for leave</Button>} />
                )}
              </Card>
            </div>
          </div>
        )}
      </QueryState>
      <ApplyLeaveModal open={applying} onClose={() => setApplying(false)} />
    </>
  );
}
