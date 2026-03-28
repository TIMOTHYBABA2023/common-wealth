import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export function PaymentChart({ stats }: any) {
  const data = [
    { name: 'Pending', value: stats.pending },
    { name: 'Verified', value: stats.verified },
    { name: 'Rejected', value: stats.rejected },
    { name: 'Cancelled', value: stats.cancelled },
  ];

  const COLORS = ['#facc15', '#22c55e', '#ef4444', '#9ca3af'];

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border">
      <h2 className="text-lg font-semibold mb-4">
        Payment Distribution
      </h2>

      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            outerRadius={80}
            label
          >
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}