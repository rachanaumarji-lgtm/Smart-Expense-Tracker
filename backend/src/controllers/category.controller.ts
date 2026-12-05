import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";

import { prisma } from "../config/prisma";
import { HttpError } from "../utils/http-error";

import {
  getPagination,
  paginatedResponse
} from "../utils/pagination";

import type {
  CreateCategoryInput,
  UpdateCategoryInput,
  CategoryQuery
} from "../validators/category.validator";

export async function createCategory(
  req: Request,
  res: Response
): Promise<void> {
  const data =
    res.locals.validated.body as CreateCategoryInput;

  const category = await prisma.category.create({
    data: {
      ...data,
      userId: req.userId!
    }
  });

  res.status(201).json({
    success: true,
    data: category
  });
}

export async function getCategories(
  req: Request,
  res: Response
): Promise<void> {
  const query =
    res.locals.validated.query as CategoryQuery;

  const where: Prisma.CategoryWhereInput = {
    userId: req.userId!,
    isArchived: query.archived
  };

  if (query.type) {
    where.type = query.type;
  }

  if (query.search) {
    where.name = {
      contains: query.search,
      mode: "insensitive"
    };
  }

  const [categories, total] = await prisma.$transaction([
    prisma.category.findMany({
      where,

      ...getPagination(query.page, query.limit),

      orderBy: [
        { name: "asc" },
        { id: "asc" }
      ]
    }),

    prisma.category.count({ where })
  ]);

  res.json(
    paginatedResponse(
      categories,
      total,
      query.page,
      query.limit
    )
  );
}

export async function getCategory(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = res.locals.validated.params;

  const category = await prisma.category.findFirst({
    where: {
      id,
      userId: req.userId!
    }
  });

  if (!category) {
    throw new HttpError(404, "Category not found");
  }

  res.json({
    success: true,
    data: category
  });
}

export async function updateCategory(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = res.locals.validated.params;

  const data =
    res.locals.validated.body as UpdateCategoryInput;

  const category = await prisma.category.update({
    where: {
      id_userId: {
        id,
        userId: req.userId!
      },

      isArchived: false
    },

    data
  });

  res.json({
    success: true,
    data: category
  });
}

export async function deleteCategory(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = res.locals.validated.params;

  await prisma.category.update({
    where: {
      id_userId: {
        id,
        userId: req.userId!
      },

      isArchived: false
    },

    data: {
      isArchived: true
    }
  });

  res.json({
    success: true,
    message: "Category archived successfully"
  });
}