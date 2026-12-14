import { CalendarCheck, CalendarPlus, CircleSlash, Clock, ClipboardCheck } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import ApplyLeaveModal from '../../components/leaves/ApplyLeaveModal';
import LeaveTable from '../../components/leaves/LeaveTable';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import { EmptyState, QueryState } from '../../components/ui/States';
import { Table, Td } from '../../components/ui/Table';
import { useGetEmployeeDashboardQuery } from '../../services/dashboardApi';
import { formatDate, formatWeekday } from '../../utils/format';

export default function EmployeeDashboard() {
  const query = useGetEmployeeDashboardQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const [applying, setApplying] = useState(false);
  const d = query.data;

  return (
    <>
      <PageHeader
        title={d ? `Hello, ${d.profile.fullName.split(' ')[0]}` : 'My Dashboard'}
        description={d ? `Today is ${formatDate(d.date)}` : undefined}
        actions={
          <Button icon={CalendarPlus} onClick={() => setApplying(true)}>
            Apply for leave
          </Button>
        }
      />
      <QueryState query={query}>
        {d && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-3">
              <Card title="My profile">
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    ['Employee ID', d.profile.employeeId],
                    ['Department', d.profile.department],
                    ['Designation', d.profile.designation],
                    ['Joined', formatDate(d.profile.joiningDate)],
                    ['Email', d.profile.email],
                    ['Phone', d.profile.phone],
                  ].map(([k, v]) => (
                    <div key={k} className="min-w-0">
                      <dt className="text-slate-500">{k}</dt>
                      <dd className="truncate font-medium text-navy-900" title={v}>
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Card>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2">
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:col-span-2">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Today&apos;s attendance</p>
                    <div className="mt-1 flex items-center gap-2">
                      <Badge status={d.today.status}>{d.today.status === 'UNMARKED' ? 'Not marked yet' : undefined}</Badge>
                      {d.today.record?.checkIn && (
                        <span className="text-sm text-slate-500">
                          {d.today.record.checkIn} – {d.today.record.checkOut ?? '…'}
                        </span>
                      )}
                    </div>
                  </div>
                  <Link to="/employee/attendance" className="text-sm font-medium text-blue-600 hover:underline">
                    View history
                  </Link>
                </div>
                <StatCard label="Days present" value={d.attendance.present} icon={CalendarCheck} tone="green" />
                <StatCard label="Days absent" value={d.attendance.absent} icon={CircleSlash} tone="red" />
                <StatCard label="Pending leaves" value={d.leaves.PENDING} icon={Clock} tone="amber" />
                <StatCard label="Approved leaves" value={d.leaves.APPROVED} icon={ClipboardCheck} tone="blue" />
              </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-5">
              <Card title="Recent attendance" className="xl:col-span-2">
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
                className="xl:col-span-3"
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
