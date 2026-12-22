import { motion } from "framer-motion";

export default function PacketAnimation({
  active,
  count = 0,
}) {
  return (
    <div className="relative h-4 w-full">

      <div className="absolute top-1/2 h-px w-full -translate-y-1/2 bg-gradient-to-r from-transparent via-slate-700 to-transparent" />

      {active && count > 0 && (
        <motion.div
          key={count}
          className="absolute top-0 h-4 w-4 rounded-full bg-cyan-400 shadow-lg shadow-cyan-500/60"
          initial={{ left: "0%", opacity: 1 }}
          animate={{ left: "calc(100% - 1rem)", opacity: [1, 1, 0] }}
          transition={{
            duration: 0.9,
            ease: "easeInOut",
          }}
        />
      )}

    </div>
  );
}
