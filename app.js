{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const K=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const P=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c)};
const add=(d,n)=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()+n);return x};
const today=()=>K(new Date());
const wkStart=d=>add(d,-((d.getDay()+6)%7));
const HARI=['Ahad','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const BLN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const BULAN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const fmt=k=>{const d=P(k);return HARI[d.getDay()]+', '+d.getDate()+' '+BLN[d.getMonth()]};
const fmtY=k=>{const d=P(k);return d.getDate()+' '+BLN[d.getMonth()]+' '+d.getFullYear()};
const PROF=[{id:'bale',name:'Bale'},{id:'salsa',name:'Salsa'},{id:'bareng',name:'Bareng'}];
const COLORS=['#1f9d6b','#3a7bd5','#e0a422','#e2553f','#0f7c73','#d6457c','#f08a3c','#8a5cd1','#2a9bb8','#5b6b7a','#9b7b3a','#c0392b'];
const DEF=[
 {id:'fin',name:'Finance',emoji:'💰',color:'#1f9d6b'},
 {id:'pd',name:'Personal Development',emoji:'📚',color:'#3a7bd5'},
 {id:'pdiri',name:'Penghargaan Diri',emoji:'🏅',color:'#e0a422'},
 {id:'sehat',name:'Kesehatan',emoji:'💪',color:'#e2553f'},
 {id:'spirit',name:'Spiritual',emoji:'🕌',color:'#0f7c73'},
 {id:'intim',name:'Intimate Relationship',emoji:'💞',color:'#d6457c'},
 {id:'anak',name:'Anak-anak',emoji:'👶',color:'#f08a3c'},
 {id:'hibur',name:'Hiburan',emoji:'🎮',color:'#8a5cd1'},
 {id:'sosial',name:'Sosial',emoji:'🤝',color:'#2a9bb8'},
 {id:'bisnis',name:'Bisnis',emoji:'💼',color:'#5b6b7a'}];
const FREQ={d:'Tiap hari',w:'1x sepekan',m:'1x sebulan'};
// Jam pengingat (opsional), bentuknya "05:30". Bunyinya dari Google Calendar, diisi skrip Jembatan Jejak Mimpi.
const jamOk=j=>/^([01]\d|2[0-3]):[0-5]\d$/.test(j||'');
const jamTx=it=>it.type!=='bad'&&jamOk(it.jam)?' · ⏰ '+it.jam.replace(':','.'):'';
// Nama dan emoji buat jenis "step". Mau ganti sebutan, cukup dua baris ini; nilai "step" di data jangan diubah.
const NAMA='To-do',IKON='📝';
const nm=NAMA.toLowerCase();
const TYPE={step:NAMA,good:'Habit baik',bad:'Habit buruk'};
const TICON={step:IKON,good:'🔥',bad:'🚫'};
const TABS=[{id:'hari-ini',ic:'✅',n:'Hari ini'},{id:'mimpi',ic:'🌙',n:'Mimpi'},{id:'habit',ic:'🔥',n:'Habit'},{id:'evaluasi',ic:'📋',n:'Evaluasi'},{id:'fokus',ic:'⏱',n:'Fokus'}];

let store=null;try{store=window.localStorage}catch(e){}
const lsGet=k=>{try{return store?.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{store?.setItem(k,v)}catch(e){}};

const S={aspects:null,items:{},goals:{},days:{},evals:{},loaded:{},
 prof:PROF.some(p=>p.id===lsGet('jm-prof'))?lsGet('jm-prof'):'bale',
 tab:'hari-ini',day:today(),mon:today().slice(0,7),wk:K(wkStart(new Date())),open:new Set(),pend:false,
 timer:{dur:25,left:25*60,end:0,run:false,aspect:''}};
let db=null;

const aspects=()=>S.aspects&&S.aspects.length?S.aspects:DEF;
const asp=id=>aspects().find(a=>a.id===id)||{id,name:'Lainnya',emoji:'•',color:'#5b6b7a'};
const aIndex=id=>{const i=aspects().findIndex(a=>a.id===id);return i<0?99:i};
const itemsOf=(o,types)=>Object.values(S.items).filter(i=>i.owner===o&&(!types||types.includes(i.type)))
 .sort((a,b)=>aIndex(a.aspect)-aIndex(b.aspect)||(a.order||0)-(b.order||0));
const dayDoc=(o,k)=>S.days[o+'_'+k];
const doneOn=(it,k)=>!!dayDoc(it.owner,k)?.done?.[it.id];
function periodDone(it,k,upTo){
  const d=P(k);let s,e;
  if(it.freq==='w'){s=wkStart(d);e=add(s,6)}
  else if(it.freq==='m'){s=new Date(d.getFullYear(),d.getMonth(),1);e=new Date(d.getFullYear(),d.getMonth()+1,0)}
  else return doneOn(it,k)?k:null;
  const lim=upTo||K(e);
  for(let x=s;K(x)<=K(e)&&K(x)<=lim;x=add(x,1)){const kk=K(x);if(doneOn(it,kk))return kk}
  return null;
}
function dailyPct(o,k){
  const its=itemsOf(o,['step','good']).filter(i=>(i.freq||'d')==='d'&&(i.created||'0')<=k);
  if(!its.length)return null;
  return Math.round(its.filter(i=>doneOn(i,k)).length/its.length*100);
}
function evalWeek(o,ws){
  const s=P(ws),e=add(s,6),eK=K(e),tk=today(),lim=eK<tk?eK:tk,res={};
  let slips=[],focus=0;
  for(let i=0;i<7;i++){const k=K(add(s,i));if(k<=lim)focus+=Number(dayDoc(o,k)?.focus)||0}
  for(const it of itemsOf(o)){
    if((it.created||'0')>eK)continue;
    if(it.type==='bad'){let n=0;for(let i=0;i<7;i++){const k=K(add(s,i));if(k<=lim&&doneOn(it,k))n++}if(n)slips.push([it,n]);continue}
    const a=res[it.aspect]??={exp:0,done:0};
    const f=it.freq||'d';
    if(f==='d'){for(let i=0;i<7;i++){const k=K(add(s,i));if(k<(it.created||'0')||k>lim)continue;a.exp++;if(doneOn(it,k))a.done++}}
    else if(f==='w'){a.exp++;if(periodDone(it,ws,lim))a.done++}
    else{a.exp++;if(periodDone(it,eK,lim))a.done++}
  }
  let E=0,D=0;for(const v of Object.values(res)){E+=v.exp;D+=v.done}
  return {res,pct:E?Math.round(D/E*100):null,slips,focus};
}
function streak(it){
  const tk=today();let n=0;
  if(it.type==='bad'){
    let x=P(tk);const c=it.created||tk;
    for(let i=0;i<500;i++){const k=K(x);if(k<c||doneOn(it,k))break;n++;x=add(x,-1)}
    return {n,u:'hari bersih'};
  }
  const f=it.freq||'d';
  if(f==='d'){let x=P(tk);if(!doneOn(it,tk))x=add(x,-1);for(let i=0;i<500&&doneOn(it,K(x));i++){n++;x=add(x,-1)}return {n,u:'hari beruntun'}}
  if(f==='w'){let x=wkStart(P(tk));if(!periodDone(it,K(x)))x=add(x,-7);for(let i=0;i<80&&periodDone(it,K(x));i++){n++;x=add(x,-7)}return {n,u:'pekan beruntun'}}
  let d=P(tk),y=d.getFullYear(),m=d.getMonth();
  if(!periodDone(it,K(new Date(y,m,1)))){m--}
  for(let i=0;i<24;i++){const k=K(new Date(y,m,1));if(!periodDone(it,k))break;n++;m--}
  return {n,u:'bulan beruntun'};
}

/* ---------- saving ---------- */
function save(path,data){
  if(!db){toast('Belum nyambung ke penyimpanan.');return}
  // Firestore nolak isian undefined, jadi dibuang dulu.
  data=JSON.parse(JSON.stringify(data));
  db.doc(path).set(data).catch(e=>toast(e?.code==='permission-denied'?'Akun ini belum diizinkan nyimpen.':e?.code==='resource-exhausted'?'Kuota gratis hari ini habis, coba lagi besok.':'Gagal nyimpen, coba lagi bentar.'));
}
function ready(col){if(!db){toast('Belum nyambung ke penyimpanan.');return false}if(!S.loaded[col]){toast('Bentar, data lagi dimuat…');return false}return true}
const del=path=>{if(db)db.doc(path).delete().catch(()=>toast('Gagal hapus, coba lagi.'))};

function toggle(it,k){
  if(!ready('days'))return;
  if(k>today())return;
  const id=it.owner+'_'+k,cur=S.days[id]||{};
  const done={...(cur.done||{})};
  if(done[it.id])delete done[it.id];else done[it.id]=1;
  const nd={...cur,owner:it.owner,date:k,done};
  S.days[id]=nd;save('days/'+id,nd);render();
}

/* ---------- ui helpers ---------- */
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2600)}
function setStatus(m){$('#status').textContent=m}

