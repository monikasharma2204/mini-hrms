import { CheckCircle2, XCircle } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useReviewLeaveMutation } from '../../services/leavesApi';
import { getErrorMessage } from '../../utils/apiError';
import { daysBetween, formatDate, titleCase } from '../../utils/format';
import Button from '../ui/Button';
import { Textarea } from '../ui/FormField';
import Modal from '../ui/Modal';

/** Rendered with a `key` by the parent so remarks reset per leave request. */
export default function ReviewLeaveModal({ leave, onClose }) {
  const [remarks, setRemarks] = useState('');
  const [decision, setDecision] = useState(null);
  const [review, { isLoading }] = useReviewLeaveMutation();

  if (!leave) return null;

  const submit = async (status) => {
    setDecision(status);
    try {
      await review({ id: leave._id, status, adminRemarks: remarks }).unwrap();
      toast.success(`Leave ${status === 'APPROVED' ? 'approved' : 'rejected'}`);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Review leave request"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="danger" icon={XCircle} loading={isLoading && decision === 'REJECTED'} disabled={isLoading} onClick={() => submit('REJECTED')}>
            Reject
          </Button>
          <Button variant="success" icon={CheckCircle2} loading={isLoading && decision === 'APPROVED'} disabled={isLoading} onClick={() => submit('APPROVED')}>
            Approve
          </Button>
        </>
      }
    >
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-slate-500">Employee</dt>
          <dd className="font-medium text-navy-900">
            {leave.employee?.fullName} <span className="text-slate-500">({leave.employee?.employeeId})</span>
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Type</dt>
          <dd className="font-medium">{titleCase(leave.leaveType)}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Dates</dt>
          <dd className="font-medium">
            {formatDate(leave.startDate)} – {formatDate(leave.endDate)}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Duration</dt>
          <dd className="font-medium">{daysBetween(leave.startDate, leave.endDate)} day(s)</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-slate-500">Reason</dt>
          <dd className="whitespace-pre-wrap">{leave.reason}</dd>
        </div>
      </dl>
      <div className="mt-4">
        <Textarea label="Remarks (optional)" value={remarks} maxLength={500} onChange={(e) => setRemarks(e.target.value)} placeholder="Visible to the employee" />
      </div>
    </Modal>
  );
}
