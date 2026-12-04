import { LostItem, Prisma } from "@prisma/client";
import { JwtPayload } from "jsonwebtoken";
import prisma from "../../config/prisma";

const toggleFoundStatus = async (id: string) => {
  // First get the current item to check its status
  const currentItem = await prisma.lostItem.findUnique({
    where: { id },
    select: { isFound: true },
  });

  if (!currentItem) {
    throw new Error("Item not found");
  }

  // Toggle the found status
  const result = await prisma.lostItem.update({
    where: {
      id,
    },
    data: {
      isFound: !currentItem.isFound,
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      category: true,
    },
  });
  return result;
};

const createLostItem = async (userId: string, item: LostItem) => {
  const result = await prisma.lostItem.create({
    data: {
      lostItemName: item.lostItemName,
      description: item.description,
      categoryId: item.categoryId,
      img: item.img,
      location: item.location,
      date: item.date,
      phone: (item.phone ?? "").replace(/[^\d+]/g, "").slice(0, 20),
      userId,
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      category: true,
    },
  });
  return result;
};

const getLostItem = async (data: any = {}) => {
  const {
    searchTerm,
    page = 1,
    limit = 12,
    sortBy = "date",
    sortOrder = "desc",
    lostItemName,
  } = data;

  const whereConditions: Prisma.LostItemWhereInput = { isDeleted: false };

  if (lostItemName) {
    whereConditions.lostItemName = {
      contains: lostItemName,
      mode: "insensitive",
    };
  }
  if (searchTerm) {
    whereConditions.OR = [
      { lostItemName: { contains: searchTerm, mode: "insensitive" } },
      { location: { contains: searchTerm, mode: "insensitive" } },
      { description: { contains: searchTerm, mode: "insensitive" } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.lostItem.findMany({
      where: whereConditions,
      orderBy: { [sortBy]: sortOrder },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
      include: {
        user: {
          select: {
            id: true,
            username: true,
            userImg: true,
            phone: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        category: true,
      },
    }),
    prisma.lostItem.count({ where: whereConditions }),
  ]);

  return { items, total };
};

// get single lost item
const getSingleLostItem = async (singleId: string) => {
  const result = await prisma.lostItem.findFirst({
    where: {
      id: singleId,
      isDeleted: false, // Only get non-deleted items
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          userImg: true,
          phone: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      category: true,
    },
  });
  return result;
};
// get my lost item
const getMyLostItem = async (user: JwtPayload) => {
  const result = await prisma.lostItem.findMany({
    where: {
      userId: user.id,
      isDeleted: false,
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          userImg: true,
          phone: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      category: true,
    },
  });
  return result;
};

const editMyLostItem = async (data: any, user?: JwtPayload) => {
  const updateData: any = {};

  if (data?.lostItemName) {
    updateData.lostItemName = data.lostItemName;
  }
  if (data?.location) {
    updateData.location = data.location;
  }
  if (data?.date) {
    updateData.date = data.date;
  }
  if (data?.description) {
    updateData.description = data.description;
  }
  if (data?.categoryId) {
    updateData.categoryId = data.categoryId;
  }
  if (data?.img) {
    updateData.img = data.img;
  }
  if (typeof data?.phone === "string") {
    updateData.phone = data.phone.replace(/[^\d+]/g, "").slice(0, 20);
  }

  // If user is provided, ensure they can only edit their own items
  const whereClause: any = { id: data.id };
  if (user) {
    whereClause.userId = user.id;
  }

  const result = await prisma.lostItem.update({
    where: whereClause,
    data: updateData,
    include: {
      user: {
        select: {
          id: true,
          username: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      category: true,
    },
  });
  return result;
};
const deleteMyLostItem = async (id: string) => {
  const result = await prisma.lostItem.update({
    where: {
      id,
    },
    data: {
      isDeleted: true,
      deletedAt: new Date(),
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      category: true,
    },
  });
  return result;
};
export const lostTItemServices = {
  toggleFoundStatus,
  createLostItem,
  getLostItem,
  getSingleLostItem,
  getMyLostItem,
  editMyLostItem,
  deleteMyLostItem,
};
