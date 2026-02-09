import { createUser, getAllUsers } from "../services/user.service.js";

export const createUserController = async (req, res) => {
  const user = await createUser(req.body);
  res.status(201).json(user);
};

export const getAllUsersController = async (req, res) => {
  const users = await getAllUsers();
  res.json(users);
};
