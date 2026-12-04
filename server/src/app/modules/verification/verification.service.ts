import crypto from "crypto";
import prisma from "../../config/prisma";

const SALT = process.env.VERIFICATION_SALT || "campuslost-dev-salt";

const normalizeRegNumber = (value: string) =>
  value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();

// Registration numbers are guessable, so the stored value is an HMAC rather
// than a plain hash: the unique index still works, but the table leaks nothing.
const hashRegNumber = (value: string) =>
  crypto.createHmac("sha256", SALT).update(normalizeRegNumber(value)).digest("hex");

const maskRegNumber = (value: string) => {
  const clean = normalizeRegNumber(value);
  if (clean.length <= 3) return "•".repeat(clean.length);
  return `${clean.slice(0, 1)}${"•".repeat(clean.length - 3)}${clean.slice(-2)}`;
};

export type SubmitVerificationInput = {
  regNumber: string;
  fullName: string;
  programme?: string;
};

const submit = async (
  userId: string,
  input: SubmitVerificationInput,
  evidencePath: string
) => {
  const regNumberHash = hashRegNumber(input.regNumber);

  const taken = await prisma.verification.findUnique({
    where: { regNumberHash },
    select: { userId: true, status: true },
  });

  if (taken && taken.userId !== userId) {
    throw new Error(
      "That registration number is already linked to another account."
    );
  }

  const existing = await prisma.verification.findUnique({ where: { userId } });

  if (existing?.status === "VERIFIED") {
    throw new Error("Your account is already verified.");
  }

  const data = {
    regNumberHash,
    regNumberMasked: maskRegNumber(input.regNumber),
    fullName: input.fullName.trim(),
    programme: (input.programme || "").trim(),
    evidencePath,
    status: "PENDING" as const,
    method: "ID_CARD" as const,
    rejectionReason: null,
    reviewedBy: null,
    reviewedAt: null,
  };

  return prisma.verification.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });
};

const getMine = async (userId: string) =>
  prisma.verification.findUnique({
    where: { userId },
    select: {
      id: true,
      status: true,
      method: true,
      regNumberMasked: true,
      fullName: true,
      programme: true,
      rejectionReason: true,
      createdAt: true,
      reviewedAt: true,
    },
  });

const listForAdmin = async (status?: string) => {
  const rows = await prisma.verification.findMany({
    where: status ? { status: status as never } : undefined,
    orderBy: [{ status: "asc" }, { createdAt: "asc" }],
    include: {
      user: {
        select: { id: true, username: true, email: true, role: true },
      },
    },
  });
  return rows;
};

const review = async (
  id: string,
  adminId: string,
  approve: boolean,
  reason?: string
) => {
  const row = await prisma.verification.findUnique({ where: { id } });
  if (!row) throw new Error("Verification request not found.");
  if (row.status === "VERIFIED" && approve) {
    throw new Error("This student is already verified.");
  }

  return prisma.verification.update({
    where: { id },
    data: approve
      ? {
          status: "VERIFIED",
          reviewedBy: adminId,
          reviewedAt: new Date(),
          rejectionReason: null,
        }
      : {
          status: "REJECTED",
          reviewedBy: adminId,
          reviewedAt: new Date(),
          rejectionReason: (reason || "The submitted details could not be confirmed.").slice(0, 300),
        },
  });
};

const getEvidence = async (id: string) => {
  const row = await prisma.verification.findUnique({
    where: { id },
    select: { evidencePath: true },
  });
  return row?.evidencePath || "";
};

// True when the user has an approved verification row.
const isVerified = async (userId: string) => {
  const row = await prisma.verification.findUnique({
    where: { userId },
    select: { status: true },
  });
  return row?.status === "VERIFIED";
};

export const verificationService = {
  submit,
  getMine,
  listForAdmin,
  review,
  getEvidence,
  isVerified,
  hashRegNumber,
  normalizeRegNumber,
};