function drawHeader(){
  $('#pills').innerHTML=PROF.map(p=>`<button data-act="prof" data-id="${p.id}" aria-pressed="${p.id===S.prof}">${p.name}</button>`).join('');
  const tk=today(),pc=dailyPct(S.prof,tk),its=itemsOf(S.prof,['step','good']).filter(i=>(i.freq||'d')==='d');
  const done=its.filter(i=>doneOn(i,tk)).length;
  const name=PROF.find(p=>p.id===S.prof).name;
  const ev=evalWeek(S.prof,K(wkStart(new Date())));
  let line;
  if(pc===null)line=`Belum ada ${nm} harian. Mulai dari tab Mimpi atau Habit.`;
  else if(pc===100)line=`Semua ${nm} hari ini beres. Mantap!`;
  else line=`${its.length-done} ${nm} lagi buat hari ini.`;
  $('#hero').innerHTML=`<div class="ring" style="--p:${pc??0}"><div><span><b>${pc??0}%</b><small>hari ini</small></span></div></div>
   <div><h2>${S.prof==='bareng'?'Mimpi bareng':'Halo, '+esc(name)}</h2><p>${fmt(tk)}. ${line}${ev.pct!==null?' Pekan ini '+ev.pct+'%.':''}</p></div>`;
  $('#tabs').innerHTML=TABS.map(t=>`<button data-act="tab" data-id="${t.id}" ${t.id===S.tab?'aria-current="page"':''}><span>${t.ic}</span>${t.n}</button>`).join('');
}

function render(){
  drawHeader();
  const a=document.activeElement;
  if(a&&a.closest&&a.closest('#main')&&a.matches('textarea,input[type=text]')){S.pend=true;return}
  drawMain();
}
document.addEventListener('focusout',()=>{if(S.pend){S.pend=false;setTimeout(render,0)}});

function drawMain(){
  const v={'hari-ini':vToday,'mimpi':vDreams,'habit':vHabits,'evaluasi':vEval,'fokus':vTimer}[S.tab]||vToday;
  $('#main').innerHTML=v();
  if(S.tab==='fokus')tickTimer();
}

function itemRow(it,k){
  const a=asp(it.aspect),f=it.freq||'d';
  const on=doneOn(it,k);
  let tag=`<span class="tag">${FREQ[f]}</span>`,done=on;
  if(!on&&f!=='d'){const pd=periodDone(it,k);if(pd){done=true;tag=`<span class="tag okt">Udah ${f==='w'?'pekan':'bulan'} ini ✓</span>`}}
  return `<div class="item ${done?'done':''}"><button class="chk ${on?'on':''}" style="--c:${a.color}" data-act="tog" data-id="${esc(it.id)}" data-k="${k}" aria-pressed="${on}" aria-label="Centang ${esc(it.title)}">${on?'✓':''}</button>
   <div class="t"><span>${esc(it.title)}</span><small>${a.emoji} ${esc(a.name)}${jamTx(it)}</small></div>${tag}</div>`;
}

function vToday(){
  const k=S.day,tk=today(),its=itemsOf(S.prof,['step','good']),bads=itemsOf(S.prof,['bad']);
  const list=its.filter(i=>(i.created||'0')<=k||k===tk);
  const daily=list.filter(i=>(i.freq||'d')==='d'),other=list.filter(i=>(i.freq||'d')!=='d');
  const pc=dailyPct(S.prof,k);
  let html=`<div class="grid two"><div class="card">
   <div class="daynav"><button class="ib" data-act="dprev" aria-label="Hari sebelumnya">‹</button><strong>${k===tk?'Hari ini · ':''}${fmt(k)}</strong><button class="ib" data-act="dnext" ${k>=tk?'disabled':''} aria-label="Hari berikutnya">›</button></div>
   <div class="row between"><h3>Checklist</h3><span class="mute">${pc===null?'':pc+`% ${nm} harian`}</span></div>`;
  if(!list.length)html+=`<div class="empty">Belum ada ${nm} di profil ini.<br><br><button class="btn pri" data-act="add" data-type="step">+ Tambah ${nm}</button></div>`;
  else{
    if(daily.length)html+=`<div class="sec">Harian</div>`+daily.map(i=>itemRow(i,k)).join('');
    if(other.length)html+=`<div class="sec">Pekanan & bulanan</div>`+other.map(i=>itemRow(i,k)).join('');
  }
  if(bads.length)html+=`<div class="sec">Habit buruk · centang kalau kepleset</div>`+bads.map(it=>{const on=doneOn(it,k),a=asp(it.aspect);return `<div class="item"><button class="chk slip ${on?'on':''}" data-act="tog" data-id="${esc(it.id)}" data-k="${k}" aria-pressed="${on}" aria-label="Kepleset ${esc(it.title)}">${on?'✕':''}</button><div class="t"><span>${esc(it.title)}</span><small>${a.emoji} ${esc(a.name)}</small></div><span class="tag">${streak(it).n} hari bersih</span></div>`}).join('');
  html+=`<div style="margin-top:12px"><button class="btn ghost" data-act="add" data-type="step">+ Tambah ${nm} atau habit</button></div></div>`;
  html+=trendCard()+`</div>`;
  return html;
}

