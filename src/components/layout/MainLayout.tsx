import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { TopNav } from './TopNav';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';
import { RoleType } from '../../types';

export const MainLayout = () => {
  const { sidebarOpen } = useUIStore();
  const { roles, activeRole } = useAuthStore();

  const currentRole =
    activeRole ?? (roles && roles.length > 0 ? roles[0] : null);
  const showSidebar = currentRole !== RoleType.USER;

  return (
    <div className="flex min-h-screen bg-slate-100">
      {showSidebar && <Sidebar />}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${showSidebar ? (sidebarOpen ? 'ml-64' : 'ml-20') : 'ml-0'}`}
      >
        <TopNav />
        <main className="w-full max-w-full overflow-x-auto bg-slate-100 p-6 mt-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
