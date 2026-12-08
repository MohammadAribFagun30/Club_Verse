import { Router } from "express";
import auth from "../../middleware/auth.js";
import validateRequest from "../../middleware/validateRequest.js";
import { Role } from "../../../generated/prisma/enums.js";
import { rankingController } from "./ranking.controller.js";
import { generateRankingSchema } from "./ranking.validations.js";

const router = Router();

router.post("/generate", auth(Role.ADMIN), validateRequest(generateRankingSchema), rankingController.generate);
router.get("/", rankingController.getByYear);
router.get("/club/:clubId", rankingController.getClubHistory);

export const rankingRoutes = router;
