import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Compass,
  Heart,
  Clock,
  Ticket,
  Sparkles,
  MapPin,
  X,
  Calendar,
  ArrowUpRight,
  Search,
  ArrowLeft,
} from "lucide-react";
import placesDefault from "../data/places.json";
import { MONTHS, VIBES, inSeason, VIBE_GRADIENTS } from "../utils/recommender";

function distKm(a, b) {
  const r = Math.PI / 180;
  const x = (b[1] - a[1]) * r * Math.cos(((a[0] + b[0]) * r) / 2);
  const y = (b[0] - a[0]) * r;
  return Math.hypot(x, y) * 6371;
}

export default function Explore({
  month,
  wishlist,
  toggleWish,
  onQuickPlan,
  places = placesDefault,
}) {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [onlyInSeason, setOnlyInSeason] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState(null);
  const [parentPlace, setParentPlace] = useState(null);
  const [showGemInModal, setShowGemInModal] = useState(false);

  const filters = ["All", ...VIBES];

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return places.filter((p) => {
      const matchVibe = filter === "All" || p.vibe_tags.includes(filter);
      const matchSeason = !onlyInSeason || inSeason(p, month);
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.region.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.hidden_gem_pair.name.toLowerCase().includes(q);
      return matchVibe && matchSeason && matchQuery;
    });
  }, [filter, onlyInSeason, month, query, places]);

  const visibleItems = showAll ? items : items.slice(0, 12);

  const openModal = (p, from = null) => {
    setParentPlace(from);
    setSelected(p);
    setShowGemInModal(false);
  };

  // Automatically compute all nearby sub-places for ANY selected destination
  const subPlaces = useMemo(() => {
    if (!selected) return [];
    const withDist = places
      .filter((p) => p.id !== selected.id)
      .map((p) => ({ ...p, _km: distKm(selected.coordinates, p.coordinates) }))
      .sort((a, b) => a._km - b._km);
    const nearby = withDist.filter((p) => p._km <= 35);
    return nearby.length >= 4 ? nearby.slice(0, 16) : withDist.slice(0, 6);
  }, [selected, places]);

  return (
    <section id="explore" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="eyebrow">
            <Compass size={14} /> Curated Island Gallery
          </span>
          <h2 className="h2 mt-2">Explore iconic places & hidden gems</h2>
          <p className="mt-1 max-w-xl text-sm text-slate-600 dark:text-slate-300">
            Every legendary stop comes paired with a quieter local alternative. Save your favorites
            to your wishlist!
          </p>
        </div>

        <button
          onClick={() => setOnlyInSeason(!onlyInSeason)}
          className={`btn-ghost self-start md:self-auto ${
            onlyInSeason
              ? "!border-gold !bg-gold/15 !text-gold-deep dark:!text-gold"
              : ""
          }`}
        >
          <Sparkles size={15} className={onlyInSeason ? "text-gold" : ""} />
          {onlyInSeason ? `Showing ${MONTHS[month - 1]} winners` : `Filter: ${MONTHS[month - 1]} best`}
        </button>
      </div>

      {/* Search Bar + Vibe Filter Pills */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {filters.map((v) => {
            const active = filter === v;
            return (
              <button
                key={v}
                onClick={() => {
                  setFilter(v);
                  setShowAll(false);
                }}
                className={`relative whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? "text-white"
                    : "glass text-slate-700 hover:text-emer dark:text-slate-200 dark:hover:text-gold"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="exploreVibePill"
                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-emer via-lagoon to-lagoon-bright shadow-md"
                  />
                )}
                <span className="relative z-10">{v}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowAll(true);
            }}
            placeholder={`Search all ${places.length} places or gems...`}
            className="field !rounded-full !py-2 !pl-9 !pr-8 !text-xs"
          />
          {query && (
            <button
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                setShowAll(false);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Cards Grid */}
      <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {visibleItems.map((p, idx) => {
            const good = inSeason(p, month);
            const liked = wishlist.includes(p.id);
            const grad = VIBE_GRADIENTS[p.vibe_tags[0]] || "from-emer to-lagoon";
            return (
              <motion.article
                layout
                key={p.id}
                initial={{ opacity: 0, scale: 0.94, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3, delay: idx * 0.03 }}
                whileHover={{ y: -6 }}
                onClick={() => openModal(p)}
                className="group glass flex cursor-pointer flex-col overflow-hidden transition hover:border-gold/50 hover:shadow-xl"
              >
                <div className={`relative h-44 w-full overflow-hidden bg-gradient-to-br ${grad}`}>
                  <img
                    src={p.image}
                    alt={p.name}
                    loading="lazy"
                    onError={(e) => (e.currentTarget.style.opacity = "0")}
                    className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                  <div className="absolute left-3 right-3 top-3 flex items-center justify-between">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md ${
                        good ? "bg-emerald-500/85" : "bg-black/45"
                      }`}
                    >
                      {good ? "● In season" : `Best ${MONTHS[p.best_months[0] - 1]}`}
                    </span>
                    <motion.button
                      whileTap={{ scale: 0.75 }}
                      aria-label={`Save ${p.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWish(p.id);
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-md transition hover:bg-white hover:text-coral"
                    >
                      <Heart
                        size={15}
                        className={liked ? "fill-coral text-coral" : ""}
                      />
                    </motion.button>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                      <MapPin size={11} /> {p.region}
                    </p>
                    <h3 className="font-display text-xl font-bold leading-tight">{p.name}</h3>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {p.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs dark:border-white/10">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
                      <Clock size={13} /> {p.estimated_hours}h ·{" "}
                      <Ticket size={13} className="ml-0.5" />
                      {p.entry_fee_usd ? `$${p.entry_fee_usd}` : "Free"}
                    </span>
                    <span className="inline-flex items-center gap-0.5 font-bold text-lagoon transition group-hover:translate-x-0.5 dark:text-gold">
                      Gem <ArrowUpRight size={13} />
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {items.length > 12 && (
        <div className="flex justify-center pt-2">
          <button
            onClick={() => setShowAll(!showAll)}
            className="btn-teal !rounded-full !px-7"
          >
            {showAll
              ? `Show fewer (top 12)`
              : `View all ${items.length} Sri Lanka destinations`}
          </button>
        </div>
      )}

      {items.length === 0 && (
        <div className="glass p-10 text-center text-sm text-slate-600 dark:text-slate-300">
          No destinations match that filter in {MONTHS[month - 1]}. Try turning off the season
          filter!
        </div>
      )}

      {/* Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong relative max-h-[90vh] w-full max-w-3xl overflow-y-auto"
            >
              {parentPlace && (
                <button
                  onClick={() => openModal(parentPlace, null)}
                  className="absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1.5 text-xs font-bold text-white backdrop-blur transition hover:bg-black/75"
                >
                  <ArrowLeft size={14} /> Back to {parentPlace.name}
                </button>
              )}
              <button
                aria-label="Close modal"
                onClick={() => {
                  setSelected(null);
                  setParentPlace(null);
                }}
                className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/70"
              >
                <X size={18} />
              </button>

              <div
                className={`relative h-56 w-full bg-gradient-to-br ${
                  VIBE_GRADIENTS[selected.vibe_tags[0]] || "from-emer to-lagoon"
                }`}
              >
                <img
                  src={selected.image}
                  alt={selected.name}
                  onError={(e) => (e.currentTarget.style.opacity = "0")}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="absolute bottom-4 left-6 right-6 text-white">
                  <div className="flex flex-wrap gap-1.5">
                    {selected.vibe_tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold backdrop-blur"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <h3 className="mt-2 font-display text-3xl font-bold">
                    {showGemInModal ? selected.hidden_gem_pair.name : selected.name}
                  </h3>
                  <p className="text-xs text-amber-300">
                    {selected.region} ·{" "}
                    {showGemInModal ? "Hidden Gem Alternative" : "Iconic Destination"}
                  </p>
                </div>
              </div>

              <div className="space-y-5 p-6">
                {/* Iconic / Gem Switcher */}
                <div className="flex gap-2 rounded-2xl bg-slate-100 p-1.5 dark:bg-white/5">
                  <button
                    onClick={() => setShowGemInModal(false)}
                    className={`flex-1 rounded-xl py-2 text-xs font-bold transition ${
                      !showGemInModal
                        ? "bg-white text-emer shadow dark:bg-emer dark:text-white"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    Iconic: {selected.name}
                  </button>
                  <button
                    onClick={() => setShowGemInModal(true)}
                    className={`flex-1 rounded-xl py-2 text-xs font-bold transition ${
                      showGemInModal
                        ? "bg-gradient-to-r from-gold to-gold-deep text-white shadow"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    Hidden Gem: {selected.hidden_gem_pair.name}
                  </button>
                </div>

                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {showGemInModal
                    ? `${selected.hidden_gem_pair.name} is a serene, crowd-free alternative near ${selected.name}. Entry fee is approximately ${
                        selected.hidden_gem_pair.entry_fee_usd
                          ? `$${selected.hidden_gem_pair.entry_fee_usd}`
                          : "Free"
                      }.`
                    : selected.description}
                </p>

                {/* 12-Month Best Season Strip */}
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <Calendar size={13} /> Best Months to Visit
                  </p>
                  <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
                    {MONTHS.map((m, i) => {
                      const ok = selected.best_months.includes(i + 1);
                      const isCur = month === i + 1;
                      return (
                        <div
                          key={m}
                          className={`rounded-lg py-1.5 text-center text-[11px] font-bold transition ${
                            ok
                              ? "bg-gradient-to-b from-lagoon to-emer text-white shadow-sm"
                              : "bg-slate-200/70 text-slate-400 dark:bg-white/5 dark:text-slate-500"
                          } ${isCur ? "ring-2 ring-gold ring-offset-1 dark:ring-offset-jungle" : ""}`}
                        >
                          {m}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Sub-Places & Nearby Attractions to Visit */}
                {subPlaces.length > 0 && (
                  <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-white/10">
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emer dark:text-gold">
                        <MapPin size={13} className="text-gold" /> Places to Visit in & around{" "}
                        {selected.name} ({subPlaces.length})
                      </p>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Click any spot to explore
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {subPlaces.map((sp) => (
                        <motion.button
                          key={sp.id}
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => openModal(sp, selected)}
                          className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 text-left shadow-sm transition hover:border-gold/60 hover:shadow-md dark:border-white/10 dark:bg-white/[0.04]"
                        >
                          <div
                            className={`relative h-20 w-full overflow-hidden bg-gradient-to-br ${
                              VIBE_GRADIENTS[sp.vibe_tags[0]] || "from-emer to-lagoon"
                            }`}
                          >
                            <img
                              src={sp.image}
                              alt={sp.name}
                              loading="lazy"
                              onError={(e) => (e.currentTarget.style.opacity = "0")}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                            <span className="absolute right-1.5 top-1.5 rounded-full bg-black/55 px-1.5 py-0.5 text-[9px] font-bold text-white backdrop-blur">
                              {sp._km < 1 ? `${Math.round(sp._km * 1000)}m` : `${sp._km.toFixed(1)} km`}
                            </span>
                            <p className="absolute bottom-1.5 left-2 right-2 truncate text-[11px] font-bold text-white drop-shadow">
                              {sp.name}
                            </p>
                          </div>
                          <div className="flex items-center justify-between px-2 py-1.5 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                            <span className="truncate">{sp.entry_fee_usd ? `~$${sp.entry_fee_usd}` : "Free"}</span>
                            <span className="font-bold text-lagoon dark:text-gold">View →</span>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-white/10">
                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <span className="flex items-center gap-1">
                      <Clock size={14} className="text-lagoon" /> ~{selected.estimated_hours} hrs
                    </span>
                    <span className="flex items-center gap-1">
                      <Ticket size={14} className="text-gold" />{" "}
                      {(showGemInModal
                        ? selected.hidden_gem_pair.entry_fee_usd
                        : selected.entry_fee_usd)
                        ? `~$${
                            showGemInModal
                              ? selected.hidden_gem_pair.entry_fee_usd
                              : selected.entry_fee_usd
                          }`
                        : "Free entry"}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleWish(selected.id)}
                      className="btn-ghost"
                    >
                      <Heart
                        size={15}
                        className={wishlist.includes(selected.id) ? "fill-coral text-coral" : ""}
                      />
                      {wishlist.includes(selected.id) ? "Saved" : "Save"}
                    </button>
                    <button
                      onClick={() => {
                        onQuickPlan(selected.vibe_tags[0], selected.best_months[0]);
                        setSelected(null);
                      }}
                      className="btn"
                    >
                      Plan a {selected.vibe_tags[0]} trip
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
