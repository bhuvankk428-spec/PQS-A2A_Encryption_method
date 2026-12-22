import { TrendingUp } from "lucide-react";

export default function MetricCards({
  title,
  value,
  unit,
  icon: Icon = TrendingUp,
  color = "text-blue-400",
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-lg shadow-black/20 transition hover:border-slate-700">

      <div className="flex items-center justify-between">

        <span className="text-sm text-slate-400">
          {title}
        </span>

        <div className="rounded-lg bg-slate-800 p-2">
          <Icon className={`h-4 w-4 ${color}`} />
        </div>

      </div>

      <div className="mt-4 flex items-end gap-2">

        <h2 className="text-3xl font-bold tabular-nums text-white">
          {value}
        </h2>

        {unit && (
          <span className="pb-1 text-slate-500">
            {unit}
          </span>
        )}

      </div>

    </div>
  );
}