function trendCard(){
  const [y,m]=S.mon.split('-').map(Number),last=new Date(y,m,0).getDate(),tk=today();
  let bars='',sum=0,n=0;
  for(let d=1;d<=last;d++){
    const k=y+'-'+pad(m)+'-'+pad(d);
    const p=k<=tk?dailyPct(S.prof,k):null;
    if(p!==null){sum+=p;n++}
    bars+=`<div class="${p!==null?'v':''} ${k===tk?'td':''}" style="height:${p===null?0:Math.max(p,2)}%" title="${d} ${BLN[m-1]}: ${p===null?'-':p+'%'}"></div>`;
  }
  const cur=S.mon>=tk.slice(0,7);
  return `<div class="card"><div class="daynav"><button class="ib" data-act="mprev" aria-label="Bulan sebelumnya">‹</button><strong>${BULAN[m-1]} ${y}</strong><button class="ib" data-act="mnext" ${cur?'disabled':''} aria-label="Bulan berikutnya">›</button></div>
   <div class="row between"><h3>Tren harian</h3><span class="mute">rata-rata ${n?Math.round(sum/n)+'%':'-'}</span></div>
   <div class="bars" role="img" aria-label="Persentase harian bulan ini">${bars}</div><div class="axis"><span>1</span><span>${Math.ceil(last/2)}</span><span>${last}</span></div></div>`;
}

function vDreams(){
  const ws=K(wkStart(new Date())),ev=evalWeek(S.prof,ws);
  let html=`<div class="row between" style="margin-bottom:10px"><h3 style="margin:0;font-size:20px">Mimpi per aspek${S.prof==='bareng'?' · Bareng':''}</h3><span class="mute">% = pekan ini</span></div><div class="grid">`;
  for(const a of aspects()){
    const g=S.goals[S.prof+'_'+a.id]||{},its=itemsOf(S.prof).filter(i=>i.aspect===a.id),r=ev.res[a.id];
    const pc=r&&r.exp?Math.round(r.done/r.exp*100):null,open=S.open.has(a.id);
    html+=`<div class="asp" style="--c:${a.color}"><button data-act="open" data-id="${esc(a.id)}" aria-expanded="${open}"><span class="emo">${esc(a.emoji)}</span><span class="nm">${esc(a.name)}<small>${its.length} ${nm}${g.want?' · '+esc(g.want.slice(0,48))+(g.want.length>48?'…':''):''}</small></span>
     ${pc===null?'':`<span class="meter"><i style="width:${pc}%"></i></span><b style="width:44px;text-align:end">${pc}%</b>`}<span aria-hidden="true">${open?'▴':'▾'}</span></button>`;
    if(open){
      const gk=esc(S.prof+'_'+a.id);
      html+=`<div class="abody"><div class="two-col"><div><label for="gn-${gk}">Kondisi sekarang</label><textarea id="gn-${gk}" data-goal="${gk}" data-f="now" data-a="${esc(a.id)}" placeholder="Posisi lu sekarang di aspek ini">${esc(g.now)}</textarea></div>
       <div><label for="gw-${gk}">Kondisi diinginkan</label><textarea id="gw-${gk}" data-goal="${gk}" data-f="want" data-a="${esc(a.id)}" placeholder="Mimpinya mau kayak gimana">${esc(g.want)}</textarea></div></div>
       <div class="sec">${NAMA} & habit</div>${its.length?its.map(i=>`<div class="item"><span class="emo" style="width:34px;height:34px;font-size:16px">${TICON[i.type]||IKON}</span><div class="t"><span>${esc(i.title)}</span><small>${TYPE[i.type]||NAMA}${i.type==='bad'?'':' · '+FREQ[i.freq||'d']}${jamTx(i)}</small></div><button class="btn" data-act="edit" data-id="${esc(i.id)}">Ubah</button></div>`).join(''):`<p class="mute">Belum ada ${nm} buat aspek ini.</p>`}
       <div class="row" style="margin-top:10px;flex-wrap:wrap"><button class="btn pri" data-act="add" data-type="step" data-asp="${esc(a.id)}">+ ${NAMA}</button><button class="btn" data-act="saran" data-id="${esc(a.id)}">✨ Saranin ${nm}</button><button class="btn" data-act="easp" data-id="${esc(a.id)}">✎ Ubah nama/emoji</button></div>
       <p class="mute ainote">✨ Pas dipencet, nama aspek dan dua tulisan di atas dikirim ke AI Google. Isinya bisa dibaca peninjau Google dan dipakai buat ngembangin produk mereka, jadi jangan tulis data pribadi atau hal sensitif.</p></div>`;
    }
    html+=`</div>`;
  }
  html+=`<button class="btn ghost" data-act="addasp">+ Aspek baru</button></div>`;
  return html;
}

function heatmap(it){
  const tk=today(),end=add(wkStart(P(tk)),6),start=add(wkStart(P(tk)),-17*7);let h='';
  for(let x=start;x<=end;x=add(x,1)){
    const k=K(x),fut=k>tk,on=!fut&&doneOn(it,k),pre=k<(it.created||'0');
    h+=`<button class="${on?(it.type==='bad'?'sl':'on'):''} ${pre?'pre':''} ${k===tk?'today':''}" data-act="tog" data-id="${esc(it.id)}" data-k="${k}" ${fut?'disabled':''} aria-label="${fmt(k)}${on?(it.type==='bad'?' kepleset':' selesai'):''}"></button>`;
  }
  return `<div class="hm">${h}</div>`;
}
function vHabits(){
  const good=itemsOf(S.prof,['good']),bad=itemsOf(S.prof,['bad']),tk=today();
  const card=it=>{const a=asp(it.aspect),s=streak(it),on=doneOn(it,tk);
    return `<div class="card"><div class="row between"><div class="row"><span class="emo" style="--c:${a.color}">${esc(a.emoji)}</span><div><b>${esc(it.title)}</b><div class="mute">${it.type==='bad'?'Habit buruk':FREQ[it.freq||'d']} · ${esc(a.name)}${jamTx(it)}</div></div></div>
     <button class="chk ${it.type==='bad'?'slip':''} ${on?'on':''}" style="--c:${a.color}" data-act="tog" data-id="${esc(it.id)}" data-k="${tk}" aria-pressed="${on}" aria-label="${it.type==='bad'?'Kepleset hari ini':'Selesai hari ini'}">${on?(it.type==='bad'?'✕':'✓'):''}</button></div>
     <div class="row" style="margin:12px 0 8px;gap:8px;align-items:baseline"><span class="streak">${s.n}</span><span class="mute">${s.u}</span><span style="flex:1"></span><button class="btn" data-act="edit" data-id="${esc(it.id)}">Ubah</button></div>${heatmap(it)}
     <div class="mute" style="font-size:12px;margin-top:4px">18 pekan terakhir, Senin di atas. Ketuk kotak buat ngisi hari yang kelewat.</div></div>`};
  let html=`<div class="row between" style="margin-bottom:10px"><h3 style="margin:0;font-size:20px">Habit</h3><button class="btn pri" data-act="add" data-type="good">+ Habit</button></div><div class="hab">`;
  if(!good.length&&!bad.length)html+=`<div class="card empty">Belum ada habit di profil ini.</div>`;
  html+=good.map(card).join('');
  if(bad.length)html+=`<div class="sec">Habit buruk yang mau ditinggalin</div>`+bad.map(card).join('');
  html+=`<button class="btn ghost" data-act="add" data-type="bad">+ Habit buruk yang mau ditinggalin</button></div>`;
  return html;
}

