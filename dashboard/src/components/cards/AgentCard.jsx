import StatusBadge from "./StatusBadge";
import { Cpu } from "lucide-react";

export default function AgentCard({
  name,
  role,
  status,
  session,
  keyVersion,
  packets,
  encrypted,
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-6 shadow-lg shadow-black/20">

      <div className="flex items-center justify-between">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-blue-600/20 p-2.5 ring-1 ring-blue-500/30">
            <Cpu className="h-5 w-5 text-blue-400" />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              {name}
            </h2>

            <p className="text-xs text-slate-500">
              {role}
            </p>
          </div>

        </div>

        <StatusBadge
          status={status}
          label={status}
        />

      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">

        <InfoTile label="Session" value={session} mono />

        <InfoTile label="Key Version" value={keyVersion} />

        <InfoTile label="Packets" value={packets} />

        <InfoTile label="Encrypted" value={encrypted} />

      </div>

    </div>
  );
}

function InfoTile({ label, value, mono = false }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-950/60 px-4 py-3">

      <p className="text-xs text-slate-500">
        {label}
      </p>

      <p
        className={`mt-1 truncate font-medium text-white ${
          mono ? "font-mono text-sm" : "text-base tabular-nums"
        }`}
        title={String(value)}
      >
        {value}
      </p>

    </div>
  );
}
