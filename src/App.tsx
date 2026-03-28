import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { MainLayout } from './components/layout/MainLayout';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ResetPassword from './pages/auth/ResetPassword';

// Main Pages
import Dashboard from './pages/dashboard/Dashboard';
import UserDashboard from './pages/dashboard/UserDashboard';
import MyPayments from './pages/payments/MyPayments';
import PublicNotices from './pages/notices/PublicNotices';
import Users from './pages/users/Users';
import Roles from './pages/roles/Roles';
import Payments from './pages/payments/Payments';
import Expenses from './pages/expenses/Expenses';
import Notices from './pages/notices/Notices';
import Reports from './pages/reports/Reports';
import AuditTrails from './pages/audit/AuditTrails';
import Profile from './pages/profile/Profile';
import Unauthorized from './pages/Unauthorized';
import { RoleType } from './types';
import { useAuthStore } from './stores/authStore';

function HomeRedirect() {
  const { isAuthenticated, roles, activeRole } = useAuthStore();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const current = activeRole ?? (roles && roles.length > 0 ? roles[0] : null);

  if (current === RoleType.USER)
    return <Navigate to="/user-dashboard" replace />;
  return <Navigate to="/dashboard" replace />;
}

function App() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Protected routes with layout */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomeRedirect />} />

            {/* Dashboards */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/user-dashboard" element={<UserDashboard />} />
            <Route path="/profile" element={<Profile />} />

            {/* User-friendly pages */}
            <Route path="/payments/my" element={<MyPayments />} />
            <Route path="/notices/public" element={<PublicNotices />} />

            {/* Role-specific routes */}
            <Route
              element={
                <ProtectedRoute
                  allowedRoles={[RoleType.SUPER_ADMIN, RoleType.TECH_ADMIN]}
                />
              }
            >
              <Route path="/users" element={<Users />} />
              <Route path="/users/:id" element={<Users />} />
              <Route path="/roles" element={<Roles />} />
            </Route>

            <Route
              element={
                <ProtectedRoute
                  allowedRoles={[
                    RoleType.SUPER_ADMIN,
                    RoleType.FIN_ADMIN,
                    RoleType.TECH_ADMIN,
                  ]}
                />
              }
            >
              <Route path="/payments" element={<Payments />} />
              <Route path="/expenses" element={<Expenses />} />
              <Route path="/notices" element={<Notices />} />
              <Route path="/reports" element={<Reports />} />
            </Route>

            <Route
              element={
                <ProtectedRoute
                  allowedRoles={[RoleType.SUPER_ADMIN, RoleType.TECH_ADMIN]}
                />
              }
            >
              <Route path="/audit" element={<AuditTrails />} />
            </Route>
          </Route>
        </Route>

        <Route path="/unauthorized" element={<Unauthorized />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
