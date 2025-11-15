import express from "express";
import { z } from "zod";
import Rating from "../models/Rating.js";

const router = express.Router();

const createRatingSchema = z.object({
  userId: z.string(),
  itemId: z.string().min(1),
  score: z.number().int().min(1).max(5),
  comment: z.string().optional(),
});

router.post("/", async (req, res) => {
  try {
    const parsed = createRatingSchema.parse(req.body);
    const rating = await Rating.findOneAndUpdate(
      { userId: parsed.userId, itemId: parsed.itemId },
      { $set: parsed },
      { upsert: true, new: true }
    );
    res.status(201).json(rating);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.flatten() });
    }
    res.status(500).json({ error: "Failed to create rating" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { itemId, userId } = req.query;
    const query = {};
    if (itemId) query.itemId = itemId;
    if (userId) query.userId = userId;
    const ratings = await Rating.find(query).sort({ createdAt: -1 });
    res.json(ratings);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch ratings" });
  }
});

export default router;
