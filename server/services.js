// server/aiService.js
import { answerQuestion } from "../src/core.js";
import { money } from "../src/core.js";
function createOpenAIProvider({ apiKey = process.env.OPENAI_API_KEY, model = process.env.OPENAI_MODEL || "gpt-4.1-mini", fetchImpl = fetch } = {}) {
  return {
    async recommend({ question, properties }) {
      if (!apiKey) throw new Error("AI provider is not configured.");
      if (!question?.trim() || !properties.length) return [];
      const listings = properties.map((p) => ({
        id: p.id,
        name: p.name,
        type: p.type,
        city: p.city,
        area: p.area,
        college: p.college,
        price: p.price,
        distance: p.distance,
        amenities: p.amenities,
        rating: p.rating
      }));
      const response = await fetchImpl("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
        body: JSON.stringify({
          model,
          store: false,
          instructions: "Rank only the supplied student accommodation listings for the question. Return matching listing IDs only. Return an empty list if none match.",
          input: JSON.stringify({ question, listings }),
          text: { format: { type: "json_schema", name: "listing_selection", strict: true, schema: {
            type: "object",
            properties: { ids: { type: "array", items: { type: "string" } } },
            required: ["ids"],
            additionalProperties: false
          } } }
        }),
        signal: AbortSignal.timeout(3e4)
      });
      if (!response.ok) throw new Error("AI provider request failed (" + response.status + ").");
      const body = await response.json();
      const text = (body.output || []).flatMap((item) => item.content || []).find((item) => item.type === "output_text")?.text;
      const ids = JSON.parse(text || "{}").ids;
      if (!Array.isArray(ids)) throw new Error("AI provider returned an invalid response.");
      const allowed = new Set(properties.map((p) => p.id));
      return [...new Set(ids.filter((id) => allowed.has(id)))].slice(0, 3);
    }
  };
}
async function recommendWithProvider({ question, properties, profile = {}, compare = [] }, provider) {
  if (!provider) return answerQuestion(question, { properties, profile, compare });
  const ids = await provider.recommend({ question, properties });
  const matches = ids.map((id) => properties.find((p) => p.id === id)).filter(Boolean);
  return matches.length ? {
    text: "Matching listings from the current catalogue.",
    actions: matches.map((p) => ({ label: p.name + " \xB7 " + money(p.price) + "/mo", to: "/property/" + p.id }))
  } : { text: "No matching listings were found." };
}

// server/matchingApi.js
function createMatchingApi(apiKey, model) {
  const provider = apiKey ? createOpenAIProvider({ apiKey, model: model || void 0 }) : null;
  return (req, res, next) => {
    if (req.url?.split("?")[0] !== "/api/property-matches") return next();
    const reply = (status, body2) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(body2));
    };
    if (req.method === "GET") return reply(200, { configured: Boolean(provider) });
    if (req.method !== "POST") return reply(405, { error: "Method not supported." });
    if (!provider) return reply(503, { error: "AI matching is not configured." });
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 2e5) req.destroy();
    });
    req.on("end", async () => {
      try {
        const { question, properties } = JSON.parse(body);
        if (typeof question !== "string" || !Array.isArray(properties) || properties.length > 200) return reply(400, { error: "Invalid request." });
        const ids = await provider.recommend({ question, properties });
        reply(200, { ids });
      } catch {
        reply(502, { error: "AI matching is unavailable. Try local matching." });
      }
    });
  };
}

// server/sharedData.js
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { initialProperties } from "../src/core.js";
var collections = /* @__PURE__ */ new Set(["properties", "bookings", "messages", "enquiries", "activity"]);
function createSharedDataApi(filename = process.env.STAYFINDER_DB || "data/stayfinder.sqlite") {
  if (filename !== ":memory:") mkdirSync(dirname(resolve(filename)), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec("CREATE TABLE IF NOT EXISTS collections (name TEXT PRIMARY KEY, revision INTEGER NOT NULL, items TEXT NOT NULL)");
  const seed = db.prepare("INSERT OR IGNORE INTO collections VALUES (?, 0, ?)");
  for (const name of collections) seed.run(name, JSON.stringify(name === "properties" ? initialProperties : []));
  const read = db.prepare("SELECT revision, items FROM collections WHERE name = ?");
  const write = db.prepare("UPDATE collections SET revision = revision + 1, items = ? WHERE name = ? AND revision = ?");
  function snapshot(name) {
    const row = read.get(name);
    return { revision: row.revision, items: JSON.parse(row.items) };
  }
  function middleware(req, res, next) {
    const path = new URL(req.url, "http://localhost").pathname;
    if (!path.startsWith("/api/shared/")) return next();
    const name = path.slice("/api/shared/".length);
    const reply = (status, body2) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(body2));
    };
    if (!collections.has(name)) return reply(404, { error: "Unknown collection." });
    if (req.method === "GET") return reply(200, snapshot(name));
    if (req.method !== "PUT") return reply(405, { error: "Method not supported." });
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 2e6) req.destroy();
    });
    req.on("end", () => {
      try {
        const { revision, items } = JSON.parse(body);
        if (!Number.isSafeInteger(revision) || !Array.isArray(items) || items.length > 2e3 || items.some((item) => !item || !["string", "number"].includes(typeof item.id))) return reply(400, { error: "Invalid collection." });
        const result = write.run(JSON.stringify(items), name, revision);
        if (!result.changes) return reply(409, snapshot(name));
        reply(200, snapshot(name));
      } catch {
        reply(400, { error: "Invalid request." });
      }
    });
  }
  return { middleware, close: () => db.close() };
}
export {
  createMatchingApi,
  createOpenAIProvider,
  createSharedDataApi,
  recommendWithProvider
};
