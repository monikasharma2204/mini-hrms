import { BarChart3, Building2, CalendarCheck, ShieldCheck, Sparkles } from 'lucide-react';

const FEATURES = [
  { icon: CalendarCheck, title: 'Attendance & leave', text: 'Daily attendance, leave requests and one-click approvals.' },
  { icon: BarChart3, title: 'Live dashboards', text: 'Every number comes straight from the database.' },
  { icon: Sparkles, title: 'AI voice assistant', text: 'Ask about your leave or attendance — type or speak.' },
  { icon: ShieldCheck, title: 'Secure by design', text: 'HTTP-only cookie sessions, CSRF protection and role-based access.' },
];

/** Shared two-column shell for the public auth pages. */
export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-indigo-900 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-blue-500/25 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-indigo-500/25 blur-3xl" aria-hidden />
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.05]" aria-hidden>
          <defs>
            <pattern id="auth-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M32 0H0V32" fill="none" stroke="white" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#auth-grid)" />
        </svg>

        <div className="relative flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400 to-indigo-600 shadow-glow">
            <Building2 className="h-5 w-5" aria-hidden />
          </div>
          <span className="text-lg font-bold tracking-tight">Mini HRMS</span>
        </div>

        <div className="relative">
          <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            People, attendance and leave —<br />
            <span className="bg-gradient-to-r from-blue-300 to-indigo-200 bg-clip-text text-transparent">managed in one place.</span>
          </h1>
          <ul className="mt-10 grid max-w-xl gap-4 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                <Icon className="h-5 w-5 text-blue-300" aria-hidden />
                <p className="mt-2 text-sm font-semibold">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-navy-200">{text}</p>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-navy-300">Atbix Infotech Pvt. Ltd. · Technical assignment</p>
      </div>

      <div className="flex flex-col">
        {/* compact brand header on phones/tablets */}
        <div className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-indigo-900 px-6 pb-14 pt-8 text-white lg:hidden">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-blue-500/30 blur-3xl" aria-hidden />
          <div className="relative flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400 to-indigo-600">
              <Building2 className="h-5 w-5" aria-hidden />
            </div>
            <span className="text-lg font-bold">Mini HRMS</span>
          </div>
          <p className="relative mt-4 text-xl font-bold leading-snug">
            People, attendance and leave — <span className="text-blue-300">in one place.</span>
          </p>
        </div>

        <div className="-mt-8 flex flex-1 items-start justify-center px-4 pb-10 sm:px-6 lg:mt-0 lg:items-center lg:p-10">
          <div className="w-full max-w-md animate-fade-up">{children}</div>
        </div>
      </div>
    </div>
  );
}
