import type {ClosetItem} from '../context/ClosetContext';
export type Slot='top'|'cut'|'shoe'|'wrist'|'belt'|'eyes'|'mode';
export type Look=Partial<Record<Slot,string>>;
export function colour(value:string):string|null;
export function preview(item:ClosetItem|undefined):{slot:Slot;style:string;hex:string|null;label:string}|null;
export function sampleCloth(pixels:Uint8ClampedArray,size:number):string|null;
export function resolveSelection(ids:Look,items:Map<string,ClosetItem>,samples?:Map<string,string>):Partial<Record<Slot,{style:string;hex:string|null;fabric?:string;print?:string;accent?:string}>>;
export function choose(ids:Look,slot:Slot,id:string):Look;
