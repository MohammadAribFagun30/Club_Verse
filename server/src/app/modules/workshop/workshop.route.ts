import { Router } from "express";
import auth from "../../middleware/auth.js";
import validateRequest from "../../middleware/validateRequest.js";
import { Role } from "../../../generated/prisma/enums.js";
import { workshopController } from "./workshop.controller.js";
import { createWorkshopSchema, updateWorkshopSchema } from "./workshop.validations.js";

const router = Router();

router.get("/", workshopController.getAll);
router.get("/:id", workshopController.getById);
router.post("/", auth(Role.ADMIN), validateRequest(createWorkshopSchema), workshopController.create);
router.patch("/:id", auth(Role.ADMIN), validateRequest(updateWorkshopSchema), workshopController.update);
router.delete("/:id", auth(Role.ADMIN), workshopController.remove);

export const workshopRoutes = router;
