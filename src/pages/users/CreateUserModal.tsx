import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { FormInput } from '../../components/forms/FormInput';
import { userApi, roleApi } from '../../api/services';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { RoleType, CreateUserRequest } from '../../types';
import { useEffect } from 'react';

const phoneRegex = /^\+?[0-9]{10,15}$/;

const createUserSchema = z.object({
  firstname: z.string().min(2, 'First name must be at least 2 characters').max(50),
  lastname: z.string().min(2, 'Last name must be at least 2 characters').max(50),
  email: z.string().email('Invalid email address'),
  passport: z.string().optional(),
  phoneNumber: z.string().regex(phoneRegex, 'Invalid phone number format (e.g., +2348012345678)'),
  remitanceBankName: z.string().optional(),
  remitanceAccNumber: z.string().optional(),
  userName: z.string().min(3, 'Username must be at least 3 characters').max(20),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  roles: z.array(z.nativeEnum(RoleType)).min(1, 'Select at least one role'),
});

type CreateUserForm = z.infer<typeof createUserSchema>;

interface Props {
  open: boolean;
  onClose: () => void;
}

export const CreateUserModal = ({ open, onClose }: Props) => {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateUserForm>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      roles: [RoleType.USER],
    },
  });

  const selectedRoles = watch('roles', [RoleType.USER]);

  // Fetch available roles for selection
  const { data: roles } = useQuery({
    queryKey: ['roles', 'active'],
    queryFn: () => roleApi.getActive(),
  });

  const mutation = useMutation({
    mutationFn: (data: CreateUserRequest) => userApi.createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User created successfully');
      reset();
      onClose();
    },
  });

  const onSubmit = (data: CreateUserForm) => {
    mutation.mutate(data);
  };

  const handleRoleToggle = (role: RoleType) => {
    const current = selectedRoles || [];
    if (current.includes(role)) {
      setValue('roles', current.filter(r => r !== role));
    } else {
      setValue('roles', [...current, role]);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Create New User" size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="First Name"
            {...register('firstname')}
            error={errors.firstname?.message}
          />
          <FormInput
            label="Last Name"
            {...register('lastname')}
            error={errors.lastname?.message}
          />
          <FormInput
            label="Email"
            type="email"
            {...register('email')}
            error={errors.email?.message}
          />
          <FormInput
            label="Username"
            {...register('userName')}
            error={errors.userName?.message}
          />
          <FormInput
            label="Phone Number"
            {...register('phoneNumber')}
            placeholder="+2348012345678"
            error={errors.phoneNumber?.message}
          />
          <FormInput
            label="Passport ID (optional)"
            {...register('passport')}
            error={errors.passport?.message}
          />
          <FormInput
            label="Remittance Bank (optional)"
            {...register('remitanceBankName')}
            error={errors.remitanceBankName?.message}
          />
          <FormInput
            label="Remittance Account Number (optional)"
            {...register('remitanceAccNumber')}
            error={errors.remitanceAccNumber?.message}
          />
          <FormInput
            label="Password"
            type="password"
            {...register('password')}
            error={errors.password?.message}
          />
        </div>

        {/* Role Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Roles <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {roles?.map((role) => (
              <label key={role.id} className="flex items-center space-x-2 p-2 border rounded hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={selectedRoles.includes(role.name)}
                  onChange={() => handleRoleToggle(role.name)}
                  className="h-4 w-4 text-indigo-600 rounded border-gray-300"
                />
                <span className="text-sm text-gray-700">{role.displayName}</span>
              </label>
            ))}
          </div>
          {errors.roles && <p className="mt-1 text-xs text-red-600">{errors.roles.message}</p>}
        </div>

        <div className="flex justify-end space-x-2 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={mutation.isPending}>
            Create User
          </Button>
        </div>
      </form>
    </Modal>
  );
};