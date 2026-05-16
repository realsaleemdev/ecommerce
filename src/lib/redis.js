import { Redis } from "@upstash/redis";
import dotenv from "dotenv";

dotenv.config();

// Uses Upstash REST API (HTTPS) — works from any environment, no Redis protocol needed.
// Get credentials from your Upstash console -> "REST API" tab.
if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
  console.warn(
    "[redis] Missing UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN in env. " +
      "Cache and refresh tokens will not work."
  );
}

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});
