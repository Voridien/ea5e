import {tiers,moves,mastery,detect,stats,empty,rank,same,configure,plan,check,norm} from './techniques.js';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get=a=>({...empty(),...a.flags?.ea5e?.martial?.[0]});
const set=(a,s)=>a.setFlag('ea5e','martial',[s]);
const spell=a=>!!a.flags?.['magus-rune-manager']?.signature?.enabled;
const sign=n=>n<0?String(n):'+'+n;
const keys=Object.keys(moves),props=Object.keys(mastery);
const button=(text,op,off=false,cls='')=>`<button type="button" data-mt="${esc(op)}" class="${cls}" ${off?'disabled':''}>${esc(text)}</button>`;
const option=(k,t,v)=>`<option value="${esc(k)}" ${String(k)===String(v)?'selected':''}>${esc(t)}</option>`;
const pick=(key,list,v,off=false)=>`<select data-field="${key}" aria-label="${key}" ${off?'disabled':''}>${list.map(([k,t])=>option(k,t,v)).join('')}</select>`;
const field=(el,k)=>el.querySelector('[data-field="'+k+'"]')?.value??'';
const text=(label,key,v)=>`<label>${label}<input type="text" maxlength="180" data-field="${key}" value="${esc(v)}"></label>`;
const box=(title,html)=>`<section class="mt-box"><h4>${title}</h4>${html}</section>`;
const line=(title,html)=>`<div class="mt-line"><div>${title}</div><div>${html}</div></div>`;
const note=t=>'<p class="mt-note">'+esc(t)+'</p>';
const entry=(name,t)=>'<details><summary>'+esc(name)+'</summary><p>'+esc(t)+'</p></details>';
const intro=(s,v)=>`<header class="mt-res"><div><small>Combat Tokens</small><b>${Math.max(0,v.max-s.spent)} / ${v.max}</b><div class="mt-pips">${Array.from({length:v.max},(_,j)=>'<i class="'+(j<v.max-s.spent?'lit':'')+'"></i>').join('')}</div></div><div><small>Combat Die</small><b>d${v.die}</b></div><div><small>Save DC</small><b>${v.dc}</b></div><div><small>Style</small><b>${rank(s,v.level)} / 5</b></div></header>`;
function weapons(a,s){
 const items=Array.from(a.items).filter(w=>w.type==='weapon'&&w.system.equipped);
 const unarmed=Array.from(a.items).some(w=>['monk','tavernbrawler'].includes(norm(w.system?.identifier))||['monk','tavernbrawler'].includes(norm(w.name)));
 const rows=items.map(w=>({key:w.id,name:w.name,auto:detect(w),ability:w.system.ability||w.system.activities?.find?.(x=>x.type==='attack')?.attack?.ability}));
 if(unarmed||s.unarmed)rows.push({key:'unarmed',name:'Unarmed strike',auto:''});
 return rows.map(w=>({...w,prop:s.weapons[w.key]||w.auto}));
}
function readPair(el){return ['first','second'].map(k=>field(el,k))}
function choices(el,s,v){
 const pair=readPair(el),changing=s.since!==null&&!same(s.pair,pair);
 const sp=s.since===null?+field(el,'initial'):changing?0:rank(s,v.level);
 const previous=[0,1,2,3].map(j=>+field(el,'tier'+j)||s.picks[j]);
 const area=el.querySelector('.mt-picks');
 area.innerHTML=pair.map(k=>moves[k]?'<p><b>'+moves[k][0]+'</b> · '+moves[k][1]+' · '+moves[k][4]+'</p>':'').join('')+
 (changing?note('This changes the pair. Saving resets your Style Points and improvements to zero.'):'')+
 (sp?tiers.slice(0,sp).map(([name,...opts],j)=>line('SP '+(j+1)+' · '+name,pick('tier'+j,[['','Choose one'],...opts.map((o,n)=>[n+1,o])],previous[j]||'',s.review>=v.level&&!!s.picks[j]))).join(''):note('SP 0 · Retain this pair for one level to unlock Precision.'));
 el.querySelector('.mt-apex').hidden=sp<5;
}
function editor(el,a,s,v){
 const first=s.since===null,locked=!first&&s.review>=v.level;
 const list=[['','Choose maneuver'],...keys.map(k=>[k,moves[k][0]])];
 el.dataset.editor='1';el.dataset.revision=s.rev||'';
 el.innerHTML=box('Signature Style · Level '+v.level,
 text('Style name (optional)','name',s.name)+text('Flavour (optional)','flavour',s.flavour)+
 '<div class="mt-grid">'+['first','second'].map((key,j)=>pick(key,list,s.pair[j],locked)).join('')+'</div>'+
 (first?line('Existing Style Points',pick('initial',Array.from({length:Math.min(v.level,6)},(_,j)=>[j,j+' SP']),0)):'')+
 note(locked?'Pair and improvements locked until level up. Cosmetic edits are free.':'Choose two different maneuvers. Saving locks your choices until you gain a level.')+
 '<div class="mt-picks"></div><label class="mt-apex">SP 5 · Apex agreed with the DM<textarea rows="3" maxlength="1200" data-field="apex">'+esc(s.apex)+'</textarea></label>')+
 box('Weapon assignments',note('Equip weapons on the sheet. Leave Auto for native mastery or the standard weapon mapping. Only assign unarmed mastery with Monk or Tavern Brawler.')+
 '<label><input type="checkbox" data-field="unarmed" '+(s.unarmed?'checked':'')+'> Allow unarmed assignment for a custom Monk or Tavern Brawler</label>'+
 weapons(a,{...s,unarmed:true}).map(w=>line(esc(w.name),pick('w'+w.key,[['','Auto · '+(w.auto||'none')],...props.map(k=>[k,k])],s.weapons[w.key]))).join(''))+
 '<div class="mt-line">'+button('Cancel','cancel')+button('Save & enable','save',spell(a),'primary')+'</div>'+
 (spell(a)?note('Turn off Signature Spells in the Rune Manager before enabling a Style.'):'');
 choices(el,s,v);
 el.onchange=e=>{if(['first','second','initial'].includes(e.target.dataset.field))choices(el,s,v)};
}
function summary(s,v){
 return s.picks.slice(0,rank(s,v.level)).map((n,j)=>'<div><b>'+tiers[j][0]+'</b> · '+tiers[j][n]+'</div>').join('')+
 (rank(s,v.level)===5?'<div><b>Apex</b> · '+esc(s.apex||'Pending agreement')+'</div>':'');
}
function controls(w,v,s){
 const ready=w.filter(x=>x.prop);
 return (ready.length?line('Same attack',pick('combo',[['','Style only'],...ready.flatMap(x=>[[x.key,'+ '+x.name+' · '+x.prop+' (free)'],['+'+x.key,'+ '+x.name+' · Enhanced '+x.prop+(s.picks[2]===2?' (Momentum)':' (+1 token)')]])],'')):'')+
 (ready.some(x=>['Topple','Graze'].includes(x.prop))?line('Graze / Topple attack modifier',pick('ability',[['auto','Weapon default'],...['str','dex','con','int','cua_0','cua_1'].map((k,i)=>[k,['STR','DEX','CON','INT','SPI','HAR'][i]])],'auto')):'');
}
function view(a){
 const s=get(a),v=stats(a),w=weapons(a,s),left=v.max-s.spent;
 if(spell(a))return note('Signature Spells is active. Disable it in the Rune Manager to use a Style.')+(s.enabled?button('Disable Style','off'):'');
 if(!s.enabled)return box('Martial Techniques',note('Choose a pair instead of taking Signature Spells. Your Battle Master features keep their own dice.')+button(s.since===null?'Choose Signature Style':'Review saved Style','edit',false,'primary'));
 const [x,y]=s.pair,review=s.review<v.level;
 const label=(i,j)=>moves[i][0]+' → '+moves[j][0];
 const off=left<=0||review;
 return intro(s,v)+
 '<div class="mt-actions">'+button('Roll d'+v.die,'roll')+button('Undo spend','undo',!s.last)+button(review?'Review level up':'Configure','edit',false,review?'primary':'')+'</div>'+
 (review?note('Review this level’s choices before activating your Style. Retaining both maneuvers preserves progression.'):'')+
 box(esc(s.name||'Signature Style')+' <small>1 token</small>',(s.flavour?note(s.flavour):'')+
 '<div class="mt-grid">'+s.pair.map(k=>{const [n,t,,save,h]=moves[k];return '<div>'+button(n,'use:'+k,off)+entry(t+(save?' · '+save.toUpperCase():'')+' · Details',h)+'</div>'}).join('')+'</div>'+
 controls(w,v,s)+'<div class="mt-grid">'+button(label(x,y),'use:'+x+':'+y,off,'primary')+button(label(y,x),'use:'+y+':'+x,off,'primary')+'</div>'+
 note('Use either alone or both in the displayed order. Check each trigger. A pair adds damage only once.')+
 '<div class="mt-bonuses">'+summary(s,v)+'</div>')+
 box('Equipped weapons',w.map(x=>line(esc(x.name)+(x.prop?entry(x.prop,mastery[x.prop][0]+' Enhanced · '+mastery[x.prop][1]):note('Select a mastery under Configure.')),x.prop?button('Free','base:'+x.key)+button('Enhance · 1','plus:'+x.key,left<=0):'')).join('')||note('Equip a weapon on the sheet to see its mastery.'))+
 '<details><summary>Resource corrections</summary>'+line('Tokens remaining',button('−1','minus',left<=0)+button('+1','plusOne',!s.spent)+button('Restore all','rest'))+button('Disable Style · keep choices','off')+'</details>';
}
const speaker=a=>ChatMessage.getSpeaker({actor:a});
const targets=()=>[...(game.user.targets||[])].filter(t=>t.actor).map(t=>({uuid:t.actor.uuid,name:t.name}));
const saveKey=(a,k)=>k==='wis'&&a.type!=='npc'&&a.system.abilities?.cua_0?'cua_0':k;
function attackMod(a,w,v,key){
 const k=key==='auto'?w.ability:key;
 if(k&&a.system.abilities[k])return Number(a.system.abilities[k].mod);
 const item=a.items.get(w.key);
 const finesse=item?.system.properties?.has?.('fin');
 return finesse?Math.max(v.str,v.dex):['simpleR','martialR'].includes(item?.system.type?.value)?v.dex:v.str;
}
const dice=(v,n)=>'1d'+v.die+(n?sign(n):'');
async function activate(a,s,v,el,op,args){
 const style=op==='use',ks=style?args:[],choice=style?field(el,'combo'):args[0];
 const enhanced=style?choice.startsWith('+'):op==='plus';
 const w=choice&&weapons(a,s).find(x=>x.key===choice.replace(/^\+/,''));
 check(!choice||w?.prop,'Recheck the equipped weapon.');
 check(!style||s.review>=v.level,'Review your level first.');
 const p=plan(s,v,ks,w?.prop,enhanced),who=targets(),rolls=[];
 let html='<div class="mt-card"><strong>'+esc(style?s.name||'Signature Style':w.name)+'</strong>';
 if(style){
  if(s.flavour)html+=note(s.flavour);
  html+='<b>'+ks.map(k=>moves[k][0]).join(' → ')+'</b>';
  for(const k of ks){
   const [n,t,,save,h]=moves[k];
   html+='<p><b>'+n+'</b> · '+t+'<br>'+h+'</p>';
  }
  if(ks.length>1)html+=note('One damage die for this pair. Resolve only eligible effects in order.');
  html+=summary(s,v);
  if(p.p[2]===3)html+='<div>Momentum · '+v.pb+' temporary HP</div>';
 }
 if(w){
  const [base,more]=mastery[w.prop],mod=attackMod(a,w,v,field(el,'ability'));
  html+='<p><b>'+esc(w.name)+' · '+(enhanced?'Enhanced ':'')+w.prop+'</b><br>'+base+(enhanced?'<br><b>Enhanced</b> · '+more:'')+'</p>';
  if(w.prop==='Topple')p.saves.push({name:'Topple',ability:'con',dc:8+v.pb+mod+(enhanced?v.pb:0),dis:false});
  if(w.prop==='Graze'){
   if(enhanced)p.rolls.push({use:'Graze damage',bonus:mod});
   else html+='<div>Graze damage · '+Math.max(0,mod)+'</div>';
  }
 }
 for(const r of p.rolls){
  const roll=await new Roll(dice(v,r.bonus)).evaluate();
  rolls.push(roll);
  html+='<div class="mt-total">'+esc(r.use)+' · '+esc(roll.formula)+' <b>'+roll.total+'</b></div>';
 }
 for(const q of p.saves)html+='<div>'+q.name+' · '+(q.ability==='wis'?'SPI':q.ability.toUpperCase())+' DC '+q.dc+(q.dis?' · disadvantage':'')+'</div>';
 const id=foundry.utils.randomID(),prev=s.spent;
 if(p.cost){s.spent+=p.cost;s.last={id,cost:p.cost,temp:p.p[2]===3?v.pb:0,reroll:p.p[1]===3?p.rolls.filter(r=>r.k).map(r=>({formula:dice(v,r.bonus),use:r.use})):[]};await write(a,s)}
 html+=note((who.length?who.map(t=>t.name).join(', ')+' · ':'')+p.cost+' token'+(p.cost===1?'':'s')+(p.free?' · Momentum':'')+' · '+(v.max-s.spent)+' remaining')+'</div>';
 try{
  const posted=await ChatMessage.create({speaker:speaker(a),content:'<section class="ea-result">'+html+'</section>',rolls,flags:{ea5e:{technique:{id,actor:a.uuid,who,saves:p.saves}}}});
  check(posted,'Chat cancelled. No tokens charged.');
 }catch(err){
  if(p.cost&&get(a).last?.id===id)await write(a,{...s,spent:prev,last:null});
  throw err;
 }
}
const busy=new Set();
async function guard(a,fn){
 if(!a?.isOwner)return ui.notifications.warn('EA5E · Owner or GM only.');
 if(busy.has(a.uuid))return;
 busy.add(a.uuid);
 try{await fn()}catch(err){ui.notifications.warn('EA5E · '+err.message);console.error(err)}
 finally{busy.delete(a.uuid)}
}
async function write(a,s){
 s.rev=foundry.utils.randomID();
 await set(a,s);
}
function paint(el,a){
 const top=el.scrollTop;
 delete el.dataset.editor;el.onchange=null;
 el.innerHTML=view(a);el.scrollTop=top;game.eaTheme?.paint(el,a);
}
async function execute(el,a,command){
 const s=structuredClone(get(a)),v=stats(a),[op,...args]=command.split(':');
 if(op==='edit')return editor(el,a,s,v);
 if(op==='cancel')return paint(el,a);
 if(op==='off'){
  s.enabled=false;s.last=null;await write(a,s);return paint(el,a);
 }
 check(!spell(a),'Disable Signature Spells before using a Style.');
 if(op==='save'){
  check((s.rev||'')===el.dataset.revision,'Actor changed. Cancel and reopen the editor.');
  const pair=readPair(el);
  const d={pair,initial:+field(el,'initial'),picks:tiers.map((_,j)=>+field(el,'tier'+j)),name:field(el,'name').trim(),flavour:field(el,'flavour').trim(),apex:field(el,'apex').trim()};
  const next=configure(s,v.level,d);
  next.unarmed=el.querySelector('[data-field="unarmed"]').checked;
  for(const w of weapons(a,{...s,unarmed:true}))next.weapons[w.key]=field(el,'w'+w.key);
  if(s.since!==null&&!same(pair,s.pair)&&!await foundry.applications.api.DialogV2.confirm({window:{title:'Replace Signature Style?'},content:'Your Style Points and improvements will reset to zero.',defaultYes:false,rejectClose:false}))return;
  await write(a,next);
 }else{
  check(s.enabled,'Style disabled.');
  if(op==='roll')return new Roll('1d'+v.die).toMessage({speaker:speaker(a),flavor:'Combat Die · no token spent'});
  if(['use','base','plus'].includes(op))await activate(a,s,v,el,op,args);
  else{
   if(op==='minus')s.spent=Math.min(v.max,s.spent+1);
   else if(op==='plusOne')s.spent=Math.max(0,s.spent-1);
   else if(op==='rest')s.spent=0;
   else if(op==='undo'&&s.last)s.spent=Math.max(0,s.spent-s.last.cost);
   else return;
   s.last=null;await write(a,s);
  }
 }
 paint(el,a);
}
function chatButton(parent,label,fn){
 const b=document.createElement('button');b.type='button';b.textContent=label;
 b.onclick=async e=>{e.stopPropagation();b.disabled=true;try{await fn()}catch(err){ui.notifications.warn(err.message)}finally{b.disabled=false}};
 parent.append(b);
}
function messages(open){
 Hooks.on('renderChatMessageHTML',(msg,el)=>{
  const body=el.querySelector('.message-content')||el;
  if(body.querySelector('.mt-chat')||msg.isContentVisible===false)return;
  const d=msg.flags?.ea5e?.technique;
  const wrap=document.createElement('div');wrap.className='mt-chat';
  if(!d){
   const attack=msg.flags?.dnd5e?.roll?.type==='attack'||msg.rolls?.some(r=>r.options?.type==='attack');
   if(!attack)return;
   const a=ChatMessage.getSpeakerActor?.(msg.speaker);
   if(a?.isOwner&&get(a).enabled&&!spell(a))chatButton(wrap,'Martial Techniques',()=>open(a));
  }else{
   for(const q of d.saves||[]){
    for(const t of d.who?.length?d.who:[null]){
     chatButton(wrap,q.name+' · '+(t?t.name:'Current target')+' · '+(q.ability==='wis'?'SPI':q.ability.toUpperCase())+' '+q.dc+(q.dis?' ↓':''),async()=>{
      const list=t?[t]:targets();
      check(list.length===1,'Target one creature for this save.');
      const actor=await fromUuid(list[0].uuid);
      check(actor?.isOwner,'The target owner or GM rolls this save.');
      await actor.rollSavingThrow({ability:saveKey(actor,q.ability),target:q.dc,disadvantage:!!q.dis},{configure:true},{create:true});
     });
    }
   }
   const a=globalThis.fromUuidSync?.(d.actor);
   if(a?.isOwner&&get(a).last?.id===d.id){
    if(get(a).last.temp)chatButton(wrap,'Apply Momentum temporary HP',()=>guard(a,async()=>{
     const s=structuredClone(get(a));
     check(s.last?.id===d.id&&s.last.temp,'Already applied or superseded.');
     const n=s.last.temp;s.last.temp=0;s.rev=foundry.utils.randomID();
     await a.update({'system.attributes.hp.temp':Math.max(n,a.system.attributes.hp.temp||0),'flags.ea5e.martial':[s]});
    }));
    for(const [j,r] of get(a).last.reroll.entries())chatButton(wrap,'Reroll '+r.use,()=>guard(a,async()=>{
     const s=structuredClone(get(a)),data=s.last?.reroll?.[j];
     check(s.last?.id===d.id&&data,'Reroll already used or superseded.');
     await new Roll(data.formula).toMessage({speaker:speaker(a),flavor:'Reliability · replace '+esc(data.use)});
     s.last.reroll=[];await write(a,s);wrap.querySelectorAll('button').forEach(b=>{if(b.textContent.startsWith('Reroll'))b.remove()});
    }));
   }
  }
  if(wrap.childElementCount)body.append(wrap);
 });
}
export function registerMartial(Panel){
 function open(a,edit=false){
  check(a?.isOwner,'Select a character you own.');
  const app=new Panel('Martial Techniques · '+a.name,660,710,el=>{
   el.classList.add('ea-martial');el.dataset.martial=a.uuid;
   paint(el,a);
   if(edit)editor(el,a,get(a),stats(a));
  });
  app.martialActor=a;
  return app.render({force:true});
 }
 messages(open);
 let registered=false;
 function addTab(api){
  if(registered||!api?.models?.HtmlTab||!api.registerCharacterTab)return;
  const actor=c=>c.actor??c.document??c.object??c;
  try{api.registerCharacterTab(new api.models.HtmlTab({
   title:'Martial',tabId:'ea5e-martial',iconClass:'fa-solid fa-shield-halved',
   enabled:c=>get(actor(c)).enabled,
   html:c=>{const a=actor(c);return '<section class="ea-tools ea-martial mt-tidy" data-martial="'+esc(a.uuid)+'">'+view(a)+'</section>'}
  }),{includeAsDefaultTab:true});
  registered=true;}catch(err){console.warn('EA5E · Tidy integration unavailable',err)}
 }
 Hooks.on('tidy5e-sheet.ready',addTab);
 Hooks.once('ready',()=>{
  document.addEventListener('click',async ev=>{
   const b=ev.target.closest?.('.ea-martial button[data-mt]');
   if(!b)return;
   ev.preventDefault();ev.stopPropagation();
   const el=b.closest('.ea-martial'),a=await fromUuid(el.dataset.martial);
   return guard(a,()=>b.dataset.mt==='edit'&&el.classList.contains('mt-tidy')?open(a,true):execute(el,a,b.dataset.mt));
  },true);
  addTab(game.modules?.get('tidy5e-sheet')?.api);
 });
 function refresh(a){
  if(!a?.uuid)return;
  for(const el of document.querySelectorAll('.ea-martial[data-martial]')){
   if(el.dataset.martial===a.uuid&&!el.dataset.editor)paint(el,a);
  }
 }
 Hooks.on('updateActor',refresh);
 Hooks.on('renderApplicationV2',(_,html)=>{
  for(const el of html.querySelectorAll?.('.mt-tidy[data-martial]')??[]){
   const a=globalThis.fromUuidSync?.(el.dataset.martial);
   if(a)game.eaTheme?.paint(el,a);
  }
 });
 for(const h of ['createItem','updateItem','deleteItem'])Hooks.on(h,item=>refresh(item.parent));
 Hooks.on('dnd5e.restCompleted',async a=>{
  if(!a?.isOwner||!a.flags?.ea5e?.martial)return;
  const s=structuredClone(get(a));
  if(s.spent||s.last)await write(a,{...s,spent:0,last:null});
 });
 return open;
}
