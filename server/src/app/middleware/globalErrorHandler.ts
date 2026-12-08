import type { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import { ZodError } from "zod";
import { Prisma } from "../../generated/prisma/client.js";
import config from "../config/index.js";
import {AppError} from "../utils/appError.js";

const sanitizeLogText = (value?: string): string | undefined => {
	if (!value) return value;
	return value
		.replace(/(postgres(?:ql)?|mysql|mariadb|mongodb(?:\+srv)?|rediss?|sqlserver):\/\/[^\s"'`)]+/gi, "[REDACTED_DB_URL]")
		.replace(/([a-zA-Z][a-zA-Z\d+.-]*:\/\/)([^@\s/]+@)/g, "$1[REDACTED]@")
		.replace(/((?:https?|wss?|smtps?):\/\/[^\s"'`?)]+)\?[^\s"'`)]+/gi, "$1?[REDACTED]")
		.replace(/\bBearer\s+[A-Za-z0-9\-._~+/]+=*/gi, "Bearer [REDACTED]")
		.replace(/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{4,}\b/g, "[REDACTED_JWT]")
		.replace(
			/((?:password|passwd|pwd|secret|jwt[_-]?(?:access|refresh)?[_-]?secret|api[_-]?key|token|access[_-]?token|refresh[_-]?token|authorization|connection[_-]?string|database[_-]?url)\s*[:=]\s*)(?:"[^"]*"|'[^']*'|[^\s,;}\]]+)/gi,
			"$1[REDACTED]",
		);
};

export const globalErrorHandler = async (
	err: any,
	_req: Request,
	res: Response,
	_next: NextFunction,
) => {
	let statusCode: number = httpStatus.INTERNAL_SERVER_ERROR;
	let errorMessage = err.message || "Internal Server Error";
	const errorName = err.name || "Internal Server Error";

	if (err instanceof ZodError || err?.name === "ZodError") {
		statusCode = httpStatus.BAD_REQUEST;
		errorMessage =
			err.issues?.map((issue: any) => `${issue.path.join(".")}: ${issue.message}`).join(", ") ||
			"Validation Error";
	} else if (err instanceof Prisma.PrismaClientValidationError) {
		statusCode = httpStatus.BAD_REQUEST;
		errorMessage = "You have provided incorrect field type or missing fields";
	} else if (err instanceof Prisma.PrismaClientKnownRequestError) {
		if (err.code === "P2002") {
			statusCode = httpStatus.BAD_REQUEST;
			errorMessage = `Duplicate value: a record with this ${(err.meta as any)?.target ?? "value"} already exists`;
		} else if (err.code === "P2003") {
			statusCode = httpStatus.BAD_REQUEST;
			errorMessage = "Foreign key constraint failed";
		} else if (err.code === "P2025") {
			statusCode = httpStatus.BAD_REQUEST;
			errorMessage =
				"An operation failed because it depends on one or more records that were required but not found.";
		}
	} else if (err instanceof Prisma.PrismaClientInitializationError) {
		if (err.errorCode === "P1000") {
			statusCode = httpStatus.UNAUTHORIZED;
			errorMessage =
				"Authentication failed against database server. Please Check Your Credentials";
		} else if (err.errorCode === "P1001") {
			statusCode = httpStatus.BAD_REQUEST;
			errorMessage = "Can't reach database server";
		}
	} else if (err instanceof Prisma.PrismaClientUnknownRequestError) {
		statusCode = httpStatus.INTERNAL_SERVER_ERROR;
		errorMessage = "Error occurred during query execution";
	} else if (err?.type === "entity.parse.failed") {
		statusCode = httpStatus.BAD_REQUEST;
		errorMessage = "Invalid JSON body";
	} else if(err instanceof AppError){
		errorMessage = err.message;
		statusCode = err.statusCode;
	}
	else if (err instanceof Error) {
		errorMessage = err.message;
	}

	const isDevelopment = config.node_env === "development";

	if (statusCode >= 500) {
		console.error("Unhandled server error:", {
			statusCode,
			name: err?.name || errorName,
			code: err?.code ?? err?.errorCode ?? err?.cause?.code,
			pgCode: err?.originalCode ?? err?.cause?.originalCode,
			message: sanitizeLogText(err?.message || errorMessage),
			stack: sanitizeLogText(err?.stack),
		});
	} else if (isDevelopment) {
		console.log("Error from Global Error Handler", err);
	}

	// 4xx messages are deliberate and safe to show; hide 5xx details outside development
	const exposeMessage = isDevelopment || statusCode < 500;

	res.status(statusCode).json({
		success: false,
		statusCode,
		name: exposeMessage ? errorName : "Internal Server Error",
		message: exposeMessage ? errorMessage : "Internal Server Error",
		error: isDevelopment ? err : undefined,
		stack: isDevelopment ? err.stack : undefined,
	});
};
