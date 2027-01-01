import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HelpCircle, ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "When is the best time to visit Sri Lanka?",
    a: "Sri Lanka is a year-round destination thanks to two opposing monsoons! Visit the South & West coast plus Hill Country from December to April, and the East coast (Trincomalee, Pasikudah, Arugam Bay) plus Cultural Triangle from May to September.",
  },
  {
    q: "Is Sri Lanka safe for solo and family travelers?",
    a: "Yes — Sri Lanka is warmly hospitable and popular with both solo travelers and families. Stick to well-reviewed transport (PickMe/Uber or trusted drivers), keep hydrated, and use the 24/7 Tourism Hotline (1912) whenever you need assistance.",
  },
  {
    q: "How far in advance should I book the Kandy–Ella train?",
    a: "Reserved observation and 1st/2nd-class seats typically open 30 days ahead and sell out fast in peak season (Dec–Apr). You can also buy unreserved tickets on the day of travel at the station.",
  },
  {
    q: "Should I carry cash or use credit cards?",
    a: "Carry both. Small LKR notes are essential for tuk-tuks, local eateries, fruit stalls, and rural temples, while Visa/Mastercard are widely accepted at boutique hotels, cafes, and supermarkets.",
  },
  {
    q: "What should I wear when visiting temples?",
    a: "Dress modestly covering both shoulders and knees, remove shoes and hats before entering, bring socks for hot stone courtyards, and never pose with your back turned to a Buddha statue.",
  },
  {
    q: "How does Ceylon AI know which places are best for me?",
    a: "Ceylon AI reads your selected travel month, vibe, and our 65-destination catalog (including hidden gems, fees, and GPS coordinates) to give focused, visitor-friendly answers in English, Sinhala, or Singlish.",
  },
];

export default function Faq() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section id="faq" className="scroll-mt-24 space-y-6">
      <div className="text-center">
        <span className="eyebrow mx-auto">
          <HelpCircle size={14} /> Traveler FAQ
        </span>
        <h2 className="h2 mt-2">Frequently asked questions</h2>
        <p className="mx-auto mt-1 max-w-xl text-sm text-slate-600 dark:text-slate-300">
          Quick, honest answers for planning a smooth Sri Lanka adventure.
        </p>
      </div>

      <div className="mx-auto max-w-3xl space-y-3">
        {FAQS.map((item, i) => {
          const isOpen = openIdx === i;
          return (
            <div key={item.q} className="glass overflow-hidden transition hover:border-gold/40">
              <button
                onClick={() => setOpenIdx(isOpen ? -1 : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <span className="font-display text-lg font-bold leading-snug">{item.q}</span>
                <motion.span
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.22 }}
                  className="shrink-0 text-lagoon dark:text-gold"
                >
                  <ChevronDown size={20} />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <p className="border-t border-slate-200/70 px-5 pb-5 pt-3.5 text-sm leading-relaxed text-slate-600 dark:border-white/10 dark:text-slate-300">
                      {item.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
