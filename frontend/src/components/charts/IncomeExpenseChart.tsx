import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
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

export default function IncomeExpenseChart({
  summary
}: Props) {
  const data = [
    {
      name: "Income",
      amount: Number(summary.totalIncome),
      color: "#16a34a"
    },
    {
      name: "Expenses",
      amount: Number(summary.totalExpenses),
      color: "#dc2626"
    }
  ];

  return (
    <section className="panel min-w-0">

      <h3 className="text-lg font-bold">
        Income vs Expenses
      </h3>

      <p className="mb-5 mt-1 text-sm text-slate-500">
        Compare your monthly earnings and spending
      </p>

      <div className="h-[280px] w-full">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <BarChart
            data={data}
            margin={{
              top: 10,
              right: 15,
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
              dataKey="name"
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
              cursor={{
                fill: "#f1f5f9"
              }}
            />

            <Bar
              dataKey="amount"
              name="Amount"
              radius={[6, 6, 0, 0]}
              maxBarSize={90}
            >

              {data.map(item => (
                <Cell
                  key={item.name}
                  fill={item.color}
                />
              ))}

            </Bar>

          </BarChart>

        </ResponsiveContainer>

      </div>

    </section>
  );
}