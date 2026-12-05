import { Prisma } from "@prisma/client";
import { HttpError } from "./http-error";

const Decimal = Prisma.Decimal.clone({
  precision: 50,
  rounding: Prisma.Decimal.ROUND_HALF_UP
});

export function convertToBaseCurrency(
  amount: string | Prisma.Decimal,
  exchangeRate: string | Prisma.Decimal
): Prisma.Decimal {
  const originalAmount = new Decimal(
    amount.toString()
  );

  const rate = new Decimal(
    exchangeRate.toString()
  );

  if (
    !originalAmount.isFinite() ||
    !rate.isFinite() ||
    originalAmount.lte(0) ||
    rate.lte(0)
  ) {
    throw new HttpError(
      400,
      "Amount and exchange rate must be positive"
    );
  }

  const converted = originalAmount
    .mul(rate)
    .toDecimalPlaces(
      4,
      Prisma.Decimal.ROUND_HALF_UP
    );

  if (
    converted.gte("10000000000000000") ||
    converted.lte(0)
  ) {
    throw new HttpError(
      400,
      "Converted amount is outside the supported range"
    );
  }

  return new Prisma.Decimal(
    converted.toFixed(4)
  );
}