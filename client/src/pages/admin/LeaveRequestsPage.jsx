import { useState } from 'react';
import LeaveTable from '../../components/leaves/LeaveTable';
import ReviewLeaveModal from '../../components/leaves/ReviewLeaveModal';
import Card from '../../components/ui/Card';
import FilterBar from '../../components/ui/FilterBar';
import { Select } from '../../components/ui/FormField';
import PageHeader from '../../components/ui/PageHeader';
import Pagination from '../../components/ui/Pagination';
import { QueryState } from '../../components/ui/States';
import { useGetEmployeeOptionsQuery } from '../../services/employeesApi';
import { useGetLeavesQuery } from '../../services/leavesApi';
import { LEAVE_STATUSES, LEAVE_TYPES } from '../../utils/constants';
import { titleCase } from '../../utils/format';

export default function LeaveRequestsPage() {
  const [filters, setFilters] = useState({ status: 'PENDING', leaveType: '', employee: '' });
  const [page, setPage] = useState(1);
  const [reviewing, setReviewing] = useState(null);
  const employees = useGetEmployeeOptionsQuery();
  const query = useGetLeavesQuery({ ...filters, page, limit: 10 });
  const set = (e) => {
    setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));
    setPage(1);
  };
  const items = query.data?.items ?? [];

  return (
    <>
      <PageHeader title="Leave Requests" description="Review, approve or reject employee leave requests. Each request can be reviewed once." />
      <Card>
        <FilterBar>
          <Select label="Status" name="status" value={filters.status} onChange={set} placeholder="All statuses" options={LEAVE_STATUSES.map((s) => ({ value: s, label: titleCase(s) }))} />
          <Select label="Leave type" name="leaveType" value={filters.leaveType} onChange={set} placeholder="All types" options={LEAVE_TYPES.map((s) => ({ value: s, label: titleCase(s) }))} />
          <Select label="Employee" name="employee" value={filters.employee} onChange={set} placeholder="All employees" options={(employees.data ?? []).map((e) => ({ value: e._id, label: `${e.fullName} (${e.employeeId})` }))} />
        </FilterBar>
        <QueryState query={query} isEmpty={!items.length} emptyTitle="No leave requests" emptyMessage="Nothing matches the selected filters.">
          <LeaveTable leaves={items} showEmployee onReview={setReviewing} />
          <Pagination pagination={query.data?.pagination} onPageChange={setPage} />
        </QueryState>
      </Card>
      <ReviewLeaveModal key={reviewing?._id} leave={reviewing} onClose={() => setReviewing(null)} />
    </>
  );
}
