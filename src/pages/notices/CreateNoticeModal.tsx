import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { FormInput } from '../../components/forms/FormInput';
import { noticeApi } from '../../api/services';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { NoticeType, NoticeResponse } from '../../types';

const noticeSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  content: z.string().min(10, 'Content must be at least 10 characters'),
  type: z.nativeEnum(NoticeType),
  expiryDate: z.string().optional(),
  pinned: z.boolean().default(false),
  attachmentUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
});

type NoticeForm = z.infer<typeof noticeSchema>;

interface Props {
  open: boolean;
  onClose: () => void;
  notice?: NoticeResponse | null;
  onSuccess?: () => void;
}

export const CreateNoticeModal = ({
  open,
  onClose,
  notice,
  onSuccess,
}: Props) => {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<NoticeForm>({
    resolver: zodResolver(noticeSchema),
    defaultValues: {
      type: NoticeType.GENERAL,
      pinned: false,
    },
  });

  useEffect(() => {
    if (notice) {
      setValue('title', notice.title);
      setValue('content', notice.content);
      setValue('type', notice.type as NoticeType);
      setValue(
        'expiryDate',
        notice.expiryDate ? notice.expiryDate.split('T')[0] : '',
      );
      setValue('pinned', notice.pinned);
      setValue('attachmentUrl', notice.attachmentUrl || '');
    } else {
      reset();
    }
  }, [notice, setValue, reset]);

  const createMutation = useMutation({
    mutationFn: (data: NoticeForm) => noticeApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] });
      toast.success('Notice created');
      reset();
      onClose();
      if (onSuccess) onSuccess();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: NoticeForm }) =>
      noticeApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] });
      toast.success('Notice updated');
      reset();
      onClose();
      if (onSuccess) onSuccess();
    },
  });

  const onSubmit = (data: NoticeForm) => {
    if (notice) {
      updateMutation.mutate({ id: notice.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={notice ? 'Edit Notice' : 'Create Notice'}
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormInput
          label="Title"
          {...register('title')}
          error={errors.title?.message}
        />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Content
          </label>
          <textarea
            {...register('content')}
            rows={5}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
          {errors.content && (
            <p className="mt-1 text-xs text-red-600">
              {errors.content.message}
            </p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Type
          </label>
          <select
            {...register('type')}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          >
            {Object.values(NoticeType).map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.type && (
            <p className="mt-1 text-xs text-red-600">{errors.type.message}</p>
          )}
        </div>
        <FormInput
          label="Expiry Date (optional)"
          type="date"
          {...register('expiryDate')}
          error={errors.expiryDate?.message}
        />
        <FormInput
          label="Attachment URL (optional)"
          {...register('attachmentUrl')}
          error={errors.attachmentUrl?.message}
          placeholder="https://..."
        />
        <div className="flex items-center">
          <input
            type="checkbox"
            {...register('pinned')}
            className="h-4 w-4 text-indigo-600 rounded border-gray-300"
          />
          <label className="ml-2 text-sm text-gray-700">Pin this notice</label>
        </div>
        <div className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={createMutation.isPending || updateMutation.isPending}
          >
            {notice ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
