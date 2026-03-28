import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { reportApi, paymentApi, expenseApi } from '../../api/services';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { FormInput } from '../../components/forms/FormInput';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { Download, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../stores/authStore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { toLocalDateTime } from '../../lib/date-util';

const filterSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  userId: z.number().optional(),
  reportType: z.string().optional(),
});

type FilterForm = z.infer<typeof filterSchema>;

export default function Reports() {
  const [summaryFilter, setSummaryFilter] = useState<FilterForm>({});
  const { user } = useAuthStore();

  const { register, handleSubmit } = useForm<FilterForm>({
    resolver: zodResolver(filterSchema),
  });

  const { data: financialSummary, refetch: refetchSummary } = useQuery({
    queryKey: ['financial-summary', summaryFilter],
    queryFn: () => reportApi.financialSummary(summaryFilter),
    enabled: false,
  });

  const { data: userContribution } = useQuery({
    queryKey: ['user-contribution', user?.id],
    queryFn: () => (user?.id ? reportApi.userContribution(user.id) : null),
    enabled: !!user,
  });

  const { data: payments } = useQuery({
    queryKey: ['payments-report'],
    queryFn: () => paymentApi.getAll(0, 1000).then((res) => res.content),
  });

  const { data: expenses } = useQuery({
    queryKey: ['expenses-report'],
    queryFn: () => expenseApi.getAll(0, 1000).then((res) => res.content),
  });

  const handleGenerateSummary = (data: FilterForm) => {
  const payload = {
    ...data,
    startDate: data.startDate ? toLocalDateTime(data.startDate) : undefined,
    endDate: data.endDate ? toLocalDateTime(data.endDate) : undefined,
  };
  setSummaryFilter(payload);
  refetchSummary();
};

  const handleDownloadExpenseReport = async (data: FilterForm) => {
    try {
      const response = await reportApi.expenseReport(data);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `expense-report-${format(new Date(), 'yyyyMMdd')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error('Failed to download report');
    }
  };

  const handleDownloadPaymentReport = async (data: FilterForm) => {
    try {
      const response = await reportApi.paymentReport(data);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `payment-report-${format(new Date(), 'yyyyMMdd')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error('Failed to download report');
    }
  };

  const handleMonthlyReport = async () => {
    const now = new Date();
    try {
      const response = await reportApi.monthlyReport(now.getFullYear(), now.getMonth() + 1);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `monthly-report-${format(now, 'yyyy-MM')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error('Failed to download monthly report');
    }
  };

  // Prepare chart data
  const paymentsByStatus = payments?.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + p.amount;
    return acc;
  }, {} as Record<string, number>);

  const expensesByCategory = expenses?.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(paymentsByStatus || {}).map(([name, value]) => ({ name, value }));
  const expenseChartData = Object.entries(expensesByCategory || {}).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Reports</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Financial Summary */}
        <Card title="Financial Summary">
          <form onSubmit={handleSubmit(handleGenerateSummary)} className="space-y-4 mb-4">
            <div className="grid grid-cols-2 gap-2">
              <FormInput label="Start Date" type="date" {...register('startDate')} />
              <FormInput label="End Date" type="date" {...register('endDate')} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <FormInput label="User ID (optional)" type="number" {...register('userId', { valueAsNumber: true })} />
              <FormInput label="Report Type (optional)" {...register('reportType')} placeholder="PDF, EXCEL" />
            </div>
            <Button type="submit" size="sm">Generate</Button>
          </form>
          {financialSummary && (
            <div className="mt-4 space-y-2">
              <p><span className="font-medium">Total Income:</span> ${financialSummary.totalIncome.toLocaleString()}</p>
              <p><span className="font-medium">Total Expenses:</span> ${financialSummary.totalExpenses.toLocaleString()}</p>
              <p><span className="font-medium">Net Balance:</span> ${financialSummary.netBalance.toLocaleString()}</p>
              <p><span className="font-medium">Pending Payments:</span> ${financialSummary.pendingPayments.toLocaleString()}</p>
              <p><span className="font-medium">Pending Expenses:</span> ${financialSummary.pendingExpenses.toLocaleString()}</p>
              <p className="text-sm text-gray-500">
                {format(new Date(financialSummary.periodStart), 'dd/MM/yyyy')} - {format(new Date(financialSummary.periodEnd), 'dd/MM/yyyy')}
              </p>
            </div>
          )}
        </Card>

        {/* User Contribution */}
        <Card title="My Contribution">
          {userContribution ? (
            <div className="space-y-2">
              <p><span className="font-medium">Total Contributions:</span> ${userContribution.totalContributions.toLocaleString()}</p>
              <p><span className="font-medium">Verified:</span> ${userContribution.verifiedContributions.toLocaleString()}</p>
              <p><span className="font-medium">Pending:</span> ${userContribution.pendingContributions.toLocaleString()}</p>
              <p><span className="font-medium">Payments Count:</span> {userContribution.paymentCount}</p>
              {userContribution.lastPaymentDate && (
                <p><span className="font-medium">Last Payment:</span> {format(new Date(userContribution.lastPaymentDate), 'dd/MM/yyyy')}</p>
              )}
            </div>
          ) : (
            <p className="text-gray-500">No contribution data available.</p>
          )}
        </Card>

        {/* Expense Report Download */}
        <Card title="Expense Report">
          <form onSubmit={handleSubmit(handleDownloadExpenseReport)} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <FormInput label="Start Date" type="date" {...register('startDate')} />
              <FormInput label="End Date" type="date" {...register('endDate')} />
            </div>
            <Button type="submit" variant="outline" icon={<Download size={16} />}>
              Download PDF
            </Button>
          </form>
        </Card>

        {/* Payment Report Download */}
        <Card title="Payment Report">
          <form onSubmit={handleSubmit(handleDownloadPaymentReport)} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <FormInput label="Start Date" type="date" {...register('startDate')} />
              <FormInput label="End Date" type="date" {...register('endDate')} />
            </div>
            <Button type="submit" variant="outline" icon={<Download size={16} />}>
              Download PDF
            </Button>
          </form>
        </Card>

        {/* Monthly Report */}
        <Card title="Monthly Report">
          <p className="text-sm text-gray-600 mb-4">Generate a complete monthly financial report.</p>
          <Button onClick={handleMonthlyReport} variant="outline" icon={<FileText size={16} />}>
            Download Current Month
          </Button>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <Card title="Payments by Status">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#4f46e5" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Expenses by Category">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={expenseChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}