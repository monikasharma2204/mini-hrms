import { LogOut, Menu } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useLogoutMutation } from '../../services/authApi';
import { initials } from '../../utils/format';

export default function Navbar({ onMenuClick }) {
  const { user } = useAuth();
  const [logout, { isLoading }] = useLogoutMutation();
  const navigate = useNavigate();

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
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <button type="button" onClick={onMenuClick} className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </button>
      <div className="ml-auto flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-navy-900">{user?.name}</p>
          <p className="text-xs text-slate-500">
            {user?.role === 'ADMIN' ? 'Administrator' : `Employee${user?.employeeCode ? ` · ${user.employeeCode}` : ''}`}
          </p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-sm font-semibold text-white" aria-hidden>
          {initials(user?.name)}
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoading}
          aria-label="Logout"
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm text-slate-600 hover:bg-slate-100"
        >
          <LogOut className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
