import express from "express";
import { submitFeedback } from "../controllers/feedback.controller.js";

const router = express.Router();

// Public route – anyone can send feedback
router.post("/", submitFeedback);

export default router;
