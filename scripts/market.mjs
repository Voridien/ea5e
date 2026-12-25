import {MOD,DATA_DIR,worldEntry,labelOf,idFor} from "./import.mjs";

const safe=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const clean=s=>s.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]+/g," ").trim();
const rate={cinnabar:1,slate:10,"half-seal":50,seal:100,iron:1000};
export function readPrice(price){
  let s=price.toLowerCase().trim();
  if(s==="free"||s==="included")return {cost:0,deposit:false};
  const deposit=/ deposit$/.test(s);
  s=s.replace(/ (deposit|each)$/,"");
  if(!/^\d+ (?:cinnabars?|slates?|half-seals?|seals?|iron)(?: \d+ (?:cinnabars?|slates?|half-seals?|seals?|iron))*$/.test(s))return null;
  const cost=Array.from(s.matchAll(/(\d+) (cinnabar|slate|half-seal|seal|iron)/g)).reduce((acc,[,n,u])=>acc+Number(n)*rate[u],0);
  return Number.isSafeInteger(cost)&&cost<=1e9?{cost,deposit}:null;
}
export function coins(n){
  const result=[];
  for(const name of ["iron","seal","slate","cinnabar"]){
    const v=Math.floor(n/rate[name]);n%=rate[name];
    if(v)result.push(v+" "+name+(v>1&&["seal","slate"].includes(name)?"s":""));
  }
  return result.join(", ")||"0 cinnabar";
}
function allowed(d){
  return d&&(game.user.isGM||d.testUserPermission?.(game.user,2)===true);
}
function stock(){
 const rows=[];
 for(let n=1;n<=26;n++){
  const num=String(n).padStart(2,"0"),key="poi"+num,j=worldEntry(key);
  if(!allowed(j)||labelOf(j).key!==key||labelOf(j).kind!=="city")continue;
  for(const p of j.pages.contents){
    if(!allowed(p)||p.type!=="text"||![idFor(key+"p0"),idFor(key+"p1")].includes(labelOf(p).pageKey))continue;
    // A detached template keeps all page content inert and prevents image requests.
    const box=document.createElement("template");box.innerHTML=p.text.content;
    box.content.querySelectorAll(".secret,[data-visibility],[hidden],script,style").forEach(e=>e.remove());
    for(const t of box.content.querySelectorAll("table")){
      const text=r=>Array.from(r.cells,c=>c.textContent.replace(/\s+/g," ").trim());
      const [head,...data]=t.rows;
      if(!head||text(head).join("|").toLowerCase()!=="offering|price|details")continue;
      for(const row of data){
        if(row.cells.length!==3)continue;
        const [name,price,detail]=text(row);
        if(!name)continue;
        const code=JSON.stringify([j.id,p.id,name,price,detail]);
        rows.push({j,p,num,name,price,detail,code,amount:readPrice(price),search:clean([name,detail,j.name,labelOf(j).tag,price].join(" "))});
      }
    }
  }
 }
 return rows;
}
export class Market extends foundry.applications.api.ApplicationV2{
 static DEFAULT_OPTIONS={id:"aetherys-spirehold-market",classes:["aes-window"],window:{title:"Aetherys | Spirehold Market",icon:"fa-solid fa-basket-shopping",resizable:true},position:{width:735,height:690}};
 basket=new Map();
 async _renderHTML(){
   const el=document.createElement("div");el.className="aes-panel aes-mkt";
   const rows=stock(),shops=new Map(rows.map(({num,j})=>[num,j.name]));
   const valid=new Set(rows.map(r=>r.code));
   for(const k of this.basket.keys())if(!valid.has(k))this.basket.delete(k);
   const q=r=>this.basket.get(r.code)||0;
   el.innerHTML=`<header><div><small>HIGHWARD &nbsp; / &nbsp; ${game.user.isGM?"GM VIEW":"SHARED COUNTERS"}</small><h1>Spirehold Market</h1><p>${shops.size} locations &nbsp; · &nbsp; ${rows.length} goods and services</p></div></header>
   <div class="aes-controls"><input type="search" aria-label="Find an item or service" placeholder="Search items, shops or uses…"><select aria-label="Choose a location"><option value="">All locations</option>${[...shops].map(([k,v])=>'<option value="'+k+'">'+safe(v)+'</option>').join("")}</select>
   <select aria-label="Maximum unit price"><option value="all">Any price</option><option value="0">Free / included</option><option value="10">Up to 1 slate</option><option value="50">Up to ½ seal</option><option value="100">Up to 1 seal</option><option value="1000">Up to 1 iron</option></select></div>
   <div class="aes-switch"><button type="button" data-act="browse" aria-pressed="true">Browse</button><button type="button" data-act="basket" aria-pressed="false">My list</button><span role="status"></span><button type="button" data-act="reload">Refresh</button></div>
   <div class="aes-results"></div>
   <div class="aes-check"><div><small>COIN TO BRING</small><strong></strong><span></span></div><button type="button" data-act="clear">Clear list</button></div>
   <div class="aes-disclaimer">10 cinnabar = 1 slate &nbsp; · &nbsp; 10 slates = 1 seal &nbsp; · &nbsp; 10 seals = 1 iron<br>Confirm purchases with your GM. This list lasts until you close it. Your sheet stays unchanged.</div>`;
   el.querySelector("header").style.backgroundImage='linear-gradient(90deg,#0b3033 10%,#0b3033e8 36%,#0b30332b 78%),url("'+DATA_DIR+'/plates/10.jpg")';
   const list=el.querySelector(".aes-results"),input=el.querySelector("input"),[shop,limit]=el.querySelectorAll("select");
   const btn=a=>el.querySelector('[data-act="'+a+'"]');
   let review=false,visible=[],end=0;
   const append=()=>{
     const slice=visible.slice(end,end+45);end+=slice.length;
     list.querySelector(".aes-more")?.remove();
     list.insertAdjacentHTML("beforeend",slice.map(i=>{
       const r=rows[i];
       return `<article data-i="${i}"><div class="aes-place"><button type="button" data-act="guide">${safe(r.j.name)}</button><strong>${safe(r.name)}</strong><small>${safe(r.detail)}</small></div><span class="aes-price">${safe(r.price)}</span><div class="aes-howmany"><button type="button" data-act="sub" aria-label="Remove one ${safe(r.name)}" ${q(r)?"":"disabled"}>−</button><b>${q(r)}</b><button type="button" data-act="add" aria-label="Add one ${safe(r.name)}">+</button></div></article>`;
     }).join("")+(end<visible.length?'<button type="button" data-act="more" class="aes-more">More results</button>':''));
   };
   const total=()=>{
      let due=0,loan=0,unknown=0,count=0;
      for(const r of rows){
        const n=q(r);count+=n;
        if(!r.amount)unknown+=n;
        else if(r.amount.deposit)loan+=r.amount.cost*n;
        else due+=r.amount.cost*n;
      }
      btn("clear").disabled=count===0;
      btn("basket").textContent="My list ("+count+")";
      el.querySelector(".aes-check strong").textContent=coins(due+loan)+(unknown?" + quote":"");
      el.querySelector(".aes-check span").textContent=(loan?"Includes "+coins(loan)+" in refundable deposits. ":"")+(unknown?unknown+" to confirm at the counter.":"");
   };
   const refresh=()=>{
      const terms=clean(input.value).split(" ").filter(Boolean);
      visible=rows.map((_,i)=>i).filter(i=>{
        const r=rows[i];return review?q(r)>0:(!shop.value||shop.value===r.num)&&terms.every(t=>r.search.includes(t))&&(limit.value==="all"||(r.amount&&r.amount.cost<=+limit.value));
      });
      btn("browse").setAttribute("aria-pressed",String(!review));btn("basket").setAttribute("aria-pressed",String(review));
      for(const control of [shop,limit,input])control.disabled=review;
      el.querySelector(".aes-switch span").textContent=visible.length+(visible.length===1?" entry":" entries");
      list.replaceChildren();list.scrollTop=0;end=0;
      if(visible.length)append();
      else list.innerHTML='<p class="aes-empty">'+(!rows.length?"No counters available. Ask your GM to share a location guide, then choose Refresh.":review?"Choose Browse and add items with +.":"Try a different search, price or location.")+'</p>';
      total();
   };
   input.oninput=shop.onchange=limit.onchange=refresh;
   el.addEventListener("click",async e=>{
     const b=e.target.closest("button[data-act]");if(!b)return;
     const a=b.dataset.act;
     if(a==="reload"){await this.render({force:true});return;}
     if(a==="more"){append();return;}
     if(a==="clear"){this.basket.clear();review=false;refresh();return;}
     if(a==="browse"||a==="basket"){review=a==="basket";refresh();return;}
     const line=b.closest("[data-i]"),r=rows[Number(line?.dataset.i)];if(!r)return;
     if(!allowed(r.j)||!allowed(r.p)){await this.render({force:true});return;}
     if(a==="guide"){
       await r.j.sheet.render(true,{pageId:r.p.id});if(r.j.sheet.rendered)await r.j.sheet.goToPage?.(r.p.id);
       return;
     }
     const n=Math.min(999,Math.max(0,q(r)+(a==="add"?1:-1)));
     if(n)this.basket.set(r.code,n);else this.basket.delete(r.code);
     if(review&&!n){refresh();return;}
     line.querySelector("b").textContent=String(n);line.querySelector('[data-act="sub"]').disabled=!n;total();
   });
   refresh();return el;
 }
 _replaceHTML(result,content){content.replaceChildren(result);}
}
let windowRef;
export function openMarket(){
 if(!windowRef?.rendered)windowRef=new Market();
 return windowRef.render({force:true});
}
