'use strict';
try{document.documentElement.classList.toggle('night',localStorage.getItem('glossa-site-theme')==='dark')}catch{}
document.addEventListener('DOMContentLoaded', () => {
const $=id=>document.getElementById(id), cfg=window.GLOSSA_WEB;
// Bind only interface strings. Never translate or store source records.
const localeKey='glossa-corpus-language', locales=['id','en','ar'];
let lang='en';
try { const saved=localStorage.getItem(localeKey); if(locales.includes(saved))lang=saved } catch {}
const translations=new WeakMap();
function localized(values,...args){
  const node=document.createTextNode('');
  const update=()=>{node.data=values[locales.indexOf(lang)].replace(/\{(\d+)\}/g,(_,i)=>typeof args[i]==='function'?args[i]():args[i])};
  translations.set(node,update);update();return node
}
function attribute(element,name,node){
  element.setAttribute(name,node.data);
  translations.set(element.getAttributeNode(name),()=>{translations.get(node)();element.setAttribute(name,node.data)});
}
const picker=document.querySelector('.languages'), summary=picker.querySelector('summary');
const choices=picker.querySelectorAll('a');
const ui=[
  [".skip", "Lewati ke korpus", "Skip to corpus", "انتقل إلى المدوّنة"],
  ["#nav a:nth-child(1)", "Fitur", "Features", "المزايا"],
  ["#nav a:nth-child(2)", "Jelajahi", "Explore", "استكشف"],
  ["a[href=\"/#faq\"]", "Tanya jawab", "FAQ", "الأسئلة الشائعة"],
  ["a[href=\"/whitepaper/\"]", "Whitepaper", "Whitepaper", "الورقة البيضاء"],
  ["#nav a:nth-child(5)", "Privasi", "Privacy", "الخصوصية"],
  [".mobileContact", "Kontak", "Contact", "اتصل بنا"],
  [".contact", "Hubungi kami", "Contact us", "تواصل معنا"],
  [".welcome .over", "Ruang pemeriksa", "Reviewer workspace", "مساحة المراجعة"],
  [".welcome h1", "Korpus ", "Corpus ", "مدوّنة "],
  [".welcome p:first-of-type", "Telusuri ayat, periksa analisis setiap kata, dan bandingkan rujukan tafsir dalam satu tampilan.", "Browse verses, review each word’s grammar and compare tafsir sources in one place.", "تصفّح الآيات وراجع التحليل النحوي لكل كلمة وقارن بين مصادر التفسير في مكان واحد."],
  [".entry small", "Hanya untuk akun Google yang terdaftar.", "Only registered Google accounts can sign in.", "الدخول متاح لحسابات Google المسجلة فقط."],
  ["#exit", "Keluar", "Sign out", "تسجيل الخروج"],
  ["footer p", "Aplikasi pribadi dari PT Glossa Teknologi Indonesia (Glossa Tech.) untuk membantu Anda membaca, memahami, dan merenungkan Al-Qur’an.", "A personal app from PT Glossa Teknologi Indonesia (Glossa Tech.) to help you read, understand and reflect on the Qur’an.", "تطبيق شخصي من PT Glossa Teknologi Indonesia (Glossa Tech.) يساعدك على قراءة القرآن وفهمه وتدبّره."],
  [".footgrid div:nth-child(2) strong", "Dukungan", "Support", "الدعم"],
  [".footgrid div:nth-child(3) strong", "Akun dan privasi", "Account and privacy", "الحساب والخصوصية"],
  ["footer a[href=\"/privacy.html\"]", "Kebijakan privasi", "Privacy policy", "سياسة الخصوصية"],
  ["footer a[href=\"/delete-account.html\"]", "Hapus akun", "Delete account", "حذف الحساب"],
  ["footer a[href=\"/terms.html\"]", "Ketentuan penggunaan", "Terms of use", "شروط الاستخدام"]
];
for(const [selector,...values] of ui){
  document.querySelectorAll(selector).forEach(element=>{
    const text=[...element.childNodes].find(n=>n.nodeType===3&&n.data.trim());
    text.replaceWith(localized(values))
  })
}
attribute($('collections'),'aria-label',localized(['Koleksi','Collections','المجموعات']));
attribute($('nav'),'aria-label',localized(['Menu utama','Main menu','القائمة الرئيسية']));
attribute($('menu'),'aria-label',localized(['Menu','Menu','القائمة']));
let googleReady=false;
function renderLogin(){
  $('signin').replaceChildren();
  google.accounts.id.renderButton($('signin'),{type:'standard',theme:'outline',size:'large',locale:lang,text:'signin_with',shape:'pill',width:245})
}
function applyLanguage(){
  const root=document.documentElement;
  root.lang=lang;root.dir=lang==='ar'?'rtl':'ltr';
  document.title=({id:'Korpus',en:'Corpus',ar:'المدوّنة'})[lang]+' · Glossa Qur’an';
  const current=picker.querySelector('a[lang="'+lang+'"]');
  summary.querySelector('span').textContent=current.textContent;
  summary.setAttribute('aria-label',({id:'Bahasa',en:'Language',ar:'اللغة'})[lang]+' · '+current.textContent);
  for(const a of choices){
    if(a===current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
  }
  // Keep the same form, result selection, scroll containers and pending requests.
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
    const n=walker.currentNode;
    translations.get(n)?.();
    if(n.attributes)for(const a of n.attributes)translations.get(a)?.()
  }
  if(typeof setSiteTheme==='function')setSiteTheme(root.classList.contains('night'));
  if(googleReady){renderLogin();if(!$('renew').hidden)renderRenewButton()}
}
for(const a of choices)a.addEventListener('click',event=>{
  event.preventDefault();picker.open=false;summary.focus({preventScroll:true});
  lang=a.lang;
  try{localStorage.setItem(localeKey,lang)}catch{}
  applyLanguage()
});
applyLanguage();

const levelNames=['Basic','Skilled','Proficient'];
const el=(tag,cls,...items)=>{let e=document.createElement(tag);if(cls)e.className=cls;e.append(...items.filter(x=>x!==null&&x!==undefined));return e};
const box=(cls,...x)=>el('div',cls,...x), p=t=>el('p','',t), sm=t=>el('small','',t), heading=t=>el('h2','',t), sub=t=>el('h3','',t);
const num=n=>Number(n).toLocaleString(lang), fmt=x=>typeof x==='object'&&x?Object.entries(x).map(([k,v])=>k+' · '+v).join('   '):String(x??'—');
const ar=(txt,cls='')=>{const e=el('div','ar '+cls,txt);e.lang='ar';e.dir='rtl';return e};
const btn=(t,fn,cls='',selected)=>{const e=el('button',cls+(selected?' sel':''),t);e.type='button';e.onclick=fn;if(selected!==undefined)e.setAttribute('aria-pressed',String(selected));return e};
const link=(name,u)=>{if(!/^https:\/\/(?:quranenc\.com|corpus\.quran\.com|tafsir\.app|tanzil\.net|docs\.google\.com|drive\.google\.com)\//.test(u||''))return sm(name);const a=el('a','',name);a.href=u;a.target='_blank';a.rel='noreferrer noopener';return a};
const details=(title,...info)=>el('details','',el('summary','',title),...info);
const dataList=items=>{let dl=el('dl');for(const [k,v] of Array.isArray(items)?items:Object.entries(items)){if(v==null||v==='')continue;const dd=el('dd','',fmt(v));dd.dir='auto';dl.append(el('dt','',typeof k==='string'?k.replaceAll('_',' ').replaceAll('↗','').trim():k),dd)}return dl};
const options=(label,pairs,now,cb)=>{const s=el('select');attribute(s,'aria-label',label);let group=s;for(let [k,name] of pairs){if(k===null){group=el('optgroup');group.label=name;s.append(group)}else{const option=el('option','',name);option.value=k;group.append(option)}}s.value=String(now);s.onchange=()=>cb(s.value);return s};
const norm=x=>String(x||'').normalize('NFD').toLowerCase().replace(/[\p{M}‘’'ʿـ]/gu,'').replace(/ٱ/g,'ا').replace(/ى/g,'ي');
const names=()=>({verses:localized(["Ayat", "Verses", "الآيات"]),words:localized(["Gramatika", "Grammar", "القواعد"]),tafsir:localized(["Tafsir", "Tafsir", "التفسير"]),gloss:localized(["Glosarium", "Glossary", "المصطلحات"]),themes:localized(["Tema", "Themes", "الموضوعات"]),questions:localized(["Evaluasi", "Evaluation", "التقييم"]),audit:localized(["Audit & sumber", "Audit & sources", "التدقيق والمصادر"])});
const decisions=()=>({source:localized(["Pemetaan sumber", "Source mapping", "ربط المصادر"]),parallel:localized(["Konteks paralel", "Parallel context", "سياق موازٍ"]),adjacent:localized(["Rujukan berdekatan", "Nearby reference", "مرجع مجاور"]),continuation:localized(["Lanjutan", "Continuation", "تتمة"]),retain:localized(["Dipertahankan", "Retained", "معتمد"]),lexical:localized(["Leksikal saja", "Lexical only", "لغوي فقط"]),withhold:localized(["Ditahan", "Withheld", "محجوب"]),split:localized(["Dua bagian", "Two parts", "جزآن"]),single:localized(["Satu bagian", "One part", "جزء واحد"]),paired:localized(["Dua bagian", "Two parts", "جزآن"]),context_only:localized(["Konteks saja", "Context only", "للسياق فقط"])});
const statuses=()=>({reference_checked:localized(["Diperiksa dengan rujukan", "Checked against references", "رُوجع وفق المراجع"]),rule_checked:localized(["Diperiksa dengan kaidah", "Checked against rules", "رُوجع وفق القواعد"]),qac_initials:localized(["Huruf pembuka · QAC INL", "Initial letters · QAC INL", "الحروف المقطعة · QAC INL"])});
const paper=$('paper'),rail=$('rail'),msg=$('message');
let token='',db,expires=0,timer,controller,generation=0,view,juz,kind,term,page,key,selectedBook=60,level=levelNames[0],chosen,selectedAyah;
// Mount the Whitepaper §5 overview only after the service approves reviewer access.
const copy={
  title:['Hasil evaluasi','Evaluation results','نتائج التقييم'],
  paper:['Whitepaper · §5','Whitepaper · §5','الورقة البيضاء · القسم 5'],
  study:['27 Des 2026 · Android 0.9.7-alpha','27 Dec 2026 · Android 0.9.7-alpha','27 ديسمبر 2026 · Android 0.9.7-alpha'],
  tafsir:['Jawaban berbasis tafsir','Tafsir-driven answers','الإجابات المستندة إلى التفسير'],
  scope:['67 skenario dalam bahasa Inggris, Indonesia, dan Arab diuji dengan sembilan kitab tafsir.','We tested 67 scenarios in English, Indonesian and Arabic using nine works of tafsir.','اختبرنا 67 سيناريو بالإنجليزية والإندونيسية والعربية بالاستناد إلى تسعة كتب تفسير.'],
  all:['Semua jawaban · 201','All answers · 201','كل الإجابات · 201'],
  test:['Set uji · 66','Test set · 66','مجموعة الاختبار · 66'],
  how:['Kriteria dan batasan evaluasi','Review criteria and limitations','معايير المراجعة وحدودها'],
  split:['Satu penilai dibantu AI meninjau 135 jawaban pengembangan dan 66 jawaban uji terpisah. Hasil awal ini belum mendapat pengesahan ilmiah independen.','One AI-assisted reviewer assessed 135 development answers and 66 separate test answers. These preliminary findings have no independent scholarly endorsement.','راجع شخص واحد بمساعدة الذكاء الاصطناعي 135 إجابة للتطوير و66 للاختبار المستقل عن التطوير. لم تحظ هذه النتائج الأولية بتزكية علمية مستقلة.'],
  rubric:['Syarat lulus minimal 8/10 tanpa kesalahan kritis. Dukungan klaim minimal 3/4, atribusi 2/2, penyelesaian tugas minimal 1/2, dan kehati-hatian 1/1. Kejelasan bahasa bernilai 1 poin.','Passing required at least 8/10 and no critical failure. Minimum scores were 3/4 for claim support, 2/2 for attribution, 1/2 for task completion and 1/1 for restraint. Language clarity was worth one point.','يتطلب الاجتياز 8 من 10 على الأقل دون خطأ جسيم. الحد الأدنى لدعم الادعاءات 3 من 4، وللعزو 2 من 2، ولإتمام المهمة 1 من 2، وللتحفظ 1 من 1. ولوضوح اللغة نقطة واحدة.'],
  limits:['Dari 59 jawaban uji yang mengutip tafsir, 13 belum memenuhi kriteria. Pengujian berikutnya tidak disertakan karena hanya menghasilkan 157 dari 201 jawaban.','Of the 59 test answers citing tafsir, 13 fell short of the criteria. A later run was excluded because it produced only 157 of 201 planned answers.','لم تستوفِ 13 إجابة من أصل 59 استشهدت بالتفسير في الاختبار معايير المراجعة. استُبعدت جولة لاحقة لم تكتمل إذ أنتجت 157 إجابة فقط من أصل 201.'],
  morph:['Validasi morfologi','Morphology validation','التحقق الصرفي'],
  words:['entri kata diperiksa','word entries checked','مدخلاً جرى فحصه'],
  checks:['Pada 31 Des 2026, pemeriksaan struktur memastikan seluruh entri selaras dengan tampilan pembaca. Tinjauan linguistik difokuskan pada 6.372 entri yang ditandai dan kata terkait.','Structural checks on 31 Dec 2026 confirmed alignment with the reader. Linguistic review focused on 6,372 flagged entries and related words.','أكد الفحص البنيوي في 31 ديسمبر 2026 تطابق جميع المدخلات مع القارئ. ركزت المراجعة اللغوية على 6,372 مدخلاً محددًا والكلمات المرتبطة بها.'],
  ling:['Rincian tinjauan linguistik','Linguistic review details','تفاصيل المراجعة اللغوية'],
  revisions:['5.259 entri direvisi dan 718 penjelasan gramatikal diperjelas. Sebanyak 227 entri memiliki analisis alternatif bersumber. Belum semua entri ditinjau secara linguistik oleh pihak independen.','Reviewers revised 5,259 entries and clarified 718 grammatical explanations. The corpus records 227 entries with sourced alternatives. Independent linguistic review did not cover every entry.','عُدّل 5,259 مدخلاً ووُضّح 718 شرحًا نحويًا. ولـ227 مدخلاً تحليلات بديلة موثقة. لم تشمل المراجعة اللغوية المستقلة جميع المدخلات.'],
  search:['Evaluasi AI Search','AI Search evaluation','تقييم البحث بالذكاء الاصطناعي'],
  tests:['uji fungsional lulus','functional tests passed','اختبارات وظيفية ناجحة'],
  sim:['Pada 1 Jan 2027, pengujian lokal menggunakan respons simulasi untuk memeriksa rujukan dan validasi hasil. Skor relevansi dan kualitas peringkat belum diterbitkan.','Local tests on 1 Jan 2027 used simulated responses to check reference handling and result validation. Relevance and ranking quality remain unscored.','استخدمت الاختبارات المحلية في 1 يناير 2027 ردودًا محاكاة لفحص التعامل مع المراجع والتحقق من النتائج. لم تُنشر درجات للملاءمة وجودة الترتيب.'],
  more:['Cakupan pengujian','Test scope','نطاق الاختبار'],
  caveat:['Hasil awal versi alpha. Skor akurasi beta belum diterbitkan.','Preliminary alpha results. No beta accuracy score has been published.','نتائج أولية لنسخة ألفا. لم تُنشر درجة دقة لنسخة بيتا.'],
  workspace:['Ruang pemeriksa','Reviewer workspace','مساحة المراجعة'],
  overview:['Ringkasan','Overview','نظرة عامة'],
  cases:['Periksa skenario','Review scenarios','مراجعة السيناريوهات']
};
for(const e of document.querySelectorAll('[data-copy]'))e.append(localized(copy[e.dataset.copy]));
const measures=[
  [['Mengutip setidaknya satu tafsir','Cited at least one tafsir passage','استشهدت بنص تفسيري واحد على الأقل'],186,59],
  [['Memenuhi kriteria penilaian','Met the review criteria','استوفت معايير المراجعة'],168,51],
  [['Memenuhi kriteria dan mengutip tafsir','Met the criteria and cited tafsir','استوفت المعايير واستشهدت بالتفسير'],157,46]
];
// All figures below come from the authenticated snapshot, never a public data bundle.
const uiText=(id,en,ar)=>localized([id,en,ar]);
const countText=n=>localized(['{0}','{0}','{0}'],()=>num(n));
const groupNames={
  'Knowledge Base':['Basis pengetahuan','Knowledge base','قاعدة المعرفة'],
  'Evaluasi':['Evaluasi','Evaluation','التقييم'],
  'Audit gramatika':['Audit gramatika','Grammar audit','تدقيق القواعد'],
  'Registry · 27 Des':['Registri · 27 Des','Registry · 27 Dec','السجل · 27 ديسمبر'],
  'Audit awal · 25 Des':['Audit awal · 25 Des','Initial audit · 25 Dec','التدقيق الأولي · 25 ديسمبر']
};
const groupTitle=g=>groupNames[g]?localized(groupNames[g]):document.createTextNode(g);
const snapshotDate=()=>new Date(db.stats.date+'T00:00:00Z').toLocaleDateString(lang,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
function visit(...args){
  openView(...args);
  $('collections').scrollIntoView({block:'start'});
  $('collections').querySelector('.sel')?.focus({preventScroll:true})
}
function coverage(){
  const st=db.stats, books=db.books, topics=db.topics||[], sections=db.sections||[];
  const area=el('section','coverage');
  const audit=k=>visit('audit','','',k);
  const jump=(name,n,fn)=>btn(box('metric',el('strong','',countText(n)),el('span','',name)),fn);
  area.append(box('between',heading(uiText('Cakupan korpus','Corpus coverage','نطاق المدوّنة')),
    btn(uiText('Sumber Google Drive','Google Drive sources','مصادر Google Drive'),sources,'quiet')),
    sm(localized(['Salinan {0} · Hanya baca','Read-only snapshot · {0}','نسخة للقراءة فقط · {0}'],snapshotDate)));
  const labels=names();
  area.append(box('metrics',
    jump(labels.verses,st.ayahs,()=>visit('verses')),
    jump(uiText('Kata','Words','الكلمات'),st.words,()=>visit('words')),
    jump(uiText('Kitab tafsir','Tafsir works','كتب التفسير'),books.length,()=>visit('tafsir')),
    jump(uiText('Istilah','Glossary terms','المصطلحات'),st.terms,()=>visit('gloss')),
    jump(uiText('Bacaan tematik','Thematic readings','القراءات الموضوعية'),st.readings,()=>visit('themes')),
    jump(uiText('Skenario','Scenarios','السيناريوهات'),st.scenarios,()=>{
      $('report-slot').querySelector('.sample button').click();visit('questions')
    })));
  const line=(text,n,fn)=>btn(box('between',el('span','',text),el('bdi','',countText(n))),fn,'record-link');
  const grammar=box('directory',sub(uiText('Tinjauan gramatika','Grammar review','مراجعة القواعد')),
    line(uiText('Kata dengan usulan tertunda','Words with pending proposals','كلمات ذات مقترحات معلقة'),st.flagged,()=>visit('words','','pending')),
    line(uiText('Usulan tertunda','Pending proposals','مقترحات معلقة'),st.pending,()=>audit('g04')),
    line(uiText('Alternatif i‘rab','Alternative analyses','أوجه إعراب أخرى'),st.alternatives,()=>visit('words','','alt')),
    line(uiText('Contoh leksikal','Lexical examples','أمثلة لغوية'),st.lexical,()=>visit('words','','lex')),
    line(uiText('Huruf pembuka','Initial letters','الحروف المقطعة'),st.initials,()=>visit('words','','ini')));
  const directory=box('directory',sub(uiText('Tabel audit dan sumber','Audit and source tables','جداول التدقيق والمصادر')));
  for(const group of new Set(sections.map(s=>s.group))){
    const items=sections.filter(s=>s.group===group);
    directory.append(line(groupTitle(group),items.length,()=>audit(items[0].key)))
  }
  area.append(box('directories',grammar,directory));
  const parts=box('parts');
  for(let i=1;i<=st.juz;i++){
    parts.append(btn(localized(['Juz {0}','Juz {0}','الجزء {0}'],i),()=>visit('audit','','','g01',{page:Math.floor((i-1)/20),row:(i-1)%20})))
  }
  area.append(details(uiText('Cakupan per juz','Coverage by juz','التغطية حسب الجزء'),parts));
  const list=box('book-grid');
  for(const book of books)list.append(btn(book.title,()=>{selectedBook=book.id;visit('tafsir')}));
  const routes=box('routes');
  for(const [k,n] of Object.entries(db.dist||{}).sort((a,b)=>b[1]-a[1])){
    routes.append(box('between',decisions()[k]||k,el('bdi','',countText(n))))
  }
  area.append(details(uiText('Tafsir dan pemetaan sumber','Tafsir and source mapping','التفسير وربط المصادر'),
    list,sub(uiText('Pasangan ayat dan kitab','Verse and commentary pairs','أزواج الآيات والتفاسير')),routes,
    btn(uiText('Kebijakan sumber','Source governance','ضوابط المصادر'),()=>audit('f0_24'),'quiet')));
  const chart=box('topic-chart'),max=Math.max(1,...topics.map(t=>+t[3]));
  for(const t of topics){
    const meter=box('track',el('span'));meter.firstChild.style.width=(100*Number(t[3])/max)+'%';
    chart.append(btn(box('topic-bar',el('span','',t[0]),meter,el('bdi','',countText(t[3]))),()=>visit('themes','',t[0])))
  }
  area.append(details(uiText('Bacaan per tema','Readings by theme','القراءات حسب الموضوع'),
    sm(localized(['{0} penempatan pada {1} ayat unik','{0} placements across {1} distinct verses','{0} موضع ضمن {1} آية مختلفة'],()=>num(st.placements),()=>num(st.theme_verses))),chart));
  $('report-slot').append(area)
}
function juzOverview(data){
  const record=Object.fromEntries(data),j=Number(record.juz);
  const button=(label,v,k='')=>btn(label,()=>visit(v,'',k,'f0_24',{juz:j}));
  paper.append(heading(localized(['Juz {0}','Juz {0}','الجزء {0}'],j)),
    box('juz-stats',...[
      [record.words,uiText('Kata','Words','الكلمات')],
      [record.active_labels,uiText('Label aktif','Active labels','التصنيفات المعتمدة')],
      [record.pending_words,uiText('Kata tertunda','Words pending review','كلمات قيد المراجعة')],
      [record.pending,uiText('Usulan tertunda','Pending proposals','مقترحات معلقة')]
    ].map(([n,label])=>box('metric',el('strong','',countText(n)),label))),
    box('row',button(names().verses,'verses'),button(names().words,'words'),button(names().tafsir,'tafsir'),
      +record.pending_words?button(uiText('Periksa usulan','Review pending words','مراجعة الكلمات المعلقة'),'words','pending'):null),
    p(uiText('Buka ayat untuk melihat tautan Google Docs dan JSONL juz ini.','Open a verse for this juz’s Google Docs and JSONL links.','افتح آية للوصول إلى روابط Google Docs وJSONL لهذا الجزء.')),
    details(uiText('Data audit lengkap','Full audit record','سجل التدقيق الكامل'),dataList(data)))
}

function mountReport(){
  $('report-slot').replaceChildren($('report-template').content.cloneNode(true));
  for(const e of $('report-slot').querySelectorAll('[data-copy]'))e.append(localized(copy[e.dataset.copy]));
  const sampleButtons=[...document.querySelectorAll('.sample button')];
  function showMeasures(index){
    sample=index;
    $('cases').replaceChildren(localized(index?['Periksa 66 jawaban uji','Review 66 test answers','مراجعة 66 إجابة اختبار']:copy.cases));
    const total=index===0?201:66;
    sampleButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    const rows=measures.map(([label,all,test])=>{
      const count=index===0?all:test;
      const pct=(100*count/total).toFixed(1)+'%';
      const value=el('bdi','',count+'/'+total,el('strong','',pct));
      value.dir='ltr';
      const track=box('track',el('span'));
      track.firstChild.style.width=pct;
      return box('measure',box('between',localized(label),value),track)
    });
    $('measures').replaceChildren(...rows,sm(localized(copy.caveat)))
  }
  sampleButtons.forEach((b,i)=>b.onclick=()=>showMeasures(i));
  showMeasures(0);
  coverage();

  $('cases').onclick=()=>{
    openView('questions');
    $('desk').scrollIntoView({block:'start'});
    $('collections').querySelector('[aria-pressed=true]').focus({preventScroll:true})
  };
}
function openOverview(){
  $('report-slot').hidden=false;
  $('browser-panel').hidden=true;
  renderNav();
  $('collections').scrollLeft=0;
}
function clear(message=''){
  stopAuth();kind='';key='';page=0;juz=0;
  $('report-slot').replaceChildren();view=null;
  token='';db=null;selectedAyah=null;selectedBook=60;level=levelNames[0];term='';chosen=null;expires=0;clearTimeout(timer);controller?.abort();generation++;
  for(const id of ['collections','controls','message','rail','paper','user'])$(id).replaceChildren();
  document.querySelectorAll('dialog').forEach(x=>x.remove());
  $('desk').hidden=$('exit').hidden=true;$('gate').hidden=false;$('notice').replaceChildren(message);
}
// Only a return hint and navigation coordinates may survive the page.
// Google owns the persistent identity session. Every new ID token goes through open.
const returnKey='glossa-corpus-return-v1', positionKey='glossa-corpus-place-v1';
const lifetime=7*86400000, lead=5*60000;
let reviewer='',renewTimer,renewAttempt=0,authRun=0,authController,manualOnly=false;
let wakeLogin=false,lastPrompt=0;
let rowIndex=0,activeTab='',sample=0,restoring=false;
function read(key){
  try{
    const data=JSON.parse(localStorage.getItem(key));
    if(data?.until>Date.now())return data;
    localStorage.removeItem(key)
  }catch{}
}
function write(key,data){
  try{
    if(data)localStorage.setItem(key,JSON.stringify({...data,until:Date.now()+lifetime}));
    else localStorage.removeItem(key)
  }catch{}
}
async function accountKey(email){
  try{
    const bytes=new TextEncoder().encode('corpus:'+email.trim().toLowerCase());
    const hash=await crypto.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
  }catch{return ''}
}
function savePlace(){
  if(!db||!reviewer||restoring||!read(returnKey))return;
  const overview=!$('report-slot').hidden;
  // Avoid persisting arbitrary search text or source records on a shared device.
  const numeric=/^\d{1,3}(:\d{1,3}){0,2}$/.test(term);
  const ref=selectedAyah?.ref;
  const direct=term&&!numeric&&ref&&['words','verses','tafsir'].includes(view);
  const fallback=direct?(view==='words'?chosen:ref):'';
  write(positionKey,{reviewer,overview,sample,view,level,selectedBook,chosen,activeTab,
    juz:direct?0:juz,term:numeric?term:fallback,
    page:term&&!numeric?0:page,row:term&&!numeric?0:rowIndex,
    filter:view==='themes'?db.topics.findIndex(t=>t[0]===kind):kind,
    key,scroll:Math.round(window.scrollY),rail:$('rail').querySelector('.results')?.scrollTop||0})
}
async function resume(place){
  if(!place||!reviewer||place.reviewer!==reviewer)return;
  if(place.sample===1)$('report-slot').querySelectorAll('.sample button')[1].click();
  if(place.overview||!Object.hasOwn(names(),place.view))return;
  if(place.view==='audit'&&!db.sections.some(s=>s.key===place.key))return;
  const within=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0;
  const validRef=x=>typeof x==='string'&&/^\d{1,3}(:\d{1,3}){0,2}$/.test(x);
  const filter=place.view==='themes'?db.topics[place.filter]?.[0]:
    ['pending','alt','ini','lex','en','id','ar'].includes(place.filter)?place.filter:'';
  level=levelNames.includes(place.level)?place.level:levelNames[0];
  if(db.books.some(b=>b.id===place.selectedBook))selectedBook=place.selectedBook;
  const current=db;
  restoring=true;
  try{
    await openView(place.view,validRef(place.term)?place.term:'',filter||'',place.view==='audit'?place.key:'f0_24',
      {juz:within(place.juz,30),page:within(place.page,100000),row:within(place.row,1000),
       chosen:validRef(place.chosen)?place.chosen:null,tab:['analysis','books','themes','qa'].includes(place.activeTab)?place.activeTab:null});
    if(db!==current||view!==place.view||$('browser-panel').hidden)return;
    const list=rail.querySelector('.results');
    if(list)list.scrollTop=within(place.rail,100000);
    if(window.scrollTo&&place.scroll>0)window.scrollTo({top:within(place.scroll,1000000),behavior:'instant'})
  }finally{if(db===current)restoring=false}
}
function forget(){
  write(returnKey,null);write(positionKey,null);
}
function askGoogle(){
  if(!googleReady||manualOnly||!read(returnKey))return;
  if(document.hidden||!navigator.onLine){wakeLogin=true;return}
  wakeLogin=false;
  if(Date.now()-lastPrompt<60000)return;
  lastPrompt=Date.now();
  try{google.accounts.id.prompt?.()}catch{} // A blocked prompt leaves the normal button available.
}
function stopAuth(){
  splitNumbers=null;
  authRun++;authController?.abort();clearTimeout(renewTimer);
  $('renew').hidden=true;$('renew-button').replaceChildren();
  reviewer='';renewAttempt=0;restoring=false;sample=0;activeTab='';rowIndex=0;
}
function expire(){
  wakeLogin=!!db&&document.hidden;
  const retry=!!db&&!renewAttempt;
  savePlace();
  clear(localized(['Sesi berakhir. Masuk kembali untuk melanjutkan.','Session expired. Sign in again to continue.','انتهت الجلسة. سجّل الدخول مجددًا للمتابعة.']))
  if(retry&&!wakeLogin)askGoogle()
}
function checkSession(){
  if(!db)return;
  if(Date.now()>=expires){expire();return}
  if(document.hidden||expires-Date.now()>lead||renewAttempt===expires)return;
  renewAttempt=expires;
  $('renew').hidden=false;
  renderRenewButton();
  askGoogle()
}
function schedule(){
  clearTimeout(timer);clearTimeout(renewTimer);renewAttempt=0;
  $('renew').hidden=true;$('renew-button').replaceChildren();
  timer=setTimeout(expire,Math.max(0,expires-Date.now()));
  renewTimer=setTimeout(checkSession,Math.max(0,expires-Date.now()-lead+50))
}
function renderRenewButton(){
  $('renew-button').replaceChildren();
  google.accounts.id.renderButton($('renew-button'),{type:'standard',theme:'outline',size:'medium',locale:lang,text:'continue_with',shape:'pill'})
}
function logout(){
  manualOnly=true;wakeLogin=false;forget();
  clear(localized(['Anda telah keluar.','You have signed out.','تم تسجيل الخروج.']));
  try{google.accounts.id.cancel?.();google.accounts.id.disableAutoSelect()}catch{}
}
$('exit').onclick=logout;
window.addEventListener('storage',e=>{
  if((e.key===returnKey||e.key===null)&&!e.newValue){
    manualOnly=true;wakeLogin=false;clear();window.google?.accounts.id.cancel?.()
  }
});
window.addEventListener('pagehide',()=>{savePlace();clear()});
window.addEventListener('pageshow',e=>{if(e.persisted&&!db){lastPrompt=0;askGoogle()}});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)savePlace();
  else if(db)checkSession();
  else if(wakeLogin){wakeLogin=false;askGoogle()}
});
window.addEventListener('online',()=>{if(!db&&wakeLogin)askGoogle();else if(db&&expires-Date.now()<=lead){renewAttempt=0;checkSession()}});
async function request(args){
  if(!token)return;
  if(Date.now()>=expires){expire();return}
  const sentToken=token;
  controller?.abort();controller=new AbortController();const run=++generation;
  msg.replaceChildren(localized(["Mengambil data…", "Loading data…", "جارٍ تحميل البيانات…"]));
  try{
    const res=await fetch(cfg.service+'/v1/review',{method:'POST',mode:'cors',cache:'no-store',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(args)});
    if(run!==generation)return;
    if(res.status===403){forget();clear(localized(["Akun ini tidak terdaftar sebagai pemeriksa. Pilih akun lain.", "This account is not registered as a reviewer. Choose another account.", "هذا الحساب غير مسجل للمراجعة. اختر حسابًا آخر."]));return}
    if(res.status===401){
      if(sentToken!==token)return request(args);
      expire();return
    }
    if(!res.ok)throw new Error(String(res.status));
    const data=await res.json();if(run!==generation)return;
    msg.replaceChildren('');return data;
  }catch(err){
    if(run!==generation||err.name==='AbortError')return;
    const message=err.message==='404'?localized(["Rujukan tidak ditemukan. Periksa nomor surah, ayat, atau kata.", "Reference not found. Check the surah, verse or word number.", "لم يُعثر على المرجع. تحقق من رقم السورة أو الآية أو الكلمة."]):localized(["Data belum dapat dimuat. Periksa koneksi, lalu coba lagi.", "Could not load data. Check your connection and try again.", "تعذر تحميل البيانات. تحقق من الاتصال وحاول مجددًا."]);
    if(!db)clear(message);else msg.replaceChildren(message);
  }
}
async function login({credential,select_by}){
  const button=select_by?.startsWith('btn');
  if(!credential||(manualOnly&&!button))return;
  if(!db){
    clear(localized(['Memeriksa izin akun…','Checking access…','جارٍ التحقق من الصلاحيات…']))
  }else savePlace();
  const run=++authRun;
  authController?.abort();authController=new AbortController();
  try{
    const res=await fetch(cfg.service+'/v1/review',{method:'POST',mode:'cors',cache:'no-store',
      redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',signal:authController.signal,
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+credential},body:JSON.stringify({action:'open'})});
    if(run!==authRun)return;
    if(res.status===403){
      forget();clear(localized(['Akun ini tidak terdaftar sebagai pemeriksa. Pilih akun lain.','This account is not registered as a reviewer. Choose another account.','هذا الحساب غير مسجل للمراجعة. اختر حسابًا آخر.']));return
    }
    if(res.status===401){expire();return}
    if(!res.ok)throw new Error('open');
    const result=await res.json();
    const until=Number(result.exp)*1000;
    if(typeof result.email!=='string'||!result.email||!Number.isFinite(until)||until<=Date.now())throw new Error('session');
    const id=await accountKey(result.email);
    if(run!==authRun)return;
    if(db&&result.email===db.email&&until<=expires)return;
    if(db&&result.email!==db.email){
      clear();write(positionKey,null);
      if(!button){manualOnly=true;forget();return}
    }
    manualOnly=false;token=credential;expires=until;reviewer=id;
    write(returnKey,{enabled:true});schedule();
    // A same-account renewal must not reset the DOM or abort a pending lookup.
    if(db){db.exp=result.exp;return}
    db=result;
    $('user').textContent=db.email;$('desk').hidden=$('exit').hidden=false;$('gate').hidden=true;
    mountReport();openOverview();
    const place=read(positionKey);
    if(place&&place.reviewer!==reviewer)write(positionKey,null);
    try{await resume(place)}catch{if(db===result)openOverview()}
  }catch{
    if(run!==authRun||db)return;
    clear(localized(['Login gagal. Periksa koneksi dan coba lagi.','Could not sign in. Check your connection and try again.','تعذر تسجيل الدخول. تحقق من الاتصال وحاول مجددًا.']))
  }
}
function start(){
  if(window.self!==window.top){$('notice').replaceChildren(localized(["Buka portal langsung di situs Glossa.", "Open the portal directly on the Glossa website.", "افتح البوابة مباشرةً على موقع Glossa."]));return}
  if(!cfg||!/^\d+-[\w-]+\.apps\.googleusercontent\.com$/.test(cfg.client)||!/^https:\/\/[a-z0-9.-]+\.run\.app$/.test(cfg.service)){
    $('notice').replaceChildren(localized(["Login pemeriksa belum dikonfigurasi.", "Reviewer sign-in is not configured.", "لم يتم إعداد تسجيل دخول المراجعين."]));return;
  }
  const script=el('script');script.src='https://accounts.google.com/gsi/client';script.async=true;
  script.onload=()=>{google.accounts.id.initialize({client_id:cfg.client,callback:login,auto_select:true,ux_mode:'popup'});
    googleReady=true;renderLogin();
    $('renew-text').append(localized(['Sesi akan berakhir. Konfirmasi akun untuk melanjutkan.','Your session will expire soon. Confirm your account to continue.','ستنتهي الجلسة قريبًا. أكّد حسابك للمتابعة.']));
    askGoogle()};
  script.onerror=()=>{$('notice').replaceChildren(localized(["Login Google belum dapat dimuat. Periksa koneksi dan muat ulang halaman.", "Google sign-in could not load. Check your connection and reload the page.", "تعذر تحميل تسجيل الدخول عبر Google. تحقق من الاتصال وأعد تحميل الصفحة."]))};
  document.head.append(script);
}
function renderNav(){
  const items=names(), inCollection=$('report-slot').hidden;
  const home=btn(localized(copy.overview),openOverview,'',!inCollection);
  home.id='overview';
  $('collections').replaceChildren(home,...Object.keys(items).map(k=>btn(items[k],()=>{
    if(!inCollection && view===k && k!=='questions'){
      $('report-slot').hidden=true;
      $('browser-panel').hidden=false;
      renderNav();
    }else openView(k)
  },'',inCollection&&k===view)));
  const active=$('collections').querySelector('.sel');
  const mobile=options(uiText('Koleksi','Collection','المجموعة'),[['overview',localized(copy.overview)],...Object.entries(names())],inCollection?view:'overview',
    k=>k==='overview'?openOverview():openView(k));
  mobile.className='mobile-collection';
  $('collections').append(mobile);
  const bar=$('collections');
  if(active&&bar.scrollWidth>bar.clientWidth){
    const a=active.getBoundingClientRect(),b=bar.getBoundingClientRect();
    if(a.left<b.left||a.right>b.right)bar.scrollLeft+=a.left-b.left-(b.width-a.width)/2
  }
}
function openView(v,search='',filter='',section='f0_24',saved=null){
  $('report-slot').hidden=true;$('browser-panel').hidden=false;
  view=v;term=search;page=saved?.page||0;juz=saved?.juz||0;kind=filter;key=section;selectedAyah=null;
  renderNav();controls();return populate(saved);
}
function controls(){
  const form=el('form');const field=el('input');field.type='search';field.dir='auto';field.value=term;field.maxLength=90;
  const placeholder=({words:localized(["Kata Arab, akar, label, atau 2:168:2", "Arabic word, root, label or 2:168:2", "كلمة عربية أو جذر أو تصنيف أو 2:168:2"]),verses:localized(["Cari ayat, nama surah, atau 2:168", "Search verses, surah names or 2:168", "ابحث عن آية أو اسم سورة أو 2:168"]),tafsir:localized(["Masukkan ayat, misalnya 2:168", "Enter a verse, e.g. 2:168", "أدخل رقم الآية، مثل 2:168"]),themes:localized(["Tema, subtema, atau ayat", "Theme, subtheme or verse", "موضوع أو موضوع فرعي أو آية"]),questions:localized(["Pertanyaan, ID, atau ayat", "Question, ID or verse", "سؤال أو معرّف أو آية"]),gloss:localized(["Istilah Arab, nama label, atau definisi", "Arabic term, label or definition", "مصطلح عربي أو تصنيف أو تعريف"]),audit:localized(["Cari dalam tabel ini", "Search this table", "ابحث في هذا الجدول"])})[view];
  attribute(field,'placeholder',placeholder);attribute(field,'aria-label',placeholder);
  const refresh=()=>{page=0;term=field.value.trim();
    const surah=form.querySelector('[data-surah]');
    if(surah)surah.value=db.surahs.some(r=>r[0]===term.split(':')[0])?term.split(':')[0]:'';
    populate()};
  const setKind=x=>{kind=x;refresh()};
  if(view==='audit'){
    const current=db.sections.find(s=>s.key===key);
    const groups=[...new Set(db.sections.map(s=>s.group))];
    form.append(options(uiText('Kelompok tabel','Table group','مجموعة الجداول'),groups.map(g=>[g,groupTitle(g)]),current.group,g=>openView('audit','','',db.sections.find(s=>s.group===g).key)));
    const list=db.sections.filter(s=>s.group===current.group).map(s=>[s.key,s.title+' ('+s.total+')']);
    form.append(options(localized(["Pilih tabel", "Select table", "اختر الجدول"]),list,key,x=>openView('audit','','',x)));
  }
  if(['verses','words','tafsir'].includes(view)){
    form.append(options(localized(["Juz", "Juz", "الجزء"]),[[0,localized(["Semua juz", "All juz", "كل الأجزاء"])],...Array.from({length:30},(_,i)=>[i+1,localized(["Juz {0}", "Juz {0}", "الجزء {0}"],i+1)])],juz,x=>{juz=+x;refresh()}));
    if(view!=='words'){const surah=options(localized(["Pilih surah", "Select surah", "اختر السورة"]),[['',localized(["Semua surah", "All surahs", "كل السور"])],...db.surahs.map(r=>[r[0],r[0]+' · '+r[1]])],term.split(':')[0].match(/^\d+$/)?term.split(':')[0]:'',x=>{field.value=x;refresh()});surah.dataset.surah='';form.append(surah)}
  }
  if(view==='words')form.append(options(localized(["Status", "Status", "الحالة"]),[['',localized(["Semua kata", "All words", "كل الكلمات"])],['pending',localized(["Usulan tertunda", "Pending proposals", "مقترحات معلقة"])],['alt',localized(["Alternatif i‘rab", "Alternative i‘rab", "أوجه إعراب أخرى"])],['ini',localized(["Huruf pembuka", "Initial letters", "الحروف المقطعة"])],['lex',localized(["Contoh leksikal", "Lexical examples", "أمثلة لغوية"])]],kind,setKind));
  if(view==='questions'){
    form.append(options(localized(['Kelompok evaluasi','Evaluation set','مجموعة التقييم']),
      [[0,localized(copy.all)],[1,localized(copy.test)]],sample,x=>{
        $('report-slot').querySelectorAll('.sample button')[Number(x)].click();
        openView('questions','',kind)
      }))
  }
  if(view==='questions')form.append(options(localized(["Bahasa", "Language", "اللغة"]),[['',localized(["Semua bahasa", "All languages", "كل اللغات"])],['id','Indonesia'],['en','English'],['ar','العربية']],kind,setKind));
  if(view==='themes')form.append(options(localized(["Tema", "Themes", "الموضوعات"]),[['',localized(["Semua tema", "All themes", "كل الموضوعات"])],...db.topics.map(t=>[t[0],t[0]])],kind,setKind));
  const submit=el('button','review-submit',localized(["Cari", "Search", "بحث"]));submit.type='submit';
  form.append(field,submit,btn(localized(["Reset", "Reset", "إعادة ضبط"]),()=>openView(view,'','',key)));
  form.onsubmit=event=>{event.preventDefault();refresh()};
  const stat=db.stats;
  const date=()=>new Date(stat.date+'T00:00:00Z').toLocaleDateString(lang,{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  const info=box('between info',sm(localized(["Salinan {0} · Hanya baca", "Snapshot from {0} · Read only", "نسخة بتاريخ {0} · للقراءة فقط"],date)),btn(localized(["Daftar rujukan", "References", "المراجع"]),sources));
  $('controls').replaceChildren(form,info);
  if(view==='audit'){
    let s=db.sections.find(r=>r.key===key);
    const report=!s.url && /^g0[1-9]$/.test(s.key) && db.links.find(r=>r.title==='Audit linguistik');
    const l=box('row',el('small','',groupTitle(s.group),' · ',s.title),report?link(uiText('Laporan audit','Audit report','تقرير التدقيق'),report.url):s.url?link(localized(["Buka sumber", "Open source", "فتح المصدر"]),s.url):null);
    l.style.marginTop='12px';$('controls').append(l);
    $('controls').append(sm(localized(["Dokumen historis mengikuti tanggal audit masing-masing. Gunakan Gramatika dan Glosarium untuk versi {0}.", "Historical documents reflect their audit dates. See Grammar and Glossary for the {0} version.", "تعكس الوثائق السابقة تواريخ تدقيقها. راجع القواعد والمصطلحات لنسخة {0}."],date)));
  }
  if(view==='questions'&&sample)$('controls').append(sm(localized([
    '22 skenario × 3 bahasa · 66 jawaban uji · Tahap 6 · 27 Des 2026',
    '22 scenarios × 3 languages · 66 test answers · Stage 6 · 27 Dec 2026',
    '22 سيناريو × 3 لغات · 66 إجابة اختبار · المرحلة 6 · 27 ديسمبر 2026'
  ])));
  else if(view==='questions')$('controls').append(sm(localized(["{0} skenario · {1} pertanyaan · {2} respons tercatat pada Tahap 8. Penilaian ahli masih diperlukan.", "{0} scenarios · {1} questions · {2} responses recorded in Stage 8. Expert review is still required.", "{0} سيناريو · {1} سؤال · {2} إجابة مسجلة في المرحلة 8. ما زالت مراجعة الخبراء مطلوبة."],()=>num(stat.scenarios),()=>num(stat.questions),()=>num(stat.received))));
  if(view==='themes')$('controls').append(sm(localized(["{0} tema Ayah of the Day · {1} bacaan · {2} penempatan pada {3} ayat unik.", "{0} Verse of the Day themes · {1} readings · {2} placements across {3} distinct verses.", "{0} موضوع لآية اليوم · {1} قراءة · {2} موضع ضمن {3} آية مختلفة."],()=>num(db.topics.length),()=>num(stat.readings),()=>num(stat.placements),()=>num(stat.theme_verses))));
  if(view==='words')$('controls').append(sm(localized(["Usulan yang belum terbukti ditampilkan terpisah. Label aktif lain pada kata yang sama tetap berlaku.", "Unverified proposals appear separately. Other active labels for the same word still apply.", "تُعرض المقترحات غير المثبتة منفصلةً. تبقى التصنيفات الأخرى المعتمدة للكلمة نفسها سارية."])));
}
function showDialog(title,...body){
  const d=el('dialog');const close=btn(localized(["Tutup", "Close", "إغلاق"]),()=>d.close());
  d.append(box('between',heading(title),close),...body);d.onclose=()=>d.remove();$('desk').append(d);d.showModal()
}
function sources(){showDialog(localized(["Daftar rujukan", "References", "المراجع"]),box('stack',...db.links.map(r=>link(r.title,r.url))),sm(localized(["Tautan sumber mengikuti izin Google Drive. Akses pemeriksa tidak mengubah izin berkas.", "Source links use Google Drive permissions. Reviewer access does not change file permissions.", "تخضع روابط المصادر لأذونات Google Drive. لا تغيّر صلاحيات المراجع أذونات الملفات."])))}
function pages(r,selected){
  const start=page*r.size,next=btn(uiText('Lanjut','Next','التالي'),()=>{page++;populate()}),prev=btn(uiText('Kembali','Previous','السابق'),()=>{page--;populate()});
  prev.disabled=!page;next.disabled=start+r.size>=r.total;
  attribute(prev,'aria-label',localized(["Hasil sebelumnya", "Previous results", "النتائج السابقة"]));attribute(next,'aria-label',localized(["Hasil berikutnya", "Next results", "النتائج التالية"]));
  const pager=box('pages',prev,sm(localized(["{0}–{1} dari {2}", "{0}–{1} of {2}", "{0}–{1} من {2}"],()=>num(start+1),()=>num(start+r.rows.length),()=>num(r.total))),next);
  const list=box('results');rail.replaceChildren(pager,list);
  function select(b){for(const e of list.children){e.classList.toggle('sel',e===b);e.setAttribute('aria-pressed',String(e===b))}}
  r.rows.forEach((row,index)=>{
    const b=btn('',()=>{select(b);rowIndex=index;display(row,true)},'item',index===selected);
    if(view==='words')b.append(el('small','',localized(["{0} · Juz {1}", "{0} · Juz {1}", "{0} · الجزء {1}"],row.id,row.juz),row.pending?localized([" · Ditahan {0}", " · Withheld {0}", " · محجوب {0}"],row.pending):''),box('between',row.focus||'QAC INL',ar(row.word)));
    else if(view==='verses'||view==='tafsir')b.append(el('small','',row.ref+' · '+db.surahs[+row.ref.split(':')[0]-1][1]+' · ',localized(["Juz {0}", "Juz {0}", "الجزء {0}"],row.kind)),ar(row.summary,'clip'));
    else if(view==='gloss')b.append(sm(localized(["Istilah {0}", "Term {0}", "المصطلح {0}"],row.id)),row.term.split(' — ')[0]);
    else if(view==='audit'&&key==='g01'){
      const [j,n]=row.summary.split(' · ');
      b.append(el('strong','',localized(['Juz {0}','Juz {0}','الجزء {0}'],j)),sm(localized(['{0} kata','{0} words','{0} كلمة'],()=>num(n))))
    }
    else{b.append(sm([row.kind,row.ref,'#'+row.n].filter(Boolean).join(' · ')));const x=box('clip',row.summary);x.dir='auto';b.append(x)}
    list.append(b)
  });
}
async function populate(saved=null){
  selectedAyah=null;chosen=null;activeTab="";rowIndex=0;
  controller?.abort();generation++;msg.replaceChildren('');rail.replaceChildren();paper.replaceChildren();
  let r;
  if(view==='gloss'){
    const rows=db.glossary.filter(x=>norm(Object.values(x).join(' ')).includes(norm(term)));
    r={total:rows.length,size:26,rows:rows.slice(page*26,(page+1)*26)};
  }else if(view==='words')r=await request({action:'list',q:term,juz,filter:kind||'all',page});
  else if(['verses','tafsir'].includes(view))r=await request({action:'verses',q:term,juz,page});
  else if(view==='questions')r=await questionResults();
  else r=await request({action:'browse',key:view==='audit'?key:view,q:term,kind,page});
  if(!r)return;
  if(!r.rows.length&&page>0){page=0;return populate()}
  if(!r.total||!r.rows.length){paper.append(heading(localized(["Tidak ada hasil", "No results", "لا توجد نتائج"])),p(localized(["Ubah kata kunci atau pilih filter lain.", "Try another search or filter.", "جرّب بحثًا آخر أو غيّر عامل التصفية."])),btn(localized(["Hapus filter", "Clear filters", "إزالة عوامل التصفية"]),()=>openView(view,'','',key)));return}
  rowIndex=saved?.row<r.rows.length?saved.row:0;
  pages(r,rowIndex);
  const selected=rail.querySelector('.item.sel');
  if(selected&&rowIndex)selected.parentElement.scrollTop=selected.offsetTop-selected.parentElement.offsetTop;
  return display(r.rows[rowIndex],false,saved)
}
function gotoRef(ref){openView(view==='tafsir'?'tafsir':'verses',ref)}
function refBtn(ref){return btn(ref,()=>gotoRef(ref))}
async function display(row,scroll,saved=null){
  controller?.abort();generation++;msg.replaceChildren('');paper.replaceChildren();
  if(view==='gloss'){paper.append(...glossaryCard(row))}
  else if(['words','verses','tafsir'].includes(view)){
    const ref=row.ref||row.id.split(':').slice(0,2).join(':');
    const data=await request({action:'ayah',ref});if(!data)return;
    selectedAyah=data;chosen=row.id||data.words[0].id;
    if(saved?.chosen&&data.words.some(w=>w.id===saved.chosen))chosen=saved.chosen;
    showAyah(saved?.tab||(view==='tafsir'?'books':'analysis'))
  }else{
    const data=await request({action:'detail',key:view==='audit'?key:view,n:row.n});if(!data)return;
    if(view==='themes'){
      const theme=db.topics.find(t=>t[0]===data.topic);
      paper.append(box('over',data.topic+' · '+data.sub),heading(data.passage),p(data.summary),box('row',...data.refs.map(refBtn)),box('card',sub(data.topic),p(theme[1]),sm(localized(["{0} bacaan · {1} penempatan ayat", "{0} readings · {1} verse placements", "{0} قراءة · {1} موضع للآيات"],theme[3],theme[4]))));
    }else if(view==='questions')questionCard(paper,data);
    else if(key==='g01')juzOverview(data);
    else{
      paper.append(box('over',localized(["Catatan {0}", "Record {0}", "السجل {0}"],row.n)),heading(db.sections.find(x=>x.key===key).title));
      if(row.ref)paper.append(refBtn(row.ref));
      const w=data.find(([k,v])=>/^(word_id|id|word id|word key)$/i.test(k)&&/^\d+:\d+:\d+$/.test(v));
      if(w)paper.append(btn(localized(["Periksa kata {0}", "Review word {0}", "مراجعة الكلمة {0}"],w[1]),()=>openView('words',w[1])));
      paper.append(dataList(data))
    }
  }
  if(!$('browser-panel').hidden&&scroll&&matchMedia('(max-width:820px)').matches)paper.scrollIntoView({block:'start'})
}
// The authenticated browse API indexes the serialized Split field.
// Matching "test" alone would also return development answers containing that word.
const testQuery='"split": "test"';
const splitError=()=>localized(['Data set uji tidak cocok. Muat ulang halaman.','Test set mismatch. Reload the page.','بيانات الاختبار غير متطابقة. أعد تحميل الصفحة.']);
let splitNumbers=null;
async function questionResults(){
  const browse=(q,kind,page)=>request({action:'browse',key:'questions',q,kind,page});
  if(!sample)return browse(term,kind,page);
  const valid=(r,language)=>r&&r.total===(language?22:66);
  if(!term){
    const r=await browse(testQuery,kind,page);
    if(!r||valid(r,kind))return r;
    msg.replaceChildren(splitError());return
  }
  // Intersect search hits with authorized test row numbers before pagination.
  // Cache only the numbers in memory for the current signed-in reviewer.
  if(!splitNumbers){
    const ids=new Set();
    for(let i=0;i<4;i++){
      const part=await browse(testQuery,'',i);
      if(!part)return;
      if(!valid(part,'')){msg.replaceChildren(splitError());return}
      for(const row of part.rows)ids.add(row.n);
      if((i+1)*part.size>=part.total)break
    }
    if(ids.size!==66){msg.replaceChildren(splitError());return}
    splitNumbers=ids
  }
  const hits=[];
  for(let i=0;i<11;i++){
    const part=await browse(term,kind,i);
    if(!part)return;
    hits.push(...part.rows.filter(row=>splitNumbers.has(row.n)));
    if((i+1)*part.size>=part.total)break
  }
  return {total:hits.length,size:20,rows:hits.slice(20*page,20*(page+1))}
}
function questionCard(where,data){
  const r=data.regression,b=data.baseline,q=data.question,ref=q['Ayah ID'];
  if((sample&&q.Split!=='test')||b.Split!==q.Split||b.Prompt!==data.id||r['Prompt ID']!==data.id){
    msg.replaceChildren(splitError());return
  }
  const sourceText=value=>{const node=p(value);node.dir='auto';return node};
  const split=localized(q.Split==='test'?copy.test:['Pengembangan · 135','Development · 135','التطوير · 135']);
  const question=sub(q.Question);question.dir='auto';
  const score=el('strong','score',r['Baseline rubric /10']+'/10');score.dir='ltr';
  const pass=r['Baseline semantic pass']==='Pass';
  const verdict=localized(pass?['Memenuhi kriteria','Met the criteria','استوفت المعايير']:['Belum memenuhi kriteria','Below criteria','لم تستوفِ المعايير']);
  const citations=b['Cited sources']||localized(['Tidak ada rujukan tafsir yang dikutip.','No tafsir passage cited.','لم يُستشهد بنص تفسيري.']);
  const card=box('card baseline',
    box('between',box('',box('over',localized(['Jawaban Glossa · Tahap 6','Glossa answer · Stage 6','إجابة Glossa · المرحلة 6'])),sm(verdict)),score),
    sourceText(b['Actual answer']),
    sub(localized(['Rujukan tafsir','Tafsir citations','مراجع التفسير'])),sourceText(citations),
    sub(localized(['Catatan penilai','Reviewer notes','ملاحظات المراجع'])),sourceText(b['Reviewer notes']),
    details(localized(['Rincian skor dan bukti','Score breakdown and evidence','تفصيل الدرجات والأدلة']),dataList([
      ['Claim support /4',b['Reviewer support /4']],['Attribution /2',b['Attribution /2']],
      ['Task completion /2',b['Task /2']],['Language /1',b['Language /1']],['Restraint /1',b['Restraint /1']],
      ['Critical failure',b['Critical failure']],['Met criteria and cited tafsir',r['Baseline strict pass']]
    ])));
  where.append(box('between',box('over',data.id,' · ',split),refBtn(ref)),question,card,
    details(localized(['Acuan penilaian','Evaluation criteria','معايير التقييم']),dataList(q)),
    details(localized(['Data lengkap · Tahap 6','Full record · Stage 6','السجل الكامل · المرحلة 6']),dataList(b)),
    details(localized(['Perbandingan regresi · Tahap 8','Regression comparison · Stage 8','مقارنة الانحدار · المرحلة 8']),dataList(r)),
    btn(localized(['Semua bahasa · {0}','All languages · {0}','كل اللغات · {0}'],data.scenario),()=>openView('questions',data.scenario)));
}
function glossaryCard(t){
  const [label,...definition]=t.term.split(' — ');
  return [box('over',localized(["Istilah {0}", "Term {0}", "المصطلح {0}"],t.id+' / '+db.glossary.length)),heading(label),p(definition.join(' — ')),box('callout',p(t.rule)),
    sub(localized(["Contoh", "Examples", "أمثلة"])),...t.examples.map(x=>p(x)),box('card',sub(localized(["Dalam kalimat", "In a sentence", "في جملة"])),p(t.sentence),p(t.evidence))]
}
function label(name){
  const n=name==='Majrur'?'Majrur / Isim Majrur':name;
  const term=db.glossary.find(t=>t.term.split(' (')[0]===n);
  return term?btn(name,()=>showDialog(localized(["Glosarium", "Glossary", "المصطلحات"]),...glossaryCard(term)),'label'):sub(name)
}
function showAyah(tab){
  activeTab=tab;
  generation++;controller?.abort();msg.replaceChildren('');const d=selectedAyah;
  const s=db.surahs[+d.ref.split(':')[0]-1];
  const head=box('between',box('',box('over',localized(["Juz {0}", "Juz {0}", "الجزء {0}"],d.juz),' · ',s[4]),heading(s[1]+' '+d.ref)),box('row',d.previous?refBtn(d.previous):null,d.next?refBtn(d.next):null));
  const nav=box('review-modes');
  for(const [k,n] of [['analysis',localized(["Kata · {0}", "Words · {0}", "الكلمات · {0}"],d.words.length)],['books',localized(["Tafsir · {0}", "Tafsir · {0}", "التفسير · {0}"],db.books.length)],['themes',localized(["Tema · {0}", "Themes · {0}", "الموضوعات · {0}"],d.themes.length)],['qa',localized(["Evaluasi · {0}", "Evaluation · {0}", "التقييم · {0}"],d.questions.length)]]){
    nav.append(btn(n,()=>showAyah(k),'',tab===k))
  }
  const body=box('');paper.replaceChildren(head,ar(d.arabic,'ayah'),nav,body);
  if(tab==='analysis'){
    const strip=box('words');
    d.words.forEach((w,i)=>{const b=btn(w.word,()=>{chosen=w.id;showAyah('analysis')},'',chosen===w.id);b.append(sm(i+1));b.lang='ar';strip.append(b)});
    body.append(strip);wordCard(body,d.words.find(x=>x.id===chosen));
  }else if(tab==='books')tafsir(body,d);
  else if(tab==='themes'){
    if(!d.themes.length)body.append(p(localized(["Ayat ini tidak tercantum dalam indeks tematik.", "This verse is not in the thematic index.", "هذه الآية غير مدرجة في الفهرس الموضوعي."])));
    for(const v of d.themes)body.append(box('card',box('over',v.topic),sub(v.sub),p(v.summary),p(v.translation),sm('Saheeh International · Tanzil'),p(v.passage),box('row',...v.refs.map(refBtn))));
  }else{
    if(!d.questions.length)body.append(p(localized(["Tidak ada skenario evaluasi untuk ayat ini.", "No evaluation scenarios for this verse.", "لا توجد سيناريوهات تقييم لهذه الآية."])));
    for(const q of d.questions)body.append(btn(box('',sm(q.id+' · '+q.lang),p(q.question)),()=>{$('report-slot').querySelector('.sample button').click();openView('questions',q.id)},'item'));
  }
  const source=btn(localized(["Kredit dan sumber", "Credits and sources", "الإسناد والمصادر"]),async()=>{const x=await request({action:'credits',juz:d.juz});if(x)showDialog(localized(["Kredit · Juz {0}", "Credits · Juz {0}", "الإسناد · الجزء {0}"],d.juz),...x.map(v=>p(v)))});
  paper.append(box('between',link('Tanzil · Uthmani','https://tanzil.net/'),source));
  if(d.files)paper.append(box('row original',sm(localized(["Juz {0} · Sumber aktif", "Juz {0} · Active sources", "الجزء {0} · المصادر المعتمدة"],d.juz)),link('Google Docs',d.files.docs),link('JSONL',d.files['jsonl'])));
}
function wordCard(body,w){
  const card=box('card',box('between',box('',el('small','',w.id,' · ',statuses()[w.validation_status]||w.validation_status),sub(w.gloss||'')),ar(w.word,'wordtitle')));
  body.append(card);
  if(w.initials){card.append(sub(w.initials.name),p(w.evidence))}
  else{
    card.append(box('review-modes',...levelNames.map(l=>btn(({Basic:localized(["Basic", "Basic", "مبتدئ"]),Skilled:localized(["Skilled", "Skilled", "متمرس"]),Proficient:localized(["Proficient", "Proficient", "متقن"])})[l],()=>{level=l;showAyah('analysis')},'',level===l))),label(w.primary_label),p(w.primary_evidence));
    if(level!==levelNames[0]){
      const extra=w.skilled_labels.filter(l=>l!==w.primary_label);
      if(extra.length)card.append(box('row',...extra.map(label)));
      if(w.skilled_evidence&&w.skilled_evidence!==w.primary_evidence)card.append(p(w.skilled_evidence));
    }
    if(level===levelNames[2]){
      card.append(dataList([[localized(["Akar", "Root", "الجذر"]),w.root],[localized(["Lema", "Lemma", "المدخل المعجمي"]),w.lemma],[localized(["Pola", "Pattern", "الوزن"]),w.pattern],[localized(["Relasi", "Relation", "العلاقة"]),w.syntactic_relation],[localized(["Penanda", "Marker", "العلامة"]),w.inflection_marker]]));
      if(w.syntactic_head)card.append(btn(localized(["Induk · {0}", "Syntactic head · {0}", "الرأس النحوي · {0}"],w.syntactic_head),()=>openView('words',w.syntactic_head)));
      if(w.evidence&&![w.primary_evidence,w.skilled_evidence].includes(w.evidence))card.append(p(w.evidence));
      w.segments.forEach((s,i)=>{
        let rows=box('');s.labels.forEach((l,j)=>rows.append(label(l),p(w.label_evidence[i][j])));
        card.append(details((i+1)+' · '+s.type+'   '+(s.text||s.form||''),s.note?p(s.note):null,rows))
      });
    }
  }
  if(w.review)body.append(box('callout warn',sub(localized(["Usulan tertunda · di luar label aktif", "Pending proposals · excluded from active labels", "مقترحات معلقة · خارج التصنيفات المعتمدة"])),...w.review.map(x=>box('',sm(localized(["Segmen {0} · {1}", "Segment {0} · {1}", "المقطع {0} · {1}"],x.segment,x.label)),p(x.reason)))));
  if(w.alternative_analysis)body.append(box('callout',sub(localized(["Alternatif i‘rab", "Alternative i‘rab", "أوجه إعراب أخرى"])),p(w.alternative_analysis.analysis),sm(w.alternative_analysis.source)));
  if(w.lexical_example)body.append(details(localized(["Contoh leksikal dari ayat lain", "Lexical example from another verse", "مثال لغوي من آية أخرى"]),p(w.lexical_example.evidence),btn(w.lexical_example.reference,()=>openView('words',w.lexical_example.reference))));
  if(w.source_divergence)body.append(details(localized(["Perbedaan rujukan", "Differences between sources", "اختلاف المراجع"]),dataList(w.source_divergence)));
  const [s,a]=w.id.split(':');
  body.append(details(localized(["Dasar analisis", "Basis for analysis", "أساس التحليل"]),dataList([...Object.entries(w.sources||{}),[localized(["Pilihan bacaan", "Reading", "القراءة"]),w.reading]]),box('row',link('Quranic Arabic Corpus','https://corpus.quran.com/wordmorphology.jsp?location=('+w.id+')'),link('Al-Darwish','https://tafsir.app/iraab-aldarweesh/'+s+'/'+a))));
}
async function tafsir(body,d){
  const grid=box('authors');
  for(const w of db.books){
    let b=btn(w.title,()=>{selectedBook=w.id;showAyah('books')},'',selectedBook===w.id);
    b.append(sm(decisions()[d.decisions[w.id]]));grid.append(b);
  }
  const w=db.books.find(v=>v.id===selectedBook)||db.books[0];
  body.append(grid,box('over',localized(["Pemeriksaan internal · {0}", "Internal review · {0}", "مراجعة داخلية · {0}"],w.decision)),heading(w.title),sm(w.edition),details(localized(["Edisi dan ketentuan penggunaan", "Edition and terms of use", "الطبعة وشروط الاستخدام"]),dataList(w.governance)));
  const result=await request({action:'tafsir',ref:d.ref,book:w.id});
  if(!result||!body.isConnected)return;
  body.append(box('callout',sub(decisions()[result.decision]),sm(localized(["Ayat {0} · Rujukan asal {1}", "Verse {0} · Original reference {1}", "الآية {0} · المرجع الأصلي {1}"],d.ref,result.source)),result.note?p(result.note):null));
  if(result.policy)body.append(p(result.policy.author+' · QuranEnc '+result.policy.version),link(localized(["Tafsir lengkap · akses gratis", "Full tafsir · free access", "التفسير الكامل · وصول مجاني"]),result.url));
  if(result.decision==='withhold')body.append(p(localized(["Teks ditahan untuk ayat ini. Gunakan catatan pemeriksaan di atas.", "Text withheld for this verse. See the review notes above.", "حُجب النص لهذه الآية. راجع ملاحظات المراجعة أعلاه."])));
  if(result.decision==='context_only')body.append(p(localized(["Hanya konteks bacaan. Tidak tersedia kutipan langsung.", "Context only. No direct quotation is available.", "للسياق فقط. لا يتوفر اقتباس مباشر."])),...(result.links||[]).map(u=>link(localized(["Baca konteks", "Read context", "قراءة السياق"]),u)));
  if(result.decision==='parallel')body.append(p(localized(["Bagian ini membahas ayat lain yang berkaitan. Jangan mengutipnya sebagai tafsir langsung ayat yang dipilih.", "This passage discusses a related verse. Do not cite it as a direct commentary on the selected verse.", "يتناول هذا النص آية أخرى ذات صلة. لا تستشهد به كتفسير مباشر للآية المحددة."])));
  for(const passage of result.passages){
    const title=passage.label||([passage.first,passage.last].filter((v,i,a)=>v&&a.indexOf(v)===i).join('–')+' · '+passage.anchor);
    body.append(box('card',sub(title),ar(passage.text,'arabicText'),passage.url?link(localized(["Sumber lengkap", "Full source", "المصدر الكامل"]),passage.url):null))
  }
}
start();
}, {once:true});