function report(o,ws,ev){
  const s=P(ws),e=add(s,6),name=PROF.find(p=>p.id===o).name,n=S.evals[o+'_'+ws]||{};
  let t=`📋 Evaluasi Pekanan · ${name}\n${HARI[1]} ${s.getDate()} ${BLN[s.getMonth()]} – Ahad ${e.getDate()} ${BLN[e.getMonth()]} ${e.getFullYear()}\nTotal: ${ev.pct===null?'-':ev.pct+'%'}\n\n`;
  for(const a of aspects()){const r=ev.res[a.id];if(r&&r.exp)t+=`${a.emoji} ${a.name}: ${Math.round(r.done/r.exp*100)}% (${r.done}/${r.exp})\n`}
  if(ev.slips.length)t+=`\n🚫 Kepleset: `+ev.slips.map(([i,c])=>`${i.title} ${c}x`).join(', ')+`\n`;
  if(ev.focus)t+=`\n⏱ Fokus: ${Math.floor(ev.focus/60)} jam ${ev.focus%60} menit\n`;
  if(n.win)t+=`\n✅ Yang berhasil:\n${n.win}\n`;
  if(n.fix)t+=`\n🔧 Yang perlu dibenerin:\n${n.fix}\n`;
  if(n.next)t+=`\n🎯 Fokus pekan depan:\n${n.next}\n`;
  return t.trim();
}
function vEval(){
  const ws=S.wk,s=P(ws),e=add(s,6),ev=evalWeek(S.prof,ws),n=S.evals[S.prof+'_'+ws]||{},cur=ws>=K(wkStart(new Date()));
  let bars='';
  for(const a of aspects()){const r=ev.res[a.id];if(!r||!r.exp)continue;const p=Math.round(r.done/r.exp*100);
    bars+=`<div class="tbar" style="--c:${a.color}"><span class="lb"><span>${esc(a.emoji)}</span><span>${esc(a.name)}</span></span><span class="tr"><i style="width:${p}%"></i></span><b>${p}%</b></div>`}
  const ek=esc(S.prof+'_'+ws);
  return `<div class="grid two"><div class="card">
   <div class="daynav"><button class="ib" data-act="wprev" aria-label="Pekan sebelumnya">‹</button><strong>${s.getDate()} ${BLN[s.getMonth()]} – ${e.getDate()} ${BLN[e.getMonth()]}</strong><button class="ib" data-act="wnext" ${cur?'disabled':''} aria-label="Pekan berikutnya">›</button></div>
   <div class="row" style="gap:14px;margin:6px 0 12px"><span class="big">${ev.pct===null?'-':ev.pct+'%'}</span><span class="mute">capaian Senin–Ahad${ev.focus?`<br>⏱ fokus ${Math.floor(ev.focus/60)}j ${ev.focus%60}m`:''}</span></div>
   ${bars||`<p class="mute">Belum ada ${nm} yang kehitung pekan ini.</p>`}
   ${ev.slips.length?`<div class="sec">Kepleset</div><p style="margin:0">${ev.slips.map(([i,c])=>esc(i.title)+' '+c+'x').join(', ')}</p>`:''}
   <div class="sec">Catatan evaluasi Ahad</div>
   <label for="ew-${ek}">Yang berhasil</label><textarea id="ew-${ek}" data-ev="${ek}" data-f="win">${esc(n.win)}</textarea>
   <label for="ef-${ek}">Yang perlu dibenerin</label><textarea id="ef-${ek}" data-ev="${ek}" data-f="fix">${esc(n.fix)}</textarea>
   <label for="en-${ek}">Fokus pekan depan</label><textarea id="en-${ek}" data-ev="${ek}" data-f="next">${esc(n.next)}</textarea>
   </div><div class="card"><div class="row between"><h3>Laporan siap salin</h3><button class="btn pri" data-act="copy">Salin</button></div>
   <textarea class="report" id="rep" readonly>${esc(report(S.prof,ws,ev))}</textarea>
   <p class="mute">Ganti profil di atas buat lihat laporan Salsa atau yang bareng.</p></div></div>`;
}

/* ---------- timer ---------- */
let tInt=null,actx=null;
function vTimer(){
  const T=S.timer,tk=today(),f=Number(dayDoc(S.prof,tk)?.focus)||0;
  return `<div class="card"><div class="timer">
   <div class="chips" role="group" aria-label="Durasi">${[15,25,45,60].map(m=>`<button data-act="tdur" data-m="${m}" aria-pressed="${T.dur===m}" ${T.run?'disabled':''}>${m} mnt</button>`).join('')}</div>
   <div class="tring" id="tring"><div id="tclock">00:00</div></div>
   <div style="width:min(100%,320px)"><label for="tasp">Buat aspek apa?</label><select id="tasp" data-act="tasp"><option value="">Bebas</option>${aspects().map(a=>`<option value="${esc(a.id)}" ${T.aspect===a.id?'selected':''}>${esc(a.emoji+' '+a.name)}</option>`).join('')}</select></div>
   <div class="row"><button class="btn pri" data-act="tgo" id="tgo">${T.run?'Jeda':'Mulai'}</button><button class="btn" data-act="treset">Ulang</button></div>
   <p class="mute">Fokus ${PROF.find(p=>p.id===S.prof).name} hari ini: <b>${Math.floor(f/60)} jam ${f%60} menit</b></p></div></div>`;
}
function tickTimer(){
  const T=S.timer;
  if(T.run){T.left=Math.max(0,Math.round((T.end-Date.now())/1000));if(T.left===0)finishTimer()}
  const c=$('#tclock'),r=$('#tring');if(!c)return;
  c.textContent=pad(Math.floor(T.left/60))+':'+pad(T.left%60);
  r.style.setProperty('--p',100-T.left/(T.dur*60)*100);
}
function beep(){try{if(!actx)return;const o=actx.createOscillator(),g=actx.createGain();o.connect(g);g.connect(actx.destination);o.frequency.value=660;g.gain.setValueAtTime(.3,actx.currentTime);g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+1.2);o.start();o.stop(actx.currentTime+1.2)}catch(e){}}
function finishTimer(){
  const T=S.timer;T.run=false;clearInterval(tInt);tInt=null;
  const mins=T.dur,o=S.prof,k=today(),id=o+'_'+k,cur=S.days[id]||{};
  const fb={...(cur.focusBy||{})};const ak=T.aspect||'bebas';fb[ak]=(Number(fb[ak])||0)+mins;
  const nd={...cur,owner:o,date:k,done:{...(cur.done||{})},focus:(Number(cur.focus)||0)+mins,focusBy:fb};
  S.days[id]=nd;if(!db||S.loaded.days)save('days/'+id,nd);
  T.left=T.dur*60;beep();toast(`Sesi fokus ${mins} menit selesai. Istirahat dulu bentar.`);render();
}

