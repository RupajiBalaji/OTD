// One-way translation from a closet record to a renderer-safe, non-identifying preset.
const palette = {
  navy:'#1b2949', midnight:'#17213b', indigo:'#26365e', denim:'#355378',
  charcoal:'#414349', slate:'#535d68', black:'#242429', noir:'#242429',
  ivory:'#f5efdd', cream:'#f6ead4', white:'#fafafa', sand:'#cfb997', beige:'#d7c3a5',
  oatmeal:'#d9ccb2', caramel:'#ae7345', oat:'#cdbb9f', khaki:'#a39569', camel:'#b2875c', tan:'#bb926b', tobacco:'#905738',
  burgundy:'#702035', wine:'#76233e', maroon:'#731c33', oxblood:'#682425',
  rose:'#c47e85', blush:'#edc1bc', pink:'#eb96b3', red:'#b73032', rust:'#a74627',
  orange:'#d97433', mustard:'#cf9f31', yellow:'#eec64c', gold:'#d6a350',
  sage:'#95a58c', olive:'#676d39', green:'#346a50', mint:'#9cd1b6', teal:'#207476',
  cyan:'#46b8c8', sky:'#9ccbe4', blue:'#456fa9', lavender:'#b7a2d4',
  purple:'#735093', violet:'#8057ac', silver:'#b8c1ce', grey:'#88898e', gray:'#88898e',
  brown:'#71422d', coffee:'#603923', chocolate:'#542e22', espresso:'#472e24',
};
export function colour(value) {
  const text = String(value ?? '').trim().toLowerCase();
  if (/^#[\da-f]{6}$/.test(text)) return text;
  if (/^#[\da-f]{3}$/.test(text)) return '#' + [...text.slice(1)].map(c=>c+c).join('');
  const words=text.split(/[^a-z]+/);
  return Object.entries(palette).find(([name])=>words.includes(name))?.[1] ?? null;
}
export function preview(item) {
  if (!item || item.isArchived || item.pendingDelete) return null;
  const text = (item.subType+' '+item.name).toLowerCase();
  const match=(slot,style,label)=>({slot,style,label,hex:colour(item.color)});
  switch(item.category) {
    case 'tops':
      if (/\b(dress|gown|saree|jumpsuit)\b/.test(text) && !/dress shirt/.test(text)) return null;
      return /\b(tee|t[\s-]?shirt|crewneck|short sleeve|tank)\b/.test(text)
        ? match('top','tee','Tee') : match('top','shirt','Shirt');
    case 'bottoms':
      if (/\b(skirt|shorts|skort|sarong)s?\b/.test(text)) return null;
      if (/wide|baggy|palazzo|relaxed|loose/.test(text+' '+String(item.fit ?? '').toLowerCase())) return match('cut','wide','Wide trousers');
      return /slim|skinny|taper/.test(text+' '+String(item.fit ?? '').toLowerCase())
        ? match('cut','taper','Tapered trousers') : match('cut','straight','Straight trousers');
    case 'footwear':
      if (/sneaker|trainer|chunky|platform/.test(text)) return match('shoe','platform','Chunky shoe');
      return /loafer|oxford|formal|derby/.test(text) ? match('shoe','oxblood','Dress shoe') : match('shoe','classic','Classic shoe');
    case 'outerwear': return /blazer|suit|jacket/.test(text) ? match('mode','formal','Full suit preset') : null;
    case 'accessories':
      if (/\bbelt\b/.test(text)) return match('belt','belt','Belt');
      if (/sunglass|shade/.test(text)) return match('eyes','shade','Shades');
      if (/eyewear|glasses|spectacle/.test(text)) return match('eyes','wire','Wire frames');
      if (/bracelet|bangle|stack/.test(text)) return match('wrist','stack','Bracelet');
      if (/watch|wrist|cuff/.test(text)) return match('wrist','cuff','Wrist cuff');
  }
  return null;
}
// Only numeric pixel summaries leave the local canvas. Ignore edge/background pixels.
export function sampleCloth(pixels,size) {
  const bins=new Map();
  const a=Math.floor(size*.28),b=Math.ceil(size*.72);
  for(let y=a;y<b;y++)for(let x=a;x<b;x++){
    const i=(y*size+x)*4;
    if(pixels[i+3]<180)continue;
    const r=pixels[i],g=pixels[i+1],blue=pixels[i+2];
    const key=(r>>5)*64+(g>>5)*8+(blue>>5);
    const bin=bins.get(key)||[0,0,0,0];
    bin[0]+=r;bin[1]+=g;bin[2]+=blue;bin[3]++;
    bins.set(key,bin);
  }
  const best=[...bins.values()].sort((a,b)=>b[3]-a[3])[0];
  if(!best||best[3]<(b-a)**2*.08)return null;
  return '#'+best.slice(0,3).map(v=>Math.round(v/best[3]).toString(16).padStart(2,'0')).join('');
}

function clothDetails(item){
  const details={};
  const pattern=String(item.pattern||item.name||'').toLowerCase();
  const type=String(item.subType||'')+' '+String(item.name||'');
  if(/plaid|gingham|tartan|check/.test(pattern))details.print='check';
  else if(/stripe|striped/.test(pattern))details.print=/horizontal|breton/.test(pattern)?'horizontal':'stripe';
  else if(/polka|dotted/.test(pattern))details.print='dot';
  if(/denim|jeans|corduroy|leather|tweed/i.test(type))details.fabric='heavy';
  else if(/silk|chiffon|linen|flowy|satin/i.test(type))details.fabric='light';
  const accent=colour(item.secondaryColor);
  if(details.print&&accent)details.accent=accent;
  return details;
}
export function resolveSelection(ids,items,samples) {
  const result={};
  for (const [slot,id] of Object.entries(ids)) {
    const item=items.get(id),match=preview(item);
    if(match?.slot!==slot)continue;
    const details=slot==='top'||slot==='cut'?clothDetails(item):{};
    result[slot]={style:match.style,hex:match.hex??samples?.get(id)??null,...details};
  }
  return result;
}
export function choose(ids,slot,id) {
  const next={...ids};
  if(next[slot]===id)delete next[slot];
  else {
    if(slot==='belt')delete next.mode;
    if(slot==='mode'){delete next.belt;delete next.top;delete next.cut;delete next.shoe}
    if(['top','cut','shoe'].includes(slot))delete next.mode;
    next[slot]=id;
  }
  return next;
}
