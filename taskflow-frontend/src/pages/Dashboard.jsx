import { useAuth } from "../context/AuthContext";
import { useDashboard } from "../api/hooks/useDashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderKanban, CheckCircle, AlertTriangle, ListTodo, TrendingUp, Activity } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const actionLabels = {
  created: "yaratdı",
  updated: "yenilədi",
  deleted: "sildi",
  moved: "daşıdı",
  completed: "tamamladı",
  commented: "şərh yazdı",
};

// Custom tooltip for pie chart
const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white/95 backdrop-blur-sm px-4 py-3 rounded-xl shadow-lg border border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: data.color }} />
          <span className="font-semibold text-slate-700">{data.name}</span>
        </div>
        <p className="text-2xl font-bold text-slate-900 mt-1">{data.value}</p>
        <p className="text-xs text-slate-500">task</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { workspace } = useAuth();
  const { data, isLoading, error } = useDashboard(workspace?.id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-brand-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return <div className="text-red-500">Xəta baş verdi: {error.message}</div>;
  }

  if (!data) return null;

  const statCards = [
    { label: "Aktiv Proyektlər", value: data?.stats?.active_projects, icon: FolderKanban, color: "#8b5cf6", gradient: "from-violet-500 to-purple-600" },
    { label: "Ümumi Tasklar", value: data?.stats?.total_tasks, icon: ListTodo, color: "#3b82f6", gradient: "from-blue-500 to-indigo-600" },
    { label: "Tamamlanmış", value: data?.stats?.completed_tasks, icon: CheckCircle, color: "#10b981", gradient: "from-emerald-500 to-green-600" },
    { label: "Overdue", value: data?.stats?.overdue_tasks, icon: AlertTriangle, color: "#ef4444", gradient: "from-red-500 to-rose-600" },
  ];

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/20">
            <Activity size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-sm text-slate-500">{workspace?.name} workspace-inə xoş gəldiniz</p>
          </div>
        </div>
      </div>

      {/* Modern Stat Cards */}
      <div className="grid grid-cols-4 gap-4 mb-7">
        {statCards.map((stat, index) => (
          <Card key={stat.label} className="group hover:shadow-lg transition-all duration-300 overflow-hidden relative">
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
            <CardContent className="pt-5 relative">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{stat.label}</p>
                  <p className="text-3xl font-bold text-slate-900 mt-2 tracking-tight">{stat.value?.value ?? 0}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <div className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${stat.gradient}`} />
                    <span className="text-xs text-slate-400">Bu ay</span>
                  </div>
                </div>
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg`}
                  style={{ boxShadow: `0 8px 16px -4px ${stat.color}40` }}
                >
                  <stat.icon size={22} className="text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        {/* Modern Donut Chart */}
        <Card className="overflow-hidden">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Task Statusları</CardTitle>
              <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center">
                <Activity size={16} className="text-brand-500" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <defs>
                    {data?.task_status_chart?.map((entry, i) => (
                      <linearGradient key={`gradient-${i}`} id={`gradient-${i}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={entry.color} stopOpacity={1} />
                        <stop offset="100%" stopColor={entry.color} stopOpacity={0.7} />
                      </linearGradient>
                    ))}
                  </defs>
                  <Pie
                    data={data?.task_status_chart}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    dataKey="value"
                    paddingAngle={4}
                    cornerRadius={6}
                    stroke="none"
                  >
                    {data?.task_status_chart?.map((entry, i) => (
                      <Cell key={i} fill={`url(#gradient-${i})`} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              {/* Center text */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <p className="text-3xl font-bold text-slate-900">
                    {data?.task_status_chart?.reduce((sum, item) => sum + item.value, 0)}
                  </p>
                  <p className="text-xs text-slate-500 font-medium">Ümumi Task</p>
                </div>
              </div>
            </div>
            {/* Modern Legend */}
            <div className="grid grid-cols-2 gap-2 mt-4">
              {data?.task_status_chart?.map((d) => (
                <div key={d.name} className="flex items-center gap-2 p-2 rounded-lg bg-slate-50/80 hover:bg-slate-100 transition-colors">
                  <div className="w-3 h-3 rounded-full shadow-sm" style={{ background: d.color }} />
                  <span className="text-xs text-slate-600 font-medium flex-1">{d.name}</span>
                  <span className="text-xs font-bold text-slate-900">{d.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Activity Feed */}
        <Card className="col-span-2">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Son Aktivlik</CardTitle>
              <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
                <TrendingUp size={16} className="text-green-500" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-80 overflow-auto pr-2 custom-scrollbar">
              {data.recent_activity.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <Activity size={32} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Hələ aktivlik yoxdur</p>
                </div>
              ) : (
                data.recent_activity.map((a, index) => (
                  <div
                    key={a.id}
                    className="flex items-start gap-3 p-3 rounded-xl bg-gradient-to-r from-slate-50/80 to-transparent hover:from-slate-100/80 transition-all duration-200 group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white flex items-center justify-center flex-shrink-0 text-sm font-bold shadow-sm">
                      {a.user?.name?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700">
                        <span className="font-semibold text-slate-900">{a.user?.name}</span>{" "}
                        <span className="text-slate-500">{actionLabels[a.action] || a.action}</span>{" "}
                        <span className="text-brand-500 font-medium">
                          {a.properties?.title || a.properties?.name || a.properties?.task}
                        </span>
                      </p>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                        {new Date(a.created_at).toLocaleString("az-AZ")}
                      </p>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-2 h-2 rounded-full bg-brand-400" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
