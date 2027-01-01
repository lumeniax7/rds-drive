export default `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RDS-DRIVE</title><style>
:root{color-scheme:light dark;--bg:#f5f6fb;--fg:#161a2e;--card:#fff;--a:#3b3fd8}
@media(prefers-color-scheme:dark){:root{--bg:#0f1420;--fg:#eef0fa;--card:#1a2133;--a:#8b8ff5}}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 system-ui,sans-serif}main{max-width:720px;margin:auto;padding:24px 16px}
h1{color:var(--a);margin:0}input,button,select,textarea{font:inherit;padding:12px;border-radius:8px;border:1px solid var(--a);width:100%;box-sizing:border-box;margin-top:10px;background:var(--card);color:var(--fg)}
button{background:var(--a);color:var(--bg);font-weight:600}article{background:var(--card);padding:14px;border-radius:8px;margin-top:14px;white-space:pre-wrap;overflow-wrap:anywhere}a{color:var(--a)}small{display:block;opacity:.75}
</style></head><body><main><h1>RDS-DRIVE</h1><p>Recherche dans vos documents. Rising Digital Solutions, Agbelouvé.</p>
<form id="l"><input id="p" type="password" placeholder="Mot de passe" autocomplete="current-password" required><button>Se connecter</button></form>
<div id="app" hidden><form id="f"><input id="q" placeholder="Sujet, recette ou nom de fichier" required><button>Rechercher</button></form><button id="dash">Tableau de bord</button><select id="mod"><option value="">Modules (saisie manuelle)</option><option>contact</option><option>client</option><option>prospect</option><option>projet</option><option>tache</option><option>evenement</option><option>publication</option><option>creation</option><option>memoire</option></select><button id="lib">Bibliothèque</button><button id="jour">Journal</button><button id="out">Se déconnecter</button></div><div id="r" aria-live="polite"></div></main>
<script>
const el=(t,x)=>{const e=document.createElement(t);e.textContent=x;return e};
const show=(...n)=>r.replaceChildren(...n),msg=t=>show(el('article',t));
const auth=ok=>{app.hidden=!ok;l.hidden=ok};
async function api(u,b={}){const res=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).catch(()=>null);
if(!res){msg('Connexion impossible. Réessayez.');return}const d=await res.json();if(!res.ok){if(res.status===401)auth(false);msg(d.error);return}return d}
l.onsubmit=async e=>{e.preventDefault();if(await api('/login',{password:p.value})){p.value='';auth(true);show()}};
out.onclick=async()=>{if(await api('/logout')){auth(false);show()}};
f.onsubmit=async e=>{e.preventDefault();msg('Recherche en cours…');const d=await api('/ask',{q:q.value});if(!d)return;
show(el('article',d.answer),...d.sources.map(s=>{const a=el('article',''),k=el('a','['+s.n+'] '+s.title);k.href=s.url;k.target='_blank';k.rel='noopener';a.append(k,el('small',s.path),el('small',s.extract));return a}))};
async function library(o){const d=await api('/library',{offset:o});if(!d)return;const n=d.items.map(i=>{const a=el('article',i.title);a.append(el('small',i.path+' : '+i.status));return a});
if(d.items.length===100){const b=el('button','Page suivante');b.onclick=()=>library(o+100);n.push(b)}show(...(n.length?n:[el('article','Aucun document indexé. Lancez le script Google.')]))}
lib.onclick=()=>library(0);
jour.onclick=async()=>{const d=await api('/journal');if(d)show(...d.items.map(i=>el('article',new Date(i.at).toLocaleString('fr-FR')+' : '+i.event)))};
dash.onclick=async()=>{const d=await api('/dashboard');if(!d)return;const c=(t,a)=>el('article',t+'\\n'+(a.map(x=>x.k+' : '+x.n).join('\\n')||'Aucune donnée'));show(c('Documents',d.documents),c('Modules',d.modules))};
async function items(type,o=0){const d=await api('/items/list',{type,offset:o});if(!d)return;
const form=(i={})=>{const x=el('form',''),field=(n,h,tag='input')=>{const e=document.createElement(tag);e.placeholder=h;e.value=i[n]||'';x.append(e);return e};
const t=field('title','Titre'),de=field('detail','Détails','textarea'),da=field('date','Date'),st=field('status','Statut');t.required=true;da.type='date';
x.append(el('button',i.id?'Modifier':'Ajouter'));x.onsubmit=async e=>{e.preventDefault();if(await api('/items/save',{type,id:i.id,title:t.value,detail:de.value,date:da.value,status:st.value}))items(type,o)};
if(i.id){const b=el('button','Supprimer');b.type='button';b.onclick=async()=>{if(confirm('Supprimer ?')&&await api('/items/delete',{type,id:i.id}))items(type,o)};x.append(b)}
const a=el('article','');a.append(x);return a};
const n=[form(),...d.items.map(form)];if(d.items.length===100){const b=el('button','Page suivante');b.onclick=()=>items(type,o+100);n.push(b)}show(...n)}
mod.onchange=()=>mod.value&&items(mod.value);
</script></body></html>`;