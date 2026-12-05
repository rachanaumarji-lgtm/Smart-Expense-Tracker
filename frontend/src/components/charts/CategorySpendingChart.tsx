import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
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

const fallbackColors = [
  "#2563eb",
  "#16a34a",
  "#f97316",
  "#9333ea",
  "#dc2626",
  "#0891b2",
  "#eab308"
];

export default function CategorySpendingChart({
  summary
}: Props) {
  const data = summary.categoryBreakdown
    .map((category, index) => ({
      ...category,

      value: Number(category.amount),

      fill: /^#[0-9a-fA-F]{6}$/.test(category.color)
        ? category.color
        : fallbackColors[
            index % fallbackColors.length
          ]
    }))
    .filter(category => category.value > 0);

  return (
    <section className="panel min-w-0">

      <h3 className="text-lg font-bold">
        Category-wise Spending
      </h3>

      <p className="mb-4 mt-1 text-sm text-slate-500">
        Understand where your money goes
      </p>

      {data.length === 0 ? (

        <div className="flex h-[250px] items-center justify-center text-center text-sm text-slate-500">

          No expenses recorded for this month.

        </div>

      ) : (

        <>

          <div className="h-[250px] w-full">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <PieChart>

                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={3}
                  stroke="none"
                >

                  {data.map(category => (
                    <Cell
                      key={category.categoryId}
                      fill={category.fill}
                    />
                  ))}

                </Pie>

                <Tooltip
                  formatter={value =>
                    formatCurrency(
                      Number(value),
                      summary.currency
                    )
                  }
                />

              </PieChart>

            </ResponsiveContainer>

          </div>

          <div className="space-y-3">

            {data.map(category => (

              <div
                key={category.categoryId}
                className="flex items-center justify-between gap-3"
              >

                <div className="flex min-w-0 items-center gap-2">

                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{
                      backgroundColor: category.fill
                    }}
                  />

                  <span className="truncate text-sm font-medium text-slate-700">

                    {category.name}

                  </span>

                  <span className="text-xs text-slate-400">

                    {category.percentage}%

                  </span>

                </div>

                <span className="text-right text-sm font-semibold text-slate-800">

                  {formatCurrency(
                    category.amount,
                    summary.currency
                  )}

                </span>

              </div>

            ))}

          </div>

        </>

      )}

    </section>
  );
}