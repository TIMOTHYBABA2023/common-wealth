import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auditApi } from '../../api/services';
import { DataTable } from '../../components/common/DataTable';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { AuditTrailResponse, PageResponse } from '../../types';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';
import { FormInput } from '../../components/forms/FormInput';

interface Filters {
  userId?: string;
  module?: string;
  search?: string;
}

export default function AuditTrails() {
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState<Filters>({});

  const { register, handleSubmit } = useForm<Filters>({
    defaultValues: { userId: '', module: '', search: '' },
  });

  const onSubmit = (data: Filters) => {
    setFilters(data);
    setPage(0);
  };

  const { data: rawData, isLoading } = useQuery({
    queryKey: ['audit-trails', page, filters],
    queryFn: async (): Promise<PageResponse<AuditTrailResponse> | AuditTrailResponse[]> => {
      // Filtered API calls (non-paginated for simplicity)
      if (filters.userId) {
        const userId = parseInt(filters.userId);
        if (!isNaN(userId)) {
          const res = await auditApi.getUserAudits(userId);
          return res;
        }
      }
      if (filters.module) {
        const res = await auditApi.getModuleAudits(filters.module);
        return res;
      }
      if (filters.search) {
        const res = await auditApi.search(filters.search);
        return res;
      }

      // Default paginated endpoint
      return await auditApi.getAll(page, 10);
    },
  });

  // Normalize data for DataTable
  const isArray = Array.isArray(rawData);
  const tableData: AuditTrailResponse[] = isArray ? rawData : rawData?.content || [];
  const pageNumber = isArray ? 0 : rawData?.pageNumber || 0;
  const totalPages = isArray ? 1 : rawData?.totalPages || 1;

  const columns = [
    { header: 'ID', accessor: 'id' },
    {
      header: 'User',
      accessor: 'userFullName',
      cell: (_: any, row: AuditTrailResponse) => (
        <div>
          <div className="font-medium">{row.userFullName || 'System'}</div>
          {row.userEmail && <div className="text-xs text-gray-500">{row.userEmail}</div>}
        </div>
      ),
    },
    { header: 'Action', accessor: 'action' },
    { header: 'Module', accessor: 'module' },
    { header: 'Description', accessor: 'description' },
    { header: 'IP Address', accessor: 'ipAddress' },
    {
      header: 'User Agent',
      accessor: 'userAgent',
      cell: (value?: string) => (value ? value.substring(0, 30) + '...' : '-'),
    },
    {
      header: 'Timestamp',
      accessor: 'createdDate',
      cell: (value: string) => format(new Date(value), 'dd/MM/yyyy HH:mm:ss'),
    },
  ];

  return (
    <div className="space-y-6 bg-white p-6 rounded-lg shadow">
      <h1 className="text-2xl font-bold text-gray-900">Audit Trails</h1>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <FormInput label="User ID" {...register('userId')} placeholder="Filter by user ID" />
          <FormInput label="Module" {...register('module')} placeholder="e.g. PAYMENT, USER" />
          <FormInput label="Search" {...register('search')} placeholder="Search action or description" />
          <div className="flex items-end">
            <Button type="submit">Apply Filters</Button>
          </div>
        </form>
      </Card>

      <DataTable
        columns={columns}
        data={tableData}
        loading={isLoading}
        pagination={{
          page: pageNumber,
          totalPages,
          onPageChange: setPage,
        }}
      />
    </div>
  );
}
