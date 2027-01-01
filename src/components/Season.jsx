import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CloudSun, Compass, Thermometer, Waves, Sparkles } from "lucide-react";
import Map from "./Map";
import placesDefault from "../data/places.json";
import { MONTHS, FULL_MONTHS, inSeason, getMonsoonInfo } from "../utils/recommender";

export default function Season({ month, setMonth, dark, places = placesDefault }) {
  const [focusAt, setFocusAt] = useState(null);
  const info = useMemo(() => getMonsoonInfo(month), [month]);

  const points = useMemo(
    () =>
      places.map((p) => {
        const good = inSeason(p, month);
        return {
          at: p.coordinates,
          color: good ? "#F59E0B" : "#64748b",
          pulse: good,
          label: `<b>${p.name}</b><br/><span style="color:${good ? "#0D9488" : "#64748b"}">${good ? "In season ✓" : "Off-season"}</span>`,
        };
      }),
    [month, places]
  );

  const regions = useMemo(() => [...new Set(places.map((p) => p.region))], [places]);
  const totalInSeason = useMemo(() => places.filter((p) => inSeason(p, month)).length, [month, places]);

  return (
    <section id="seasons" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="eyebrow">
            <CloudSun size={14} /> Dual-Monsoon Intelligence
          </span>
          <h2 className="h2 mt-2">The right side of the island</h2>
          <p className="mt-1 max-w-xl text-sm text-slate-600 dark:text-slate-300">
            Slide through the year to see where the sun shines brightest across Sri Lanka’s coasts,
            ancient cities, and emerald highlands.
          </p>
        </div>
        <div className="glass inline-flex items-center gap-3 px-4 py-2.5 text-sm">
          <Sparkles size={16} className="text-gold" />
          <span>
            <b className="text-emer dark:text-gold">{totalInSeason}</b> of {places.length} spots in
            peak season for <b>{FULL_MONTHS[month - 1]}</b>
          </span>
        </div>
      </div>

      {/* Animated Month Selector */}
      <div className="glass p-2">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {MONTHS.map((n, i) => {
            const active = month === i + 1;
            return (
              <button
                key={n}
                aria-pressed={active}
                onClick={() => {
                  setMonth(i + 1);
                  setFocusAt(null);
                }}
                className={`relative flex-1 min-w-[54px] rounded-2xl px-3 py-2.5 text-sm font-bold transition ${
                  active
                    ? "text-white"
                    : "text-slate-600 hover:bg-white/60 hover:text-emer dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeMonthPill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-2xl bg-gradient-to-r from-emer to-lagoon shadow-md dark:from-gold dark:to-gold-deep"
                  />
                )}
                <span className="relative z-10">{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Monsoon Summary Banner */}
      <motion.div
        key={info.title}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-r ${info.accent} p-6 text-white shadow-xl`}
      >
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur">
              <Compass size={13} /> {info.badge}
            </span>
            <h3 className="font-display text-2xl font-bold md:text-3xl">{info.title}</h3>
            <p className="text-sm text-white/90 md:text-base">{info.summary}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:flex">
            <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-md">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white/80">
                <Thermometer size={14} /> Temp
              </div>
              <p className="mt-0.5 text-lg font-extrabold">{info.temp}</p>
            </div>
            <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-md">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white/80">
                <Waves size={14} /> Sea
              </div>
              <p className="mt-0.5 text-sm font-extrabold sm:text-base">{info.sea}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Map + Region Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Map points={points} dark={dark} focusAt={focusAt} height="h-[430px]" />
          <p className="mt-2 flex items-center gap-4 px-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-gold" /> In season (click region to fly)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-500" /> Off-season
            </span>
          </p>
        </div>

        <ul className="space-y-3 lg:col-span-5">
          {regions.map((r, idx) => {
            const list = places.filter((p) => p.region === r);
            const good = list.filter((p) => inSeason(p, month));
            const pct = Math.round((good.length / list.length) * 100);
            const isGood = good.length > 0;
            return (
              <motion.li
                key={r}
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.04 }}
                whileHover={{ scale: 1.015, x: 3 }}
                onClick={() => setFocusAt((good[0] || list[0]).coordinates)}
                className="glass cursor-pointer p-4 transition hover:border-gold/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <b className="font-display text-lg">{r}</b>
                      <span className="text-xs font-semibold text-slate-400">
                        {good.length}/{list.length} sunny
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      {(good.length ? good : list).map((p) => p.name).join(" · ")}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold text-white ${
                      isGood
                        ? "bg-gradient-to-r from-gold to-gold-deep shadow-sm"
                        : "bg-slate-500/80"
                    }`}
                  >
                    {isGood ? "In season" : "Off-season"}
                  </span>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.55, ease: "easeOut" }}
                    className={`h-full rounded-full ${
                      isGood
                        ? "bg-gradient-to-r from-lagoon to-gold"
                        : "bg-slate-400 dark:bg-slate-600"
                    }`}
                  />
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
