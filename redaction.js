const form = document.querySelector('#compose');
const preview = document.querySelector('#preview');
const statusLine = document.querySelector('#status');
const storageKey = 'lycee-journal-draft-v1';
let draftId = crypto.randomUUID();
let content = '';
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved) {
    if (/^[0-9a-f-]{36}$/.test(saved.id)) draftId = saved.id;
    for (const [key,value] of Object.entries(saved.fields || {})) {
      if (form.elements.namedItem(key)) form.elements.namedItem(key).value = value;
    }
  }
} catch {}
form.oninput = () => {
  preview.hidden = true;
  try {localStorage.setItem(storageKey, JSON.stringify({id:draftId,fields:Object.fromEntries(new FormData(form))}));} catch {}
};
form.onsubmit = event => {
  event.preventDefault();
  const f = Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
  if (![f.title,f.summary,f.body,f.period,f.source].every(Boolean)) {statusLine.textContent='Renseignez les champs obligatoires.';return;}
  const body = f.body.split(/\n\s*\n/).filter(Boolean);
  const story = {id:draftId,section:f.section,date:f.period,source:f.source,url:f.url,[f.lang]:{title:f.title,summary:f.summary,body}};
  content = ['---','layout: null','record_type: lycee_article','rank: '+Date.now(),'story: '+JSON.stringify(story),'---','{{ page.story | jsonify }}',''].join('\n');
  const dest = new URL('https://github.com/Mohamed-Pro-Dev/lycee-omar-oujda/new/main');
  dest.searchParams.set('filename','article-'+draftId+'.json');
  dest.searchParams.set('value',content);
  if(dest.href.length>7000)dest.searchParams.delete('value');
  document.querySelector('#publish').href=dest.href;
  document.querySelector('#ptitle').textContent=f.title;
  document.querySelector('#psummary').textContent=f.summary;
  document.querySelector('#pbody').replaceChildren(...body.map(t=>{const p=document.createElement('p');p.textContent=t;return p;}));
  preview.hidden=false;
  statusLine.textContent=dest.searchParams.has('value')?'Aperçu prêt.':'Article long : copiez le fichier avant de continuer sur GitHub.';
  preview.scrollIntoView({block:'start'});
};
document.querySelector('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(content);statusLine.textContent='Fichier copié.';}catch{statusLine.textContent='Copiez le contenu ci-dessous.';const t=document.createElement('textarea');t.readOnly=true;t.value=content;statusLine.append(t);t.select();}
};

document.querySelector('#fresh').onclick=()=>{
  if (form.elements.title.value && !confirm('Commencer un nouveau brouillon sur cet appareil ?')) return;
  form.reset();draftId=crypto.randomUUID();preview.hidden=true;statusLine.textContent='';
  try {localStorage.removeItem(storageKey);} catch {}
  form.elements.namedItem('title').focus();
};
