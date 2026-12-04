import { z } from "zod";

export const advertisingPlacementSchema = z.enum([
  "home_hero",
  "sidebar_left",
  "sidebar_right",
]);

export const campaignTypeSchema = z.enum([
  "promotion",
  "sponsorship",
  "house",
]);

const colorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const advertisingCreativeSchema = z.object({
  id: z.uuid(),
  type: campaignTypeSchema,
  sponsorName: z.string().nullable(),
  eyebrow: z.string().max(40).nullable(),
  heading: z.string().min(1).max(80),
  highlightedHeading: z.string().max(80).nullable(),
  description: z.string().max(300).nullable(),
  imageUrl: z.string().max(2048).nullable(),
  imageAlt: z.string().max(200).nullable(),
  icon: z.string().nullable(),
  accentColor: colorSchema,
  backgroundColor: colorSchema,
  buttonLabel: z.string().max(40).nullable(),
  destinationUrl: z.string().max(2048).nullable(),
  position: z.number().int().nonnegative(),
});

export const advertisingResponseSchema = z.discriminatedUnion("enabled", [
  z.object({
    enabled: z.literal(false),
    items: z.array(z.never()).length(0),
  }),
  z.object({
    enabled: z.literal(true),
    placement: advertisingPlacementSchema,
    autoplay: z.boolean(),
    analyticsEnabled: z.boolean().optional(),
    intervalMs: z.number().int().min(5000).max(30000),
    items: z.array(advertisingCreativeSchema).max(20),
  }),
]);
