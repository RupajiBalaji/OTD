import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const html=readFileSync(new URL('../public/otd-lobby.html',import.meta.url),'utf8');
const source=html.slice(html.indexOf('// Studio render policy.'),html.indexOf('async function boot(){'));
function fixture(){
  let now=0;
  const nodes={graphics:{},graphicsStatus:{}};
  const counters={draw:0,cloth:0,seconds:0,disposed:0,started:0,stopped:0};
  const context={
    $:key=>nodes[key], navigator:{hardwareConcurrency:4,deviceMemory:4},
    document:{hidden:false},performance:{now:()=>now},devicePixelRatio:3,
    canvas:{clientWidth:1280,clientHeight:720},cache:new Map(),local:false,
    active:{},zoom:1,paused:false,playing:{},position(){},express(){},
    scene:{render(){counters.draw++}},advanceFabric(){counters.cloth++},
    updatePose(dt){counters.seconds+=dt},
    engine:{getHardwareScalingLevel:()=>1,setHardwareScalingLevel(){},resize(){},
      runRenderLoop(){counters.started++},stopRenderLoop(){counters.stopped++}},
    collections:new WeakMap(),surfaceCache:new WeakMap(),clothLayers:new WeakMap()
  };
  runInNewContext(source+';this.api={tiers,suggestedQuality,pixelRatio,budgetWindow,studioFrame,restartClock,refreshStudio,trimModels,syncRendering,install(){installed=true},quality:()=>quality}',context);
  const frames=(hz,seconds)=>{
    for(let i=0;i<hz*seconds;i++){now+=1000/hz;context.api.studioFrame()}
  };
  const select=value=>{nodes.graphics.value=value;nodes.graphics.onchange()};
  return {context,counters,api:context.api,frames,select};
}
test('Pixel ceilings and conservative automatic selection',()=>{
  const {api}=fixture();
  assert.equal(api.quality(),'low');
  assert.equal(api.suggestedQuality(8,8),'high');
  assert.equal(api.suggestedQuality(undefined,undefined),'balanced');
  for(const tier of Object.values(api.tiers)){
    const d=api.pixelRatio(tier,3840,2160,3);
    assert.equal(d*d*3840*2160<=tier.pixels+1,true);
  }
  const budget={fast:0,slow:0,ceiling:2};
  assert.equal(api.budgetWindow(budget,'high',34),'high');
  assert.equal(api.budgetWindow(budget,'high',34),'balanced');
});
test('Frame caps preserve animation time across refresh rates',()=>{
  for(const hz of [60,90,120,144])for(const level of ['low','balanced','high']){
    const {select,frames,counters,api}=fixture();
    select(level);frames(hz,10);
    const tier=api.tiers[level];
    assert.equal(Math.abs(counters.draw-tier.fps*10)<=1,true);
    assert.equal(Math.abs(counters.seconds-10)<.04,true);
    assert.equal(Math.abs(counters.cloth-tier.cloth*10)<=1,true);
  }
});
test('Hidden or paused studios stop drawing and resume after input',()=>{
  const {api,context,frames,counters}=fixture();
  api.install();api.syncRendering();
  context.document.hidden=true;api.syncRendering();frames(60,3);
  assert.equal(counters.draw,0);assert.equal(counters.stopped,1);
  context.document.hidden=false;api.syncRendering();context.paused=true;frames(60,2);
  assert.equal(counters.draw,5);assert.equal(counters.started,2);
  api.refreshStudio();frames(60,2);assert.equal(counters.draw,10);
  context.paused=false;frames(60,2);assert.equal(counters.draw,70);
});
test('Only inactive models are released when dropping from high to low',()=>{
  const {context,counters,select}=fixture();
  context.cache.set(0,context.active);
  context.cache.set(1,{meshes:[],dispose(){counters.disposed++}});
  select('high');assert.equal(context.cache.size,2);
  select('low');select('low');
  assert.equal(counters.disposed,1);assert.equal(context.cache.get(0),context.active);
});
test('Repeated switches queue only the latest choice',async()=>{
  const queue=html.slice(html.indexOf('// Bound simultaneous GLB'),html.indexOf('async function loadSingle('));
  const requests=[];let finish;
  const context={models:[{title:'A'},{title:'B'}],disposed:false,scene:{},lastChoice:0,status(){},
    loadSingle(i){requests.push(i);return new Promise(resolve=>{finish=resolve})}};
  runInNewContext(queue+';this.choose=load',context);
  const first=context.choose(0);
  await context.choose(1);await context.choose(0);finish();await first;
  assert.deepEqual(requests,[0]);
  const second=context.choose(0);
  await context.choose(1);await context.choose(1);finish();
  // Cross-realm promises in the VM need a full microtask drain before checking the queue.
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(requests,[0,0,1]);finish();await second;
});
