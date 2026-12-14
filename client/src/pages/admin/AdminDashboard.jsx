import { BarChart3, Building, CalendarCheck, CircleSlash, ClipboardList, HelpCircle, UserCheck, UserPlus, Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import AttendanceChart from '../../components/dashboard/AttendanceChart';
import DepartmentBreakdown from '../../components/dashboard/DepartmentBreakdown';
import LeaveTable from '../../components/leaves/LeaveTable';
import ReviewLeaveModal from '../../components/leaves/ReviewLeaveModal';
import Card from '../../components/ui/Card';
import HeroBanner from '../../components/ui/HeroBanner';
import StatCard from '../../components/ui/StatCard';
import { EmptyState, QueryState } from '../../components/ui/States';
import { useGetAdminDashboardQuery } from '../../services/dashboardApi';
import { formatDate } from '../../utils/format';

const heroLink = 'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98]';

export default function AdminDashboard() {
  const query = useGetAdminDashboardQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const [reviewing, setReviewing] = useState(null);
  const d = query.data;

  return (
    <>
      <HeroBanner
        eyebrow="Admin dashboard"
        title="Welcome back 👋"
        subtitle={
          d
            ? `Live overview for ${formatDate(d.date)} — ${d.today.present} present, ${d.today.unmarked} not marked yet and ${d.pendingLeaves} leave request${d.pendingLeaves === 1 ? '' : 's'} waiting for you.`
            : 'Live overview of your people, attendance and leave.'
        }
        actions={
          <>
            <Link to="/admin/attendance" className={`${heroLink} border border-white/25 bg-white/10 text-white backdrop-blur hover:bg-white/20`}>
              <CalendarCheck className="h-4 w-4" aria-hidden /> Mark attendance
            </Link>
            <Link to="/admin/employees" className={`${heroLink} bg-white text-navy-900 shadow-lg hover:bg-blue-50`}>
              <UserPlus className="h-4 w-4" aria-hidden /> Manage employees
            </Link>
          </>
        }
      />
      <QueryState query={query}>
        {d && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 2xl:grid-cols-6">
              <StatCard label="Total employees" value={d.employees.total} icon={Users} tone="navy" hint="Excluding archived" />
              <StatCard label="Active employees" value={d.employees.active} icon={UserCheck} tone="blue" />
              <StatCard label="Present today" value={d.today.present} icon={CalendarCheck} tone="green" />
              <StatCard label="Absent today" value={d.today.absent} icon={CircleSlash} tone="red" />
              <StatCard label="Not marked today" value={d.today.unmarked} icon={HelpCircle} tone="slate" hint="Not counted as absent" />
              <StatCard label="Pending leaves" value={d.pendingLeaves} icon={ClipboardList} tone="amber" />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <Card title="Attendance — last 7 days" icon={BarChart3} className="lg:col-span-2">
                <AttendanceChart data={d.attendanceOverview} />
              </Card>
              <Card title="Departments" icon={Building}>
                {d.departments.length ? <DepartmentBreakdown departments={d.departments} /> : <EmptyState title="No employees yet" />}
              </Card>
            </div>

            <Card
              title="Recent leave requests"
              icon={ClipboardList}
              action={
                <Link to="/admin/leaves" className="text-sm font-medium text-blue-600 hover:underline">
                  View all
                </Link>
              }
            >
              {d.recentLeaves.length ? (
                <LeaveTable leaves={d.recentLeaves} showEmployee onReview={setReviewing} />
              ) : (
                <EmptyState title="No leave requests yet" />
              )}
            </Card>
          </div>
        )}
      </QueryState>
      <ReviewLeaveModal key={reviewing?._id} leave={reviewing} onClose={() => setReviewing(null)} />
    </>
  );
}
