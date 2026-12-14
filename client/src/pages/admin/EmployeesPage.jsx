import { Archive, Pencil, Plus, Power, RotateCcw, Search } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import EmployeeFormModal from '../../components/employees/EmployeeFormModal';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import FilterBar from '../../components/ui/FilterBar';
import { Input, Select } from '../../components/ui/FormField';
import PageHeader from '../../components/ui/PageHeader';
import Pagination from '../../components/ui/Pagination';
import { QueryState } from '../../components/ui/States';
import { Table, Td } from '../../components/ui/Table';
import { useDebounce } from '../../hooks/useDebounce';
import { useArchiveEmployeeMutation, useGetEmployeesQuery, useSetEmployeeStatusMutation } from '../../services/employeesApi';
import { getErrorMessage } from '../../utils/apiError';
import { DEPARTMENTS, EMPLOYMENT_STATUSES } from '../../utils/constants';
import { formatDate, titleCase } from '../../utils/format';

const COLUMNS = [{ label: 'Employee' }, { label: 'Department' }, { label: 'Phone' }, { label: 'Joined' }, { label: 'Status' }, { label: 'Actions', className: 'text-right' }];

export default function EmployeesPage() {
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [formTarget, setFormTarget] = useState(null); // null | 'new' | employee
  const [confirm, setConfirm] = useState(null); // { type, employee }

  const debouncedSearch = useDebounce(search);
  const params = { page, limit: 10, ...(debouncedSearch && { search: debouncedSearch }), ...(department && { department }), ...(status && { status }) };
  const query = useGetEmployeesQuery(params);
  const [setEmployeeStatus, statusState] = useSetEmployeeStatusMutation();
  const [archiveEmployee, archiveState] = useArchiveEmployeeMutation();

  const resetPage = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  const runConfirm = async () => {
    const { type, employee } = confirm;
    try {
      if (type === 'archive') await archiveEmployee(employee._id).unwrap();
      else await setEmployeeStatus({ id: employee._id, status: type === 'deactivate' ? 'INACTIVE' : 'ACTIVE' }).unwrap();
      toast.success({ archive: 'Employee archived', deactivate: 'Employee deactivated', activate: 'Employee activated' }[type]);
      setConfirm(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const confirmCopy = confirm && {
    archive: {
      title: 'Archive employee?',
      message: `${confirm.employee.fullName} will lose login access and be hidden from lists. Attendance and leave history is kept. You can restore them later from the "Archived" filter.`,
      label: 'Archive',
      variant: 'danger',
    },
    deactivate: {
      title: 'Deactivate employee?',
      message: `${confirm.employee.fullName} will not be able to sign in until reactivated.`,
      label: 'Deactivate',
      variant: 'danger',
    },
    activate: {
      title: 'Activate employee?',
      message: `${confirm.employee.fullName} will be able to sign in again.`,
      label: 'Activate',
      variant: 'success',
    },
  }[confirm.type];

  const items = query.data?.items ?? [];

  return (
    <>
      <PageHeader
        title="Employees"
        description="Add, edit, activate/deactivate and archive employees. Each employee has a linked login account."
        actions={
          <Button icon={Plus} onClick={() => setFormTarget('new')}>
            Add employee
          </Button>
        }
      />
      <Card>
        <FilterBar>
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <Input aria-label="Search employees" placeholder="Search name, email, ID or designation" value={search} onChange={resetPage(setSearch)} className="pl-9" />
          </div>
          <Select aria-label="Filter by department" value={department} onChange={resetPage(setDepartment)} options={DEPARTMENTS} placeholder="All departments" />
          <Select
            aria-label="Filter by status"
            value={status}
            onChange={resetPage(setStatus)}
            options={[...EMPLOYMENT_STATUSES.map((s) => ({ value: s, label: titleCase(s) })), { value: 'ALL', label: 'All (incl. archived)' }]}
            placeholder="Active & inactive"
          />
        </FilterBar>

        <QueryState query={query} isEmpty={!items.length} emptyTitle="No employees found" emptyMessage="Try a different search or filter, or add a new employee.">
          <Table columns={COLUMNS} caption="Employees">
            {items.map((e) => (
              <tr key={e._id} className="hover:bg-slate-50">
                <Td>
                  <p className="font-medium text-navy-900">{e.fullName}</p>
                  <p className="text-xs text-slate-500">
                    {e.employeeId} · {e.email}
                  </p>
                </Td>
                <Td>
                  <p>{e.department}</p>
                  <p className="text-xs text-slate-500">{e.designation}</p>
                </Td>
                <Td>{e.phone}</Td>
                <Td>{formatDate(e.joiningDate)}</Td>
                <Td>
                  <Badge status={e.employmentStatus} />
                </Td>
                <Td className="text-right">
                  <div className="flex justify-end gap-1">
                    {e.employmentStatus !== 'ARCHIVED' && (
                      <Button size="sm" variant="ghost" icon={Pencil} onClick={() => setFormTarget(e)} aria-label={`Edit ${e.fullName}`}>
                        <span className="hidden max-md:inline xl:inline">Edit</span>
                      </Button>
                    )}
                    {e.employmentStatus === 'ACTIVE' ? (
                      <Button size="sm" variant="ghost" icon={Power} onClick={() => setConfirm({ type: 'deactivate', employee: e })} aria-label={`Deactivate ${e.fullName}`}>
                        <span className="hidden max-md:inline xl:inline">Deactivate</span>
                      </Button>
                    ) : (
                      <Button size="sm" variant="ghost" icon={RotateCcw} onClick={() => setConfirm({ type: 'activate', employee: e })} aria-label={`Activate ${e.fullName}`}>
                        <span className="hidden max-md:inline xl:inline">{e.employmentStatus === 'ARCHIVED' ? 'Restore' : 'Activate'}</span>
                      </Button>
                    )}
                    {e.employmentStatus !== 'ARCHIVED' && (
                      <Button size="sm" variant="ghost" icon={Archive} className="text-red-600 hover:bg-red-50" onClick={() => setConfirm({ type: 'archive', employee: e })} aria-label={`Archive ${e.fullName}`}>
                        <span className="hidden max-md:inline xl:inline">Archive</span>
                      </Button>
                    )}
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
          <Pagination pagination={query.data?.pagination} onPageChange={setPage} />
        </QueryState>
      </Card>

      {formTarget && (
        <EmployeeFormModal key={formTarget === 'new' ? 'new' : formTarget._id} open employee={formTarget === 'new' ? null : formTarget} onClose={() => setFormTarget(null)} />
      )}
      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirmCopy?.title}
        message={confirmCopy?.message}
        confirmLabel={confirmCopy?.label}
        variant={confirmCopy?.variant}
        loading={statusState.isLoading || archiveState.isLoading}
        onConfirm={runConfirm}
        onClose={() => setConfirm(null)}
      />
    </>
  );
}
