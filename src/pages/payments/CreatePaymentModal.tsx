import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { FormInput } from '../../components/forms/FormInput';
import { paymentApi } from '../../api/services';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../stores/authStore';
import { PaymentRequest } from '../../types';

const paymentSchema = z.object({
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  userEmail: z.string().email('Valid email is required'),
  paymentDate: z.string().min(1, 'Date is required'),
  paymentReference: z
    .string()
    .min(3, 'Reference must be at least 3 characters')
    .max(100),
  bankName: z.string().max(100).optional(),
  accountNumber: z.string().max(50).optional(),
  description: z.string().max(1000).optional(),
  proofOfPaymentUrl: z.string().url('Invalid URL').optional(),
});

type PaymentForm = z.infer<typeof paymentSchema>;

interface Props {
  open: boolean;
  onClose: () => void;
}

export const CreatePaymentModal = ({ open, onClose }: Props) => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PaymentForm>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      paymentDate: new Date().toISOString().split('T')[0],
      userEmail: user?.email || '',
    },
  });

  const mutation = useMutation({
    mutationFn: (payload: PaymentRequest) => paymentApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Payment created');
      reset();
      onClose();
    },
  });

  const onSubmit = (data: PaymentForm) => {
    const payload: PaymentRequest = {
      amount: data.amount,
      userEmail: data.userEmail,
      paymentDate: data.paymentDate,
      paymentReference: data.paymentReference,
      bankName: data.bankName || undefined,
      accountNumber: data.accountNumber || undefined,
      description: data.description || undefined,
      proofOfPaymentUrl: data.proofOfPaymentUrl || undefined,
    };

    mutation.mutate(payload);
  };

  return (
    <Modal open={open} onClose={onClose} title="Create Payment">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormInput
          label="Amount"
          type="number"
          step="0.01"
          {...register('amount', { valueAsNumber: true })}
          error={errors.amount?.message as any}
        />

        <FormInput
          label="User Email"
          type="email"
          {...register('userEmail')}
          error={errors.userEmail?.message as any}
        />

        <FormInput
          label="Payment Date"
          type="date"
          {...register('paymentDate')}
          error={errors.paymentDate?.message as any}
        />
        <FormInput
          label="Payment Reference"
          {...register('paymentReference')}
          error={errors.paymentReference?.message as any}
        />
        <FormInput
          label="Bank Name (optional)"
          {...register('bankName')}
          error={errors.bankName?.message as any}
        />
        <FormInput
          label="Account Number (optional)"
          {...register('accountNumber')}
          error={errors.accountNumber?.message as any}
        />
        <FormInput
          label="Description (optional)"
          {...register('description')}
          error={errors.description?.message as any}
        />
        <FormInput
          label="Proof of Payment URL (optional)"
          {...register('proofOfPaymentUrl')}
          error={errors.proofOfPaymentUrl?.message as any}
          placeholder="https://..."
        />
        <div className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={mutation.status === 'pending'}>
            Create
          </Button>
        </div>
      </form>
    </Modal>
  );
};
