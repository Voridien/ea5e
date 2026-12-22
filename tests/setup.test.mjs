import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const hooks={};
globalThis.Hooks={once:(k,v)=>hooks[k]=v,on(){}};
globalThis.foundry={applications:{api:{ApplicationV2:class {}}}};
await import("../scripts/setup.js");
const list=(prefix,n,label,applied)=>Object.fromEntries(Array.from({length:n},(_,i)=>[prefix+i,{label,applied}]));
function world(active=false){
 const state={gm:true,installed:false,approve:true,writes:[],dialogs:[],warnings:[],settings:{
 customSkillList:list("cus_",5,"DND5E.SkillAcr",active),customAbilitiesList:list("cua_",2,"DND5E.AbilityCha",active),extra:42,hiddenSkills:{extra:true}}};
 globalThis.game={user:{isGM:true},modules:new Map([["dnd5e-custom-skills",{active:true}]]),
 settings:{get:(id,key)=>key==="settings"?state.settings:state.installed,
 set:async(id,key,value)=>{state.writes.push(key);if(key==="settings")state.settings=value;else state.installed=value;}}};
 globalThis.foundry={utils:{getRoute:x=>x},applications:{api:{DialogV2:{confirm:async d=>{state.dialogs.push(d);state.change?.();return state.approve;}}}}};
 globalThis.fetch=async path=>({ok:true,json:()=>JSON.parse(readFileSync(new URL("../"+path.replace("modules/ea5e/",""),import.meta.url)))});
 globalThis.ui={notifications:{info(){},warn:m=>state.warnings.push(m),error:assert.fail}};
 return state;
}
for(const active of [false,true])test("reported seven slots, applied="+active,async()=>{
 const s=world(active);await hooks.ready();await hooks.ready();
 assert.equal(s.dialogs.length,1);assert.equal(s.dialogs[0].content.match(/<li>/g).length,7);
 assert.deepEqual(s.writes,["settings","customSkillsInstalled"]);assert.equal(s.installed,true);
 assert.equal(s.settings.customSkillList.cus_0.label,"Brawn");assert.equal(Object.keys(s.settings.customSkillList).length,10);
 assert.equal(s.settings.customAbilitiesList.cua_1.label,"Harmony");assert.equal(s.settings.extra,42);assert.equal(s.settings.hiddenSkills.extra,true);
});
for(const answer of [false,null,undefined])test("cancel or close "+answer,async()=>{
 const s=world();s.approve=answer;await hooks.ready();assert.deepEqual(s.writes,[]);
});
test("genuine conflict blocks before prompt",async()=>{
 const s=world();s.settings.customAbilitiesList.cua_1.label="Luck";await hooks.ready();assert.equal(s.dialogs.length,0);assert.match(s.warnings[0],/cua_1/);assert.deepEqual(s.writes,[]);
});
test("change during confirmation",async()=>{
 const s=world();s.change=()=>s.settings.customSkillList.cus_0.label="Luck";await hooks.ready();assert.deepEqual(s.writes,[]);
});
test("player bypass",async()=>{const s=world();game.user.isGM=false;await hooks.ready();assert.equal(s.dialogs.length,0);assert.deepEqual(s.writes,[])});
test("empty settings install",async()=>{const s=world();s.settings={};await hooks.ready();assert.equal(s.installed,true);assert.equal(s.dialogs.length,0)});
