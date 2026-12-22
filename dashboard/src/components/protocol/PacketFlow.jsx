import AgentNode from "./AgentNode";
import PacketAnimation from "./PacketAnimation";

export default function PacketFlow({
  agentASession,
  agentBSession,
  status = "offline",
  packetCount = 0,
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 md:p-8">

      <div className="mb-8 flex items-center justify-between">

        <h2 className="text-xl font-semibold text-white">
          Live Packet Flow
        </h2>

        <span className="text-sm text-slate-500 tabular-nums">
          {packetCount} packets
        </span>

      </div>

      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]">

        <AgentNode
          name="Agent A"
          status={status}
          session={agentASession}
        />

        <PacketAnimation
          active={status === "online"}
          count={packetCount}
        />

        <AgentNode
          name="Agent B"
          status={status}
          session={agentBSession}
        />

      </div>

    </div>
  );
}
