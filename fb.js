import {initializeApp} from './vendor/firebase-app.js';
import {getAuth,onAuthStateChanged,GoogleAuthProvider,signInWithPopup,signInWithRedirect,getRedirectResult,signOut} from './vendor/firebase-auth.js';
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,doc,collection,query,where,setDoc,deleteDoc,onSnapshot,writeBatch} from './vendor/firebase-firestore.js';

const gate=document.getElementById('gate');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const show=html=>{gate.innerHTML=`<div class="box"><img src="icons/icon-192.png" alt="">${html}</div>`;gate.hidden=false};

// config.js dibaca sebagai teks, jadi kotak dari Firebase bisa ditempel utuh, sama atau tanpa baris import-nya.
const cfgText=await fetch('./config.js').then(r=>r.ok?r.text():'').catch(()=>'');
const firebaseConfig={};
for(const k of ['apiKey','authDomain','projectId','storageBucket','messagingSenderId','appId']){
  const m=cfgText.match(new RegExp('\\b'+k+'["\']?\\s*:\\s*["\']([^"\']+)["\']'));
  if(m)firebaseConfig[k]=m[1];
}

if(!cfgText){
  show('<h2>Jejak Mimpi</h2><p>Belum bisa kebuka, internetnya lagi putus. Coba lagi sebentar.</p><button class="btn" onclick="location.reload()">Coba lagi</button>');
}else if(!firebaseConfig.apiKey||firebaseConfig.apiKey.startsWith('PASTE')){
  show('<h2>Jejak Mimpi</h2><p>Aplikasinya udah siap, tinggal file config.js diisi pakai kotak firebaseConfig dari Firebase.</p>');
}else{
  const app=initializeApp(firebaseConfig);
  const auth=getAuth(app);
  let fs;
  try{fs=initializeFirestore(app,{ignoreUndefinedProperties:true,localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})})}
  catch(e){fs=initializeFirestore(app,{ignoreUndefinedProperties:true})}

  const wrap=s=>({id:s.id,exists:s.exists(),data:()=>s.data(),metadata:s.metadata});
  const q=ref=>({
    where:(f,o,v)=>q(query(ref,where(f,o,v))),
    onSnapshot:(next,err)=>onSnapshot(ref,{includeMetadataChanges:true},
      s=>next({docs:s.docs.map(wrap),size:s.size,empty:s.empty,metadata:s.metadata,docChanges:()=>s.docChanges().map(c=>({type:c.type,doc:wrap(c.doc)}))}),err)
  });
  const dbA={
    doc:p=>({
      set:d=>setDoc(doc(fs,p),d),
      delete:()=>deleteDoc(doc(fs,p)),
      onSnapshot:(next,err)=>onSnapshot(doc(fs,p),{includeMetadataChanges:true},s=>next(wrap(s)),err)
    }),
    collection:c=>Object.assign(q(collection(fs,c)),{doc:()=>({id:doc(collection(fs,c)).id})}),
    batchSet:async ops=>{for(let i=0;i<ops.length;i+=400){const b=writeBatch(fs);ops.slice(i,i+400).forEach(([p,d])=>b.set(doc(fs,p),d));await b.commit()}}
  };

  const signin=()=>{
    show('<h2>Jejak Mimpi</h2><p>Masuk pakai akun Google kalian.</p><button class="btn" id="gbtn">Masuk pakai Google</button><p id="gerr" style="font-size:14px"></p>');
    document.getElementById('gbtn').onclick=()=>{
      const p=new GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
      signInWithPopup(auth,p).catch(e=>{
        if(['auth/popup-blocked','auth/operation-not-supported-in-this-environment','auth/cancelled-popup-request'].includes(e?.code))return signInWithRedirect(auth,p);
        if(e?.code!=='auth/popup-closed-by-user')document.getElementById('gerr').textContent='Gagal masuk ('+(e?.code||'coba lagi')+').';
      });
    };
  };
  getRedirectResult(auth).catch(()=>{});
  onAuthStateChanged(auth,u=>{
    if(!u){signin();return}
    gate.hidden=true;
    window.JM.start(dbA,{email:u.email,name:u.displayName,
      suggest:isi=>import('./ai.js').then(m=>m.saran(app,isi)),
      signOut:()=>signOut(auth).then(()=>location.reload()),
      denied:email=>show(`<h2>Belum diizinkan</h2><p>Akun ${esc(email)} belum masuk daftar di Rules Firestore. Tambahin emailnya di sana, terus buka ulang.</p><button class="btn" id="gout">Ganti akun</button>`)||document.getElementById('gout').addEventListener('click',()=>signOut(auth).then(()=>location.reload()))});
  });
}
