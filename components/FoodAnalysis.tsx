"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import { formatCurrency } from "../lib/formatters";

const COLORS = [
  "#16a34a",
  "#22c55e",
  "#84cc16",
  "#65a30d",
  "#15803d",
  "#4ade80",
  "#a3e635",
  "#14532d",
];

export default function FoodAnalysis({
  foodData,
}: any) {

  const sortedFood =
    [...foodData].sort(
      (a, b) =>
        Number(b.amount) -
        Number(a.amount)
    );

  return (
    <div className="bg-white rounded-xl shadow p-6">

      <h2 className="text-2xl font-bold mb-4">
        Lebensmittelanalyse
      </h2>

      <div
        style={{
          width: "100%",
          height: 320,
        }}
      >
        <ResponsiveContainer>
          <PieChart>

            <Pie
              data={sortedFood}
              dataKey="amount"
              nameKey="category"
              outerRadius={100}
              label={false}
            >

              {sortedFood.map(
                (_: any, index: number) => (
                  <Cell
                    key={index}
                    fill={
                      COLORS[
                        index %
                        COLORS.length
                      ]
                    }
                  />
                )
              )}

            </Pie>

            <Tooltip
              formatter={(value: any) =>
                formatCurrency(value)
              }
            />

          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 space-y-2">

        {sortedFood.map(
          (
            item: any,
            index: number
          ) => (

            <div
              key={index}
              className="
                flex
                justify-between
                items-center
                text-sm
              "
            >

              <div className="flex items-center gap-2">

                <div
                  className="w-3 h-3 rounded"
                  style={{
                    backgroundColor:
                      COLORS[
                        index %
                        COLORS.length
                      ],
                  }}
                />

                <span>
                  {
                    item.category ??
                    item.name ??
                    "Unbekannt"
                  }
                </span>

              </div>

              <span className="font-semibold">
                {formatCurrency(
                  item.amount
                )}
              </span>

            </div>

          )
        )}

      </div>

    </div>
  );
}