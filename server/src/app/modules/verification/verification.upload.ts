import multer from "multer";
import path from "path";
import crypto from "crypto";
import { existsSync, mkdirSync } from "fs";
import AppError from "../../global/error";

// Student ID images are sensitive personal data. They live outside the public
// /uploads tree and are only readable through an admin guarded route.
export const EVIDENCE_DIR = path.join(process.cwd(), "private", "verification");

if (!existsSync(EVIDENCE_DIR)) {
  mkdirSync(EVIDENCE_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, EVIDENCE_DIR),
  filename: (_req, file, cb) => {
    const ext = (path.extname(file.originalname) || ".jpg").toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`);
  },
});

export const evidenceUpload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (["image/png", "image/jpeg", "image/webp"].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError(400, "Upload a PNG, JPEG or WebP image of your student ID."));
    }
  },
});
