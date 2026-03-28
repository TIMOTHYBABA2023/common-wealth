import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import {
  LayoutDashboard,
  Users,
  Shield,
  CreditCard,
  Receipt,
  Bell,
  BarChart3,
  ClipboardList,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export const Sidebar = () => {
  const { user, roles, logout, activeRole } = useAuthStore();
  const { sidebarOpen, toggleSidebar } = useUIStore();

  const currentRole = activeRole ?? roles[0];
  const isUser = currentRole === 'USER';

  const adminNav = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/users', label: 'Users', icon: Users },
    { path: '/roles', label: 'Roles', icon: Shield },
    { path: '/payments', label: 'Payments', icon: CreditCard },
    { path: '/expenses', label: 'Expenses', icon: Receipt },
    { path: '/notices', label: 'Notices', icon: Bell },
    { path: '/reports', label: 'Reports', icon: BarChart3 },
    { path: '/audit', label: 'Audit Trails', icon: ClipboardList },
  ];

  const navItems = isUser ? [] : adminNav;

  return (
    <aside
      className={`fixed top-0 left-0 h-full bg-white shadow-lg transition-all duration-300 ${
        sidebarOpen ? 'w-64' : 'w-20'
      }`}
    >
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="bg-slate-200 flex items-center justify-between h-16 px-4 border-b">
          {sidebarOpen ? (
            <h1 className="text-xl font-bold text-indigo-600">Commonwealth</h1>
          ) : (
            <h1 className="text-xl font-bold text-indigo-600">C</h1>
          )}
          <button
            onClick={toggleSidebar}
            className="p-1 rounded-lg hover:bg-gray-100"
          >
            {sidebarOpen ? (
              <ChevronLeft size={20} />
            ) : (
              <ChevronRight size={20} />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-2 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-gray-700 hover:bg-gray-100'
                } ${sidebarOpen ? 'space-x-3' : 'justify-center'}`
              }
            >
              <item.icon size={20} />
              {sidebarOpen && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User info & logout */}
        <div className="p-4 border-t">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white">
              {user?.userName?.charAt(0).toUpperCase()}
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.fullName || user?.userName}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {activeRole ?? roles[0]}
                </p>
              </div>
            )}
          </div>
          <button
            onClick={logout}
            className={`flex items-center w-full mt-4 px-2 py-2 text-sm text-red-600 rounded-lg hover:bg-red-50 ${
              sidebarOpen ? 'space-x-3' : 'justify-center'
            }`}
          >
            <LogOut size={18} />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </div>
    </aside>
  );
};
