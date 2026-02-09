import { verifyToken } from "../utils/jwt.js";

const auth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) {
    return res.status(401).json({ message: "Missing token" });
  }

  const token = header.split(" ")[1];
  req.user = verifyToken(token);
  next();
};

export default auth;
