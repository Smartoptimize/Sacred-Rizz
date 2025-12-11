import { Router } from "express";
import jwt from "jsonwebtoken";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "sacred_rizz_secret_key";

router.post("/login", (req, res) => {
  const { email } = req.body;

  const token = jwt.sign({ email }, JWT_SECRET, { expiresIn: "7d" });

  res.json({
    message: "Mock login successful",
    token,
    user: { email }
  });
});

export default router;
