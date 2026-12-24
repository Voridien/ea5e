import {registerMartial} from "./martial.js";
import {registerThemes} from "./themes.js";
import {ABILITIES,SKILLS,list,signed,mod,trained,check,armor,acUpdate,side,initiative,upgrades} from "./rules.js";

const warn=text=>ui.notifications.warn(text);
const info=text=>ui.notifications.info(text);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
async function data(file){
  const response=await fetch(foundry.utils.getRoute("modules/ea5e/data/"+file+".json"));
  if(!response.ok) throw Error("Missing EA5E data · "+file);
  return response.json();
}
async function safely(fn){
  try{return await fn();}
  catch(error){console.error("EA5E",error);ui.notifications.error("EA5E · "+error.message);}
}
function selected(){
  const board=typeof canvas!=="undefined" ? canvas : game.canvas;
  return board?.tokens?.controlled?.[0];
}
function target(){
  const token=selected();
  const actor=token?.actor??token?.document?.actor;
  if(actor) return actor;
  const assigned=game.user.character??game.user._source?.character;
  return typeof assigned==="string" ? game.actors?.get(assigned) : assigned;
}
const speak=actor=>ChatMessage.getSpeaker(actor?{actor}:{});
const button=(id,text,style="")=>`<button type="button" class="${style}" data-tool="${id}">${text}</button>`;
const choices=(values,current)=>values.map(v=>`<option ${v===current?"selected":""}>${v}</option>`).join("");
const chat=(actor,content)=>ChatMessage.create({speaker:speak(actor),content:`<section class="ea-result">${content}</section>`});

class Panel extends foundry.applications.api.ApplicationV2 {
  static DEFAULT_OPTIONS={classes:["ea-panel"],window:{resizable:true,icon:"fa-solid fa-dice-d20"}};
  constructor(title,width,height,build){
    super({window:{title},position:{width,height}});
    this.buildPanel=build;
  }
  async _renderHTML(){
    const el=document.createElement("section");
    el.className="ea-tools";
    const run=async(fn,close=true)=>{
      if(this.working) return;
      this.working=true;
      try{
        await safely(async()=>{
          const ok=await fn();
          if(close && ok!==false) await this.close();
        });
      } finally {this.working=false;}
    };
    this.buildPanel(el,run);game.eaTheme?.paint(el,this.martialActor??target());
    return el;
  }
  _onClose(options){
    for(const [event,id] of this.menuHooks??[]) Hooks.off(event,id);
    this.menuHooks=[];
    this.refreshSelection=null;
    return super._onClose(options);
  }
  _replaceHTML(result,content){
    content.replaceChildren(result);
    requestAnimationFrame(()=>result.querySelector("[autofocus]")?.focus());
  }
}
const martial=registerMartial(Panel);
function panel(...args){return new Panel(...args).render({force:true});}

