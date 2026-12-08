import { Router } from "express";
import auth from "../../middleware/auth.js";
import validateRequest from "../../middleware/validateRequest.js";
import { Role } from "../../../generated/prisma/enums.js";
import { departmentController } from "./department.controller.js";
import { createDepartmentSchema, updateDepartmentSchema } from "./department.validations.js";

const router = Router();

router.get("/", departmentController.getAll);
router.get("/:id", departmentController.getById);
router.post("/", auth(Role.ADMIN), validateRequest(createDepartmentSchema), departmentController.create);
router.patch("/:id", auth(Role.ADMIN), validateRequest(updateDepartmentSchema), departmentController.update);
router.delete("/:id", auth(Role.ADMIN), departmentController.remove);

export const departmentRoutes = router;
