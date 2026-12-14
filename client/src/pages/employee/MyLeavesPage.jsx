import { CalendarPlus } from 'lucide-react';
import { useState } from 'react';
import ApplyLeaveModal from '../../components/leaves/ApplyLeaveModal';
import LeaveTable from '../../components/leaves/LeaveTable';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import FilterBar from '../../components/ui/FilterBar';
import { Select } from '../../components/ui/FormField';
import PageHeader from '../../components/ui/PageHeader';
import Pagination from '../../components/ui/Pagination';
import { QueryState } from '../../components/ui/States';
import { useGetLeavesQuery } from '../../services/leavesApi';
import { LEAVE_STATUSES } from '../../utils/constants';
import { titleCase } from '../../utils/format';

export default function MyLeavesPage() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [applying, setApplying] = useState(false);
  const query = useGetLeavesQuery({ status, page, limit: 10 });
  const items = query.data?.items ?? [];

  return (
    <>
      <PageHeader
        title="My Leaves"
        description="Apply for leave and track the status of your requests."
        actions={
          <Button icon={CalendarPlus} onClick={() => setApplying(true)}>
            Apply for leave
          </Button>
        }
      />
      <Card>
        <FilterBar>
          <Select
            label="Status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            placeholder="All statuses"
            options={LEAVE_STATUSES.map((s) => ({ value: s, label: titleCase(s) }))}
          />
        </FilterBar>
        <QueryState query={query} isEmpty={!items.length} emptyTitle="No leave requests" emptyMessage="Requests you submit will appear here with their status.">
          <LeaveTable leaves={items} />
          <Pagination pagination={query.data?.pagination} onPageChange={setPage} />
        </QueryState>
      </Card>
      <ApplyLeaveModal open={applying} onClose={() => setApplying(false)} />
    </>
  );
}