function skills(a){
  return panel("Skill Roll · "+a.name,730,594,(el,run)=>{
    el.innerHTML=`<input type="search" placeholder="Find a skill or ability…" aria-label="Search skills" autofocus>
      <div class="ea-split"><div class="ea-list" aria-label="Skills"></div>
      <div class="ea-detail">
        <h3></h3><div class="ea-abilities"></div>
        <label><input type="checkbox" checked class="ea-prof"> Include proficiency</label>
        <label>Situational bonus <input type="number" step="1" value="0"></label>
        <select aria-label="Roll mode">${choices(["Normal","Advantage","Disadvantage"],"Normal")}</select>
        <div class="ea-summary"></div>${button("roll","Roll","primary")}
      </div></div>`;
    const q=s=>el.querySelector(s),search=q("[type=search]"),box=q(".ea-list"),abilities=q(".ea-abilities");
    const prof=q(".ea-prof"),bonus=q("[type=number]"),roll=q("[data-tool=roll]"),mode=q("select");
    let key,visible;
    const keys=()=>Array.from(abilities.querySelectorAll(":checked"),i=>i.value);
    const totals=()=>check(a,key,keys(),prof.checked,Number(bonus.value)||0);
    function preview(){
      roll.disabled=!key||!keys().length||!bonus.validity.valid;
      if(!key){q(".ea-summary").textContent="";roll.textContent="Roll";return;}
      const v=totals();
      q(".ea-summary").innerHTML=`Abilities ${signed(v.stats)} · Training ${signed(v.skill)}${v.dc?`<br><b>Combination · DC +${v.dc}</b>`:""}`;
      roll.textContent="Roll "+({Normal:"1d20",Advantage:"2d20kh1",Disadvantage:"2d20kl1"})[mode.value]+" "+signed(v.total);
    }
    function choose(k){
      key=k;
      for(const btn of box.querySelectorAll("button")) btn.setAttribute("aria-pressed",String(btn.dataset.tool===k));
      q("h3").textContent=SKILLS[k]?.label??"No matching skill";
      abilities.innerHTML=(SKILLS[k]?.abilities??[]).map((id,i)=>`<label><input type="checkbox" value="${id}" ${i?"":"checked"}>${ABILITIES[id]} <b>${signed(mod(a,id))}</b></label>`).join("");
      preview();
    }
    function filter(){
      const term=search.value.trim().toLowerCase();
      visible=list.filter(k=>[SKILLS[k].label,...SKILLS[k].abilities.map(id=>ABILITIES[id])].some(t=>t.toLowerCase().includes(term)));
      box.innerHTML=visible.map(k=>{
        const s=SKILLS[k],t=trained(a,k);
        const badge=t>=2?"Expertise":t>=1?"Proficient":t?"Half":"";
        return button(k,`<span>${s.label}<small>${s.abilities.map(id=>ABILITIES[id].slice(0,3).toUpperCase()).join(" / ")} ${badge?" · "+badge:""}</small></span><b>${signed(check(a,k,[s.abilities[0]]).total)}</b>`);
      }).join("")||"Try another search.";
      choose(visible[0]);box.scrollTop=0;
    }
    filter();
    search.oninput=filter;
    box.onclick=e=>{const b=e.target.closest("button");if(b) choose(b.dataset.tool);};
    q(".ea-detail").oninput=preview;
    el.onkeydown=e=>{
      if(e.key==="Enter" && !e.target.closest("button,select")){e.preventDefault();roll.click();}
      if(e.target===search&&visible.length&&["ArrowUp","ArrowDown"].includes(e.key)){
        e.preventDefault();
        choose(visible[(visible.indexOf(key)+(e.key==="ArrowDown"?1:-1)+visible.length)%visible.length]);
        box.querySelector('[aria-pressed="true"]').scrollIntoView({block:"nearest"});
      }
    };
    roll.onclick=()=>run(async()=>{
      const v=totals();
      const die=({Normal:"1d20",Advantage:"2d20kh1",Disadvantage:"2d20kl1"})[mode.value];
      const result=await new Roll(die+signed(v.total)).evaluate();
      await result.toMessage({speaker:speak(a),flavor:`<section class="ea-result"><strong>${SKILLS[key].label} · ${signed(v.total)}</strong>
        ${keys().map(k=>ABILITIES[k]).join(" + ")} · ${mode.value}<br>Abilities ${signed(v.stats)} · Training ${signed(v.skill)} · Bonus ${signed(Number(bonus.value))}
        ${v.dc?"<br>Combination · DC +"+v.dc:""}</section>`});
    });
  });
}

