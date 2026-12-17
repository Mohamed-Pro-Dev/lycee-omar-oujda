'use strict';
(() => {
  const front = document.querySelector('#front-stories');
  const main = document.querySelector('#journal-content');
  if (!front && !main) return;
  const selector = document.querySelector('#language');
  const staticLabels = [...document.querySelectorAll('[data-en]')];
  const baseLabels = staticLabels.map(node => node.textContent);
  const copy = {
    all:['Tout','All','الكل'], culture:['Arts et lettres','Arts & books','فنون وآداب'], solidarite:['Solidarité','Solidarity','تضامن'],
    sciences:['Sciences','Science','علوم'], citoyennete:['Citoyenneté','Civic life','مواطنة'], jeux:['Jeux et sport','Games & sport','ألعاب ورياضة'], patrimoine:['Patrimoine','Heritage','تراث'],
    journal:['Le journal du lycée','The school journal','مجلة الثانوية'], search:['Rechercher dans le journal','Search the journal','ابحث في المجلة'], source:['Source','Source','المصدر'], more:['À lire aussi','Read next','اقرأ أيضاً'],
    back:['Toutes les publications','All stories','جميع المقالات'], empty:['Aucun article pour cette recherche.','No stories match your search.','لا توجد مقالات مطابقة.'],
    n:['publications','stories','مقالات'], missing:['Article introuvable','Story not found','المقال غير موجود'],
    desk:['La rédaction','News desk','هيئة التحرير'], lead:['À la une','In focus','في الواجهة'], index:['Édition de Oujda','Oujda edition','طبعة وجدة'],
    read:['Lire le récit','Read the story','اقرأ المقال'], social:['Lycée OMAR Talents sur Facebook','Lycée OMAR Talents on Facebook','نادي المواهب على فيسبوك'],
    error:['Le journal est indisponible. Rechargez la page.','The journal is unavailable. Reload the page.','تعذر تحميل المجلة. أعد تحميل الصفحة.']
  };
  const sections = ['all','citoyennete','culture','solidarite','sciences','jeux','patrimoine'];
  let lang = 'fr';
  try { lang = localStorage.getItem('lycee-omar-language') || 'fr'; } catch {}
  const text = key => (copy[key] || [key,key,key])[Math.max(0,['fr','en','ar'].indexOf(lang))];
  const words = s => s[lang] || s.fr || s.en || s.ar;
  const node = (tag,cls,value) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value != null) el.textContent = value;
    return el;
  };
  function a(href,label,cls) {
    const el = node('a',cls,label); el.href = href; return el;
  }
  function http(raw) {
    try {const u = new URL(raw); return u.protocol === 'https:' ? u.href : '';} catch { return ''; }
  }
  const articleUrl = s => 'journal.html?lire='+encodeURIComponent(s.id);
  const marks = {citoyennete:'☆',solidarite:'🎗︎',culture:'✳',sciences:'∑',jeux:'♞',patrimoine:'❀'};
  function poster(s) {
    const art = node('div','jposter jp-'+s.section);
    art.setAttribute('aria-hidden','true');
    const glyph = s.id === 'salon-du-livre' ? 'Aa' : (marks[s.section] || '✦');
    art.append(node('span','poster-mark',glyph),node('small','poster-tag','OUJDA  /  '+text(s.section)));
    return art;
  }
  let stories = [], section='all', query='';
  function card(s, featured=false) {
    const data = words(s), el = a(articleUrl(s),'',featured?'jcard jfeature':'jcard');
    el.append(poster(s));
    const detail = node('div','jdetail');
    detail.append(node('small','jmeta',text(s.section)+'  ·  '+s.date), node(featured?'h2':'h3','',data.title),node('p','',data.summary));
    if (featured) detail.append(node('span','jread',text('read')+' ↗'));
    el.append(detail);
    return el;
  }
  function home() {
    front.replaceChildren();
    const top = node('div','jfront');
    top.append(card(stories[0],true));
    const rail=node('div','jrail');
    const picks=[...stories.slice(1,2),...['octobre-rose','journee-artistique','festival-sciences'].map(id=>stories.find(s=>s.id===id))].filter(Boolean);
    for(const s of [...new Set(picks)].slice(0,4)) {
      const line=a(articleUrl(s),'','jline');line.append(node('small','jmeta',text(s.section)),node('strong','',words(s).title));rail.append(line);
    }
    top.append(rail);front.append(top);
  }
  function archive() {
    const title=node('div','jmast');
    title.append(node('small','jmeta',text('index')),node('h1','',text('journal')),a('https://www.facebook.com/100057669961055/',text('social')+' ↗','jsource'));
    const filters=node('div','jfilters'), search=node('input','jsearch'); search.type='search';search.placeholder=text('search');search.setAttribute('aria-label',text('search'));search.value=query;
    const topics=node('div','jtopics'), count=node('p','jcount'), grid=node('div','jgrid');
    function update() {
      const norm = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
      const matches=stories.filter(s=>(section==='all'||s.section===section)&&norm([words(s).title,words(s).summary,...words(s).body,s.date].join(' ')).includes(norm(query.trim())));
      grid.replaceChildren(...matches.map(s=>card(s)));count.textContent=matches.length?matches.length+' '+text('n'):text('empty');
      for(const btn of topics.children)btn.setAttribute('aria-pressed',String(btn.dataset.topic===section));
    }
    for(const key of sections) {
      const btn=node('button','',text(key));btn.dataset.topic=key;btn.onclick=()=>{section=key;update();};topics.append(btn);
    }
    search.oninput=()=>{query=search.value;update();};
    filters.append(search,topics);main.replaceChildren(title,filters,count,grid);update();
  }
  function article(id) {
    const s=stories.find(x=>x.id===id), back=a('journal.html','← '+text('back'),'jback');
    if (!s) {main.replaceChildren(back,node('h1','',text('missing')));return;}
    const data=words(s), content=node('article','jarticle');
    const heading=node('div','jarticle-head');
    heading.append(node('small','jmeta',text(s.section)+' · '+s.date),node('h1','',data.title),node('p','jstand',data.summary));content.append(heading,poster(s));
    const prose=node('div','jprose'); for(const paragraph of data.body)prose.append(node('p','',paragraph));
    const cite=node('div','jcitation');cite.append(node('small','jmeta',text('source')+'  '));
    const url=http(s.url);cite.append(url?a(url,s.source+' ↗'):node('span','',s.source));
    prose.append(cite); content.append(prose);
    const other=node('div','jrelated'), sorted=[...stories.filter(x=>x.section===s.section&&x!==s),...stories.filter(x=>x.section!==s.section)];
    other.append(...sorted.slice(0,2).map(x=>card(x)));main.replaceChildren(back,content,node('h2','jmore',text('more')),other);
    document.title=data.title+' · '+text('journal');
  }
  function render() {
    if(!['en','ar'].includes(lang))lang='fr';
    if (main) {
      selector.value=lang; document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
      staticLabels.forEach((el,i)=>{el.textContent=lang==='fr'?baseLabels[i]:el.dataset[lang];});
    }
    if (!stories.length)return;
    if(front)home();
    if(main){const id=new URLSearchParams(location.search).get('lire');if(id)article(id);else archive();}
  }
  selector.addEventListener('change',()=>{lang=selector.value;try{localStorage.setItem('lycee-omar-language',lang);}catch{}render();});
  async function load(path) {const r=await fetch(path);if(!r.ok)throw Error(path);return r.json();}
  Promise.allSettled([load('publications.json'),load('archives.json')]).then(results=>{
    stories=results.flatMap(r=>r.status==='fulfilled'&&Array.isArray(r.value)?r.value:[]);
    if(!stories.length){(main||front).textContent=text('error');return;}render();
  });
})();
