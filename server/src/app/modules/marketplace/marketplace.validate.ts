import { z } from "zod";

const createListingSchema = z.object({
  body: z.object({
    title: z.string().min(3, "Give the item a title.").max(120),
    description: z.string().max(2000).optional(),
    price: z.coerce.number().min(0, "Price cannot be negative.").max(100000),
    categoryId: z.string().min(1, "Pick a category."),
    condition: z.enum(["NEW", "LIKE_NEW", "GOOD", "FAIR"]).optional(),
    img: z.string().max(500).optional(),
    location: z.string().max(160).optional(),
  }),
});

const updateListingSchema = z.object({
  body: createListingSchema.shape.body.partial(),
});

const statusSchema = z.object({
  body: z.object({
    status: z.enum(["ACTIVE", "RESERVED", "SOLD", "WITHDRAWN"]),
  }),
});

export const MarketplaceSchema = {
  createListingSchema,
  updateListingSchema,
  statusSchema,
};
