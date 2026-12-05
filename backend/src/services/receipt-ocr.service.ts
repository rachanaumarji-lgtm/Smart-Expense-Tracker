import { Prisma } from "@prisma/client";
import { HttpError } from "../utils/http-error";

export interface ReceiptLine {
  description: string;
  quantity: number;
  unitPrice: string;
  amount: string;
}

export interface ParsedReceipt {
  merchant: string;
  date: string | null;
  currency: string;
  items: ReceiptLine[];
  subtotal: string;
  tax: string;
  total: string;
  rawText: string;
  isMock: boolean;
  requiresReview: boolean;
}

function validateImage(
  buffer: Buffer,
  mimeType: string
) {
  let valid = false;

  if (mimeType === "image/jpeg") {
    valid =
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff;
  }

  if (mimeType === "image/png") {
    valid = buffer.subarray(0, 8).equals(
      Buffer.from([
        0x89, 0x50, 0x4e, 0x47,
        0x0d, 0x0a, 0x1a, 0x0a
      ])
    );
  }

  if (mimeType === "image/webp") {
    valid =
      buffer.length >= 12 &&
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP";
  }

  if (!valid) {
    throw new HttpError(
      400,
      "Invalid receipt image"
    );
  }
}

async function extractText(
  buffer: Buffer,
  mimeType: string
): Promise<string> {
  validateImage(buffer, mimeType);

  // Mock OCR output.
  // Replace this with a real OCR provider later.

  return [
    "FRESH MART",
    "DATE: 2026-12-05",
    "CURRENCY: INR",
    "Milk 2 x 30.00",
    "Bread 1 x 45.00",
    "Rice 1 x 120.00",
    "Apples 2 x 40.00",
    "SUBTOTAL: 305.00",
    "TAX: 15.25",
    "TOTAL: 320.25"
  ].join("\n");
}

export function parseReceiptText(
  rawText: string,
  isMock = true
): ParsedReceipt {
  const lines = rawText
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  const receipt: ParsedReceipt = {
    merchant: lines[0] || "Unknown merchant",
    date: null,
    currency: "INR",
    items: [],
    subtotal: "0.0000",
    tax: "0.0000",
    total: "0.0000",
    rawText,
    isMock,
    requiresReview: true
  };

  for (const line of lines.slice(1)) {
    const dateMatch = line.match(
      /^DATE:\s*(\d{4}-\d{2}-\d{2})$/i
    );

    if (dateMatch) {
      receipt.date = dateMatch[1];
      continue;
    }

    const currencyMatch = line.match(
      /^CURRENCY:\s*([A-Z]{3})$/i
    );

    if (currencyMatch) {
      receipt.currency =
        currencyMatch[1].toUpperCase();

      continue;
    }

    const summaryMatch = line.match(
      /^(SUBTOTAL|TAX|TOTAL):\s*(\d+(?:\.\d{1,4})?)$/i
    );

    if (summaryMatch) {
      const key =
        summaryMatch[1].toLowerCase() as
          "subtotal" | "tax" | "total";

      receipt[key] = new Prisma.Decimal(
        summaryMatch[2]
      ).toFixed(4);

      continue;
    }

    const itemMatch = line.match(
      /^(.+?)\s+(\d+)\s*[xX]\s*(\d+(?:\.\d{1,4})?)$/
    );

    if (itemMatch) {
      const description = itemMatch[1];

      const quantity = Number(itemMatch[2]);

      if (
        !Number.isSafeInteger(quantity) ||
        quantity <= 0
      ) {
        continue;
      }

      const unitPrice = new Prisma.Decimal(
        itemMatch[3]
      );

      const amount = unitPrice.mul(quantity);

      receipt.items.push({
        description,
        quantity,
        unitPrice: unitPrice.toFixed(4),
        amount: amount.toFixed(4)
      });
    }
  }

  return receipt;
}

export async function parseReceipt(
  buffer: Buffer,
  mimeType: string
): Promise<ParsedReceipt> {
  const rawText = await extractText(
    buffer,
    mimeType
  );

  return parseReceiptText(rawText, true);
}