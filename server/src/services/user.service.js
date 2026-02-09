import {
  createUser as createUserRepo,
  findAllUsers,
} from "../repositories/user.repository.js";

import { hashPassword } from "../utils/password.js";

export const createUser = async (data) => {
  data.password = await hashPassword(data.password);

  const user = await createUserRepo(data);

  user.password = undefined;
  return user;
};

export const getAllUsers = async () => {
  return findAllUsers();
};
