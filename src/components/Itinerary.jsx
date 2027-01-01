import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Car,
  Clock,
  Ticket,
  Sparkles,
  Copy,
  Check,
  Printer,
  Bookmark,
  Navigation,
  RefreshCw,
  Users,
  BedDouble,
  Utensils,
  Minus,
  Plus,
} from "lucide-react";
import Map from "./Map";
import { driveHours, driveKm, USD_TO_LKR, VIBE_GRADIENTS } from "../utils/recommender";

const BUDGET_RATES = {
  Backpacker: { stay: 18, food: 12, localRide: 8 },
  "Mid-Range": { stay: 55, food: 25, localRide: 15 },
  Luxury: { stay: 185, food: 65, localRide: 35 },
};

export default function Itinerary({ trip, budget, dark, onSaveTrip, isSaved }) {
  const [gems, setGems] = useState({});
  const [currency, setCurrency] = useState("USD");
  const [travelers, setTravelers] = useState(2);
  const [focusAt, setFocusAt] = useState(null);
  const [activeDay, setActiveDay] = useState(null);
  const [copied, setCopied] = useState(false);

  const stops = useMemo(
    () =>
      trip.map((t) => ({
        ...t,
        isGem: !!gems[t.place.id],
        spot: gems[t.place.id]
          ? {
              ...t.place,
              ...t.place.hidden_gem_pair,
              description: `A quieter, off-the-beaten-path alternative near ${t.place.name}.`,
            }
          : t.place,
      })),
    [trip, gems]
  );

  const uniqueStops = useMemo(() => stops.filter((s) => !s.repeat), [stops]);

  const points = useMemo(
    () =>
      uniqueStops.map((s) => ({
        at: s.spot.coordinates,
        color: s.isGem ? "#14B8A6" : "#064E3B",
        pulse: activeDay === s.day,
        label: `<b>Day ${s.day}: ${s.spot.name}</b><br/>${s.isGem ? "Hidden Gem ✨" : s.spot.region}`,
      })),
    [uniqueStops, activeDay]
  );

  const fees = uniqueStops.reduce((a, s) => a + s.spot.entry_fee_usd, 0);
  const daily = { Backpacker: 35, "Mid-Range": 90, Luxury: 280 }[budget];
  const stayTotal = daily * trip.length;
  const totalUsd = stayTotal + fees;
  const totalDriveHrs = uniqueStops
    .slice(1)
    .reduce((acc, s, i) => acc + parseFloat(driveHours(uniqueStops[i].spot.coordinates, s.spot.coordinates)), 0)
    .toFixed(1);
  const totalDriveKm = uniqueStops
    .slice(1)
    .reduce((acc, s, i) => acc + driveKm(uniqueStops[i].spot.coordinates, s.spot.coordinates), 0);

  const rates = BUDGET_RATES[budget] || BUDGET_RATES["Mid-Range"];
  // Shared room/vehicle savings when traveling together
  const roomCount = Math.ceil(travelers / 2);
  const stayPerPerson = Math.round((rates.stay * trip.length * roomCount) / travelers);
  const foodPerPerson = Math.round(rates.food * trip.length);
  // Transport = real inter-city km cost (shared) + daily local tuk-tuk rides
  const interCityUsd = Math.round(totalDriveKm * 0.45);
  const transportPerPerson = Math.round(
    interCityUsd / travelers + rates.localRide * trip.length
  );
  const feesPerPerson = fees;
  const totalPerPerson = stayPerPerson + foodPerPerson + transportPerPerson + feesPerPerson;
  const groupTotal = totalPerPerson * travelers;

  const fmt = (usd) =>
    currency === "USD"
      ? `$${usd.toLocaleString()}`
      : `LKR ${(usd * USD_TO_LKR).toLocaleString()}`;

  const stayPct = Math.max(8, Math.round((stayPerPerson / totalPerPerson) * 100));
  const foodPct = Math.max(6, Math.round((foodPerPerson / totalPerPerson) * 100));
  const transPct = Math.max(6, Math.round((transportPerPerson / totalPerPerson) * 100));
  const feePct = Math.max(2, 100 - stayPct - foodPct - transPct);

  const handleCopy = async () => {
    const lines = [
      `CeylonAI — ${trip.length}-Day Sri Lanka Itinerary (${budget}, ${travelers} traveler${travelers > 1 ? "s" : ""})`,
      `Estimated total: ${fmt(totalPerPerson)} per person (${fmt(groupTotal)} total)`,
      `Stay: ${fmt(stayPerPerson)} · Food: ${fmt(foodPerPerson)} · Transport: ${fmt(transportPerPerson)} · Entry fees: ${fmt(feesPerPerson)}`,
      "",
      ...stops.map((s) =>
        s.repeat
          ? `Day ${s.day}: ${s.spot.name} (Relaxed second day)`
          : `Day ${s.day}: ${s.spot.name} — ${s.spot.description}`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore clipboard errors */
    }
  };

  return (
    <div className="space-y-6">
      {/* Dynamic Trip Cost & Summary Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong overflow-hidden p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-lagoon dark:text-gold">
              Dynamic Estimate · {budget} · {trip.length} Days ({uniqueStops.length} Stops)
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-4xl font-extrabold text-emer dark:text-white md:text-5xl">
                {fmt(totalPerPerson)}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                per person · <b>{fmt(groupTotal)}</b> for {travelers}{" "}
                {travelers === 1 ? "traveler" : "travelers"}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2.5 text-xs font-semibold">
              {/* Travelers stepper */}
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-2.5 py-1 text-slate-700 dark:border-white/15 dark:bg-white/10 dark:text-white">
                <Users size={13} className="text-lagoon dark:text-gold" />
                <button
                  aria-label="Decrease travelers"
                  onClick={() => setTravelers((n) => Math.max(1, n - 1))}
                  className="rounded-full p-0.5 hover:bg-slate-200 dark:hover:bg-white/15"
                >
                  <Minus size={12} />
                </button>
                <span className="min-w-[16px] text-center font-bold">{travelers}</span>
                <button
                  aria-label="Increase travelers"
                  onClick={() => setTravelers((n) => Math.min(8, n + 1))}
                  className="rounded-full p-0.5 hover:bg-slate-200 dark:hover:bg-white/15"
                >
                  <Plus size={12} />
                </button>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-lagoon/10 px-3 py-1 text-lagoon dark:bg-lagoon-bright/15 dark:text-lagoon-bright">
                <Car size={13} /> ~{totalDriveHrs} h ({totalDriveKm} km)
              </span>
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            {/* Currency Switch */}
            <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/10 dark:bg-white/5">
              {["USD", "LKR"].map((c) => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    currency === c
                      ? "bg-white text-emer shadow dark:bg-gold dark:text-white"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <button onClick={handleCopy} className="btn-ghost">
              {copied ? <Check size={15} className="text-emerald-500" /> : <Copy size={15} />}
              {copied ? "Copied!" : "Copy"}
            </button>
            <button onClick={() => window.print()} className="btn-ghost">
              <Printer size={15} /> Print
            </button>
            <button onClick={onSaveTrip} className="btn-teal">
              <Bookmark size={15} className={isSaved ? "fill-white" : ""} />
              {isSaved ? "Saved" : "Save trip"}
            </button>
          </div>
        </div>

        {/* 4-Category Breakdown Tiles */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-2xl border border-emer/15 bg-emer/5 p-3 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-emer dark:text-emerald-300">
              <BedDouble size={13} /> Stay ({roomCount} {roomCount === 1 ? "room" : "rooms"})
            </p>
            <p className="mt-1 text-lg font-extrabold">{fmt(stayPerPerson)}</p>
          </div>
          <div className="rounded-2xl border border-lagoon/20 bg-lagoon/5 p-3 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-lagoon dark:text-teal-300">
              <Utensils size={13} /> Food & Cafes
            </p>
            <p className="mt-1 text-lg font-extrabold">{fmt(foodPerPerson)}</p>
          </div>
          <div className="rounded-2xl border border-gold/25 bg-gold/10 p-3 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-gold-deep dark:text-gold">
              <Car size={13} /> Transport
            </p>
            <p className="mt-1 text-lg font-extrabold">{fmt(transportPerPerson)}</p>
          </div>
          <div className="rounded-2xl border border-coral/20 bg-coral/5 p-3 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-coral">
              <Ticket size={13} /> Entry Fees
            </p>
            <p className="mt-1 text-lg font-extrabold">{fmt(feesPerPerson)}</p>
          </div>
        </div>

        {/* Multi-segment Proportional Breakdown Bar */}
        <div className="mt-4">
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${stayPct}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="bg-emer"
              title={`Stay ${stayPct}%`}
            />
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${foodPct}%` }}
              transition={{ duration: 0.6, delay: 0.08, ease: "easeOut" }}
              className="bg-lagoon-bright"
              title={`Food ${foodPct}%`}
            />
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${transPct}%` }}
              transition={{ duration: 0.6, delay: 0.16, ease: "easeOut" }}
              className="bg-gold"
              title={`Transport ${transPct}%`}
            />
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${feePct}%` }}
              transition={{ duration: 0.6, delay: 0.24, ease: "easeOut" }}
              className="bg-coral"
              title={`Entry fees ${feePct}%`}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            Live estimate scales when you change travelers or swap stops to hidden gems below (flights excluded).
          </p>
        </div>
      </motion.div>

      {/* Route Map + Timeline */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          <Map
            points={points}
            route
            dark={dark}
            focusAt={focusAt}
            height="h-[420px] lg:h-[520px]"
          />
          <p className="mt-2 flex items-center justify-between px-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Navigation size={12} className="text-gold" /> Click any day card to fly there
            </span>
            {focusAt && (
              <button
                onClick={() => {
                  setFocusAt(null);
                  setActiveDay(null);
                }}
                className="font-semibold text-lagoon hover:underline dark:text-gold"
              >
                Reset view
              </button>
            )}
          </p>
        </div>

        <ol className="relative space-y-4 border-l-2 border-dashed border-gold/60 pl-6 lg:col-span-7">
          {stops.map((s, i) => {
            const isSelected = activeDay === s.day;
            const grad = VIBE_GRADIENTS[s.place.vibe_tags[0]] || "from-emer to-lagoon";
            const prevStop = i > 0 ? stops[i - 1] : null;
            return (
              <motion.li
                key={s.day}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.055, duration: 0.35 }}
                onClick={() => {
                  setActiveDay(s.day);
                  setFocusAt(s.spot.coordinates);
                }}
                className={`relative cursor-pointer rounded-3xl border p-4 transition duration-200 ${
                  isSelected
                    ? "glass-strong border-gold ring-2 ring-gold/25"
                    : "glass hover:border-gold/40 hover:shadow-lg"
                }`}
              >
                {/* Timeline Dot */}
                <span
                  className={`absolute -left-[35px] top-6 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[11px] font-extrabold text-white shadow-md transition ${
                    s.isGem
                      ? "bg-gradient-to-br from-lagoon to-cyan-500"
                      : "bg-gradient-to-br from-gold to-gold-deep"
                  } ${isSelected ? "scale-115" : ""}`}
                >
                  {s.day}
                </span>

                <div className="flex flex-col gap-4 sm:flex-row">
                  {!s.repeat && (
                    <div
                      className={`relative h-32 w-full shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br ${grad} sm:h-28 sm:w-40`}
                    >
                      <img
                        src={s.spot.image}
                        alt={s.spot.name}
                        onError={(e) => (e.currentTarget.style.opacity = "0")}
                        className="h-full w-full object-cover transition duration-500 hover:scale-110"
                      />
                      {s.isGem && (
                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-lagoon px-2 py-0.5 text-[10px] font-bold text-white shadow">
                          <Sparkles size={10} /> Gem
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <AnimatePresence mode="wait">
                          <motion.h3
                            key={s.spot.name}
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 4 }}
                            transition={{ duration: 0.2 }}
                            className="font-display text-xl font-bold"
                          >
                            Day {s.day}: {s.spot.name}
                          </motion.h3>
                        </AnimatePresence>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                          {s.place.region}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                        {s.repeat
                          ? "A relaxed bonus day to soak in local cafes, hidden viewpoints, and sunset vibes at your own pace."
                          : s.spot.description}
                      </p>
                    </div>

                    {!s.repeat && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-2">
                        <div className="flex flex-wrap gap-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                          {prevStop && (
                            <span className="inline-flex items-center gap-1">
                              <Car size={14} className="text-lagoon" />~
                              {driveHours(prevStop.spot.coordinates, s.spot.coordinates)} h drive
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <Clock size={14} className="text-emer dark:text-emerald-400" />
                            {s.spot.estimated_hours} h
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Ticket size={14} className="text-gold" />
                            {s.spot.entry_fee_usd ? `~${fmt(s.spot.entry_fee_usd)}` : "Free"}
                          </span>
                        </div>

                        <motion.button
                          whileTap={{ scale: 0.94 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setGems((g) => ({ ...g, [s.place.id]: !g[s.place.id] }));
                          }}
                          className={`no-print inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
                            s.isGem
                              ? "bg-emer/10 text-emer hover:bg-emer/20 dark:bg-white/10 dark:text-white"
                              : "bg-gold/15 text-gold-deep hover:bg-gold/25 dark:text-gold"
                          }`}
                        >
                          <RefreshCw size={12} />
                          {s.isGem
                            ? `Back to ${s.place.name}`
                            : `Swap to gem: ${s.place.hidden_gem_pair.name}`}
                        </motion.button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
