export const tasksCacheKey = (role, userId) =>
  role === "admin" ? "tasks:admin:all" : `tasks:${role}:${userId}`;
