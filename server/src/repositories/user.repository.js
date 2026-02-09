import User from "../models/user.model.js";

export const createUser = (data) => User.create(data);
export const findByEmail = (email) => User.findOne({ email });
export const findAllUsers = () => User.find();
