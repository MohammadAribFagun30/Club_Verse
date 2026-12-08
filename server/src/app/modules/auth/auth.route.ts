import { Router } from "express";
import auth from "../../middleware/auth.js";
import validateRequest from "../../middleware/validateRequest.js";
import { authController } from "./auth.controller.js";
import { loginSchema, registerSchema } from "./auth.validations.js";

const router = Router();

router.post("/register", validateRequest(registerSchema), authController.register);
router.post("/login", validateRequest(loginSchema), authController.login);
router.post("/logout", authController.logout);
router.get("/me", auth(), authController.getMe);

export const authRoutes = router;
