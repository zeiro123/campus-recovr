import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import sendResponse from "../../global/response";
import { marketplaceService } from "./marketplace.service";

const createListing = async (req: Request, res: Response) => {
  try {
    const result = await marketplaceService.createListing(
      req.user!.id,
      req.body
    );
    sendResponse(res, {
      statusCode: StatusCodes.CREATED,
      success: true,
      message: "Listing published",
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

const getListings = async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 12);
    const { items, total } = await marketplaceService.getListings(req.query);
    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Listings retrieved",
      meta: {
        total,
        page,
        limit,
        totalPage: Math.max(1, Math.ceil(total / limit)),
      },
      data: items,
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

const getSingle = async (req: Request, res: Response) => {
  try {
    const result = await marketplaceService.getSingle(req.params.id);
    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Listing retrieved",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: StatusCodes.NOT_FOUND,
      success: false,
      message: error?.message,
      data: null,
    });
  }
};

const getMyListings = async (req: Request, res: Response) => {
  try {
    const result = await marketplaceService.getMyListings(req.user!.id);
    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Your listings retrieved",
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

const updateListing = async (req: Request, res: Response) => {
  try {
    const result = await marketplaceService.updateListing(
      req.params.id,
      req.user!.id,
      req.body
    );
    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Listing updated",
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

const setStatus = async (req: Request, res: Response) => {
  try {
    const result = await marketplaceService.setStatus(
      req.params.id,
      req.user!.id,
      req.body.status
    );
    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: `Listing marked ${String(req.body.status).toLowerCase()}`,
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

const remove = async (req: Request, res: Response) => {
  try {
    await marketplaceService.remove(req.params.id, req.user!.id);
    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: "Listing removed",
      data: null,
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

export const marketplaceController = {
  createListing,
  getListings,
  getSingle,
  getMyListings,
  updateListing,
  setStatus,
  remove,
};
