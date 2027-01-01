import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { Check, Luggage, Sparkles } from "lucide-react";
import { FULL_MONTHS, getPackingList } from "../utils/recommender";

export default function PackingChecklist({ month, vibe }) {
  const list = useMemo(() => getPackingList(month, vibe), [month, vibe]);
  const [checked, setChecked] = useState({});

  useEffect(() => {
    setChecked((prev) => {
      const next = {};
      list.forEach((item) => {
        if (prev[item.id]) next[item.id] = true;
      });
      return next;
    });
  }, [list]);

  const doneCount = list.filter((i) => checked[i.id]).length;
  const pct = Math.round((doneCount / list.length) * 100);

  return (
    <section className="glass overflow-hidden p-6 md:p-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <span className="eyebrow">
            <Luggage size={14} /> Smart Packing Assistant
          </span>
          <h3 className="mt-2 font-display text-2xl font-bold md:text-3xl">
            Ready for {FULL_MONTHS[month - 1]} · {vibe}
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Tailored essentials that adapt to your travel month and vibe.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Packed
            </p>
            <p className="text-2xl font-extrabold text-emer dark:text-gold">
              {doneCount}/{list.length}
            </p>
          </div>
          <div className="relative h-14 w-14">
            <svg className="h-14 w-14 -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-200 dark:text-white/10"
                stroke="currentColor"
                strokeWidth="3.5"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <motion.path
                className="text-lagoon dark:text-gold"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: pct / 100 }}
                transition={{ duration: 0.45 }}
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">
              {pct}%
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((item) => {
          const isDone = !!checked[item.id];
          return (
            <motion.button
              key={item.id}
              whileTap={{ scale: 0.97 }}
              onClick={() => setChecked((c) => ({ ...c, [item.id]: !c[item.id] }))}
              className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                isDone
                  ? "border-lagoon/40 bg-lagoon/10 dark:border-gold/40 dark:bg-gold/10"
                  : "border-slate-200/80 bg-white/60 hover:border-gold/50 dark:border-white/10 dark:bg-white/[0.03]"
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                  isDone
                    ? "border-lagoon bg-lagoon text-white dark:border-gold dark:bg-gold"
                    : "border-slate-300 dark:border-white/25"
                }`}
              >
                {isDone && <Check size={13} strokeWidth={3} />}
              </span>
              <div>
                <p
                  className={`text-sm font-semibold leading-snug ${
                    isDone ? "line-through opacity-65" : ""
                  }`}
                >
                  {item.label}
                </p>
                <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-lagoon dark:text-gold">
                  <Sparkles size={10} /> {item.tag}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
