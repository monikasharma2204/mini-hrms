import { CalendarCheck, CalendarDays, ClipboardList, LayoutDashboard, Users } from 'lucide-react';

export const NAV_ITEMS = {
  ADMIN: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/employees', label: 'Employees', icon: Users },
    { to: '/admin/attendance', label: 'Attendance', icon: CalendarCheck },
    { to: '/admin/leaves', label: 'Leave Requests', icon: ClipboardList },
  ],
  EMPLOYEE: [
    { to: '/employee', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/employee/attendance', label: 'My Attendance', icon: CalendarCheck },
    { to: '/employee/leaves', label: 'My Leaves', icon: CalendarDays },
  ],
};
