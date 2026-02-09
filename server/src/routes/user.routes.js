import { Router } from "express";

import auth from "../middlewares/auth.middleware.js";
import authorize from "../middlewares/rbac.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

import { createUserSchema } from "../validations/user.validation.js";

import {
  createUserController,
  getAllUsersController,
} from "../controllers/user.controller.js";

const router = Router();

router.post(
  "/",
  auth,
  authorize(["admin"]),
  validate(createUserSchema),
  asyncHandler(createUserController),
);
router.get("/", auth, authorize(["admin"]), asyncHandler(getAllUsersController));

export default router;
