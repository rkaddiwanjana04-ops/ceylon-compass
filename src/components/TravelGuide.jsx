import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Utensils,
  TrainFront,
  ShieldCheck,
  HeartHandshake,
  Phone,
  Banknote,
  ArrowRightLeft,
} from "lucide-react";

const TABS = [
  { id: "food", label: "Must-Try Food", icon: Utensils },
  { id: "transport", label: "Getting Around", icon: TrainFront },
  { id: "essentials", label: "Visa & Money", icon: ShieldCheck },
  { id: "culture", label: "Culture & Phrases", icon: HeartHandshake },
];

const FOOD_ITEMS = [
  { name: "Rice & Curry", desc: "A fragrant feast of jackfruit, dhal, sambol, and spicy fish or chicken served on a lotus or banana leaf.", tag: "Iconic" },
  { name: "Egg Hoppers (Appa)", desc: "Crispy bowl-shaped rice-flour pancakes with a soft egg center — perfect with spicy lunu miris.", tag: "Breakfast" },
  { name: "Kottu Roti", desc: "Chopped flatbread stir-fried live on an iron griddle with veggies, egg, cheese, and aromatic curry.", tag: "Street Food" },
  { name: "String Hoppers", desc: "Steamed lace-like rice noodle nests paired with creamy coconut kiri hodi and pol sambol.", tag: "Local Classic" },
  { name: "Ceylon Tea", desc: "Single-estate high-grown black tea from Nuwara Eliya, Hatton, or Haputale — best sipped overlooking misty hills.", tag: "Drink" },
  { name: "Wood-Apple Juice", desc: "Sweet-tart tropical smoothie blended with jaggery and coconut milk, loved across the island.", tag: "Refreshing" },
];

const TRANSPORT_ITEMS = [
  { name: "Kandy – Ella Scenic Train", desc: "Book reserved seats ~30 days ahead via Sri Lanka Railways. Sit on the right side leaving Kandy for tea-valley views.", tag: "Must-Do" },
  { name: "Tuk-Tuks & Ride Apps", desc: "Use PickMe or Uber in Colombo, Kandy, and Galle for metered fair pricing. Always agree on a price before hopping in elsewhere.", tag: "Short Rides" },
  { name: "Private Driver", desc: "Comfortable, flexible A/C car with English-speaking local guide for multi-day routes across hill country & wildlife parks.", tag: "Best Comfort" },
  { name: "Inter-City Buses", desc: "Ultra-cheap expressway & coastal buses connecting Colombo, Galle, Matara, Kandy, and Jaffna every few minutes.", tag: "Budget" },
];

const PHRASES = [
  { lang: "Sinhala", word: "Ayubowan", meaning: "Hello / May you live long", pron: "ah-yoo-boh-wahn" },
  { lang: "Sinhala", word: "Istuti", meaning: "Thank you", pron: "is-too-tee" },
  { lang: "Sinhala", word: "Kohomada?", meaning: "How are you?", pron: "koh-hoh-mah-dah" },
  { lang: "Tamil", word: "Vanakkam", meaning: "Hello / Welcome", pron: "vah-nahk-kahm" },
  { lang: "Tamil", word: "Nandri", meaning: "Thank you", pron: "nahn-dree" },
  { lang: "English Tip", word: "Temple Dress", meaning: "Cover shoulders & knees, remove shoes & hats", pron: "Always respectful" },
];

const FX_RATES = { USD: 300, EUR: 325, GBP: 380, AUD: 198, INR: 3.6 };