/* ---------- modals ---------- */
function openModal(html){$('#sheet').innerHTML=html;$('#modal').classList.add('open');setTimeout(()=>$('#sheet').querySelector('input,select,textarea')?.focus(),30)}
function closeModal(){sarSeq++;$('#modal').classList.remove('open');$('#sheet').innerHTML=''}
/* ---------- saran dari AI ---------- */
let sarSeq=0,sarHasil=[],sarStok={kunci:'',antre:[],lihat:[]};// stok: saran yang belum ditampilin, biar "Cari lagi" nggak ngulang dan hemat jatah
const kata=t=>String(t||'').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(w=>w.length>2);
const samar=t=>kata(t).length<2||kata(t).join('').length<6;
function mirip(a,b){
  const x=new Set(kata(a)),y=new Set(kata(b));if(!x.size||!y.size)return false;
  let n=0;x.forEach(w=>{if(y.has(w))n++});
  return n/Math.min(x.size,y.size)>=.75||n/new Set([...x,...y]).size>=.5;
}
const SAR_ERR={
  offline:`Lagi offline. Saran ${nm} butuh internet, bagian lain tetep bisa dipakai.`,
  kuota:'Jatah gratis AI-nya lagi habis. Coba lagi nanti atau besok, bagian lain tetep jalan.',
  sibuk:'AI Google lagi sibuk. Coba lagi sebentar.',
  lama:'AI-nya kelamaan jawab. Coba lagi sebentar.',
  izin:'Google belum bisa mastiin ini aplikasi kalian. Tutup aplikasinya, buka lagi, terus coba sekali lagi.',
  ditolak:'AI-nya nggak mau jawab isian ini. Coba tulis dengan kata lain.',
  gagal:'Sarannya gagal kebaca. Coba lagi sebentar.'};
const sarKaki=`<p class="mute ainote">Saran AI bisa meleset, pilih yang masuk akal buat lu. Dilindungi reCAPTCHA, berlaku <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Kebijakan Privasi</a> dan <a href="https://policies.google.com/terms" target="_blank" rel="noopener">Ketentuan</a> Google.</p>`;
function sarPesan(a,judul,isi,ulang){
  openModal(`<h3 style="margin:0 0 6px">${esc(judul)}</h3><p style="margin:0 0 14px">${esc(isi)}</p><div class="row" style="flex-wrap:wrap">${ulang?`<button class="btn pri" data-act="saran" data-id="${esc(a.id)}">Coba lagi</button>`:''}<button class="btn" data-act="close">Tutup</button></div>`);
}
async function saranin(aid,lagi){
  const a=asp(aid),owner=S.prof;
  if(!ready('goals')||!ready('items'))return;
  const g=S.goals[owner+'_'+aid]||{},now=String(g.now||'').trim(),want=String(g.want||'').trim();
  const kur=[samar(now)&&'Kondisi sekarang',samar(want)&&'Kondisi diinginkan'].filter(Boolean);
  if(kur.length){sarPesan(a,'Ceritain dikit lagi ya',`${kur.join(' dan ')} masih kependekan buat dikasih saran. Tulis satu kalimat aja, misalnya "Baru olahraga kalau inget" terus "Rutin olahraga tiga kali sepekan".`);return}
  const kunci=JSON.stringify([owner,aid,now,want]);if(!lagi||sarStok.kunci!==kunci)sarStok={kunci,antre:[],lihat:[]};
  const pilih=lagi?[...document.querySelectorAll('#fsar input:checked')].map(b=>({...sarHasil[+b.value],on:true})):[];
  const ada=itemsOf(owner).filter(i=>i.aspect===aid).map(i=>i.title);
  if(sarStok.antre.length>=3){sarTampil(a,owner,pilih);return}
  if(!navigator.onLine){sarPesan(a,'Belum bisa ngasih saran',SAR_ERR.offline,true);return}
  if(!USER?.suggest){sarPesan(a,'Belum bisa ngasih saran',SAR_ERR.gagal,true);return}
  openModal(`<h3 style="margin:0 0 6px">✨ ${esc(a.emoji+' '+a.name)}</h3><p role="status" style="margin:0 0 14px">Lagi nyari ${nm} yang pas…</p><button class="btn" data-act="close">Batal</button>`);
  const seq=++sarSeq;let r;
  try{r=await USER.suggest({istilah:nm,aspek:a.name,sekarang:now.slice(0,600),mimpi:want.slice(0,600)})}
  catch(e){if(seq===sarSeq)sarPesan(a,'Belum bisa ngasih saran',SAR_ERR[e?.why]||(navigator.onLine?SAR_ERR.gagal:SAR_ERR.offline),true);return}
  if(seq!==sarSeq)return;
  const semua=[];
  for(const x of Array.isArray(r?.langkah)?r.langkah:[]){
    const title=String(x?.judul||'').trim().replace(/\.$/,'').slice(0,80);if(!title)continue;
    if([...ada,...semua.map(h=>h.title)].some(t=>mirip(t,title)))continue;
    semua.push({title,freq:FREQ[x.freq]?x.freq:'w',why:String(x.alasan||'').trim().slice(0,140)});
  }
  if(r?.status==='kurang'){sarPesan(a,'Ceritain dikit lagi ya',String(r.pertanyaan||'').trim().slice(0,300)||'Isiannya masih terlalu umum. Coba tulis lebih jelas kondisi sekarang dan yang diinginkan.');return}
  if(!semua.length&&!sarStok.antre.length){sarPesan(a,'Belum ada saran baru',ada.length?`Sarannya mirip sama ${nm} yang udah lu punya. Coba lagi, atau tulis kondisinya lebih detail.`:SAR_ERR.gagal,true);return}
  const baru=semua.filter(h=>![...sarStok.lihat,...sarStok.antre.map(x=>x.title)].some(t=>mirip(t,h.title)));
  if(baru.length||sarStok.antre.length)sarStok.antre.push(...baru);else sarStok={kunci,antre:semua.filter(h=>!pilih.some(p=>mirip(p.title,h.title))),lihat:[]};
  sarTampil(a,owner,pilih);
}
function sarTampil(a,owner,pilih){
  const aid=a.id,muncul=sarStok.antre.splice(0,5);sarStok.lihat.push(...muncul.map(h=>h.title));sarHasil=[...pilih,...muncul];
  openModal(`<h3 style="margin:0 0 4px">✨ Saran buat ${esc(a.name)}</h3><p class="mute" style="margin:0 0 8px">Centang yang cocok. Yang nggak dicentang nggak disimpen.</p>
   <form id="fsar" data-asp="${esc(aid)}" data-owner="${owner}">${sarHasil.map((h,i)=>`<label class="sar"><input type="checkbox" value="${i}"${h.on?' checked':''}><span class="t"><b>${esc(h.title)}</b>${h.why?`<small>${esc(h.why)}</small>`:''}</span><span class="tag">${FREQ[h.freq]}</span></label>`).join('')}
   <div class="row" style="margin-top:16px;flex-wrap:wrap"><button class="btn pri" type="submit" id="sargo"></button><button class="btn" type="button" data-act="saranlagi" data-id="${esc(aid)}">Cari lagi</button><button class="btn" type="button" data-act="close">Batal</button></div><p id="sarhint" role="status"></p></form>${sarKaki}`);
  sarTombol();
}
// Belum ada centang: tombolnya redup dan nulis "Centang dulu". Pakai aria-disabled, bukan disabled, biar pas ketekan masih bisa ngasih petunjuk.
function sarTombol(){
  const n=document.querySelectorAll('#fsar input:checked').length,b=$('#sargo');if(!b)return;
  b.setAttribute('aria-disabled',n?'false':'true');b.textContent=n?`Tambahin ${n} ${nm}`:'Centang dulu';
  $('#sarhint').style.visibility=n?'hidden':'';// tempatnya dibiarin, biar daftarnya nggak geser pas dicentang
}
function sarIngetin(f){
  $('#sarhint').textContent=`☝️ Centang dulu ${nm} yang lu mau di atas, baru bisa ditambahin.`;$('#sarhint').scrollIntoView?.({block:'nearest'});
  f.classList.remove('colek');void f.offsetWidth;f.classList.add('colek');
}
document.addEventListener('change',e=>{
  if(e.target.closest?.('#fsar'))sarTombol();
});

