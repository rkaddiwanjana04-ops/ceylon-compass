import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  MapPin,
  Ticket,
  ArrowRight,
  Compass,
} from "lucide-react";
import { askConcierge, checkAiStatus, QUICK_PROMPTS } from "../utils/concierge";
import { FULL_MONTHS } from "../utils/recommender";

function RichText({ text }) {
  const parts = String(text || "").split(/(\*\*.*?\*\*|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="font-bold">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
          return (
            <em key={i} className="italic">
              {part.slice(1, -1)}
            </em>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

export default function Chat({ month, vibe, onPlanFromChat }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [aiMode, setAiMode] = useState("local");
  const [log, setLog] = useState([
    {
      me: false,
      t: "Ayubowan! 🌴 I’m **CeylonAI** — your smart Sri Lanka assistant. Ask me about **any place** (like *Ella*, *Sigiriya*, *Mirissa*), **best beaches**, **hidden gems**, or say *\"Plan a 5 day wildlife trip\"*!",
      cards: [],
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    checkAiStatus().then((s) => {
      if (s?.mode === "gemini") setAiMode("gemini");
    });
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [log, typing, open]);

  const sendQuery = async (q) => {
    if (!q.trim() || typing) return;
    setText("");
    const historySnapshot = [...log];
    setLog((l) => [...l, { me: true, t: q, cards: [] }]);
    setTyping(true);
    try {
      const res = await askConcierge(q, { month, vibe, history: historySnapshot });
      if (res.poweredBy === "gemini") setAiMode("gemini");
      setLog((l) => [
        ...l,
        {
          me: false,
          t: res.text,
          cards: res.cards || [],
          plan: res.plan || null,
          planLabel: res.planLabel || null,
        },
      ]);
    } catch {
      setLog((l) => [
        ...l,
        {
          me: false,
          t: "Sorry, something went wrong while fetching your answer. Please try again!",
          cards: [],
        },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuery(text);
  };

  return (
    <div className="no-print fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 24 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="glass-strong flex w-[370px] max-w-[93vw] flex-col overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-emer via-lagoon to-lagoon-bright px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 backdrop-blur">
                  <Sparkles size={17} />
                </span>
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold leading-tight">
                    CeylonAI Assistant
                    <span className="h-2 w-2 rounded-full bg-emerald-300 animate-pulse" />
                  </p>
                  <p className="text-[11px] text-white/85">
                    {aiMode === "gemini" ? "Gemini AI Live" : "Local Smart Mode"} · {FULL_MONTHS[month - 1]}
                  </p>
                </div>
              </div>
              <button
                aria-label="Close chat"
                onClick={() => setOpen(false)}
                className="rounded-full p-1 transition hover:bg-white/20"
              >
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div className="max-h-[360px] min-h-[240px] space-y-3 overflow-y-auto p-3.5">
              {log.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex flex-col ${m.me ? "items-end" : "items-start"}`}
                >
                  <p
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                      m.me
                        ? "rounded-br-sm bg-gradient-to-r from-gold to-gold-deep text-white"
                        : "rounded-bl-sm bg-slate-100 text-slate-800 dark:bg-white/10 dark:text-slate-100"
                    }`}
                  >
                    <RichText text={m.t} />
                  </p>

                  {/* Interactive Place Preview Cards with REAL Photos inside Chat */}
                  {m.cards?.length > 0 && (
                    <div className="mt-2.5 w-full max-w-[96%] space-y-2">
                      {m.cards.map((c) => (
                        <div
                          key={c.id}
                          className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 shadow-sm transition hover:border-gold/60 hover:shadow-md dark:border-white/10 dark:bg-white/[0.06]"
                        >
                          {c.image && (
                            <div className="relative h-32 w-full overflow-hidden bg-gradient-to-br from-emer to-lagoon">
                              <img
                                src={c.image}
                                alt={c.name}
                                loading="lazy"
                                onError={(e) => (e.currentTarget.style.display = "none")}
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                              <span
                                className={`absolute right-2.5 top-2.5 rounded-full px-2 py-0.5 text-[10px] font-bold text-white shadow backdrop-blur ${
                                  c.inSeason ? "bg-emerald-500/90" : "bg-black/50"
                                }`}
                              >
                                {c.inSeason ? "● In season" : c.bestMonthLabel}
                              </span>
                              <div className="absolute bottom-2 left-3 right-3 text-white">
                                <p className="flex items-center gap-1 text-xs font-bold leading-tight drop-shadow">
                                  <MapPin size={12} className="text-amber-300" /> {c.name}
                                </p>
                                <p className="text-[10px] text-white/85">
                                  {c.region} · Quiet gem: {c.gem}
                                </p>
                              </div>
                            </div>
                          )}
                          <div className="p-2.5">
                            {!c.image && (
                              <div className="mb-1 flex items-start justify-between gap-2">
                                <p className="flex items-center gap-1 text-xs font-bold text-emer dark:text-white">
                                  <MapPin size={12} className="text-gold" /> {c.name}
                                </p>
                                <span
                                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold text-white ${
                                    c.inSeason ? "bg-emerald-500" : "bg-slate-500"
                                  }`}
                                >
                                  {c.inSeason ? "In season" : c.bestMonthLabel}
                                </span>
                              </div>
                            )}
                            <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                              {c.description}
                            </p>
                            <div className="mt-2 flex items-center justify-between border-t border-slate-200/70 pt-1.5 text-[10px] font-semibold text-slate-500 dark:border-white/10 dark:text-slate-400">
                              <span className="inline-flex items-center gap-1">
                                <Ticket size={11} className="text-gold" />{" "}
                                {c.fee ? `~$${c.fee}` : "Free"} · {c.hours}h
                              </span>
                              <button
                                onClick={() => sendQuery(`Tell me more about ${c.name}`)}
                                className="font-bold text-lagoon hover:underline dark:text-gold"
                              >
                                More info →
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* One-click Action to apply AI trip to main page */}
                  {m.plan && onPlanFromChat && (
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        onPlanFromChat(m.plan);
                        setOpen(false);
                      }}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emer to-lagoon px-3.5 py-1.5 text-[11px] font-bold text-white shadow-md transition hover:brightness-110"
                    >
                      <Compass size={13} />
                      {m.planLabel || "Apply to planner"}
                      <ArrowRight size={12} />
                    </motion.button>
                  )}
                </motion.div>
              ))}

              {typing && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-slate-100 px-3.5 py-2.5 dark:bg-white/10">
                    {[0, 1, 2].map((d) => (
                      <motion.span
                        key={d}
                        animate={{ y: [0, -4, 0] }}
                        transition={{ repeat: Infinity, duration: 0.65, delay: d * 0.14 }}
                        className="h-1.5 w-1.5 rounded-full bg-lagoon dark:bg-gold"
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Quick Prompt Chips */}
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-slate-200/70 px-3 py-2 dark:border-white/10">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  onClick={() => sendQuery(qp)}
                  className="shrink-0 rounded-full border border-lagoon/25 bg-lagoon/10 px-2.5 py-1 text-[11px] font-semibold text-lagoon transition hover:bg-lagoon hover:text-white dark:border-gold/30 dark:bg-gold/10 dark:text-gold dark:hover:bg-gold dark:hover:text-white"
                >
                  {qp}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex gap-2 border-t border-slate-200/70 bg-white/60 p-3 dark:border-white/10 dark:bg-black/20"
            >
              <input
                className="field !py-2 !text-xs"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Ask: Ella, best beaches, 5 day trip..."
              />
              <button
                aria-label="Send message"
                className="btn !px-3.5 !py-2"
                disabled={typing}
              >
                <Send size={15} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Button */}
      <div className="relative flex items-center gap-2">
        {!open && (
          <motion.button
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => setOpen(true)}
            className="hidden rounded-full border border-white/60 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-emer shadow-lg backdrop-blur transition hover:scale-105 dark:border-white/15 dark:bg-[#0B1B16]/90 dark:text-gold sm:block"
          >
            Ask CeylonAI ✨
          </motion.button>
        )}
        <div className="relative">
          {!open && (
            <span className="absolute inset-0 animate-ping rounded-full bg-gold/45" />
          )}
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            aria-label="Travel concierge"
            onClick={() => setOpen(!open)}
            className="btn relative !h-14 !w-14 !rounded-full !p-0 shadow-glow"
          >
            <AnimatePresence mode="wait">
              <motion.span
                key={open ? "x" : "m"}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                {open ? <X size={22} /> : <MessageCircle size={22} />}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
