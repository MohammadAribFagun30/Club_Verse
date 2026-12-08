import { Router } from "express";
import auth from "../../middleware/auth.js";
import validateRequest from "../../middleware/validateRequest.js";
import { Role } from "../../../generated/prisma/enums.js";
import { feedbackController } from "./feedback.controller.js";
import { createFeedbackSchema } from "./feedback.validations.js";

const router = Router();

router.post("/", auth(Role.STUDENT), validateRequest(createFeedbackSchema), feedbackController.create);
router.get("/my", auth(Role.STUDENT), feedbackController.getMy);
router.get("/event/:eventId", feedbackController.getByEvent);
router.get("/", auth(Role.ADMIN), feedbackController.getAll);
router.delete("/:id", auth(Role.ADMIN), feedbackController.remove);

export const feedbackRoutes = router;