function itemModal(it,preset={}){
  const x=it||{type:preset.type||'step',aspect:preset.asp||aspects()[0].id,freq:'d',title:''};
  openModal(`<h3 style="margin:0 0 4px">${it?'Ubah':'Tambah'} ${(TYPE[x.type]||NAMA).toLowerCase()}</h3><p class="mute" style="margin:0">Profil: ${PROF.find(p=>p.id===(it?it.owner:S.prof)).name}</p>
   <form id="fitem" data-id="${it?esc(it.id):''}">
   <label for="fi-t">Nama</label><input type="text" id="fi-t" required maxlength="80" value="${esc(x.title)}" placeholder="Contoh: Tilawah 1 halaman">
   <label for="fi-y">Jenis</label><select id="fi-y">${Object.entries(TYPE).map(([k,v])=>`<option value="${k}" ${x.type===k?'selected':''}>${v}</option>`).join('')}</select>
   <label for="fi-a">Aspek</label><select id="fi-a">${aspects().map(a=>`<option value="${esc(a.id)}" ${x.aspect===a.id?'selected':''}>${esc(a.emoji+' '+a.name)}</option>`).join('')}</select>
   <div id="fi-fw"><label for="fi-f">Frekuensi</label><select id="fi-f">${Object.entries(FREQ).map(([k,v])=>`<option value="${k}" ${(x.freq||'d')===k?'selected':''}>${v}</option>`).join('')}</select>
   <label for="fi-j">Jam pengingat</label><div class="row"><input type="time" id="fi-j" value="${jamOk(x.jam)?x.jam:''}" aria-describedby="fi-jh"><button class="btn" type="button" id="fi-jx" style="flex:none">Kosongin</button></div>
   <p class="mute" id="fi-jh" style="margin:6px 0 0"></p></div>
   <div class="row" style="margin-top:16px;flex-wrap:wrap"><button class="btn pri" type="submit">Simpan</button><button class="btn" type="button" data-act="close">Batal</button>${it?`<span style="flex:1"></span><button class="btn danger" type="button" data-act="delitem" data-id="${esc(it.id)}">Hapus</button>`:''}</div></form>`);
  const sync=()=>{
    $('#fi-fw').hidden=$('#fi-y').value==='bad';
    const f=$('#fi-f').value,j=$('#fi-j').value,hari=f==='w'?' tiap Ahad':f==='m'?' di hari terakhir bulan':'';$('#fi-jx').hidden=!j;
    $('#fi-jh').textContent=$('#fi-a').value==='intim'?'Aspek ini nggak pernah dikirim ke kalender, jadi nggak ada pengingatnya.'
      :j?`HP bunyi jam ${j.replace(':','.')}${hari} kalau belum dicentang.`:`Jamnya bebas? Kosongin aja, nanti diingetin${hari} jam 20.30.`};
  $('#fi-jx').onclick=()=>{$('#fi-j').value='';sync();$('#fi-j').focus()};
  for(const q of ['#fi-y','#fi-a','#fi-f','#fi-j'])$(q).onchange=sync;$('#fi-j').oninput=sync;sync();
}
function aspModal(a){
  const x=a||{id:'',name:'',emoji:'⭐',color:COLORS[aspects().length%COLORS.length]};
  openModal(`<h3 style="margin:0 0 4px">${a?'Ubah aspek':'Aspek baru'}</h3><p class="mute" style="margin:0">Aspek dipakai bareng di semua profil.</p>
   <form id="fasp" data-id="${esc(x.id)}"><label for="fa-n">Nama</label><input type="text" id="fa-n" required maxlength="40" value="${esc(x.name)}">
   <label for="fa-e">Emoji</label><input type="text" id="fa-e" maxlength="8" value="${esc(x.emoji)}" style="width:96px;font-size:22px">
   <label>Warna</label><div class="sw" id="fa-c" data-c="${esc(x.color)}">${COLORS.map(c=>`<button type="button" data-act="pickc" data-c="${c}" style="background:${c}" aria-pressed="${c===x.color}" aria-label="Warna ${c}"></button>`).join('')}</div>
   <div class="row" style="margin-top:16px;flex-wrap:wrap"><button class="btn pri" type="submit">Simpan</button><button class="btn" type="button" data-act="close">Batal</button>${a&&aspects().length>1?`<span style="flex:1"></span><button class="btn danger" type="button" data-act="delasp">Hapus aspek</button>`:''}</div>
   ${a?`<div id="fa-del" hidden style="margin-top:14px;padding:12px;border-radius:12px;background:var(--accs)">
     <p style="margin:0 0 6px">${(()=>{const n=Object.values(S.items).filter(i=>i.aspect===a.id).length;return n?`Ada ${n} ${nm}/habit (semua profil) di aspek ini. Pindahin ke:`:`Aspek ini belum punya ${nm}.`})()}</p>
     <select id="fa-to" aria-label="Pindahin ke aspek">${aspects().filter(o=>o.id!==a.id).map(o=>`<option value="${esc(o.id)}">${esc(o.emoji+' '+o.name)}</option>`).join('')}</select>
     <p class="mute" style="margin:8px 0">Catatan kondisi sekarang & diinginkan di aspek ini ikut kehapus.</p>
     <button class="btn danger" type="button" data-act="delasp2" data-id="${esc(a.id)}" style="border:1px solid var(--bad)">Ya, hapus aspek ini</button></div>`:''}</form>`);
}
function deleteAspect(id){
  if(!ready('config')||!ready('items')||!ready('goals'))return;
  const list=aspects().filter(a=>a.id!==id);if(!list.length)return;
  const to=$('#fa-to')?.value||list[0].id;
  for(const it of Object.values(S.items))if(it.aspect===id){const n={...it,aspect:to};S.items[it.id]=n;save('items/'+it.id,n)}
  for(const p of PROF){const k=p.id+'_'+id;if(S.goals[k]){delete S.goals[k];del('goals/'+k)}}
  if(S.timer.aspect===id)S.timer.aspect='';S.open.delete(id);
  S.aspects=list.map(a=>({...a}));save('config/aspects',{list:S.aspects});closeModal();render();toast('Aspek dihapus');
}

