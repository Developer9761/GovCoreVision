import { useGetDashboardSummary, useGetRecentViolations, useGetViolationStats } from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { AlertTriangle, FileText, CreditCard, TrendingUp, Clock, CheckCircle } from "lucide-react";
import { Link } from "wouter";

const COLORS = ["#00d4ff", "#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b"];

function StatCard({ title, value, icon: Icon, color, subtitle }: { title: string; value: string | number; icon: any; color: string; subtitle?: string }) {
  return (
    <div className="glass-card rounded-xl p-5 transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,255,255,0.1)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground tracking-wider uppercase mb-1">{title}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: summary } = useGetDashboardSummary();
  const { data: recentViolations } = useGetRecentViolations();
  const { data: stats } = useGetViolationStats();

  const violationTypeLabels: Record<string, string> = {
    no_helmet: "No Helmet",
    triple_riding: "Triple Riding",
    red_light: "Red Light",
  };

  const chartData = stats?.map((s) => ({
    name: violationTypeLabels[s.type] || s.type,
    count: s.count,
    percentage: s.percentage,
  })) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Traffic Violation Detection Overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Violations"
          value={summary?.totalViolations ?? 0}
          icon={AlertTriangle}
          color="bg-primary/20 text-primary"
        />
        <StatCard
          title="Pending"
          value={summary?.pendingViolations ?? 0}
          icon={Clock}
          color="bg-yellow-500/20 text-yellow-400"
          subtitle="Awaiting resolution"
        />
        <StatCard
          title="E-Challans Issued"
          value={summary?.totalChallans ?? 0}
          icon={FileText}
          color="bg-blue-500/20 text-blue-400"
        />
        <StatCard
          title="Amount Collected"
          value={`Rs. ${(summary?.collectedAmount ?? 0).toLocaleString()}`}
          icon={CreditCard}
          color="bg-green-500/20 text-green-400"
          subtitle={`Pending: Rs. ${(summary?.pendingAmount ?? 0).toLocaleString()}`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground tracking-wider uppercase mb-4">Violations by Type</h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: "rgba(15,23,42,0.9)", border: "1px solid rgba(0,212,255,0.3)", borderRadius: "8px" }}
                  labelStyle={{ color: "#e2e8f0" }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">No data available</div>
          )}
        </div>

        <div className="glass-card rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground tracking-wider uppercase mb-4">Distribution</h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="count" label={({ name, percentage }) => `${name}: ${percentage}%`}>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "rgba(15,23,42,0.9)", border: "1px solid rgba(0,212,255,0.3)", borderRadius: "8px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">No data available</div>
          )}
        </div>
      </div>

      <div className="glass-card rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-foreground tracking-wider uppercase">Recent Violations</h2>
          <Link href="/violations">
            <span className="text-xs text-primary hover:text-primary/80 cursor-pointer">View All</span>
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/30">
                <th className="text-left py-2 px-3 text-xs text-muted-foreground tracking-wider">VEHICLE</th>
                <th className="text-left py-2 px-3 text-xs text-muted-foreground tracking-wider">TYPE</th>
                <th className="text-left py-2 px-3 text-xs text-muted-foreground tracking-wider">VIOLATION</th>
                <th className="text-left py-2 px-3 text-xs text-muted-foreground tracking-wider">FINE</th>
                <th className="text-left py-2 px-3 text-xs text-muted-foreground tracking-wider">STATUS</th>
              </tr>
            </thead>
            <tbody>
              {recentViolations?.map((v) => (
                <tr key={v.id} className="border-b border-border/10 hover:bg-white/5 transition-colors">
                  <td className="py-3 px-3 text-sm font-mono">{v.vehicleNumber}</td>
                  <td className="py-3 px-3">
                    <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">{v.vehicleType}</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="text-xs px-2 py-1 rounded-full bg-destructive/10 text-red-400 border border-red-500/20">
                      {violationTypeLabels[v.violationType] || v.violationType}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-sm">Rs. {v.fineAmount}</td>
                  <td className="py-3 px-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${v.status === "pending" ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20" : "bg-green-500/10 text-green-400 border border-green-500/20"}`}>
                      {v.status}
                    </span>
                  </td>
                </tr>
              ))}
              {(!recentViolations || recentViolations.length === 0) && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground text-sm">No violations recorded yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
