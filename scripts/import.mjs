/** GM-only world import. The compendium packs are read-only source material. */
export const MOD="aetherys-spirehold";
export const DATA_DIR="modules/"+MOD+"/assets";
export const labelOf=d=>d?.flags?.[MOD]??{};
export const idFor=key=>("AethSH"+key).padEnd(16,"Z");
export const worldEntry=key=>game.journal.get(idFor(key));
export const getState=()=>foundry.utils.deepClone(game.settings.get(MOD,"atlas"));
export const getScene=(s=getState())=>game.scenes.get(s.sceneId??"")??game.scenes.find(v=>labelOf(v).plan==="spirehold");
export function worldText(html){
  return html.replace(/@UUID\[Compendium\.aetherys-spirehold\.(city|keeper|reference|gazetteer)\.JournalEntry\.([a-zA-Z0-9]{16}(?:\.JournalEntryPage\.[a-zA-Z0-9]{16})?)\]/g,"@UUID[JournalEntry.$2]");
}
// Detect edits to a whole page including the title, HTML, format and inline links.
// Two small checksums, independent of the server's normalisation on creation.
export function mark(p){
  const a=JSON.stringify(p.type==="pdf"?[p.name,p.type,p.src,p.title?.show,p.title?.level]:[p.name,p.type,p.text?.format,p.text?.content,p.text?.markdown,p.title?.show,p.title?.level]);
  let x=2166136261,y=5381;
  for(let i=0;i<a.length;i++){x=Math.imul(x^a.charCodeAt(i),16777619);y=Math.imul(y,33)^a.charCodeAt(i);}
  return [a.length,x>>>0,y>>>0].join("-");
}
function cleanPage(p){
  if(p.type==="pdf")return {_id:p._id,name:p.name,type:"pdf",src:p.src,sort:p.sort,
    title:{show:false,level:1},flags:{[MOD]:{pageKey:p._id}},ownership:{default:-1}};
  return {_id:p._id,name:p.name,type:"text",text:{format:1,content:worldText(p.text.content)},sort:p.sort,
    title:{show:false,level:1},flags:{[MOD]:{pageKey:p._id}},ownership:{default:-1}};
}
function selectPage(j,id){return j.pages.find(p=>labelOf(p).pageKey===id)??j.pages.get(id);}
export function sceneData(version,folder){
  const scene={name:"Spirehold • City of the Ancient Rings",folder,active:false,navigation:false,
    width:2500,height:2500,padding:0,grid:{type:0,size:50,distance:1,units:"",alpha:0},
    tokenVision:false,fog:{exploration:false},ownership:{default:0},
    flags:{[MOD]:{plan:"spirehold"}}};
  const bg={src:DATA_DIR+"/spirehold.png"};
  if(version>=14){
    scene.levels=[{_id:"defaultLevel0000",name:"Spirehold",background:{...bg,color:"#14383c"},elevation:{bottom:0,top:100}}];
    scene.initialLevel="defaultLevel0000";
  }else {scene.background=bg;scene.backgroundColor="#14383c";}
  return scene;
}
export function pinData(scene,document,source){
  const {num,x,y,key}=labelOf(source);
  const dims=scene.dimensions??{}, left=dims.sceneX??0,top=dims.sceneY??0;
  const level=scene.firstLevel?.id??scene.levels?.contents?.[0]?.id;
  return {entryId:document.id,...(level?{levels:[level],elevation:0}:{}),x:Math.round(left+x*(dims.sceneWidth??scene.width)/2500),
    y:Math.round(top+y*(dims.sceneHeight??scene.height)/2500),
    texture:{src:DATA_DIR+"/pins/"+num+".png"},iconSize:62,global:true,
    fontSize:33,textColor:"#fff5de",textAnchor:1,flags:{[MOD]:{num,key}}};
}
export async function catalogue(){
  const names=["city","keeper","reference","gazetteer"];
  const docs=(await Promise.all(names.map(async name=>{
    const pack=game.packs.get(MOD+"."+name);
    if(!pack)throw Error("Missing "+name+" pack. Check Data/modules/"+MOD+"/packs and restart Foundry.");
    const originals=await pack.getDocuments();
    if(originals.length<(["reference","gazetteer"].includes(name)?3:27))throw Error("The "+name+" compendium appears incomplete. Restore the full module before importing.");
    const all=originals.map(d=>d.toObject());
    for(const d of all){
      const meta=labelOf(d);
      if(!meta.key||meta.kind!==name||d._id!==idFor(meta.key)||!d.pages.length||d.pages.some(p=>p.type==="pdf" ? !({langs:"languages",armour:"armour",gaz:"gazetteer"}[meta.key]&&p.src===DATA_DIR+"/reference/"+({langs:"languages",armour:"armour",gaz:"gazetteer"}[meta.key])+".pdf") : p.type!=="text"||!p.text?.content))
        throw Error("The source entry "+d.name+" needs an intact module pack.");
      if(meta.kind==="city"&&meta.num&&(!Number.isFinite(meta.x)||!Number.isFinite(meta.y)))throw Error("Missing coordinates for "+d.name);
    }
    if(name==="reference")for(const [key,min] of [["langs",4],["armour",22]]){
      const doc=all.find(d=>labelOf(d).key===key);
      if(!doc||doc.pages.length<min||!doc.pages.some(p=>p.type==="pdf"))throw Error("The reference pack is incomplete. Check the installation.");
    }
    const required=name==="gazetteer"?{high:26,deep:26,gaz:4}:name==="reference"?{home:3}
      : Object.fromEntries(Array.from({length:26},(_,i)=>[ (name==="city"?"poi":"gm")+String(i+1).padStart(2,"0"), name==="city"?3:2]));
    for(const [k,n] of Object.entries(required)){
      const doc=all.find(d=>labelOf(d).key===k);
      if(!doc||doc.pages.length<n||(k==="gaz"&&!doc.pages.some(p=>p.type==="pdf")))throw Error("Incomplete "+name+" pack. Replace the module folder before syncing.");
    }
    return all;
  }))).flat();
  if(new Set(docs.map(d=>d._id)).size!==docs.length)throw Error("Conflicting source IDs.");
  return docs;
}
async function folder(key,type,name,color,state){
  const all=game.folders;
  const old=all.get(state.folders[key]||"")??all.find(f=>f.type===type&&labelOf(f).shelf===key);
  const doc=old??await CONFIG.Folder.documentClass.create({name,type,color,sorting:"a",flags:{[MOD]:{shelf:key}}});
  state.folders[key]=doc.id;
  return doc.id;
}
let importing=false;
export async function synchronize({repair=false}={}){
  if(!game.user.isGM) throw Error("This action requires a GM.");
  if(importing) throw Error("An import is already running.");
  importing=true;
  try{
    const src=await catalogue();
    const state={pages:{},folders:{},pins:{},...getState()};
    const report={created:0,updated:0,added:0,pins:0,saved:[],missing:[]};
    const fresh=[];
    for(const d of src){
      const existing=game.journal.get(d._id);
      if(existing&&labelOf(existing).key!==labelOf(d).key)throw Error("An unrelated journal uses "+d._id+". No documents changed.");
    }
    let scene=getScene(state);
    if(!scene&&state.sceneId&&!repair)throw Error("City scene was removed. Use Repair missing to restore it.");
    if(scene&&labelOf(scene).plan!=="spirehold")throw Error("The recorded scene is unrelated. No documents changed.");
    const folders={
      city:await folder("city","JournalEntry","Spirehold • City guide","#12575b",state),
      keeper:await folder("keeper","JournalEntry","Spirehold • GM only","#893a27",state),
      reference:await folder("reference","JournalEntry","Aetherys • Player references","#976521",state),
      gazetteer:await folder("gazetteer","JournalEntry","Aetherys • Gazetteer · GM only","#684265",state),
      map:await folder("map","Scene","Aetherys • Maps","#12575b",state)};
    for(const d of src){
      if(game.journal.get(d._id))continue;
      if(d.pages.some(p=>state.pages[p._id])&&!repair){report.missing.push(d.name);continue;}
      const {key,kind,num,area,tag}=labelOf(d);
      fresh.push({_id:d._id,name:d.name,sort:d.sort,folder:folders[kind],ownership:{default:0},
        flags:{[MOD]:{key,kind,...(num?{num}:{}),...(area?{area,tag}:{})}},pages:d.pages.map(cleanPage)});
    }
    const created=new Set(fresh.map(doc=>doc._id));
    if(fresh.length){
      await CONFIG.JournalEntry.documentClass.createDocuments(fresh,{keepId:true,keepEmbeddedIds:true,renderSheet:false});
      if(fresh.some(d=>!game.journal.has(d._id)))throw Error("Foundry did not retain the atlas IDs. Check your journal permissions.");
      report.created=fresh.length;
    }
    for(const d of src){
      const j=game.journal.get(d._id);
      if(!j)continue;
      for(const p of d.pages){
        const next=cleanPage(p),incoming=mark(next),prev=state.pages[p._id];
        let page=selectPage(j,p._id);
        if(!page){
          if(prev&&!repair&&!created.has(j.id)){report.missing.push(j.name+" / "+p.name);continue;}
          [page]=await j.createEmbeddedDocuments("JournalEntryPage",[next],{keepId:true,renderSheet:false});
          report.added++;
        }else if(!created.has(j.id)){
          const local=mark(page);
          if(local===incoming){state.pages[p._id]={incoming,written:local};continue;}
          if(!prev||local!==prev.written){report.saved.push(j.name+" / "+page.name);continue;}
          if(prev.incoming===incoming)continue;
          // Preserve custom order, additional pages, owner overrides, names of journals and folders.
          const patches=next.type==="pdf"?{_id:page.id,name:next.name,src:next.src}:
            {_id:page.id,name:next.name,"text.content":next.text.content,"text.format":1};
          [page]=await j.updateEmbeddedDocuments("JournalEntryPage",[patches]);
          report.updated++;
        }
        if(!page)throw Error("Missing world page for "+j.name);
        state.pages[p._id]={incoming,written:mark(page)};
      }
    }
    const newScene=!scene;
    if(newScene){
      scene=await CONFIG.Scene.documentClass.create(sceneData(Number(game.release.generation),folders.map),{renderSheet:false,activate:false,keepEmbeddedIds:true});
      if(!scene)throw Error("Could not create the scene.");
    }
    state.sceneId=scene.id;
    const additions=[];
    for(const d of src){
      const {kind,key,num}=labelOf(d);
      if(kind!=="city"||!num)continue;
      const j=game.journal.get(d._id);if(!j)continue;
      const existing=scene.notes.find(n=>labelOf(n).key===key||n.entryId===j.id||n.id===state.pins[key]);
      if(existing){
        state.pins[key]=existing.id;
        if(existing.entryId!==j.id)report.saved.push(d.name+" (relinked pin)");
        continue;
      }
      if(state.pins[key]&&!newScene&&!repair){report.missing.push(d.name+" (pin)");continue;}
      additions.push(pinData(scene,j,d));
    }
    if(additions.length){
      const notes=await scene.createEmbeddedDocuments("Note",additions);
      for(const n of notes)state.pins[labelOf(n).key]=n.id;
      report.pins=notes.length;
      if(notes.length!==additions.length)throw Error("Some pins could not be added. Run Repair missing.");
    }
    state.version=game.modules.get(MOD).version;
    await game.settings.set(MOD,"atlas",state);
    if(newScene&&scene.createThumbnail){
      try{const t=await scene.createThumbnail();if(t?.thumb)await scene.update({thumb:t.thumb});}
      catch(error){console.warn("Spirehold | Optional scene preview unavailable",error);}
    }
    return report;
  }finally{importing=false;}
}

/** Review copy for a future content revision. No GM pack, images, actors, user IDs or world settings. */
export function exportGuides(){
  if(!game.user.isGM)throw Error("This action requires a GM.");
  const scene=getScene();
  const entries=game.journal.filter(j=>{
    const f=labelOf(j);
    return f.kind==="city" && f.num && worldEntry(f.key)?.id===j.id;
  }).sort((a,b)=>labelOf(a).num.localeCompare(labelOf(b).num));
  return {
    format:"spirehold-editorial-copy-1",version:game.modules.get(MOD).version,
    map:scene?{width:scene.width,height:scene.height,offsetX:scene.dimensions?.sceneX??0,offsetY:scene.dimensions?.sceneY??0}:null,
    locations:entries.map(j=>{
      const f=labelOf(j),pin=scene?.notes.find(n=>labelOf(n).key===f.key||n.entryId===j.id);
      return {number:f.num,name:j.name,pin:pin?{x:pin.x,y:pin.y,size:pin.iconSize}:null,
        guides:j.pages.filter(p=>labelOf(p).pageKey&&p.type==="text").map(p=>({title:p.name,html:p.text.content}))};
    })
  };
}
