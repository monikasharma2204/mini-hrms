import { LogIn, ShieldCheck, UserRound } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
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
      <form onSubmit={onSubmit} className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8" noValidate>
        <div className="mb-2">
          <h2 className="text-2xl font-bold tracking-tight text-navy-900">Welcome back</h2>
          <p className="mt-1 text-sm text-slate-500">Sign in with your work email and password.</p>
        </div>
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700" role="alert">
            {getErrorMessage(error)}
          </div>
        )}
        <Input label="Email" name="email" type="email" autoComplete="username" placeholder="you@company.com" value={form.email} onChange={onChange} required />
        <Input label="Password" name="password" type="password" autoComplete="current-password" placeholder="••••••••" value={form.password} onChange={onChange} required />
        <Button type="submit" size="lg" className="w-full" loading={isLoading} icon={LogIn} disabled={!form.email || !form.password}>
          Sign in
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-4 backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Demo accounts · click to fill</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {DEMO.map((d) => (
            <button
              key={d.email}
              type="button"
              onClick={() => setForm({ email: d.email, password: d.password })}
              className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left text-sm shadow-sm transition hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md"
            >
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white ${d.label.startsWith('Admin') ? 'bg-gradient-to-br from-navy-600 to-navy-900' : 'bg-gradient-to-br from-blue-500 to-indigo-600'}`}>
                {d.label.startsWith('Admin') ? <ShieldCheck className="h-4 w-4" aria-hidden /> : <UserRound className="h-4 w-4" aria-hidden />}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-navy-900">{d.label}</span>
                <span className="block truncate text-xs text-slate-500">{d.email}</span>
              </span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-500">
          These demo accounts are shown only so reviewers can test the app easily. In a real deployment this
          section would be removed, and employees would sign in only with the credentials issued to them by the admin (there is no public sign-up).
        </p>
      </div>
    </AuthLayout>
  );
}
