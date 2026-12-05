import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

import type {
  MonthlySummary
} from "../../types/analytics";

import {
  formatCurrency
} from "../../utils/format";

interface Props {
  summary: MonthlySummary;
}

export default function MonthlyTrendChart({
  summary
}: Props) {
  const data = summary.monthlyTrend.map(item => ({
    month: item.month,
    label: item.label,
    income: Number(item.income),
    expenses: Number(item.expenses),
    balance: Number(item.balance)
  }));

  return (
    <section className="panel min-w-0">

      <h3 className="text-lg font-bold">
        Six-Month Financial Trend
      </h3>

      <p className="mb-5 mt-1 text-sm text-slate-500">
        Track your income, expenses and balance over time
      </p>

      <div className="h-[320px] w-full">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <LineChart
            data={data}
            margin={{
              top: 10,
              right: 20,
              left: 5,
              bottom: 5
            }}
          >

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
            />

            <XAxis
              dataKey="label"
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={value =>
                new Intl.NumberFormat("en-IN", {
                  notation: "compact",
                  maximumFractionDigits: 1
                }).format(Number(value))
              }
            />

            <Tooltip
              formatter={value =>
                formatCurrency(
                  Number(value),
                  summary.currency
                )
              }
            />

            <Legend />

            <Line
              type="monotone"
              dataKey="income"
              name="Income"
              stroke="#16a34a"
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />

            <Line
              type="monotone"
              dataKey="expenses"
              name="Expenses"
              stroke="#dc2626"
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />

            <Line
              type="monotone"
              dataKey="balance"
              name="Balance"
              stroke="#2563eb"
              strokeWidth={3}
              strokeDasharray="5 5"
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />

          </LineChart>

        </ResponsiveContainer>

      </div>

    </section>
  );
}