"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth/session";
import { commet } from "@/lib/commet";
import { db } from "@/lib/db/drizzle";
import type { Member } from "@/lib/db/schema";
import { member, workspace } from "@/lib/db/schema";

export interface SubscriptionStatus {
  isPaid: boolean;
  subscriptionId?: string;
  status?: string;
  planName?: string;
  daysRemaining?: number;
  seatsUsed: number;
  seatsIncluded: number;
  seatOveragePrice?: number;
}

export async function getWorkspaceMembersAction(): Promise<Member[]> {
  try {
    const user = await getUser();
    if (!user) return [];

    const [ws] = await db
      .select()
      .from(workspace)
      .where(eq(workspace.ownerId, user.id))
      .limit(1);

    if (!ws) return [];

    return db
      .select()
      .from(member)
      .where(and(eq(member.workspaceId, ws.id), eq(member.status, "active")))
      .orderBy(member.invitedAt);
  } catch (error) {
    console.error("Error fetching workspace members:", error);
    return [];
  }
}

export async function inviteMemberAction(
  email: string,
  name?: string,
): Promise<{ success: boolean; error?: string; willBeCharged?: boolean }> {
  try {
    const user = await getUser();
    if (!user) {
      return { success: false, error: "Not authenticated" };
    }

    const memberAccess = await commet.featureAccess.get({
      customerId: user.id,
      code: "member",
    });
    const memberUsage =
      !("fallback" in memberAccess) && memberAccess.type === "seats"
        ? memberAccess.usage
        : undefined;
    if (!memberAccess.allowed || !memberUsage) {
      return {
        success: false,
        error: "Seat limit reached. Please upgrade your plan.",
      };
    }

    const [ws] = await db
      .select()
      .from(workspace)
      .where(eq(workspace.ownerId, user.id))
      .limit(1);

    if (!ws) {
      return { success: false, error: "Workspace not found" };
    }

    const [existing] = await db
      .select()
      .from(member)
      .where(
        and(
          eq(member.workspaceId, ws.id),
          eq(member.email, email),
          eq(member.status, "active"),
        ),
      )
      .limit(1);

    if (existing) {
      return { success: false, error: "Member already exists in your team" };
    }

    const [newMember] = await db
      .insert(member)
      .values({
        workspaceId: ws.id,
        email,
        name: name || null,
        role: "member",
        status: "active",
      })
      .returning();

    if (!newMember) {
      return { success: false, error: "Failed to add member" };
    }

    try {
      await commet.seats.add({
        customerId: user.id,
        featureCode: "member",
        count: 1,
      });
    } catch (error) {
      console.error("Failed to report seat to Commet:", error);
    }

    revalidatePath("/dashboard/team");
    revalidatePath("/dashboard");

    return {
      success: true,
      willBeCharged:
        memberUsage.remainingUnits === 0 && memberUsage.overage.enabled,
    };
  } catch (error) {
    console.error("Error inviting member:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unexpected error occurred",
    };
  }
}

export async function removeMemberAction(
  memberId: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await getUser();
    if (!user) {
      return { success: false, error: "Not authenticated" };
    }

    const [ws] = await db
      .select()
      .from(workspace)
      .where(eq(workspace.ownerId, user.id))
      .limit(1);

    if (!ws) {
      return { success: false, error: "Workspace not found" };
    }

    const [memberToRemove] = await db
      .select()
      .from(member)
      .where(
        and(
          eq(member.id, memberId),
          eq(member.workspaceId, ws.id),
          eq(member.status, "active"),
        ),
      )
      .limit(1);

    if (!memberToRemove) {
      return { success: false, error: "Member not found" };
    }

    if (memberToRemove.role === "owner") {
      return { success: false, error: "Cannot remove the workspace owner" };
    }

    await db
      .update(member)
      .set({
        status: "removed",
        removedAt: new Date(),
      })
      .where(eq(member.id, memberId));

    try {
      await commet.seats.remove({
        customerId: user.id,
        featureCode: "member",
        count: 1,
      });
    } catch (error) {
      console.error("Failed to report seat removal to Commet:", error);
    }

    revalidatePath("/dashboard/team");
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    console.error("Error removing member:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unexpected error occurred",
    };
  }
}

export async function checkSubscriptionStatusAction(): Promise<SubscriptionStatus> {
  const defaultStatus: SubscriptionStatus = {
    isPaid: false,
    seatsUsed: 0,
    seatsIncluded: 0,
  };

  try {
    const user = await getUser();
    if (!user) return defaultStatus;

    const result = await commet.subscriptions.getActive({
      customerId: user.id,
    });
    if (!result) {
      return defaultStatus;
    }

    const subscription = result;
    // past_due keeps access while Commet retries the payment.
    const isActive =
      subscription.status === "active" ||
      subscription.status === "trialing" ||
      subscription.status === "past_due";

    const seatResult = await commet.featureAccess.get({
      customerId: user.id,
      code: "member",
    });
    const seatUsage =
      !("fallback" in seatResult) && seatResult.type === "seats"
        ? seatResult.usage
        : undefined;

    return {
      isPaid: isActive,
      subscriptionId: subscription.id,
      status: subscription.status,
      planName: subscription.plan.name,
      daysRemaining: subscription.currentPeriod?.daysRemaining,
      seatsUsed: seatUsage?.unitsUsed ?? 0,
      seatsIncluded: seatUsage?.includedUnits ?? 0,
      seatOveragePrice: seatUsage?.overage.unitPrice
        ? seatUsage.overage.unitPrice.amount / 100
        : undefined,
    };
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "statusCode" in error &&
      error.statusCode === 429
    ) {
      console.warn("Rate limit reached - expected with frequent refreshes");
      return defaultStatus;
    }
    console.error("Error checking subscription status:", error);
    return defaultStatus;
  }
}
