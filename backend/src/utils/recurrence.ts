import { DateTime } from "luxon";

import type {
  RecurringFrequency
} from "@prisma/client";

export function calculateNextRun(
  currentRun: Date,
  startDate: Date,
  frequency: RecurringFrequency,
  interval: number,
  timezone: string
): Date {

  if (
    !Number.isSafeInteger(interval) ||
    interval < 1
  ) {
    throw new Error(
      "Recurring interval must be a positive integer"
    );
  }

  const current = DateTime.fromJSDate(
    currentRun,
    { zone: timezone }
  );

  const anchor = DateTime.fromJSDate(
    startDate,
    { zone: timezone }
  );

  if (!current.isValid || !anchor.isValid) {
    throw new Error(
      "Invalid recurring date or timezone"
    );
  }

  let next: DateTime;

  switch (frequency) {

    case "DAILY":

      next = current.plus({
        days: interval
      });

      break;

    case "WEEKLY":

      next = current.plus({
        weeks: interval
      });

      break;

    case "MONTHLY": {

      const target = current
        .startOf("month")
        .plus({
          months: interval
        });

      next = target.set({
        day: Math.min(
          anchor.day,
          target.daysInMonth!
        ),
        hour: anchor.hour,
        minute: anchor.minute,
        second: anchor.second,
        millisecond: anchor.millisecond
      });

      break;
    }

    case "YEARLY": {

      const target = current
        .startOf("year")
        .plus({
          years: interval
        })
        .set({
          month: anchor.month
        });

      next = target.set({
        day: Math.min(
          anchor.day,
          target.daysInMonth!
        ),
        hour: anchor.hour,
        minute: anchor.minute,
        second: anchor.second,
        millisecond: anchor.millisecond
      });

      break;
    }

    default:

      throw new Error(
        "Unsupported recurring frequency"
      );
  }

  if (
    !next.isValid ||
    next.toMillis() <= current.toMillis()
  ) {
    throw new Error(
      "Unable to calculate next recurring date"
    );
  }

  return next.toUTC().toJSDate();
}