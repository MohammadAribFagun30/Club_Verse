import httpStatus from "http-status";
import { AppError } from "./appError.js";

// Converts a route param like "12" to a number, or throws 400.
export const parseId = (value: unknown, name = "id"): number => {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`Invalid ${name}`, httpStatus.BAD_REQUEST);
  }
  return id;
};

// Ensures a string route param is a non-empty string, or throws 400.
export const parseParamString = (value: unknown, name = "param"): string => {
  const resolved = Array.isArray(value) ? value[0] : value;
  if (typeof resolved !== "string" || !resolved.trim()) {
    throw new AppError(`Invalid ${name}`, httpStatus.BAD_REQUEST);
  }
  return resolved.trim();
};
