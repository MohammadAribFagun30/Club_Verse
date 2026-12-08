import { Router } from "express";
import auth from "../../middleware/auth.js";
import validateRequest from "../../middleware/validateRequest.js";
import { Role } from "../../../generated/prisma/enums.js";
import { certificateController } from "./certificate.controller.js";
import { issueCertificateSchema } from "./certificate.validations.js";

const router = Router();

router.post("/", auth(Role.ADMIN), validateRequest(issueCertificateSchema), certificateController.issue);
router.post("/event/:eventId", auth(Role.ADMIN), certificateController.issueForEvent);
router.get("/my", auth(), certificateController.getMy);
router.get("/verify/:certificateNumber", certificateController.verify);
router.get("/", auth(Role.ADMIN), certificateController.getAll);
router.get("/:id", auth(), certificateController.getById);

export const certificateRoutes = router;
