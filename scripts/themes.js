const presets={
 Eternal:"131c29 66decb d8b6ff f5cf90 eaf2fa",
 Bloodmoon:"200f18 f57b8a e4a8ff ffce82 fff1ee",
 Feywild:"10251e 88dfa5 dbbafa f4dc90 effff4",
 Astral:"19152e b89aff 76dfda f3cd96 f1edff",
 Glacial:"112538 85ebff bdaaff e4f7ff effbff",
 Infernal:"211614 ff9568 f3ba94 ffd084 fff2e8",
 Parchment:"f0e2c1 74402a 673551 784421 312419",
 Monochrome:"191b20 c5d2dd abb8ce eceef3 f9fafb"
};
const colours=["background","primary","secondary","accent","text"];
const palette=k=>Object.fromEntries(presets[k].split(" ").map((s,i)=>[colours[i],"#"+s]));
const ranges={opacity:[55,100,100],panels:[20,100,94],brightness:[20,150,65],imageOpacity:[0,100,45],blur:[0,15,0],radius:[0,22,9],font:[12,19,14]};
export function path(s){
 if(typeof s!=="string"||!s.trim()||/["'()\\{};\n\r]/.test(s)||/^(?!https?:)[a-z]+:/i.test(s.trim()))return "";
 return s.trim();
}
export function clean(raw={}){
 const v=palette("Eternal");
 for(const k of colours)if(/^#[0-9a-f]{6}$/i.test(raw?.[k]))v[k]=raw[k];
 for(const [k,[min,max,d]] of Object.entries(ranges))v[k]=Math.max(min,Math.min(max,Number.isFinite(+raw?.[k])?+raw[k]:d));
 v.image=path(raw?.image);v.fit=["cover","contain","tile"].includes(raw?.fit)?raw.fit:"cover";
 return v;
}
const group={suite:"My entire suite",tools:"Homebrew tools",equipment:"Equipment",runes:"Rune Manager",actor:"This character",world:"World default"};
const selector=".eq-app,.ea-tools,.mrm,.eq-form,.ea-result,.ea-called";
const owners=new WeakMap();
let draft;
const personal=()=>game.user.flags?.ea5e?.appearance??{};
const world=()=>game.settings.get("ea5e","appearance");
function resolve(el,a){
 const mod=el.matches(".eq-app,.eq-form,.ea-called")?"equipment":el.matches(".mrm")?"runes":"tools";
 if(draft&&(draft.scope===mod||["suite","world"].includes(draft.scope)||draft.scope==="actor"&&a&&draft.a===a))return draft.value;
 const p=personal();
 return a?.flags?.ea5e?.theme??p[mod]??p.suite??(world()?.primary?world():null);
}
export function paint(el,a=owners.get(el)){
 if(!el?.style)return;
 if(a)owners.set(el,a);
 const raw=resolve(el,a);
 const v=clean(raw);
 const win=el.closest?.(".ea-panel,.eq-window,#magus-rune-manager-app");
 const put=(k,s)=>{
   for(const node of [el,win])if(node)s?node.style.setProperty("--et-"+k,s):node.style.removeProperty("--et-"+k);
 };
 const mix=(c,n)=>`color-mix(in srgb, ${c} ${n}%, transparent)`;
 const tint=(c,n)=>`color-mix(in srgb, ${c} ${n}%, ${v.background})`;
 for(const k of colours)put(k,raw&&v[k]);
 for(const [k,val] of Object.entries({
  panel:mix(tint(v.text,6),v.panels),control:tint(v.text,11),edge:tint(v.text,26),
  muted:tint(v.text,79),selected:tint(v.primary,22),secondaryBg:tint(v.secondary,15),
  base:mix(v.background,v.opacity),radius:v.radius+"px",font:v.font+"px"
 }))put(k,raw&&val);
 put("image",v.image?'url("'+v.image+'")':null);
 put("fit",v.fit==="tile"?"auto":v.fit);put("repeat",v.fit==="tile"?"repeat":"no-repeat");
 put("filter",`brightness(${v.brightness}%) blur(${v.blur}px)`);put("alpha",String(v.imageOpacity/100));
}
function redraw(){
 if(!globalThis.document?.querySelectorAll)return;
 for(const el of document.querySelectorAll(selector))paint(el);
}
export function registerThemes(){
 game.settings.register("ea5e","appearance",{type:Object,scope:"world",config:false,default:{},onChange:redraw});
 game.eaTheme={paint,browse,open:a=>new Editor(a).render({force:true})};
 Hooks.on("updateUser",redraw);
 Hooks.on("updateActor",redraw);
 Hooks.on("renderApplicationV2",(app,html)=>{
   for(const el of html.querySelectorAll?.(selector)??[])paint(el,owners.get(el)??app.subject??app.actor??app.eaActor);
 });
 Hooks.on("renderChatMessageHTML",(_,html)=>html.querySelectorAll(".ea-result").forEach(el=>paint(el)));
}
const options=keys=>keys.map(k=>`<option value="${k}">${group[k]??k}</option>`).join("");
export function browse(current,done){
 const Picker=foundry.applications.apps?.FilePicker?.implementation??foundry.applications.apps?.FilePicker??globalThis.FilePicker;
 new Picker({type:"image",current,callback:done}).render(true);
}
class Editor extends foundry.applications.api.ApplicationV2{
 static DEFAULT_OPTIONS={id:"ea-theme-editor",window:{title:"EA5E · Appearance",resizable:true},position:{width:520,height:690}};
 constructor(a){super();this.subject=a;}
 _replaceHTML(out,el){el.replaceChildren(out);}
 _onClose(o){draft=null;redraw();return super._onClose(o);}
 async _renderHTML(){
  const a=this.subject;
  const r=document.createElement("div");
  r.className="ea-editor";
  r.innerHTML=`<label>Apply to<select id="scope">${options(Object.keys(group).filter(k=>(k!=="world"||game.user.isGM)&&(k!=="actor"||a?.isOwner)))}</select></label>
   <label>Palette<select id="preset"><option value="">Custom</option>${options(Object.keys(presets))}</select></label>
   <div class="ea-swatches">${colours.map(k=>`<label>${k}<input type="color" name="${k}"></label>`).join("")}</div>
   <div class="ea-sample">Firalia · <b>Equipment</b> <span>◆ Attuned</span> <em>AC 16</em></div>
   <label>Background<input type="text" name="image" placeholder="Image path"><button type="button" id="pick">Browse</button></label>
   <label>Image fit<select name="fit">${options(["cover","contain","tile"])}</select></label>
   ${Object.entries(ranges).map(([k,[min,max]])=>`<label>${k==="imageOpacity"?"Image opacity":k}<input type="range" name="${k}" min="${min}" max="${max}"><output></output></label>`).join("")}
   <div><button id="reset">Inherit default</button><button id="import">Import</button><button id="export">Export</button><button id="save">Save</button></div>
   <input type="file" accept=".json" hidden>
   <small>Character overrides take priority, then module, personal suite and world. Close to discard previews.</small>`;
  const q=s=>r.querySelector(s),scope=q("#scope"),preset=q("#preset");
  const inputs=Array.from(r.querySelectorAll("[name]"));
  const value=()=>clean(Object.fromEntries(inputs.map(i=>[i.name,i.value])));
  function preview(){
    const v=value();
    draft={scope:scope.value,value:v,a};
    for(const i of inputs)if(i.type==="range")i.nextElementSibling.textContent=i.value;
    const sample=q(".ea-sample");
    Object.assign(sample.style,{background:v.background,color:v.text,fontSize:v.font+"px",borderRadius:v.radius+"px"});
    for(const [k,c] of Object.entries({b:v.primary,span:v.secondary,em:v.accent}))q(k).style.color=c;
    redraw();
  }
  function fill(data){const v=clean(data);for(const i of inputs)i.value=v[i.name];preview();}
  scope.onchange=()=>{preset.value="";const k=scope.value,p=personal();fill((k==="world"?world():k==="actor"?a?.flags?.ea5e?.theme:p[k])??p.suite??world());};
  for(const i of inputs)i.oninput=()=>{preset.value="";preview();};
  preset.onchange=()=>{if(preset.value)fill({...value(),...palette(preset.value)});};
  q("#pick").onclick=()=>browse(value().image,s=>fill({...value(),image:s}));
  q("#export").onclick=()=>{
    const link=document.createElement("a");link.href=URL.createObjectURL(new Blob([JSON.stringify(value(),null,2)],{type:"application/json"}));link.download="EA5E-theme.json";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);
  };
  const file=q("[type=file]");q("#import").onclick=()=>file.click();
  file.onchange=async()=>{try{const t=JSON.parse(await file.files[0].text());if(!t?.primary)throw Error();preset.value="";fill(t);}catch{ui.notifications.warn("Choose an EA5E theme JSON file.");}};
  const save=async reset=>{
    const k=scope.value,v=value();
    try{
      if(k==="world")await game.settings.set("ea5e","appearance",reset?{}:v);
      else if(k==="actor")await (reset?a.unsetFlag("ea5e","theme"):a.setFlag("ea5e","theme",v));
      else await game.user.update({["flags.ea5e.appearance."+(reset?"-=":"")+k]:reset?null:v});
      await this.close();
    }catch(e){ui.notifications.error(e.message);}
  };
  q("#reset").onclick=()=>save(true);q("#save").onclick=()=>save(false);
  scope.onchange();return r;
 }
}
