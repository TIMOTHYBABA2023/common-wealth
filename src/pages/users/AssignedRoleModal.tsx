import { useState, useEffect } from 'react';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { roleApi } from '../../api/services';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserResponse, RoleResponse } from '../../types';
import toast from 'react-hot-toast';

interface Props {
  open: boolean;
  onClose: () => void;
  user: UserResponse | null;
}

export const AssignRoleModal = ({ open, onClose, user }: Props) => {
  const [selectedRoles, setSelectedRoles] = useState<number[]>([]);
  const queryClient = useQueryClient();

  const { data: allRoles } = useQuery({
    queryKey: ['roles', 'active'],
    queryFn: () => roleApi.getActive(),
    enabled: open,
  });

  const { data: userRoles } = useQuery({
    queryKey: ['user-roles', user?.id],
    queryFn: () => (user ? roleApi.getUserRoles(user.id) : []),
    enabled: open && !!user,
  });

  useEffect(() => {
    if (userRoles) {
      setSelectedRoles(userRoles.map((r) => r.id));
    }
  }, [userRoles]);

  const assignMutation = useMutation({
    mutationFn: ({ userId, roleId }: { userId: number; roleId: number }) =>
      roleApi.assign({ userId, roleId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-roles', user?.id] });
      toast.success('Role assigned');
    },
  });

  const revokeMutation = useMutation({
    mutationFn: ({ userId, roleId }: { userId: number; roleId: number }) =>
      roleApi.revoke(userId, roleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-roles', user?.id] });
      toast.success('Role revoked');
    },
  });

  const handleToggleRole = (roleId: number) => {
    if (!user) return;
    if (selectedRoles.includes(roleId)) {
      revokeMutation.mutate({ userId: user.id, roleId });
      setSelectedRoles((prev) => prev.filter((id) => id !== roleId));
    } else {
      assignMutation.mutate({ userId: user.id, roleId });
      setSelectedRoles((prev) => [...prev, roleId]);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Assign Roles - ${user?.userName}`}>
      <div className="space-y-4">
        {allRoles?.map((role: RoleResponse) => (
          <div key={role.id} className="flex items-center space-x-3">
            <input
              type="checkbox"
              id={`role-${role.id}`}
              checked={selectedRoles.includes(role.id)}
              onChange={() => handleToggleRole(role.id)}
              className="h-4 w-4 text-indigo-600 rounded border-gray-300"
            />
            <label htmlFor={`role-${role.id}`} className="text-sm text-gray-700">
              {role.name} {role.description && `- ${role.description}`}
            </label>
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-end">
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  );
};