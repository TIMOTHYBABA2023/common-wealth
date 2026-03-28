import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useQuery } from '@tanstack/react-query';
import { noticeApi, userNotificationApi, paymentApi } from '../../api/services';
import { Card } from '../../components/common/Card';
import { format } from 'date-fns';
import { PageResponse, UserNotification } from '../../types';

export default function UserDashboard() {
  const { user } = useAuthStore();

  // Public notices
  const { data: notices } = useQuery({
    queryKey: ['public-notices-user'],
    queryFn: () => noticeApi.getPublic(1),
    enabled: !!user,
  });

  // User notifications
  const { data: userNotifications } = useQuery<PageResponse<UserNotification>>({
    queryKey: ['user-notifications-user', user?.id],
    queryFn: async (): Promise<PageResponse<UserNotification>> => {
      if (!user?.id) {
        return {
          content: [],
          pageNumber: 0,
          pageSize: 0,
          totalElements: 0,
          totalPages: 0,
          first: true,
          last: true,
        };
      }
      return userNotificationApi.getAll(user.id);
    },
    enabled: !!user,
  });

  // User payments
  const { data: myPayments } = useQuery({
    queryKey: ['my-payments-user', user?.id],
    queryFn: () =>
      user ? paymentApi.getUserPayments(user.id, 0, 6) : Promise.resolve(null),
    enabled: !!user,
  });

  const payments = myPayments?.content || [];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Welcome + actions */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">
            Welcome back, {user?.fullName || user?.userName}
          </h2>
          <p className="text-sm text-gray-500">
            Here's what's happening with your account
          </p>
        </div>
        <div className="space-x-3">
          <Link
            to="/payments/create"
            className="px-4 py-2 bg-indigo-600 text-white rounded"
          >
            Make Payment
          </Link>
          <Link to="/profile" className="px-4 py-2 border rounded">
            Profile
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Profile */}
        <div className="space-y-4">
          <Card>
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center text-white text-2xl">
                {user?.userName?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <div className="font-medium">
                  {user?.fullName || user?.userName}
                </div>
                <div className="text-sm text-gray-500">{user?.email}</div>
              </div>
            </div>
            <div className="mt-4">
              <Link to="/profile" className="text-indigo-600 text-sm">
                Edit profile
              </Link>
            </div>
          </Card>
        </div>

        {/* Center: Feed */}
        <div className="lg:col-span-1 col-span-1 space-y-4">
          {/* User notifications */}
          <Card title="Your Notifications">
            {userNotifications?.content?.length === 0 && (
              <p className="text-sm text-gray-500">No notifications</p>
            )}
            {userNotifications?.content?.slice(0, 5).map((n) => (
              <div key={n.id} className="border rounded p-3 mb-2">
                <div className="font-medium">{n.title}</div>
                <div className="text-xs text-gray-500">
                  {format(new Date(n.createdDate), 'PPP p')}
                </div>
                <div className="text-sm text-gray-700 mt-1">{n.content}</div>
              </div>
            ))}

            <div className="text-right mt-2">
              <Link to="/notifications" className="text-indigo-600 text-sm">
                View all
              </Link>
            </div>
          </Card>

          {/* Public notices */}
          <Card title="Public Notices">
            {notices?.length === 0 && (
              <p className="text-sm text-gray-500">No recent notices</p>
            )}
            {notices?.slice(0, 5).map((n) => (
              <div key={n.id} className="border rounded p-3 mb-2">
                <div className="font-medium">{n.title}</div>
                <div className="text-xs text-gray-500">
                  {format(new Date(n.createdDate), 'PPP p')}
                </div>
                <div className="text-sm text-gray-700 mt-1">{n.content}</div>
              </div>
            ))}
          </Card>
        </div>

        {/* Right: Widgets */}
        <div className="space-y-4">
          <Card title="Recent Payments">
            {payments.length === 0 ? (
              <p className="text-sm text-gray-500">No payments yet.</p>
            ) : (
              <ul className="space-y-2">
                {payments.map((p) => (
                  <li key={p.id} className="flex justify-between">
                    <div>
                      <div className="text-sm font-medium">
                        {p.paymentReference || `#${p.id}`}
                      </div>
                      <div className="text-xs text-gray-500">
                        {format(new Date(p.paymentDate), 'PPP')}
                      </div>
                    </div>
                    <div className="text-sm text-gray-700">
                      ${p.amount.toLocaleString()}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-3 text-right">
              <Link to="/payments/my" className="text-indigo-600 text-sm">
                View all
              </Link>
            </div>
          </Card>

          <Card title="Help & Support">
            <p className="text-sm text-gray-500">
              Need help? Visit our support center or contact admin.
            </p>
            <div className="mt-3">
              <Link to="/support" className="text-indigo-600 text-sm">
                Support Center
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
