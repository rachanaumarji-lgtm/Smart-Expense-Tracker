import type { Request, Response } from "express";

import { HttpError } from "../utils/http-error";
import {
  importTransactions
} from "../services/csv-import.service";

export async function importCsv(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.file) {
    throw new HttpError(
      400,
      "CSV file is required"
    );
  }

  const result = await importTransactions(
    req.userId!,
    req.file.buffer
  );

  res.status(
    result.imported > 0 ? 201 : 422
  ).json({
    success: result.imported > 0,

    message:
      `${result.imported} transactions imported, ` +
      `${result.failed} failed`,

    data: result
  });
}

export async function downloadTemplate(
  _req: Request,
  res: Response
): Promise<void> {
  const csv = [
    "date,type,category,amount,currency,description",
    "2026-12-01,EXPENSE,Food,250,INR,Lunch",
    "2026-12-02,EXPENSE,Travel,150,INR,Bus fare",
    "2026-12-03,INCOME,Salary,25000,INR,Salary",
    "2026-12-04,EXPENSE,Shopping,10,USD,Online purchase"
  ].join("\r\n");

  res.setHeader(
    "Content-Type",
    "text/csv; charset=utf-8"
  );

  res.setHeader(
    "Content-Disposition",
    'attachment; filename="transactions-template.csv"'
  );

  res.send(csv);
}