import test from "node:test"; import assert from "node:assert/strict";
import fs from "node:fs"; import vm from "node:vm";
const MimeType = { GOOGLE_DOCS: "gdoc", GOOGLE_SLIDES: "gslides", GOOGLE_SHEETS: "gsheet" };
const sent = [], targets = [], props = new Map();
const g = vm.createContext({ console: { log() {} }, MimeType,
  Drive: { Files: { copy: r => (targets.push(r.mimeType), { id: "c" }) } }, DriveApp: { getFileById: () => ({ setTrashed() {} }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props.get(k) ?? null, setProperty: (k, v) => props.set(k, v), deleteProperty: k => props.delete(k) }) } });
vm.runInContext(fs.readFileSync("apps-script/Code.gs", "utf8"), g);
g.lireDoc = g.lireSlides = g.lireSheets = () => "texte"; g.appeler = (r, c) => (sent.push(c), {});
const file = type => ({ getId: () => "f", getName: () => "n", getMimeType: () => type, getSize: () => 10 });
test("routage des conversions (services Google simulés)", () => {
  for (const t of ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "application/vnd.openxmlformats-officedocument.presentationml.presentation", "image/png"]) g.extraire(file(t));
  assert.deepEqual(targets, ["gdoc", "gdoc", "gsheet", "gslides", "gdoc"]);
});
test("erreur d'extraction signalée, jamais un contenu vide", () => {
  g.lireDoc = () => { throw new Error("quota"); };
  const etat = { run: "r", erreurs: 0 };
  g.traiter(etat, file("application/pdf"), "", "1");
  assert.equal(sent.at(-1).fail, true); assert.equal(etat.erreurs, 1);
});
