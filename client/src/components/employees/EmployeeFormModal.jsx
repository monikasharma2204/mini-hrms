import { useState } from 'react';
import toast from 'react-hot-toast';
import { useCreateEmployeeMutation, useUpdateEmployeeMutation } from '../../services/employeesApi';
import { getErrorMessage, getFieldErrors } from '../../utils/apiError';
import { DEPARTMENTS } from '../../utils/constants';
import { toInputDate, todayInput } from '../../utils/format';
import Button from '../ui/Button';
import { Input, Select } from '../ui/FormField';
import Modal from '../ui/Modal';

const EMPTY = { fullName: '', email: '', phone: '', department: '', designation: '', joiningDate: '', employeeId: '', password: '' };

function validate(form, isEdit) {
  const errors = {};
  if (form.fullName.trim().length < 2) errors.fullName = 'Full name is required';
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Enter a valid email';
  if (!/^\+?[0-9\s-]{7,20}$/.test(form.phone)) errors.phone = 'Enter a valid phone number';
  if (!form.department) errors.department = 'Select a department';
  if (form.designation.trim().length < 2) errors.designation = 'Designation is required';
  if (!form.joiningDate) errors.joiningDate = 'Joining date is required';
  else if (form.joiningDate > todayInput()) errors.joiningDate = 'Joining date cannot be in the future';
  if (!isEdit && !/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(form.password)) {
    errors.password = 'At least 8 characters with a letter and a number';
  }
  return errors;
}

/** Rendered with a `key` by the parent so the form state resets for each employee. */
export default function EmployeeFormModal({ open, onClose, employee }) {
  const isEdit = Boolean(employee);
  const [form, setForm] = useState(() =>
    employee
      ? { ...EMPTY, ...employee, joiningDate: toInputDate(employee.joiningDate), password: '' }
      : EMPTY,
  );
  const [errors, setErrors] = useState({});
  const [createEmployee, createState] = useCreateEmployeeMutation();
  const [updateEmployee, updateState] = useUpdateEmployeeMutation();
  const saving = createState.isLoading || updateState.isLoading;

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate(form, isEdit);
    setErrors(found);
    if (Object.keys(found).length) return;

    const { fullName, email, phone, department, designation, joiningDate } = form;
    const body = { fullName, email, phone, department, designation, joiningDate };
    try {
      if (isEdit) {
        await updateEmployee({ id: employee._id, ...body }).unwrap();
        toast.success('Employee updated');
      } else {
        const res = await createEmployee({ ...body, employeeId: form.employeeId, password: form.password }).unwrap();
        toast.success(`Employee ${res.data.employeeId} created with a login account`);
      }
      onClose();
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={isEdit ? `Edit ${employee.fullName}` : 'Add employee'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="employee-form" loading={saving}>
            {isEdit ? 'Save changes' : 'Create employee'}
          </Button>
        </>
      }
    >
      <form id="employee-form" onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Input label="Full name" name="fullName" value={form.fullName} onChange={set} error={errors.fullName} required />
        <Input label="Email (login)" name="email" type="email" value={form.email} onChange={set} error={errors.email} required />
        <Input label="Phone" name="phone" value={form.phone} onChange={set} error={errors.phone} placeholder="+91 98xxx xxxxx" required />
        <Select label="Department" name="department" value={form.department} onChange={set} options={DEPARTMENTS} placeholder="Select department" error={errors.department} required />
        <Input label="Designation" name="designation" value={form.designation} onChange={set} error={errors.designation} required />
        <Input label="Joining date" name="joiningDate" type="date" max={todayInput()} value={form.joiningDate} onChange={set} error={errors.joiningDate} required />
        {!isEdit && (
          <>
            <Input label="Employee ID" name="employeeId" value={form.employeeId} onChange={set} error={errors.employeeId} hint="Leave blank to auto-generate (EMP-0001…)" />
            <Input
              label="Initial password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={set}
              error={errors.password}
              hint="Share securely with the employee"
              required
            />
          </>
        )}
        {isEdit && <p className="text-xs text-slate-500 sm:col-span-2">Employee ID: {employee.employeeId} (cannot be changed). Email changes also update the login account.</p>}
      </form>
    </Modal>
  );
}
