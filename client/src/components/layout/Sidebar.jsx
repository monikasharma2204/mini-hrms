import { Building2, Sparkles, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from './navigation';

export default function Sidebar({ role, open, onClose }) {
  const items = NAV_ITEMS[role] ?? [];
  return (
    <>
      {open && <div className="fixed inset-0 z-30 animate-fade-in bg-navy-950/60 backdrop-blur-sm lg:hidden" onClick={onClose} aria-hidden />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col overflow-hidden bg-gradient-to-b from-navy-950 via-navy-900 to-navy-800 text-navy-100 shadow-2xl transition-transform duration-300 lg:static lg:w-64 lg:translate-x-0 lg:shadow-none ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Main navigation"
      >
        {/* decorative glow */}
        <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-blue-500/20 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-56 w-56 rounded-full bg-indigo-500/20 blur-3xl" aria-hidden />

        <div className="relative flex h-16 items-center justify-between px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400 to-indigo-600 shadow-glow">
              <Building2 className="h-5 w-5 text-white" aria-hidden />
            </div>
            <div>
              <p className="font-bold leading-tight tracking-tight text-white">Mini HRMS</p>
              <p className="text-xs text-navy-300">{role === 'ADMIN' ? 'Admin Console' : 'Employee Portal'}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-navy-200 hover:bg-white/10 lg:hidden" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="relative mt-4 px-6 text-[11px] font-semibold uppercase tracking-widest text-navy-400">Menu</p>
        <nav className="relative flex-1 space-y-1 px-3 py-3">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-glow'
                    : 'text-navy-200 hover:translate-x-0.5 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="relative m-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Sparkles className="h-4 w-4 text-amber-300" aria-hidden />
            AI HR Assistant
          </div>
          <p className="mt-1 text-xs leading-relaxed text-navy-300">Type or speak your question — tap the chat button at the bottom right.</p>
        </div>
        <p className="relative px-5 pb-4 text-[11px] text-navy-400">Atbix Infotech · Mini HRMS</p>
      </aside>
    </>
  );
}
