import { Router } from "express";
import auth from "../../middleware/auth.js";
import validateRequest from "../../middleware/validateRequest.js";
import { Role } from "../../../generated/prisma/enums.js";
import { venueController } from "./venue.controller.js";
import { createVenueSchema, updateVenueSchema } from "./venue.validations.js";

const router = Router();

router.get("/", venueController.getAll);
router.get("/:id", venueController.getById);
router.post("/", auth(Role.ADMIN), validateRequest(createVenueSchema), venueController.create);
router.patch("/:id", auth(Role.ADMIN), validateRequest(updateVenueSchema), venueController.update);
router.delete("/:id", auth(Role.ADMIN), venueController.remove);

export const venueRoutes = router;
