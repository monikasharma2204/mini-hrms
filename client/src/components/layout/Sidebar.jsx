import { Building2, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from './navigation';

export default function Sidebar({ role, open, onClose }) {
  const items = NAV_ITEMS[role] ?? [];
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-navy-950/50 lg:hidden" onClick={onClose} aria-hidden />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy-900 text-navy-100 transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Main navigation"
      >
        <div className="flex h-16 items-center justify-between px-5">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-blue-500 p-1.5">
              <Building2 className="h-5 w-5 text-white" aria-hidden />
            </div>
            <div>
              <p className="font-semibold leading-tight text-white">Mini HRMS</p>
              <p className="text-xs text-navy-300">{role === 'ADMIN' ? 'Admin Console' : 'Employee Portal'}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 text-navy-200 hover:bg-navy-800 lg:hidden" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-blue-600 text-white' : 'text-navy-200 hover:bg-navy-800 hover:text-white'
                }`
              }
            >
              <Icon className="h-5 w-5" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>
        <p className="px-5 py-4 text-xs text-navy-300">Atbix Infotech · Mini HRMS</p>
      </aside>
    </>
  );
}