document.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target;
  if(f.id==='fitem'){
    if(!ready('items'))return;
    const title=$('#fi-t').value.trim();if(!title)return;
    const old=f.dataset.id?S.items[f.dataset.id]:null;
    const id=old?old.id:(db?db.collection('items').doc().id:'l'+Date.now().toString(36));
    const tk=today(),type=$('#fi-y').value;
    const it={id,owner:old?old.owner:S.prof,type,aspect:$('#fi-a').value,title,freq:type==='bad'?'d':$('#fi-f').value,
      created:old?.created||(S.day<tk?S.day:tk),order:old?.order||Date.now()};
    const jam=$('#fi-j').value;if(type!=='bad'&&jamOk(jam))it.jam=jam;
    S.items[id]=it;save('items/'+id,it);closeModal();render();toast('Kesimpen ✓');
  }
  if(f.id==='fsar'){
    const pilih=[...f.querySelectorAll('input:checked')].map(x=>sarHasil[+x.value]).filter(Boolean);if(!pilih.length){sarIngetin(f);return}
    if(!ready('items'))return;
    pilih.forEach((h,n)=>{const id=db.collection('items').doc().id;
      const it={id,owner:f.dataset.owner,type:'step',aspect:f.dataset.asp,title:h.title,freq:h.freq,created:today(),order:Date.now()+n};
      S.items[id]=it;save('items/'+id,it)});
    closeModal();render();toast(`${pilih.length} ${nm} masuk ✓`);
  }
  if(f.id==='fasp'){
    if(!ready('config'))return;
    const name=$('#fa-n').value.trim();if(!name)return;
    const list=aspects().map(a=>({...a}));const id=f.dataset.id;
    const v={name,emoji:$('#fa-e').value.trim()||'⭐',color:$('#fa-c').dataset.c};
    if(id){const a=list.find(a=>a.id===id);Object.assign(a,v)}else list.push({id:'a'+Date.now().toString(36),...v});
    S.aspects=list;save('config/aspects',{list});closeModal();render();toast('Aspek kesimpen ✓');
  }
});

const timers={};
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset.goal){
    if(!ready('goals'))return;
    const k=t.dataset.goal,cur={...(S.goals[k]||{})},o=k.split('_')[0];
    cur[t.dataset.f]=t.value;cur.owner=o;cur.aspect=t.dataset.a;S.goals[k]=cur;
    clearTimeout(timers[k]);timers[k]=setTimeout(()=>save('goals/'+k,{...S.goals[k]}),700);drawHeader();
  }
  if(t.dataset.ev){
    if(!ready('evals'))return;
    const k=t.dataset.ev,cur={...(S.evals[k]||{})};cur[t.dataset.f]=t.value;
    const[o,w]=k.split('_');cur.owner=o;cur.week=w;S.evals[k]=cur;
    const r=$('#rep');if(r)r.value=report(o,w,evalWeek(o,w));
    clearTimeout(timers[k]);timers[k]=setTimeout(()=>save('evals/'+k,{...S.evals[k]}),700);
  }
});
document.addEventListener('change',e=>{if(e.target.id==='tasp')S.timer.aspect=e.target.value});

document.addEventListener('click',e=>{
  if(e.target.id==='modal'){closeModal();return}
  const b=e.target.closest('[data-act]');if(!b||b.tagName==='SELECT')return;
  const act=b.dataset.act,id=b.dataset.id;
  switch(act){
    case 'prof':S.prof=id;lsSet('jm-prof',id);render();break;
    case 'tab':S.tab=id;if(location.hash!=='#'+id)history.replaceState(null,'','#'+id);render();scrollTo({top:0});break;
    case 'tog':{const it=S.items[id];if(it)toggle(it,b.dataset.k);break}
    case 'dprev':S.day=K(add(P(S.day),-1));render();break;
    case 'dnext':if(S.day<today()){S.day=K(add(P(S.day),1));render()}break;
    case 'mprev':case 'mnext':{const[y,m]=S.mon.split('-').map(Number),d=new Date(y,m-1+(act==='mprev'?-1:1),1);S.mon=d.getFullYear()+'-'+pad(d.getMonth()+1);render();break}
    case 'wprev':S.wk=K(add(P(S.wk),-7));render();break;
    case 'wnext':S.wk=K(add(P(S.wk),7));render();break;
    case 'open':S.open.has(id)?S.open.delete(id):S.open.add(id);render();break;
    case 'add':itemModal(null,{type:b.dataset.type,asp:b.dataset.asp});break;
    case 'edit':{const it=S.items[id];if(it)itemModal(it);break}
    case 'delitem':
      if(b.dataset.sure){if(!ready('items'))return;delete S.items[id];del('items/'+id);closeModal();render();toast('Dihapus')}
      else{b.dataset.sure=1;b.textContent='Yakin? Ketuk lagi'}break;
    case 'saran':saranin(id);break;
    case 'saranlagi':saranin(id,true);break;
    case 'easp':aspModal(aspects().find(a=>a.id===id));break;
    case 'addasp':aspModal(null);break;
    case 'delasp':{const x=$('#fa-del');if(x){x.hidden=false;x.scrollIntoView?.({block:'nearest'})}break}
    case 'delasp2':deleteAspect(id);break;
    case 'pickc':{const w=$('#fa-c');w.dataset.c=b.dataset.c;w.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));break}
    case 'close':closeModal();break;
    case 'copy':{const r=$('#rep');navigator.clipboard?.writeText(r.value).then(()=>toast('Laporan kesalin ✓'),()=>{r.focus();r.select();toast('Teksnya udah keblok, tinggal salin ya')})??(r.focus(),r.select());break}
    case 'tdur':if(!S.timer.run){S.timer.dur=+b.dataset.m;S.timer.left=S.timer.dur*60;render()}break;
    case 'tgo':{const T=S.timer;
      try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume?.()}catch(e){}
      if(T.run){T.run=false;T.left=Math.max(0,Math.round((T.end-Date.now())/1000));clearInterval(tInt);tInt=null}
      else{if(T.left<=0)T.left=T.dur*60;T.end=Date.now()+T.left*1000;T.run=true;tInt=setInterval(tickTimer,250)}
      render();break}
    case 'treset':{const T=S.timer;T.run=false;clearInterval(tInt);tInt=null;T.left=T.dur*60;render();break}
  }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#modal').classList.contains('open'))closeModal()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(S.day>today())S.day=today();render()}});
