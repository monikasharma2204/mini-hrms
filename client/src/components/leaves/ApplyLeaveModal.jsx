import { useState } from 'react';
import toast from 'react-hot-toast';
import { useApplyLeaveMutation } from '../../services/leavesApi';
import { getErrorMessage, getFieldErrors } from '../../utils/apiError';
import { LEAVE_TYPES } from '../../utils/constants';
import { daysBetween, titleCase, todayInput } from '../../utils/format';
import Button from '../ui/Button';
import { Input, Select, Textarea } from '../ui/FormField';
import Modal from '../ui/Modal';

const EMPTY = { leaveType: '', startDate: '', endDate: '', reason: '' };

export default function ApplyLeaveModal({ open, onClose }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [applyLeave, { isLoading }] = useApplyLeaveMutation();
  const today = todayInput();

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const close = () => {
    setForm(EMPTY);
    setErrors({});
    onClose();
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.leaveType) found.leaveType = 'Select a leave type';
    if (!form.startDate) found.startDate = 'Start date is required';
    else if (form.startDate < today) found.startDate = 'Start date cannot be in the past';
    if (!form.endDate) found.endDate = 'End date is required';
    else if (form.startDate && form.endDate < form.startDate) found.endDate = 'End date cannot be before start date';
    if (form.reason.trim().length < 5) found.reason = 'Please give a reason (at least 5 characters)';
    setErrors(found);
    if (Object.keys(found).length) return;

    try {
      await applyLeave(form).unwrap();
      toast.success('Leave request submitted');
      close();
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    }
  };

  const days = form.startDate && form.endDate && form.endDate >= form.startDate ? daysBetween(form.startDate, form.endDate) : null;

  return (
    <Modal
      open={open}
      onClose={close}
      title="Apply for leave"
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" form="leave-form" loading={isLoading}>
            Submit request
          </Button>
        </>
      }
    >
      <form id="leave-form" onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <div className="sm:col-span-2">
          <Select
            label="Leave type"
            name="leaveType"
            value={form.leaveType}
            onChange={set}
            options={LEAVE_TYPES.map((t) => ({ value: t, label: titleCase(t) }))}
            placeholder="Select type"
            error={errors.leaveType}
            required
          />
        </div>
        <Input label="Start date" name="startDate" type="date" min={today} value={form.startDate} onChange={set} error={errors.startDate} required />
        <Input label="End date" name="endDate" type="date" min={form.startDate || today} value={form.endDate} onChange={set} error={errors.endDate} required />
        {days && <p className="text-sm text-slate-600 sm:col-span-2">Duration: <strong>{days}</strong> day{days > 1 ? 's' : ''} (calendar days)</p>}
        <div className="sm:col-span-2">
          <Textarea label="Reason" name="reason" maxLength={500} value={form.reason} onChange={set} error={errors.reason} required />
        </div>
      </form>
    </Modal>
  );
}
