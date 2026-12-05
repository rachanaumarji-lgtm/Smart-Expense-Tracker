import { Prisma } from "@prisma/client";
import { z } from "zod";

import { prisma } from "../config/prisma";
import { HttpError } from "../utils/http-error";
import { convertToBaseCurrency } from "../utils/currency";

const SOURCE = "frankfurter";

const FX_API_URL =
  "https://api.frankfurter.dev/v1";

const rateResponseSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),

  rates: z.record(
    z.string(),
    z.number().positive()
  )
});

export async function getExchangeRate(
  fromCurrency: string,
  toCurrency: string,
  date: Date
) {
  const requestedDay = date
    .toISOString()
    .slice(0, 10);

  const rateDate = new Date(
    `${requestedDay}T00:00:00.000Z`
  );

  if (fromCurrency === toCurrency) {
    return {
      rate: new Prisma.Decimal(1),
      date: rateDate,
      source: "identity"
    };
  }

  const cached = await prisma.exchangeRate.findUnique({
    where: {
      fromCurrency_toCurrency_date_source: {
        fromCurrency,
        toCurrency,
        date: rateDate,
        source: SOURCE
      }
    }
  });

  if (cached) {
    return {
      rate: cached.rate,
      date: cached.date,
      source: cached.source
    };
  }

  try {
    const url = new URL(
      `${FX_API_URL}/${requestedDay}`
    );

    url.searchParams.set("base", fromCurrency);
    url.searchParams.set("symbols", toCurrency);

    const response = await fetch(url, {
      signal: AbortSignal.timeout(8000)
    });

    if (!response.ok) {
      throw new Error("Exchange rate unavailable");
    }

    const result = rateResponseSchema.parse(
      await response.json()
    );

    const rawRate = result.rates[toCurrency];

    if (
      !rawRate ||
      result.date > requestedDay
    ) {
      throw new Error("Invalid exchange rate");
    }

    const rate = new Prisma.Decimal(rawRate)
      .toDecimalPlaces(
        12,
        Prisma.Decimal.ROUND_HALF_UP
      );

    if (
      rate.lte(0) ||
      rate.gte("1000000000000")
    ) {
      throw new Error("Exchange rate out of range");
    }

    const actualDate = new Date(
      `${result.date}T00:00:00.000Z`
    );

    if (!Number.isFinite(actualDate.getTime())) {
      throw new Error("Invalid exchange rate date");
    }

    const saved = await prisma.exchangeRate.upsert({
      where: {
        fromCurrency_toCurrency_date_source: {
          fromCurrency,
          toCurrency,
          date: actualDate,
          source: SOURCE
        }
      },

      update: {
        rate
      },

      create: {
        fromCurrency,
        toCurrency,
        rate,
        date: actualDate,
        source: SOURCE
      }
    });

    return {
      rate: saved.rate,
      date: saved.date,
      source: saved.source
    };

  } catch {
    throw new HttpError(
      503,
      "Exchange rate unavailable. Try again later."
    );
  }
}

export async function convertCurrency(
  amount: string,
  currency: string,
  baseCurrency: string,
  date: Date
) {
  const exchange = await getExchangeRate(
    currency,
    baseCurrency,
    date
  );

  const baseAmount = convertToBaseCurrency(
    amount,
    exchange.rate
  );

  return {
    baseAmount,
    baseCurrency,
    exchangeRate: exchange.rate,
    exchangeRateDate: exchange.date,
    exchangeRateSource: exchange.source
  };
}