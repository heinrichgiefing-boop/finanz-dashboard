"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const COLORS = [
  "#2563eb",
  "#16a34a",
  "#dc2626",
  "#ca8a04",
  "#7c3aed",
  "#0891b2",
  "#ea580c",
  "#4b5563",
];

export default function CategoryPieChart({
  data,
}: any) {

  const topCategories =
    [...data]
      .sort(
        (a, b) =>
          b.amount - a.amount
      )
      .slice(0, 10);

  return (
    <div className="bg-white rounded-xl shadow p-6 mt-8">

      <h2 className="text-2xl font-bold mb-4">
        Kategorien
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
              data={topCategories}
              dataKey="amount"
              nameKey="category"
              outerRadius={100}
              label={false}
            >

              {topCategories.map(
                (
                  _: any,
                  index: number
                ) => (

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

            <Tooltip />

          </PieChart>

        </ResponsiveContainer>

      </div>

      <div className="mt-6 space-y-2">

        {topCategories.map(
          (
            item: any,
            index: number
          ) => (

            <div
              key={item.category}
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
                  {item.category}
                </span>

              </div>

              <span className="font-semibold">
                €
                {" "}
                {Number(
                  item.amount
                ).toFixed(2)}
              </span>

            </div>

          )
        )}

      </div>

    </div>
  );
}