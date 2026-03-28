import { useAuthStore } from '../../stores/authStore';
import { useQuery } from '@tanstack/react-query';
import {
  reportApi,
  paymentApi,
  expenseApi,
  noticeApi,
} from '../../api/services';
import { Card, MetricCard } from '../../components/common/Card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format } from 'date-fns';
import { RoleType } from '../../types'; // ✅ import enum
import { toLocalDateTime } from '../../lib/date-util';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user, roles, activeRole, setActiveRole } = useAuthStore();

  // Use the currently selected role to determine what to show
  const isSuperAdmin = activeRole === RoleType.SUPER_ADMIN;
  const isFinAdmin = activeRole === RoleType.FIN_ADMIN;
  const isTechAdmin = activeRole === RoleType.TECH_ADMIN;
  const isNormalUser = activeRole === RoleType.USER;

  const { data: pendingPayments } = useQuery({
    queryKey: ['pending-payments', activeRole],
    queryFn: () => paymentApi.getPending(),
    enabled: isSuperAdmin || isFinAdmin || isTechAdmin,
  });

  const { data: pendingExpenses } = useQuery({
    queryKey: ['pending-expenses', activeRole],
    queryFn: () => expenseApi.getPending(),
    enabled: isSuperAdmin || isFinAdmin,
  });

  const { data: financialSummary } = useQuery({
    queryKey: ['financial-summary', activeRole],
    // In queryFn:
    queryFn: () =>
      reportApi.financialSummary({
        startDate: toLocalDateTime(format(new Date(), '2026-01-01')),
        endDate: toLocalDateTime(format(new Date(), 'yyyy-MM-dd')),
      }),
    enabled: isSuperAdmin || isFinAdmin,
  });

  // User-specific queries (for when acting as USER)
  const { data: myPayments } = useQuery({
    queryKey: ['user-payments', user?.id, activeRole],
    queryFn: () =>
      user ? paymentApi.getUserPayments(user.id, 0, 10) : Promise.resolve(null),
    enabled: !!user && isNormalUser,
  });

  const { data: publicNotices } = useQuery({
    queryKey: ['public-notices', activeRole],
    queryFn: () => noticeApi.getPublic(),
    enabled: !!user && isNormalUser,
  });

  const chartData = [
    { name: 'Payments', value: financialSummary?.totalIncome || 0 },
    { name: 'Expenses', value: financialSummary?.totalExpenses || 0 },
  ];

  // helper derived values for user view
  const userPaymentsList = myPayments?.content || [];
  const totalPaid = userPaymentsList.reduce(
    (sum, p) => sum + (p.amount || 0),
    0,
  );
  const lastPaymentDate = userPaymentsList.length
    ? format(new Date(userPaymentsList[0].paymentDate), 'PPP')
    : null;

  const roleLabel = (r: RoleType) => {
    switch (r) {
      case RoleType.SUPER_ADMIN:
        return 'Super Admin';
      case RoleType.FIN_ADMIN:
        return 'Finance Admin';
      case RoleType.TECH_ADMIN:
        return 'Tech Admin';
      case RoleType.USER:
      default:
        return 'User';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

        {/* If the account has multiple roles allow switching which role to act as */}
        {roles?.length > 1 && (
          <div>
            <label className="text-sm text-gray-600 mr-2">Act as:</label>
            <select
              value={activeRole ?? ''}
              onChange={(e) =>
                setActiveRole(
                  e.target.value ? (e.target.value as RoleType) : null,
                )
              }
              className="border rounded px-2 py-1"
            >
              <option value="">-- Select role --</option>
              {roles.map((r) => (
                <option key={r} value={r}>
                  {roleLabel(r)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {(isSuperAdmin || isFinAdmin) && financialSummary && (
          <>
            <MetricCard
              title="Total Income"
              value={`$${financialSummary.totalIncome.toLocaleString()}`}
              icon="💰"
            />
            <MetricCard
              title="Total Expenses"
              value={`$${financialSummary.totalExpenses.toLocaleString()}`}
              icon="💸"
            />
            <MetricCard
              title="Net Balance"
              value={`$${financialSummary.netBalance.toLocaleString()}`}
              icon="⚖️"
            />
          </>
        )}
        {(isSuperAdmin || isFinAdmin || isTechAdmin) && (
          <MetricCard
            title="Pending Payments"
            value={pendingPayments?.length || 0}
            icon="⏳"
          />
        )}
        {(isSuperAdmin || isFinAdmin) && (
          <MetricCard
            title="Pending Expenses"
            value={pendingExpenses?.length || 0}
            icon="📝"
          />
        )}

        {/* User-facing quick metrics */}
        {isNormalUser && (
          <>
            <MetricCard
              title="Payments Made"
              value={userPaymentsList.length}
              icon="💳"
            />
            <MetricCard
              title="Total Paid"
              value={`$${totalPaid.toLocaleString()}`}
              icon="💰"
            />
            <MetricCard
              title="Notices"
              value={publicNotices?.length || 0}
              icon="📢"
            />
            <MetricCard
              title="Settings"
              value={
                <Link to="/profile" className="text-indigo-600">
                  Open
                </Link>
              }
              icon="⚙️"
            />
          </>
        )}
      </div>

      {(isSuperAdmin || isFinAdmin) && financialSummary && (
        <Card title="Financial Overview">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#4f46e5" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {/* User dashboard section: recent payments and notices */}
      {isNormalUser && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="My Recent Payments">
            {userPaymentsList.length === 0 ? (
              <p className="text-gray-600">
                No payments found. Use the sidebar to make a payment.
              </p>
            ) : (
              <div className="space-y-3">
                {userPaymentsList.map((p) => (
                  <div
                    key={p.id}
                    className="flex justify-between items-start p-3 border rounded"
                  >
                    <div>
                      <div className="font-medium">
                        {p.paymentReference || `#${p.id}`}
                      </div>
                      <div className="text-sm text-gray-500">
                        {p.bankName} • {p.accountNumber}
                      </div>
                      <div className="text-sm text-gray-500">
                        {format(new Date(p.paymentDate), 'PPP p')}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">
                        ${p.amount.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-500">{p.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="Notices & Announcements">
            {!publicNotices || publicNotices.length === 0 ? (
              <p className="text-gray-600">No notices at the moment.</p>
            ) : (
              <ul className="space-y-3">
                {publicNotices.map((n) => (
                  <li key={n.id} className="border p-3 rounded">
                    <div className="flex justify-between">
                      <div>
                        <div className="font-medium">{n.title}</div>
                        <div className="text-sm text-gray-500">
                          {n.authorName} •{' '}
                          {format(new Date(n.createdDate), 'PPP')}
                        </div>
                      </div>
                      <div className="text-sm text-gray-500">
                        {n.pinned ? '📌' : ''}
                      </div>
                    </div>
                    <div className="mt-2 text-gray-700 text-sm">
                      {n.content}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 text-right">
              <Link to="/notices" className="text-indigo-600">
                View all notices
              </Link>
            </div>
          </Card>
        </div>
      )}

      {(isSuperAdmin || isFinAdmin || isTechAdmin) && (
        <Card title="Pending Items">
          <p className="text-gray-600">
            There are {pendingPayments?.length || 0} pending payments.
          </p>
        </Card>
      )}
    </div>
  );
}
