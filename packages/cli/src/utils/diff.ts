import type { BillingConfig, Feature, Plan } from "@commet/node";
import chalk from "chalk";

type SdkPlanPrice = NonNullable<Plan["prices"]>[number];
type SdkPlanFeature = NonNullable<Plan["features"]>[number];

type RemoteFeature = Pick<Feature, "code" | "name" | "type" | "unitName">;
type RemotePlanPrice = Pick<SdkPlanPrice, "billingInterval" | "price"> &
  Partial<Pick<SdkPlanPrice, "isDefault">>;
type RemotePlanFeature = Pick<SdkPlanFeature, "code">;

interface RemotePlan {
  code: string;
  name: string;
  prices?: RemotePlanPrice[];
  features?: RemotePlanFeature[];
}

export interface RemoteState {
  features: RemoteFeature[];
  plans: RemotePlan[];
}

interface FeatureChange {
  code: string;
  action: "create" | "update" | "unchanged";
  changes?: string[];
}

interface PlanChange {
  code: string;
  action: "create" | "update" | "unchanged";
  changes?: string[];
}

export interface ConfigDiff {
  features: {
    changes: FeatureChange[];
    unmanaged: string[];
  };
  plans: {
    changes: PlanChange[];
    unmanaged: string[];
  };
  hasChanges: boolean;
}

function formatMinorUnits(amount: number): string {
  return `$${(amount / 100).toFixed(2)}`;
}

export function computeDiff(
  config: BillingConfig,
  remote: RemoteState,
): ConfigDiff {
  const remoteFeatureMap = new Map(remote.features.map((f) => [f.code, f]));
  const remotePlanMap = new Map(remote.plans.map((p) => [p.code, p]));

  const featureChanges: FeatureChange[] = [];
  for (const [code, localFeature] of Object.entries(config.features)) {
    const remoteFeature = remoteFeatureMap.get(code);
    if (!remoteFeature) {
      featureChanges.push({ code, action: "create" });
      continue;
    }

    const changes: string[] = [];
    if (remoteFeature.name !== localFeature.name) {
      changes.push(`name: "${remoteFeature.name}" → "${localFeature.name}"`);
    }
    if (remoteFeature.type !== localFeature.type) {
      changes.push(
        `type: "${remoteFeature.type}" → "${localFeature.type}" (BLOCKED)`,
      );
    }
    if (
      "unitName" in localFeature &&
      (remoteFeature.unitName ?? undefined) !== localFeature.unitName
    ) {
      changes.push(
        `unitName: "${remoteFeature.unitName ?? ""}" → "${localFeature.unitName}"`,
      );
    }

    featureChanges.push(
      changes.length > 0
        ? { code, action: "update", changes }
        : { code, action: "unchanged" },
    );
  }

  const unmanagedFeatures = remote.features
    .filter((f) => !config.features[f.code])
    .map((f) => f.code);

  const planChanges: PlanChange[] = [];
  for (const [code, localPlan] of Object.entries(config.plans)) {
    const remotePlan = remotePlanMap.get(code);
    if (!remotePlan) {
      planChanges.push({ code, action: "create" });
      continue;
    }

    const changes: string[] = [];
    if (remotePlan.name !== localPlan.name) {
      changes.push(`name: "${remotePlan.name}" → "${localPlan.name}"`);
    }

    const remotePrices = remotePlan.prices ?? [];
    const remoteDefaultInterval =
      remotePrices.find((p) => p.isDefault)?.billingInterval ?? null;
    if (
      localPlan.defaultInterval &&
      remoteDefaultInterval !== localPlan.defaultInterval
    ) {
      changes.push(
        `defaultInterval: "${remoteDefaultInterval ?? "none"}" → "${localPlan.defaultInterval}"`,
      );
    }

    const localPriceMap = new Map(localPlan.prices.map((p) => [p.interval, p]));
    const remotePriceMap = new Map(
      remotePrices.map((p) => [p.billingInterval, p]),
    );

    // Plan prices are in the currency's minor unit (cents for USD).
    for (const [interval, localPrice] of localPriceMap) {
      const remotePrice = remotePriceMap.get(interval);
      if (!remotePrice) {
        changes.push(
          `price ${interval}: new (${formatMinorUnits(localPrice.amount)})`,
        );
      } else if (remotePrice.price !== localPrice.amount) {
        changes.push(
          `price ${interval}: ${formatMinorUnits(remotePrice.price)} → ${formatMinorUnits(localPrice.amount)}`,
        );
      }
    }

    if (localPlan.features) {
      const remotePlanFeatureMap = new Map(
        (remotePlan.features ?? []).map((f) => [f.code, f]),
      );
      for (const featureCode of Object.keys(localPlan.features)) {
        if (!remotePlanFeatureMap.has(featureCode)) {
          changes.push(`feature ${featureCode}: new`);
        }
      }
    }

    planChanges.push(
      changes.length > 0
        ? { code, action: "update", changes }
        : { code, action: "unchanged" },
    );
  }

  const unmanagedPlans = remote.plans
    .filter((p) => !config.plans[p.code])
    .map((p) => p.code);

  const hasChanges =
    featureChanges.some((c) => c.action !== "unchanged") ||
    planChanges.some((c) => c.action !== "unchanged");

  return {
    features: { changes: featureChanges, unmanaged: unmanagedFeatures },
    plans: { changes: planChanges, unmanaged: unmanagedPlans },
    hasChanges,
  };
}

export function formatDiff(diff: ConfigDiff): string {
  const lines: string[] = [];

  lines.push(chalk.bold("\nFeatures:"));
  for (const change of diff.features.changes) {
    if (change.action === "create") {
      lines.push(chalk.green(`  + ${change.code}`));
    } else if (change.action === "update") {
      lines.push(chalk.yellow(`  ~ ${change.code}`));
      for (const c of change.changes ?? []) {
        lines.push(chalk.dim(`      ${c}`));
      }
    } else {
      lines.push(chalk.dim(`    ${change.code}`));
    }
  }
  if (diff.features.unmanaged.length > 0) {
    lines.push(
      chalk.dim(
        `  ? unmanaged: ${diff.features.unmanaged.join(", ")} (not in config, left as-is)`,
      ),
    );
  }

  lines.push(chalk.bold("\nPlans:"));
  for (const change of diff.plans.changes) {
    if (change.action === "create") {
      lines.push(chalk.green(`  + ${change.code}`));
    } else if (change.action === "update") {
      lines.push(chalk.yellow(`  ~ ${change.code}`));
      for (const c of change.changes ?? []) {
        lines.push(chalk.dim(`      ${c}`));
      }
    } else {
      lines.push(chalk.dim(`    ${change.code}`));
    }
  }
  if (diff.plans.unmanaged.length > 0) {
    lines.push(
      chalk.dim(
        `  ? unmanaged: ${diff.plans.unmanaged.join(", ")} (not in config, left as-is)`,
      ),
    );
  }

  return lines.join("\n");
}
