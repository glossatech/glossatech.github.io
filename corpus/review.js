'use strict';
(() => {
const $=id=>document.getElementById(id), cfg=window.GLOSSA_WEB;
const el=(tag,cls,...items)=>{let e=document.createElement(tag);if(cls)e.className=cls;e.append(...items.filter(x=>x!==null&&x!==undefined));return e};
const box=(cls,...x)=>el('div',cls,...x), p=t=>el('p','',t), sm=t=>el('small','',t), heading=t=>el('h2','',t), sub=t=>el('h3','',t);
const num=n=>Number(n).toLocaleString('id-ID'), fmt=x=>typeof x==='object'&&x?Object.entries(x).map(([k,v])=>k+' · '+v).join('   '):String(x??'—');
const ar=(txt,cls='')=>{const e=el('div','ar '+cls,txt);e.lang='ar';e.dir='rtl';return e};
const btn=(t,fn,cls='',selected)=>{const e=el('button',cls+(selected?' sel':''),t);e.type='button';e.onclick=fn;if(selected!==undefined)e.setAttribute('aria-pressed',String(selected));return e};
const link=(name,u)=>{if(!/^https:\/\/(?:quranenc\.com|corpus\.quran\.com|tafsir\.app|tanzil\.net|docs\.google\.com|drive\.google\.com)\//.test(u||''))return sm(name);const a=el('a','',name+' ↗');a.href=u;a.target='_blank';a.rel='noreferrer noopener';return a};
const details=(title,...info)=>el('details','',el('summary','',title),...info);
const dataList=items=>{let dl=el('dl');for(const [k,v] of Array.isArray(items)?items:Object.entries(items)){if(v==null||v==='')continue;const dd=el('dd','',fmt(v));dd.dir='auto';dl.append(el('dt','',k),dd)}return dl};
const options=(label,pairs,now,cb)=>{const s=el('select');s.setAttribute('aria-label',label);let group=s;for(let [k,name] of pairs){if(k===null){group=el('optgroup');group.label=name;s.append(group)}else group.append(new Option(name,k))}s.value=String(now);s.onchange=()=>cb(s.value);return s};
const norm=x=>String(x||'').normalize('NFD').toLowerCase().replace(/[\p{M}‘’'ʿـ]/gu,'').replace(/ٱ/g,'ا').replace(/ى/g,'ي');
const names={verses:'Ayat',words:'Gramatika',tafsir:'Tafsir',gloss:'Glosarium',themes:'Tema',questions:'Evaluasi',audit:'Audit & sumber'};
const decisions={source:'Pemetaan sumber',parallel:'Konteks paralel',adjacent:'Rujukan berdekatan',continuation:'Lanjutan',retain:'Dipertahankan',lexical:'Leksikal saja',withhold:'Ditahan',split:'Dua bagian',single:'Satu bagian',paired:'Dua bagian',context_only:'Konteks saja'};
const statuses={reference_checked:'Diperiksa dengan rujukan',rule_checked:'Diperiksa dengan kaidah',qac_initials:'Huruf pembuka · QAC INL'};
const paper=$('paper'),rail=$('rail'),msg=$('message');
let token='',db,expires=0,timer,controller,generation=0,view,juz,kind,term,page,key,selectedBook=60,level='Basic',chosen,selectedAyah;
try{document.documentElement.classList.toggle('night',localStorage.getItem('glossa-site-theme')==='dark')}catch{}
$('mode').onclick=()=>{let isDark=document.documentElement.classList.toggle('night');try{localStorage.setItem('glossa-site-theme',isDark?'dark':'light')}catch{}};
function clear(message=''){
  token='';db=null;selectedAyah=null;selectedBook=60;level='Basic';term='';chosen=null;expires=0;clearTimeout(timer);controller?.abort();generation++;
  for(const id of ['nav','controls','message','rail','paper','user'])$(id).replaceChildren();
  document.querySelectorAll('dialog').forEach(x=>x.remove());
  $('desk').hidden=$('exit').hidden=true;$('gate').hidden=false;$('notice').textContent=message;
}
function logout(){clear('Anda telah keluar.');window.google?.accounts.id.disableAutoSelect()}
$('exit').onclick=logout;
window.addEventListener('pagehide',()=>clear());
document.addEventListener('visibilitychange',()=>{if(token&&Date.now()>=expires)clear('Sesi berakhir. Masuk kembali.')});
async function request(args){
  if(!token)return;
  if(expires&&Date.now()>=expires){clear('Sesi berakhir. Masuk kembali.');return}
  controller?.abort();controller=new AbortController();const run=++generation;
  msg.textContent='Mengambil data…';
  try{
    const res=await fetch(cfg.service+'/v1/review',{method:'POST',mode:'cors',cache:'no-store',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(args)});
    if(run!==generation)return;
    if(res.status===403){clear('Akun ini tidak terdaftar sebagai pemeriksa. Pilih akun lain.');return}
    if(res.status===401){clear('Sesi tidak valid atau telah berakhir. Silakan masuk kembali.');return}
    if(!res.ok)throw new Error(String(res.status));
    const data=await res.json();if(run!==generation)return;
    msg.textContent='';return data;
  }catch(err){
    if(run!==generation||err.name==='AbortError')return;
    const message=err.message==='404'?'Rujukan tidak ditemukan. Periksa nomor surah, ayat, atau kata.':'Data belum dapat dimuat. Periksa koneksi, lalu coba lagi.';
    if(!db)clear(message);else msg.textContent=message;
  }
}
async function login({credential}){
  clear('Memeriksa izin akun…');token=credential;
  const result=await request({action:'open'});if(!result)return;
  db=result;expires=db.exp*1000;timer=setTimeout(()=>clear('Sesi berakhir. Masuk kembali.'),Math.max(1,expires-Date.now()));
  $('user').textContent=db.email;$('desk').hidden=$('exit').hidden=false;$('gate').hidden=true;
  renderNav();openView('verses');
}
function start(){
  if(window.self!==window.top){$('notice').textContent='Buka portal langsung di situs Glossa.';return}
  if(!cfg||!/^\d+-[\w-]+\.apps\.googleusercontent\.com$/.test(cfg.client)||!/^https:\/\/[a-z0-9.-]+\.run\.app$/.test(cfg.service)){
    $('notice').textContent='Login pemeriksa belum dikonfigurasi.';return;
  }
  const script=el('script');script.src='https://accounts.google.com/gsi/client';script.async=true;
  script.onload=()=>{google.accounts.id.initialize({client_id:cfg.client,callback:login,auto_select:false,ux_mode:'popup'});
    google.accounts.id.renderButton($('signin'),{type:'standard',theme:'outline',size:'large',locale:'id',text:'signin_with',shape:'pill',width:245})};
  script.onerror=()=>{$('notice').textContent='Login Google belum dapat dimuat. Periksa koneksi dan muat ulang halaman.'};
  document.head.append(script);
}
function renderNav(){
  $('nav').replaceChildren(...Object.keys(names).map(k=>btn(names[k],()=>openView(k),'',k===view)));
}
function openView(v,search='',filter='',section='f0_24'){
  view=v;term=search;page=0;juz=0;kind=filter;key=section;selectedAyah=null;
  renderNav();controls();populate();
}
function controls(){
  const form=el('form');const field=el('input');field.type='search';field.dir='auto';field.value=term;field.maxLength=90;
  field.placeholder=({words:'Kata Arab, akar, label, atau 2:168:2',verses:'Cari ayat, nama surah, atau 2:168',tafsir:'Masukkan ayat, misalnya 2:168',themes:'Tema, subtema, atau ayat',questions:'Pertanyaan, ID, atau ayat',gloss:'Istilah Arab, nama label, atau definisi',audit:'Cari dalam tabel ini'})[view];
  field.setAttribute('aria-label',field.placeholder);
  const refresh=()=>{page=0;term=field.value.trim();
    const surah=form.querySelector('select[aria-label="Pilih surah"]');
    if(surah)surah.value=db.surahs.some(r=>r[0]===term.split(':')[0])?term.split(':')[0]:'';
    populate()};
  const setKind=x=>{kind=x;refresh()};
  if(view==='audit'){
    let list=[],prev='';for(const s of db.sections){if(s.group!==prev){prev=s.group;list.push([null,s.group])}list.push([s.key,s.title+' ('+num(s.total)+')'])}
    form.append(options('Pilih tabel',list,key,x=>openView('audit','','',x)));
  }
  if(['verses','words','tafsir'].includes(view)){
    form.append(options('Juz',[[0,'Semua juz'],...Array.from({length:30},(_,i)=>[i+1,'Juz '+(i+1)])],juz,x=>{juz=+x;refresh()}));
    if(view!=='words')form.append(options('Pilih surah',[['','Semua surah'],...db.surahs.map(r=>[r[0],r[0]+' · '+r[1]])],term.split(':')[0].match(/^\d+$/)?term.split(':')[0]:'',x=>{field.value=x;refresh()}));
  }
  if(view==='words')form.append(options('Status',[['','Semua kata'],['pending','Usulan tertunda'],['alt','Alternatif i‘rab'],['ini','Huruf pembuka'],['lex','Contoh leksikal']],kind,setKind));
  if(view==='questions')form.append(options('Bahasa',[['','Semua bahasa'],['id','Indonesia'],['en','English'],['ar','العربية']],kind,setKind));
  if(view==='themes')form.append(options('Tema',[['','Semua tema'],...db.topics.map(t=>[t[0],t[0]])],kind,setKind));
  const submit=el('button','primary','Cari');submit.type='submit';
  form.append(field,submit,btn('Reset',()=>openView(view,'','',key)));
  form.onsubmit=event=>{event.preventDefault();refresh()};
  const stat=db.stats, stats=box('numbers');
  const date=new Date(stat.date+'T00:00:00Z').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  for(const [k,n,t,filter]of [['verses',stat.ayahs,'ayat'],['words',stat.words,'kata'],['tafsir',db.books.length,'tafsir'],['gloss',stat.terms,'istilah'],['words',stat.flagged,'kata tertunda','pending'],['words',stat.alternatives,'alternatif','alt']]){
    const b=btn('',()=>openView(k,'',filter));b.append(el('strong','',num(n)),t);stats.append(b)
  }
  const info=box('between info',sm('Salinan '+date+' · Hanya baca'),btn('Daftar rujukan',sources));
  $('controls').replaceChildren(stats,form,info);
  if(view==='audit'){
    let s=db.sections.find(r=>r.key===key);
    const l=box('row',sm(s.group+' · '+s.title),s.url?link('Buka sumber',s.url):null);
    l.style.marginTop='12px';$('controls').append(l);
    $('controls').append(sm('Dokumen historis mengikuti tanggal audit masing-masing. Gunakan Gramatika dan Glosarium untuk versi '+date+'.'));
  }
  if(view==='questions')$('controls').append(sm(num(stat.scenarios)+' skenario · '+num(stat.questions)+' pertanyaan · '+num(stat.received)+' respons tercatat pada Tahap 8. Penilaian ahli masih diperlukan.'));
  if(view==='themes')$('controls').append(sm(num(db.topics.length)+' tema Ayah of the Day · '+num(stat.readings)+' bacaan · '+num(stat.placements)+' penempatan pada '+num(stat.theme_verses)+' ayat unik.'));
  if(view==='words')$('controls').append(sm('Usulan yang belum terbukti ditampilkan terpisah. Label aktif lain pada kata yang sama tetap berlaku.'));
}
function showDialog(title,...body){
  const d=el('dialog');const close=btn('Tutup',()=>d.close());
  d.append(box('between',heading(title),close),...body);d.onclose=()=>d.remove();document.body.append(d);d.showModal()
}
function sources(){showDialog('Daftar rujukan',box('stack',...db.links.map(r=>link(r.title,r.url))),sm('Tautan sumber mengikuti izin Google Drive. Akses pemeriksa tidak mengubah izin berkas.'))}
function pages(r){
  const start=page*r.size,next=btn('›',()=>{page++;populate()}),prev=btn('‹',()=>{page--;populate()});
  prev.disabled=!page;next.disabled=start+r.size>=r.total;
  prev.setAttribute('aria-label','Hasil sebelumnya');next.setAttribute('aria-label','Hasil berikutnya');
  const pager=box('pages',prev,sm(num(start+1)+'–'+num(start+r.rows.length)+' dari '+num(r.total)),next);
  const list=box('results');rail.replaceChildren(pager,list);
  function select(b){for(const e of list.children){e.classList.toggle('sel',e===b);e.setAttribute('aria-pressed',String(e===b))}}
  r.rows.forEach((row,index)=>{
    const b=btn('',()=>{select(b);display(row,true)},'item',index===0);
    if(view==='words')b.append(sm(row.id+' · Juz '+row.juz+(row.pending?' · Ditahan '+row.pending:'')),box('between',row.focus||'QAC INL',ar(row.word)));
    else if(view==='verses'||view==='tafsir')b.append(sm(row.ref+' · '+db.surahs[+row.ref.split(':')[0]-1][1]+' · Juz '+row.kind),ar(row.summary,'clip'));
    else if(view==='gloss')b.append(sm('Istilah '+row.id),row.term.split(' — ')[0]);
    else{b.append(sm([row.kind,row.ref,'#'+row.n].filter(Boolean).join(' · ')));const x=box('clip',row.summary);x.dir='auto';b.append(x)}
    list.append(b)
  });
}
async function populate(){
  controller?.abort();generation++;msg.textContent='';rail.replaceChildren();paper.replaceChildren();
  let r;
  if(view==='gloss'){
    const rows=db.glossary.filter(x=>norm(Object.values(x).join(' ')).includes(norm(term)));
    r={total:rows.length,size:26,rows:rows.slice(page*26,(page+1)*26)};
  }else if(view==='words')r=await request({action:'list',q:term,juz,filter:kind||'all',page});
  else if(['verses','tafsir'].includes(view))r=await request({action:'verses',q:term,juz,page});
  else r=await request({action:'browse',key:view==='audit'?key:view,q:term,kind,page});
  if(!r)return;
  if(!r.total){paper.append(heading('Tidak ada hasil'),p('Ubah kata kunci atau pilih filter lain.'),btn('Hapus filter',()=>openView(view,'','',key)));return}
  pages(r);display(r.rows[0],false)
}
function gotoRef(ref){openView(view==='tafsir'?'tafsir':'verses',ref)}
function refBtn(ref){return btn(ref,()=>gotoRef(ref))}
async function display(row,scroll){
  controller?.abort();generation++;msg.textContent='';paper.replaceChildren();
  if(view==='gloss'){paper.append(...glossaryCard(row))}
  else if(['words','verses','tafsir'].includes(view)){
    const ref=row.ref||row.id.split(':').slice(0,2).join(':');
    const data=await request({action:'ayah',ref});if(!data)return;
    selectedAyah=data;chosen=row.id||data.words[0].id;
    showAyah(view==='tafsir'?'books':'analysis')
  }else{
    const data=await request({action:'detail',key:view==='audit'?key:view,n:row.n});if(!data)return;
    if(view==='themes'){
      const theme=db.topics.find(t=>t[0]===data.topic);
      paper.append(box('over',data.topic+' · '+data.sub),heading(data.passage),p(data.summary),box('row',...data.refs.map(refBtn)),box('card',sub(data.topic),p(theme[1]),sm(theme[3]+' bacaan · '+theme[4]+' penempatan ayat')));
    }else if(view==='questions')questionCard(paper,data);
    else{
      paper.append(box('over','Catatan '+row.n),heading(db.sections.find(x=>x.key===key).title));
      if(row.ref)paper.append(refBtn(row.ref));
      const w=data.find(([k,v])=>/^(word_id|id|word id|word key)$/i.test(k)&&/^\d+:\d+:\d+$/.test(v));
      if(w)paper.append(btn('Periksa kata '+w[1],()=>openView('words',w[1])));
      paper.append(dataList(data))
    }
  }
  if(scroll&&matchMedia('(max-width:820px)').matches)paper.scrollIntoView({block:'start'})
}
function questionCard(where,data){
  const r=data.regression,ref=data.question['Ayah ID'];
  where.append(box('between',box('over',data.id),refBtn(ref)),sub(data.question.Question),details('Acuan penilaian',dataList(data.question)),
  box('card',sub('Regresi · Tahap 8'),sm(r['Live status']||'Status belum tersedia'),p(r['Stage 8 answer']||'Belum ada jawaban untuk dinilai.'),details('Skor dan bukti',dataList(r))),
  details('Jawaban pembanding · Tahap 6',dataList(data.baseline)),btn('Semua bahasa · '+data.scenario,()=>openView('questions',data.scenario)));
}
function glossaryCard(t){
  const [label,...definition]=t.term.split(' — ');
  return [box('over','Istilah '+t.id+' / '+db.glossary.length),heading(label),p(definition.join(' — ')),box('callout',p(t.rule)),
    sub('Contoh'),...t.examples.map(x=>p(x)),box('card',sub('Dalam kalimat'),p(t.sentence),p(t.evidence))]
}
function label(name){
  const n=name==='Majrur'?'Majrur / Isim Majrur':name;
  const term=db.glossary.find(t=>t.term.split(' (')[0]===n);
  return term?btn(name,()=>showDialog('Glosarium',...glossaryCard(term)),'label'):sub(name)
}
function showAyah(tab){
  generation++;controller?.abort();msg.textContent='';const d=selectedAyah;
  const s=db.surahs[+d.ref.split(':')[0]-1];
  const head=box('between',box('',box('over','Juz '+d.juz+' · '+s[4]),heading(s[1]+' '+d.ref)),box('row',d.previous?refBtn(d.previous):null,d.next?refBtn(d.next):null));
  const nav=box('modes');
  for(const [k,n] of [['analysis','Kata · '+d.words.length],['books','Tafsir · '+db.books.length],['themes','Tema · '+d.themes.length],['qa','Evaluasi · '+d.questions.length]]){
    nav.append(btn(n,()=>showAyah(k),'',tab===k))
  }
  const body=box('');paper.replaceChildren(head,ar(d.arabic,'ayah'),nav,body);
  if(tab==='analysis'){
    const strip=box('words');
    d.words.forEach((w,i)=>{const b=btn(w.word,()=>{chosen=w.id;showAyah('analysis')},'',chosen===w.id);b.append(sm(i+1));b.lang='ar';strip.append(b)});
    body.append(strip);wordCard(body,d.words.find(x=>x.id===chosen));
  }else if(tab==='books')tafsir(body,d);
  else if(tab==='themes'){
    if(!d.themes.length)body.append(p('Ayat ini tidak tercantum dalam indeks tematik.'));
    for(const v of d.themes)body.append(box('card',box('over',v.topic),sub(v.sub),p(v.summary),p(v.translation),sm('Saheeh International · Tanzil'),p(v.passage),box('row',...v.refs.map(refBtn))));
  }else{
    if(!d.questions.length)body.append(p('Tidak ada skenario evaluasi untuk ayat ini.'));
    for(const q of d.questions)body.append(btn(box('',sm(q.id+' · '+q.lang),p(q.question)),()=>openView('questions',q.id),'item'));
  }
  const source=btn('Kredit dan sumber',async()=>{const x=await request({action:'credits',juz:d.juz});if(x)showDialog('Kredit · Juz '+d.juz,...x.map(v=>p(v)))});
  paper.append(box('between',link('Tanzil · Uthmani','https://tanzil.net/'),source));
  if(d.files)paper.append(box('row original',sm('Juz '+d.juz+' · Sumber aktif'),link('Google Docs',d.files.docs),link('JSONL',d.files['jsonl'])));
}
function wordCard(body,w){
  const card=box('card',box('between',box('',sm(w.id+' · '+statuses[w.validation_status]),sub(w.gloss||'')),ar(w.word,'wordtitle')));
  body.append(card);
  if(w.initials){card.append(sub(w.initials.name),p(w.evidence))}
  else{
    card.append(box('modes',...['Basic','Skilled','Proficient'].map(l=>btn(l,()=>{level=l;showAyah('analysis')},'',level===l))),label(w.primary_label),p(w.primary_evidence));
    if(level!=='Basic'){
      const extra=w.skilled_labels.filter(l=>l!==w.primary_label);
      if(extra.length)card.append(box('row',...extra.map(label)));
      if(w.skilled_evidence&&w.skilled_evidence!==w.primary_evidence)card.append(p(w.skilled_evidence));
    }
    if(level==='Proficient'){
      card.append(dataList({'Akar':w.root,'Lema':w.lemma,'Pola':w.pattern,'Relasi':w.syntactic_relation,'Penanda':w.inflection_marker}));
      if(w.syntactic_head)card.append(btn('Induk · '+w.syntactic_head,()=>openView('words',w.syntactic_head)));
      if(w.evidence&&![w.primary_evidence,w.skilled_evidence].includes(w.evidence))card.append(p(w.evidence));
      w.segments.forEach((s,i)=>{
        let rows=box('');s.labels.forEach((l,j)=>rows.append(label(l),p(w.label_evidence[i][j])));
        card.append(details((i+1)+' · '+s.type+'   '+(s.text||s.form||''),s.note?p(s.note):null,rows))
      });
    }
  }
  if(w.review)body.append(box('callout warn',sub('Usulan tertunda · di luar label aktif'),...w.review.map(x=>box('',sm('Segmen '+x.segment+' · '+x.label),p(x.reason)))));
  if(w.alternative_analysis)body.append(box('callout',sub('Alternatif i‘rab'),p(w.alternative_analysis.analysis),sm(w.alternative_analysis.source)));
  if(w.lexical_example)body.append(details('Contoh leksikal dari ayat lain',p(w.lexical_example.evidence),btn(w.lexical_example.reference,()=>openView('words',w.lexical_example.reference))));
  if(w.source_divergence)body.append(details('Perbedaan rujukan',dataList(w.source_divergence)));
  const [s,a]=w.id.split(':');
  body.append(details('Dasar analisis',dataList({...w.sources,'Pilihan bacaan':w.reading}),box('row',link('Quranic Arabic Corpus','https://corpus.quran.com/wordmorphology.jsp?location=('+w.id+')'),link('Al-Darwish','https://tafsir.app/iraab-aldarweesh/'+s+'/'+a))));
}
async function tafsir(body,d){
  const grid=box('authors');
  for(const w of db.books){
    let b=btn(w.title,()=>{selectedBook=w.id;showAyah('books')},'',selectedBook===w.id);
    b.append(sm(decisions[d.decisions[w.id]]));grid.append(b);
  }
  const w=db.books.find(v=>v.id===selectedBook);
  body.append(grid,box('over','Pemeriksaan internal · '+w.decision),heading(w.title),sm(w.edition),details('Edisi dan ketentuan penggunaan',dataList(w.governance)));
  const result=await request({action:'tafsir',ref:d.ref,book:w.id});
  if(!result||!body.isConnected)return;
  body.append(box('callout',sub(decisions[result.decision]),sm('Ayat '+d.ref+' · Rujukan asal '+result.source),result.note?p(result.note):null));
  if(result.policy)body.append(p(result.policy.author+' · QuranEnc '+result.policy.version),link('Tafsir lengkap · akses gratis',result.url));
  if(result.decision==='withhold')body.append(p('Teks ditahan untuk ayat ini. Gunakan catatan pemeriksaan di atas.'));
  if(result.decision==='context_only')body.append(p('Hanya konteks bacaan. Tidak tersedia kutipan langsung.'),...(result.links||[]).map(u=>link('Baca konteks',u)));
  if(result.decision==='parallel')body.append(p('Bagian ini membahas ayat lain yang berkaitan. Jangan mengutipnya sebagai tafsir langsung ayat yang dipilih.'));
  for(const passage of result.passages){
    const title=passage.label||([passage.first,passage.last].filter((v,i,a)=>v&&a.indexOf(v)===i).join('–')+' · '+passage.anchor);
    body.append(box('card',sub(title),ar(passage.text,'arabicText'),passage.url?link('Sumber lengkap',passage.url):null))
  }
}
start();
})();
