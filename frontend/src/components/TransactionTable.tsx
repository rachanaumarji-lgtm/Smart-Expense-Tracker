import { useState } from "react";

import { useQuery } from "@tanstack/react-query";

import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  History
} from "lucide-react";

import api, {
  getErrorMessage
} from "../api/client";

import { useAuth } from "../context/AuthContext";

import {
  formatCurrency,
  formatDate
} from "../utils/format";

import type {
  Transaction,
  TransactionType,
  PaginatedResponse
} from "../types";

export default function TransactionTable() {
  const { user } = useAuth();

  const [page, setPage] = useState(1);

  const [type, setType] =
    useState<TransactionType | "">("");

  const transactionsQuery = useQuery({
    refetchInterval: 60000,
refetchOnWindowFocus: true,
    queryKey: [
      "transactions",
      user?.id,
      page,
      type
    ],

    queryFn: async ({ signal }) => {
      const response =
        await api.get<PaginatedResponse<Transaction>>(
          "/transactions",
          {
            params: {
              page,
              limit: 10,
              sort: "newest",
              ...(type ? { type } : {})
            },
            signal
          }
        );

      return response.data;
    },

    enabled: Boolean(user)
  });

  const transactions =
    transactionsQuery.data?.data ?? [];

  const pagination =
    transactionsQuery.data?.pagination;

  return (
    <section className="panel min-w-0">

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-2">

          <History
            className="text-blue-600"
            size={24}
          />

          <h2 className="text-xl font-bold">
            Recent Transactions
          </h2>

        </div>

        <select
          aria-label="Filter transactions"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          value={type}
          onChange={e => {
            setType(
              e.target.value as TransactionType | ""
            );

            setPage(1);
          }}
        >
          <option value="">
            All Transactions
          </option>

          <option value="INCOME">
            Income
          </option>

          <option value="EXPENSE">
            Expenses
          </option>

        </select>

      </div>

      {transactionsQuery.isPending && (
        <p className="py-8 text-center text-slate-500">
          Loading transactions...
        </p>
      )}

      {transactionsQuery.isError && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
        >

          <p>
            {getErrorMessage(
              transactionsQuery.error
            )}
          </p>

          <button
            className="mt-2 font-medium underline"
            onClick={() =>
              void transactionsQuery.refetch()
            }
          >
            Retry
          </button>

        </div>
      )}

      {transactionsQuery.isSuccess &&
        transactions.length === 0 && (

          <div className="py-10 text-center">

            <History
              size={40}
              className="mx-auto mb-3 text-slate-300"
            />

            <p className="font-medium text-slate-600">
              No transactions found
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Add a transaction or change your filter.
            </p>

          </div>
      )}

      {transactions.length > 0 && (

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead>

              <tr className="border-b border-slate-200 text-slate-500">

                <th className="px-3 py-3">
                  Description
                </th>

                <th className="px-3 py-3">
                  Category
                </th>

                <th className="px-3 py-3">
                  Date
                </th>

                <th className="px-3 py-3 text-right">
                  Amount
                </th>

              </tr>

            </thead>

            <tbody>

              {transactions.map(transaction => {

                const isIncome =
                  transaction.type === "INCOME";

                return (

                  <tr
                    key={transaction.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >

                    <td className="px-3 py-4">

                      <div className="flex items-center gap-3">

                        <div
                          className={`rounded-full p-2 ${
                            isIncome
                              ? "bg-green-100 text-green-600"
                              : "bg-red-100 text-red-600"
                          }`}
                        >

                          {isIncome ? (
                            <ArrowDownLeft size={18} />
                          ) : (
                            <ArrowUpRight size={18} />
                          )}

                        </div>

                        <div>

                          <p className="font-medium text-slate-800">

                            {transaction.description ||
                              transaction.category.name}

                          </p>

                          <p className="mt-1 text-xs text-slate-400">

                            {isIncome
                              ? "Income"
                              : "Expense"}

                          </p>

                        </div>

                      </div>

                    </td>

                    <td className="px-3 py-4">

                      <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs">

                        <span
                          className="h-2 w-2 rounded-full"
                          style={{
                            backgroundColor:
                              transaction.category.color
                          }}
                        />

                        {transaction.category.name}

                      </span>

                    </td>

                    <td className="whitespace-nowrap px-3 py-4 text-slate-500">

                      {formatDate(
                        transaction.date,
                        user?.timezone
                      )}

                    </td>

                    <td className="whitespace-nowrap px-3 py-4 text-right">

                      <p
                        className={`font-semibold ${
                          isIncome
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >

                        {isIncome ? "+" : "-"}

                        {formatCurrency(
                          transaction.baseAmount,
                          transaction.baseCurrency
                        )}

                      </p>

                      {transaction.currency !==
                        transaction.baseCurrency && (

                          <p className="mt-1 text-xs text-slate-400">

                            {formatCurrency(
                              transaction.amount,
                              transaction.currency
                            )}

                          </p>
                      )}

                    </td>

                  </tr>

                );
              })}

            </tbody>

          </table>

        </div>
      )}

      {pagination && pagination.total > 0 && (

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">

          <p className="text-sm text-slate-500">

            Page {pagination.page} of{" "}
            {pagination.totalPages}

            {" · "}

            {pagination.total} transactions

          </p>

          <div className="flex gap-2">

            <button
              aria-label="Previous page"
              disabled={!pagination.hasPreviousPage}
              onClick={() =>
                setPage(current =>
                  Math.max(1, current - 1)
                )
              }
              className="rounded-lg border border-slate-300 p-2 hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              aria-label="Next page"
              disabled={!pagination.hasNextPage}
              onClick={() =>
                setPage(current => current + 1)
              }
              className="rounded-lg border border-slate-300 p-2 hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>

          </div>

        </div>
      )}

    </section>
  );
}