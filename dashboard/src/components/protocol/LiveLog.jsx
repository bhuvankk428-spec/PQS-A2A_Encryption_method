import { useEffect, useRef, useState } from "react";
import {
  Terminal,
  Trash2,
  Search,
} from "lucide-react";

const colors = {
  HELLO: "text-cyan-400",
  KYBER_PUBLIC_KEY: "text-purple-400",
  KYBER_CIPHERTEXT: "text-indigo-400",
  SHARED_SECRET: "text-emerald-400",
  KEY_CONFIRM: "text-green-400",
  DATA: "text-blue-400",
  REHANDSHAKE: "text-orange-400",
  REKEY: "text-yellow-400",
  REKEY_ACK: "text-yellow-300",
  KEY_ROTATION: "text-amber-400",
  RESUME: "text-pink-400",
  SESSION_RESUME: "text-pink-400",
  SESSION_RESUME_ACK: "text-pink-300",
  FORWARD_SECRECY: "text-teal-300",
  SESSION_CACHE: "text-slate-400",
  SESSION_STORE: "text-slate-400",
  PING: "text-sky-400",
  PONG: "text-sky-300",
  ERROR: "text-red-500",
};

export default function LiveLog({ logs = [], onClear }) {
  const scrollRef = useRef(null);

  const [search, setSearch] = useState("");

  useEffect(() => {
    const el = scrollRef.current;

    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [logs]);

  const filteredLogs = logs.filter((log) => {
    if (!search) return true;

    return JSON.stringify(log)
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-lg shadow-black/20">

      {/* Header */}

      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">

        <div className="flex items-center gap-3">

          <Terminal
            size={20}
            className="text-green-400"
          />

          <h2 className="text-lg font-semibold text-white">
            Live Protocol Console
          </h2>

          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs tabular-nums text-slate-400">
            {filteredLogs.length} / {logs.length}
          </span>

        </div>

        <button
          onClick={onClear}
          title="Clear logs"
          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-red-400"
        >
          <Trash2 size={18} />
        </button>

      </div>

      {/* Search */}

      <div className="border-b border-slate-800 px-5 py-3">

        <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 focus-within:border-blue-500">

          <Search
            size={18}
            className="text-slate-500"
          />

          <input
            placeholder="Search logs..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            className="w-full bg-transparent py-2 text-white outline-none placeholder:text-slate-600"
          />

        </div>

      </div>

      {/* Logs */}

      <div
        ref={scrollRef}
        className="h-[420px] overflow-y-auto p-4 font-mono text-sm"
      >

        {filteredLogs.length === 0 && (

          <div className="text-slate-500">

            Waiting for protocol events...

          </div>

        )}

        {filteredLogs.map((log, index) => (

          <div
            key={index}
            className="mb-3 rounded-lg border border-slate-800 bg-slate-900 p-3"
          >

            <div className="flex items-center justify-between gap-3">

              <div className="flex items-center gap-2">

                <span
                  className={`rounded-md bg-slate-800 px-2 py-0.5 text-xs font-semibold ring-1 ring-slate-700 ${
                    colors[log.type] || "text-white"
                  }`}
                >
                  {log.type}
                </span>

                {log.source && (
                  <span className="text-xs text-slate-500">
                    {log.source}
                  </span>
                )}

              </div>

              <span className="text-xs text-slate-500">
                {log.time}
              </span>

            </div>

            <div className="mt-2 text-slate-300">

              {log.message}

            </div>

            {log.plaintext && (

              <div className="mt-2 text-green-400">

                Plaintext: {log.plaintext}

              </div>

            )}

            {log.ciphertext && (

              <div className="mt-2 break-all text-cyan-400">

                Cipher: {log.ciphertext}

              </div>

            )}

          </div>

        ))}

      </div>

    </div>
  );
}
