import test from "node:test"; import assert from "node:assert/strict";
import fs from "node:fs"; import { DatabaseSync } from "node:sqlite";
import app from "../src/index.js";
const sql = new DatabaseSync(":memory:");
for (const f of fs.readdirSync("migrations").sort()) sql.exec(fs.readFileSync("migrations/" + f, "utf8"));
const stmt = (q, b = []) => ({ bind: (...x) => stmt(q, x), run: async () => sql.prepare(q).run(...b),
  first: async () => sql.prepare(q).get(...b) ?? null, all: async () => ({ results: sql.prepare(q).all(...b) }) });
const env = { ADMIN_PASSWORD: "motdepasse-test-123", INGEST_KEY: "cle-ingestion-test-123",
  DB: { prepare: stmt, batch: async l => { for (const s of l) await s.run(); } },
  AI: { run: async (m, a) => { if (!ai) throw new Error("hors ligne"); return a.text ? { data: a.text.map(t => /gingembre|digestion|estomac/.test(t) ? [1, 0] : [0, 1]) } : { response: reply }; } } };
let ai = false, reply = "Oui [1]";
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
  assert.equal((await bot("/prune", { run: "r2", complete: true, count: 0 })).d.pending, 2);
  assert.equal((await bot("/prune", { run: "r2", complete: true, count: 0 })).d.removed, 0);
  assert.equal(count(), 2);
  assert.equal((await bot("/prune", { run: "r3", complete: true, count: 0 })).d.removed, 2);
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
test("échec d'extraction : contenu conservé, inventaire vérifié", async () => {
  await doc("k", "r5");
  const r = await bot("/ingest", { id: "k", run: "r6", title: "k", path: "/t", text: "", fail: true });
  assert.match(r.d.status, /conservée/);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM chunks WHERE doc_id='k'").get().n, 1);
  assert.equal((await bot("/prune", { run: "r6", complete: true, count: 9 })).s, 409);
  await bot("/reindex", {});
  assert.deepEqual((await bot("/seen", { run: "r7", files: [{ id: "k", v: "1" }] })).d.need, ["k"]);
});
test("hybride, citations, historique, relations, rapports", async () => {
  sql.exec("DELETE FROM limits"); ai = true;
  cookie = (await call("/login", { password: env.ADMIN_PASSWORD })).r.headers.get("set-cookie").split(";")[0];
  await doc("h", "r8");
  const a = (await call("/ask", { q: "estomac" })).d;
  assert.equal(a.mode, "hybride"); assert.equal(a.sources[0].title, "h");
  reply = "Invention [9]";
  const b = (await call("/ask", { q: "et ensuite", conv: a.conv })).d;
  assert.match(b.answer, /écartée/); assert.equal(b.conv, a.conv);
  assert.equal((await call("/conv/get", { id: a.conv })).d.items.length, 4);
  await call("/conv/delete", { id: a.conv });
  assert.ok(!(await call("/conv/list", {})).d.items.some(x => x.id === a.conv));
  const save = x => call("/items/save", x), id = async type => (await call("/items/list", { type })).d.items[0].id;
  await save({ type: "client", title: "C" }); const c = await id("client");
  assert.equal((await save({ type: "tache", title: "T", parent: c })).s, 400);
  await save({ type: "projet", title: "P", parent: c });
  assert.equal((await call("/items/delete", { type: "client", id: c })).s, 409);
  await save({ type: "tache", title: "T", date: "2020-01-05", parent: await id("projet") });
  assert.equal((await call("/calendar", { month: "2020-01" })).d.items.length, 1);
  const rep = (await call("/report", {})).d;
  assert.equal(rep.late.length, 1); assert.equal(rep.clients[0].n, 1);
});
