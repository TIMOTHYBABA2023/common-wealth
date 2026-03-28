import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { noticeApi, userNotificationApi } from '../../api/services';
import { format } from 'date-fns';
import { Card } from '../common/Card';

export function TopNav() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [noticesOpen, setNoticesOpen] = useState(false);

  // Fetch notices
  const { data: notices } = useQuery({
    queryKey: ['public-notices-user'],
    queryFn: () => noticeApi.getPublic(1),
    enabled: !!user,
  });

  const handleNotificationClick = (notificationId: number) => {
    if (!user?.id) return;

    userNotificationApi
      .markAsRead(notificationId)
      .then(() => {
        queryClient.invalidateQueries({
          queryKey: ['user-notifications', user.id],
        });
      })
      .catch((err) => console.error(err));
  };

  // Fetch user notifications
  const { data: notifications, refetch: refetchNotifications } = useQuery({
    queryKey: ['user-notifications', user?.id],
    queryFn: () =>
      user
        ? userNotificationApi.getAll(user.id, 0)
        : Promise.resolve({
            content: [],
            pageNumber: 0,
            pageSize: 0,
            totalElements: 0,
            totalPages: 0,
            first: true,
            last: true,
          }),
    enabled: !!user,
  });

  // Fetch unread count
  const { data: unreadCount = { unread: 0 } } = useQuery({
    queryKey: ['unread-count', user?.id],
    queryFn: () => userNotificationApi.getUnreadCount(user?.id || 0),
    enabled: !!user,
  });

  // Mark notification as read
  const markAsReadMutation = useMutation({
    mutationFn: (id: number) => userNotificationApi.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['user-notifications', user?.id],
      });
      queryClient.invalidateQueries({
        queryKey: ['user-notifications-unread-count', user?.id],
      });
    },
  });

  const handleMarkAsRead = (id: number) => {
    markAsReadMutation.mutate(id);
  };

  return (
    <div className="bg-white border-b shadow-sm px-4 py-3 flex justify-between items-center">
      {/* Left: Logo / App Name */}
      <Link to="/" className="text-xl font-bold text-indigo-600">
        MyApp
      </Link>

      {/* Right: User actions */}
      <div className="flex items-center space-x-4">
        {/* Notices */}
        <div className="relative">
          <button
            onClick={() => setNoticesOpen((prev) => !prev)}
            className="relative p-2 rounded hover:bg-gray-100"
          >
            📢
            {notices && notices.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 flex items-center justify-center rounded-full">
                {notices.length}
              </span>
            )}
          </button>
          {noticesOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border rounded shadow-lg z-50 max-h-96 overflow-y-auto">
              {notices && notices.length === 0 && (
                <p className="p-4 text-sm text-gray-500">No recent updates.</p>
              )}
              {notices?.slice(0, 10).map((n) => (
                <Card key={n.id} className="p-3 mb-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium">{n.title}</div>
                      <div className="text-xs text-gray-500">
                        {n.authorName} •{' '}
                        {format(new Date(n.createdDate), 'PPP')}
                      </div>
                    </div>
                    {n.pinned && <div className="text-sm">📌</div>}
                  </div>
                  <div className="mt-1 text-sm text-gray-700">{n.content}</div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* User Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotificationsOpen((prev) => !prev)}
            className="relative p-2 rounded hover:bg-gray-100"
          >
            🔔
            {unreadCount &&
              typeof unreadCount === 'object' &&
              unreadCount.unread > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 flex items-center justify-center rounded-full">
                  {unreadCount.unread}
                </span>
              )}
          </button>
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-96 bg-white border rounded shadow-lg z-50 max-h-96 overflow-y-auto">
              {notifications && notifications.content.length === 0 && (
                <p className="p-4 text-sm text-gray-500">
                  No new notifications.
                </p>
              )}
              {notifications?.content.slice(0, 15).map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleNotificationClick(n.id)}
                  className={`cursor-pointer`}
                >
                  <Card className={`${!n.isRead ? 'bg-gray-100' : ''}`}>
                    <div className="font-medium">{n.title}</div>
                    <div className="text-sm text-gray-500">
                      {format(new Date(n.createdDate), 'PPP')}
                    </div>
                    <div className="mt-1 text-gray-700">{n.content}</div>
                  </Card>
                </div>
              ))}
              {notifications &&
                notifications.totalElements > notifications.content.length && (
                  <div
                    className="p-2 text-center text-sm text-indigo-600 cursor-pointer"
                    onClick={() => refetchNotifications()}
                  >
                    Load more
                  </div>
                )}
            </div>
          )}
        </div>

        {/* User Profile */}
        <Link to="/profile" className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">
            {user?.userName?.charAt(0)?.toUpperCase()}
          </div>
          <span className="hidden sm:inline">
            {user?.fullName || user?.userName}
          </span>
        </Link>
      </div>
    </div>
  );
}
