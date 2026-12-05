import jwt from "jsonwebtoken";
import { env } from "../config/env";

const ISSUER = "smart-expense-tracker";
const AUDIENCE = "expense-tracker-api";

export function generateToken(userId: string): string {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: userId,
    algorithm: "HS256",
    expiresIn: "15m",
    issuer: ISSUER,
    audience: AUDIENCE
  });
}

export function verifyToken(token: string) {
  const payload = jwt.verify(token, env.JWT_SECRET, {
    algorithms: ["HS256"],
    issuer: ISSUER,
    audience: AUDIENCE
  });

  if (
    typeof payload === "string" ||
    typeof payload.sub !== "string" ||
    !payload.sub ||
    typeof payload.exp !== "number"
  ) {
    throw new Error("Invalid token");
  }

  return {
    userId: payload.sub
  };
}