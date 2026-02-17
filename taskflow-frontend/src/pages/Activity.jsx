import { useAuth } from "../context/AuthContext";
import { useActivities } from "../api/hooks/useActivity";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, CheckCircle, Pencil, Trash2, ArrowRightLeft, MessageSquare, Flag } from "lucide-react";

const actionConfig = {
  created: { label: "yaratdı", icon: Plus, color: "#B063FF" },
  updated: { label: "yenilədi", icon: Pencil, color: "#9F42FF" },
  deleted: { label: "sildi", icon: Trash2, color: "#ef4444" },
  moved: { label: "daşıdı", icon: ArrowRightLeft, color: "#f59e0b" },
  completed: { label: "tamamladı", icon: CheckCircle, color: "#10b981" },
  commented: { label: "şərh yazdı", icon: MessageSquare, color: "#C285FF" },
};

export default function Activity() {
  const { workspace } = useAuth();
  const { data, isLoading } = useActivities(workspace?.id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-brand-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const activities = data?.data || [];

  return (
    <div>
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-slate-900">Activity Log</h1>
        <p className="text-sm text-slate-500 mt-1">Workspace-dəki bütün hərəkətlər</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="space-y-1">
            {activities.map((a, i) => {
              const config = actionConfig[a.action] || actionConfig.created;
              const Icon = config.icon;

              return (
                <div
                  key={a.id}
                  className={`flex items-start gap-4 py-4 ${i < activities.length - 1 ? "border-b border-slate-50" : ""}`}
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: config.color + "15", color: config.color }}
                  >
                    <Icon size={16} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700">
                      <span className="font-semibold text-slate-900">{a.user?.name}</span> {config.label}{" "}
                      <span className="text-brand-400 font-medium">
                        {a.properties?.title || a.properties?.name || a.properties?.task}
                      </span>
                      {a.properties?.project && <span className="text-slate-400"> — {a.properties.project}</span>}
                      {a.properties?.from && a.properties?.to && (
                        <span className="text-slate-400">
                          {" "}
                          ({a.properties.from} → {a.properties.to})
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">{new Date(a.created_at).toLocaleString("az-AZ")}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {activities.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-500">Hələ aktivlik yoxdur</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
