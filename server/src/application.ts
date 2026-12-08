import express, { type Application, type Request, type Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import config from "./app/config/index.js";
import { globalErrorHandler } from "./app/middleware/globalErrorHandler.js";
import { routeHandler } from "./app/middleware/routerHandler.js";
import router from "./app/routes/index.js";

const app: Application = express();

const normalizeOrigin = (value?: string) => value?.trim().replace(/\/+$/, "");

const configuredClientOrigins = (config.client_url || "")
  .split(",")
  .map((o) => normalizeOrigin(o))
  .filter(Boolean) as string[];

const allowedOrigins = new Set(
  [
    normalizeOrigin(config.app_url),
    normalizeOrigin(process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined),
    normalizeOrigin(
      process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : undefined
    ),
    normalizeOrigin(
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : undefined
    ),
    ...configuredClientOrigins,
  ].filter(Boolean) as string[]
);

app.use(
  cors({
    origin: (origin, callback) => {
      const normalized = normalizeOrigin(origin);
      if (
        !normalized ||
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalized) ||
        /\.vercel\.app$/.test(normalized) ||
        allowedOrigins.has(normalized) ||
        (config.node_env !== "production" && configuredClientOrigins.length === 0)
      ) {
        callback(null, true);
        return;
      }
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const healthPayload = {
  message: "Club Event & Workshop Management System API is running",
  docs: "See API_DOCUMENTATION.md",
  baseUrl: "/api",
};

app.get("/", async (_req: Request, res: Response) => {
  res.json(healthPayload);
});

app.get("/api", async (_req: Request, res: Response) => {
  res.json(healthPayload);
});

app.use("/api", router);

app.use(routeHandler);
app.use(globalErrorHandler);

export { app };
