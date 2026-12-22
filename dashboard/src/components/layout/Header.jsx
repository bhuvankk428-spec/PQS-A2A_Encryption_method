import { ShieldCheck } from "lucide-react";

export default function Header({ connected = false }) {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 backdrop-blur">

      <div className="flex items-center gap-3">

        <div className="rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 p-2 shadow-lg shadow-blue-500/20">
          <ShieldCheck className="h-6 w-6 text-white" />
        </div>

        <div>
          <h1 className="text-lg font-semibold text-white">
            Quantum Secure AI Agent Monitor
          </h1>

          <p className="text-xs text-slate-400">
            ML-KEM • QUIC • AES-256 • Session Resume
          </p>
        </div>

      </div>

      <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-1.5">

        <span
          className={`h-2.5 w-2.5 rounded-full ${
            connected
              ? "animate-pulse bg-green-500"
              : "bg-red-500"
          }`}
        />

        <span className="text-sm text-slate-300">
          {connected ? "Backend Connected" : "Backend Disconnected"}
        </span>

      </div>

    </header>
  );
}
