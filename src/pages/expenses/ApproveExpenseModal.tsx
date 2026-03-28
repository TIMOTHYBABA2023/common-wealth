import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { expenseApi } from '../../api/services';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ExpenseResponse } from '../../types';
import { FormInput } from '../../components/forms/FormInput';

const approveSchema = z.object({
  remarks: z.string().optional(),
});

type ApproveForm = z.infer<typeof approveSchema>;

interface Props {
  open: boolean;
  onClose: () => void;
  expense: ExpenseResponse;
}

export const ApproveExpenseModal = ({ open, onClose, expense }: Props) => {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ApproveForm>({
    resolver: zodResolver(approveSchema),
  });

  const mutation = useMutation({
    mutationFn: (data: ApproveForm) => expenseApi.approve(expense.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      toast.success('Expense approved');
      reset();
      onClose();
    },
  });

  const onSubmit = (data: ApproveForm) => {
    mutation.mutate(data);
  };

  return (
    <Modal open={open} onClose={onClose} title="Approve Expense">
      <div className="mb-4 p-3 bg-gray-50 rounded">
        <p><span className="font-medium">Amount:</span> ${expense.amount.toFixed(2)}</p>
        <p><span className="font-medium">Category:</span> {expense.category}</p>
        <p><span className="font-medium">Description:</span> {expense.description}</p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormInput
          label="Remarks (optional)"
          {...register('remarks')}
          error={errors.remarks?.message}
        />
        <div className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="success" isLoading={mutation.isPending}>
            Approve
          </Button>
        </div>
      </form>
    </Modal>
  );
};