import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { sampleCloth,resolveSelection } from '../src/components/closetPreview.mjs';
const html=readFileSync(new URL('../public/otd-lobby.html',import.meta.url),'utf8');
const source=html.slice(html.indexOf('// Secondary motion in bind space'),html.indexOf('function syncSurfaces('));
test('Photos provide a fallback while known colours and patterns take precedence',()=>{
  const px=new Uint8ClampedArray(64*64*4);
  assert.equal(sampleCloth(px,64),null);
  for(let i=0;i<px.length;i+=4)px.set([112,48,96,255],i);
  assert.equal(sampleCloth(px,64),'#703060');
  const item={name:'Linen shirt',color:'unknown',pattern:'Check',secondaryColor:'white',category:'tops'};
  const items=new Map([['i',item]]),samples=new Map([['i','#703060']]);
  const piece=()=>resolveSelection({top:'i'},items,samples).top;
  assert.deepEqual(piece(),{style:'shirt',hex:'#703060',print:'check',fabric:'light',accent:'#fafafa'});
  item.color='#123456';
  assert.equal(piece().hex,'#123456');
});
test('Motion settles without depending on render frequency',()=>{
  const ctx={};
  runInNewContext(source+';this.api={spring,stepSpring}',ctx);
  for(const fps of [24,30,60,120]){
    for(const [rate,damping] of [[15,.54],[20,.72],[27,.91]]){
      const s=ctx.api.spring();
      for(let i=0;i<fps*4;i++){
        ctx.api.stepSpring(s,i<fps?1:0,1/fps,rate,damping);
        assert.equal(Math.abs(s.x)<1.2,true);
      }
      assert.equal(Math.abs(s.x)<1e-6,true);
    }
  }
});
test('Switching back to plain restores the original texture',()=>{
  const original={},material={albedoTexture:original,roughness:.8,albedoColor:{copyFromFloats(){}}};
  const mesh={material,getVerticesData:()=>[0,0,0],setVerticesData(){}};
  const ctx={profile:0,external:[{top:{hex:'#123456',print:'stripe'}}],B:{
    Color3:{FromHexString:()=>({r:0,g:0,b:0})},Texture:{WRAP_ADDRESSMODE:1},
    DynamicTexture:class {getContext(){return {fillRect(){},beginPath(){},arc(){},fill(){}}}update(){}}
  },scene:{}};
  runInNewContext(source+';this.paint=dressSurface',ctx);
  for(const print of ['stripe','horizontal','check','dot']){
    ctx.external[0].top.print=print;
    ctx.paint(mesh,'top',{});
    assert.equal(material.albedoTexture===original,false);
  }
  ctx.external[0].top.print='plain';
  ctx.paint(mesh,'top',{});
  assert.equal(material.albedoTexture,original);
});