function defence(a,clear){
  if(!clear && game.eaEquipment) return game.eaEquipment.open(a);
  return panel((clear?"Clear AC":"Recalculate AC")+" · "+a.name,456,402,(el,run)=>{
    el.innerHTML=`<h3>${esc(a.name)} · AC ${esc(a.system.attributes.ac.value??a.system.attributes.ac.flat)}</h3>
      ${clear?"<p>Reset flat AC to 8 and remove the EA5E AC flags. Other bonuses and abilities are preserved.</p>":
      `<select aria-label="AC rules"><option>Rework rules</option><option>Original skill and Monk bonuses</option></select>
      <div class="ea-summary"></div><small>Also sync Spirit → Wisdom and Harmony → Charisma. Other AC bonuses remain separate.</small>`}
      ${button("apply",clear?"Reset flat AC to 8":"Apply & sync","primary")}`;
    const select=el.querySelector("select");
    let v;
    if(!clear){
      select.onchange=()=>{
        v=armor(a,select.selectedIndex===1);
        el.querySelector(".ea-summary").innerHTML=`<strong>Flat AC · ${v.total}</strong>
        ${esc(v.name)} ${v.base} · Shield +${v.block}<br>${v.tag} ${signed(v.extra)} · Skills +${v.skills.length}
        <p>${v.skills.join(", ")||"No qualifying skills"}</p>`;
      };
      select.onchange();
    }
    el.querySelector("button").onclick=()=>run(async()=>{
      if(!a.isOwner) throw Error("Actor ownership required.");
      if(v && JSON.stringify(v)!==JSON.stringify(armor(a,select.selectedIndex===1))){
        select.onchange();
        warn("Armour changed. Review the new calculation before applying.");
        return false;
      }
      await a.update(acUpdate(a,v));
      if(v) await chat(a,`<strong>Flat AC · ${v.total}</strong>${esc(v.name)} ${v.base} · Shield +${v.block} · ${v.tag} ${signed(v.extra)}<br>Skills +${v.skills.length} · ${v.skills.join(", ")}`);
      info("Flat AC set to "+(v?.total??8));
    });
  });
}

