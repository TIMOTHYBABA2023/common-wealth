import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi, roleApi } from '../../api/services';
import { DataTable } from '../../components/common/DataTable';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import toast from 'react-hot-toast';
import { UserResponse } from '../../types';
import { AssignRoleModal } from './AssignedRoleModal';
import { CreateUserModal } from './CreateUserModal';

export default function Users() {
  const [page, setPage] = useState(0);
  const [selectedUser, setSelectedUser] = useState<UserResponse | null>(null);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['users', page],
    queryFn: () => userApi.getAll(page),
  });

  const enableMutation = useMutation({
    mutationFn: (id: number) => userApi.enable(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User enabled');
    },
  });

  const disableMutation = useMutation({
    mutationFn: (id: number) => userApi.disable(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User disabled');
    },
  });

  const columns = [
    { header: 'ID', accessor: 'id' },
    { header: 'Email', accessor: 'email' },
    {
      header: 'Full Name',
      accessor: 'fullName',
      cell: (_: any, row: UserResponse) =>
        `${row.firstname || row.fullName || ''} ${row.lastname || ''}`.trim(),
    },
    {
      header: 'Roles',
      accessor: 'roles',
      cell: (_: any, row: UserResponse) => (
        <div className="flex flex-wrap gap-1">
          {row.roles?.map((role: string) => (
            <span
              key={role}
              className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800"
            >
              {role}
            </span>
          ))}
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'isEnabled',
      cell: (value: boolean) => (
        <span
          className={`px-2 py-1 text-xs rounded-full ${
            value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}
        >
          {value ? 'Enabled' : 'Disabled'}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: 'id',
      cell: (_: any, row: UserResponse) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSelectedUser(row);
              setRoleModalOpen(true);
            }}
          >
            Assign Roles
          </Button>
          {row.enabled ? (
            <Button
              size="sm"
              variant="danger"
              onClick={() => disableMutation.mutate(row.id)}
            >
              Disable
            </Button>
          ) : (
            <Button
              size="sm"
              variant="success"
              onClick={() => enableMutation.mutate(row.id)}
            >
              Enable
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
      </div>
      <div className="flex justify-between items-center">
        <div></div>
        <Button onClick={() => setCreateModalOpen(true)}>Create User</Button>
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

      <AssignRoleModal
        open={roleModalOpen}
        onClose={() => {
          setRoleModalOpen(false);
          setSelectedUser(null);
        }}
        user={selectedUser}
      />
      <CreateUserModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />
    </div>
  );
}
