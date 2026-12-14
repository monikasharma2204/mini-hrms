import { CalendarCheck, CircleSlash, ClipboardList, HelpCircle, UserCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import AttendanceChart from '../../components/dashboard/AttendanceChart';
import DepartmentBreakdown from '../../components/dashboard/DepartmentBreakdown';
import LeaveTable from '../../components/leaves/LeaveTable';
import ReviewLeaveModal from '../../components/leaves/ReviewLeaveModal';
import Card from '../../components/ui/Card';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import { EmptyState, QueryState } from '../../components/ui/States';
import { useGetAdminDashboardQuery } from '../../services/dashboardApi';
import { formatDate } from '../../utils/format';

const linkClass = 'rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50';

export default function AdminDashboard() {
  const query = useGetAdminDashboardQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const [reviewing, setReviewing] = useState(null);
  const d = query.data;

  return (
    <>
      <PageHeader
        title="Admin Dashboard"
        description={d ? `Live overview for ${formatDate(d.date)}` : 'Live overview'}
        actions={
          <>
            <Link to="/admin/attendance" className={linkClass}>
              Mark attendance
            </Link>
            <Link to="/admin/employees" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
              Manage employees
            </Link>
          </>
        }
      />
      <QueryState query={query}>
        {d && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
              <StatCard label="Total employees" value={d.employees.total} icon={Users} tone="navy" hint="Excluding archived" />
              <StatCard label="Active employees" value={d.employees.active} icon={UserCheck} tone="blue" />
              <StatCard label="Present today" value={d.today.present} icon={CalendarCheck} tone="green" />
              <StatCard label="Absent today" value={d.today.absent} icon={CircleSlash} tone="red" />
              <StatCard label="Not marked today" value={d.today.unmarked} icon={HelpCircle} tone="slate" hint="Not counted as absent" />
              <StatCard label="Pending leaves" value={d.pendingLeaves} icon={ClipboardList} tone="amber" />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <Card title="Attendance — last 7 days" className="lg:col-span-2">
                <AttendanceChart data={d.attendanceOverview} />
              </Card>
              <Card title="Departments">
                {d.departments.length ? <DepartmentBreakdown departments={d.departments} /> : <EmptyState title="No employees yet" />}
              </Card>
            </div>

            <Card
              title="Recent leave requests"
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
