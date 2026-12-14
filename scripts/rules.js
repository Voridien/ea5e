export const ABILITIES = {
  str: "Strength",
  dex: "Dexterity",
  con: "Constitution",
  cua_0: "Spirit",
  cua_1: "Harmony",
  int: "Intelligence"
};
export const SKILLS = {
  ath: { label: "Athletics", abilities: ["str"] },
  cus_0: { label: "Brawn", abilities: ["str"] },
  cus_1: { label: "Grapple", abilities: ["str", "dex"] },
  cus_2: { label: "Nimbleness", abilities: ["dex"] },
  acr: { label: "Acrobatics", abilities: ["dex"] },
  ste: { label: "Stealth", abilities: ["dex"] },
  cus_3: { label: "Endurance", abilities: ["con"] },
  cus_5: { label: "Tolerance", abilities: ["con"]},
  cus_4: { label: "Revelry", abilities: ["con", "cua_1"] },
  sur: { label: "Survival", abilities: ["cua_0", "con"] },
  arc: { label: "Arcana", abilities: ["cua_0", "cua_1", "int"] },
  his: { label: "History", abilities: ["int", "cua_1"] },
  nat: { label: "Nature", abilities: ["cua_0", "cua_1", "int"] },
  rel: { label: "Religion", abilities: ["cua_0", "cua_1"] },
  ins: { label: "Insight", abilities: ["int", "cua_1"] },
  dec: { label: "Deception", abilities: ["int", "cua_1"] },
  itm: { label: "Intimidation", abilities: ["cua_1", "str"] },
  cus_7: { label: "Calm Under Fire", abilities: ["int", "cua_1"] },
  cus_8: { label: "Mana Sensitivity", abilities: ["cua_0"] },
  cus_9: { label: "Spiritual Attunement", abilities: ["cua_0"] },
  med: { label: "Medicine", abilities: ["cua_1", "cua_0", "int"] },
  cus_6: { label: "Emotional Intelligence", abilities: ["cua_1"] },
  prc: { label: "Perception", abilities: ["int", "cua_1"] },
  ani: { label: "Animal Handling", abilities: ["cua_0", "cua_1"] },
  slt: { label: "Sleight of Hand", abilities: ["dex"] },
  per: { label: "Persuasion", abilities: ["cua_1"] },
  prf: { label: "Performance", abilities: ["cua_1"] }
};

export const list = Object.keys(SKILLS).sort((a,b)=>SKILLS[a].label.localeCompare(SKILLS[b].label,"en"));
export const signed = n => n >= 0 ? "+" + n : String(n);
export const ability = (actor,k) => actor.system.abilities?.[k] ??
  actor.system.abilities?.[{cua_0:"wis",cua_1:"cha"}[k]];
export function mod(actor,k) {
  const a=ability(actor,k);
  return Number(a?.mod ?? Math.floor(((a?.value ?? 10)-10)/2));
}
export const trained = (actor,k) => Number(actor.system.skills?.[k]?.value ?? 0);
export function check(actor,k,keys,prof=true,bonus=0) {
  const pb=Number(actor.system.attributes?.prof ?? 0);
  const skill=prof ? Math.floor(pb*trained(actor,k)) : 0;
  const stats=keys.reduce((n,key)=>n+mod(actor,key),0);
  return {stats,skill,total:stats+skill+bonus,dc:keys.length>1?pb:0};
}
export function armor(actor,legacy=false) {
  const gear=actor.items.filter(i=>i.type==="equipment" && i.system.equipped && Number(i.system.armor?.value)>0)
    .sort((a,b)=>b.system.armor.value-a.system.armor.value);
  const suit=gear.find(i=>["light","medium","heavy","natural","armor"].includes(i.system.type?.value));
  const shield=gear.find(i=>i.system.type?.value==="shield");
  const base=Number(suit?.system.armor.value??8);
  const block=Number(shield?.system.armor.value??0);
  const keys=["ath","cus_0","acr","cus_2","cus_3","sur","dec","prf","cus_7","cus_9"];
  if(legacy) keys.push("cus_5");
  const skills=keys.filter(k=>trained(actor,k)>=1 && SKILLS[k].abilities.some(a=>
    legacy ? Number(ability(actor,a)?.value)>=10 : mod(actor,a)>0)).map(k=>SKILLS[k].label).sort();
  const has=name=>actor.items.some(i=>["class","subclass"].includes(i.type)&&
    [i.name,i.system.identifier].some(v=>v?.toLowerCase().includes(name)));
  let extra=0, tag="None";
  if(!suit){
    if(has("monk")&&!shield){
      tag="Monk";
      const harmony=mod(actor,"cua_1");
      extra=mod(actor,"cua_0")+(legacy?harmony:Math.floor(harmony/2));
    } else if(has("barbarian")){
      tag="Barbarian";extra=mod(actor,"con")+mod(actor,"dex");
    } else if(has("draconic")){
      tag="Draconic";extra=mod(actor,"dex");
    }
  }
  return {base,block,skills,extra,tag,total:base+block+skills.length+extra,name:suit?.name??"Unarmoured"};
}
export function acUpdate(actor,preview) {
  const data={"system.attributes.ac.calc":"flat","system.attributes.ac.flat":preview?.total??8};
  for(const key of ["homebrewBaseAc","homebrewBaseAcBonus","homebrewAcBonus"]){
    if(actor.flags?.world?.[key]!==undefined && !(preview&&key==="homebrewAcBonus")) data["flags.world.-="+key]=null;
  }
  if(preview){
    data["flags.world.homebrewAcBonus"]=preview.skills.length+preview.extra;
    for(const [from,to] of [["cua_0","wis"],["cua_1","cha"]]){
      const a=(actor._source?.system??actor.system).abilities?.[from];
      if(!a || !(a.value>0) || !actor.system.abilities?.[to]) continue;
      for(const field of ["value","proficient"]) if(a[field]!=null) data["system.abilities."+to+"."+field]=a[field];
    }
  }
  return data;
}
export function side(c){
  if(c.actor?.type==="character") return "Player";
  return ({0:"Neutral",1:"Player"})[c.token?.disposition]??"Enemy";
}
export function initiative(c,speed,group=side(c)){
  const dex=Number(c.actor?.system.abilities?.dex?.value??10);
  return (speed==="fast"?300:0)+({Player:300,Neutral:200,Enemy:100})[group]+dex;
}
export function upgrades(macros,legacy){
  return macros.filter(m=>m.type==="script"&&Object.hasOwn(legacy,m.name)&&
    m.command.replaceAll("\r\n","\n").trim()===legacy[m.name].original)
    .map(m=>({_id:m.id,command:legacy[m.name].command}));
}
