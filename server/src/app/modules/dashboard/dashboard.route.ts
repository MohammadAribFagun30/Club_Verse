import { Router } from "express";
import auth from "../../middleware/auth.js";
import { Role } from "../../../generated/prisma/enums.js";
import { dashboardController } from "./dashboard.controller.js";

const router = Router();

router.get("/stats", auth(Role.ADMIN), dashboardController.getStats);

export const dashboardRoutes = router;