const fromHash=()=>{const h=location.hash.slice(1);if(TABS.some(t=>t.id===h)){S.tab=h;render()}};
addEventListener('hashchange',fromHash);
if(TABS.some(t=>t.id===location.hash.slice(1)))S.tab=location.hash.slice(1);
render();

/* ---------- versi baru ---------- */
const VERSI='6 · 28 Des 2026';
if('serviceWorker' in navigator){
  let ada=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!ada){ada=true;return}const b=$('#upd');if(b)b.hidden=false});
}

/* ---------- menu, backup ---------- */
let installEv=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEv=e});
let USER=null;
function menuModal(){
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  openModal(`<div class="menu"><h3 style="margin:0 0 4px">Akun</h3><p class="mute" style="margin:0">Masuk sebagai ${esc(USER?.email||'-')}</p>
   ${installEv&&!standalone?'<button class="btn pri" data-act="install">📲 Pasang di HP / laptop</button>':''}
   ${!installEv&&!standalone?'<p class="mute">Buat pasang: di Chrome pilih menu ⋮ lalu Install app / Tambahkan ke layar utama. Di iPhone: Safari, tombol Bagikan, Add to Home Screen.</p>':''}
   <button class="btn" data-act="export">💾 Simpan cadangan (file)</button>
   <label class="btn" style="display:block;font-weight:700;margin-top:8px;cursor:pointer">📥 Impor data dari file<input type="file" id="impfile" accept=".json,application/json" hidden></label>
   <button class="btn" data-act="signout">↩ Keluar</button><button class="btn" data-act="close">Tutup</button><p class="mute" style="margin:12px 0 0">Versi ${VERSI}</p></div>`);
}
function exportData(){
  const docs={};
  if(S.aspects)docs['config/aspects']={list:S.aspects};
  for(const[k,v]of Object.entries(S.items))docs['items/'+k]=v;
  for(const[k,v]of Object.entries(S.goals))docs['goals/'+k]=v;
  for(const[k,v]of Object.entries(S.days))docs['days/'+k]=v;
  for(const[k,v]of Object.entries(S.evals))docs['evals/'+k]=v;
  const blob=new Blob([JSON.stringify({app:'jejak-mimpi',version:1,exported:new Date().toISOString(),docs},null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='jejak-mimpi-cadangan-'+today()+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
}
async function importFile(f){
  try{
    const txt=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsText(f)});
    const j=JSON.parse(txt);
    if(j.app!=='jejak-mimpi'||!j.docs||typeof j.docs!=='object')throw new Error('format');
    const ok=/^(config\/aspects|(items|goals|days|evals)\/[A-Za-z0-9_.\-]+)$/;
    const ops=Object.entries(j.docs).filter(([p,d])=>ok.test(p)&&d&&typeof d==='object'&&!Array.isArray(d));
    if(!ops.length)throw new Error('kosong');
    const n=ops.length;
    $('#sheet').innerHTML=`<h3 style="margin:0 0 6px">Impor ${n} data?</h3><p class="mute">Data dengan nama yang sama bakal ketimpa sama isi file ini.</p><div class="row" style="flex-wrap:wrap"><button class="btn pri" id="impgo">Ya, impor</button><button class="btn" data-act="close">Batal</button></div>`;
    $('#impgo').onclick=async()=>{$('#impgo').disabled=true;$('#impgo').textContent='Lagi impor…';
      try{await db.batchSet(ops);closeModal();toast('Impor beres ✓ '+n+' data')}catch(e){toast('Impor gagal: '+(e?.code||'coba lagi'))}};
  }catch(e){toast('File ini bukan cadangan Jejak Mimpi.')}
}
document.addEventListener('change',e=>{if(e.target.id==='impfile'&&e.target.files[0])importFile(e.target.files[0])});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
  if(a==='menu')menuModal();
  if(a==='export')exportData();
  if(a==='install'&&installEv){installEv.prompt();installEv.userChoice.finally(()=>{installEv=null;closeModal()})}
  if(a==='signout')USER?.signOut?.();
});

/* ---------- data ---------- */
let started=false;
window.JM={start(dbA,user){
  if(started)return;started=true;db=dbA;USER=user;
  const need=['config','items','goals','days','evals'];
  const slow=setTimeout(()=>{if(!need.every(x=>S.loaded[x]))setStatus('Data belum kebaca. Cek internet, nanti nyambung sendiri.')},10000);
  const cache={};
  const upd=()=>{const off=!navigator.onLine||need.some(x=>cache[x]);
    setStatus(!need.every(x=>S.loaded[x])?'Lagi nyambung ke data…':off?'Offline · perubahan kesimpen di HP ini, nanti sinkron sendiri':'Tersinkron · perubahan langsung muncul di HP satunya')};
  addEventListener('online',upd);addEventListener('offline',upd);
  const mark=(n,snap)=>{S.loaded[n]=true;cache[n]=!!snap.metadata.fromCache;if(need.every(x=>S.loaded[x]))clearTimeout(slow);upd()};
  let failed=false;
  const fail=e=>{if(failed)return;failed=true;clearTimeout(slow);
    if(e?.code==='permission-denied'){user.denied?.(user.email);return}
    setStatus('Ada masalah baca data. Coba buka ulang aplikasinya.')};
  const ok=()=>render();
  db.doc('config/aspects').onSnapshot(s=>{const l=s.exists?s.data().list:null;S.aspects=Array.isArray(l)?l.map(a=>({...a})):null;mark('config',s);ok()},fail);
  const coll=(name,target,q)=>(q||db.collection(name)).onSnapshot(s=>{
    for(const c of s.docChanges()){if(c.type==='removed')delete S[target][c.doc.id];else S[target][c.doc.id]=target==='items'?{...c.doc.data(),id:c.doc.id}:{...c.doc.data()}}
    mark(name,s);ok()},fail);
  coll('items','items');coll('goals','goals');coll('evals','evals');
  coll('days','days',db.collection('days').where('date','>=',K(add(new Date(),-400))));
}};
}
