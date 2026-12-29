// Sistema de Bíblia (ACF, AA, NVI) trazido do app Bíblia Sagrada
const BOOKS = [
  ["Gn","Gênesis",50,"pentateuco"],["Ex","Êxodo",40,"pentateuco"],["Lv","Levítico",27,"pentateuco"],["Nm","Números",36,"pentateuco"],["Dt","Deuteronômio",34,"pentateuco"],
  ["Js","Josué",24,"historicos"],["Jz","Juízes",21,"historicos"],["Rt","Rute",4,"historicos"],["1Sm","1 Samuel",31,"historicos"],["2Sm","2 Samuel",24,"historicos"],["1Rs","1 Reis",22,"historicos"],["2Rs","2 Reis",25,"historicos"],["1Cr","1 Crônicas",29,"historicos"],["2Cr","2 Crônicas",36,"historicos"],["Ed","Esdras",10,"historicos"],["Ne","Neemias",13,"historicos"],["Et","Ester",10,"historicos"],
  ["Jó","Jó",42,"poeticos"],["Sl","Salmos",150,"poeticos"],["Pv","Provérbios",31,"poeticos"],["Ec","Eclesiastes",12,"poeticos"],["Ct","Cantares",8,"poeticos"],
  ["Is","Isaías",66,"profetas"],["Jr","Jeremias",52,"profetas"],["Lm","Lamentações",5,"profetas"],["Ez","Ezequiel",48,"profetas"],["Dn","Daniel",12,"profetas"],["Os","Oséias",14,"profetas"],["Jl","Joel",3,"profetas"],["Am","Amós",9,"profetas"],["Ob","Obadias",1,"profetas"],["Jn","Jonas",4,"profetas"],["Mq","Miquéias",7,"profetas"],["Na","Naum",3,"profetas"],["Hc","Habacuque",3,"profetas"],["Sf","Sofonias",3,"profetas"],["Ag","Ageu",2,"profetas"],["Zc","Zacarias",14,"profetas"],["Ml","Malaquias",4,"profetas"],
  ["Mt","Mateus",28,"evangelhos"],["Mc","Marcos",16,"evangelhos"],["Lc","Lucas",24,"evangelhos"],["Jo","João",21,"evangelhos"],
  ["At","Atos",28,"atos"],
  ["Rm","Romanos",16,"epistolas"],["1Co","1 Coríntios",16,"epistolas"],["2Co","2 Coríntios",13,"epistolas"],["Gl","Gálatas",6,"epistolas"],["Ef","Efésios",6,"epistolas"],["Fp","Filipenses",4,"epistolas"],["Cl","Colossenses",4,"epistolas"],["1Ts","1 Tessalonicenses",5,"epistolas"],["2Ts","2 Tessalonicenses",3,"epistolas"],["1Tm","1 Timóteo",6,"epistolas"],["2Tm","2 Timóteo",4,"epistolas"],["Tt","Tito",3,"epistolas"],["Fm","Filemom",1,"epistolas"],["Hb","Hebreus",13,"epistolas"],["Tg","Tiago",5,"epistolas"],["1Pe","1 Pedro",5,"epistolas"],["2Pe","2 Pedro",3,"epistolas"],["1Jo","1 João",5,"epistolas"],["2Jo","2 João",1,"epistolas"],["3Jo","3 João",1,"epistolas"],["Jd","Judas",1,"epistolas"],
  ["Ap","Apocalipse",22,"profecia"]
];

const VERSIONS=[
  {id:"acf",short:"ACF",name:"Almeida Corrigida Fiel"},
  {id:"aa",short:"AA",name:"Almeida Revisada Imprensa Bíblica"},
  {id:"nvi",short:"NVI",name:"Nova Versão Internacional"}
];
const VERSION_URL=id=>`https://raw.githubusercontent.com/thiagobodruk/biblia/master/json/${id}.json`;
const CACHE_NAME="biblia-versoes-v1";
const versionData={};      // id -> [livro][capítulo][versículo] (textos)
const versionPromises={};  // downloads em andamento
const versionNorm={};      // textos normalizados para a busca

