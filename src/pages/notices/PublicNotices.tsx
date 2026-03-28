import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { noticeApi } from '../../api/services';
import { DataTable } from '../../components/common/DataTable';
import { format } from 'date-fns';
import { Button } from '../../components/common/Button';

export default function PublicNotices() {
  const [page, setPage] = useState(0);
  const queryClient = useQueryClient();

  const { data: notices = [], isLoading } = useQuery({
    queryKey: ['public-notices', page],
    queryFn: () => noticeApi.getPublic(page),
  });

  const markReadMutation = useMutation({
    mutationFn: (id: number) => noticeApi.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['public-notices', page] });
      queryClient.invalidateQueries({ queryKey: ['notice-unread-count'] });
    },
  });

  const columns = [
    { header: 'ID', accessor: 'id' },
    { header: 'Title', accessor: 'title' },
    { header: 'Type', accessor: 'type' },
    {
      header: 'Date',
      accessor: 'createdDate',
      cell: (v: string) => format(new Date(v), 'dd/MM/yyyy'),
    },
    {
      header: 'Status',
      accessor: 'isRead',
      cell: (_: any, row: any) => (
        <Button
          size="sm"
          variant={row.isRead ? 'secondary' : 'primary'}
          onClick={() => markReadMutation.mutate(row.id)}
        >
          {row.isRead ? 'Read' : 'Mark as Read'}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Notices</h1>
      </div>

      <DataTable
        columns={columns}
        data={notices.filter((n: any) => n.isPublished)}
        loading={isLoading}
        pagination={{
          page: page,
          totalPages: 1,
          onPageChange: setPage,
        }}
      />
    </div>
  );
}