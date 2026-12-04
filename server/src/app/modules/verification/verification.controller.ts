import { Request, Response } from "express";
import path from "path";
import fs from "fs";
import { StatusCodes } from "http-status-codes";
import sendResponse from "../../global/response";
import { verificationService } from "./verification.service";
import { EVIDENCE_DIR } from "./verification.upload";

const submit = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return sendResponse(res, {
        statusCode: StatusCodes.BAD_REQUEST,
        success: false,
        message: "Attach a photo of your student ID.",
        data: null,
      });
    }

    const result = await verificationService.submit(
      req.user!.id,
      req.body,
      req.file.filename
    );

    sendResponse(res, {
      statusCode: StatusCodes.CREATED,
      success: true,
      message: "Submitted. We will review your student ID shortly.",
      data: {
        id: result.id,
        status: result.status,
        regNumberMasked: result.regNumberMasked,
      },
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: error?.message,
      data: null,
    });
  }
};

const getMine = async (req: Request, res: Response) => {
  try {
    const result = await verificationService.getMine(req.user!.id);
    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Verification status retrieved",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: error?.message,
      data: null,
    });
  }
};

const adminList = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== "ADMIN") {
      return sendResponse(res, {
        statusCode: StatusCodes.FORBIDDEN,
        success: false,
        message: "Admins only.",
        data: null,
      });
    }
    const rows = await verificationService.listForAdmin(
      (req.query.status as string) || undefined
    );
    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Verification queue retrieved",
      data: rows,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: error?.message,
      data: null,
    });
  }
};

const review = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== "ADMIN") {
      return sendResponse(res, {
        statusCode: StatusCodes.FORBIDDEN,
        success: false,
        message: "Admins only.",
        data: null,
      });
    }
    const approve = req.params.action === "approve";
    const result = await verificationService.review(
      req.params.id,
      req.user.id,
      approve,
      req.body?.reason
    );
    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: approve ? "Student verified" : "Request rejected",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      success: false,
      message: error?.message,
      data: null,
    });
  }
};

// Streams the stored ID photo to an admin only. Never a public URL.
const evidence = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== "ADMIN") {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: "Admins only.",
      });
    }
    const file = await verificationService.getEvidence(req.params.id);
    if (!file) return res.status(StatusCodes.NOT_FOUND).end();

    const full = path.join(EVIDENCE_DIR, path.basename(file));
    if (!fs.existsSync(full)) return res.status(StatusCodes.NOT_FOUND).end();

    res.setHeader("Cache-Control", "private, no-store");
    return res.sendFile(full);
  } catch {
    return res.status(StatusCodes.BAD_REQUEST).end();
  }
};

export const verificationController = {
  submit,
  getMine,
  adminList,
  review,
  evidence,
};
