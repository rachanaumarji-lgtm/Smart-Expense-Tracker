import { useQuery } from "@tanstack/react-query";

import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet
} from "lucide-react";

import api, {
  getErrorMessage
} from "../api/client";

import { useAuth } from "../context/AuthContext";

import { formatCurrency } from "../utils/format";

import type { ApiResponse } from "../types";

import Navbar from "../components/Navbar";
import TransactionForm from "../components/TransactionForm";
import TransactionTable from "../components/TransactionTable";
import MonthlyAnalytics from "../components/MonthlyAnalytics";
interface DashboardSummary {
  totalIncome: string;
  totalExpenses: string;
  balance: string;
  currency: string;
  transactionCount: number;
}

export default function Dashboard() {
  const { user } = useAuth();

  const summaryQuery = useQuery({
  refetchInterval: 60000,
  refetchOnWindowFocus: true,
    queryKey: [
      "dashboard",
      user?.id
    ],

    queryFn: async ({ signal }) => {
      const response =
        await api.get<ApiResponse<DashboardSummary>>(
          "/dashboard/summary",
          { signal }
        );

      return response.data.data;
    },

    enabled: Boolean(user)
  });

  const summary = summaryQuery.data;

  return (
    <div className="min-h-screen bg-slate-100">

      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-5 py-7">

        <div>

          <h2 className="text-3xl font-bold text-slate-900">
            Dashboard
          </h2>

          <p className="mt-2 text-slate-500">
            Welcome, {user?.name}. Here's your
            financial overview.
          </p>

        </div>

        {summaryQuery.isPending && (
          <div className="panel text-slate-500">
            Loading financial summary...
          </div>
        )}

        {summaryQuery.isError && (
          <div
            role="alert"
            className="rounded-xl bg-red-50 p-4 text-red-700"
          >

            <p>
              {getErrorMessage(summaryQuery.error)}
            </p>

            <button
              className="mt-2 underline"
              onClick={() =>
                void summaryQuery.refetch()
              }
            >
              Retry
            </button>

          </div>
        )}

        {summary && (

          <>

            <div className="grid gap-4 md:grid-cols-3">

              <div className="panel">

                <div className="flex items-center justify-between">

                  <p className="text-sm font-medium text-slate-500">
                    Total Income
                  </p>

                  <div className="rounded-full bg-green-100 p-3 text-green-600">
                    <ArrowDownLeft size={24} />
                  </div>

                </div>

                <p className="mt-3 break-all text-3xl font-bold text-green-600">

                  {formatCurrency(
                    summary.totalIncome,
                    summary.currency
                  )}

                </p>

                <p className="mt-2 text-xs text-slate-400">
                  All-time income
                </p>

              </div>

              <div className="panel">

                <div className="flex items-center justify-between">

                  <p className="text-sm font-medium text-slate-500">
                    Total Expenses
                  </p>

                  <div className="rounded-full bg-red-100 p-3 text-red-600">
                    <ArrowUpRight size={24} />
                  </div>

                </div>

                <p className="mt-3 break-all text-3xl font-bold text-red-600">

                  {formatCurrency(
                    summary.totalExpenses,
                    summary.currency
                  )}

                </p>

                <p className="mt-2 text-xs text-slate-400">
                  All-time spending
                </p>

              </div>

              <div className="panel">

                <div className="flex items-center justify-between">

                  <p className="text-sm font-medium text-slate-500">
                    Net Balance
                  </p>

                  <div className="rounded-full bg-blue-100 p-3 text-blue-600">
                    <Wallet size={24} />
                  </div>

                </div>

                <p
                  className={`mt-3 break-all text-3xl font-bold ${
                    Number(summary.balance) < 0
                      ? "text-red-600"
                      : "text-blue-600"
                  }`}
                >

                  {formatCurrency(
                    summary.balance,
                    summary.currency
                  )}

                </p>

                <p className="mt-2 text-xs text-slate-400">
                  Income minus expenses
                </p>

              </div>

            </div>

            <p className="text-sm text-slate-500">

              {summary.transactionCount} total transactions
              {" · "}
              Currency: {summary.currency}

            </p>

          </>

        )}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">

  <TransactionForm />

  <TransactionTable />

</div>

<MonthlyAnalytics />
      </main>

    </div>
  );
}