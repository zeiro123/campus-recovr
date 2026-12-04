import { Prisma } from "@prisma/client";
import prisma from "../../config/prisma";

const sellerSelect = {
  id: true,
  username: true,
  name: true,
  userImg: true,
  createdAt: true,
  verification: { select: { status: true, programme: true } },
};

export type CreateListingInput = {
  title: string;
  description?: string;
  price: number;
  categoryId: string;
  condition?: "NEW" | "LIKE_NEW" | "GOOD" | "FAIR";
  img?: string;
  location?: string;
  currency?: string;
};

const toCents = (price: number) => Math.max(0, Math.round(Number(price) * 100));

const createListing = async (sellerId: string, input: CreateListingInput) => {
  return prisma.listing.create({
    data: {
      sellerId,
      title: input.title.trim(),
      description: (input.description || "").trim(),
      priceCents: toCents(input.price),
      currency: input.currency || "USD",
      condition: input.condition || "GOOD",
      categoryId: input.categoryId,
      img: input.img || "",
      location: (input.location || "").trim(),
    },
    include: { category: true, seller: { select: sellerSelect } },
  });
};

const getListings = async (query: any = {}) => {
  const {
    searchTerm,
    categoryId,
    condition,
    maxPrice,
    page = 1,
    limit = 12,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = query;

  const where: Prisma.ListingWhereInput = {
    isDeleted: false,
    status: { in: ["ACTIVE", "RESERVED"] },
  };

  if (categoryId) where.categoryId = categoryId;
  if (condition) where.condition = condition as never;
  if (maxPrice) where.priceCents = { lte: toCents(Number(maxPrice)) };
  if (searchTerm) {
    where.OR = [
      { title: { contains: searchTerm, mode: "insensitive" } },
      { description: { contains: searchTerm, mode: "insensitive" } },
      { location: { contains: searchTerm, mode: "insensitive" } },
    ];
  }

  const allowedSort = ["createdAt", "priceCents", "title"];
  const orderField = allowedSort.includes(sortBy) ? sortBy : "createdAt";

  const [items, total] = await Promise.all([
    prisma.listing.findMany({
      where,
      orderBy: { [orderField]: sortOrder === "asc" ? "asc" : "desc" },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
      include: { category: true, seller: { select: sellerSelect } },
    }),
    prisma.listing.count({ where }),
  ]);

  return { items, total };
};

const getSingle = async (id: string) => {
  const listing = await prisma.listing.findFirst({
    where: { id, isDeleted: false },
    include: { category: true, seller: { select: sellerSelect } },
  });
  if (!listing) throw new Error("Listing not found.");
  await prisma.listing.update({
    where: { id },
    data: { views: { increment: 1 } },
  });
  return listing;
};

const getMyListings = async (sellerId: string) =>
  prisma.listing.findMany({
    where: { sellerId, isDeleted: false },
    orderBy: { createdAt: "desc" },
    include: { category: true },
  });

const updateListing = async (
  id: string,
  userId: string,
  input: Partial<CreateListingInput>
) => {
  const existing = await prisma.listing.findUnique({ where: { id } });
  if (!existing || existing.isDeleted) throw new Error("Listing not found.");
  if (existing.sellerId !== userId) {
    throw new Error("You can only edit your own listing.");
  }

  return prisma.listing.update({
    where: { id },
    data: {
      ...(input.title ? { title: input.title.trim() } : {}),
      ...(input.description !== undefined
        ? { description: input.description.trim() }
        : {}),
      ...(input.price !== undefined ? { priceCents: toCents(input.price) } : {}),
      ...(input.categoryId ? { categoryId: input.categoryId } : {}),
      ...(input.condition ? { condition: input.condition } : {}),
      ...(input.img !== undefined ? { img: input.img } : {}),
      ...(input.location !== undefined
        ? { location: input.location.trim() }
        : {}),
    },
    include: { category: true },
  });
};

const setStatus = async (
  id: string,
  userId: string,
  status: "ACTIVE" | "RESERVED" | "SOLD" | "WITHDRAWN"
) => {
  const existing = await prisma.listing.findUnique({ where: { id } });
  if (!existing || existing.isDeleted) throw new Error("Listing not found.");
  if (existing.sellerId !== userId) {
    throw new Error("You can only change your own listing.");
  }
  return prisma.listing.update({ where: { id }, data: { status } });
};

const remove = async (id: string, userId: string) => {
  const existing = await prisma.listing.findUnique({ where: { id } });
  if (!existing || existing.isDeleted) throw new Error("Listing not found.");
  if (existing.sellerId !== userId) {
    throw new Error("You can only remove your own listing.");
  }
  return prisma.listing.update({
    where: { id },
    data: { isDeleted: true, status: "WITHDRAWN" },
  });
};

export const marketplaceService = {
  createListing,
  getListings,
  getSingle,
  getMyListings,
  updateListing,
  setStatus,
  remove,
};
