import { motion } from "framer-motion";
import { Sparkles, Calendar, ArrowRight, Compass, Palmtree, Mountain, Binoculars, Globe } from "lucide-react";

const TEMPLATES = [
  {
    id: "classic",
    title: "Classic First-Timer Loop",
    days: 7,
    vibe: "Culture",
    budget: "Mid-Range",
    month: 1,
    icon: Compass,
    gradient: "from-amber-600 via-orange-600 to-emer",
    highlights: ["Sigiriya Rock", "Kandy", "Ella", "Galle Fort"],
    desc: "Iconic UNESCO cities, sacred temples, tea-country trains, and golden fort sunsets.",
  },
  {
    id: "beaches",
    title: "South Coast Surf & Sun",
    days: 5,
    vibe: "Beaches",
    budget: "Mid-Range",
    month: 2,
    icon: Palmtree,
    gradient: "from-cyan-600 via-teal-600 to-emerald-800",
    highlights: ["Mirissa", "Hiriketiya", "Weligama", "Unawatuna"],
    desc: "Whale watching, horseshoe surf bays, cliffside cafes, and calm turquoise waters.",
  },
  {
    id: "safari",
    title: "Wild Leopard & Elephant Trail",
    days: 5,
    vibe: "Wildlife",
    budget: "Luxury",
    month: 7,
    icon: Binoculars,
    gradient: "from-emerald-700 via-green-800 to-amber-900",
    highlights: ["Yala", "Minneriya", "Udawalawe", "Wilpattu"],
    desc: "Dawn jeep safaris, elephant gatherings, jungle lodges, and coastal wetlands.",
  },
  {
    id: "highlands",
    title: "Misty Tea Hills & Falls",
    days: 7,
    vibe: "Hill Country",
    budget: "Backpacker",
    month: 3,
    icon: Mountain,
    gradient: "from-emerald-600 via-teal-700 to-slate-900",
    highlights: ["Nuwara Eliya", "Gregory Lake", "Horton Plains", "Haputale"],
    desc: "Cool mountain air, cascading waterfalls, colonial tea estates, and scenic ridges.",
  },
  {
    id: "grand",
    title: "Grand Island Adventure",
    days: 14,
    vibe: "Adventure",
    budget: "Mid-Range",
    month: 4,
    icon: Globe,
    gradient: "from-rose-600 via-amber-600 to-emerald-900",
    highlights: ["Adam's Peak", "Ella", "Arugam Bay", "Sigiriya Rock"],
    desc: "Two full weeks spanning ancient peaks, cloud forests, surf breaks, and wild coasts.",
  },
];

export default function Templates({ onSelectTemplate }) {
  return (
    <section id="routes" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="eyebrow">
            <Sparkles size={14} /> Ready-Made Blueprints
          </span>
          <h2 className="h2 mt-2">Curated signature journeys</h2>
          <p className="mt-1 max-w-xl text-sm text-slate-600 dark:text-slate-300">
            Not sure where to start? Pick a proven Sri Lanka route and load it directly onto the
            interactive map & cost planner.
          </p>
        </div>
      </div>

      <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-5 lg:overflow-visible">
        {TEMPLATES.map((t, idx) => {
          const Icon = t.icon;
          return (
            <motion.article
              key={t.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.06 }}
              whileHover={{ y: -6 }}
              className="group glass flex min-w-[260px] flex-col justify-between overflow-hidden lg:min-w-0"
            >
              <div>
                <div className={`relative bg-gradient-to-br ${t.gradient} p-5 text-white`}>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
                      <Icon size={20} />
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-bold backdrop-blur">
                      <Calendar size={11} /> {t.days} days
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold leading-snug">{t.title}</h3>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-amber-200">
                    {t.vibe} · {t.budget}
                  </p>
                </div>

                <div className="space-y-3 p-4">
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {t.desc}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {t.highlights.map((h) => (
                      <span
                        key={h}
                        className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 pt-0">
                <button
                  onClick={() =>
                    onSelectTemplate({
                      days: t.days,
                      vibe: t.vibe,
                      budget: t.budget,
                      month: t.month,
                    })
                  }
                  className="btn-teal w-full !py-2 !text-xs"
                >
                  Load this route <ArrowRight size={14} />
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
