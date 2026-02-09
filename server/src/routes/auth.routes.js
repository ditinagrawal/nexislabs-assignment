import { Router } from "express";

import { loginUser, signupUser } from "../controllers/auth.controller.js";
import validate from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { loginSchema, signupSchema } from "../validations/auth.validation.js";

const router = Router();

router.post("/signup", validate(signupSchema), asyncHandler(signupUser));
router.post("/login", validate(loginSchema), asyncHandler(loginUser));

export default router;
