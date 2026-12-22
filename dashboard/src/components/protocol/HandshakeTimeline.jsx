import { CheckCircle2 } from "lucide-react";

const steps = [
  "HELLO",
  "KYBER_PUBLIC_KEY",
  "KYBER_CIPHERTEXT",
  "KEY_CONFIRM",
  "DATA",
  "REHANDSHAKE",
];

export default function HandshakeTimeline({
  current = "DATA",
}) {

  const activeIndex = steps.indexOf(current);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg shadow-black/20">

      <div className="mb-8 flex items-center justify-between">

        <h2 className="text-xl font-semibold text-white">
          Protocol Handshake
        </h2>

        <span className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1 font-mono text-xs text-slate-400">
          {current}
        </span>

      </div>

      <div className="relative">

        {steps.map((step, index) => {

          const active = index <= activeIndex;
          const isCurrent = index === activeIndex;
          const isLast = index === steps.length - 1;

          return (

            <div
              key={step}
              className="relative flex items-center gap-4 pb-6 last:pb-0"
            >

              {!isLast && (
                <div
                  className={`absolute left-5 top-10 h-[calc(100%-2.5rem)] w-px ${
                    active && index < activeIndex
                      ? "bg-green-500/60"
                      : "bg-slate-800"
                  }`}
                />
              )}

              <div
                className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all ${
                  active
                    ? "border-green-500 bg-green-500/20"
                    : "border-slate-700 bg-slate-800"
                } ${isCurrent ? "ring-4 ring-green-500/20" : ""}`}
              >

                <CheckCircle2
                  size={18}
                  className={
                    active
                      ? "text-green-400"
                      : "text-slate-600"
                  }
                />

              </div>

              <div className="flex-1">

                <p
                  className={`font-medium ${
                    active
                      ? "text-white"
                      : "text-slate-500"
                  }`}
                >
                  {step}
                </p>

              </div>

              {isCurrent && (
                <span className="text-xs font-medium text-green-400">
                  current
                </span>
              )}

            </div>

          );

        })}

      </div>

    </div>
  );
}
