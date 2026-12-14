import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/layout/AuthLayout';
import Button from '../components/ui/Button';
import { Input, Select } from '../components/ui/FormField';
import { FullPageSpinner } from '../components/ui/States';
import { useAuth } from '../hooks/useAuth';
import { useSignupMutation } from '../services/authApi';
import { getErrorMessage, getFieldErrors } from '../utils/apiError';
import { DEPARTMENTS, ROLE_HOME } from '../utils/constants';

const EMPTY = { fullName: '', email: '', phone: '', department: '', designation: '', password: '', confirmPassword: '' };

function validate(form) {
  const errors = {};
  if (form.fullName.trim().length < 2) errors.fullName = 'Full name is required';
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Enter a valid email';
  if (!/^\+?[0-9\s-]{7,20}$/.test(form.phone)) errors.phone = 'Enter a valid phone number';
  if (!form.department) errors.department = 'Select a department';
  if (form.designation.trim().length < 2) errors.designation = 'Designation is required';
  if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(form.password)) {
    errors.password = 'At least 8 characters with a letter and a number';
  }
  if (form.confirmPassword !== form.password) errors.confirmPassword = 'Passwords do not match';
  return errors;
}

/** Public sign-up for employees only. Admin accounts can never be created here. */
export default function SignupPage() {
  const { user, initialized } = useAuth();
  const [signup, { isLoading, error }] = useSignupMutation();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  if (!initialized) return <FullPageSpinner />;
  if (user) return <Navigate to={ROLE_HOME[user.role]} replace />;

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    const body = { ...form };
    delete body.confirmPassword;
    try {
      const { user: signedIn } = await signup(body).unwrap();
      toast.success(`Welcome, ${signedIn.name.split(' ')[0]}! Your employee ID is ${signedIn.employeeCode}.`);
      navigate(ROLE_HOME[signedIn.role], { replace: true });
    } catch (err) {
      setErrors(getFieldErrors(err));
    }
  };

  return (
    <AuthLayout>
      <h2 className="text-2xl font-semibold text-navy-900">Create employee account</h2>
      <p className="mt-1 text-sm text-slate-500">Sign up as an employee. Admin accounts are managed separately.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm" noValidate>
        {error && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {getErrorMessage(error)}
          </div>
        )}
        <Input label="Full name" name="fullName" autoComplete="name" value={form.fullName} onChange={set} error={errors.fullName} required />
        <Input label="Work email" name="email" type="email" autoComplete="username" value={form.email} onChange={set} error={errors.email} required />
        <Input label="Phone" name="phone" type="tel" autoComplete="tel" placeholder="+91 98100 00000" value={form.phone} onChange={set} error={errors.phone} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Department" name="department" options={DEPARTMENTS} placeholder="Select…" value={form.department} onChange={set} error={errors.department} required />
          <Input label="Designation" name="designation" value={form.designation} onChange={set} error={errors.designation} required />
        </div>
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters with a letter and a number"
          value={form.password}
          onChange={set}
          error={errors.password}
          required
        />
        <Input label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={set} error={errors.confirmPassword} required />
        <Button type="submit" className="w-full" loading={isLoading} icon={UserPlus}>
          Create account
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-blue-600 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
