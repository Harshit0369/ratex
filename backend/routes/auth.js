import express from "express";
import { z } from "zod";
import bcrypt from "bcrypt";
import User from "../models/User.js";

const router = express.Router();

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post("/signup", async (req, res) => {
  try {
    const parsed = signupSchema.parse(req.body);
    const existing = await User.findOne({ email: parsed.email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ error: "Email already in use" });
    }
    const passwordHash = await bcrypt.hash(parsed.password, 10);
    const user = await User.create({
      email: parsed.email.toLowerCase(),
      passwordHash,
      name: parsed.name,
    });
    res.status(201).json({ id: user._id.toString(), email: user.email, name: user.name });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.flatten() });
    }
    res.status(500).json({ error: "Failed to sign up" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const parsed = loginSchema.parse(req.body);
    const user = await User.findOne({ email: parsed.email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const valid = await bcrypt.compare(parsed.password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    res.json({ id: user._id.toString(), email: user.email, name: user.name });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.flatten() });
    }
    res.status(500).json({ error: "Failed to login" });
  }
});

export default router;
