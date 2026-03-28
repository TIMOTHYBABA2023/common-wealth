import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { userApi, paymentApi, reportApi, authApi } from '../../api/services';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { FormInput } from '../../components/forms/FormInput';
import { useAuthStore } from '../../stores/authStore';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, 'Old password is required'),
  newPassword: z.string().min(6, 'Minimum 6 characters'),
  confirmPassword: z.string().min(6),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type ChangePasswordForm = z.infer<typeof changePasswordSchema>;

export default function Profile() {

  const { user: authUser } = useAuthStore();

  const [tab, setTab] = useState('activity');
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  // Profile
  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: () => userApi.getProfile(),
  });

  // Payments
const { data: payments } = useQuery({
  queryKey: ['user-payments', authUser?.id],
  queryFn: async () => {
    if (!authUser?.id) return [];
    const res = await paymentApi.getUserPayments(authUser.id);
    return res.content ?? [];
  },
  enabled: !!authUser,
});

  // Contribution summary
  const { data: contribution } = useQuery({
    queryKey: ['contribution'],
    queryFn: () => reportApi.userContribution(authUser!.id),
    enabled: !!authUser,
  });

  // Change password
  const changePasswordMutation = useMutation({
    mutationFn: (data: ChangePasswordForm) =>
      authApi.changePassword({
        oldPassword: data.oldPassword,
        newPassword: data.newPassword
      }),
    onSuccess: () => {
      toast.success('Password changed successfully');
      setPasswordModalOpen(false);
    }
  });

  const { register, handleSubmit, formState: { errors } } =
    useForm<ChangePasswordForm>({
      resolver: zodResolver(changePasswordSchema)
    });

  const onSubmitPasswordChange = (data: ChangePasswordForm) => {
    changePasswordMutation.mutate(data);
  };

  const fullName =
    profile?.fullName ||
    `${profile?.firstname || ''} ${profile?.lastname || ''}` ||
    profile?.userName;

  return (

    <div className="max-w-6xl mx-auto pb-20">

      {/* COVER BANNER */}
      <div className="h-56 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-xl relative">

        {/* AVATAR */}
        <div className="absolute -bottom-12 left-10">
          <div className="h-28 w-28 rounded-full bg-white flex items-center justify-center text-3xl font-bold shadow-lg">
            {fullName?.charAt(0)}
          </div>
        </div>

      </div>


      {/* PROFILE HEADER */}
      <div className="mt-16 px-10 flex flex-col md:flex-row md:items-center md:justify-between">

        <div>

          <h1 className="text-2xl font-bold">{fullName}</h1>

          <p className="text-gray-500">{profile?.email}</p>

          {profile?.phoneNumber && (
            <p className="text-gray-500 text-sm">{profile.phoneNumber}</p>
          )}

          <div className="text-sm text-gray-400 mt-2">
            Member since {profile?.createdAt ? format(new Date(profile.createdAt), 'dd MMM yyyy') : '-'}
          </div>

        </div>

        <div className="mt-4 md:mt-0 flex gap-3">

          <Button onClick={() => setPasswordModalOpen(true)}>
            Change Password
          </Button>

        </div>

      </div>


      {/* QUICK STATS */}
      <div className="grid md:grid-cols-4 gap-4 mt-8 px-6">

        <Card>
          <p className="text-gray-500 text-sm">Total Contributions</p>
          <p className="text-xl font-bold">
            ${contribution?.totalContributions?.toLocaleString() || 0}
          </p>
        </Card>

        <Card>
          <p className="text-gray-500 text-sm">Verified</p>
          <p className="text-xl font-bold text-green-600">
            ${contribution?.verifiedContributions?.toLocaleString() || 0}
          </p>
        </Card>

        <Card>
          <p className="text-gray-500 text-sm">Pending</p>
          <p className="text-xl font-bold text-yellow-600">
            ${contribution?.pendingContributions?.toLocaleString() || 0}
          </p>
        </Card>

        <Card>
          <p className="text-gray-500 text-sm">Payments</p>
          <p className="text-xl font-bold">
            {contribution?.paymentCount || 0}
          </p>
        </Card>

      </div>


      {/* PROFILE TABS */}
      <div className="mt-10 border-b px-6 flex gap-6">

        {['activity', 'payments', 'about'].map(t => (

          <button
            key={t}
            onClick={() => setTab(t)}
            className={`pb-3 capitalize ${
              tab === t
                ? 'border-b-2 border-indigo-600 font-semibold'
                : 'text-gray-500'
            }`}
          >
            {t}
          </button>

        ))}

      </div>


      {/* TAB CONTENT */}
      <div className="mt-6 px-6">

        {/* ACTIVITY FEED */}
        {tab === 'activity' && (

          <div className="space-y-4">

            {payments?.slice(0,5).map(payment => (

              <Card key={payment.id}>

                <div className="flex justify-between">

                  <div>

                    <p className="font-semibold">
                      Payment of ${payment.amount}
                    </p>

                    <p className="text-sm text-gray-500">
                      {format(new Date(payment.createdDate), 'dd MMM yyyy')}
                    </p>

                  </div>

                  <span className={`text-xs px-2 py-1 rounded ${
                    payment.status === 'VERIFIED'
                      ? 'bg-green-100 text-green-700'
                      : payment.status === 'PENDING'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-red-100 text-red-700'
                  }`}>

                    {payment.status}

                  </span>

                </div>

              </Card>

            ))}

          </div>

        )}


        {/* PAYMENTS TAB */}
        {tab === 'payments' && (

          <div className="space-y-3">

            {payments?.map(payment => (

              <Card key={payment.id}>

                <div className="flex justify-between">

                  <div>

                    <p className="font-semibold">${payment.amount}</p>

                    <p className="text-sm text-gray-500">
                      {format(new Date(payment.createdDate), 'dd MMM yyyy')}
                    </p>

                  </div>

                  <span>{payment.status}</span>

                </div>

              </Card>

            ))}

          </div>

        )}

        {/* ABOUT TAB */}
        {tab === 'about' && (

          <Card>

            <div className="space-y-2 text-sm">

              <p><b>Username:</b> {profile?.userName}</p>

              <p><b>Email:</b> {profile?.email}</p>

              <p><b>Phone:</b> {profile?.phoneNumber || '-'}</p>

              <p><b>Remittance Bank:</b> {profile?.remitanceBankName || '-'}</p>

              <p><b>Account Number:</b> {profile?.remitanceAccNumber || '-'}</p>

              <p><b>Status:</b> {profile?.isEnabled ? 'Active' : 'Disabled'}</p>

            </div>

          </Card>

        )}

      </div>


      {/* PASSWORD MODAL */}

      <Modal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Change Password"
      >

        <form
          onSubmit={handleSubmit(onSubmitPasswordChange)}
          className="space-y-4"
        >

          <FormInput
            label="Old Password"
            type="password"
            {...register('oldPassword')}
            error={errors.oldPassword?.message}
          />

          <FormInput
            label="New Password"
            type="password"
            {...register('newPassword')}
            error={errors.newPassword?.message}
          />

          <FormInput
            label="Confirm Password"
            type="password"
            {...register('confirmPassword')}
            error={errors.confirmPassword?.message}
          />

          <Button type="submit" className="w-full">
            Update Password
          </Button>

        </form>

      </Modal>

    </div>

  );
}