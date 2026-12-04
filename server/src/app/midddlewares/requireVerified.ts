import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { verificationService } from "../modules/verification/verification.service";

// Gate for anything that requires a verified student (selling, claiming).
// Anonymous browsing stays open.
const requireVerified = () => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const ok = await verificationService.isVerified(req.user!.id);
      if (!ok) {
        return res.status(StatusCodes.FORBIDDEN).json({
          success: false,
          statusCode: StatusCodes.FORBIDDEN,
          code: "VERIFICATION_REQUIRED",
          message: "Verify your student ID to continue.",
          data: null,
        });
      }
      return next();
    } catch (error) {
      return next(error);
    }
  };
};

export default requireVerified;
