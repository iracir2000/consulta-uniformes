(() => {
"use strict";
const $ = id => document.getElementById(id);
const DAY = 86400000;
const anchor = Date.UTC(2026,11,2);
const todayParts = new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
const part = type => Number(todayParts.find(p=>p.type===type).value);
const today = Date.UTC(part("year"),part("month")-1,part("day"));
const fmt = new Intl.DateTimeFormat("pt-BR",{timeZone:"UTC",day:"2-digit",month:"2-digit",year:"numeric"});
const monthFmt = new Intl.DateTimeFormat("pt-BR",{timeZone:"UTC",month:"long",year:"numeric"});
const base = ms => ms>=anchor && (ms-anchor)%(14*DAY)===0;
let exceptions=new Map(), ready=false;
const parse=s=>Date.parse(s+"T00:00:00Z");
const isExchange=ms=>(base(ms)&&!exceptions.has(ms))||[...exceptions.values()].some(r=>r.status==="rescheduled"&&parse(r.new_date)===ms);
const removed=ms=>exceptions.has(ms);
let year = part("year"), month = part("month")-1;
function nextDate(){
 let next=anchor+Math.max(0,Math.ceil((today-anchor)/(14*DAY)))*14*DAY;
 while(exceptions.has(next))next+=14*DAY;
 for(const r of exceptions.values())if(r.status==="rescheduled"){const d=parse(r.new_date);if(d>=today&&d<next)next=d;}
 $("proximaTroca").textContent=(ready?"Próxima troca programada: ":"Previsão sem confirmação: ")+fmt.format(next);
}
async function refresh(){
 try{
 const all=[];for(let offset=0;;offset+=500){const {data,error}=await client.from("calendar_exceptions_test").select("original_date,status,new_date,note").order("original_date").range(offset,offset+499);if(error)throw error;all.push(...data);if(data.length<500)break;}
 exceptions=new Map(all.map(r=>[parse(r.original_date),r]));ready=true;
 }catch(e){ready=false;}
 nextDate();render();
}
function render(){
 const first=new Date(Date.UTC(year,month,1));
 const title=monthFmt.format(first);
 $("mesTitulo").textContent=title.charAt(0).toUpperCase()+title.slice(1);
 const grid=$("diasCalendario"); grid.replaceChildren();
 const add=(text,cls,label)=>{const el=document.createElement("div");el.className=cls;el.textContent=text;if(label)el.setAttribute("aria-label",label);grid.append(el);};
 ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].forEach(d=>add(d,"cal-semana"));
 for(let i=0;i<first.getUTCDay();i++)add("","cal-dia");
 const dates=[];
 for(let d=1;d<=new Date(Date.UTC(year,month+1,0)).getUTCDate();d++){
 const ms=Date.UTC(year,month,d), exchange=isExchange(ms), now=ms===today;
 if(exchange)dates.push(d);
 const old=removed(ms);
 add(String(d),"cal-dia"+(exchange?" cal-troca":old?" cal-cancelada":"")+(now?" cal-hoje":""),fmt.format(ms)+(exchange?", troca prevista":old?", data alterada":"")+(now?", hoje":""));
 }
 $("datasMes").textContent=dates.length?"Trocas previstas neste mês: "+dates.map(d=>String(d).padStart(2,"0")).join(", "):"Nenhuma troca prevista neste mês.";
 const notes=[];
 for(const [ms,r] of exceptions){const newMs=r.new_date?parse(r.new_date):NaN;const inMonth=t=>{const d=new Date(t);return d.getUTCFullYear()===year&&d.getUTCMonth()===month;};if(inMonth(ms)||inMonth(newMs))notes.push(fmt.format(ms)+(r.status==="cancelled"?" cancelada":" reagendada para "+fmt.format(newMs))+(r.note?" — "+r.note:""));}
 $("datasMes").textContent+=(notes.length?" | "+notes.join(" | "):"")+(ready?"":" | Não foi possível confirmar alterações; consulte novamente.");
}
function move(n){const d=new Date(Date.UTC(year,month+n,1));year=d.getUTCFullYear();month=d.getUTCMonth();render();}
$("mesAnterior").addEventListener("click",()=>move(-1));
$("mesSeguinte").addEventListener("click",()=>move(1));
$("abrirCalendario").addEventListener("click",()=>{const el=$("calendario");el.hidden=!el.hidden;$("abrirCalendario").setAttribute("aria-expanded",String(!el.hidden));if(!el.hidden)refresh();});
nextDate();render();refresh();
window.addEventListener("focus",refresh);
})();