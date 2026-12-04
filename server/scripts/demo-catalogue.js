// Dev-only: top up the demo catalogue with locally hosted photos so the UI
// can be reviewed without external image hosts.
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const BASE = "http://localhost:5001/seed-assets/demo";
const img = (n) => `${BASE}/${n}.jpg`;
const daysAgo = (n) => new Date(Date.now() - n * 86400000);

const FOUND = [
  ["Black Samsung Galaxy S23", "Electronics", "phone2", "Central Bus Station, Platform 4", 0, "Screen has a hairline crack in the bottom corner. Found on the bench near the ticket office."],
  ["Blue JanSport backpack", "Bags & Luggage", "backpack1", "Main Library, 2nd floor", 0, "Contains a notebook and a calculator. Left at a reading desk."],
  ["Keyring with 3 keys and a red tag", "Keys", "keys1", "Faculty of Engineering, Block B", 1, "Red plastic tag with initials written in marker."],
  ["Dell Inspiron laptop in sleeve", "Electronics", "laptop1", "Computer Science Lab 3", 2, "Grey sleeve, charger inside the front pocket."],
  ["Sony WH-1000XM4 headphones", "Electronics", "headphones1", "Sports Pavilion", 3, "Black over-ear headphones, no case."],
  ["UZ student ID card", "Documents & Cards", "idcard1", "Great Hall entrance", 4, "Found after the morning lecture. Name is visible on the card."],
  ["Casio analogue watch", "Jewelry & Watches", "watch1", "Cafeteria, near the till", 5, "Leather strap, silver face. Stopped at 10 past 9."],
  ["Prescribed textbook, Engineering Maths", "Books & Stationery", "book1", "Lecture Theatre 1", 6, "Name written inside the front cover."],
  ["Reading glasses in a brown case", "Others", "glasses1", "Agriculture Faculty corridor", 7, "Thin gold frame, hard case included."],
];

const LOST = [
  ["Brown leather wallet", "Bags & Luggage", "wallet1", "Green Park, near the north gate", 0, "Contains a bank card and a bus ticket. Reward offered."],
  ["Navy hoodie with faculty crest", "Clothing", "jacket1", "Sports Pavilion changing rooms", 1, "Left after Wednesday training."],
  ["Apple iPhone 13, white", "Electronics", "phone1", "Shuttle terminus", 2, "Cracked screen protector, blue silicone case."],
  ["Clutch of keys with a bottle opener", "Keys", "keys1", "Main Library entrance", 3, "Four keys on a black carabiner."],
  ["Student ID and bank card", "Documents & Cards", "idcard1", "Cafeteria queue", 4, "Both cards in a clear plastic sleeve."],
];

async function main() {
  const demo = await prisma.user.findFirst({ where: { username: "demo" } });
  if (!demo) throw new Error("demo user missing — run npm run seed first");
  const cats = await prisma.itemCategory.findMany();
  const catId = (name) => cats.find((c) => c.name === name)?.id ?? cats[0].id;

  let added = 0;
  let skipped = 0;

  for (const [name, cat, file, location, age, description] of FOUND) {
    const exists = await prisma.foundItem.findFirst({ where: { foundItemName: name } });
    if (exists) {
      await prisma.foundItem.update({
        where: { id: exists.id },
        data: { img: img(file) },
      });
      skipped++;
      continue;
    }
    await prisma.foundItem.create({
      data: {
        userId: demo.id,
        foundItemName: name,
        categoryId: catId(cat),
        img: img(file),
        description,
        location,
        date: daysAgo(age),
        phone: "",
      },
    });
    added++;
  }

  for (const [name, cat, file, location, age, description] of LOST) {
    const exists = await prisma.lostItem.findFirst({ where: { lostItemName: name } });
    if (exists) {
      await prisma.lostItem.update({
        where: { id: exists.id },
        data: { img: img(file) },
      });
      skipped++;
      continue;
    }
    await prisma.lostItem.create({
      data: {
        userId: demo.id,
        lostItemName: name,
        categoryId: catId(cat),
        img: img(file),
        description,
        location,
        date: daysAgo(age),
      },
    });
    added++;
  }

  // Repoint the original seeded items at local photos too.
  await prisma.foundItem.updateMany({ where: { foundItemName: "Black Samsung Galaxy S23" }, data: { img: img("phone2") } });
  await prisma.foundItem.updateMany({ where: { foundItemName: { contains: "JanSport" } }, data: { img: img("backpack1") } });
  await prisma.foundItem.updateMany({ where: { foundItemName: { contains: "Keyring" } }, data: { img: img("keys1") } });
  await prisma.lostItem.updateMany({ where: { lostItemName: { contains: "leather wallet" } }, data: { img: img("wallet1") } });
  await prisma.lostItem.updateMany({ where: { lostItemName: { contains: "Sony" } }, data: { img: img("headphones1") } });

  const found = await prisma.foundItem.count();
  const lost = await prisma.lostItem.count();
  console.log({ added, skipped, found, lost });
}

main().finally(() => prisma.$disconnect());
