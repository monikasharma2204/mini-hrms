import { useState } from 'react';
import toast from 'react-hot-toast';
import AttendanceEditModal from '../../components/attendance/AttendanceEditModal';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import FilterBar from '../../components/ui/FilterBar';
import { Input, Select } from '../../components/ui/FormField';
import PageHeader from '../../components/ui/PageHeader';
import Pagination from '../../components/ui/Pagination';
import { QueryState } from '../../components/ui/States';
import { Table, Td } from '../../components/ui/Table';
import {
  useGetAttendanceQuery,
  useGetDailyAttendanceQuery,
  useMarkAttendanceMutation,
  useUpdateAttendanceMutation,
} from '../../services/attendanceApi';
import { useGetEmployeeOptionsQuery } from '../../services/employeesApi';
import { getErrorMessage } from '../../utils/apiError';
import { formatDate, todayInput } from '../../utils/format';

function DailyRoster() {
  const [date, setDate] = useState(todayInput());
  const query = useGetDailyAttendanceQuery(date);
  const [mark] = useMarkAttendanceMutation();
  const [update] = useUpdateAttendanceMutation();
  const [busyId, setBusyId] = useState(null);
  const [editing, setEditing] = useState(null);

  const quickMark = async (row, status) => {
    if (row.record?.status === status) return;
    setBusyId(row.employee._id);
    try {
      if (row.record) await update({ id: row.record._id, status, checkIn: status === 'PRESENT' ? row.record.checkIn : null, checkOut: status === 'PRESENT' ? row.record.checkOut : null }).unwrap();
      else await mark({ employee: row.employee._id, date, status }).unwrap();
      toast.success(`${row.employee.fullName} marked ${status.toLowerCase()}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const s = query.data?.summary;
  return (
    <Card title="Daily attendance">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:w-56">
          <Input label="Date" type="date" value={date} max={todayInput()} onChange={(e) => setDate(e.target.value || todayInput())} />
        </div>
        {s && (
          <div className="flex flex-wrap gap-2 text-sm">
            <Badge status="PRESENT">Present: {s.present}</Badge>
            <Badge status="ABSENT">Absent: {s.absent}</Badge>
            <Badge status="UNMARKED">Not marked: {s.unmarked}</Badge>
          </div>
        )}
      </div>
      <QueryState query={query} isEmpty={!query.data?.rows.length} emptyTitle="No active employees for this date">
        <Table columns={[{ label: 'Employee' }, { label: 'Status' }, { label: 'Check-in / out' }, { label: 'Mark', className: 'text-right' }]} caption="Daily attendance roster">
          {query.data?.rows.map((row) => (
            <tr key={row.employee._id} className="hover:bg-slate-50">
              <Td>
                <p className="font-medium text-navy-900">{row.employee.fullName}</p>
                <p className="text-xs text-slate-500">
                  {row.employee.employeeId} · {row.employee.department}
                </p>
              </Td>
              <Td>
                <Badge status={row.record?.status ?? 'UNMARKED'}>{row.record ? undefined : 'Not marked'}</Badge>
              </Td>
              <Td className="text-slate-500">{row.record?.checkIn ? `${row.record.checkIn} – ${row.record.checkOut ?? '…'}` : '—'}</Td>
              <Td className="text-right">
                <div className="flex justify-end gap-1">
                  <Button size="sm" variant={row.record?.status === 'PRESENT' ? 'success' : 'secondary'} disabled={busyId === row.employee._id} onClick={() => quickMark(row, 'PRESENT')} aria-pressed={row.record?.status === 'PRESENT'}>
                    Present
                  </Button>
                  <Button size="sm" variant={row.record?.status === 'ABSENT' ? 'danger' : 'secondary'} disabled={busyId === row.employee._id} onClick={() => quickMark(row, 'ABSENT')} aria-pressed={row.record?.status === 'ABSENT'}>
                    Absent
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditing({ ...row, date })}>
                    Times
                  </Button>
                </div>
              </Td>
            </tr>
          ))}
        </Table>
      </QueryState>
      {editing && <AttendanceEditModal key={`${editing.employee._id}-${editing.date}`} target={editing} onClose={() => setEditing(null)} />}
    </Card>
  );
}

function AttendanceRecords() {
  const [filters, setFilters] = useState({ employee: '', status: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  const employees = useGetEmployeeOptionsQuery();
  const invalidRange = filters.from && filters.to && filters.to < filters.from;
  const query = useGetAttendanceQuery({ ...filters, page, limit: 10 }, { skip: invalidRange });
  const set = (e) => {
    setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));
    setPage(1);
  };
  const items = query.data?.items ?? [];

  return (
    <Card title="Attendance records">
      <FilterBar>
        <Select label="Employee" name="employee" value={filters.employee} onChange={set} placeholder="All employees" options={(employees.data ?? []).map((e) => ({ value: e._id, label: `${e.fullName} (${e.employeeId})` }))} />
        <Select label="Status" name="status" value={filters.status} onChange={set} placeholder="All statuses" options={[{ value: 'PRESENT', label: 'Present' }, { value: 'ABSENT', label: 'Absent' }]} />
        <Input label="From" type="date" name="from" value={filters.from} max={todayInput()} onChange={set} />
        <Input label="To" type="date" name="to" value={filters.to} max={todayInput()} onChange={set} error={invalidRange ? '"To" must be after "From"' : undefined} />
      </FilterBar>
      {!invalidRange && (
        <QueryState query={query} isEmpty={!items.length} emptyTitle="No records match these filters">
          <Table columns={[{ label: 'Date' }, { label: 'Employee' }, { label: 'Status' }, { label: 'Check-in' }, { label: 'Check-out' }, { label: 'Marked by' }]} caption="Attendance records">
            {items.map((r) => (
              <tr key={r._id} className="hover:bg-slate-50">
                <Td>{formatDate(r.date)}</Td>
                <Td>
                  <p className="font-medium text-navy-900">{r.employee?.fullName}</p>
                  <p className="text-xs text-slate-500">{r.employee?.employeeId}</p>
                </Td>
                <Td>
                  <Badge status={r.status} />
                </Td>
                <Td>{r.checkIn ?? '—'}</Td>
                <Td>{r.checkOut ?? '—'}</Td>
                <Td className="text-slate-500">{r.markedBy?.name ?? '—'}</Td>
              </tr>
            ))}
          </Table>
          <Pagination pagination={query.data?.pagination} onPageChange={setPage} />
        </QueryState>
      )}
    </Card>
  );
}

export default function AttendancePage() {
  const [tab, setTab] = useState('daily');
  const tabClass = (t) => `flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition sm:flex-none ${tab === t ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600 hover:text-navy-900'}`;
  return (
    <>
      <PageHeader title="Attendance" description="Mark daily attendance and browse historical records. Unmarked employees are never counted as absent." />
      <div className="mb-4 flex rounded-xl bg-slate-200/70 p-1 sm:inline-flex" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'daily'} className={tabClass('daily')} onClick={() => setTab('daily')}>
          Mark daily
        </button>
        <button type="button" role="tab" aria-selected={tab === 'records'} className={tabClass('records')} onClick={() => setTab('records')}>
          Records
        </button>
      </div>
      {tab === 'daily' ? <DailyRoster /> : <AttendanceRecords />}
    </>
  );
}
