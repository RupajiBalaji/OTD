import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { preview, choose, colour, resolveSelection } from '../src/components/closetPreview.mjs';

const shirt={id:'custom_01',name:'Blue tee',category:'tops',imageUrl:'data:image/png;base64,private',color:'French Blue'};
const jeans={id:'account_02',name:'Jeans',category:'bottoms',fit:'Slim',color:'#333'};
test('Only style and colour leave the closet',()=>{
  const items=new Map([shirt,jeans].map(p=>[p.id,p]));
  const selected=choose(choose({},'top',shirt.id),'cut',jeans.id);
  assert.deepEqual(resolveSelection(selected,items),{top:{style:'tee',hex:'#456fa9'},cut:{style:'taper',hex:'#333333',fabric:'heavy'}});
  for(const change of [{isArchived:true},{pendingDelete:true},{category:'accessories'}]){
    items.set(shirt.id,{...shirt,...change});
    assert.equal(resolveSelection(selected,items).top,undefined);
  }
  items.set(shirt.id,{...shirt,color:'red'});
  assert.equal(resolveSelection(selected,items).top.hex,'#b73032');
  items.delete(shirt.id);
  assert.equal(resolveSelection(selected,items).top,undefined);
});
test('Independent pieces, complete looks and unsupported styles',()=>{
  const first={eyes:'glasses',top:'a',cut:'b',shoe:'c'};
  assert.deepEqual(choose(first,'top','a'),{eyes:'glasses',cut:'b',shoe:'c'});
  const suit=choose(first,'mode','jacket');
  assert.deepEqual(suit,{eyes:'glasses',mode:'jacket'});
  assert.deepEqual(choose(suit,'top','d'),{eyes:'glasses',top:'d'});
  assert.equal(preview({category:'bottoms',name:'Linen skirt'}),null);
  assert.equal(preview({category:'accessories',name:'belt'}).slot,'belt');
  assert.equal(preview({category:'footwear',name:'Low sneaker'}).style,'platform');
  assert.equal(preview({category:'accessories',name:'Sunglasses'}).slot,'eyes');
  assert.equal(preview({category:'accessories',name:'Wristwatch'}).slot,'wrist');
  assert.equal(colour('unrecognized'),null);
});
test('Both character selections are isolated and manual controls release the slot',()=>{
  const html=readFileSync(new URL('../public/otd-lobby.html',import.meta.url),'utf8');
  const source=html.slice(html.indexOf('// The parent keeps names'),html.indexOf('function changeLook()'));
  const parent={},messages=[],port={postMessage:m=>messages.push(m)};
  let receive;
  const context={window:{parent,addEventListener:(_,fn)=>{receive=fn}},invalidateMaterial(){},rack:null,profile:0,local:false};
  runInNewContext(source+';this.api={external,releaseSlot,mergedLook}',context);
  const event={data:{type:'otd:wardrobe:1'},source:parent,ports:[port]};
  receive({...event,source:{}});
  assert.equal(messages.length,0);
  receive(event);
  port.onmessage({data:[{top:{style:'tee',hex:'#ff0022'},cut:{style:'bad'}},{top:{style:'shirt',hex:'bad'}}]});
  const {external,releaseSlot,mergedLook}=context.api;
  assert.equal(external[0].cut,undefined);
  assert.equal(external[1].top.hex,null);
  assert.equal(mergedLook({mode:'formal'},external[0]).mode,'pieces');
  releaseSlot('top');
  assert.equal(external[0].top,undefined);
  assert.equal(external[1].top.style,'shirt');
  assert.equal(messages.at(-1).type,'release');
});
test('Trousers and shoes restore their base materials after removal',()=>{
  const html=readFileSync(new URL('../public/otd-lobby.html',import.meta.url),'utf8');
  const source=html.slice(html.indexOf('const accessoryMaterials='),html.indexOf('function changeLook()'));
  const colourObject=()=>({value:'',copyFrom(c){this.value=c.value;return this},scaleInPlace(){return this}});
  const dressed=['Top_tee','Trousers','Shoes'].map(name=>({name,isVisible:true,material:{albedoColor:colourObject(),emissiveColor:colourObject()}}));
  const context={dressed, rack:{extras:{}}, cuts:{straight:['#111111']},shoes:{classic:['#ffffff']},
    B:{Color3:{FromHexString:value=>({value,toLinearSpace(){return this}})}}};
  runInNewContext(source+';this.paint=tintPieces',context);
  const s={cut:'straight',shoe:'classic'};
  context.paint(s,{top:{hex:'#123456'},cut:{hex:'#334455'},shoe:{hex:'#abc123'}});
  assert.deepEqual(dressed.map(m=>m.material.albedoColor.value),['#123456','#334455','#abc123']);
  context.paint(s,{});
  assert.equal(dressed[1].material.albedoColor.value,'#111111');
  assert.equal(dressed[2].material.albedoColor.value,'#ffffff');
});
