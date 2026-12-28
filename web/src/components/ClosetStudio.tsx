import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Sparkles, Shirt, Search, X, Footprints, Watch, Glasses, SlidersHorizontal } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { apiClient } from '../services/api';
import type { ApiSuccessResponseDto, AiOutfitPipelineResultDto } from '../types/api';
import { devicePicks, moodProfile, suggestLooks, type Suggestion } from './moodLooks.mjs';
import './ClosetStudio.css';
import type { ClosetItem } from '../context/ClosetContext';
import { choose, preview, resolveSelection, sampleCloth, type Look, type Slot } from './closetPreview.mjs';

type Props = { closet: readonly ClosetItem[]; onUpload: () => void };
const categories = ['All','Tops','Bottoms','Outerwear','Footwear','Accessories'];
const styleNames:Record<string,string>={Polished:'formal',Bold:'streetwear',Relaxed:'casual',Elegant:'elegant',Minimal:'minimalist',Playful:'casual',Everyday:'casual'};
const validSlots:Slot[]=['top','cut','shoe','eyes','wrist','belt','mode'];

export default function ClosetStudio({closet,onUpload}:Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const channel = useRef<MessagePort|null>(null);
  const [connected,setConnected] = useState(0);
  const [model,setModel] = useState(-2);
  const [looks,setLooks] = useState<Look[]>([{},{}]);
  const [query,setQuery] = useState('');
  const [filter,setFilter] = useState('All');
  const [large,setLarge] = useState(false);
  const {isAuthenticated}=useAuth();
  const [mood,setMood]=useState('');
  const [results,setResults]=useState<Suggestion[]|null>(null);
  const [busy,setBusy]=useState(false);
  const request=useRef<AbortController|null>(null);
  useEffect(()=>{
    const current=request.current;
    if(current?.signal.aborted)setBusy(false);
    return ()=>request.current?.abort();
  },[model,closet]);
  const items = useMemo(()=>{
    const active=closet.filter(x=>!x.isArchived&&!('pendingDelete' in x && x.pendingDelete));
    active.sort((a,b)=>Number(!!b.imageUrl)-Number(!!a.imageUrl)||String(b.createdAt??'').localeCompare(a.createdAt??''));
    return new Map(active.map(x=>[x.id,x] as const));
  },[closet]);
  const filtered=Array.from(items.values()).filter(item=>{
    if(filter!=='All'&&item.category!==filter.toLowerCase())return false;
    return [item.name,item.color,item.subType,item.brand].join(' ').toLowerCase().includes(query.trim().toLowerCase());
  });
  const selected=looks[model]??{};
  const wearing=Object.entries(selected).flatMap(([slot,id])=>{
    const item=items.get(id);
    return item&&preview(item)?.slot===slot?[item]:[];
  });
  function change(next:Look){
    setLooks(old=>old.map((look,i)=>i===model?next:look));
  }
  function connect(){
    setModel(-2);
    channel.current?.close();
    const {port1,port2}=new MessageChannel();
    channel.current=port1;
    port1.onmessage=({data})=>{
      if(channel.current!==port1||!data||![0,1,-1].includes(data.index))return;
      const index=Number(data.index);
      if(data.type==='profile')setModel(index);
      if(data.type==='release'&&index>=0&&validSlots.includes(data.slot)){
        const slot:Slot=data.slot;
        setLooks(old=>old.map((look,i)=>{
          if(i!==index)return look;
          const next={...look};
          delete next[slot];
          if(slot==='mode'){delete next.belt;delete next.top;delete next.cut;delete next.shoe}
          if(['top','cut','shoe'].includes(slot))delete next.mode;
          return next;
        }));
      }
    };
    // The sandbox has an opaque origin. Transfer a private port to this frame only.
    frame.current?.contentWindow?.postMessage({type:'otd:wardrobe:1'},'*',[port2]);
    setConnected(n=>n+1);
  }
  useEffect(()=>()=>{channel.current?.close()},[]);
  const colourSamples=useRef(new WeakMap<ClosetItem,Promise<string|null>>());
  useEffect(()=>{
    let disposed=false;
    const samples=new Map<string,string>();
    const send=()=>{
      if(!disposed)channel.current?.postMessage(looks.map(look=>resolveSelection(look,items,samples)));
    };
    send();
    const ids=new Set(looks.flatMap(look=>Object.values(look)));
    for(const id of ids){
      if(!id)continue;
      const item=items.get(id);
      const url=item?.imageUrl;
      if(!item||preview(item)?.hex||!url||!/^data:image\/(png|jpeg|webp);base64,/i.test(url))continue;
      let sample=colourSamples.current.get(item);
      if(!sample){
        sample=new Promise<string|null>(resolve=>{
          const img=new Image();
          img.decoding='async';
          img.onerror=()=>resolve(null);
          img.onload=()=>{
            try{
              const canvas=document.createElement('canvas');
              canvas.width=canvas.height=64;
              const ctx=canvas.getContext('2d');
              if(!ctx){resolve(null);return}
              ctx.drawImage(img,0,0,64,64);
              resolve(sampleCloth(ctx.getImageData(0,0,64,64).data,64));
            }catch{resolve(null)}
          };
          img.src=url;
        });
        colourSamples.current.set(item,sample);
      }
      void sample.then(hex=>{if(hex&&!disposed){samples.set(id,hex);send()}});
    }
    return ()=>{disposed=true};
  },[looks,items,connected]);
  useEffect(()=>{
    if(!large)return;
    const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setLarge(false)};
    window.addEventListener('keydown',close);
    return ()=>window.removeEventListener('keydown',close);
  },[large]);
  function cancel(){
    request.current?.abort();
    setBusy(false);
  }
  async function suggest(value:string){
    const prompt=value.trim();
    if(!prompt||model<0)return;
    cancel();
    const controller=new AbortController();
    request.current=controller;
    setMood(value);
    setBusy(true);
    setResults(null);
    let remote:AiOutfitPipelineResultDto['outfits']=[];
    if(isAuthenticated){
      try{
        const response=await apiClient.post<ApiSuccessResponseDto<AiOutfitPipelineResultDto>>(
          '/ai/pipeline',{style:styleNames[moodProfile(prompt).label],occasion:prompt},
          {signal:controller.signal,timeoutMs:9500});
        if(Array.isArray(response.data?.outfits))remote=response.data.outfits;
      }catch{
        // The local workspace can contain unsynced IDs or be used offline.
      }
    }
    if(controller.signal.aborted)return;
    let picks=suggestLooks(items,prompt,remote);
    if(picks.length&&!picks.some(p=>p.source==='Stylist')){
      try{
        const localAI=await devicePicks(items,prompt,AbortSignal.any([controller.signal,AbortSignal.timeout(8500)]));
        if(localAI.length)picks=suggestLooks(items,prompt,localAI);
      }catch{
        // Unsupported model, oversized wardrobe, or invalid output: keep local ranks.
      }
    }
    if(controller.signal.aborted)return;
    setBusy(false);
    setResults(picks);
    if(picks.length)change(picks[0].look);
  }
  const ready=model>=0;
  const available=results?.filter(r=>Object.values(r.look).every(id=>items.has(id)));
  return <div className={'fitting-room'+(large?' expanded':'')}>
    <div className="fr-head">
      <h2>Fitting room</h2>
      {!large&&<button onClick={onUpload}>+ Add garment</button>}
      <button onClick={()=>setLarge(!large)}>{large?'Exit full screen':'Expand'}</button>
    </div>
    <div className="fr-layout">
      <div className="fr-preview">
        <iframe ref={frame} onLoad={connect} title="OTD interactive character lobby" src="/otd-lobby.html"
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer"/>
        <div className="fr-worn" aria-label="Currently wearing">
          {wearing.length?<><button onClick={()=>{cancel();change({})}}>Clear all</button>
            {wearing.map(item=><button key={item.id} aria-label={'Remove '+item.name} title={item.name}
              onClick={()=>{cancel();change(choose(selected,preview(item)!.slot,item.id))}}>
              <i style={{background:preview(item)?.hex??'#888'}}/>{item.subType||item.name}<X size={12}/></button>)}</>:
            <span>{model===-2?'Loading model…':model<0?'Choose Arjun or Priya in Edit avatar':'Select pieces to try on · Drag to rotate'}</span>}
        </div>
      </div>
      <div className="fr-panel">
        <div className="fr-ask">
          <div className="fr-title"><Sparkles size={17}/> Mood stylist</div>
          <form onSubmit={e=>{e.preventDefault();void suggest(mood)}}>
            <input aria-label="Your mood or occasion" maxLength={100} placeholder="Feeling confident for a date…" value={mood}
              onChange={e=>{cancel();setMood(e.target.value);setResults(null)}}/>
            <button disabled={!ready||!mood.trim()||busy}>{busy?'Finding…':'Style me'}</button>
          </form>
          {!results&&!busy&&<div className="fr-chips">{['Relaxed','Confident','Date night','Office'].map(m=>
            <button key={m} disabled={!ready} onClick={()=>void suggest(m)}>{m}</button>)}</div>}
          <div aria-live="polite">
            {busy&&<p>Searching your closet…</p>}
            {available&&<>
              <div className="fr-summary">{items.size} pieces checked · {available.some(r=>r.source==='Local')?(available.some(r=>r.source==='Stylist')?'Stylist + local matches':'Local matches'):'Stylist matches'}
                <button aria-label="Close suggestions" onClick={()=>setResults(null)}><X size={16}/></button></div>
              {!available.length&&<p>Add a compatible top and bottom for a look.</p>}
              {available.map(({look,reason,source},index)=>{
                const active=wearing.length===Object.keys(look).length&&validSlots.every(s=>look[s]===selected[s]);
                const pieces=Object.values(look).map(id=>items.get(id)!);
                return <button key={index} className="fr-result" title={pieces.map(x=>x.name).join(' · ')} disabled={!ready} aria-pressed={active} onClick={()=>change(look)}>
                  <span className="fr-palette">{pieces.map(x=><i key={x.id} style={{background:preview(x)?.hex??'#888'}}/>)}</span>
                  <span><b>Look {index+1} · {source==='Local'?reason:'Stylist pick'}</b>
                    <small>{pieces.map(x=>x.subType||x.name).join(' · ')}</small>
                    {source==='Stylist'&&reason&&<small>{reason}</small>}</span>
                  {active?<Check size={16}/>:<b>Try</b>}
                </button>
              })}
            </>}
          </div>
        </div>
        <div className="fr-catalog">
          <div className="fr-title">My closet <small>{items.size}</small>
            <label><Search size={14}/><input type="search" aria-label="Search closet" placeholder="Find a piece" value={query} onChange={e=>setQuery(e.target.value)}/></label>
          </div>
          <div className="fr-chips" aria-label="Clothing sections">{categories.map(c=>
            <button key={c} aria-pressed={filter===c} onClick={()=>setFilter(c)}>{c}</button>)}</div>
          <div className="fr-grid" aria-label="Closet pieces">
            {filtered.map(item=>{
              const p=preview(item);
              const on=!!p&&selected[p.slot]===item.id;
              const Icon=p?.slot==='eyes'?Glasses:p?.slot==='belt'?SlidersHorizontal:item.category==='accessories'?Watch:item.category==='footwear'?Footprints:Shirt;
              return <button key={item.id} disabled={!p||!ready} aria-pressed={on} title={item.name}
                onClick={()=>{cancel();if(p)change(choose(selected,p.slot,item.id))}}>
                <span className="fr-tile" style={{background:p?.hex??'#36443f'}}>
                   {item.category==='bottoms'?<svg width="25" height="29" viewBox="0 0 24 28" stroke="currentColor" fill="none" strokeWidth="1.6"><path d="M5 2h14l2 24h-7l-2-16-2 16H3Z M5 6h14"/></svg>:<Icon size={26}/>}{item.imageUrl&&<img src={item.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.hidden=true}}/>}
                </span>
                <span><b>{item.subType||item.name}</b><small>{item.color}</small>
                  {!p?<small>No 3D style</small>:p.slot==='mode'?<small>Full suit</small>:null}</span>
                {on&&<Check size={14}/>}
              </button>
            })}
          </div>
          {!filtered.length&&<p>{items.size?'No matches in this section.':'Add your first piece to get started.'}</p>}
          <p>3D shapes and colours are approximate. Full suits replace separates and shoes.</p>
        </div>
      </div>
    </div>
  </div>;
}
