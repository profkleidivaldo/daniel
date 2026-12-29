// Minha Decisão, devolutivas, WhatsApp, aula ao vivo e gravações
let decisions={}; try{ decisions=JSON.parse(store.get("daniel_decisions"))||{}; }catch(e){}
let info={config:{},feedback:[]};
const el=(tag,cls,text)=>{const n=document.createElement(tag); if(cls)n.className=cls; if(text)n.textContent=text; return n;};
const link=(text,url,cls)=>{const a=el("a",cls||"btn ghost",text); a.href=url; a.target="_blank"; a.rel="noopener"; return a;};
const whats=(n,msg)=>"https://wa.me/"+n+"?text="+encodeURIComponent(msg);

function showFeedback(i){
  document.querySelectorAll(".fb").forEach(n=>n.remove());
  const areas=document.querySelectorAll("textarea"), box=$("decisionBox");
  info.feedback.filter(f=>f[1]===i+1).forEach(f=>{
    const n=el("div","fb"); n.append(el("b","","Resposta do professor"),el("p","",f[3]));
    if(f[2]===0) box?.append(n); else areas[f[2]-1]?.after(n);
  });
  if(box && info.config.whats){
    const b=link("Tirar dúvida no WhatsApp",whats(info.config.whats,"Olá! Sou "+getName()+" e tenho uma dúvida na lição "+(i+1)+"."),"btn ghost fb");
    box.append(b);
  }
}
const baseRender=renderLesson;
renderLesson=function(i){
  baseRender(i); $("decisionBox")?.remove();
  const box=el("div","decision"); box.id="decisionBox"; box.append(el("h3","","Minha Decisão"),el("p","","Marque o que você decide hoje:"));
  DECISIONS[i].forEach((text,j)=>{
    const label=el("label"), c=el("input"); c.type="checkbox"; c.checked=(decisions[i]||[]).includes(j);
    c.onchange=()=>{ const set=new Set(decisions[i]||[]); c.checked?set.add(j):set.delete(j); decisions[i]=[...set]; store.set("daniel_decisions",JSON.stringify(decisions)); queueSync(); };
    label.append(c,el("span","",text)); box.append(label);
  });
  $("nextLesson").parentElement.before(box);
  showFeedback(i); loadInfo().then(()=>{ if($("decisionBox")===box) showFeedback(i); });
};

const phone=el("input"); phone.type="tel"; phone.placeholder="WhatsApp com DDD (opcional)"; phone.setAttribute("aria-label",phone.placeholder);
phone.value=store.get("daniel_phone")||""; phone.onchange=()=>{ store.set("daniel_phone",phone.value.trim()); queueSync(); };
$("me").parentElement.after(phone);

async function loadInfo(){
  if(!API_URL) return;
  try{ const r=await (await fetch(API_URL,{method:"POST",body:JSON.stringify({action:"info",id:uid})})).json(); if(r.ok) info=r; }catch(e){}
}
function nextClass(c){
  const now=Date.now(), shift=(c.tz||0)*60000, base=new Date(now-shift), dur=(c.duracao||60)*60000;
  for(let d=-1;d<8;d++){
    const day=new Date(Date.UTC(base.getUTCFullYear(),base.getUTCMonth(),base.getUTCDate()+d));
    const time=(c.agenda||{})[day.getUTCDay()]; if(!time) continue;
    const [h,m]=time.split(":").map(Number), start=day.getTime()+(h*60+m)*60000+shift;
    if(now<start+dur) return {start, open:now>=start-600000};
  }
}
function renderLive(){
  const c=info.config, n=nextClass(c), scheduled=Object.values(c.agenda||{}).some(Boolean), open=!scheduled||n?.open;
  const box=$("liveBox"); box.textContent="";
  if(c.aviso) box.append(el("p","",c.aviso));
  if(n) box.append(el("p","",n.open?"A aula está aberta agora.":"Próxima aula: "+new Date(n.start).toLocaleString("pt-BR",{weekday:"long",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+". A sala abre 10 minutos antes."));
  if(!c.link) box.append(el("p","","O professor ainda não publicou o link da aula."));
  else if(open) box.append(link("Entrar na aula",c.link,"btn primary"));
  if(c.gravacoes?.length){
    box.append(el("h2","","Aulas gravadas"));
    c.gravacoes.forEach(g=>{ const p=el("p"); p.append(link(g.titulo,g.url)); box.append(p); });
  }
}
$("liveBtn").onclick=async()=>{ showView("liveView"); $("liveBox").textContent="Carregando…"; await loadInfo(); renderLive(); };
$("backHome2").onclick=()=>{ renderHome(); showView("homeView"); };
loadInfo();