function combatant(a){
  const token=selected();
  const members=game.combat?.combatants;
  if(!members) return;
  if(token && (token.actor??token.document?.actor)===a) return members.find(c=>c.tokenId===token.id);
  const matches=members.filter(c=>c.actor?.id===a.id);
  return matches.length===1?matches[0]:undefined;
}
const speedOf=c=>c.getFlag("world","turnSpeed");
const speedButtons=c=>`<div class="ea-pair">${["fast","slow"].map(s=>button(s,(s==="fast"?"Fast · 2 actions":"Slow · 3 actions"),speedOf(c)===s?"primary":"")).join("")}</div>`;
async function chooseTurn(c,speed){
  if(!c?.isOwner||game.combat!==c.parent||game.combat.combatants.get(c.id)!==c) throw Error("Select an owned combatant in the current encounter.");
  await c.update({"flags.world.turnSpeed":speed,initiative:initiative(c,speed)});
  if(!c.hidden) await chat(c.actor,`<strong>${esc(c.name)} · ${speed}</strong>${speed==="fast"?2:3} actions`);
}
function resolve(){
  const combat=game.combat;
  if(!game.user.isGM||!combat) return warn("An active encounter and GM access are required.");
  const members=Array.from(combat.combatants.values());
  const initial=members.map(speedOf);
  return panel("Resolve initiative",575,525,(el,run)=>{
    el.innerHTML=`<small>Check the side and speed for this round. Hidden combatants stay out of public chat.</small>
      <div class="ea-roster">${members.map(c=>`<div class="ea-line">
        <span>${esc(c.name)}<small>DEX ${esc(c.actor?.system.abilities?.dex?.value??10)} ${c.hidden?"· Hidden":""}</small></span>
        <select aria-label="Side">${choices(["Player","Neutral","Enemy"],side(c))}</select>
        <select aria-label="Speed">${choices(["Choose","fast","slow"],speedOf(c)??(c.actor?.type==="character"?"Choose":"slow"))}</select>
      </div>`).join("")||"No combatants"}</div>
      ${button("resolve","Apply initiative","primary")}`;
    const lines=Array.from(el.querySelectorAll(".ea-line"));
    el.querySelector("button").onclick=()=>run(async()=>{
      if(game.combat!==combat || combat.combatants.size!==members.length ||
        members.some(c=>combat.combatants.get(c.id)!==c)) throw Error("Roster changed. Reopen initiative.");
      if(members.some((c,i)=>speedOf(c)!==initial[i])) throw Error("Turn choices changed. Reopen initiative before applying.");
      const updates=members.map((c,i)=>{
        const [group,speed]=Array.from(lines[i].querySelectorAll("select"),s=>s.value);
        if(speed==="Choose") throw Error("Choose a speed for "+c.name);
        return {_id:c.id,initiative:initiative(c,speed,group),"flags.world.turnSpeed":speed};
      });
      await combat.updateEmbeddedDocuments("Combatant",updates);
      const summary=updates.sort((a,b)=>b.initiative-a.initiative).filter(u=>!combat.combatants.get(u._id).hidden);
      if(summary.length) await chat(null,"<strong>Turn order</strong>"+summary.map(u=>esc(combat.combatants.get(u._id).name)+" · "+u["flags.world.turnSpeed"]).join("<br>"));
    });
  });
}
async function journal(){
  const entry=game.journal.find(j=>j.name==="Homebrew Rules"&&j.visible!==false);
  if(entry) return entry.sheet.render(true);
  const pack=game.packs.get("ea5e.journal");
  if(!pack?.visible) return warn("No accessible Homebrew Rules journal.");
  const doc=(await pack.getIndex()).find(j=>j.name==="Homebrew Rules");
  return doc?(await pack.getDocument(doc._id)).sheet.render(true):pack.render(true);
}
async function migrate(){
  if(!game.user.isGM) return;
  const legacy=await data("legacy");
  const changes=upgrades(game.macros.contents,legacy);
  if(!changes.length) return info("No unchanged legacy world macros found.");
  return panel("Update hotbar macros",460,380,(el,run)=>{
    el.innerHTML=`<p>Replace only the original script text in these world macros. IDs, ownership and hotbar slots stay intact.</p>
    <div class="ea-summary">${changes.map(c=>esc(game.macros.get(c._id).name)).join("<br>")}</div>
    ${button("upgrade","Update "+changes.length+" macros","primary")}`;
    el.querySelector("button").onclick=()=>run(async()=>{
      const still=upgrades(game.macros.contents,legacy);
      if(JSON.stringify(still)!==JSON.stringify(changes)) throw Error("Macros changed. Reopen the updater.");
      await foundry.documents.Macro.updateDocuments(changes);
      info("Updated "+changes.length+" world macros.");
    });
  });
}
function menu(a,turnOnly=false){
  let c=a&&combatant(a);
  if(turnOnly&&!c) return warn("Select a token in the combat tracker.");
  const app=new Panel(turnOnly?"Choose turn speed":"Homebrew Menu",475,turnOnly?186:490,(el,run)=>{
    const draw=()=>{
    el.innerHTML=`<h3>${esc(a?.name??"EA5E")}</h3>
      ${c?speedButtons(c):""}
      ${turnOnly?"":`<small>Character tools</small><div class="ea-pair">
        ${button("skill","Skill Roll","primary")}${button("runes","Magus Glyphs")}
        ${button("stakes","Raise the Stakes")}${button("journal","Homebrew Rules")}
        ${button("setAC",game.eaEquipment?"Equipment & AC":"Recalculate AC / AS")}${button("clearAC","Clear AC")}${button("martial","Martial Techniques","primary")}${button("appearance","Appearance")}</div>
        ${game.user.isGM?`<small>Game Master</small><div class="ea-pair">${game.combat?button("gm","Resolve initiative"):""}${button("upgrade","Update hotbar macros")}</div>`:""}`}
      `;
    };
    const refresh=()=>{
      a=target();game.eaTheme?.paint(el,a);
      c=a&&combatant(a);
      draw();
    };
    draw();
    app.refreshSelection=refresh;
    if(!turnOnly && !app.menuHooks){
      app.menuHooks=["controlToken","updateUser","canvasReady","deleteToken","createCombatant","deleteCombatant"].map(event=>
        [event,Hooks.on(event,()=>queueMicrotask(()=>app.refreshSelection?.()))]);
    }
    el.onclick=e=>{
      const id=e.target.closest("button")?.dataset.tool;
      if(!id) return;
      if(["fast","slow"].includes(id)){
        const current=target();
        const next=current&&combatant(current);
        if(!next||next!==c){
          refresh();
          return warn("Selection changed. Check the combatant and choose a speed again.");
        }
        return run(()=>chooseTurn(next,id));
      }
      return run(()=>game.ea5e.open(id),false);
    };
  });
  return app.render({force:true});
}
async function stakes(a){
  const r=await new Roll("1d6").evaluate();
  const text=r.total<=2?"Complication · The DM decides what goes wrong.":r.total<=4?"No effect · Resolve normally.":"Opportunity · Suggest a benefit for DM approval.";
  return r.toMessage({speaker:speak(a),flavor:`<section class="ea-result"><strong>Raise the Stakes</strong>${text}</section>`});
}
function open(id="home",a=target()){
  return safely(async()=>{
    if(id==="appearance")return game.eaTheme.open(a);
    if(id==="home") return menu(a);
    if(id==="gm") return resolve();
    if(id==="upgrade") return migrate();
    if(id==="stakes") return stakes(a);
    if(id==="journal") return journal();
    if(!a) return warn("Select a token or assign your character.");
    if(id==="martial")return martial(a);
    if(id==="runes") return game.magusRuneManager.open(a);
    if(id==="turn") return menu(a,true);
    if(id==="skill") return skills(a);
    if(["setAC","clearAC"].includes(id)) return defence(a,id==="clearAC");
  });
}

