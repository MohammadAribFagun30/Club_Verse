import express, { type Application, type Request, type Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import config from "./app/config";
import { globalErrorHandler } from "./app/middleware/globalErrorHandler";
import { routeHandler } from "./app/middleware/routerHandler";
import router from "./app/routes";

const app: Application = express();

const allowedOrigins = new Set(
  [
    config.app_url,
    process.env.CLIENT_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : undefined,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    "http://localhost:3000",
    "http://localhost:5050",
  ].filter(Boolean) as string[]
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin) || /\.vercel\.app$/.test(origin)) {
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

export default app;
