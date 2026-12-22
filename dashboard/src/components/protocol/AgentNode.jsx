import StatusBadge from "../cards/StatusBadge";
import { Cpu } from "lucide-react";

export default function AgentNode({
  name,
  status = "online",
  session,
}) {
  return (
    <div className="w-full rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-5 shadow-lg shadow-black/20">

      <div className="flex items-center gap-4">

        <div className="rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 p-3 shadow-lg shadow-blue-500/20">
          <Cpu className="text-white" size={24} />
        </div>

        <div>

          <h2 className="text-lg font-semibold text-white">
            {name}
          </h2>

          <StatusBadge
            status={status}
            label={status}
          />

        </div>

      </div>

      <div className="mt-5 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2">

        <p className="text-xs text-slate-500">
          Session
        </p>

        <p className="mt-1 truncate font-mono text-sm text-slate-300" title={session}>
          {session || "-"}
        </p>

      </div>

    </div>
  );
}
