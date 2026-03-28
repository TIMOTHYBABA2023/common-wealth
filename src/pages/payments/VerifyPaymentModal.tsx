import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { FormInput } from '../../components/forms/FormInput';
import { paymentApi } from '../../api/services';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { PaymentResponse } from '../../types';

const verifySchema = z.object({
  remarks: z.string().min(1, 'Remarks are required'), // required
});

type VerifyForm = z.infer<typeof verifySchema>;

interface Props {
  open: boolean;
  onClose: () => void;
  payment: PaymentResponse;
}

export const VerifyPaymentModal = ({ open, onClose, payment }: Props) => {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VerifyForm>({
    resolver: zodResolver(verifySchema),
  });

  const verifyMutation = useMutation({
    mutationFn: (data: VerifyForm) => paymentApi.verify(payment.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Payment verified');
      reset();
      onClose();
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (data: VerifyForm) => paymentApi.reject(payment.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Payment rejected');
      reset();
      onClose();
    },
  });

  return (
    <Modal open={open} onClose={onClose} title="Verify/Reject Payment">
      <div className="mb-4 p-3 bg-gray-50 rounded">
        <p><span className="font-medium">Amount:</span> ${payment.amount.toFixed(2)}</p>
        <p><span className="font-medium">Reference:</span> {payment.paymentReference}</p>
        <p><span className="font-medium">Date:</span> {payment.paymentDate}</p>
      </div>
      <form className="space-y-4">
        <FormInput
          label="Remarks"
          {...register('remarks')}
          error={errors.remarks?.message}
          placeholder="Required"
        />
        <div className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={handleSubmit((data) => rejectMutation.mutate(data))}
            isLoading={rejectMutation.isPending}
          >
            Reject
          </Button>
          <Button
            type="button"
            variant="success"
            onClick={handleSubmit((data) => verifyMutation.mutate(data))}
            isLoading={verifyMutation.isPending}
          >
            Verify
          </Button>
        </div>
      </form>
    </Modal>
  );
};