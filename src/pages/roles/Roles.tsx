import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { roleApi } from '../../api/services';
import { DataTable } from '../../components/common/DataTable';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { FormInput } from '../../components/forms/FormInput';
import { RoleResponse, RoleType, CreateRoleRequest, UserResponse } from '../../types';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const roleSchema = z.object({
  name: z.nativeEnum(RoleType, { required_error: 'Role name is required' }),
  displayName: z.string().min(3, 'Display name must be at least 3 characters').max(200),
  description: z.string().max(1000).optional(),
  isActive: z.boolean().default(true),
});

type RoleForm = z.infer<typeof roleSchema>;

export default function Roles() {
  const [page, setPage] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleResponse | null>(null);
  const [viewUsersModalOpen, setViewUsersModalOpen] = useState(false);
  const [selectedRoleUsers, setSelectedRoleUsers] = useState<UserResponse[]>([]);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['roles', page],
    queryFn: () => roleApi.getAll(page, 10),
  });

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<RoleForm>({
    resolver: zodResolver(roleSchema),
  });

  // Populate form when editing
  useEffect(() => {
    if (editingRole) {
      setValue('name', editingRole.name);
      setValue('displayName', editingRole.displayName);
      setValue('description', editingRole.description || '');
      setValue('isActive', editingRole.active);
    } else {
      reset({ name: RoleType.USER, displayName: '', description: '', isActive: true });
    }
  }, [editingRole, setValue, reset]);

  const createMutation = useMutation({
    mutationFn: (data: CreateRoleRequest) => roleApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success('Role created');
      setModalOpen(false);
      reset();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: CreateRoleRequest }) => roleApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success('Role updated');
      setModalOpen(false);
      setEditingRole(null);
      reset();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => roleApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success('Role deleted');
    },
  });

  const activateMutation = useMutation({
    mutationFn: (id: number) => roleApi.activate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success('Role activated');
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: number) => roleApi.deactivate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success('Role deactivated');
    },
  });

  const handleViewUsers = async (roleId: number) => {
    try {
      const users = await roleApi.getRoleUsers(roleId);
      setSelectedRoleUsers(users);
      setViewUsersModalOpen(true);
    } catch (error) {
      toast.error('Failed to load users');
    }
  };

  const handleEdit = (role: RoleResponse) => {
    setEditingRole(role);
    setModalOpen(true);
  };

  const onSubmit = (data: RoleForm) => {
    if (editingRole) {
      updateMutation.mutate({ id: editingRole.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const columns = [
    { header: 'ID', accessor: 'id' },
    { header: 'Name', accessor: 'name' },
    { header: 'Display Name', accessor: 'displayName' },
    { header: 'Description', accessor: 'description' },
    {
      header: 'Status',
      accessor: 'active',
      cell: (value: boolean) => (
        <span className={`px-2 py-1 text-xs rounded-full ${value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {value ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: 'id',
      cell: (_: any, row: RoleResponse) => (
        <div className="flex space-x-2">
          <Button size="sm" variant="outline" onClick={() => handleViewUsers(row.id)}>
            View Users
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleEdit(row)}>
            Edit
          </Button>
          {row.active ? (
            <Button size="sm" variant="warning" onClick={() => deactivateMutation.mutate(row.id)}>
              Deactivate
            </Button>
          ) : (
            <Button size="sm" variant="success" onClick={() => activateMutation.mutate(row.id)}>
              Activate
            </Button>
          )}
          {!row.systemRole && (
            <Button size="sm" variant="danger" onClick={() => deleteMutation.mutate(row.id)}>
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
        <h1 className="text-2xl font-bold text-gray-900">Roles</h1>
        <Button onClick={() => { setEditingRole(null); setModalOpen(true); }}>
          Create Role
        </Button>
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

      {/* Create/Edit Role Modal */}
      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditingRole(null); reset(); }}
        title={editingRole ? 'Edit Role' : 'Create Role'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role Code</label>
            <select
              {...register('name')}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            >
              {Object.values(RoleType).map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>
          <FormInput
            label="Display Name"
            {...register('displayName')}
            error={errors.displayName?.message}
          />
          <FormInput
            label="Description (optional)"
            {...register('description')}
            error={errors.description?.message}
          />
          <div className="flex items-center">
            <input
              type="checkbox"
              {...register('isActive')}
              className="h-4 w-4 text-indigo-600 rounded border-gray-300"
            />
            <label className="ml-2 text-sm text-gray-700">Active</label>
          </div>
          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createMutation.isPending || updateMutation.isPending}>
              {editingRole ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Users Modal */}
      <Modal
        open={viewUsersModalOpen}
        onClose={() => setViewUsersModalOpen(false)}
        title="Users with this Role"
        size="lg"
      >
        <div className="space-y-2">
          {selectedRoleUsers.length === 0 ? (
            <p className="text-gray-500">No users assigned to this role.</p>
          ) : (
            selectedRoleUsers.map((user) => (
              <div key={user.id} className="flex justify-between items-center p-3 border rounded">
                <div>
                  <p className="font-medium">{user.fullName || user.userName}</p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${user.enabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {user.enabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            ))
          )}
        </div>
        <div className="mt-6 flex justify-end">
          <Button variant="outline" onClick={() => setViewUsersModalOpen(false)}>
            Close
          </Button>
        </div>
      </Modal>
    </div>
  );
}