import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { FormInput } from '../../components/forms/FormInput';
import { expenseApi } from '../../api/services';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ExpenseCategory } from '../../types';

const expenseSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  category: z.nativeEnum(ExpenseCategory),
  expenseDate: z.string().min(1, 'Date is required'),
  vendor: z.string().max(100, 'Vendor name too long').optional(),
  receiptNumber: z.string().max(100, 'Receipt number too long').optional(),
  receiptUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
});

type ExpenseForm = z.infer<typeof expenseSchema>;

interface Props {
  open: boolean;
  onClose: () => void;
}

export const CreateExpenseModal = ({ open, onClose }: Props) => {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExpenseForm>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      category: ExpenseCategory.OPERATIONAL,
      expenseDate: new Date().toISOString().split('T')[0],
    },
  });

  const mutation = useMutation({
    mutationFn: (data: ExpenseForm) => expenseApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      toast.success('Expense created');
      reset();
      onClose();
    },
  });

  const onSubmit = (data: ExpenseForm) => {
    mutation.mutate(data);
  };

  return (
    <Modal open={open} onClose={onClose} title="Create Expense">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormInput
          label="Title"
          {...register('title')}
          error={errors.title?.message}
        />
        <FormInput
          label="Description"
          {...register('description')}
          error={errors.description?.message}
        />
        <FormInput
          label="Amount"
          type="number"
          step="0.01"
          {...register('amount', { valueAsNumber: true })}
          error={errors.amount?.message}
        />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select
            {...register('category')}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          >
            {Object.values(ExpenseCategory).map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category.message}</p>}
        </div>
        <FormInput
          label="Expense Date"
          type="date"
          {...register('expenseDate')}
          error={errors.expenseDate?.message}
        />
        <FormInput
          label="Vendor (optional)"
          {...register('vendor')}
          error={errors.vendor?.message}
        />
        <FormInput
          label="Receipt Number (optional)"
          {...register('receiptNumber')}
          error={errors.receiptNumber?.message}
        />
        <FormInput
          label="Receipt URL (optional)"
          {...register('receiptUrl')}
          error={errors.receiptUrl?.message}
          placeholder="https://..."
        />
        <div className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={mutation.isPending}>
            Create
          </Button>
        </div>
      </form>
    </Modal>
  );
};