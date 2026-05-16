import express from "express";
import { placeOrder } from "../controllers/payment.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/place-order", protectRoute, placeOrder);

export default router;
