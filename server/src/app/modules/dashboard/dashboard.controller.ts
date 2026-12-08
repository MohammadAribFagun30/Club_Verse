import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import { dashboardServices } from "./dashboard.services.js";

const getStats = catchAsync(async (_req, res) => {
  const result = await dashboardServices.getStats();
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: "Dashboard stats retrieved", data: result });
});

export const dashboardController = { getStats };
