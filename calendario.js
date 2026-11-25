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
const isExchange = ms => ms>=anchor && ((ms-anchor)/DAY)%14===0;
let year = part("year"), month = part("month")-1;
const next = anchor + Math.max(0,Math.ceil((today-anchor)/(14*DAY)))*14*DAY;
$("proximaTroca").textContent = "Próxima troca prevista: "+fmt.format(next);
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
 add(String(d),"cal-dia"+(exchange?" cal-troca":"")+(now?" cal-hoje":""),fmt.format(ms)+(exchange?", troca prevista":"")+(now?", hoje":""));
 }
 $("datasMes").textContent=dates.length?"Trocas previstas neste mês: "+dates.map(d=>String(d).padStart(2,"0")).join(", "):"Nenhuma troca prevista neste mês.";
}
function move(n){const d=new Date(Date.UTC(year,month+n,1));year=d.getUTCFullYear();month=d.getUTCMonth();render();}
$("mesAnterior").addEventListener("click",()=>move(-1));
$("mesSeguinte").addEventListener("click",()=>move(1));
$("abrirCalendario").addEventListener("click",()=>{const el=$("calendario");el.hidden=!el.hidden;$("abrirCalendario").setAttribute("aria-expanded",String(!el.hidden));if(!el.hidden)render();});
render();
})();