export default function TravelGuide() {
  const [tab, setTab] = useState("food");
  const [amount, setAmount] = useState("100");
  const [fromCur, setFromCur] = useState("USD");

  const lkrValue = Math.round((parseFloat(amount) || 0) * FX_RATES[fromCur]);

  return (
    <section id="guide" className="scroll-mt-24 space-y-6">
      <div>
        <span className="eyebrow">
          <BookOpen size={14} /> Complete Visitor Handbook
        </span>
        <h2 className="h2 mt-2">Everything you need before you go</h2>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          From iconic street food and scenic railways to live currency conversion, emergency numbers,
          and local Sinhala & Tamil greetings.
        </p>
      </div>

      {/* Animated Tab Switcher */}
      <div className="glass p-2">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`relative inline-flex flex-1 min-w-[140px] items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
                  active
                    ? "text-white"
                    : "text-slate-600 hover:bg-white/60 hover:text-emer dark:text-slate-300 dark:hover:bg-white/10"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="guideActiveTab"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-2xl bg-gradient-to-r from-emer to-lagoon shadow-md dark:from-gold dark:to-gold-deep"
                  />
                )}
                <Icon size={16} className="relative z-10" />
                <span className="relative z-10 whitespace-nowrap">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
        >
          {tab === "food" && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FOOD_ITEMS.map((item) => (
                <div key={item.name} className="glass p-5 transition hover:border-gold/50">
                  <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-deep dark:text-gold">
                    {item.tag}
                  </span>
                  <h3 className="mt-2.5 font-display text-xl font-bold">{item.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          )}

          {tab === "transport" && (
            <div className="grid gap-4 sm:grid-cols-2">
              {TRANSPORT_ITEMS.map((item) => (
                <div key={item.name} className="glass p-5 transition hover:border-lagoon/50">
                  <span className="rounded-full bg-lagoon/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-lagoon dark:text-lagoon-bright">
                    {item.tag}
                  </span>
                  <h3 className="mt-2.5 font-display text-xl font-bold">{item.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          )}

          {tab === "essentials" && (
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Currency Converter */}
              <div className="glass-strong space-y-4 p-6 lg:col-span-7">
                <div className="flex items-center gap-2">
                  <Banknote size={20} className="text-gold" />
                  <h3 className="font-display text-2xl font-bold">Quick LKR Currency Converter</h3>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Amount
                    <input
                      type="number"
                      min="0"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="field mt-1"
                    />
                  </label>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Currency
                    <select
                      value={fromCur}
                      onChange={(e) => setFromCur(e.target.value)}
                      className="field mt-1"
                    >
                      {Object.keys(FX_RATES).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="flex flex-col justify-end rounded-xl bg-gradient-to-br from-emer to-lagoon p-3 text-white">
                    <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                      <ArrowRightLeft size={11} /> Approx. LKR
                    </span>
                    <span className="text-xl font-extrabold">
                      LKR {lkrValue.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-xl bg-slate-100 p-2.5 dark:bg-white/5">
                    <p className="font-bold">~LKR 800</p>
                    <p className="text-[10px] text-slate-500">Rice & Curry</p>
                  </div>
                  <div className="rounded-xl bg-slate-100 p-2.5 dark:bg-white/5">
                    <p className="font-bold">~LKR 1,200</p>
                    <p className="text-[10px] text-slate-500">Tourist SIM</p>
                  </div>
                  <div className="rounded-xl bg-slate-100 p-2.5 dark:bg-white/5">
                    <p className="font-bold">~LKR 100/km</p>
                    <p className="text-[10px] text-slate-500">Tuk-Tuk</p>
                  </div>
                </div>
              </div>

              {/* Emergency Numbers */}
              <div className="glass space-y-3 p-6 lg:col-span-5">
                <div className="flex items-center gap-2">
                  <Phone size={18} className="text-coral" />
                  <h3 className="font-display text-xl font-bold">Emergency & Hotlines</h3>
                </div>
                <div className="space-y-2 text-sm">
                  {[
                    ["1912", "Sri Lanka Tourism Hotline (24/7)"],
                    ["1990", "Suwa Seriya Free Ambulance"],
                    ["119", "Police Emergency"],
                    ["110", "Fire & Rescue"],
                  ].map(([num, label]) => (
                    <div
                      key={num}
                      className="flex items-center justify-between rounded-xl bg-slate-100 px-3.5 py-2.5 dark:bg-white/5"
                    >
                      <span className="font-medium text-slate-700 dark:text-slate-200">{label}</span>
                      <span className="rounded-full bg-coral/15 px-2.5 py-0.5 text-xs font-extrabold text-coral">
                        {num}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Tip: Grab a Dialog or Mobitel tourist SIM at Bandaranaike Airport arrivals for fast 4G island-wide.
                </p>
              </div>
            </div>
          )}

          {tab === "culture" && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PHRASES.map((p) => (
                <div key={p.word} className="glass p-5 transition hover:border-gold/50">
                  <span className="rounded-full bg-emer/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emer dark:bg-gold/15 dark:text-gold">
                    {p.lang}
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-bold">{p.word}</h3>
                  <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {p.meaning}
                  </p>
                  <p className="mt-1 text-xs italic text-slate-500 dark:text-slate-400">
                    “{p.pron}”
                  </p>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
