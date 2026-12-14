import test from "node:test";
import assert from "node:assert/strict";
globalThis.foundry={applications:{api:{ApplicationV2:class{}}}};
const {clean,paint}=await import("../scripts/themes.js");
test("import bounds, colours and image validation",()=>{
 const v=clean({font:100,opacity:0,primary:"oops",image:"javascript:alert(1)"});
 assert.equal(v.font,19);assert.equal(v.opacity,55);assert.equal(v.primary,"#66decb");assert.equal(v.image,"");
 assert.equal(clean({image:"worlds/Firalia/A B.webp"}).image,"worlds/Firalia/A B.webp");
});
test("world, player, module and character inheritance",()=>{
 const values={},el={matches:k=>k.includes("eq-app"),style:{setProperty:(k,v)=>values[k]=v,removeProperty:k=>delete values[k]}};
 const p={};globalThis.game={settings:{get:()=>({primary:"#111111"})},user:{flags:{ea5e:{appearance:p}}}};
 const get=a=>{paint(el,a);return values["--et-primary"];};
 assert.equal(get(),"#111111");
 p.suite={primary:"#222222"};assert.equal(get(),"#222222");
 p.equipment={primary:"#333333"};assert.equal(get(),"#333333");
 assert.equal(get({flags:{ea5e:{theme:{primary:"#444444"}}}}),"#444444");
});
