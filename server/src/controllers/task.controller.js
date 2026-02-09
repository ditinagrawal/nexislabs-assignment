import {
  createNewTask,
  getTasks,
  updateTaskStatus,
} from "../services/task.service.js";

export const fetchTasks = async (req, res) => {
  const tasks = await getTasks(req.user);
  res.json(tasks);
};

export const createTask = async (req, res) => {
  const task = await createNewTask(req.body, req.user.id);
  res.status(201).json(task);
};

export const updateTask = async (req, res) => {
  const task = await updateTaskStatus(req.params.id, req.user, req.body.status);
  res.json(task);
};
