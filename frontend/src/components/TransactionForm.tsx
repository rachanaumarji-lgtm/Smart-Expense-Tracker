import { useState } from "react";
import type { FormEvent } from "react";

import {
  useQuery,
  useMutation,
  useQueryClient
} from "@tanstack/react-query";

import { PlusCircle } from "lucide-react";

import api, {
  getErrorMessage
} from "../api/client";

import { useAuth } from "../context/AuthContext";

import { localDateTime } from "../utils/format";

import type {
  TransactionType,
  Category,
  Transaction,
  CreateTransactionInput,
  PaginatedResponse,
  ApiResponse
} from "../types";

const currencies = [
  "INR",
  "USD",
  "EUR",
  "GBP",
  "JPY",
  "CAD",
  "AUD",
  "AED",
  "SGD"
];

export default function TransactionForm() {
  const { user } = useAuth();

  const queryClient = useQueryClient();

  const [type, setType] =
    useState<TransactionType>("EXPENSE");

  const [categoryId, setCategoryId] =
    useState("");

  const [amount, setAmount] =
    useState("");

  const [currency, setCurrency] =
    useState(user?.baseCurrency || "INR");

  const [description, setDescription] =
    useState("");

  const [date, setDate] =
    useState(localDateTime());

  const [formError, setFormError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const categoriesQuery = useQuery({
    queryKey: [
      "categories",
      user?.id,
      type
    ],

    queryFn: async ({ signal }) => {
      const categories: Category[] = [];

      let page = 1;
      let hasNextPage = true;

      while (hasNextPage) {
        const response =
          await api.get<PaginatedResponse<Category>>(
            "/categories",
            {
              params: {
                type,
                page,
                limit: 100
              },
              signal
            }
          );

        categories.push(
          ...response.data.data
        );

        hasNextPage =
          response.data.pagination.hasNextPage;

        page++;
      }

      return categories;
    },

    enabled: Boolean(user)
  });

  const mutation = useMutation({
    mutationFn: async (
      data: CreateTransactionInput
    ) => {
      const response =
        await api.post<ApiResponse<Transaction>>(
          "/transactions",
          data
        );

      return response.data.data;
    },

    onSuccess: () => {
      setAmount("");
      setDescription("");
      setDate(localDateTime());
      setFormError("");

      setSuccess(
        "Transaction added successfully!"
      );

      void queryClient.invalidateQueries({
        queryKey: ["transactions"]
      });

      void queryClient.invalidateQueries({
        queryKey: ["dashboard"]
      });

      void queryClient.invalidateQueries({
        queryKey: ["budgets"]
      });
    },

    onError: error => {
      setFormError(getErrorMessage(error));
    }
  });

  function changeType(
    newType: TransactionType
  ) {
    setType(newType);
    setCategoryId("");
    setSuccess("");
    setFormError("");
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setFormError("");
    setSuccess("");

    if (!categoryId) {
      setFormError(
        "Please select a category"
      );
      return;
    }

    if (
      !/^\d{1,16}(\.\d{1,4})?$/.test(amount) ||
      Number(amount) <= 0
    ) {
      setFormError(
        "Please enter a valid positive amount"
      );
      return;
    }

    const transactionDate = new Date(date);

    if (
      !Number.isFinite(
        transactionDate.getTime()
      ) ||
      transactionDate.getTime() > Date.now()
    ) {
      setFormError(
        "Please enter a valid transaction date"
      );
      return;
    }

    mutation.mutate({
      categoryId,
      type,
      amount,
      currency,
      description: description.trim(),
      date: transactionDate.toISOString()
    });
  }

  return (
    <section className="panel">

      <div className="mb-5 flex items-center gap-2">

        <PlusCircle
          className="text-blue-600"
          size={24}
        />

        <h2 className="text-xl font-bold">
          Add Transaction
        </h2>

      </div>

      {formError && (
        <div
          role="alert"
          className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {formError}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700"
        >
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >

        <fieldset
          disabled={mutation.isPending}
          className="space-y-4"
        >

          <div>

            <label className="field-label">
              Transaction Type
            </label>

            <div className="grid grid-cols-2 gap-2">

              <button
                type="button"
                aria-pressed={type === "EXPENSE"}
                onClick={() => changeType("EXPENSE")}
                className={`rounded-lg border px-4 py-2 font-medium ${
                  type === "EXPENSE"
                    ? "border-red-500 bg-red-50 text-red-700"
                    : "border-slate-300 text-slate-600"
                }`}
              >
                Expense
              </button>

              <button
                type="button"
                aria-pressed={type === "INCOME"}
                onClick={() => changeType("INCOME")}
                className={`rounded-lg border px-4 py-2 font-medium ${
                  type === "INCOME"
                    ? "border-green-500 bg-green-50 text-green-700"
                    : "border-slate-300 text-slate-600"
                }`}
              >
                Income
              </button>

            </div>

          </div>

          <div>

            <label
              htmlFor="category"
              className="field-label"
            >
              Category
            </label>

            <select
              id="category"
              className="input"
              value={categoryId}
              onChange={e =>
                setCategoryId(e.target.value)
              }
              disabled={
                categoriesQuery.isPending ||
                categoriesQuery.isError
              }
              required
            >

              <option value="">
                {categoriesQuery.isPending
                  ? "Loading categories..."
                  : "Select category"}
              </option>

              {categoriesQuery.data?.map(
                category => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                )
              )}

            </select>

            {categoriesQuery.isError && (
              <div className="mt-2 text-sm text-red-600">

                {getErrorMessage(
                  categoriesQuery.error
                )}

                <button
                  type="button"
                  className="ml-2 underline"
                  onClick={() =>
                    void categoriesQuery.refetch()
                  }
                >
                  Retry
                </button>

              </div>
            )}

          </div>

          <div className="grid grid-cols-2 gap-3">

            <div>

              <label
                htmlFor="amount"
                className="field-label"
              >
                Amount
              </label>

              <input
                id="amount"
                type="text"
                inputMode="decimal"
                className="input"
                placeholder="0.00"
                value={amount}
                maxLength={21}
                onChange={e =>
                  setAmount(e.target.value)
                }
                required
              />

            </div>

            <div>

              <label
                htmlFor="currency"
                className="field-label"
              >
                Currency
              </label>

              <select
                id="currency"
                className="input"
                value={currency}
                onChange={e =>
                  setCurrency(e.target.value)
                }
              >

                {currencies.map(code => (
                  <option
                    key={code}
                    value={code}
                  >
                    {code}
                  </option>
                ))}

              </select>

            </div>

          </div>

          {currency !== user?.baseCurrency && (
            <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
              This transaction will automatically
              be converted to {user?.baseCurrency}.
            </div>
          )}

          <div>

            <label
              htmlFor="description"
              className="field-label"
            >
              Description (optional)
            </label>

            <textarea
              id="description"
              className="input resize-y"
              placeholder="What was this transaction for?"
              rows={3}
              maxLength={500}
              value={description}
              onChange={e =>
                setDescription(e.target.value)
              }
            />

          </div>

          <div>

            <label
              htmlFor="transactionDate"
              className="field-label"
            >
              Date and Time
            </label>

            <input
              id="transactionDate"
              type="datetime-local"
              className="input"
              value={date}
              max={localDateTime()}
              onChange={e =>
                setDate(e.target.value)
              }
              required
            />

          </div>

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={
              mutation.isPending ||
              categoriesQuery.isPending ||
              categoriesQuery.isError ||
              !categoryId
            }
          >
            {mutation.isPending
              ? "Adding Transaction..."
              : "Add Transaction"}
          </button>

        </fieldset>

      </form>

    </section>
  );
}