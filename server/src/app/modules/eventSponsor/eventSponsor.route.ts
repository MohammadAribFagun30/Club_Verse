import { Router } from "express";
import auth from "../../middleware/auth.js";
import validateRequest from "../../middleware/validateRequest.js";
import { Role } from "../../../generated/prisma/enums.js";
import { eventSponsorController } from "./eventSponsor.controller.js";
import { createEventSponsorSchema, updateEventSponsorSchema } from "./eventSponsor.validations.js";

const router = Router();

router.get("/", auth(Role.ADMIN), eventSponsorController.getAll);
router.get("/:id", auth(Role.ADMIN), eventSponsorController.getById);
router.post("/", auth(Role.ADMIN), validateRequest(createEventSponsorSchema), eventSponsorController.create);
router.patch("/:id", auth(Role.ADMIN), validateRequest(updateEventSponsorSchema), eventSponsorController.update);
router.delete("/:id", auth(Role.ADMIN), eventSponsorController.remove);

export const eventSponsorRoutes = router;
