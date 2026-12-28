import type { ClosetItem } from '../context/ClosetContext';
import type { Look } from './closetPreview.mjs';
import type { OutfitRecommendationItemDto } from '../types/api/outfit.dto';
export type Suggestion={look:Look;source:string;reason:string};
export function moodProfile(prompt:string):{tier:number;label:string;pattern:RegExp};
export function suggestLooks(items:Map<string,ClosetItem>,prompt:string,remote?:OutfitRecommendationItemDto[]):Suggestion[];
export function devicePicks(items:Map<string,ClosetItem>,prompt:string,signal:AbortSignal):Promise<OutfitRecommendationItemDto[]>;
