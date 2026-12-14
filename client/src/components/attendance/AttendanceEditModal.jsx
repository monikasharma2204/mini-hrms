import { useState } from 'react';
import toast from 'react-hot-toast';
import { useMarkAttendanceMutation, useUpdateAttendanceMutation } from '../../services/attendanceApi';
import { getErrorMessage } from '../../utils/apiError';
import { formatDate } from '../../utils/format';
import Button from '../ui/Button';
import { Input, Select } from '../ui/FormField';
import Modal from '../ui/Modal';

/** Create or edit one attendance record with optional check-in/out times. Keyed by the parent. */
export default function AttendanceEditModal({ target, onClose }) {
  const { employee, record, date } = target;
  const [form, setForm] = useState({
    status: record?.status ?? 'PRESENT',
    checkIn: record?.checkIn ?? '',
    checkOut: record?.checkOut ?? '',
  });
  const [error, setError] = useState('');
  const [mark, markState] = useMarkAttendanceMutation();
  const [update, updateState] = useUpdateAttendanceMutation();
  const saving = markState.isLoading || updateState.isLoading;

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const isPresent = form.status === 'PRESENT';
    if (isPresent && form.checkIn && form.checkOut && form.checkOut <= form.checkIn) {
      setError('Check-out must be after check-in');
      return;
    }
    const body = { status: form.status, checkIn: isPresent ? form.checkIn || null : null, checkOut: isPresent ? form.checkOut || null : null };
    try {
      if (record) await update({ id: record._id, ...body }).unwrap();
      else await mark({ employee: employee._id, date, ...body }).unwrap();
      toast.success('Attendance saved');
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title={`${record ? 'Update' : 'Mark'} attendance`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="attendance-form" loading={saving}>
            Save
          </Button>
        </>
      }
    >
      <form id="attendance-form" onSubmit={onSubmit} className="space-y-4" noValidate>
        <p className="text-sm text-slate-600">
          <strong className="text-navy-900">{employee.fullName}</strong> · {formatDate(date)}
        </p>
        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
        <Select label="Status" name="status" value={form.status} onChange={set} options={[{ value: 'PRESENT', label: 'Present' }, { value: 'ABSENT', label: 'Absent' }]} />
        {form.status === 'PRESENT' && (
          <div className="grid grid-cols-2 gap-3">
            <Input label="Check-in" name="checkIn" type="time" value={form.checkIn} onChange={set} />
            <Input label="Check-out" name="checkOut" type="time" value={form.checkOut} onChange={set} />
          </div>
        )}
      </form>
    </Modal>
  );
}