Hooks.once("init",()=>{
  game.settings.register("ea5e","customSkillsInstalled",{scope:"world",config:false,type:Boolean,default:false});
  game.ea5e={open};registerThemes();
});
Hooks.on("getSceneControlButtons",controls=>{
  const tools=controls.tokens?.tools;
  if(!tools) return;
  const tool={name:"ea5e",title:"EA5E · Homebrew Menu",icon:"fa-solid fa-dice-d20",button:true,onClick:()=>open()};
  if(Array.isArray(tools)) tools.push(tool);
  else tools.ea5e=tool;
});
Hooks.once("ready",()=>safely(async()=>{
  if(!game.user.isGM||game.settings.get("ea5e","customSkillsInstalled")) return;
  const id="dnd5e-custom-skills";
  if(!game.modules.get(id)?.active) return warn("EA5E requires 5e Custom Abilities & Skills.");
  const existing=game.settings.get(id,"settings")??{};
  const config=await data("custom-skills-settings");
  // The dependency seeds slots with localisation keys, even before a GM edits them.
  // Labels alone cannot prove they are unused. Require explicit GM confirmation.
  const replacements=[];
  const conflicts=[];
  const before=JSON.stringify(existing);
  for(const [key,seed,slots] of [
    ["customSkillList","DND5E.SkillAcr",/^cus_[0-4]$/],
    ["customAbilitiesList","DND5E.AbilityCha",/^cua_[01]$/]
  ]){
    for(const [k,v] of Object.entries(existing[key]??{})){
      const next=config[key]?.[k]?.label;
      if(next && v?.label===next) continue;
      if(next && slots.test(k) && v?.label===seed){
        replacements.push(`<li>${esc(k)} · ${esc(seed)} → ${esc(next)}${v.applied?" (active)":""}</li>`);
      }else if(!next || v?.label || v?.applied){
        conflicts.push(k);
      }
    }
  }
  if(conflicts.length) return warn("EA5E setup paused. Check these IDs in 5e Custom Abilities & Skills: "+esc(conflicts.join(", "))+". No changes made.");
  if(replacements.length){
    const approved=await foundry.applications.api.DialogV2.confirm({
      window:{title:"EA5E · Install abilities and skills?"},
      content:`<p>These entries look like default placeholders. EA5E will replace the custom lists with 10 skills and 2 abilities and apply its sheet settings.</p>
        <ul>${replacements.join("")}</ul><p>Only continue if these slots are unused. Existing actors may use these IDs. No actor data will be migrated. Choose No to leave settings alone.</p>`,
      rejectClose:false, defaultYes:false
    });
    if(approved!==true) return;
    if(game.settings.get("ea5e","customSkillsInstalled")) return;
    if(JSON.stringify(game.settings.get(id,"settings")??{})!==before)
      return warn("EA5E setup paused because settings changed. Refresh to review them again.");
  }
  for(const key of ["hiddenAbilities","hiddenSkills","fakeAbilityLabel","fakeSkillList"]){
    config[key]={...existing[key],...config[key]};
  }
  await game.settings.set(id,"settings",{...existing,...config});
  await game.settings.set("ea5e","customSkillsInstalled",true);
  info("EA5E abilities and skills installed. Refresh before importing actors.");
}));
