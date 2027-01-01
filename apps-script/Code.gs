// Lit le dossier Drive et envoie le texte à RDS-DRIVE. Les originaux ne sont pas modifiés.
// Service à ajouter : « Drive API » (v3). Propriétés du script : SITE_URL, INGEST_KEY.
const ROOT = '1KCqdSkr5e90JcsroxHB2cXRMQqkMDztK';
const EXCLUS = ['11ixjqBZb12AZuSSP8ZnaU55gdSqQiLdp']; // ID des dossiers et fichiers jamais indexés (Doc perso)
const MAX_OCTETS = 30 * 1024 * 1024;

function indexer() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  const debut = Date.now(), p = PropertiesService.getScriptProperties();
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'indexer').forEach(t => ScriptApp.deleteTrigger(t));
  const secours = ScriptApp.newTrigger('indexer').timeBased().after(420000).create();
  const etat = lireEtat(p) || { run: Utilities.getUuid(), file: [[ROOT, '']], erreurs: 0, total: 0 };
  let fini = false;
  try {
    while (etat.file.length && Date.now() - debut < 240000) {
      const [id, chemin] = etat.file[0];
      if (!dossier(etat, DriveApp.getFolderById(id), chemin, debut)) break;
      etat.file.shift();
      sauverEtat(p, etat);
    }
    if (!etat.file.length) {
      effacerEtat(p);
      if (!etat.erreurs) appeler('/prune', { run: etat.run, complete: true, count: etat.total });
      effacerEtat(p);
      fini = true;
    }
  } catch (e) { console.log('Passage interrompu, aucune purge : ' + e.message); }
  ScriptApp.deleteTrigger(secours);
  if (fini) ScriptApp.newTrigger('indexer').timeBased().everyHours(6).create();
  else ScriptApp.newTrigger('indexer').timeBased().after(60000).create();
  lock.releaseLock();
}

function dossier(etat, d, chemin, debut) {
  if (d.isTrashed()) throw new Error('dossier à la corbeille');
  const liste = [], it = d.getFiles();
  while (it.hasNext()) {
    const f = it.next();
    if (!EXCLUS.includes(f.getId()) && !f.isTrashed()) liste.push(f);
  }
  const version = f => [f.getLastUpdated().getTime(), chemin, f.getName()].join('|');
  for (let i = 0; i < liste.length; i += 50) {
    const lot = liste.slice(i, i + 50);
    const need = appeler('/seen', { run: etat.run, files: lot.map(f => ({ id: f.getId(), v: version(f) })) }).need;
    for (const f of lot.filter(f => need.includes(f.getId()))) {
      if (Date.now() - debut > 240000) return false;
      traiter(etat, f, chemin, version(f));
    }
  }
  const sous = d.getFolders();
  const enfants = [];
  while (sous.hasNext()) {
    const s = sous.next();
    if (!EXCLUS.includes(s.getId())) enfants.push([s.getId(), chemin + '/' + s.getName()]);
  }
  etat.file.push(...enfants);
  etat.total += liste.length;
  return true;
}

function traiter(etat, f, chemin, v) {
  const p = PropertiesService.getScriptProperties(), id = f.getId();
  const doc = { run: etat.run, id: id, title: f.getName(), path: chemin, text: '', v: v };
  const echec = motif => { doc.fail = true; doc.status = motif; etat.erreurs++; };
  if (p.getProperty('EN_COURS') === id) echec('traitement trop long');
  else if (f.getSize() > MAX_OCTETS) echec('trop volumineux');
  else {
    p.setProperty('EN_COURS', id);
    try {
      const texte = extraire(f);
      if (texte === null) doc.status = 'format non pris en charge';
      else if (!texte.trim() && !f.getMimeType().startsWith('text/')) echec('aucun texte extrait');
      else { doc.text = texte.slice(0, 600000); doc.truncated = texte.length > 600000; doc.status = 'sans texte'; }
    } catch (e) {
      console.log('Extraction : ' + f.getName() + ' : ' + e.message);
      echec("erreur d'extraction");
    }
  }
  try { appeler('/ingest', doc); }
  catch (e) { etat.erreurs++; console.log('Transmission : ' + e.message); }
  p.deleteProperty('EN_COURS');
}

