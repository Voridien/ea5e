import {Market,openMarket} from "./market.mjs";
import {MOD,DATA_DIR,worldEntry,getState,getScene,synchronize,exportGuides,labelOf} from "./import.mjs";
const version=()=>game.modules.get(MOD).version;
const escape=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const cmd=(act,label,icon="",num="")=>`<button type="button" data-aes="${act}" data-n="${num}">${icon?'<i class="fa-solid fa-'+icon+'" aria-hidden="true"></i>':""}${label}</button>`;
const noteFor=(scene,num)=>scene?.notes.find(n=>labelOf(n).key==="poi"+num||n.entryId===worldEntry("poi"+num)?.id);
function entryText(j){
  const plain=j.pages.map(p=>p.text?.content||"").join(" ").replace(/<[^>]*>/g," ").replace(/&amp;/g,"&");
  return (j.name+" "+labelOf(j).tag+" "+labelOf(j).area+" "+plain).toLowerCase();
}
function openJournal(key){
  const j=worldEntry(key);
  if(!j)throw Error("Entry missing. Try Repair missing.");
  return j.sheet.render(true);
}
const handouts=["langs","armour","home"];
const refKeys=[...handouts,"gaz","high","deep"];
const getRef=k=>refKeys.includes(k)&&labelOf(worldEntry(k)).kind===(handouts.includes(k)?"reference":"gazetteer")?worldEntry(k):undefined;
async function openReference(key,pid){
  const j=getRef(key);
  if(!j)throw Error("Use Sync to add the player references.");
  const sheet=j.sheet;
  if(!pid)return sheet.render(true);
  const page=j.pages.get(pid);
  if(!page)throw Error("Missing reference page. Use Repair missing.");
  await sheet.render(true,{pageId:pid});
  if(sheet.rendered&&typeof sheet.goToPage==="function")await sheet.goToPage(pid);
}
function refBar(){
  return handouts.map(key=>{
    const j=getRef(key);
    if(!j)return "";
    const name={langs:"Languages",armour:"Armour",home:"Home & coin"}[key];
    const pdf=j.pages.find(p=>p.type==="pdf");
    const shown=j.ownership.default>=2;
    return '<div class="aes-handout">'+cmd("reference",name,({langs:"language",armour:"shield-halved",home:"coins"}[key]||"book"),key)+
      (pdf?cmd("refpage","PDF","file-pdf",key+"|"+pdf.id):"")+
      cmd("refshare","Access",shown?"lock-open":"lock",key)+'</div>';
  }).join("");
}
function refSearch(query){
  if(!query)return "";
  const token=query.toUpperCase().replace(/[ ,+\/.-]/g,"");
  const code=/^[HMLU]{3}$/.test(token)?token.split("").sort().join(""):null;
  const links=[];
  for(const key of refKeys){
    const j=getRef(key);
    if(!j)continue;
    for(const p of j.pages.contents){
      if(!labelOf(p).pageKey||p.type!=="text")continue;
      const match=p.name.match(/^([HMLU]{3}) · /);
      const plain=p.text?.content?.replace(/@UUID\[[^\]]+\]\{[^}]*\}/g," ").replace(/<[^>]*>/g," ").replace(/&amp;/g,"&")??"";
      const searchable=(p.name+" "+plain).replace(/\s+/g," ").toLowerCase();
      if(code ? (match&&match[1].split("").sort().join("")===code) : searchable.includes(query)){
        links.push(cmd("refpage",({high:"Highward · ",deep:"Deepward · ",gaz:"GM · "}[key]||"")+escape(p.name),({langs:"language",armour:"shield-halved",home:"coins"}[key]||"book"),key+"|"+p.id));
      }
    }
  }
  return links.join("");
}
function resultMessage(s){
  return [s.created+" journals added",s.pins+" pins added",s.updated+" pages updated",s.added+" pages restored or added",s.saved.length+" local edits kept",s.missing.length+" left deleted"].join(" · ");
}
class Atlas extends foundry.applications.api.ApplicationV2 {
  static DEFAULT_OPTIONS={
    id:"aetherys-spirehold-manager",
    classes:["aes-window"],window:{title:"Aetherys | Spirehold Atlas",icon:"fa-solid fa-compass",resizable:true},
    position:{width:760,height:730}
  };
  async _renderHTML(){
    const el=document.createElement("div");el.className="aes-panel";
    if(!game.user.isGM)return el;
    const state=getState(),scene=getScene(state);
    const journals=game.journal.filter(j=>{
      const f=labelOf(j);
      return f.kind==="city"&&f.num&&worldEntry(f.key)?.id===j.id;
    }).sort((a,b)=>labelOf(a).num.localeCompare(labelOf(b).num));
    const count=journals.filter(j=>noteFor(scene,labelOf(j).num)).length;
    const index=new Map(journals.map(j=>[labelOf(j).num,entryText(j)]));
    const ready=!!(state.sceneId||scene||journals.length);
    const intro=`<header><div><small>HIGHWARD &nbsp; / &nbsp; GM ATLAS &nbsp; · &nbsp; v${escape(version())}</small><h1>Spirehold</h1><p>${ready?count+" map pins &nbsp; · &nbsp; "+journals.length+" locations":"City of the Ancient Rings"}</p></div><img src="${DATA_DIR}/spirehold.png" alt=""></header>`;
    const rows=journals.map(j=>{
      const {num,tag,area}=labelOf(j),pin=noteFor(scene,num);
      const share=j.ownership.default>=2?"Observer+":"Restricted";
      return `<article data-entry="${num}"><span class="aes-num">${num}</span><div class="aes-place"><strong>${escape(j.name.replace(/^\d+ • /,""))}</strong><small>${escape(tag)} · ${escape(area)} · ${share}</small></div><div class="aes-tools">${pin?cmd("locate","Pin","location-dot",num):""}${cmd("shop","Guide","book-open",num)}${cmd("gm","GM","key",num)}${cmd("share","Access","user",num)}</div></article>`;
    }).join("");
    el.innerHTML=intro+(ready?`
      <div class="aes-bar">${cmd("map","View map","map")}${cmd("index","Directory","list")}${cmd("opening","Signup","feather")}${cmd("market","Market","basket-shopping")}${cmd("sync","Sync","arrows-rotate")}${cmd("repair","Repair missing","wrench")}${cmd("export","Export","file-arrow-down")}</div>
      <div class="aes-bar aes-notes"><b>GM gazetteer</b>${cmd("reference","Desk","book-open","gaz")}${cmd("reference","Highward","sun","high")}${cmd("reference","Deepward","moon","deep")}${getRef("gaz")?.pages.find(p=>p.type==="pdf")?cmd("refpage","Book PDF","file-pdf","gaz|"+getRef("gaz").pages.find(p=>p.type==="pdf").id):""}</div>
      <div class="aes-info"><b>Access</b> shares one guide or handout. Players see its stock in <b>Spirehold Market</b>. GM scenes stay separate.</div>
      <div class="aes-reference">${refBar()||'<span>Choose Sync to install the handouts.</span>'}</div>
      <input type="search" placeholder="Search shops, gazetteer notes, languages or armour codes…" aria-label="Search the atlas and handouts" value="${escape(this.term)}">
      <div class="aes-results"><div class="aes-ref-hits"></div>${rows}<p class="aes-empty" hidden>No matching locations or reference pages.</p></div>
      <div class="aes-status" role="status">${state.version===version()?"Ready. Sync preserves edited pages and existing pins.":"A new edition is available. Sync to apply it."}</div>
    `:`
      <div class="aes-start"><h2>Bring the city into this world</h2><p>Import a gridless city scene with 26 linked pins, a directory, local shops, private GM encounters and the signup event <i>One Iron Each</i>.</p><p>Includes <b>Languages of Aetherys</b> and <b>EA5E Armour Specialisations</b> with searchable pages and the original PDFs. <b>Home and coin</b> gives players both hometown handouts.</p><p>Explore 52 GM notes and the illustrated gazetteer. The Market reads prices from your city guides and respects their sharing settings.</p>
      <p>All journals begin private. Choose Access to reveal a location or handout. The scene will stay inactive until you choose to show it.</p>
      ${cmd("sync","Import Spirehold","map-location-dot")}
      <p>After an update, return here to sync. Your existing map pins, extra pages and changes to local guides stay in place.</p></div>
    `);
    const filter=()=>{
      let hits=0;const term=(this.term||"").trim().toLowerCase();
      for(const row of el.querySelectorAll("[data-entry]")){
        const match=index.get(row.dataset.entry).includes(term);
        row.hidden=!match;if(match)hits++;
      }
      const refs=el.querySelector(".aes-ref-hits");
      if(refs){refs.innerHTML=refSearch(term);hits+=refs.childElementCount;}
      const empty=el.querySelector(".aes-empty");if(empty)empty.hidden=!!hits;
    };
    el.querySelector("input")?.addEventListener("input",e=>{this.term=e.target.value;filter();});
    filter();
    el.addEventListener("click",async e=>{
      const b=e.target.closest("button[data-aes]");if(!b||this.busy||!game.user.isGM)return;
      e.preventDefault();e.stopPropagation();
      this.busy=true;
      const scroll=el.querySelector(".aes-results")?.scrollTop||0;
      try{
        const {aes,n}=b.dataset;
        if(aes==="market")await openMarket();
        if(aes==="reference"||aes==="refpage"){
          const [key,pid]=n.split("|");await openReference(key,pid);
        }
        if(aes==="shop"||aes==="gm")await openJournal((aes==="shop"?"poi":"gm")+n);
        if(aes==="index"||aes==="opening")await openJournal(aes);
        if(aes==="map"||aes==="locate"){
          if(!scene)throw Error("Use Repair missing to restore the map.");
          if(globalThis.canvas?.scene?.id!==scene.id)await scene.view();
          if(aes==="locate"){
            const note=noteFor(scene,n);
            if(note&&globalThis.canvas?.scene?.id===scene.id&&canvas.ready)await canvas.animatePan({x:note.x,y:note.y,scale:1.15,duration:400});
          }
          await this.minimize();
        }
        if(aes==="export"){
          const yes=await foundry.applications.api.DialogV2.confirm({window:{title:"Export the location guides?"},rejectClose:false,
            content:"<p>Save a local JSON file of your numbered guide pages and pin positions for a future revision. This includes unrevealed guides and any private text you wrote on those pages. Review it before sharing.</p><p>Separate GM journals and extra pages are omitted. This file is for editing, not a world backup.</p>"});
          if(!yes)return;
          const blob=new Blob([JSON.stringify(exportGuides(),null,2)],{type:"application/json"});
          const link=document.createElement("a");
          link.download="Spirehold-Guides-"+version()+".json";link.href=URL.createObjectURL(blob);
          document.body.appendChild(link);link.click();link.remove();
          setTimeout(()=>URL.revokeObjectURL(link.href),30000);
        }
        if(aes==="share"||aes==="refshare"){
          const j=aes==="refshare"?(handouts.includes(n)?getRef(n):null):worldEntry("poi"+n);
          if(!j)throw Error("Use Sync or Repair missing before changing access.");
          const target=j.ownership.default>=2?0:2;
          const yes=await foundry.applications.api.DialogV2.confirm({window:{title:target?"Reveal this guide?":"Restrict this guide?"},rejectClose:false,
            content:"<p><b>"+escape(j.name)+"</b></p><p>"+(target?"All pages in this journal will become readable by default, including any you added. Check for private details first.":"Default access will return to None.")+" Individual overrides are kept. Other journal permissions stay unchanged.</p>"});
          if(yes){await j.update({"ownership.default":target});await this.render();const list=this.element.querySelector(".aes-results");if(list)list.scrollTop=scroll;}
        }
        if(aes==="sync"||aes==="repair"){
          const repair=aes==="repair";
          if(repair&&!await foundry.applications.api.DialogV2.confirm({window:{title:"Restore deleted atlas content?"},rejectClose:false,content:"<p>Run Sync and recreate missing atlas journals, pages, scene and pins. Deliberately deleted content may return. Existing pins and edited pages stay in place.</p>"}))return;
          b.disabled=true;b.textContent="Working…";
          const report=await synchronize({repair});
          await this.render();
          const summary=resultMessage(report),status=this.element.querySelector(".aes-status");
          if(status)status.textContent=summary;
          ui.notifications.info("Spirehold · "+summary);
          if(report.saved.length||report.missing.length){
            const messages=[...report.saved.map(s=>"Local edit kept · "+s),...report.missing.map(s=>"Missing · "+s)];
            console.info("Spirehold | Sync details",messages);
            if(status){
              const details=document.createElement("details");
              const title=document.createElement("summary"); title.textContent="Review changes";
              details.append(title);
              for(const m of messages){const p=document.createElement("div");p.textContent=m;details.append(p);}
              status.append(details);
            }
          }
        }
      }catch(err){console.error("Spirehold",err);ui.notifications.error("Spirehold · "+escape(err.message));if(b.disabled){b.disabled=false;b.textContent="Retry";}}
      finally{this.busy=false;}
    });
    return el;
  }
  _replaceHTML(result,content){content.replaceChildren(result);}
}
let desk;
function open(){
  if(!game.user.isGM)return;
  if(!desk||!desk.rendered)desk=new Atlas();
  return desk.render({force:true});
}
Hooks.once("init",()=>{
  game.settings.register(MOD,"atlas",{scope:"world",config:false,type:Object,default:{}});
  game.settings.register(MOD,"lastPrompt",{scope:"client",config:false,type:String,default:""});
  game.settings.registerMenu(MOD,"manage",{name:"Spirehold Atlas",label:"Open Spirehold",hint:"Import or update this world, search shops and manage map pins.",icon:"fa-solid fa-compass",type:Atlas,restricted:true});
  game.settings.registerMenu(MOD,"market",{name:"Spirehold Market",label:"Browse the market",hint:"Look up goods and services at shared locations and plan a shopping list.",icon:"fa-solid fa-basket-shopping",type:Market,restricted:false});
  game.modules.get(MOD).api={open,synchronize,openMarket};
});
Hooks.once("ready",async()=>{
  if(!game.user.isGM)return;
  try{
    const token=game.world.id+"-"+version();
    if(game.settings.get(MOD,"lastPrompt")===token||getState().version===version())return;
    await game.settings.set(MOD,"lastPrompt",token);
    await open();
  }catch(e){console.error("Spirehold | Open from Configure Settings",e);}
});
