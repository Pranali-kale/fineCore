
import jwt from "jsonwebtoken";
import { createHash, randomBytes } from "crypto";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is missing in .env file");
}

export const generateToken = (
  userId: string,
  role: string,
  tokenVersion: number
): string => {
  return jwt.sign(
    { userId, role, tokenVersion },
    JWT_SECRET,
    { expiresIn: "15m" }
  );
};

export const generateRefreshToken = (): string => {
  return randomBytes(64).toString("hex");
};

export const hashRefreshToken = (token: string): string => {
  return createHash("sha256").update(token).digest("hex");
};
