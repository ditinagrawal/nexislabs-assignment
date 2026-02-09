import Task from "../models/task.model.js";

export const createTask = (data) => Task.create(data);

export const findTasksByRole = (role, userId) => {
  if (role === "admin") return Task.find();
  if (role === "manager") return Task.find({ createdBy: userId });
  return Task.find({ assignedTo: userId });
};

export const findTaskById = (id) => Task.findById(id);

export const updateTask = (id, data) =>
  Task.findByIdAndUpdate(id, data, { new: true });
