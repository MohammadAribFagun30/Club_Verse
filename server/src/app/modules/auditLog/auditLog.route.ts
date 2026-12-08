import { Router } from "express";
import auth from "../../middleware/auth.js";
import { Role } from "../../../generated/prisma/enums.js";
import { auditLogController } from "./auditLog.controller.js";

const router = Router();

router.get("/", auth(Role.ADMIN), auditLogController.getAll);

export const auditLogRoutes = router;
