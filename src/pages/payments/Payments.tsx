import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentApi } from '../../api/services';
import { DataTable } from '../../components/common/DataTable';
import { Button } from '../../components/common/Button';
import { CreatePaymentModal } from './CreatePaymentModal';
import { VerifyPaymentModal } from './VerifyPaymentModal';
import { PaymentResponse, PaymentStatus, RoleType } from '../../types';
import { useAuthStore } from '../../stores/authStore';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { PaymentChart } from './PaymentChart';

export default function Payments() {
  const [page, setPage] = useState(0);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] =
    useState<PaymentResponse | null>(null);

  const queryClient = useQueryClient();
  const { roles, user } = useAuthStore();

  const canVerify =
    roles.includes(RoleType.SUPER_ADMIN) ||
    roles.includes(RoleType.FIN_ADMIN);

  // ✅ Fetch payments
  const { data, isLoading } = useQuery({
    queryKey: ['payments', page],
    queryFn: () => paymentApi.getAll(page),
  });

  // ✅ Compute stats from payments
  const stats = useMemo(() => {
    const payments = data?.content || [];

    return payments.reduce(
      (acc, p) => {
        const amount = Number(p.amount || 0);

        switch (p.status) {
          case PaymentStatus.PENDING:
            acc.pending += amount;
            break;
          case PaymentStatus.VERIFIED:
            acc.verified += amount;
            break;
          case PaymentStatus.REJECTED:
            acc.rejected += amount;
            break;
          case PaymentStatus.CANCELLED:
            acc.cancelled += amount;
            break;
        }

        return acc;
      },
      {
        pending: 0,
        verified: 0,
        rejected: 0,
        cancelled: 0,
      }
    );
  }, [data]);

  // ✅ Cancel mutation
  const cancelMutation = useMutation({
    mutationFn: (id: number) =>
      paymentApi.cancel(id, 'Cancelled by user'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['payment-stats'] });
      toast.success('Payment cancelled');
    },
  });

  // ✅ Table columns
  const columns = [
    { header: 'ID', accessor: 'id' },
    {
      header: 'User',
      accessor: 'userFullName',
      cell: (_: any, row: PaymentResponse) => (
        <div>
          <div className="font-medium">{row.userFullName}</div>
          <div className="text-xs text-gray-500">{row.userEmail}</div>
        </div>
      ),
    },
    {
      header: 'Amount',
      accessor: 'amount',
      cell: (value: number) => `₦${Number(value).toLocaleString()}`,
    },
    { header: 'Reference', accessor: 'paymentReference' },
    { header: 'Bank', accessor: 'bankName' },
    { header: 'Account', accessor: 'accountNumber' },
    {
      header: 'Date',
      accessor: 'paymentDate',
      cell: (value: string) =>
        format(new Date(value), 'dd/MM/yyyy'),
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: (value: PaymentStatus) => {
        const colors = {
          PENDING: 'bg-yellow-100 text-yellow-800',
          VERIFIED: 'bg-green-100 text-green-800',
          REJECTED: 'bg-red-100 text-red-800',
          CANCELLED: 'bg-gray-100 text-gray-800',
        };

        return (
          <span
            className={`px-2 py-1 text-xs rounded-full ${colors[value]}`}
          >
            {value}
          </span>
        );
      },
    },
    {
      header: 'Actions',
      accessor: 'id',
      cell: (_: any, row: PaymentResponse) => (
        <div className="flex space-x-2">
          {row.status === PaymentStatus.PENDING && canVerify && (
            <>
              <Button
                size="sm"
                variant="success"
                onClick={() => {
                  setSelectedPayment(row);
                  setVerifyModalOpen(true);
                }}
              >
                Verify
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  setSelectedPayment(row);
                  setVerifyModalOpen(true);
                }}
              >
                Reject
              </Button>
            </>
          )}

          {row.status === PaymentStatus.PENDING &&
            roles.includes(RoleType.USER) &&
            row.userId === user?.id && (
              <Button
                size="sm"
                variant="danger"
                onClick={() => cancelMutation.mutate(row.id)}
              >
                Cancel
              </Button>
            )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
            <PaymentChart stats={stats} />

      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">
          Payments
        </h1>
        <Button onClick={() => setCreateModalOpen(true)}>
          Create Payment
        </Button>
      </div>

      {/* ✅ Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="Pending"
          value={stats.pending}
          color="bg-yellow-100 text-yellow-800"
        />
        <StatCard
          title="Verified"
          value={stats.verified}
          color="bg-green-100 text-green-800"
        />
        <StatCard
          title="Rejected"
          value={stats.rejected}
          color="bg-red-100 text-red-800"
        />
        <StatCard
          title="Cancelled"
          value={stats.cancelled}
          color="bg-gray-100 text-gray-800"
        />
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={data?.content || []}
        loading={isLoading}
        pagination={{
          page: data?.pageNumber || 0,
          totalPages: data?.totalPages || 0,
          onPageChange: setPage,
        }}
      />

      {/* Modals */}
      <CreatePaymentModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />

      {selectedPayment && (
        <VerifyPaymentModal
          open={verifyModalOpen}
          onClose={() => {
            setVerifyModalOpen(false);
            setSelectedPayment(null);
          }}
          payment={selectedPayment}
        />
      )}

    </div>
  );
}

/* =========================
   ✅ Helper Component
========================= */

function StatCard({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: string;
}) {
  return (
    <div className="p-4 bg-white rounded-xl shadow-sm border">
      <div className="text-sm text-gray-500">{title}</div>

      <div
        className={`text-xl font-bold mt-2 inline-block px-3 py-1 rounded ${color}`}
      >
        ₦{Number(value || 0).toLocaleString()}
      </div>
    </div>
  );
}