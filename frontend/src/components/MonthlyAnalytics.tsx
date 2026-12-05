import { useState } from "react";

import { useQuery } from "@tanstack/react-query";

import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  TrendingUp
} from "lucide-react";

import api, {
  getErrorMessage
} from "../api/client";

import { useAuth } from "../context/AuthContext";

import {
  formatCurrency
} from "../utils/format";

import type { ApiResponse } from "../types";

import type {
  MonthlySummary
} from "../types/analytics";

import IncomeExpenseChart from "./charts/IncomeExpenseChart";

import CategorySpendingChart from "./charts/CategorySpendingChart";

import MonthlyTrendChart from "./charts/MonthlyTrendChart";

function currentMonth(timezone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    timeZone: timezone
  }).formatToParts(new Date());

  const year = parts.find(
    part => part.type === "year"
  )?.value;

  const month = parts.find(
    part => part.type === "month"
  )?.value;

  return `${year}-${month}`;
}

export default function MonthlyAnalytics() {
  const { user } = useAuth();

  const timezone =
    user?.timezone || "Asia/Kolkata";

  const [selectedMonth, setSelectedMonth] =
    useState(() => currentMonth(timezone));

  const [year, month] =
    selectedMonth.split("-").map(Number);

  const analyticsQuery = useQuery({
  refetchInterval: 60000,
  refetchOnWindowFocus: true,
    queryKey: [
      "dashboard",
      "monthly",
      user?.id,
      year,
      month
    ],

    queryFn: async ({ signal }) => {
      const response =
        await api.get<ApiResponse<MonthlySummary>>(
          "/dashboard/monthly",
          {
            params: {
              year,
              month
            },
            signal
          }
        );

      return response.data.data;
    },

    enabled: Boolean(user)
  });

  const summary = analyticsQuery.data;

  const cards = summary
    ? [
        {
          label: "Monthly Income",
          value: formatCurrency(
            summary.totalIncome,
            summary.currency
          ),
          icon: ArrowDownLeft,
          color: "text-green-600",
          background: "bg-green-100"
        },
        {
          label: "Monthly Expenses",
          value: formatCurrency(
            summary.totalExpenses,
            summary.currency
          ),
          icon: ArrowUpRight,
          color: "text-red-600",
          background: "bg-red-100"
        },
        {
          label: "Monthly Balance",
          value: formatCurrency(
            summary.balance,
            summary.currency
          ),
          icon: Wallet,
          color:
            Number(summary.balance) < 0
              ? "text-red-600"
              : "text-blue-600",
          background: "bg-blue-100"
        },
        {
          label: "Savings Rate",
          value:
            summary.savingsRate === null
              ? "N/A"
              : `${summary.savingsRate}%`,
          icon: TrendingUp,
          color:
            Number(summary.savingsRate) < 0
              ? "text-red-600"
              : "text-purple-600",
          background: "bg-purple-100"
        }
      ]
    : [];

  return (
    <section className="space-y-5">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="text-2xl font-bold text-slate-900">
            Monthly Analytics
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Understand your financial performance
          </p>

        </div>

        <div>

          <label
            htmlFor="analyticsMonth"
            className="field-label"
          >
            Select Month
          </label>

          <input
            id="analyticsMonth"
            type="month"
            className="input"
            min="1900-01"
            max={currentMonth(timezone)}
            value={selectedMonth}
            onChange={event => {
              const value = event.target.value;

              if (
                /^\d{4}-(0[1-9]|1[0-2])$/.test(value) &&
                value >= "1900-01" &&
                value <= currentMonth(timezone)
              ) {
                setSelectedMonth(value);
              }
            }}
          />

        </div>

      </div>

      {analyticsQuery.isPending && (
        <div className="panel text-slate-500">
          Loading monthly analytics...
        </div>
      )}

      {analyticsQuery.isError && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-red-700"
        >

          <p>
            {getErrorMessage(analyticsQuery.error)}
          </p>

          <button
            className="mt-2 underline"
            onClick={() =>
              void analyticsQuery.refetch()
            }
          >
            Retry
          </button>

        </div>
      )}

      {summary && (

        <>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {cards.map(card => {

              const Icon = card.icon;

              return (

                <div
                  key={card.label}
                  className="panel"
                >

                  <div className="flex items-center justify-between gap-2">

                    <p className="text-sm font-medium text-slate-500">
                      {card.label}
                    </p>

                    <div
                      className={`rounded-full p-3 ${card.background} ${card.color}`}
                    >
                      <Icon size={22} />
                    </div>

                  </div>

                  <p
                    className={`mt-3 break-all text-2xl font-bold ${card.color}`}
                  >
                    {card.value}
                  </p>

                </div>

              );
            })}

          </div>

          <p className="text-sm text-slate-500">

            {summary.transactionCount} transactions
            this month

            {" · "}

            Currency: {summary.currency}

          </p>

          <div className="grid items-start gap-5 lg:grid-cols-2">

            <IncomeExpenseChart
              summary={summary}
            />

            <CategorySpendingChart
              summary={summary}
            />

          </div>

          <MonthlyTrendChart
            summary={summary}
          />

        </>

      )}

    </section>
  );
}