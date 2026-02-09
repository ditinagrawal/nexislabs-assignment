import { Router } from "express";

import {
  createTask,
  fetchTasks,
  updateTask,
} from "../controllers/task.controller.js";
import auth from "../middlewares/auth.middleware.js";
import authorize from "../middlewares/rbac.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createTaskSchema,
  updateTaskSchema,
} from "../validations/task.validation.js";

const router = Router();

router.get("/", auth, asyncHandler(fetchTasks));
router.post(
  "/",
  auth,
  authorize(["manager"]),
  validate(createTaskSchema),
  asyncHandler(createTask),
);
router.patch("/:id", auth, validate(updateTaskSchema), asyncHandler(updateTask));

export default router;
