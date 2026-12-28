import { test } from 'node:test';
import assert from 'node:assert/strict';
import { suggestLooks,devicePicks } from '../src/components/moodLooks.mjs';

const items=new Map([
  ['tee','tops',1],['oxford shirt','tops',4],['linen shirt','tops',2],
  ['jeans','bottoms',1],['tailored trousers','bottoms',4],
  ['sneakers','footwear',1],['oxford','footwear',4],
  ['watch','accessories',4],['belt','accessories',4],
  ['skirt','bottoms',1],['deleted','tops',1],['archived','tops',1]
].map(([id,category,formality])=>[id,{id,name:id,category,formality,pendingDelete:id==='deleted',isArchived:id==='archived'}]));

test('Mood changes the first preview and results stay wearable and distinct',()=>{
  const casual=suggestLooks(items,'feeling relaxed');
  const work=suggestLooks(items,'office meeting');
  assert.equal(casual.length,3);
  assert.equal(new Set(casual.map(x=>x.look.top+' '+x.look.cut)).size,3);
  assert.deepEqual(casual[0].look,{top:'tee',cut:'jeans',shoe:'sneakers'});
  assert.deepEqual(work[0].look,{top:'oxford shirt',cut:'tailored trousers',shoe:'oxford',belt:'belt',wrist:'watch'});
  assert.equal(suggestLooks(new Map(),'date').length,0);
});
test('Invalid AI IDs, duplicate slots and missing garments never enter the preview',()=>{
  const picks=suggestLooks(items,'relaxed',[
    ...['missing','archived','deleted','skirt','watch','linen shirt'].map(id=>({itemIds:[id,'jeans','sneakers']})),
    {itemIds:['tee','linen shirt','jeans','sneakers']}
  ]);
  assert.equal(picks.filter(p=>p.source==='Stylist').length,1);
  assert.equal(picks[0].look.top,'linen shirt');
});
test('Device AI row references are mapped only to eligible closet IDs',async t=>{
  const old=globalThis.LanguageModel;
  t.after(()=>{globalThis.LanguageModel=old});
  let destroyed=false;
  globalThis.LanguageModel={availability:async()=>'available',create:async()=>({
    prompt:async query=>{assert.doesNotMatch(query,/deleted|archived|skirt/);return '[[0,3,5]]'},
    destroy(){destroyed=true}
  })};
  const result=await devicePicks(items,'chill',new AbortController().signal);
  assert.deepEqual(result[0].itemIds,['tee','jeans','sneakers']);
  assert.ok(destroyed);
});
test('A generic formal result cannot displace the best relaxed outfit',()=>{
  const picks=suggestLooks(items,'relaxed',[{itemIds:['oxford shirt','tailored trousers','oxford']}]);
  assert.equal(picks[0].look.top,'tee');
});
