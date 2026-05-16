import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { Users, Package, ShoppingCart, DollarSign } from "lucide-react";
import api from "../lib/axios";
import LoadingSpinner from "./LoadingSpinner";

const StatCard = ({ icon: Icon, label, value }) => (
  <div className="card-surface flex items-center justify-between p-4">
    <div>
      <p className="text-sm text-ink-dim">{label}</p>
      <p className="mt-1 text-2xl font-bold text-brand-400">{value}</p>
    </div>
    <div className="rounded-lg bg-brand-700/30 p-3 text-brand-400">
      <Icon className="h-6 w-6" />
    </div>
  </div>
);

const AnalyticsTab = () => {
  const [analytics, setAnalytics] = useState(null);
  const [daily, setDaily] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/analytics");
        setAnalytics(data.analyticsData);
        setDaily(data.dailySalesData);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Users}
          label="Total Users"
          value={analytics?.users?.toLocaleString() || 0}
        />
        <StatCard
          icon={Package}
          label="Total Products"
          value={analytics?.products?.toLocaleString() || 0}
        />
        <StatCard
          icon={ShoppingCart}
          label="Total Sales"
          value={analytics?.totalSales?.toLocaleString() || 0}
        />
        <StatCard
          icon={DollarSign}
          label="Total Revenue"
          value={`$${(analytics?.totalRevenue || 0).toFixed(2)}`}
        />
      </div>

      <div className="card-surface p-4 sm:p-6">
        <h3 className="mb-4 text-base font-semibold text-ink sm:text-lg">
          Sales & Revenue (last 7 days)
        </h3>
        <div className="h-64 w-full sm:h-80 lg:h-[360px]">
          <ResponsiveContainer>
            <LineChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="date" stroke="var(--ink-dim)" fontSize={12} />
              <YAxis yAxisId="left" stroke="var(--ink-dim)" fontSize={12} />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="var(--ink-dim)"
                fontSize={12}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--surface)",
                  border: "1px solid var(--surface-border)",
                  color: "var(--ink)",
                }}
              />
              <Legend />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="sales"
                stroke="rgb(var(--brand-500))"
                strokeWidth={2}
                name="Sales"
                dot={false}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="revenue"
                stroke="rgb(var(--brand-300))"
                strokeWidth={2}
                name="Revenue"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsTab;
