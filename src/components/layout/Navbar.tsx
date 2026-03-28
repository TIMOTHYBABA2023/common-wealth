import { useAuthStore } from '../../stores/authStore';

export const Navbar = () => {
  const { user } = useAuthStore();

  return (
    <header className="bg-white shadow-sm h-16 flex items-center px-6">
      <div className="flex-1" />
      <div className="flex items-center space-x-4">
        <span className="text-sm text-gray-700">
          Welcome, {user?.fullName || user?.username}
        </span>
      </div>
    </header>
  );
};