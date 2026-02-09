import Joi from "joi";

export const createTaskSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().optional(),
  assignedTo: Joi.string().required(),
});

export const updateTaskSchema = Joi.object({
  status: Joi.string().valid("todo", "in_progress", "done").required(),
});
