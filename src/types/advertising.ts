import type { z } from "zod";
import type {
  advertisingPlacementSchema,
  campaignTypeSchema,
  advertisingCreativeSchema,
  advertisingResponseSchema,
} from "@/lib/advertising/validation";

export type AdvertisingPlacement = z.infer<typeof advertisingPlacementSchema>;
export type CampaignType = z.infer<typeof campaignTypeSchema>;
export type AdvertisingCreative = z.infer<typeof advertisingCreativeSchema>;
export type AdvertisingResponse = z.infer<typeof advertisingResponseSchema>;
