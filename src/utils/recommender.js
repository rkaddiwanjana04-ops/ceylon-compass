import places from "../data/places.json";

export const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
export const FULL_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
export const VIBES = ["Beaches", "Culture", "Wildlife", "Adventure", "Hill Country"];
export const USD_TO_LKR = 300;

export const inSeason = (p, m) => p.best_months.includes(m);

const km = (a, b) => {
  const r = Math.PI / 180;
  const x = (b[1] - a[1]) * r * Math.cos(((a[0] + b[0]) * r) / 2);
  const y = (b[0] - a[0]) * r;
  return Math.hypot(x, y) * 6371;
};

export const driveKm = (a, b) => Math.round(km(a, b) * 1.35);
export const driveHours = (a, b) => ((km(a, b) * 1.35) / 35).toFixed(1);

export function getMonsoonInfo(month) {
  if ([12, 1, 2, 3, 4].includes(month)) {
    return {
      title: "Northeast (Maha) Retreat",
      bestSide: "South & West Coast + Hill Country",
      summary:
        "Calm turquoise seas from Bentota to Mirissa, sunny mornings across the Cultural Triangle, and crisp views in Ella.",
      badge: "Peak Sun: South & West",
      accent: "from-gold to-amber-500",
      temp: "28–31°C",
      sea: "Calm & Swimmable",
    };
  }
  if ([5, 6, 7, 8, 9].includes(month)) {
    return {
      title: "Southwest (Yala) Season",
      bestSide: "East Coast & Cultural Triangle",
      summary:
        "Golden dry weather along Trincomalee, Pasikudah & Arugam Bay, prime elephant gathering at Minneriya, and clear northern skies.",
      badge: "Peak Sun: East Coast",
      accent: "from-lagoon to-cyan-500",
      temp: "29–33°C",
      sea: "Glass-calm East Bays",
    };
  }
  return {
    title: "Inter-Monsoon Transition",
    bestSide: "Cultural Triangle & Flexible Coastal Stops",
    summary:
      "Bright sunny mornings with dramatic late-afternoon tropical showers. Great for lush photography, fewer crowds, and shoulder-season rates.",
    badge: "Shoulder Season · Lush & Quiet",
    accent: "from-emerald-500 to-teal-500",
    temp: "27–30°C",
    sea: "Variable · Check Daily",
  };
}

export function buildTrip({ month, days, vibe }) {
  const pool = places.filter((p) => inSeason(p, month));
  const usable = pool.length >= 3 ? pool : places;
  const score = (p) => (p.vibe_tags.includes(vibe) ? 100 : 0) + (inSeason(p, month) ? 40 : 0);
  const count = Math.min(usable.length, Math.max(2, Math.ceil(days / 1.7)));
  const picked = [];
  while (picked.length < count) {
    const next = usable
      .filter((p) => !picked.includes(p))
      .map((p) => ({
        p,
        s:
          score(p) -
          (picked.length ? Math.min(...picked.map((q) => km(p.coordinates, q.coordinates))) : 0) / 2,
      }))
      .sort((a, b) => b.s - a.s)[0];
    picked.push(next.p);
  }
  picked.sort((a, b) => a.id - b.id);
  return Array.from({ length: days }, (_, d) => {
    const i = Math.floor((d * picked.length) / days);
    return {
      day: d + 1,
      place: picked[i],
      repeat: d > 0 && Math.floor(((d - 1) * picked.length) / days) === i,
    };
  });
}

export function getPackingList(month, vibe) {
  const base = [
    { id: "cotton", label: "Breathable cotton & linen outfits", tag: "Essential" },
    { id: "sunscreen", label: "Reef-safe SPF 50 sunscreen & sunglasses", tag: "Sun" },
    { id: "repellent", label: "Mosquito repellent (DEET / citronella)", tag: "Health" },
    { id: "adapter", label: "Type G / D universal travel adapter", tag: "Tech" },
    { id: "temple", label: "Modest shawl & long pants for temples", tag: "Culture" },
    { id: "shoes", label: "Easy slip-on sandals + trail shoes", tag: "Footwear" },
  ];
  if ([10, 11].includes(month)) {
    base.push({ id: "rain", label: "Compact packable rain jacket & dry bag", tag: "Monsoon" });
  } else {
    base.push({ id: "bottle", label: "Insulated reusable water bottle", tag: "Eco" });
  }
  if (vibe === "Beaches") {
    base.push({ id: "swim", label: "Quick-dry swimwear & microfiber towel", tag: "Beach" });
  } else if (vibe === "Hill Country" || vibe === "Adventure") {
    base.push({ id: "layer", label: "Warm fleece layer for Ella & Nuwara Eliya", tag: "Highlands" });
  } else if (vibe === "Wildlife") {
    base.push({ id: "binoc", label: "Neutral safari colors & binoculars", tag: "Safari" });
  } else if (vibe === "Culture") {
    base.push({ id: "socks", label: "Socks for hot stone temple courtyards", tag: "Temple" });
  }
  return base;
}

export const VIBE_GRADIENTS = {
  Beaches: "from-cyan-600 via-teal-600 to-emerald-800",
  Culture: "from-amber-600 via-orange-700 to-stone-900",
  Wildlife: "from-emerald-700 via-green-800 to-amber-900",
  Adventure: "from-rose-600 via-amber-600 to-emerald-900",
  "Hill Country": "from-emerald-600 via-teal-700 to-slate-900",
};
