import DashboardLayout from "../components/layout/DashboardLayout";

import PacketFlow from "../components/protocol/PacketFlow";
import HandshakeTimeline from "../components/protocol/HandshakeTimeline";
import EncryptionViewer from "../components/protocol/EncryptionViewer";
import LiveLog from "../components/protocol/LiveLog";

import AgentCard from "../components/cards/AgentCard";
import MetricCards from "../components/cards/MetricCards";

import { useProtocol } from "../hooks/useProtocol";

import {
  Activity,
  Shield,
  Lock,
  Timer,
} from "lucide-react";

export default function Dashboard() {

  const {
    logs,
    clearLogs,
    connected,
    metrics,
    handshake,
    encryption,
    agentA,
    agentB,
  } = useProtocol();

  const status = connected ? "online" : "offline";

  return (

    <DashboardLayout connected={connected}>

      {/* ---------------- Agent Cards ---------------- */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        <AgentCard
          name="Agent A"
          role="Client"
          status={status}
          session={agentA.session}
          keyVersion={agentA.keyVersion}
          packets={metrics.packets}
          encrypted={metrics.encrypted}
        />

        <AgentCard
          name="Agent B"
          role="Server"
          status={status}
          session={agentB.session}
          keyVersion={agentB.keyVersion}
          packets={metrics.packets}
          encrypted={metrics.decrypted}
        />

      </div>

      {/* ---------------- Metrics ---------------- */}

      <div className="mt-6 grid grid-cols-2 gap-5 xl:grid-cols-4">

        <MetricCards
          title="Packets"
          value={metrics.packets}
          icon={Activity}
          color="text-blue-400"
        />

        <MetricCards
          title="Encrypted"
          value={metrics.encrypted}
          icon={Lock}
          color="text-cyan-400"
        />

        <MetricCards
          title="Rekeys"
          value={metrics.rekeys}
          icon={Shield}
          color="text-amber-400"
        />

        <MetricCards
          title="Resumes"
          value={metrics.resumes}
          icon={Timer}
          color="text-pink-400"
        />

      </div>

      {/* ---------------- Packet Animation ---------------- */}

      <div className="mt-8">

        <PacketFlow
          agentASession={agentA.session}
          agentBSession={agentB.session}
          status={status}
          packetCount={metrics.packets}
        />

      </div>

      {/* ---------------- Timeline + Encryption ---------------- */}

      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">

        <HandshakeTimeline
          current={handshake}
        />

        <EncryptionViewer
          plaintext={encryption.plaintext}
          ciphertext={encryption.ciphertext}
          decrypted={encryption.decrypted}
        />

      </div>

      {/* ---------------- Logs ---------------- */}

      <div className="mt-8">

        <LiveLog
          logs={logs}
          onClear={clearLogs}
        />

      </div>

    </DashboardLayout>

  );
}
