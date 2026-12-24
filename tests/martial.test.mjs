import test from 'node:test';
import assert from 'node:assert/strict';
import {moves,mastery,detect,stats,rank,plan,empty,configure} from '../scripts/techniques.js';
import {registerMartial} from '../scripts/martial.js';
function actor(level=1){
 const items=[{id:'blade',type:'weapon',name:'Longsword',system:{equipped:true}}];
 items.get=id=>items.find(x=>x.id===id);
 return {name:'Riley',uuid:'Actor.Riley',isOwner:true,items,flags:{ea5e:{}},system:{details:{level},abilities:{str:{mod:4},dex:{mod:0},cua_1:{mod:3}}},async setFlag(k,n,v){this.flags[k][n]=v}};
}
const opts={pair:['trip','menace'],initial:0,picks:[3,1,2,1],name:'Knight',flavour:'',apex:'Hold fast'};
const first=configure(empty(),1,opts);
test('scaling and DC',()=>{
 for(const [l,max,die] of [[1,3,6],[4,3,6],[5,4,8],[10,4,8],[11,5,10],[16,5,10],[17,6,12],[20,6,12]]){
  const v=stats(actor(l));assert.equal(v.max,max);assert.equal(v.die,die);
 }
 assert.equal(stats(actor()).dc,14);
 assert.equal(rank(first,1),0);assert.equal(rank(first,6),5);assert.equal(rank(first,20),5);
});
test('same pair can reverse, improvements change on level, replacing resets',()=>{
 const s=configure(first,4,opts);
 assert.equal(rank(s,4),3);
 assert.throws(()=>configure(s,4,{...opts,picks:[2,2,1]}));
 const d=configure(s,5,{...opts,pair:['menace','trip'],picks:[1,2,1,2]});
 assert.equal(rank(d,5),4);
 assert.throws(()=>configure({...d,enabled:false},5,{...opts,pair:['trip','parry']}));
 const n=configure(d,6,{...opts,pair:['parry','trip']});
 assert.equal(rank(n,6),0);assert.deepEqual(n.picks,[]);assert.equal(n.apex,'');
 assert.throws(()=>configure(empty(),1,{...opts,initial:1}));
 assert.throws(()=>configure(empty(),1,{...opts,pair:['trip','trip']}));
});
test('any distinct pair, one damage die, ordered saves and distinct utility rolls',()=>{
 const v=stats(actor(4)),s=configure(first,4,opts);
 const p=plan(s,v,['menace','trip'],'Sap',true);
 assert.equal(p.rolls.length,1);assert.equal(p.rolls[0].bonus,2);
 assert.deepEqual(p.saves.map(x=>x.ability),['wis','str']);assert(p.saves.every(x=>x.dis));
 assert.equal(p.cost,1);assert(p.free);
 for(const x of Object.keys(moves))for(const y of Object.keys(moves))if(x!==y){
  const r=plan({...s,pair:[x,y]},v,[x,y]);assert.equal(r.cost,1);
  assert.equal(r.rolls.length,moves[x][2]==='damage'&&moves[y][2]==='damage'?1:2);
 }
 assert.equal(plan(first,v,['trip'],'Topple',true).cost,2);
 assert.equal(plan(s,v,[],'Topple',true).cost,1);
 assert.throws(()=>plan({...s,spent:3},v,['trip']));
 assert.throws(()=>plan(s,v,['riposte']));
 assert.equal(plan({...s,spent:3},v,[],'Sap').cost,0);
});
test('weapon lookup',()=>{
 for(const k of Object.keys(mastery))assert.equal(detect({system:{mastery:k.toLowerCase()}}),k);
 assert.equal(detect({name:'Lance'}),'Topple');assert.equal(detect({name:'Longsword +1'}),'Sap');
 assert.equal(detect({name:'Mystery blade'}),'');
});
test('sheet, activation, save buttons, refund, rest and spell exclusion',async()=>{
 const a=actor(),handlers={},messages=[],errors=[],saves=[];
 a.flags.ea5e.martial=[first];let clicked,tab,id=0;
 const mock=()=>({children:[],append(x){this.children.push(x)},get childElementCount(){return this.children.length},querySelector(){return null}});
 const el={dataset:{martial:a.uuid},classList:{contains:()=>false},querySelector:q=>({value:q.includes('combo')?'+blade':''})};
 Object.assign(globalThis,{Hooks:{on:(k,f)=>handlers[k]=f,once:(k,f)=>handlers[k]=f},
  foundry:{utils:{randomID:()=>String(++id)}},ui:{notifications:{warn:m=>errors.push(m)}},
  document:{createElement:mock,addEventListener:(k,f)=>clicked=f,querySelectorAll:()=>[]},
  game:{user:{targets:[{name:'Enemy',actor:{uuid:'target'}}]},modules:new Map()},
  fromUuid:async k=>k===a.uuid?a:{isOwner:true,system:{abilities:{cua_0:{}}},rollSavingThrow:q=>saves.push(q)},
  ChatMessage:{getSpeaker:()=>({}),create:async m=>messages.push(m)},
  Roll:class{constructor(f){this.formula=f}async evaluate(){this.total=4;return this}}});
 registerMartial(class{});
 handlers['tidy5e-sheet.ready']({models:{HtmlTab:class{constructor(q){Object.assign(this,q)}}},registerCharacterTab:t=>tab=t});
 handlers.ready();assert(tab.enabled({actor:a}));assert.match(tab.html({actor:a}),/Trip Attack/);
 const click=op=>clicked({preventDefault(){},stopPropagation(){},target:{closest:()=>({dataset:{mt:op},closest:()=>el})}});
 await click('use:menace:trip');
 const state=()=>a.flags.ea5e.martial[0];
 assert.equal(state().spent,2);assert.equal(messages[0].rolls.length,1);
 assert.match(messages[0].content,/Menacing Attack → Trip Attack/);assert.match(messages[0].content,/Enhanced Sap/);
 const body=mock();handlers.renderChatMessageHTML(messages[0],body);
 for(const b of body.children[0].children)await b.onclick({stopPropagation(){}});
 assert.deepEqual(saves.map(s=>s.ability),['cua_0','str']);
 await click('undo');assert.equal(state().spent,0);
 await click('plus:blade');assert.equal(state().spent,1);
 await handlers['dnd5e.restCompleted'](a,{longRest:false});assert.equal(state().spent,0);
 await click('plus:blade');await handlers['dnd5e.restCompleted'](a,{longRest:true});assert.equal(state().spent,0);
 a.system.details.level=4;
 a.flags.ea5e.martial=[configure(state(),4,{...opts,picks:[3,3,3]})];

 await click('use:trip');
 const card=mock();handlers.renderChatMessageHTML(messages.at(-1),card);
 assert.equal(state().last.temp,2);assert.equal(state().last.reroll.length,1);
 const prior=ChatMessage.create;
 ChatMessage.create=async()=>null;
 const spent=state().spent;
 const original=console.error;console.error=()=>{};
 try{await click('plus:blade')}finally{console.error=original;ChatMessage.create=prior}
 assert.equal(state().spent,spent);assert.match(errors.pop(),/Chat cancelled/);
 a.flags['magus-rune-manager']={signature:{enabled:true}};
 assert.match(tab.html({actor:a}),/Signature Spells is active/);assert.deepEqual(errors,[]);
});
