import { useState, useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  Moon,
  Sun,
  Sparkles,
  Heart,
  Compass,
  Calendar,
  MapPin,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Trash2,
  Settings,
} from "lucide-react";
import Season from "./components/Season";
import Explore from "./components/Explore";
import Templates from "./components/Templates";
import TravelGuide from "./components/TravelGuide";
import Faq from "./components/Faq";
import Itinerary from "./components/Itinerary";
import PackingChecklist from "./components/PackingChecklist";
import Chat from "./components/Chat";
import Logo from "./components/Logo";
import AdminModal from "./components/AdminModal";
import {
  loadPlaces,
  savePlaces,
  resetPlaces,
  loadSettings,
  saveSettings,
  resetSettings,
} from "./utils/store";
import {
  MONTHS,
  FULL_MONTHS,
  VIBES,
  buildTrip,
  getMonsoonInfo,
} from "./utils/recommender";

const HERO_SLIDES = [
  {
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Sigiriya_%28141688197%29.jpeg/1920px-Sigiriya_%28141688197%29.jpeg",
    caption: "Sigiriya Lion Rock · Cultural Triangle",
  },
  {
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/The_Nine_Arches_Bridge.jpg/1920px-The_Nine_Arches_Bridge.jpg",
    caption: "Nine Arch Bridge · Ella Highlands",
  },
  {
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Mirissa-Plage_%283%29.jpg/1920px-Mirissa-Plage_%283%29.jpg",
    caption: "Mirissa Beach · Southern Coast",
  },
  {
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/SL_Kandy_asv2020-01_img34_Sacred_Tooth_Temple.jpg/1920px-SL_Kandy_asv2020-01_img34_Sacred_Tooth_Temple.jpg",
    caption: "Temple of the Tooth · Sacred Kandy",
  },
  {
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Sri_Lankan_Leopard_At_Yala_National_Park.jpg/1920px-Sri_Lankan_Leopard_At_Yala_National_Park.jpg",
    caption: "Yala National Park · Wild Leopard",
  },
  {
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Galle_Fort.jpg/1920px-Galle_Fort.jpg",
    caption: "Galle Fort · Colonial Coastline",
  },
];

const buildStats = (count) => [
  { value: String(count), label: "Iconic Destinations", icon: MapPin, color: "text-gold" },
  { value: String(count), label: "Secret Hidden Gems", icon: Sparkles, color: "text-lagoon-bright" },
  { value: "2", label: "Monsoon Seasons Mapped", icon: Compass, color: "text-emerald-400" },
  { value: "12", label: "Months Optimized", icon: Calendar, color: "text-amber-300" },
];

