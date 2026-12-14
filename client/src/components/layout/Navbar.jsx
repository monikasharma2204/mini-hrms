import { LogOut, Menu } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useLogoutMutation } from '../../services/authApi';
import { initials } from '../../utils/format';
import { NAV_ITEMS } from './navigation';

const todayLabel = () => new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' }).format(new Date());

export default function Navbar({ onMenuClick }) {
  const { user } = useAuth();
  const [logout, { isLoading }] = useLogoutMutation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const current = (NAV_ITEMS[user?.role] ?? []).find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to)));

  const handleLogout = async () => {
    try {
      await logout().unwrap();
    } catch {
      /* the session is cleared locally either way */
    }
    toast.success('Signed out');
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-xl sm:px-6">
      <button type="button" onClick={onMenuClick} className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </button>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-navy-900 sm:text-base">{current?.label ?? 'Mini HRMS'}</p>
        <p className="hidden truncate text-xs text-slate-500 sm:block">{todayLabel()}</p>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <div className="hidden text-right md:block">
          <p className="text-sm font-semibold text-navy-900">{user?.name}</p>
          <p className="text-xs text-slate-500">
            {user?.role === 'ADMIN' ? 'Administrator' : `Employee${user?.employeeCode ? ` · ${user.employeeCode}` : ''}`}
          </p>
        </div>
        <div className="rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 p-0.5 shadow-md shadow-blue-500/20">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-sm font-bold text-white" aria-hidden>
            {initials(user?.name)}
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoading}
          aria-label="Logout"
          className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
        >
          <LogOut className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
