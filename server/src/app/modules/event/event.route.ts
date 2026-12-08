import { Router } from "express";
import auth from "../../middleware/auth.js";
import validateRequest from "../../middleware/validateRequest.js";
import { Role } from "../../../generated/prisma/enums.js";
import { eventController } from "./event.controller.js";
import { createEventSchema, updateEventSchema, updateEventStatusSchema } from "./event.validations.js";

const router = Router();

router.get("/", eventController.getAll);
router.get("/:id", eventController.getById);
router.post("/", auth(), validateRequest(createEventSchema), eventController.create);
router.patch("/:id", auth(Role.ADMIN), validateRequest(updateEventSchema), eventController.update);
router.patch("/:id/status", auth(Role.ADMIN), validateRequest(updateEventStatusSchema), eventController.updateStatus);
router.delete("/:id", auth(Role.ADMIN), eventController.remove);
router.get("/:id/registrations", auth(Role.ADMIN), eventController.getRegistrations);

export const eventRoutes = router;
