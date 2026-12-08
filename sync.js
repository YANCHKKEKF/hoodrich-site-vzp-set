/*
 * VZP Stats sync adapter.
 *
 * IMPORTANT:
 * This adapter deliberately does not guess VZP's private API endpoints or scrape
 * undocumented endpoints. Configure VZP_API_URL only after confirming an official/
 * permitted JSON endpoint or obtaining permission from the data provider.
 */
const fs = require("node:fs");
const path = require("node:path");

const OUT = path.join(__dirname, "data", "stats.json");
const API_URL = process.env.VZP_API_URL;
const API_TOKEN = process.env.VZP_API_TOKEN;
const FAMILY = process.env.FAMILY_SLUG || "SPORTlK";
const SERVER = process.env.GAME_SERVER || "chiliad";

async function main() {
  if (!API_URL) {
    console.error("VZP_API_URL is not configured. See README.md; no undocumented endpoint will be guessed.");
    process.exitCode = 2;
    return;
  }
  const headers = { "Accept": "application/json", "User-Agent": "HOODRICH-family-dashboard/1.0" };
  if (API_TOKEN) headers.Authorization = `Bearer ${API_TOKEN}`;
  const url = new URL(API_URL);
  url.searchParams.set("server", SERVER);
  url.searchParams.set("family", FAMILY);
  const response = await fetch(url, {headers, signal: AbortSignal.timeout(15000)});
  if (!response.ok) throw new Error(`VZP endpoint returned HTTP ${response.status}`);
  const raw = await response.json();

  // Map the provider's documented response into the stable HOODRICH schema.
  // Adjust this mapping to match the actual API response after provider confirmation.
  const stats = {
    family: FAMILY,
    server: SERVER,
    source: "VZP Stats",
    sourceUrl: `https://vzpstats.com/f/${SERVER}/${encodeURIComponent(FAMILY)}`,
    updatedAt: new Date().toISOString(),
    syncStatus: "connected",
    message: "Данные получены из настроенного источника.",
    metrics: raw.metrics || {},
    players: Array.isArray(raw.players) ? raw.players : [],
    battles: Array.isArray(raw.battles) ? raw.battles : [],
    history: Array.isArray(raw.history) ? raw.history : []
  };
  fs.mkdirSync(path.dirname(OUT), {recursive:true});
  fs.writeFileSync(OUT, JSON.stringify(stats,null,2));
  console.log(`Synced ${FAMILY}: ${stats.players.length} players, ${stats.battles.length} battles`);
}
main().catch(err => { console.error("Sync failed:", err.message); process.exitCode = 1; });