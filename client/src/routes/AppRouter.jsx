import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { FullPageSpinner } from '../components/ui/States';
import { useAuth } from '../hooks/useAuth';
import DashboardLayout from '../layouts/DashboardLayout';
import LoginPage from '../pages/LoginPage';
import NotFoundPage from '../pages/NotFoundPage';
import SignupPage from '../pages/SignupPage';
import { ROLE_HOME } from '../utils/constants';
import ProtectedRoute from './ProtectedRoute';

// Route-level code splitting keeps the initial bundle small.
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const EmployeesPage = lazy(() => import('../pages/admin/EmployeesPage'));
const AttendancePage = lazy(() => import('../pages/admin/AttendancePage'));
const LeaveRequestsPage = lazy(() => import('../pages/admin/LeaveRequestsPage'));
const EmployeeDashboard = lazy(() => import('../pages/employee/EmployeeDashboard'));
const MyAttendancePage = lazy(() => import('../pages/employee/MyAttendancePage'));
const MyLeavesPage = lazy(() => import('../pages/employee/MyLeavesPage'));

function HomeRedirect() {
  const { user, initialized } = useAuth();
  if (!initialized) return <FullPageSpinner />;
  return <Navigate to={user ? ROLE_HOME[user.role] : '/login'} replace />;
}

export default function AppRouter() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        <Route element={<ProtectedRoute roles={['ADMIN']} />}>
          <Route path="/admin" element={<DashboardLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="employees" element={<EmployeesPage />} />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="leaves" element={<LeaveRequestsPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={['EMPLOYEE']} />}>
          <Route path="/employee" element={<DashboardLayout />}>
            <Route index element={<EmployeeDashboard />} />
            <Route path="attendance" element={<MyAttendancePage />} />
            <Route path="leaves" element={<MyLeavesPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
