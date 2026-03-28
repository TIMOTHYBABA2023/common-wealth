import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '../../api/services';
import { Button } from '../../components/common/Button';
import { RoleType } from '../../types';
import toast from 'react-hot-toast';
import { FormInput } from '../../components/forms/FormInput';

const phoneRegex = /^\+?[0-9]{10,15}$/;

const registerSchema = z.object({
  firstname: z.string().min(2, 'First name must be at least 2 characters').max(50),
  lastname: z.string().min(2, 'Last name must be at least 2 characters').max(50),
  email: z.string().email('Invalid email address'),
  passport: z.string().optional(),
  phoneNumber: z.string().regex(phoneRegex, 'Invalid phone number format (e.g., +2348012345678)'),
  remitanceBankName: z.string().optional(),
  remitanceAccNumber: z.string().optional(),
  userName: z.string().min(3, 'Username must be at least 3 characters').max(20),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  // For now, we assign a default role; backend might require at least one role.
  // We'll send [RoleType.USER] by default (or allow selection later)
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true);
    try {
      // Add default role – backend requires at least one role
      const payload = {
        ...data,
        roles: [RoleType.USER], // default role; adjust as needed
      };
      await authApi.register(payload);
      toast.success('Registration successful! Please login.');
      navigate('/login');
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create a new account
          </h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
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

          <div>
            <Button type="submit" isLoading={loading} className="w-full">
              Register
            </Button>
          </div>
          <div className="text-center text-sm">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}