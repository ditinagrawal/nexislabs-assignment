import { login, signup } from "../services/auth.service.js";

export const signupUser = async (req, res) => {
  const token = await signup(req.body);
  res.status(201).json({ token });
};

export const loginUser = async (req, res) => {
  const token = await login(req.body.email, req.body.password);
  res.json({ token });
};
