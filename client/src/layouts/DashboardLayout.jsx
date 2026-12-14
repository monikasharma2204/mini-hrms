import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import ChatWidget from '../components/chat/ChatWidget';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import { useAuth } from '../hooks/useAuth';

export default function DashboardLayout() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar role={user.role} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <Navbar onMenuClick={() => setMenuOpen(true)} />
        {/* key: replay the entrance animation on every page change; extra bottom padding keeps content clear of the chat button */}
        <main key={pathname} className="mx-auto w-full max-w-7xl flex-1 animate-fade-up px-4 pb-24 pt-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
      <ChatWidget />
    </div>
  );
}