export default function App() {
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("ceylonai-dark") === "1";
    } catch {
      return false;
    }
  });
  const [adminOpen, setAdminOpen] = useState(false);
  const [livePlaces, setLivePlaces] = useState(() => loadPlaces());
  const [settings, setSettings] = useState(() => loadSettings());
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [toast, setToast] = useState(null);
  const [f, setF] = useState({
    month: new Date().getMonth() + 1,
    days: 7,
    budget: "Mid-Range",
    vibe: "Beaches",
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ceylonai-wish") || "[]");
    } catch {
      return [];
    }
  });
  const [savedTrips, setSavedTrips] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ceylonai-trips") || "[]");
    } catch {
      return [];
    }
  });

  const out = useRef(null);
  const timer = useRef(null);
  const toastTimer = useRef(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("ceylonai-dark", dark ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [dark]);

  useEffect(() => {
    try {
      localStorage.setItem("ceylonai-wish", JSON.stringify(wishlist));
    } catch {
      /* ignore */
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem("ceylonai-trips", JSON.stringify(savedTrips));
    } catch {
      /* ignore */
    }
  }, [savedTrips]);

  useEffect(() => {
    // Preload all HD hero slideshow images so transitions never flicker
    HERO_SLIDES.forEach((slide) => {
      const img = new Image();
      img.src = slide.url;
    });
    const id = setInterval(() => {
      setSlideIdx((s) => (s + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const showToast = (msg) => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  };

  const toggleWish = (id) => {
    setWishlist((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? "Removed from wishlist" : "Saved to wishlist ❤️");
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const plan = (override = null) => {
    const cfg = override ? { ...f, ...override } : f;
    if (override) setF(cfg);
    clearTimeout(timer.current);
    setLoading(true);
    setResult(null);
    setTimeout(() => {
      out.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
    timer.current = setTimeout(() => {
      setResult({
        trip: buildTrip(cfg),
        budget: cfg.budget,
        month: cfg.month,
        vibe: cfg.vibe,
        days: cfg.days,
        key: Date.now(),
      });
      setLoading(false);
      showToast(`Crafted your ${cfg.days}-day ${cfg.vibe} itinerary!`);
    }, 850);
  };

  const handleSaveTrip = () => {
    if (!result) return;
    if (savedTrips.some((t) => t.key === result.key)) {
      showToast("Already saved to your trips!");
      return;
    }
    setSavedTrips((prev) => [result, ...prev].slice(0, 5));
    showToast("Trip saved locally 🔖");
  };

  const monsoon = getMonsoonInfo(f.month);

  const pick = (key, label, opts, num) => (
    <label className="block text-left text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
      {label}
      <select
        className="field mt-1.5"
        value={f[key]}
        onChange={(e) => setF({ ...f, [key]: num ? +e.target.value : e.target.value })}
      >
        {opts.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
  const same = (a) => a.map((x) => [x, x]);

  return (
    <div className="bg-mesh min-h-screen">
      {/* Top Scroll Progress Bar */}
      <motion.div
        style={{ scaleX }}
        className="no-print fixed left-0 right-0 top-0 z-[60] h-1 origin-left bg-gradient-to-r from-lagoon-bright via-gold to-coral"
      />

      {/* Sticky Glass Navigation */}
      <nav
        className={`no-print fixed left-0 right-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? "border-b border-white/25 bg-white/80 py-3 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-jungle/85"
            : "bg-transparent py-5"
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4">
          <a
            href="#"
            className={`flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight transition ${
              scrolled ? "text-emer dark:text-white" : "text-white"
            }`}
          >
            <Logo className="h-9 w-9 shrink-0 shadow-lg rounded-xl" />
            <span>
              Ceylon <span className="text-gold">Compass</span>
            </span>
          </a>

          <div
            className={`hidden items-center gap-6 text-sm font-semibold md:flex ${
              scrolled ? "text-slate-700 dark:text-slate-200" : "text-white/90"
            }`}
          >
            <a href="#explore" className="transition hover:text-gold">
              Explore
            </a>
            <a href="#routes" className="transition hover:text-gold">
              Routes
            </a>
            <a href="#seasons" className="transition hover:text-gold">
              Seasons
            </a>
            <a href="#guide" className="transition hover:text-gold">
              Guide
            </a>
            <a href="#itinerary" className="transition hover:text-gold">
              Itinerary
            </a>
            <a href="#faq" className="transition hover:text-gold">
              FAQ
            </a>
          </div>

          <div className="flex items-center gap-2.5">
            {wishlist.length > 0 && (
              <a
                href="#explore"
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  scrolled
                    ? "bg-coral/10 text-coral"
                    : "bg-white/15 text-white backdrop-blur"
                }`}
              >
                <Heart size={13} className="fill-coral text-coral" /> {wishlist.length}
              </a>
            )}
            <button
              aria-label="Open Admin Panel"
              onClick={() => setAdminOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                scrolled
                  ? "border-slate-200 bg-white text-slate-700 hover:border-gold hover:text-emer dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
                  : "border-white/30 bg-white/15 text-white backdrop-blur hover:bg-white/25"
              }`}
            >
              <Settings size={14} /> <span className="hidden sm:inline">Admin</span>
            </button>
            <motion.button
              whileTap={{ scale: 0.88, rotate: 20 }}
              aria-label="Toggle dark mode"
              onClick={() => setDark(!dark)}
              className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${
                scrolled
                  ? "border-slate-200 bg-white text-emer hover:border-gold dark:border-white/15 dark:bg-white/10 dark:text-gold"
                  : "border-white/30 bg-white/15 text-white backdrop-blur hover:bg-white/25"
              }`}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </motion.button>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <header className="relative overflow-hidden bg-emer-deep px-4 pb-24 pt-28 text-white md:pb-28 md:pt-36">
        {/* Animated Crossfading Background Slideshow */}
        <AnimatePresence mode="sync">
          <motion.div
            key={slideIdx}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
            className="absolute inset-0 bg-cover bg-center animate-ken-burns"
            style={{ backgroundImage: `url(${HERO_SLIDES[slideIdx].url})` }}
          />
        </AnimatePresence>

        {/* Rich Gradient Overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, rgba(4,47,36,0.90) 0%, rgba(6,78,59,0.72) 48%, rgba(13,148,136,0.58) 100%)",
          }}
        />

        {/* Floating Ambient Glowing Orbs */}
        <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-gold/25 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute -right-20 bottom-16 h-80 w-80 rounded-full bg-lagoon-bright/25 blur-3xl animate-float-delayed" />

        <div className="relative z-10 mx-auto max-w-6xl">
          {/* Top live badge */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="mb-6 flex flex-wrap items-center gap-3"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wide text-amber-200 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
              {FULL_MONTHS[f.month - 1]}: {monsoon.badge}
            </span>
            <span className="hidden rounded-full border border-white/15 bg-black/20 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur-md sm:inline-block">
              {HERO_SLIDES[slideIdx].caption}
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="max-w-4xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl md:text-7xl"
          >
            {settings.heroTitlePrefix}{" "}
            <span className="bg-gradient-to-r from-amber-300 via-gold to-teal-300 bg-clip-text italic text-transparent">
              {settings.heroTitleHighlight}
            </span>{" "}
            {settings.heroTitleSuffix}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18 }}
            className="mt-5 max-w-2xl text-base leading-relaxed text-emerald-50/90 md:text-lg"
          >
            {settings.heroSubtitle}
          </motion.p>

          {/* Slide Dots */}
          <div className="mt-6 flex items-center gap-2">
            {HERO_SLIDES.map((_, i) => (
              <button
                key={i}
                aria-label={`Hero slide ${i + 1}`}
                onClick={() => setSlideIdx(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === slideIdx ? "w-8 bg-gold" : "w-2 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>

          {/* Floating Glass Trip Planner Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.28 }}
            className="glass-strong mt-10 grid gap-4 p-5 text-slate-900 dark:text-white sm:grid-cols-2 lg:grid-cols-5"
          >
            {pick(
              "month",
              "Travel month",
              MONTHS.map((m, i) => [i + 1, FULL_MONTHS[i]]),
              true
            )}
            {pick(
              "days",
              "Total days",
              [3, 5, 7, 10, 14].map((d) => [d, `${d} days`]),
              true
            )}
            {pick("budget", "Budget", same(["Backpacker", "Mid-Range", "Luxury"]))}
            {pick("vibe", "Travel vibe", same(VIBES))}
            <button onClick={() => plan()} className="btn self-end !h-[42px] w-full">
              Plan my trip <ArrowRight size={16} />
            </button>
          </motion.div>
        </div>

        {/* Bottom Wave Divider */}
        <svg
          viewBox="0 0 1440 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none absolute -bottom-px left-0 right-0 w-full text-sand dark:text-jungle"
          preserveAspectRatio="none"
        >
          <path
            d="M0 40C240 85 480 0 720 40C960 80 1200 10 1440 48V80H0V40Z"
            fill="currentColor"
          />
        </svg>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-6xl space-y-20 px-4 py-12">
        {/* Animated Highlights Strip */}
        <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {buildStats(livePlaces.length).map((st, idx) => {
            const Icon = st.icon;
            return (
              <motion.div
                key={st.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ delay: idx * 0.08 }}
                whileHover={{ y: -4 }}
                className="glass flex items-center gap-3.5 p-4 md:p-5"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emer to-lagoon text-white shadow-md">
                  <Icon size={20} className={st.color} />
                </span>
                <div>
                  <p className="font-display text-2xl font-extrabold leading-none text-emer dark:text-white md:text-3xl">
                    {st.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {st.label}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </section>

        {/* Explore Gallery + Modal */}
        <Explore
          month={f.month}
          wishlist={wishlist}
          toggleWish={toggleWish}
          places={livePlaces}
          onQuickPlan={(vibe, month) => plan({ vibe, month })}
        />

        {/* Curated Signature Journeys */}
        <Templates onSelectTemplate={(cfg) => plan(cfg)} />

        {/* Dual Monsoon Season Explorer */}
        <Season
          month={f.month}
          setMonth={(month) => setF({ ...f, month })}
          dark={dark}
          places={livePlaces}
        />

        {/* Itinerary Section */}
        <section id="itinerary" ref={out} className="scroll-mt-24 space-y-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="eyebrow">
                <Sparkles size={14} /> Route Architect
              </span>
              <h2 className="h2 mt-2">Your personalized itinerary</h2>
            </div>
            {savedTrips.length > 0 && (
              <div className="no-print flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Saved:
                </span>
                {savedTrips.map((st) => (
                  <div
                    key={st.key}
                    className="inline-flex items-center gap-1 rounded-full border border-lagoon/30 bg-lagoon/10 px-2.5 py-1 text-[11px] font-bold text-lagoon dark:border-gold/30 dark:bg-gold/10 dark:text-gold"
                  >
                    <button
                      onClick={() => setResult(st)}
                      className="inline-flex items-center gap-1 hover:underline"
                    >
                      <Bookmark size={11} /> {st.days}d {st.vibe}
                    </button>
                    <button
                      aria-label="Delete saved trip"
                      onClick={() =>
                        setSavedTrips((prev) => prev.filter((x) => x.key !== st.key))
                      }
                      className="ml-0.5 opacity-60 hover:opacity-100"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {loading ? (
            <div className="space-y-4">
              <div className="skeleton h-32 w-full" />
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="skeleton h-[420px] lg:col-span-5" />
                <div className="space-y-4 lg:col-span-7">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="skeleton h-32 w-full" />
                  ))}
                </div>
              </div>
            </div>
          ) : result ? (
            <Itinerary
              key={result.key}
              trip={result.trip}
              budget={result.budget}
              dark={dark}
              onSaveTrip={handleSaveTrip}
              isSaved={savedTrips.some((t) => t.key === result.key)}
            />
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass relative overflow-hidden p-12 text-center"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-gold/20 to-lagoon/20 text-emer dark:text-gold">
                <Compass size={32} className="animate-pulse-soft" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold">
                Ready for your island escape?
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
                Choose your travel month, days, budget, and vibe above—or let us generate a classic
                7-day route right now.
              </p>
              <button onClick={() => plan()} className="btn mt-6">
                Generate my 7-day plan <Sparkles size={16} />
              </button>
            </motion.div>
          )}
        </section>

        {/* Smart Packing Checklist */}
        <div id="packing" className="scroll-mt-24">
          <PackingChecklist month={f.month} vibe={f.vibe} />
        </div>

        {/* Complete Visitor Handbook (Food, Transport, Visa/Currency, Culture) */}
        <TravelGuide />

        {/* Traveler FAQ Accordion */}
        <Faq />
      </main>

      {/* Rich Tropical Footer */}
      <footer className="relative mt-20 bg-gradient-to-br from-emer-deep via-emer to-lagoon px-4 pb-12 pt-16 text-white">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5 font-display text-2xl font-bold">
              <Logo className="h-9 w-9 shrink-0 shadow-lg rounded-xl" />
              <span>
                Ceylon <span className="text-amber-300">Compass</span>
              </span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-emerald-100/80">
              {settings.footerTagline}
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <h4 className="font-bold uppercase tracking-wider text-amber-300">
              Monsoon Cheat Sheet
            </h4>
            <p className="text-emerald-50/90">
              <b>Dec – Apr:</b> South & West coast + Hill Country
            </p>
            <p className="text-emerald-50/90">
              <b>May – Sep:</b> East coast & Elephant Gathering
            </p>
            <p className="text-emerald-50/90">
              <b>Oct – Nov:</b> Lush shoulder season & culture
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <h4 className="font-bold uppercase tracking-wider text-amber-300">Quick Links</h4>
            <div className="flex flex-col gap-1.5 text-emerald-50/90">
              <a href="#explore" className="hover:text-amber-300">
                Explore 65 Destinations
              </a>
              <a href="#routes" className="hover:text-amber-300">
                Signature Journeys
              </a>
              <a href="#seasons" className="hover:text-amber-300">
                Dual-Monsoon Map
              </a>
              <a href="#guide" className="hover:text-amber-300">
                Visitor Handbook & Currency
              </a>
              <a href="#itinerary" className="hover:text-amber-300">
                Trip Itinerary Builder
              </a>
              <a href="#faq" className="hover:text-amber-300">
                Traveler FAQ
              </a>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-6xl border-t border-white/15 pt-6 text-center text-xs text-emerald-100/70">
          © {new Date().getFullYear()} Ceylon Compass · Powered by Ceylon AI · Built with React,
          Vite, Tailwind, Leaflet & Framer Motion.
        </div>
      </footer>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            className="no-print fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 rounded-full bg-emer-deep/95 px-5 py-2.5 text-sm font-semibold text-white shadow-2xl ring-1 ring-gold/40 backdrop-blur"
          >
            <CheckCircle2 size={16} className="text-amber-400" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ceylon AI Live Chat */}
      <Chat
        month={f.month}
        vibe={f.vibe}
        onPlanFromChat={(override) => plan(override)}
      />

      {/* Admin CMS Modal */}
      <AdminModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        places={livePlaces}
        onUpdatePlaces={(next) => {
          setLivePlaces(next);
          savePlaces(next);
        }}
        onResetPlaces={() => setLivePlaces(resetPlaces())}
        settings={settings}
        onUpdateSettings={(next) => {
          setSettings(next);
          saveSettings(next);
        }}
        onResetSettings={() => setSettings(resetSettings())}
        wishlistCount={wishlist.length}
        savedTripsCount={savedTrips.length}
        showToast={showToast}
      />
    </div>
  );
}
