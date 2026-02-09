import redis from "../config/redis.js";
import {
  createTask,
  findTaskById,
  findTasksByRole,
  updateTask,
} from "../repositories/task.repository.js";
import { tasksCacheKey } from "../utils/cache-keys.js";

export const getTasks = async (user) => {
  const key = tasksCacheKey(user.role, user.id);

  if (redis) {
    try {
      const cached = await redis.get(key);
      if (cached) return JSON.parse(cached);
    } catch (error) {
      console.warn("[Redis] Cache read failed, falling back to database:", error.message);
    }
  }

  const tasks = await findTasksByRole(user.role, user.id);
  
  if (redis) {
    try {
      await redis.set(key, JSON.stringify(tasks), { ex: 300 });
    } catch (error) {
      console.warn("[Redis] Cache write failed:", error.message);
    }
  }

  return tasks;
};

export const createNewTask = async (data, managerId) => {
  const task = await createTask({ ...data, createdBy: managerId });

  if (redis) {
    try {
      await redis.flushdb();
    } catch (error) {
      console.warn("[Redis] Cache flush failed:", error.message);
    }
  }
  return task;
};

export const updateTaskStatus = async (taskId, user, status) => {
  const task = await findTaskById(taskId);
  if (!task) throw new Error("Task not found");

  if (user.role === "user" && task.assignedTo.toString() !== user.id) {
    throw new Error("Forbidden");
  }

  const updated = await updateTask(taskId, { status });
  
  if (redis) {
    try {
      await redis.flushdb();
    } catch (error) {
      console.warn("[Redis] Cache flush failed:", error.message);
    }
  }
  return updated;
};
