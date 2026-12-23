// ══════════════════════════════════════════════════════════════════════
//  UI HELPERS
// ══════════════════════════════════════════════════════════════════════
function switchSection(sec,btn){
  if(!canAccessSection(sec))return;
  if(sec==='carte'&&typeof initCarte==='function')initCarte();
  document.querySelectorAll('.section-page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
  const page=document.getElementById('page-'+sec);
  if(!page)return;
  page.classList.add('active');
  if(!btn)btn=document.querySelector(`.nav-sections .nav-btn[onclick^="switchSection('${sec}'"]`);
  if(btn)btn.classList.add('active');
  activeSection=sec;
  syncChapitres();
  if(sec==='presences'&&typeof loadPresences==='function')loadPresences();
  if(sec==='absences'&&typeof loadAbsences==='function')loadAbsences();
  if(sec==='agenda'&&typeof loadAgenda==='function')loadAgenda();
  if(sec==='cour'&&typeof loadCour==='function')loadCour();
  if(sec==='patrouilles'&&typeof loadPatrouilles==='function')loadPatrouilles();
  if(sec==='missives'&&typeof loadMissives==='function')loadMissives();
  if(sec==='superadmin'&&typeof loadSuperadmin==='function')loadSuperadmin();
  if(sec==='presence-logs'&&typeof loadPresenceLogs==='function')loadPresenceLogs();
}
function showProfilePage(){
  if(!session)return;
  renderProfilePage();
  document.querySelectorAll('.section-page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
  const page=document.getElementById('page-profile');
  if(page)page.classList.add('active');
  activeSection='profile';
  syncChapitres();
  window.scrollTo({top:0,behavior:'smooth'});
}
// ══════════════════════════════════════════════════════════════════════
//  CHAPITRES DU MENU (Service, Intendance, Ordre, Renseignement, Commandement)
//  Chaque bouton de section porte data-chap ; seul le chapitre ouvert est affiché.
//  Un chapitre sans aucune section accessible (droits du compte) est masqué.
// ══════════════════════════════════════════════════════════════════════
const CHAPITRES={service:'I · Service',intendance:'II · Intendance',ordre:'III · Ordre',renseignement:'IV · Renseignement',commandement:'V · Commandement'};
const derniereSectionDuChapitre={};
let activeChapitre='';
function sectionsVisiblesDuChapitre(chap){
  return [...document.querySelectorAll('.nav-sections .nav-btn')].filter(b=>b.dataset.chap===chap&&b.style.display!=='none');
}
function syncChapitres(){
  const actif=document.querySelector('.nav-sections .nav-btn.active');
  if(actif&&actif.dataset.chap){
    activeChapitre=actif.dataset.chap;
    derniereSectionDuChapitre[activeChapitre]=actif;
  }
  const chapBtns=[...document.querySelectorAll('#navChapitres .chap-btn')];
  chapBtns.forEach(b=>{b.hidden=sectionsVisiblesDuChapitre(b.dataset.chap).length===0;});
  if(!activeChapitre||!sectionsVisiblesDuChapitre(activeChapitre).length){
    const premier=chapBtns.find(b=>!b.hidden);
    activeChapitre=premier?premier.dataset.chap:'';
  }
  chapBtns.forEach(b=>{
    const on=b.dataset.chap===activeChapitre;
    b.classList.toggle('active',on);
    if(on)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');
  });
  document.querySelectorAll('.nav-sections .nav-btn').forEach(b=>{
    b.classList.toggle('hors-chapitre',!!b.dataset.chap&&b.dataset.chap!==activeChapitre);
  });
  const titre=document.getElementById('chapitreTitre');
  if(titre)titre.textContent=activeChapitre&&activeSection!=='profile'?`Chapitre ${CHAPITRES[activeChapitre]}`:'';
  // Sur téléphone, les chapitres défilent sur le côté : on garde le chapitre ouvert en vue
  const nav=document.getElementById('navChapitres');
  const on=nav&&nav.querySelector('.chap-btn.active');
  if(on&&nav.scrollWidth>nav.clientWidth+1)nav.scrollLeft=Math.max(0,on.offsetLeft-nav.offsetLeft-12);
}
function switchChapitre(chap){
  const visibles=sectionsVisiblesDuChapitre(chap);
  if(!visibles.length)return;
  const memo=derniereSectionDuChapitre[chap];
  const btn=memo&&visibles.includes(memo)?memo:visibles[0];
  const sec=btn.getAttribute('onclick')?.match(/switchSection\('([^']+)'/)?.[1];
  if(sec)switchSection(sec,btn);
}
// ══════════════════════════════════════════════════════════════════════
//  ÉDITION D'ENTRÉES EXISTANTES (formulaires d'ajout réutilisés)
// ══════════════════════════════════════════════════════════════════════
let editState=null; // {type:'citoyens'|'garde'|'commerce'|'cour'|'inventaire', id}
const EDIT_FORM_TYPE={'cit-form':'citoyens','gar-form':'garde','com-form':'commerce','cour-form':'cour','inv-form':'inventaire'};
const EDIT_SUBMIT_BTN={citoyens:'cit-submit-btn',garde:'gar-submit-btn',commerce:'com-submit-btn',cour:'cour-submit-btn',inventaire:'inv-submit-btn'};
const EDIT_SUBMIT_DEFAULT={'cit-submit-btn':'Inscrire au registre','gar-submit-btn':'Enrôler','com-submit-btn':'Enregistrer','cour-submit-btn':'Accorder','inv-submit-btn':'Ajouter au stock'};
function openFormById(id){
  const head=document.querySelector(`[onclick="toggleForm('${id}')"]`);
  const body=document.getElementById(id);
  if(head)head.classList.add('open');
  if(body)body.classList.add('open');
}
function clearEditState(formId){
  const type=EDIT_FORM_TYPE[formId];
  if(type && editState && editState.type===type){
    editState=null;
    const btnId=EDIT_SUBMIT_BTN[type];
    const btn=document.getElementById(btnId);
    if(btn)btn.textContent=EDIT_SUBMIT_DEFAULT[btnId];
  }
}
function toggleForm(id){const head=document.querySelector(`[onclick="toggleForm('${id}')"]`);const body=document.getElementById(id);if(head)head.classList.toggle('open');if(body)body.classList.toggle('open');clearEditState(id);}
function showMsg(el,type,txt){el.style.display='block';el.style.color=type==='ok'?'var(--s-ok)':'#7A1010';el.textContent=txt;setTimeout(()=>{el.style.display='none';},4000);}
function toast(msg){const el=document.createElement('div');el.className='toast';el.textContent=msg;document.getElementById('toasts').appendChild(el);setTimeout(()=>el.remove(),3100);}

// ══════════════════════════════════════════════════════════════════════
//  MODALE NOTE
// ══════════════════════════════════════════════════════════════════════
let noteModalCtx=null;
function openNoteModal(type,id){
  const cfg={
    citoyens:{table:'mk_citoyens',rows:citoyensRows,reload:loadCitoyens,label:r=>r.prenom+(r.nom?' '+r.nom:'')},
    commerce:{table:'mk_transactions',rows:commercesRows,reload:loadCommerces,label:r=>r.objet||r.type||'Transaction'},
  }[type];
  if(!cfg)return;
  const row=cfg.rows.find(r=>r.id===id);
  if(!row)return;
  noteModalCtx={table:cfg.table,id,reload:cfg.reload};
  document.getElementById('note-modal-title').textContent=`Note — ${cfg.label(row)}`;
  document.getElementById('note-modal-textarea').value=row.notes||'';
  document.getElementById('note-modal-overlay').style.display='flex';
  document.getElementById('note-modal-textarea').focus();
}
function closeNoteModal(){
  document.getElementById('note-modal-overlay').style.display='none';
  noteModalCtx=null;
}
async function saveNoteModal(){
  if(!noteModalCtx)return;
  const{table,id,reload}=noteModalCtx;
  const notes=document.getElementById('note-modal-textarea').value;
  try{
    await sbPatch(table,`?id=eq.${id}`,{notes});
    closeNoteModal();
    if(reload)await reload();
    toast('Note enregistrée.');
  }catch(e){console.error(e);toast('Erreur lors de l\'enregistrement de la note.');}
}
function esc(str){if(!str)return'';return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function escJs(str){if(!str)return'';return String(str).replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
// ══════════════════════════════════════════════════════════════════════
//  EXPORT
// ══════════════════════════════════════════════════════════════════════
async function exportSection(){
  try{
    let csv='',filename='';
    if(activeSection==='citoyens'){const r=await sbGet('mk_citoyens','?order=nom.asc');csv='Prénom,Nom,Race,Métier\n'+r.map(x=>`"${x.prenom}","${x.nom}","${x.race||''}","${x.metier||''}"`).join('\n');filename='civils_aube.csv';}
    else if(activeSection==='garde'){const r=await sbGet('mk_gardes','?order=nom.asc');csv='Prénom,Nom,Race,Grade,Spécialité,Dignité\n'+r.map(x=>`"${x.prenom}","${x.nom}","${x.race||''}","${x.grade||''}","${x.specialite||'Guerrier'}","${x.dignite||''}"`).join('\n');filename='garde_aube.csv';}
    else if(activeSection==='commerces'){const r=await sbGet('mk_transactions','?order=date.desc');csv='Date,Type,Objet,Prix,Vendeur/Acheteur,Garde\n'+r.map(x=>`"${x.date||''}","${x.type||''}","${(x.objet||'').replace(/"/g,"'")}","${(x.valeur||'').replace(/"/g,"'")}","${(x.partie_externe||'').replace(/"/g,"'")}","${(x.enregistre_par||'').replace(/"/g,"'")}"`).join('\n');filename='transactions_aube.csv';}
    else if(activeSection==='cour'){const r=await sbGet('mk_gardes','?dignite=not.is.null&order=dignite.asc');csv='Prénom,Nom,Grade,Dignité\n'+r.map(x=>`"${x.prenom}","${x.nom}","${x.grade||''}","${x.dignite||''}"`).join('\n');filename='cour_aube.csv';}
    else if(activeSection==='inventaire'){const r=await sbGet('mk_inventaire','?order=nom.asc');csv='Objet,Catégorie,Quantité\n'+r.map(x=>`"${x.nom}","${x.categorie||''}",${x.quantite}`).join('\n');filename='inventaire_aube.csv';}
    else if(activeSection==='lois'){const r=await sbGet('mk_lois','?order=created_at.asc');csv='Titre,Peine,Sanction,Description\n'+r.map(x=>`"${x.titre}","${x.peine||''}","${x.sanction||''}","${(x.description||'').replace(/"/g,"'")}"`).join('\n');filename='reglement_aube.csv';}
    else{toast('Export non disponible pour cette section.');return;}
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8;'}));a.download=filename;a.click();
  }catch(e){toast('Erreur d\'export.');}
}
// ══════════════════════════════════════════════════════════════════════
//  START
// ══════════════════════════════════════════════════════════════════════
