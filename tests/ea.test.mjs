import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {armor,acUpdate,check,SKILLS,list,initiative,side,upgrades} from "../scripts/rules.js";
const read=name=>JSON.parse(readFileSync(new URL("../"+name,import.meta.url)));
const fixture=()=>({name:"Test",isOwner:true,items:[],system:{attributes:{prof:3,ac:{flat:8}},abilities:{
 str:{value:18},dex:{value:10},con:{value:14},int:{value:14},cua_0:{value:8},cua_1:{value:14},wis:{value:8},cha:{value:14}},
 skills:{arc:{value:2},cus_0:{value:1},ath:{value:0.5},cus_5:{value:1},acr:{value:1}}}});
test("27 skills in label order, all custom keys covered",()=>{
  assert.equal(list.length,27);
  const labels=list.map(k=>SKILLS[k].label);
  assert.deepEqual(labels,[...labels].sort());
  for(const [id,v] of Object.entries(read("data/custom-skills-settings.json").customSkillList)){
    assert.equal(SKILLS[id].label,v.label);
  }
});
test("combination, expertise, bonus, DC and disabled proficiency",()=>{
 const a=fixture();
 assert.deepEqual(check(a,"arc",["int","cua_0","cua_1"],true,-1),{stats:3,skill:6,total:8,dc:3});
 assert.deepEqual(check(a,"arc",["int"],false),{stats:2,skill:0,total:2,dc:0});
 assert.equal(check(a,"ath",["str"]).total,5);
});
test("positive modifier, proficiency threshold and legacy mode",()=>{
 const a=fixture();
 assert.deepEqual(armor(a).skills,["Brawn"]);
 assert.deepEqual(armor(a,true).skills,["Acrobatics","Brawn","Tolerance"]);
 a.system.skills.cus_0.value=2;
 assert.equal(armor(a).total,9);
});
test("Monk, shield, worn armour and preserved external AC bonus",()=>{
 const a=fixture();
 a.items.push({type:"class",name:"Monk",system:{}});
 a.system.abilities.cua_0.value=16;
 assert.equal(armor(a).extra,4);
 const gear=(value,n)=>({type:"equipment",system:{equipped:true,type:{value},armor:{value:n}}});
 a.items.push(gear("shield",2));
 assert.equal(armor(a).extra,0);
 a.items.push(gear("heavy",16));
 assert.equal(armor(a).total,19);
 const patch=acUpdate(a,armor(a));
 assert.equal(patch["system.abilities.wis.value"],16);
 assert.ok(!("system.attributes.ac.bonus" in patch));
 assert.equal(acUpdate(a)["system.attributes.ac.flat"],8);
 delete a.system.abilities.cua_0;
 assert.ok(!("system.abilities.wis.value" in acUpdate(a,armor(a))));
});
test("six phases and Dexterity score tie break",()=>{
 const c={actor:fixture(),token:{disposition:0}};
 assert.equal(side(c),"Neutral");
 const scores=["fast","slow"].flatMap(s=>["Player","Neutral","Enemy"].map(g=>initiative(c,s,g)));
 assert.deepEqual(scores,[610,510,410,310,210,110]);
 c.actor.system.abilities.dex.value=11;
 assert.equal(initiative(c,"fast"),511);
});
test("hotbar updater preserves modified and renamed scripts",()=>{
 const legacy=read("data/legacy.json");
 const macros=Object.entries(legacy).map(([name,r],id)=>({id,name,type:"script",command:r.original}));
 assert.equal(upgrades(macros,legacy).length,8);
 macros[0].command+=" //edited";macros[1].name="Custom";
 assert.equal(upgrades(macros,legacy).length,6);
});
test("packaged macro LevelDB batch, checksum and all IDs",()=>{
 const buf=readFileSync(new URL("../packs/macros/000050.log",import.meta.url));
 assert.equal(buf.readUInt16LE(4),buf.length-7);
 let crc=-1;
 for(const octet of buf.subarray(6)){
   crc^=octet;
   for(let b=0;b<8;b++) crc=(crc>>>1)^((crc&1)?0x82f63b78:0);
 }
 crc=~crc;
 assert.equal(((crc>>>15|crc<<17)+0xa282ead8)>>>0,buf.readUInt32LE());
 assert.equal(buf.readUInt32LE(15),8);
 let i=19;
 function field(){
   let len=0,n=0,v;
   do {v=buf[i++];len+=(v&127)*2**n;n+=7;} while(v&128);
   return buf.toString("utf8",i,i+=len);
 }
 const legacy=read("data/legacy.json");
 const names=new Set();
 while(i<buf.length){
   assert.equal(buf[i++],1);
   const key=field(),m=JSON.parse(field());
   assert.equal(key,"!macros!"+m._id);
   assert.equal(m.command,legacy[m.name].command);
   names.add(m.name);
 }
 assert.equal(names.size,8);
});
test("V14-style hooks, menu, player and GM flows with simulated documents",async()=>{
 const hooks={},messages=[],errors=[],warnings=[],renders=[];
 globalThis.Hooks={once:(k,v)=>hooks[k]=v,on:(k,v)=>hooks[k]=v};
 globalThis.ui={notifications:{warn:t=>warnings.push(t),info:()=>{},error:t=>errors.push(t)}};
 globalThis.foundry={applications:{api:{ApplicationV2:class{
   constructor(opts){this.opts=opts;}
   async render(){renders.push(this.opts.window.title);return this._renderHTML();}
   async close(){}
 }}}};
 class El {
   constructor(){this.nodes={};this.value="";this.validity={valid:true};this.checked=true;}
   querySelector(k){return this.nodes[k]??=new El();}
   querySelectorAll(k){return k===":checked"?[{value:"dex"}]:[];}
 }
 globalThis.document={createElement:()=>new El()};
 globalThis.ChatMessage={getSpeaker:()=>({}),create:m=>messages.push(m)};
 globalThis.Roll=class {
   constructor(f){this.formula=f;}
   async evaluate(){return this;}
   async toMessage(m){messages.push({...m,formula:this.formula});}
 };
 const a=fixture();
 a.id="one";a.type="character";a.update=async patch=>{a.patch=patch;};
 globalThis.game={user:{character:a,isGM:true},settings:{register(){},get:()=>true}};
 await import("../scripts/setup.js");
 hooks.init();await hooks.ready();
 const controls={tokens:{tools:{}}};
 hooks.getSceneControlButtons(controls);
 assert.match((await controls.tokens.tools.ea5e.onClick()).innerHTML,/Skill Roll/);
 const click=(el,tool)=>el.onclick({target:{closest:()=>({dataset:{tool}})}});
 game.user.character=null;
 const menu=await controls.tokens.tools.ea5e.onClick();
 const other={...fixture(),name:"Other",id:"two"};
 globalThis.canvas={tokens:{controlled:[{actor:other,id:"other"}]}};
 await click(menu,"skill");
 assert.equal(renders.at(-1),"Skill Roll · Other");
 game.user.character=a;
 const withBoth=await game.ea5e.open("home");
 await click(withBoth,"setAC");
 assert.equal(renders.at(-1),"Recalculate AC · Other");
 globalThis.canvas.tokens.controlled=[];
 await click(withBoth,"clearAC");
 assert.equal(renders.at(-1),"Clear AC · Test");
 let bound;
 game.magusRuneManager={open:x=>{bound=x;}};
 await click(menu,"runes");
 assert.equal(bound,a);
 game.user.character=null;
 await click(withBoth,"skill");
 assert.equal(warnings.length,1);
 game.user._source={character:"one"};
 game.actors=new Map([["one",a]]);
 await click(menu,"skill");
 assert.equal(renders.at(-1),"Skill Roll · Test");
 globalThis.canvas.tokens.controlled=[{document:{actor:other}}];
 hooks.controlToken();
 await Promise.resolve();
 assert.match(withBoth.innerHTML,/Other/);
 await click(menu,"runes");
 assert.equal(bound,other);
 globalThis.canvas.tokens.controlled=[];
 game.user.character=a;
 const skill=await game.ea5e.open("skill");
 const search=skill.querySelector("[type=search]");
 search.value="Acrob";search.oninput();
 skill.querySelector("select").value="Advantage";
 await skill.querySelector("[data-tool=roll]").onclick();
 assert.equal(messages[0].formula,"2d20kh1+3");
 const clear=await game.ea5e.open("clearAC");
 await clear.querySelector("button").onclick();
 assert.equal(a.patch["system.attributes.ac.flat"],8);
 const c={actor:a,id:"1",tokenId:"right",isOwner:true,getFlag:()=>"slow",update:async patch=>{c.patch=patch;}};
 const map=new Map([["0",{...c,tokenId:"wrong",id:"0"}],["1",c]]);
 map.find=fn=>Array.from(map.values()).find(fn);
 globalThis.canvas={tokens:{controlled:[{id:"right",actor:a}]}};
 game.combat=c.parent={combatants:map};
 const turn=await game.ea5e.open("turn");
 await turn.onclick({target:{closest:()=>({dataset:{tool:"fast"}})}});
 assert.equal(c.patch.initiative,610);
 assert.match((await game.ea5e.open("gm")).innerHTML,/Apply initiative/);
 assert.deepEqual(errors,[]);
});