function extraire(f) {
  const type = f.getMimeType();
  if (type.startsWith('text/')) return f.getBlob().getDataAsString();
  if (type === MimeType.GOOGLE_DOCS) return lireDoc(f.getId());
  if (type === MimeType.GOOGLE_SLIDES) return lireSlides(f.getId());
  if (type === MimeType.GOOGLE_SHEETS) return lireSheets(f.getId());
  let cible, lire;
  if (/presentation|powerpoint/.test(type)) { cible = MimeType.GOOGLE_SLIDES; lire = lireSlides; }
  else if (/spreadsheet|ms-excel/.test(type)) { cible = MimeType.GOOGLE_SHEETS; lire = lireSheets; }
  else if (/wordprocessing|msword|pdf|rtf|opendocument\.text|^image\//.test(type)) { cible = MimeType.GOOGLE_DOCS; lire = lireDoc; }
  else return null;
  const copie = Drive.Files.copy({ name: 'tmp_rds', mimeType: cible, parents: ['root'] }, f.getId());
  try { return lire(copie.id); }
  finally { DriveApp.getFileById(copie.id).setTrashed(true); }
}

function lireDoc(id) {
  const out = [];
  const voir = tabs => tabs.forEach(t => {
    const d = t.asDocumentTab();
    [d.getHeader(), d.getBody(), d.getFooter()].forEach(x => { if (x) out.push(x.getText()); });
    d.getFootnotes().forEach(n => { const c = n.getFootnoteContents(); if (c) out.push(c.getText()); });
    voir(t.getChildTabs());
  });
  voir(DocumentApp.openById(id).getTabs());
  return out.join('\n').trim();
}
function lireSlides(id) {
  const out = [];
  const voir = e => {
    const t = String(e.getPageElementType());
    if (t === 'SHAPE') out.push(e.asShape().getText().asString());
    else if (t === 'GROUP') e.asGroup().getChildren().forEach(voir);
    else if (t === 'TABLE') {
      const tab = e.asTable();
      for (let r = 0; r < tab.getNumRows(); r++)
        for (let c = 0; c < tab.getRow(r).getNumCells(); c++) out.push(tab.getCell(r, c).getText().asString());
    }
  };
  SlidesApp.openById(id).getSlides().forEach(s => {
    s.getPageElements().forEach(voir);
    const n = s.getNotesPage().getSpeakerNotesShape();
    if (n) out.push(n.getText().asString());
  });
  return out.join('\n').trim();
}
function lireSheets(id) {
  return SpreadsheetApp.openById(id).getSheets().map(s => {
    const lignes = s.getDataRange().getDisplayValues().filter(l => l.some(String));
    return lignes.length ? '# ' + s.getName() + '\n' + lignes.map(l => l.join(' | ')).join('\n') : '';
  }).join('\n').trim();
}
function appeler(route, corps) {
  const p = PropertiesService.getScriptProperties();
  const r = JSON.parse(UrlFetchApp.fetch(p.getProperty('SITE_URL').replace(/\/$/, '') + route, {
    method: 'post', contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + p.getProperty('INGEST_KEY') },
    payload: JSON.stringify(corps)
  }).getContentText());
  if (r.error) throw new Error(r.error);
  return r;
}
function reindexer() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) throw new Error('Indexation en cours, réessayez.');
  try {
    appeler('/reindex', {});
    effacerEtat(PropertiesService.getScriptProperties());
  } finally { lock.releaseLock(); }
  indexer();
}
function lireEtat(p) {
  let s = '';
  for (let i = 0; p.getProperty('ETAT_' + i) !== null; i++) s += p.getProperty('ETAT_' + i);
  return s ? JSON.parse(s) : null;
}
function effacerEtat(p) {
  p.getKeys().filter(k => k.startsWith('ETAT_') || k.startsWith('f_')).forEach(k => p.deleteProperty(k));
}
function sauverEtat(p, etat) {
  const s = JSON.stringify(etat);
  effacerEtat(p);
  for (let i = 0; i * 4000 < s.length; i++) p.setProperty('ETAT_' + i, s.slice(i * 4000, (i + 1) * 4000));
}
