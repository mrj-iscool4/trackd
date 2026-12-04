import {z} from 'zod';
import {isRarity} from '@/config/rarities';
export const kinds = ['banner','frame','badge','theme'] as const;
export const designations = ['tester','safeguarding','legal','founding_developer','community_partner'] as const;
export const appointmentNames: Record<(typeof designations)[number],string> = {
 tester:'Official Tester',safeguarding:'Safeguarding Officer',legal:'Legal Team',founding_developer:'Founding Developer',community_partner:'Community Partner',
};
export const itemSchema=z.object({id:z.string(),kind:z.enum(kinds),name:z.string(),rarity:z.custom<import('@/config/rarities').Rarity>(isRarity),color:z.string().regex(/^#[0-9a-f]{6}$/i),equipped:z.boolean()});
export const inventorySchema=z.array(itemSchema);
export const profileSchema=z.object({items:inventorySchema,appointments:z.array(z.enum(designations))});
export type Cosmetic=z.infer<typeof itemSchema>;
export type ProfileCosmetics=z.infer<typeof profileSchema>;
export type CosmeticKind=Cosmetic['kind'];
