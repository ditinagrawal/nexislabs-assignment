import { createUser, findByEmail } from "../repositories/user.repository.js";
import { signToken } from "../utils/jwt.js";
import { comparePassword, hashPassword } from "../utils/password.js";

export const signup = async (data) => {
  data.password = await hashPassword(data.password);
  const user = await createUser(data);
  return signToken({ id: user._id, role: user.role });
};

export const login = async (email, password) => {
  const user = await findByEmail(email);
  if (!user) throw new Error("Invalid credentials");

  const ok = await comparePassword(password, user.password);
  if (!ok) throw new Error("Invalid credentials");

  return signToken({ id: user._id, role: user.role });
};