function normalizeVersion(raw){
  const books=Array.isArray(raw)?raw:Object.values(raw);
  return books.map(b=>(b.chapters||[]).map(ch=>(Array.isArray(ch)?ch:(ch.verses||[])).map(v=>typeof v==="string"?v:(v.text||""))));
}

// Usa o Cache Storage (quando disponível) para guardar o arquivo da versão e
// permitir leitura offline; sem ele, o navegador ainda usa o cache HTTP normal.
async function fetchVersionRaw(id){
  const url=VERSION_URL(id);
  let cache=null;
  try{cache=("caches" in window)?await caches.open(CACHE_NAME):null;}catch{cache=null;}
  if(cache){
    try{
      const hit=await cache.match(url);
      if(hit)return {raw:await hit.json(),stored:true};
    }catch{}
  }
  const res=await fetch(url);
  if(!res.ok)throw new Error("HTTP "+res.status);
  let stored=false;
  if(cache){try{await cache.put(url,res.clone());stored=true;}catch{}}
  return {raw:await res.json(),stored};
}

function loadVersion(id){
  if(versionData[id])return Promise.resolve(versionData[id]);
  if(versionPromises[id])return versionPromises[id];
  versionPromises[id]=fetchVersionRaw(id).then(({raw})=>{
    const data=normalizeVersion(raw);
    if(data.length<66)throw new Error("Arquivo da versão incompleto");
    versionData[id]=data;
    delete versionPromises[id];
    return data;
  }).catch(e=>{delete versionPromises[id];throw e;});
  return versionPromises[id];
}


let bibleReq=0, currentRef="", wholeChapter=false;
let bibleVersion="acf";
try{ const v=localStorage.getItem("daniel_bible"); if(VERSIONS.some(x=>x.id===v)) bibleVersion=v; }catch(e){}

async function showRef(){
  const req=++bibleReq, version=bibleVersion, body=$("sheetBody");
  const m=currentRef.match(/^(.+) (\d+):(\d+)(?:[-–](\d+))?$/);
  const book=m?BOOKS.findIndex(b=>b[1]===m[1]):-1;
  if(book<0){ body.innerHTML='<div class="error">Referência não reconhecida.</div>'; return; }
  const chapter=+m[2], first=+m[3], last=+(m[4]||m[3]);
  $("sheetTitle").textContent=wholeChapter?m[1]+" "+chapter:currentRef;
  $("wholeBtn").textContent=wholeChapter?"Só a referência":"Capítulo inteiro";
  if(!versionData[version]) body.innerHTML='<div class="loading">Carregando a Bíblia…<br><small>Na primeira vez pode demorar um pouco.</small></div>';
  try{
    const data=await loadVersion(version);
    if(req!==bibleReq) return;
    const verses=data[book]?.[chapter-1]||[];
    const html=verses.map((t,i)=>{
      const n=i+1, hit=n>=first&&n<=last;
      return wholeChapter||hit?`<div class="verse${wholeChapter&&hit?" hit":""}"><b>${n}</b>${escapeHtml(String(t).trim())}</div>`:"";
    }).join("");
    body.innerHTML=html||'<div class="error">Este versículo não existe nesta versão.</div>';
    body.scrollTop=0;
    body.querySelector(".hit")?.scrollIntoView({block:"center"});
  }catch(e){
    if(req===bibleReq) body.innerHTML='<div class="error">Não foi possível carregar esta versão. Verifique a internet e tente de novo.</div>';
  }
}
function openBible(ref){ currentRef=ref; wholeChapter=false; $("overlay").classList.add("show"); showRef(); }

$("bibleVersion").innerHTML=VERSIONS.map(v=>`<option value="${v.id}">${v.short} – ${v.name}</option>`).join("");
$("bibleVersion").value=bibleVersion;
$("bibleVersion").onchange=e=>{ bibleVersion=e.target.value; try{localStorage.setItem("daniel_bible",bibleVersion)}catch(x){} showRef(); };
$("wholeBtn").onclick=()=>{ wholeChapter=!wholeChapter; showRef(); };
