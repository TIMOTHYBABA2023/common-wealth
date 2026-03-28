import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '../../api/services';
import { Button } from '../../components/common/Button';
import toast from 'react-hot-toast';
import { FormInput } from '../../components/forms/FormInput';

const resetRequestSchema = z.object({
  email: z.string().email('Invalid email address'),
});

type ResetRequestForm = z.infer<typeof resetRequestSchema>;

export default function ResetPassword() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetRequestForm>({
    resolver: zodResolver(resetRequestSchema),
  });

  const onSubmit = async (data: ResetRequestForm) => {
    setLoading(true);
    try {
      await authApi.resetPassword(data.email); // ✅ send email only
      toast.success('Password reset link sent to your email.');
      navigate('/login');
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Reset your password
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Enter your email address and we'll send you a link to reset your password.
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <FormInput
            label="Email address"
            type="email"
            {...register('email')}
            error={errors.email?.message}
            autoComplete="email"
          />
          <div>
            <Button type="submit" isLoading={loading} className="w-full">
              Send reset link
            </Button>
          </div>
          <div className="text-center text-sm">
            Remember your password?{' '}
            <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}