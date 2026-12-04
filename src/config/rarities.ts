export const RARITIES = {
  common: {label:'Common',color:'#9CA3AF',order:1},
  uncommon: {label:'Uncommon',color:'#4ADE80',order:2},
  rare: {label:'Rare',color:'#60A5FA',order:3},
  epic: {label:'Epic',color:'#C084FC',order:4},
  legendary: {label:'Legendary',color:'#FBBF24',order:5},
  mythic: {label:'Mythic',color:'#FB923C',order:6},
  exclusive: {label:'Exclusive',color:'#F472B6',order:7},
  unobtainable: {label:'Unobtainable',color:'#F87171',order:8},
} as const;
export type Rarity = keyof typeof RARITIES;
export const RARITY_ORDER = Object.keys(RARITIES) as Rarity[];
export function isRarity(value: unknown): value is Rarity {
 return typeof value==='string' && Object.prototype.hasOwnProperty.call(RARITIES,value);
}
export function getRarity(value: unknown){return RARITIES[isRarity(value)?value:'common'];}
