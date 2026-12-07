import assert from "node:assert/strict";
import test from "node:test";
import { computeDiff } from "./diff";

test("plan price changes are shown from minor units (cents)", () => {
  const diff = computeDiff(
    {
      features: {},
      plans: {
        pro: {
          name: "Pro",
          prices: [
            { interval: "monthly", amount: 4900 },
            { interval: "yearly", amount: 49000 },
          ],
        },
      },
    },
    {
      features: [],
      plans: [
        {
          code: "pro",
          name: "Pro",
          prices: [{ billingInterval: "monthly", price: 2900 }],
        },
      ],
    },
  );

  const pro = diff.plans.changes.find((change) => change.code === "pro");
  assert.deepEqual(pro?.changes, [
    "price monthly: $29.00 → $49.00",
    "price yearly: new ($490.00)",
  ]);
});
