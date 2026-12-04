// Dev-only: a few marketplace listings so the UI can be reviewed with data.
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const BASE = "http://localhost:5001/seed-assets/demo";

const LISTINGS = [
  {
    title: "Engineering Mathematics textbook",
    description:
      "Third edition. No highlights, a few pencil notes in chapter 4. Covers the whole first semester syllabus.",
    priceCents: 1850,
    condition: "GOOD",
    category: "Books & Stationery",
    img: "book1.jpg",
    location: "Main Library",
  },
  {
    title: "Casio FX 991 calculator",
    description:
      "Fully working, solar and battery. Comes with the slide cover. Selling because I upgraded to a graphing model.",
    priceCents: 2500,
    condition: "LIKE_NEW",
    category: "Electronics",
    img: "watch1.jpg",
    location: "Computer Science Lab 3",
  },
  {
    title: "Dell laptop sleeve, 15 inch",
    description: "Padded sleeve with a front pocket for a charger. Zip is smooth.",
    priceCents: 800,
    condition: "GOOD",
    category: "Bags & Luggage",
    img: "laptop1.jpg",
    location: "Faculty of Engineering",
  },
  {
    title: "Over ear headphones",
    description:
      "Noise cancelling, about a year old. Ear pads still firm. Charging cable included.",
    priceCents: 4500,
    condition: "GOOD",
    category: "Electronics",
    img: "headphones1.jpg",
    location: "Sports Pavilion",
  },
  {
    title: "Navy hoodie, size M",
    description: "Worn a handful of times, no marks. Faculty crest on the chest.",
    priceCents: 1200,
    condition: "LIKE_NEW",
    category: "Clothing",
    img: "jacket1.jpg",
    location: "Great Hall",
  },
  {
    title: "Reading glasses, gold frame",
    description: "Thin frame, plus 1.5 strength. Hard case included.",
    priceCents: 600,
    condition: "FAIR",
    category: "Others",
    img: "glasses1.jpg",
    location: "Agriculture Faculty",
  },
];

async function main() {
  const demo = await prisma.user.findFirst({ where: { username: "demo" } });
  if (!demo) throw new Error("demo user missing");

  const cats = await prisma.itemCategory.findMany();
  const catId = (name) => cats.find((c) => c.name === name)?.id ?? cats[0].id;

  let added = 0;
  for (const item of LISTINGS) {
    const exists = await prisma.listing.findFirst({
      where: { title: item.title },
    });
    if (exists) {
      await prisma.listing.update({
        where: { id: exists.id },
        data: { status: "ACTIVE", isDeleted: false, img: `${BASE}/${item.img}` },
      });
      continue;
    }
    await prisma.listing.create({
      data: {
        sellerId: demo.id,
        title: item.title,
        description: item.description,
        priceCents: item.priceCents,
        condition: item.condition,
        categoryId: catId(item.category),
        img: `${BASE}/${item.img}`,
        location: item.location,
      },
    });
    added++;
  }

  const total = await prisma.listing.count({ where: { isDeleted: false } });
  console.log({ added, total });
}

main().finally(() => prisma.$disconnect());
