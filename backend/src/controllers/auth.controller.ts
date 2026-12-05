import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { randomBytes } from "node:crypto";

import { prisma } from "../config/prisma";
import {
  hashPassword,
  verifyPassword
} from "../utils/password";

import { generateToken } from "../utils/jwt";
import { HttpError } from "../utils/http-error";

import type {
  RegisterInput,
  LoginInput
} from "../validators/auth.validator";

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  baseCurrency: true,
  timezone: true,
  createdAt: true
} satisfies Prisma.UserSelect;

let dummyHashPromise: Promise<string> | undefined;

function getDummyHash() {
  dummyHashPromise ??= hashPassword(
    randomBytes(32).toString("hex")
  );

  return dummyHashPromise;
}

export async function register(
  _req: Request,
  res: Response
): Promise<void> {
  const data = res.locals.validated.body as RegisterInput;

  const passwordHash = await hashPassword(
    data.password
  );

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash,
      baseCurrency: data.baseCurrency,
      timezone: data.timezone,

      categories: {
        create: [
          {
            name: "Salary",
            type: "INCOME",
            color: "#16a34a",
            icon: "wallet",
            isDefault: true
          },
          {
            name: "Food",
            type: "EXPENSE",
            color: "#f97316",
            icon: "utensils",
            isDefault: true
          },
          {
            name: "Travel",
            type: "EXPENSE",
            color: "#2563eb",
            icon: "car",
            isDefault: true
          },
          {
            name: "Shopping",
            type: "EXPENSE",
            color: "#9333ea",
            icon: "shopping-bag",
            isDefault: true
          },
          {
            name: "Housing",
            type: "EXPENSE",
            color: "#dc2626",
            icon: "house",
            isDefault: true
          }
        ]
      }
    },

    select: publicUserSelect
  });

  const token = generateToken(user.id);

  res.status(201).json({
    success: true,
    message: "Registration successful",
    token,
    user
  });
}

export async function login(
  _req: Request,
  res: Response
): Promise<void> {
  const data = res.locals.validated.body as LoginInput;

  const user = await prisma.user.findUnique({
    where: {
      email: data.email
    },

    select: {
      ...publicUserSelect,
      passwordHash: true
    }
  });

  const passwordHash =
    user?.passwordHash ?? await getDummyHash();

  const validPassword = await verifyPassword(
    data.password,
    passwordHash
  );

  if (!user || !validPassword) {
    throw new HttpError(
      401,
      "Invalid email or password"
    );
  }

  const {
    passwordHash: _passwordHash,
    ...safeUser
  } = user;

  const token = generateToken(user.id);

  res.status(200).json({
    success: true,
    message: "Login successful",
    token,
    user: safeUser
  });
}

export async function getMe(
  req: Request,
  res: Response
): Promise<void> {
  const user = await prisma.user.findUnique({
    where: {
      id: req.userId!
    },

    select: publicUserSelect
  });

  if (!user) {
    throw new HttpError(401, "User not found");
  }

  res.status(200).json({
    success: true,
    user
  });
}