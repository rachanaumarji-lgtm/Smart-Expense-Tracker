import cors from "cors";
import { env } from "../config/env";

const allowedOrigins = new Set(
  env.CORS_ORIGINS
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean)
);

if (allowedOrigins.size === 0) {
  throw new Error("CORS whitelist cannot be empty");
}

for (const origin of allowedOrigins) {
  const url = new URL(origin);

  if (
    url.origin !== origin ||
    !["http:", "https:"].includes(url.protocol)
  ) {
    throw new Error("Invalid CORS origin");
  }

  if (
    env.NODE_ENV === "production" &&
    url.protocol !== "https:"
  ) {
    throw new Error(
      "Production CORS origins must use HTTPS"
    );
  }
}

export const corsMiddleware = cors({
  origin(origin, callback) {
    callback(
      null,
      Boolean(origin && allowedOrigins.has(origin))
    );
  },

  methods: [
    "GET",
    "POST",
    "PATCH",
    "PUT",
    "DELETE",
    "OPTIONS"
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization"
  ],

  credentials: false,
  maxAge: 600
});