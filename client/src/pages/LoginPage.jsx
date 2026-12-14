import { LogIn } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/layout/AuthLayout';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/FormField';
import { FullPageSpinner } from '../components/ui/States';
import { useAuth } from '../hooks/useAuth';
import { useLoginMutation } from '../services/authApi';
import { getErrorMessage } from '../utils/apiError';
import { ROLE_HOME } from '../utils/constants';

const DEMO = [
  { label: 'Admin demo', email: 'admin@hrms.demo', password: 'Admin@123' },
  { label: 'Employee demo', email: 'employee@hrms.demo', password: 'Employee@123' },
];

export default function LoginPage() {
  const { user, initialized } = useAuth();
  const [login, { isLoading, error }] = useLoginMutation();
  const [form, setForm] = useState({ email: '', password: '' });
  const navigate = useNavigate();
  const location = useLocation();

  if (!initialized) return <FullPageSpinner />;
  if (user) return <Navigate to={ROLE_HOME[user.role]} replace />;

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const { user: signedIn } = await login(form).unwrap();
      toast.success(`Welcome, ${signedIn.name.split(' ')[0]}!`);
      const from = location.state?.from;
      const home = ROLE_HOME[signedIn.role];
      navigate(from?.startsWith(home) ? from : home, { replace: true });
    } catch {
      /* rendered below */
    }
  };

  return (
    <AuthLayout>
      <h2 className="text-2xl font-semibold text-navy-900">Sign in</h2>
      <p className="mt-1 text-sm text-slate-500">Use your work email and password.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm" noValidate>
        {error && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {getErrorMessage(error)}
          </div>
        )}
        <Input label="Email" name="email" type="email" autoComplete="username" value={form.email} onChange={onChange} required />
        <Input label="Password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={onChange} required />
        <Button type="submit" className="w-full" loading={isLoading} icon={LogIn} disabled={!form.email || !form.password}>
          Sign in
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        New employee?{' '}
        <Link to="/signup" className="font-medium text-blue-600 hover:underline">
          Create an account
        </Link>
      </p>

      <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Demo accounts</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {DEMO.map((d) => (
            <button
              key={d.email}
              type="button"
              onClick={() => setForm({ email: d.email, password: d.password })}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm hover:border-blue-400 hover:bg-blue-50"
            >
              <span className="block font-medium text-navy-900">{d.label}</span>
              <span className="block truncate text-xs text-slate-500">{d.email}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-500">
          These demo accounts are shown only so reviewers can test the app easily. In a real deployment this
          section would be removed, and employees would sign in with their own accounts (created by the admin or through sign-up).
        </p>
      </div>
    </AuthLayout>
  );
}
