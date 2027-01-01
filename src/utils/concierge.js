import places from "../data/places.json";
import {
  FULL_MONTHS,
  MONTHS,
  USD_TO_LKR,
  inSeason,
  getMonsoonInfo,
} from "./recommender";

// Calls the secure local Node proxy (/api/chat) backed by Google Gemini.
// Falls back cleanly to the built-in Sri Lanka smart engine if no GEMINI_API_KEY is set.
const AI_CHAT_URL = import.meta.env.VITE_AI_API_URL || "/api/chat";
const AI_HEALTH_URL = AI_CHAT_URL.replace(/\/chat$/, "/health");

export async function checkAiStatus() {
  try {
    const res = await fetch(AI_HEALTH_URL);
    if (!res.ok) return { mode: "local" };
    return await res.json();
  } catch {
    return { mode: "local" };
  }
}

export const QUICK_PROMPTS = [
  "Best places this month?",
  "Top beaches",
  "Plan a 5 day wildlife trip",
  "Tell me about Ella",
  "Hidden gems",
  "Kandy–Ella train tips",
];

const KB = [
  [
    /train|rail|dumriya|observation/,
    "Book the iconic Kandy–Ella observation train ~30 days ahead through Sri Lanka Railways. Sit on the right side leaving Kandy for sweeping tea-plantation views! Unreserved seats are sold on the day.",
  ],
  [
    /temple|dress|buddha|kovil|palliya|pansala/,
    "Cover shoulders and knees, remove shoes and hats before entering temples, bring socks for hot stone courtyards, and never pose with your back to a Buddha statue.",
  ],
  [
    /pack|cloth|bring|bag|what to wear/,
    "Pack breathable cottons, reef-safe SPF 50 sunscreen, mosquito repellent, a universal adapter (Type G/D), a light rain jacket for afternoon showers, and a warm layer for Nuwara Eliya & Ella.",
  ],
  [
    /phrase|sinhala|tamil|hello|thank|ayubowan|vanakkam/,
    "Sinhala: Ayubowan (hello), Istuti (thank you), Kohomada? (how are you?). Tamil: Vanakkam (hello), Nandri (thank you).",
  ],
  [
    /food|eat|rice|curry|kottu|tea|hopper|kama/,
    "Must-tries in Sri Lanka: crispy egg hoppers for breakfast, spicy kottu roti at dusk, rice & curry on a banana leaf, wood-apple juice, and single-estate Nuwara Eliya Ceylon tea!",
  ],
  [
    /money|cash|cost|lkr|card|currency|budget keeya|salli/,
    `Carry small LKR notes for tuk-tuks, local eateries, and village temples (1 USD ≈ ${USD_TO_LKR} LKR). Cards work widely in boutique hotels and Colombo/Galle cafes.`,
  ],
];

const VIBE_MATCHERS = [
  { vibe: "Beaches", re: /beach|sea|ocean|surf|swim|coast|muhuda|weral|snork|whale/i },
  { vibe: "Wildlife", re: /wild|safari|leopard|elephant|animal|park|koti|ali|bird/i },
  { vibe: "Culture", re: /cultur|temple|history|ancient|ruin|stupa|heritage|fort|sigiri/i },
  { vibe: "Adventure", re: /advent|hike|trek|climb|surf|camp|mountain|trail/i },
  { vibe: "Hill Country", re: /hill|tea|mist|cold|waterfall|highland|mountain|ella|nuwara/i },
];

function detectMonth(lower) {
  for (let i = 0; i < FULL_MONTHS.length; i++) {
    const full = FULL_MONTHS[i].toLowerCase();
    const short = MONTHS[i].toLowerCase();
    if (lower.includes(full) || new RegExp(`\\b${short}\\b`).test(lower)) {
      return i + 1;
    }
  }
  return null;
}

function detectBudget(lower) {
  if (/luxury|5 star|resort|expensive|premium|sapa/.test(lower)) return "Luxury";
  if (/backpack|cheap|budget|low cost|adu/.test(lower)) return "Backpacker";
  if (/mid|comfort|normal|medium/.test(lower)) return "Mid-Range";
  return null;
}

function detectDays(lower) {
  const m = lower.match(/(\d{1,2})\s*(?:-?\s*)?(?:day|days|d|dawas)/);
  if (!m) return null;
  const n = parseInt(m[1], 10);
  if (n <= 4) return 3;
  if (n <= 6) return 5;
  if (n <= 8) return 7;
  if (n <= 12) return 10;
  return 14;
}

