// EA5E rules and terse table reminders. Keys are stable across display order changes.
export const tiers=[
 ['Precision','Extend a distance by 5 ft','Extend a duration by 1 round','Add PB to one Combat Die'],
 ['Reliability','Disadvantage on the target’s save','Advantage on this attack','Reroll the Combat Die'],
 ['Momentum','Move half speed without provoking','Free enhancement on this attack','Gain temporary HP equal to PB'],
 ['Spread','A second creature within 10 ft','All creatures within 5 ft','Half damage on a miss']
];
// Name, timing, die use, saving throw, reminder. Include the optional Tasha-era choices.
export const moves={
 ambush:['Ambush','Stealth or initiative','check','','Add the die to your Stealth or initiative roll while able to act.'],
 bait:['Bait and Switch','Your turn','AC','','Spend 5 ft of movement to swap places with a willing, capable ally within 5 ft. Neither provokes. One of you adds the die to AC until your next turn starts.'],
 brace:['Brace','Reaction','damage','','When a visible creature enters your melee weapon’s reach, attack with it. Add the die on a hit.'],
 command:['Commander’s Strike','Attack action','damage','','Give up one attack and spend the usual bonus action cost. An ally who sees or hears you can use a reaction for a weapon attack, adding the die to damage.'],
 presence:['Commanding Presence','Social check','check','','Add the die to Intimidation, Performance or Persuasion.'],
 disarm:['Disarming Attack','Weapon hit','damage','str','Add the die to damage. Failure drops one held object of your choice at the target’s feet.'],
 distract:['Distracting Strike','Weapon hit','damage','','Add the die to damage. The next attack by someone else against this foe before your next turn starts has advantage.'],
 evasive:['Evasive Footwork','When moving','AC','','Add the die to your AC until you stop moving.'],
 feint:['Feinting Attack','Before attacking','damage','','Use the usual bonus action cost to feint against a creature within 5 ft. Gain advantage on your next attack against it this turn. Add the die on a hit.'],
 goad:['Goading Attack','Weapon hit','damage','wis','Add the die to damage. On failure the target has disadvantage attacking others until your next turn ends.'],
 lunging:['Lunging Attack','Melee attack','damage','','Extend reach by 5 ft for this melee weapon attack. Add the die on a hit.'],
 maneuver:['Maneuvering Attack','Weapon hit','damage','','Add the die to damage. A friendly creature that sees or hears you may use its reaction to move half speed without provoking from this target.'],
 menace:['Menacing Attack','Weapon hit','damage','wis','Add the die to damage. On failure the target fears you until your next turn ends.'],
 parry:['Parry','Reaction','reduction','','When damaged by a melee attack, reduce the damage by the die plus your Dexterity modifier.'],
 precision:['Precision Attack','Before effects','accuracy','','Add the die to a weapon attack roll before or after rolling, before resolving its effects.'],
 push:['Pushing Attack','Weapon hit','damage','str','Add the die to damage. On failure push a Large or smaller target up to 15 ft away.'],
 toss:['Quick Toss','Bonus action cost','damage','','Draw and throw a thrown weapon as a ranged attack. Add the die on a hit.'],
 rally:['Rally','Bonus action cost','temp HP','','A friendly creature that sees or hears you gains temporary HP equal to the die plus your Harmony modifier.'],
 riposte:['Riposte','Reaction','damage','','When a creature misses you in melee, make a melee weapon attack against it. Add the die on a hit.'],
 sweep:['Sweeping Attack','Melee hit','damage','','Choose another creature within reach and 5 ft of the first. If the original roll beats or meets its AC, deal the die in the original damage type to it.'],
 assess:['Tactical Assessment','Knowledge check','check','','Add the die to Investigation, History or Insight.'],
 trip:['Trip Attack','Weapon hit','damage','str','Add the die to damage. On failure a Large or smaller creature falls prone.']
};
export const mastery={
 Cleave:['After a melee hit, attack another creature within reach and 5 ft of the first once per turn. Omit a positive damage modifier on the extra hit.','Also attack a third creature within 5 ft of you and within weapon reach.'],
 Graze:['On a miss, deal the attack ability modifier in weapon damage.','On a miss, deal one Combat Die plus the attack modifier in total.'],
 Nick:['Make the extra Light attack within your Attack action once per turn.','Make one more Nick attack at normal weapon damage. Omit once-per-turn damage riders.'],
 Push:['On a hit push a Large or smaller target straight away up to 10 ft.','Push up to 15 ft for Large or smaller, or 5 ft for Huge.'],
 Sap:['On a hit impose disadvantage on the next attack before your next turn starts.','Disadvantage applies to the next two attacks before your next turn starts.'],
 Slow:['On a damaging hit reduce speed by 10 ft until your next turn starts. Does not stack with itself.','The speed reduction becomes 15 ft until your next turn starts.'],
 Topple:['On a hit force a Constitution save against 8 + PB + attack modifier. Failure knocks the target prone.','Subtract your PB from the target’s save. The button raises the DC by PB instead.'],
 Vex:['A damaging hit gives you advantage on your next attack against that target by the end of your next turn.','Choose yourself or an ally to gain the advantage against that target by the end of your next turn.']
};
const defaults={
 Cleave:'greataxe halberd',Graze:'glaive greatsword',Nick:'dagger lighthammer sickle scimitar',
 Push:'greatclub pike warhammer heavycrossbow',Sap:'mace spear flail longsword morningstar warpick',
 Slow:'club javelin lightcrossbow sling whip longbow musket',Topple:'quarterstaff battleaxe lance maul trident',
 Vex:'handaxe dart shortbow rapier shortsword blowgun handcrossbow pistol'
};
export const norm=v=>String(v??'').toLowerCase().replace(/[^a-z]/g,'');
export function detect(w){
 const explicit=norm(w.system?.mastery?.value||w.system?.mastery);
 return Object.keys(mastery).find(k=>norm(k)===explicit)||
 Object.keys(defaults).find(k=>[w.system?.type?.baseItem,w.system?.identifier,w.name].some(n=>defaults[k].split(' ').includes(norm(n))))||'';
}
export function stats(a){
 const level=Math.max(1,Number(a.system.details?.level)||0,Array.from(a.items??[]).filter(i=>i.type==='class').reduce((n,i)=>n+Number(i.system.levels||0),0));
 const band=[5,11,17].filter(n=>level>=n).length,mod=k=>Number(a.system.abilities?.[k]?.mod??0);
 const pb=Number(a.system.attributes?.prof)||2+Math.floor((level-1)/4),str=mod('str'),dex=mod('dex');
 return {level,pb,str,dex,har:mod(a.system.abilities?.cua_1?'cua_1':'cha'),dc:8+pb+Math.max(str,dex),max:3+band,die:6+2*band};
}
export const empty=()=>({enabled:false,pair:[],spent:0,since:null,review:0,picks:[],name:'',flavour:'',apex:'',weapons:{},last:null});
export function check(ok,msg){if(!ok)throw Error(msg)}
export const rank=(s,l)=>s.since==null?0:Math.max(0,Math.min(5,l-s.since));
export const same=(p,q)=>p.length===q.length&&p.every(k=>q.includes(k));
export function configure(s,l,d){
 check(d.pair.length===2&&d.pair[0]!==d.pair[1]&&d.pair.every(k=>Object.hasOwn(moves,k)),'Choose two different maneuvers.');
 const changed=!same(s.pair,d.pair),first=s.since==null;
 check(first||!changed||s.review<l,'Change maneuvers on level up.');
 const since=first?l-d.initial:changed?l:s.since;
 check(Number.isInteger(since)&&since>=1&&since<=l,'Invalid starting Style Points.');
 const sp=rank({since},l),picks=d.picks.slice(0,Math.min(sp,4));
 check(picks.length===Math.min(sp,4)&&picks.every(x=>[1,2,3].includes(x)),'Choose one improvement per unlocked rank.');
 if(!changed&&s.review>=l)check(s.picks.every((v,i)=>picks[i]===v),'Change improvements on level up.');
 return {...s,enabled:true,pair:[...d.pair],since,review:l,picks,apex:sp===5?d.apex:'',name:d.name,flavour:d.flavour,last:null};
}
export function plan(s,v,keys=[],property='',enhance=false){
 check(s.enabled,'Enable Martial Techniques first.');
 check(keys.length||property,'Choose a technique.');
 check(new Set(keys).size===keys.length&&keys.every(k=>s.pair.includes(k)&&Object.hasOwn(moves,k)),'Check the saved pair.');
 check(!property||Object.hasOwn(mastery,property),'Unknown mastery.');
 const style=!!keys.length,sp=rank(s,v.level),p=s.picks.slice(0,sp);
 const free=!!(style&&enhance&&property&&p[2]===2);
 const cost=Number(style)+Number(!!property&&enhance&&!free);
 check(!cost||s.spent+cost<=v.max,'Insufficient Combat Tokens.');
 const rolls=[],saves=[];
 for(const k of keys){
  const [name,,use,save]=moves[k];
  if(use!=='damage'||!rolls.some(r=>r.use==='damage'))rolls.push({use,k,bonus:k==='parry'?v.dex:k==='rally'?v.har:0});
  if(save)saves.push({name,ability:save,dc:v.dc,dis:p[1]===1});
 }
 if(style&&p[0]===3)rolls[0].bonus+=v.pb;
 return {cost,rolls,saves,free,sp,p:style?p:[]};
}
