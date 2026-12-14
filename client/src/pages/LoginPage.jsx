import { Building2, LogIn } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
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
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-navy-900 p-12 text-white lg:flex">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-blue-500 p-2">
            <Building2 className="h-6 w-6" aria-hidden />
          </div>
          <span className="text-lg font-semibold">Mini HRMS</span>
        </div>
        <div>
          <h1 className="text-4xl font-semibold leading-tight">
            People, attendance and leave —<br />
            <span className="text-blue-300">managed in one place.</span>
          </h1>
          <p className="mt-4 max-w-md text-navy-200">
            Secure role-based access for administrators and employees, live dashboards and an AI HR assistant.
          </p>
        </div>
        <p className="text-sm text-navy-300">Atbix Infotech Pvt. Ltd. · Technical assignment</p>
      </div>

      <div className="flex items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="rounded-lg bg-navy-900 p-2">
              <Building2 className="h-6 w-6 text-blue-300" aria-hidden />
            </div>
            <span className="text-lg font-semibold text-navy-900">Mini HRMS</span>
          </div>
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
          </div>
        </div>
      </div>
    </div>
  );
}
