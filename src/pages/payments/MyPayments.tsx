import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { paymentApi } from '../../api/services';
import { DataTable } from '../../components/common/DataTable';
import { useAuthStore } from '../../stores/authStore';
import { PaymentResponse } from '../../types';
import { format } from 'date-fns';

export default function MyPayments() {
  const [page, setPage] = useState(0);
  const { user } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ['user-payments', user?.id, page],
    queryFn: () =>
      user ? paymentApi.getUserPayments(user.id, page) : Promise.resolve(null),
    enabled: !!user,
  });

  const columns = [
    { header: 'ID', accessor: 'id' },
    {
      header: 'Amount',
      accessor: 'amount',
      cell: (v: number) => `$${v.toFixed(2)}`,
    },
    { header: 'Reference', accessor: 'paymentReference' },
    { header: 'Bank', accessor: 'bankName' },
    {
      header: 'Date',
      accessor: 'paymentDate',
      cell: (v: string) => format(new Date(v), 'dd/MM/yyyy'),
    },
    { header: 'Status', accessor: 'status' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Payments</h1>
      </div>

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
    </div>
  );
}
