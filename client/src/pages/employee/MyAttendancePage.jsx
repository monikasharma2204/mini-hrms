import { CalendarCheck, CircleSlash } from 'lucide-react';
import { useState } from 'react';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import FilterBar from '../../components/ui/FilterBar';
import { Input, Select } from '../../components/ui/FormField';
import PageHeader from '../../components/ui/PageHeader';
import Pagination from '../../components/ui/Pagination';
import StatCard from '../../components/ui/StatCard';
import { QueryState } from '../../components/ui/States';
import { Table, Td } from '../../components/ui/Table';
import { useGetMyAttendanceQuery } from '../../services/attendanceApi';
import { formatDate, formatWeekday, todayInput } from '../../utils/format';

export default function MyAttendancePage() {
  const [filters, setFilters] = useState({ status: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  const invalidRange = filters.from && filters.to && filters.to < filters.from;
  const query = useGetMyAttendanceQuery({ ...filters, page, limit: 10 }, { skip: invalidRange });
  const set = (e) => {
    setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));
    setPage(1);
  };
  const d = query.data;

  return (
    <>
      <PageHeader title="My Attendance" description="Your attendance as recorded by HR. Contact HR if something looks wrong." />
      {d && (
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Today ({formatDate(d.today.date)})</p>
            <div className="mt-2">
              <Badge status={d.today.status}>{d.today.status === 'UNMARKED' ? 'Not marked yet' : undefined}</Badge>
            </div>
          </div>
          <StatCard label="Total present" value={d.totals.present} icon={CalendarCheck} tone="green" />
          <StatCard label="Total absent" value={d.totals.absent} icon={CircleSlash} tone="red" />
        </div>
      )}
      <Card title="History">
        <FilterBar>
          <Select label="Status" name="status" value={filters.status} onChange={set} placeholder="All" options={[{ value: 'PRESENT', label: 'Present' }, { value: 'ABSENT', label: 'Absent' }]} />
          <Input label="From" type="date" name="from" max={todayInput()} value={filters.from} onChange={set} />
          <Input label="To" type="date" name="to" max={todayInput()} value={filters.to} onChange={set} error={invalidRange ? '"To" must be after "From"' : undefined} />
        </FilterBar>
        {!invalidRange && (
          <QueryState query={query} isEmpty={!d?.items.length} emptyTitle="No attendance records" emptyMessage="Nothing matches these filters yet.">
            <Table columns={[{ label: 'Date' }, { label: 'Day' }, { label: 'Status' }, { label: 'Check-in' }, { label: 'Check-out' }]} caption="My attendance history">
              {d?.items.map((r) => (
                <tr key={r._id} className="hover:bg-slate-50">
                  <Td>{formatDate(r.date)}</Td>
                  <Td className="text-slate-500">{formatWeekday(r.date)}</Td>
                  <Td>
                    <Badge status={r.status} />
                  </Td>
                  <Td>{r.checkIn ?? '—'}</Td>
                  <Td>{r.checkOut ?? '—'}</Td>
                </tr>
              ))}
            </Table>
            <Pagination pagination={d?.pagination} onPageChange={setPage} />
          </QueryState>
        )}
      </Card>
    </>
  );
}
