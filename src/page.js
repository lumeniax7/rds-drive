export default `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RDS-DRIVE</title><style>
:root{color-scheme:light dark;--bg:#f5f6fb;--fg:#161a2e;--card:#fff;--a:#3b3fd8}@media(prefers-color-scheme:dark){:root{--bg:#0f1420;--fg:#eef0fa;--card:#1a2133;--a:#8b8ff5}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 system-ui}[hidden]{display:none!important}
#app{display:flex;min-height:100vh}nav{width:210px;background:var(--card);padding:12px}nav button{display:block;width:100%;text-align:left;background:none;color:inherit}nav .on{background:var(--a);color:var(--bg)}
main{flex:1;padding:20px;min-width:0;max-width:900px}input,select,textarea,button{font:inherit;padding:9px;border-radius:8px;border:1px solid var(--a);background:var(--card);color:inherit;margin:3px;max-width:100%}
button{cursor:pointer}article{background:var(--card);padding:12px;border-radius:10px;margin:10px 0;white-space:pre-wrap;overflow-wrap:anywhere}a{color:var(--a)}small{display:block;opacity:.7}
#l{max-width:320px;margin:15vh auto}.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}.cal article{margin:0;padding:4px;min-height:60px;font-size:12px}
@media(max-width:700px){#app{display:block}nav{width:auto;display:flex;overflow-x:auto}nav button{width:auto;white-space:nowrap}main{padding:10px}}
</style></head><body><form id="l"><h1>RDS-DRIVE</h1><input id="p" type="password" placeholder="Mot de passe" autocomplete="current-password" required><button>Se connecter</button><p id="err"></p></form>
<div id="app" hidden><nav></nav><main><h2 id="h"></h2><div id="r" aria-live="polite"></div></main></div>
<script>
const el=(t,x='',...k)=>{const e=document.createElement(t);e.textContent=x;e.append(...k);return e},card=(...k)=>el('article','',...k);
const btn=(t,f)=>{const b=el('button',t);b.type='button';b.onclick=f;return b},add=(...n)=>r.append(...n);
const auth=ok=>{app.hidden=!ok;l.hidden=ok};
async function api(u,b={}){const res=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).catch(()=>null);
const d=res&&await res.json().catch(()=>null);if(res&&res.ok&&d)return d;if(res&&res.status===401)auth(false);const m=d?.error||'Connexion impossible';err.textContent=m;if(!app.hidden)alert(m)}
const field=(tag,ph,v='')=>{const e=el(tag);e.placeholder=ph;e.value=v;return e},options=(s,a)=>a.forEach(([v,t])=>{const o=el('option',t);o.value=v;s.append(o)});
const source=s=>{const k=el('a','['+s.n+'] '+s.title);k.href=s.url;k.target='_blank';k.rel='noopener';return card(k,el('small',s.path),el('small',s.extract))};
let conv='';
async function assistant(){const c=await api('/conv/list');if(!c)return;const sel=el('select');options(sel,[['','Nouvelle conversation'],...c.items.map(x=>[x.id,x.title])]);sel.value=conv;sel.onchange=()=>{conv=sel.value;go('Assistant')};
const q=field('input','Votre question'),f=el('form','',q,el('button','Envoyer'));q.required=true;add(sel);
if(conv){add(btn('Supprimer',async()=>{if(confirm('Supprimer la conversation ?')&&await api('/conv/delete',{id:conv})){conv='';go('Assistant')}}));const d=await api('/conv/get',{id:conv});d?.items.forEach(m=>add(card(el('b',m.role==='user'?'Vous':'RDS-DRIVE'),el('div',m.content)),...(m.sources?JSON.parse(m.sources).map(source):[])))}
add(f);f.onsubmit=async e=>{e.preventDefault();f.lastChild.disabled=true;f.lastChild.textContent='Recherche…';const d=await api('/ask',{q:q.value,conv});if(d){conv=d.conv;go('Assistant')}else{f.lastChild.disabled=false;f.lastChild.textContent='Envoyer'}}}
async function library(o=0){const d=await api('/library',{offset:o});if(!d)return;const q=field('input','Filtrer cette page'),n=d.items.map(i=>card(el('b',i.title),el('small',i.path+' : '+i.status)));q.oninput=()=>n.forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(q.value.toLowerCase()));
add(q,...(n.length?n:[card('Aucun document indexé.')]));if(n.length===100)add(btn('Page suivante',()=>{r.replaceChildren();library(o+100)}))}
const PARENTS={contact:['client','prospect'],projet:['client','prospect'],tache:['projet'],evenement:['projet','client','prospect']},STATUS={prospect:['nouveau','contacté','proposition','gagné','perdu'],projet:['à faire','en cours','terminé'],tache:['à faire','en cours','terminé'],publication:['brouillon','prévue','publiée']};
async function module(type,title,o=0){const d=await api('/items/list',{type,offset:o});if(!d)return;const parents=[];for(const t of PARENTS[type]||[])parents.push(...((await api('/items/list',{type:t}))?.items||[]).map(x=>[x.id,t+' : '+x.title]));
const form=(i={})=>{const t=field('input','Titre',i.title),de=field('textarea','Détails',i.detail),da=field('input','',i.date),st=el('select'),pa=el('select');t.required=true;da.type='date';
options(st,[['','Statut'],...(STATUS[type]||['actif','archivé']).map(x=>[x,x])]);st.value=i.status||'';options(pa,[['','Sans rattachement'],...parents]);pa.value=i.parent||'';pa.hidden=!PARENTS[type];
const f=el('form','',t,de,da,st,pa,el('button',i.id?'Modifier':'Ajouter'));f.onsubmit=async e=>{e.preventDefault();if(await api('/items/save',{type,id:i.id,title:t.value,detail:de.value,date:da.value,status:st.value,parent:pa.value}))go(title)};
if(i.id)f.append(btn('Supprimer',async()=>{if(confirm('Supprimer ?')&&await api('/items/delete',{type,id:i.id}))go(title)}));return card(...(i.parent_title?[el('small','Lié à '+i.parent_title)]:[]),f)};
add(form(),...d.items.map(form));if(d.items.length===100)add(btn('Page suivante',()=>{r.replaceChildren();module(type,title,o+100)}))}
async function calendar(month=new Date().toISOString().slice(0,7)){const d=await api('/calendar',{month});if(!d)return;const m=field('input','',month);m.type='month';m.onchange=()=>{r.replaceChildren();calendar(m.value)};
const [y,mo]=month.split('-').map(Number),g=el('div');g.className='cal';for(const j of 'LMMJVSD')g.append(el('b',j));for(let i=(new Date(y,mo-1,1).getDay()+6)%7;i>0;i--)g.append(el('span'));
for(let j=1;j<=new Date(y,mo,0).getDate();j++){const day=month+'-'+String(j).padStart(2,'0');g.append(card(el('b',j),...d.items.filter(x=>x.date===day).map(x=>el('small',x.title))))}add(m,g)}
async function report(){const d=await api('/report');if(!d)return;const rows=[['Rubrique','Élément','Valeur'],...d.status.map(x=>[x.type,x.status,x.n]),...d.late.map(x=>['tâche en retard',x.title,x.date]),...d.clients.map(x=>['projets par client',x.title,x.n])];
add(btn('Exporter en CSV',()=>{const cell=v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"',a=el('a');a.href=URL.createObjectURL(new Blob([rows.map(x=>x.map(cell).join(';')).join('\\n')],{type:'text/csv'}));a.download='rapport.csv';a.click()}),...rows.slice(1).map(x=>card(x.join(' · '))))}
const views={'Tableau de bord':async()=>{const d=await api('/dashboard');if(d)for(const [t,a] of [['Documents',d.documents],['Modules',d.modules]])add(card(el('b',t),el('div',a.map(x=>x.k+' : '+x.n).join('\\n')||'Aucune donnée')))},Assistant:assistant,'Bibliothèque':library};
for(const [t,k] of [['Contacts','contact'],['Clients','client'],['Prospects','prospect'],['Projets','projet'],['Tâches','tache'],['Événements','evenement'],['Publications','publication'],['Créations','creation'],['Mémoire','memoire']])views[t]=()=>module(k,t);
Object.assign(views,{Calendrier:calendar,Rapports:report,Journal:async()=>{const d=await api('/journal');d?.items.forEach(i=>add(card(new Date(i.at).toLocaleString('fr-FR')+' : '+i.event)))}});
function go(t){h.textContent=t;r.replaceChildren();for(const b of nav.children)b.className=b.textContent===t?'on':'';views[t]()}
const nav=document.querySelector('nav');nav.append(...Object.keys(views).map(t=>btn(t,()=>go(t))),btn('Déconnexion',async()=>{if(await api('/logout')){conv='';r.replaceChildren();auth(false)}}));
l.onsubmit=async e=>{e.preventDefault();err.textContent='';if(await api('/login',{password:p.value})){p.value='';auth(true);go('Tableau de bord')}};
</script></body></html>`;