import { daysBetween, formatDate, formatShortDate, titleCase } from '../../utils/format';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { Table, Td } from '../ui/Table';

export default function LeaveTable({ leaves, showEmployee = false, onReview }) {
  const columns = [
    ...(showEmployee ? [{ label: 'Employee' }] : []),
    { label: 'Type' },
    { label: 'Dates' },
    { label: 'Days' },
    { label: 'Reason' },
    { label: 'Status' },
    { label: 'Remarks' },
    ...(onReview ? [{ label: 'Action', className: 'text-right' }] : []),
  ];
  return (
    <Table columns={columns} caption="Leave requests">
      {leaves.map((l) => (
        <tr key={l._id} className="hover:bg-slate-50">
          {showEmployee && (
            <Td>
              <p className="font-medium text-navy-900">{l.employee?.fullName}</p>
              <p className="text-xs text-slate-500">
                {l.employee?.employeeId} · {l.employee?.department}
              </p>
            </Td>
          )}
          <Td>{titleCase(l.leaveType)}</Td>
          <Td>
            {formatShortDate(l.startDate)} – {formatDate(l.endDate)}
          </Td>
          <Td>{daysBetween(l.startDate, l.endDate)}</Td>
          <Td className="max-w-44 truncate" title={l.reason}>
            {l.reason}
          </Td>
          <Td>
            <Badge status={l.status} />
          </Td>
          <Td className="max-w-36 truncate text-slate-500" title={l.adminRemarks}>
            {l.adminRemarks || '—'}
            {l.reviewedBy?.name && <span className="block text-xs">by {l.reviewedBy.name}</span>}
          </Td>
          {onReview && (
            <Td className="text-right">
              {l.status === 'PENDING' ? (
                <Button size="sm" onClick={() => onReview(l)}>
                  Review
                </Button>
              ) : (
                <span className="text-xs text-slate-400">Reviewed</span>
              )}
            </Td>
          )}
        </tr>
      ))}
    </Table>
  );
}
