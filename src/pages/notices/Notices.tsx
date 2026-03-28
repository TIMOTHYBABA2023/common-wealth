import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { noticeApi } from '../../api/services';
import { DataTable } from '../../components/common/DataTable';
import { Button } from '../../components/common/Button';
import { CreateNoticeModal } from './CreateNoticeModal';
import { NoticeResponse, NoticeType, RoleType } from '../../types';
import { useAuthStore } from '../../stores/authStore';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function Notices() {
  const [page, setPage] = useState(0);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<NoticeResponse | null>(
    null,
  );
  const queryClient = useQueryClient();
  const { roles } = useAuthStore();
  const userRoles = roles;
  const canManage =
    userRoles.includes(RoleType.SUPER_ADMIN) ||
    userRoles.includes(RoleType.FIN_ADMIN) ||
    userRoles.includes(RoleType.TECH_ADMIN);

  const { data, isLoading } = useQuery({
    queryKey: ['notices', page],
    queryFn: () => noticeApi.getAll(page), // ✅ no .then
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => noticeApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] });
      toast.success('Notice deleted');
    },
  });

  const publishMutation = useMutation({
    mutationFn: (id: number) => noticeApi.publish(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] });
      toast.success('Notice published');
    },
  });

  const unpublishMutation = useMutation({
    mutationFn: (id: number) => noticeApi.unpublish(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] });
      toast.success('Notice unpublished');
    },
  });

  const pinMutation = useMutation({
    mutationFn: (id: number) => noticeApi.pin(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] });
      toast.success('Notice pinned');
    },
  });

  const unpinMutation = useMutation({
    mutationFn: (id: number) => noticeApi.unpin(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] });
      toast.success('Notice unpinned');
    },
  });

  const columns = [
    { header: 'ID', accessor: 'id' },
    { header: 'Title', accessor: 'title' },
    { header: 'Type', accessor: 'type' },
    {
      header: 'Content',
      accessor: 'content',
      cell: (value: string) => value?.substring(0, 50) + '...',
    },
    {
      header: 'Published',
      accessor: 'published',
      cell: (_value: any, row: any) => {
        const published = row?.published ?? (row as any)?.isPublished ?? false;
        return (
          <span
            className={`px-2 py-1 text-xs rounded-full ${published ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}
          >
            {published ? 'Published' : 'Draft'}
          </span>
        );
      },
    },
    {
      header: 'Pinned',
      accessor: 'pinned',
      cell: (_value: any, row: any) =>
        (row?.pinned ?? (row as any)?.isPinned) ? '📌' : '',
    },
    {
      header: 'Date',
      accessor: 'createdDate',
      cell: (value: string) => format(new Date(value), 'dd/MM/yyyy'),
    },
    {
      header: 'Actions',
      accessor: 'id',
      cell: (_: any, row: NoticeResponse) => {
        const published = row?.published ?? (row as any)?.isPublished ?? false;
        const pinned = row?.pinned ?? (row as any)?.isPinned ?? false;
        return (
          <div className="flex space-x-2">
            {canManage && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditingNotice(row)}
                >
                  Edit
                </Button>

                {!published ? (
                  <Button
                    size="sm"
                    variant="success"
                    onClick={() => publishMutation.mutate(row.id)}
                  >
                    Publish
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => unpublishMutation.mutate(row.id)}
                  >
                    Unpublish
                  </Button>
                )}

                {!pinned ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => pinMutation.mutate(row.id)}
                  >
                    Pin
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => unpinMutation.mutate(row.id)}
                  >
                    Unpin
                  </Button>
                )}

                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => deleteMutation.mutate(row.id)}
                >
                  Delete
                </Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Notices</h1>
        {canManage && (
          <Button onClick={() => setCreateModalOpen(true)}>
            Create Notice
          </Button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={data?.content || []}
        loading={isLoading}
        pagination={{
          page: data?.pageNumber || 0,
          totalPages: data?.totalPages || 0,
          onPageChange: setPage,
        }}
      />

      <CreateNoticeModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        notice={editingNotice}
        onSuccess={() => setEditingNotice(null)}
      />
    </div>
  );
}
