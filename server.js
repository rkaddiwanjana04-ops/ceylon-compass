import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Minimal .env loader (no external dotenv package needed)
const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

const PORT = Number(process.env.PORT || 8787);
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const places = JSON.parse(
  fs.readFileSync(path.join(__dirname, "src", "data", "places.json"), "utf8")
);

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const PLACES_SUMMARY = places
  .map(
    (p) =>
      `id:${p.id} | ${p.name} (${p.region}) | vibes:${p.vibe_tags.join(",")} | best_months:${p.best_months.join(",")} | fee:$${p.entry_fee_usd} | hours:${p.estimated_hours} | gem:${p.hidden_gem_pair.name} | ${p.description}`
  )
  .join("\n");

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

async function askGemini({ question, month, vibe, history = [] }) {
  const monthName = MONTHS[(Number(month) || 1) - 1] || "January";
  const systemInstruction = `You are CeylonAI, a warm, polite, customer-friendly Sri Lanka travel guide.

STRICT RULES — follow these carefully:
1. Answer ONLY what the user actually asked. Do NOT add unrelated topics, extra places they didn't ask about, or unrequested trip plans.
2. Explain the asked topic clearly, accurately, and warmly (3–6 helpful sentences with genuinely useful visitor details like what makes it special, best time of day, entry fee/hours, or a quick practical tip).
3. Reply in the EXACT same language/style the user used (Sinhala, Singlish, or English).
4. Include "placeIds" for EVERY place in the catalog directly relevant to the user's question (up to 6 cards! For example, if asked what to visit in Nuwara Eliya, include Nuwara Eliya plus Gregory Lake, Hakgala Botanical Garden, Horton Plains, Bomburu Ella Falls, Ambewela Farm, etc. — don't skip great nearby spots!). If asked about ONE specific landmark (e.g., Sigiriya), return only that [8]. If asked a general tip with no place (e.g., food/trains), return [].
5. Set "plan" to null and "planLabel" to null UNLESS the user explicitly asks to plan or build a trip/itinerary.

Current viewer context (use only when relevant to their question): Month ${monthName} (${month}), Vibe: ${vibe}.

Sri Lanka destination catalog:
${PLACES_SUMMARY}

Respond STRICTLY as valid JSON matching this schema (no markdown fences):
{
  "reply": "clear, warm, visitor-friendly answer directly addressing the question (**bold** key place names; mention other notable local spots in that town/district too so visitors get the full picture!)",
  "placeIds": [only directly relevant catalog ids, max 6],
  "plan": null or { "month": 1-12, "days": 3|5|7|10|14, "vibe": "Beaches"|"Culture"|"Wildlife"|"Adventure"|"Hill Country", "budget": "Backpacker"|"Mid-Range"|"Luxury" },
  "planLabel": "short button label or null"
}`;

  const cleanHistory = history
    .slice(-8)
    .filter((m) => m && typeof m.t === "string" && m.t.trim());
  while (cleanHistory.length && !cleanHistory[0].me) {
    cleanHistory.shift();
  }

  const contents = [
    ...cleanHistory.map((m) => ({
      role: m.me ? "user" : "model",
      parts: [{ text: String(m.t) }],
    })),
    { role: "user", parts: [{ text: String(question || "") }] },
  ];

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
  const resp = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": GEMINI_API_KEY,
    },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: {
        temperature: 0.7,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Gemini API ${resp.status}: ${errText.slice(0, 200)}`);
  }

  const data = await resp.json();
  const rawText = (data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}")
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  let parsed = {};
  try {
    parsed = JSON.parse(rawText);
  } catch {
    parsed = { reply: rawText || "Ayubowan! Ask me anything about Sri Lanka." };
  }

  return {
    reply: parsed.reply || "Ayubowan! Ask me anything about Sri Lanka.",
    placeIds: Array.isArray(parsed.placeIds) ? parsed.placeIds.slice(0, 6) : [],
    plan: parsed.plan || null,
    planLabel: parsed.planLabel || null,
    poweredBy: "gemini",
  };
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    return sendJson(res, 200, { ok: true });
  }

  if (req.url === "/api/health" && req.method === "GET") {
    return sendJson(res, 200, {
      ok: true,
      mode: GEMINI_API_KEY ? "gemini" : "local",
      model: GEMINI_API_KEY ? GEMINI_MODEL : null,
    });
  }

  if (req.url === "/api/chat" && req.method === "POST") {
    try {
      const body = await readBody(req);
      if (!GEMINI_API_KEY) {
        return sendJson(res, 503, {
          error: "GEMINI_API_KEY is not configured in .env yet.",
          mode: "local",
        });
      }
      const result = await askGemini(body);
      return sendJson(res, 200, result);
    } catch (err) {
      console.error("[CeylonAI Server]", err.message);
      return sendJson(res, 500, { error: err.message });
    }
  }

  return sendJson(res, 404, { error: "Not found" });
});

server.listen(PORT, () => {
  console.log(
    `CeylonAI API server running on http://localhost:${PORT} (${
      GEMINI_API_KEY ? `Gemini LIVE: ${GEMINI_MODEL}` : "No GEMINI_API_KEY found — add it to .env"
    })`
  );
});