function findMentionedPlaces(lower) {
  return places.filter((p) => {
    const name = p.name.toLowerCase();
    const firstWord = name.split(" ")[0];
    const gemName = p.hidden_gem_pair.name.toLowerCase();
    return (
      lower.includes(name) ||
      (firstWord.length >= 4 && lower.includes(firstWord)) ||
      lower.includes(gemName)
    );
  });
}

function toCard(p, month) {
  return {
    id: p.id,
    name: p.name,
    region: p.region,
    description: p.description,
    image: p.image,
    fee: p.entry_fee_usd,
    hours: p.estimated_hours,
    vibe: p.vibe_tags[0],
    inSeason: inSeason(p, month),
    bestMonthLabel: `${MONTHS[p.best_months[0] - 1]}–${MONTHS[p.best_months[p.best_months.length - 1] - 1]}`,
    gem: p.hidden_gem_pair.name,
    coords: p.coordinates,
  };
}

export async function askConcierge(q, context = {}) {
  const activeMonth = context.month || new Date().getMonth() + 1;
  const activeVibe = context.vibe || "Beaches";

  // 1) Try live Google Gemini backend proxy first
  try {
    const res = await fetch(AI_CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: q,
        month: activeMonth,
        vibe: activeVibe,
        history: context.history || [],
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.reply) {
        const cards = (data.placeIds || [])
          .map((id) => places.find((p) => p.id === Number(id)))
          .filter(Boolean)
          .map((p) => toCard(p, activeMonth));
        return {
          text: data.reply,
          cards,
          plan: data.plan || null,
          planLabel: data.planLabel || null,
          poweredBy: "gemini",
        };
      }
    }
  } catch {
    /* fallback smoothly to local smart engine */
  }

  await new Promise((r) => setTimeout(r, 420));
  const lower = q.toLowerCase().trim();
  const targetMonth = detectMonth(lower) || activeMonth;
  const detectedVibe = VIBE_MATCHERS.find((v) => v.re.test(lower))?.vibe || null;
  const detectedDays = detectDays(lower);
  const detectedBudget = detectBudget(lower);

  // 2) Specific destination lookup (e.g., "Ella", "Sigiriya", "Yala")
  const mentioned = findMentionedPlaces(lower);
  if (mentioned.length > 0 && !/plan|itinerary|days|trip/.test(lower)) {
    const p = mentioned[0];
    const good = inSeason(p, targetMonth);
    const feeText = p.entry_fee_usd
      ? `~$${p.entry_fee_usd} (LKR ${(p.entry_fee_usd * USD_TO_LKR).toLocaleString()})`
      : "Free entry";
    return {
      text: `**${p.name}** (${p.region}): ${p.description} Entry is ${feeText}, and you’ll want ~${p.estimated_hours} hrs. ${
        good
          ? `Great news — it’s **in season** for ${FULL_MONTHS[targetMonth - 1]}!`
          : `Heads up — it’s quieter/off-season in ${FULL_MONTHS[targetMonth - 1]}; best months are ${p.best_months.map((m) => MONTHS[m - 1]).join(", ")}.`
      } For fewer crowds, try its hidden gem: **${p.hidden_gem_pair.name}**.`,
      cards: [toCard(p, targetMonth)],
      plan: { vibe: p.vibe_tags[0], month: p.best_months[0], days: 7, budget: context.budget || "Mid-Range" },
      planLabel: `Plan a ${p.vibe_tags[0]} trip for ${MONTHS[p.best_months[0] - 1]}`,
    };
  }

  // 3) Smart natural-language trip builder (e.g. "plan a 5 day wildlife trip in July")
  if (
    /plan|itinerary|build|make a trip|suggest.*trip|trip.*plan/.test(lower) ||
    (detectedDays && (detectedVibe || detectMonth(lower)))
  ) {
    const planObj = {
      month: targetMonth,
      days: detectedDays || 7,
      vibe: detectedVibe || activeVibe,
      budget: detectedBudget || "Mid-Range",
    };
    const matches = places
      .filter((p) => inSeason(p, planObj.month) && p.vibe_tags.includes(planObj.vibe))
      .slice(0, 3);
    const fallback = matches.length ? matches : places.filter((p) => inSeason(p, planObj.month)).slice(0, 3);
    return {
      text: `I put together a **${planObj.days}-day ${planObj.vibe}** plan (${planObj.budget}) for **${FULL_MONTHS[planObj.month - 1]}**! Here are top highlights — tap the button below to load the full route & map onto your planner:`,
      cards: fallback.map((p) => toCard(p, planObj.month)),
      plan: planObj,
      planLabel: `Apply ${planObj.days}-day ${planObj.vibe} plan`,
    };
  }

  // 4) Hidden gems query
  if (/hidden|gem|secret|quiet|less crowd|offbeat|unexplored/.test(lower)) {
    const pool = places.filter((p) => inSeason(p, targetMonth));
    const picks = (pool.length ? pool : places).slice(0, 3);
    return {
      text: `Here are 3 amazing **hidden gem** alternatives shining in **${FULL_MONTHS[targetMonth - 1]}** (quieter than the famous spots!):`,
      cards: picks.map((p) => toCard(p, targetMonth)),
    };
  }

  // 5) Free / cheap places
  if (/free|no fee|cheap place|no ticket/.test(lower)) {
    const freeSpots = places.filter((p) => p.entry_fee_usd === 0 && inSeason(p, targetMonth)).slice(0, 3);
    const list = freeSpots.length ? freeSpots : places.filter((p) => p.entry_fee_usd === 0).slice(0, 3);
    return {
      text: `These top Sri Lanka destinations have **no entry fee** and are great around **${FULL_MONTHS[targetMonth - 1]}**:`,
      cards: list.map((p) => toCard(p, targetMonth)),
    };
  }

  // 6) Vibe / interest recommendation (e.g., "best beaches", "safari places", "koheda yanna honda")
  if (detectedVibe) {
    const seasonal = places.filter((p) => p.vibe_tags.includes(detectedVibe) && inSeason(p, targetMonth));
    const allVibe = places.filter((p) => p.vibe_tags.includes(detectedVibe));
    const chosen = (seasonal.length ? seasonal : allVibe).slice(0, 3);
    return {
      text: seasonal.length
        ? `For **${detectedVibe}** in **${FULL_MONTHS[targetMonth - 1]}**, these spots are in peak season right now:`
        : `Here are our top **${detectedVibe}** picks in Sri Lanka (tip: check their best months badge!):`,
      cards: chosen.map((p) => toCard(p, targetMonth)),
      plan: { month: targetMonth, vibe: detectedVibe, days: 7, budget: "Mid-Range" },
      planLabel: `Build a ${detectedVibe} itinerary`,
    };
  }

  // 7) Season / month / "where to go now" / Singlish "koheda yanna"
  if (/best|when|season|weather|month|side|where|koheda|yanna|places|recommend|suggest/.test(lower) || detectMonth(lower)) {
    const info = getMonsoonInfo(targetMonth);
    const top = places.filter((p) => inSeason(p, targetMonth)).slice(0, 3);
    return {
      text: `In **${FULL_MONTHS[targetMonth - 1]}** (${info.title}), head to the **${info.bestSide}**. ${info.summary} Typical temps: **${info.temp}**. Top picks right now:`,
      cards: top.map((p) => toCard(p, targetMonth)),
      plan: { month: targetMonth, vibe: activeVibe, days: 7, budget: "Mid-Range" },
      planLabel: `Plan for ${FULL_MONTHS[targetMonth - 1]}`,
    };
  }

  // 8) Greetings
  if (/^(hi|hello|hey|ayubowan|vanakkam|kohomada|hola)\b/.test(lower)) {
    return {
      text: `Ayubowan! 🌴 I can recommend places by vibe or month, tell you about **any of our 20 destinations & hidden gems**, or even build a full itinerary right from this chat. Try asking *"Best beaches"*, *"Tell me about Ella"*, or *"Plan a 5 day wildlife trip"*!`,
      cards: [],
    };
  }

  // 9) General FAQ KB
  const kbHit = KB.find(([r]) => r.test(lower));
  if (kbHit) {
    return { text: kbHit[1], cards: [] };
  }

  return {
    text: `I’m your CeylonAI assistant! You can ask me about **any Sri Lanka place** (Sigiriya, Ella, Mirissa, Yala, Jaffna…), **best places by month or vibe**, **hidden gems**, **trains, temples, food**, or say *"Plan a 5 day beach trip"* and I’ll build it for you!`,
    cards: [],
  };
}
