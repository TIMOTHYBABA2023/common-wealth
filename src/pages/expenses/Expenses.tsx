import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { expenseApi } from '../../api/services';
import { DataTable } from '../../components/common/DataTable';
import { Button } from '../../components/common/Button';
import { CreateExpenseModal } from './CreateExpenseModal';
import { ApproveExpenseModal } from './ApproveExpenseModal';
import { ExpenseResponse, ExpenseCategory, RoleType } from '../../types';
import { useAuthStore } from '../../stores/authStore';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function Expenses() {
  const [page, setPage] = useState(0);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<ExpenseResponse | null>(null);
  const queryClient = useQueryClient();
  const { roles } = useAuthStore();
  const userRoles = roles;
  const canApprove = userRoles.includes(RoleType.SUPER_ADMIN) || userRoles.includes(RoleType.FIN_ADMIN);

const { data, isLoading } = useQuery({
  queryKey: ['expenses', page],
  queryFn: () => expenseApi.getAll(page), // ✅ no .then
});

  const deleteMutation = useMutation({
    mutationFn: (id: number) => expenseApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      toast.success('Expense deleted');
    },
  });

  const columns = [
    { header: 'ID', accessor: 'id' },
    { header: 'User ID', accessor: 'userId' },
    { header: 'Category', accessor: 'category' },
    { header: 'Amount', accessor: 'amount', cell: (value: number) => `$${value.toFixed(2)}` },
    { header: 'Description', accessor: 'description' },
    {
      header: 'Date',
      accessor: 'expenseDate',
      cell: (value: string) => format(new Date(value), 'dd/MM/yyyy'),
    },
    {
      header: 'Status',
      accessor: 'approved',
      cell: (value: boolean) => (
        <span className={`px-2 py-1 text-xs rounded-full ${value ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
          {value ? 'Approved' : 'Pending'}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: 'id',
      cell: (_: any, row: ExpenseResponse) => (
        <div className="flex space-x-2">
          {!row.approved && canApprove && (
            <Button
              size="sm"
              variant="success"
              onClick={() => {
                setSelectedExpense(row);
                setApproveModalOpen(true);
              }}
            >
              Approve
            </Button>
          )}
          {canApprove && (
            <Button
              size="sm"
              variant="danger"
              onClick={() => deleteMutation.mutate(row.id)}
            >
              Delete
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
        <Button onClick={() => setCreateModalOpen(true)}>Create Expense</Button>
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

      <CreateExpenseModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />
      {selectedExpense && (
        <ApproveExpenseModal
          open={approveModalOpen}
          onClose={() => {
            setApproveModalOpen(false);
            setSelectedExpense(null);
          }}
          expense={selectedExpense}
        />
      )}
    </div>
  );
}