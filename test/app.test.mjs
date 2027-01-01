import test from "node:test"; import assert from "node:assert/strict";
import fs from "node:fs"; import { DatabaseSync } from "node:sqlite";
import app from "../src/index.js";
const sql = new DatabaseSync(":memory:");
for (const f of fs.readdirSync("migrations").sort()) sql.exec(fs.readFileSync("migrations/" + f, "utf8"));
const stmt = (q, b = []) => ({ bind: (...x) => stmt(q, x), run: async () => sql.prepare(q).run(...b),
  first: async () => sql.prepare(q).get(...b) ?? null, all: async () => ({ results: sql.prepare(q).all(...b) }) });
const env = { ADMIN_PASSWORD: "motdepasse-test-123", INGEST_KEY: "cle-ingestion-test-123",
  DB: { prepare: stmt, batch: async l => { for (const s of l) await s.run(); } },
  AI: { run: async () => { throw new Error("hors ligne"); } } };
console.error = () => {};
let cookie = "";
const call = async (path, body, h = {}) => {
  const r = await app.fetch(new Request("https://x.test" + path, { method: "POST", body: JSON.stringify(body),
    headers: { "content-type": "application/json", origin: "https://x.test", cookie, ...h } }), env);
  return { s: r.status, d: await r.json(), r };
};
const bot = (p, b) => call(p, b, { authorization: "Bearer " + env.INGEST_KEY });
const doc = (id, run, text = "infusion de gingembre") => bot("/ingest", { id, run, title: id, path: "/t", text, v: "1" });
const count = () => sql.prepare("SELECT COUNT(*) n FROM docs").get().n;

test("ingestion et statut réel", async () => {
  assert.equal((await call("/ingest", {})).s, 401);
  assert.equal((await doc("a", "r1")).d.status, "indexé");
  assert.equal((await doc("vide", "r1", "  ")).d.status, "sans texte");
});
test("détection des changements", async () => {
  const { d } = await bot("/seen", { run: "r1", files: [{ id: "a", v: "1" }, { id: "vide", v: "2" }, { id: "z", v: "1" }] });
  assert.deepEqual(d.need, ["vide", "z"]);
});
test("purge : partielle refusée, totale confirmée deux fois", async () => {
  assert.equal((await bot("/prune", { run: "r2" })).s, 409);
  assert.equal((await bot("/prune", { run: "r2", complete: true })).d.pending, 2);
  assert.equal((await bot("/prune", { run: "r2", complete: true })).d.removed, 0);
  assert.equal(count(), 2);
  assert.equal((await bot("/prune", { run: "r3", complete: true })).d.removed, 2);
  assert.equal(count(), 0);
});
test("CSRF, session, déconnexion, limite", async () => {
  const pw = { password: env.ADMIN_PASSWORD };
  assert.equal((await call("/login", pw, { origin: "https://mal.test" })).s, 403);
  const ok = await call("/login", pw); cookie = ok.r.headers.get("set-cookie").split(";")[0];
  await doc("b", "r4");
  assert.equal((await call("/ask", { q: "gingembre" })).d.sources[0].title, "b");
  assert.equal((await call("/ask", { q: '" OR * NEAR(' })).s, 200);
  await call("/items/save", { type: "tache", title: "Appeler" });
  const [t] = (await call("/items/list", { type: "tache" })).d.items; assert.equal(t.title, "Appeler");
  await call("/items/delete", { type: "tache", id: t.id });
  assert.equal((await call("/items/list", { type: "tache" })).d.items.length, 0);
  assert.equal((await call("/dashboard", {})).s, 200);
  await call("/logout", {});
  assert.equal((await call("/library", {})).s, 401);
  for (let i = 0; i < 5; i++) await call("/login", { password: "x" });
  assert.equal((await call("/login", pw)).s, 429);
});
