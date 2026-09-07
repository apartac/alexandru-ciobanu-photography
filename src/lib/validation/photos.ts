import { z } from "zod";
import { PHOTO_SLOTS } from "@/lib/db/models";

export const PhotoSlotSchema = z.enum(PHOTO_SLOTS);

export const AddSlotPhotosSchema = z.object({
  slot: PhotoSlotSchema,
});

export const ReorderSlotPhotosSchema = z.object({
  slot: PhotoSlotSchema,
  orderedIds: z.array(z.string().trim().min(1)).min(1),
});
