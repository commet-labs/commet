import type { RequestOptions } from "../types/common";
import type { SubscriptionStatus } from "../types/enums";
import type {
  BalanceAdjustment,
  BalanceTopup,
  CreatedSubscription,
  CreditGrant,
  DeletedSubscriptionAddon,
  PaymentMethodUpdateCheckout,
  PlanChange,
  PrepaidPeriodsCheckout,
  PreviewChange,
  ReactivatedSubscription,
  RecoveryLink,
  Subscription,
  SubscriptionAddon,
  SubscriptionAutoTopUp,
  SubscriptionResume,
  SubscriptionSummary,
} from "../types/models";
import type { CommetHTTPClient } from "../utils/http";

export interface DeactivateAddonParams {
  id: string;
  addonId: string;
}

export interface ActivateAddonParams {
  id: string;
  addonId: string;
  /** Where the customer returns after paying. When it is set and the subscription has no saved payment method, or the saved method is declined or asks for authentication, the response has status `requires_checkout` and a `checkoutUrl` where the customer pays this purchase and saves the method in one step. Without it, the request is rejected in both cases. A saved method is always charged directly first, and a payment that fails for any other reason is rejected either way. */
  successUrl?: string;
}

export interface GetSubscriptionAutoTopUpParams {
  id: string;
}

export interface UpdateSubscriptionAutoTopUpParams {
  id: string;
  enabled?: boolean;
  threshold?: number;
  /** Credits each top-up buys. Credits plans only. */
  quantity?: number;
  /** Minor units of the subscription currency each top-up adds. Balance plans only. */
  amount?: number;
  maxPerPeriod?: number;
}

export interface AdjustBalanceParams {
  id: string;
  amount: number;
  reason?: string;
  type?: "credits" | "balance";
}

export interface TopupBalanceParams {
  id: string;
  /** The amount to add, in minor units of the subscription currency (cents; whole units for zero-decimal currencies). */
  amount: number;
  /** Where the customer returns after paying. When it is set and the subscription has no saved payment method, or the saved method is declined or asks for authentication, the response has status `requires_checkout` and a `checkoutUrl` where the customer pays this purchase and saves the method in one step. Without it, the request is rejected in both cases. A saved method is always charged directly first, and a payment that fails for any other reason is rejected either way. */
  successUrl?: string;
}

export interface CancelSubscriptionParams {
  id: string;
  reason?: string;
  immediate?: boolean;
}

export interface ChangePlanParams {
  id: string;
  newBillingInterval?:
    | "weekly"
    | "monthly"
    | "quarterly"
    | "semiannual"
    | "yearly";
  successUrl?: string;
  /** Cannot be combined with `promoCode`. */
  offerId?: string;
  /** Promo code whose Offer prices the change, validated with the checkout's rules: a code the checkout would refuse returns 400 validation_error with the checkout's reason in details.reason. Cannot be combined with `offerId`. */
  promoCode?: string;
  /** Trial days for a subscription moving from a free plan to a paid plan, replacing the price's trial; 0 starts no trial. Honored even when the customer had the plan before. When the price's trial needs no payment method, the trial starts at once. Otherwise the response carries a checkoutUrl where the customer saves a payment method with nothing charged: the free plan stays until then, and the trial starts when it is saved. Any Offer or promo code starts at the first charge after the trial; with a trial that needs no payment method, neither is accepted. Rejected for any other change. */
  customTrialDays?: number;
  /** When a change between two paid plans applies; it also allows any plan of your organization, inside or outside the subscription's plan group. now charges the saved payment method at once: the new price, minus the unused days of the current period, plus the current plan's extra usage so far, and a new billing period starts. What the unused days are worth beyond that stays as customer credit. period_end charges nothing now: at the renewal the subscription moves to the new plan and pays its full price plus the extra usage of the period that ends, with the included amounts and prices of the plan it leaves. With either value, changing to a plan that does not fit the seats the customer uses is refused at once with 409 seat_limit_exceeded. When omitted, the plans must be in the same plan group and their order and the billing interval decide. A change from a free plan accepts only now, and one from a paid plan to a free plan only period_end; the opposite returns 400 validation_error. */
  effective?: "now" | "period_end";
  /** The plan's ID (`pln_…`) or its code. Cannot be combined with `planCode`. */
  newPlanId?: string;
  /** Code of the destination plan, or `<plan code>:<experiment code>` to change to the experiment's latest version while it runs (the plan's current version once the experiment is won or archived). Same rules as planCode on subscription creation. Cannot be combined with `newPlanId`. */
  planCode?: string;
  /** Public ID of a published version of the destination plan, current or not, including a running experiment's versions. The change is priced, checked out and activated on that version. Only for an immediate change to another paid plan, and not with an experiment code. When omitted, the change lands on the plan's current version, or the version its experiment code sells. Requires `newPlanId` or `planCode`. */
  planVersionId?: string;
}

export interface ChangeSubscriptionVersionParams {
  id: string;
  /** A published version of the subscription's plan. */
  planVersionId: string;
  /** now changes features, limits and the included credits or balance at once (the included difference is added to or subtracted from the plan credits or plan balance: an increase first pays any plan-part debt, a decrease never creates new debt, and purchased credits and purchased balance are untouched) and charges the new price from the next renewal. period_end changes everything at the next renewal. There is never a proration charge or refund. */
  effective: "now" | "period_end";
  /** usd to charge the subscription in USD from its next renewal when the version does not sell the currency it pays, or the USD price of its country: it pays the version's USD price for its country, or the USD base price. The whole move then happens at that renewal, even with effective now. Rejected with missing_regional_price when the version still sells what the subscription pays or for another currency, and with a currency_held_by code naming what keeps it in its currency: currency_held_by_payment_method (it pays through dLocal), currency_held_by_customer_credit, currency_held_by_balance_plan, currency_held_by_fixed_amount_discount, currency_held_by_prepaid_period or currency_held_by_scheduled_pause. */
  currency?: string;
}

export interface PurchaseCreditsParams {
  id: string;
  /** Deprecated. Credit packs no longer exist: a purchase with a credit pack is rejected with credit_pack_not_found and charges nothing. Send quantity instead. Required unless `quantity` is sent. Cannot be combined with `quantity`. */
  creditPackId?: string;
  /** Required unless `creditPackId` is sent. Cannot be combined with `creditPackId`. */
  quantity?: number;
  /** Where the customer returns after paying. When it is set and the subscription has no saved payment method, or the saved method is declined or asks for authentication, the response has status `requires_checkout` and a `checkoutUrl` where the customer pays this purchase and saves the method in one step. Without it, the request is rejected in both cases. A saved method is always charged directly first, and a payment that fails for any other reason is rejected either way. */
  successUrl?: string;
}

export interface ExtendSubscriptionTrialParams {
  id: string;
  /**
   * When the trial ends instead. Must be after the current trial end and after now, and at most 730 days from now. Sending the current trial end changes nothing.
   * @format date-time
   */
  trialEndsAt: string;
}

export interface ApplySubscriptionOfferParams {
  id: string;
  offerId: string;
  /**
   * Only for a pending payment checkout, and later than the current time.
   * @format date-time
   */
  expiresAt?: string;
}

export interface RemoveSubscriptionOfferParams {
  id: string;
}

export interface PauseSubscriptionParams {
  id: string;
  mode: "immediate" | "period_end";
  durationDays: number | null;
}

export interface UpdateSubscriptionPauseParams {
  id: string;
  durationDays: number | null;
}

export interface RevokeSubscriptionPauseParams {
  id: string;
}

export interface UpdatePaymentMethodParams {
  id: string;
  successUrl?: string;
}

export interface CreatePrepaidPeriodsCheckoutParams {
  id: string;
  /** Active subscriptions: billing periods to add after the last paid period. Pending-payment subscriptions: total billing periods the first payment covers, including the current one. */
  periods: number;
  /** Offer applied from the first added period for its full configured duration. Active subscriptions only; assign an Offer to a pending-payment subscription with PUT /subscriptions/{id}/offer. */
  offerId?: string;
  successUrl?: string;
}

export interface PreviewChangePlanParams {
  id: string;
  billingInterval?:
    | "weekly"
    | "monthly"
    | "quarterly"
    | "semiannual"
    | "yearly"
    | "one_time";
  /** Cannot be combined with `promoCode`. */
  offerId?: string;
  /** Promo code whose Offer prices the change, validated with the checkout's rules: a code the checkout would refuse returns 400 validation_error with the checkout's reason in details.reason. Cannot be combined with `offerId`. */
  promoCode?: string;
  /** Trial days for a subscription moving from a free plan to a paid plan, replacing the price's trial; 0 starts no trial. Honored even when the customer had the plan before. When the price's trial needs no payment method, the trial starts at once. Otherwise the response carries a checkoutUrl where the customer saves a payment method with nothing charged: the free plan stays until then, and the trial starts when it is saved. Any Offer or promo code starts at the first charge after the trial; with a trial that needs no payment method, neither is accepted. Rejected for any other change. */
  customTrialDays?: number;
  /** When a change between two paid plans applies; it also allows any plan of your organization, inside or outside the subscription's plan group. now charges the saved payment method at once: the new price, minus the unused days of the current period, plus the current plan's extra usage so far, and a new billing period starts. What the unused days are worth beyond that stays as customer credit. period_end charges nothing now: at the renewal the subscription moves to the new plan and pays its full price plus the extra usage of the period that ends, with the included amounts and prices of the plan it leaves. With either value, changing to a plan that does not fit the seats the customer uses is refused at once with 409 seat_limit_exceeded. When omitted, the plans must be in the same plan group and their order and the billing interval decide. A change from a free plan accepts only now, and one from a paid plan to a free plan only period_end; the opposite returns 400 validation_error. */
  effective?: "now" | "period_end";
  /** The plan's ID (`pln_…`) or its code. Required unless `planCode` is sent. Cannot be combined with `planCode`. */
  planId?: string;
  /** Code of the destination plan, or `<plan code>:<experiment code>` to change to the experiment's latest version while it runs (the plan's current version once the experiment is won or archived). Same rules as planCode on subscription creation. Required unless `planId` is sent. Cannot be combined with `planId`. */
  planCode?: string;
  /** Public ID of a published version of the destination plan, current or not, including a running experiment's versions. The change is priced, checked out and activated on that version. Only for an immediate change to another paid plan, and not with an experiment code. When omitted, the change lands on the plan's current version, or the version its experiment code sells. */
  planVersionId?: string;
}

export interface ReactivateSubscriptionParams {
  id: string;
  offerId?: string;
}

export interface CreateSubscriptionRecoveryLinkParams {
  id: string;
}

export interface ResumeSubscriptionParams {
  id: string;
}

export interface GetSubscriptionParams {
  id: string;
}

export interface RevokeScheduledPlanChangeParams {
  id: string;
}

export interface RevokeScheduledVersionChangeParams {
  id: string;
}

export interface UncancelSubscriptionParams {
  id: string;
}

export interface GetActiveSubscriptionParams {
  customerId: string;
}

export interface ListSubscriptionsParams {
  cursor?: string;
  limit?: number;
  customerId?: string;
  status?: SubscriptionStatus;
  planVersionId?: string;
}

export interface CreateSubscriptionParams {
  customerId: string;
  billingInterval?:
    | "weekly"
    | "monthly"
    | "quarterly"
    | "semiannual"
    | "yearly"
    | "one_time"
    | null;
  /** Public price ID. When omitted, Commet selects the default price for the billing interval. */
  priceId?: string;
  initialSeats?: Record<string, number>;
  /** Payment provider name or exact public payment connection ID for the initial checkout. Overrides country routing when present. Not available on free plans or with a free trial that requires no payment method. */
  provider?: "stripe" | "commet" | "dlocal" | string;
  /** Payment methods the initial checkout may offer. Restricts what the checkout already offers for the buyer's country, currency and payment connection; it never enables a method the connection does not have and never changes routing. When none of them is available to the buyer, the checkout shows that it cannot accept payments. Not available on free plans or with a free trial that requires no payment method. */
  paymentMethodTypes?: Array<
    | "card"
    | "mercado_pago"
    | "oxxo"
    | "google_pay"
    | "smartpix"
    | "apple_pay"
    | "link"
    | "nequi"
  >;
  name?: string;
  /** @format date-time */
  startDate?: string;
  successUrl?: string;
  /** Billing periods of the subscription's interval paid with the first payment, including the current one. Defaults to 1. The interval does not change: each paid period renews at zero and the subscription renews normally after the last one unless `cancelAtPeriodEnd` is true. Above 1, needs a paid recurring price, cannot take an Offer whose phases bill on another interval and cannot be combined with `customTrialDays` above 0. */
  prepaidPeriods?: number;
  /** Schedules the cancellation from creation so the subscription ends after its last paid period and never renews with any payment method. When the plan's group has a default free plan, it moves to that plan then instead of ending. When true, needs a paid recurring price and cannot be combined with `customTrialDays` above 0. */
  cancelAtPeriodEnd?: boolean;
  /** Public ID of a published version of the plan, current or not, including an experiment's versions. The subscription is created on that version and stays on it: checkout charges its price and activation grants its credits and add-ons. When omitted, the subscription gets the current version, or the version an experiment code (planCode `<plan code>:<experiment code>`) sells. Cannot be combined with an experiment code in `planCode`. */
  planVersionId?: string;
  /** Cannot be combined with `promoCode`. Cannot be combined with `cardPromotionId`. */
  offerId?: string;
  /** Cannot be combined with `offerId`. Cannot be combined with `cardPromotionId`. */
  promoCode?: string;
  /** Trial length in days, replacing the price's trial. A customer who already had this plan, in a trial or paying, gets no trial and goes through the regular checkout. Above 0, cannot be combined with `prepaidPeriods` above 1 or with `cancelAtPeriodEnd` true. Cannot be combined with `cardPromotionId`. */
  customTrialDays?: number;
  /** Cannot be `true` with `cardPromotionId`. */
  skipTrial?: boolean;
  /** Public card promotion ID. The offer is shown immediately and remains conditional on card eligibility until checkout confirmation. Cannot be combined with `offerId`. Cannot be combined with `promoCode`. Cannot be combined with `customTrialDays`. Cannot be used when `skipTrial` is `true`. */
  cardPromotionId?: string;
  /** Required unless `planCode` is sent. Cannot be combined with `planCode`. */
  planId?: string;
  /** The plan code, or an experiment code as `<plan code>:<experiment code>` to sell the version the experiment sells. Required unless `planId` is sent. Cannot be combined with `planId`. */
  planCode?: string;
}

export class SubscriptionsResource {
  constructor(private httpClient: CommetHTTPClient) {}

  /** Deactivate an add-on from a subscription. */
  async deactivateAddon(
    params: DeactivateAddonParams,
    options?: RequestOptions,
  ): Promise<DeletedSubscriptionAddon> {
    const { id, addonId } = params;
    return this.httpClient.delete(
      `/subscriptions/${id}/addons/${addonId}`,
      undefined,
      options,
    );
  }

  /** Activate an add-on on a subscription. Creates the activation invoice and charges a prorated amount for the current billing period; the add-on is active once the payment is confirmed. During a trial, a prorated amount below the currency's minimum charge is not charged: with a saved payment method the add-on is active at once, and the first charge after the trial bills it in full. Send successUrl to receive, when there is no saved payment method or it is declined, a checkout that charges the activation and saves the method. Rejected with 409 subscription_not_active when the subscription is not active or trialing, before anything is charged, and with 409 while the add-on is active or an activation of it is still processing. An add-on that the subscription's plan version does not sell is rejected with addon_unavailable. */
  async activateAddon(
    params: ActivateAddonParams,
    options?: RequestOptions,
  ): Promise<SubscriptionAddon> {
    const { id, ...rest } = params;
    return this.httpClient.post(`/subscriptions/${id}/addons`, rest, options);
  }

  /** Read whether the subscription tops up automatically with its saved payment method when its available credits or balance reach a threshold, with the top-ups used this period and the last failure. */
  async getAutoTopUp(
    params: GetSubscriptionAutoTopUpParams,
    options?: RequestOptions,
  ): Promise<SubscriptionAutoTopUp> {
    const { id } = params;
    return this.httpClient.get(
      `/subscriptions/${id}/auto-top-up`,
      undefined,
      options,
    );
  }

  /** Turn automatic top-ups on or off and set the threshold, the size of each top-up and the maximum top-ups per period. Send only the fields that change. On a credits plan each top-up buys `quantity` credits; on a balance plan it adds `amount` in minor units of the subscription currency. Each top-up is charged at the plan's volume price its size reaches, plus tax, and `threshold` is in the same minor units. Enabling requires a plan that sells credits or has balance top-ups on. The size must be at least the plan's minimum when auto top-up is enabled or when the size changes, so turning it off keeps working after the minimum rises. Saving it enabled resumes a paused auto top-up. */
  async updateAutoTopUp(
    params: UpdateSubscriptionAutoTopUpParams,
    options?: RequestOptions,
  ): Promise<SubscriptionAutoTopUp> {
    const { id, ...rest } = params;
    return this.httpClient.patch(
      `/subscriptions/${id}/auto-top-up`,
      rest,
      options,
    );
  }

  /** Adjust a subscription's balance or credits by a signed amount. Positive adds, negative subtracts. */
  async adjustBalance(
    params: AdjustBalanceParams,
    options?: RequestOptions,
  ): Promise<BalanceAdjustment> {
    const { id, ...rest } = params;
    return this.httpClient.post(
      `/subscriptions/${id}/balance/adjust`,
      rest,
      options,
    );
  }

  /** Top up a balance subscription. Creates the top-up invoice and charges the customer's payment method for the amount, at the plan's volume price when the amount reaches one (the whole amount pays the highest volume price it reaches), plus tax. Once the payment is confirmed, adds the amount to the subscription's purchased balance (after paying back any overage owed on the plan balance), marks the invoice paid and emits `balance.topped_up`. Purchased balance is spent after the plan balance and is kept until the subscription ends. Send successUrl to receive, when there is no saved payment method or it is declined, a checkout that charges the top-up and saves the method. Rejected with 400 when the subscription is not on a balance plan, its plan has top-ups turned off, or the amount is below the effective minimum: the plan's minimum top-up in the subscription currency, raised to the currency's minimum charge. */
  async topupBalance(
    params: TopupBalanceParams,
    options?: RequestOptions,
  ): Promise<BalanceTopup> {
    const { id, ...rest } = params;
    return this.httpClient.post(
      `/subscriptions/${id}/balance/topup`,
      rest,
      options,
    );
  }

  /** Cancel immediately or at period end and return the updated subscription. When the plan's group has a default free plan, a paid subscription moves to that plan instead of ending: now when `immediate` is true, otherwise at the end of the period or trial as a scheduled plan change that `POST /subscriptions/{id}/uncancel` undoes. An immediate cancellation also applies to a subscription already scheduled to end, and keeps the stored reason unless you send another. The move sends `subscription.plan_change_scheduled` and `subscription.plan_changed` with the `reason` as `cancelReason`, never `subscription.canceled`. Cancelling the default plan itself ends the subscription. */
  async cancel(
    params: CancelSubscriptionParams,
    options?: RequestOptions,
  ): Promise<Subscription> {
    const { id, ...rest } = params;
    return this.httpClient.post(`/subscriptions/${id}/cancel`, rest, options);
  }

  /** Change plan or billing interval. effective chooses when a change between two paid plans applies, now or at the renewal, and allows any plan of your organization; without it the plans must be in the same plan group, whose order decides. An immediate change optionally applies an Offer by offerId or the Offer of a promoCode. Scheduled changes accept neither offerId nor promoCode. From a free plan, a promoCode opens the checkout with the code applied and counts its use when the checkout is paid; without offerId or promoCode, a destination price whose free trial requires no payment method starts that trial right away without checkout. During a trial without a payment method, an immediate change returns 409 no_payment_method; scheduled changes still apply. While a cancellation is scheduled every change returns 409 already_scheduled; uncancel the subscription first. */
  async changePlan(
    params: ChangePlanParams,
    options?: RequestOptions,
  ): Promise<PlanChange> {
    const { id, ...rest } = params;
    return this.httpClient.post(
      `/subscriptions/${id}/change-plan`,
      rest,
      options,
    );
  }

  /** Move a subscription to a newer published version of its plan, now or at the end of the period, without proration; an older version is rejected with version_not_newer, and a subscription on a running experiment moves only to a later version of that experiment. The subscription keeps its currency and its price: a destination that does not sell its currency is rejected with missing_regional_price unless currency asks to charge it in USD from its renewal, and one that does not sell the price it pays with price_not_found. A free version moves only to a free version and a paid one only to a paid one (validation_error). A subscription whose usage does not fit the destination, or with an active add-on the destination does not sell, is not moved either, and the error says why. Each change is recorded as a move of this one subscription in the plan's moves. Repeating the same request changes nothing; a new one replaces the pending move. */
  async changeVersion(
    params: ChangeSubscriptionVersionParams,
    options?: RequestOptions,
  ): Promise<Subscription> {
    const { id, ...rest } = params;
    return this.httpClient.post(
      `/subscriptions/${id}/change-version`,
      rest,
      options,
    );
  }

  /** Purchase a whole credit quantity at the subscription plan's price per credit and minimum. A quantity that reaches one of the plan's volume prices pays the highest one it reaches on every credit. Creates the purchase invoice, charges the saved payment method and adds the purchased credits once the payment is confirmed. Send successUrl to receive, when there is no saved payment method or it is declined, a checkout that charges the purchase and saves the method. */
  async purchaseCredits(
    params: PurchaseCreditsParams,
    options?: RequestOptions,
  ): Promise<CreditGrant> {
    const { id, ...rest } = params;
    return this.httpClient.post(`/subscriptions/${id}/credits`, rest, options);
  }

  /** Move the end of a running trial to a later date. Nothing is charged until the new date: the first charge, or the move to the default plan when no payment method is saved, happens at the new trialEndsAt. Credits, balance and included usage keep refilling every month of the trial (every week on weekly plans) until the day it ends. Fires trial.extended. */
  async extendTrial(
    params: ExtendSubscriptionTrialParams,
    options?: RequestOptions,
  ): Promise<Subscription> {
    const { id, ...rest } = params;
    return this.httpClient.post(
      `/subscriptions/${id}/extend-trial`,
      rest,
      options,
    );
  }

  /** Apply a direct Offer to a subscription. On a pending checkout it quotes or replaces the checkout discount, which starts after the plan price trial when there is one, and the existing checkout URL remains unchanged. On an active subscription it applies the Offer immediately with its discount phases starting at the next billing cycle; the call is rejected while another applied Offer still has active or upcoming discount phases. */
  async applyOffer(
    params: ApplySubscriptionOfferParams,
    options?: RequestOptions,
  ): Promise<Subscription> {
    const { id, ...rest } = params;
    return this.httpClient.put(`/subscriptions/${id}/offer`, rest, options);
  }

  /** Remove the quoted direct Offer from a subscription's pending payment checkout. The existing checkout URL remains unchanged and returns to its undiscounted price. */
  async removeOffer(
    params: RemoveSubscriptionOfferParams,
    options?: RequestOptions,
  ): Promise<Subscription> {
    const { id } = params;
    return this.httpClient.delete(
      `/subscriptions/${id}/offer`,
      undefined,
      options,
    );
  }

  /** Pause immediately or schedule a pause for the end of the current billing or trial period. Set durationDays to null for an indefinite pause. */
  async pause(
    params: PauseSubscriptionParams,
    options?: RequestOptions,
  ): Promise<Subscription> {
    const { id, ...rest } = params;
    return this.httpClient.post(`/subscriptions/${id}/pause`, rest, options);
  }

  /** Change the duration of a scheduled or active pause. Set durationDays to null to make it indefinite. */
  async updatePause(
    params: UpdateSubscriptionPauseParams,
    options?: RequestOptions,
  ): Promise<Subscription> {
    const { id, ...rest } = params;
    return this.httpClient.patch(`/subscriptions/${id}/pause`, rest, options);
  }

  /** Revoke a pause before it becomes effective. Active pauses must be resumed instead. */
  async revokePause(
    params: RevokeSubscriptionPauseParams,
    options?: RequestOptions,
  ): Promise<Subscription> {
    const { id } = params;
    return this.httpClient.delete(
      `/subscriptions/${id}/pause`,
      undefined,
      options,
    );
  }

  /** Creates a hosted checkout to update the payment method of an active, trialing or past_due subscription. Pending-payment subscriptions must use their payment checkout. */
  async updatePaymentMethod(
    params: UpdatePaymentMethodParams,
    options?: RequestOptions,
  ): Promise<PaymentMethodUpdateCheckout> {
    const { id, ...rest } = params;
    return this.httpClient.post(
      `/subscriptions/${id}/payment-method/update`,
      rest,
      options,
    );
  }

  /** Creates a hosted checkout to pay billing periods of a recurring subscription in advance with any payment method. On an active subscription the paid periods start after the last paid period and replace any open prepaid-periods checkout. On a pending-payment subscription the first payment covers the requested periods and replaces its pending checkout. The billing interval does not change. */
  async createPrepaidPeriodsCheckout(
    params: CreatePrepaidPeriodsCheckoutParams,
    options?: RequestOptions,
  ): Promise<PrepaidPeriodsCheckout> {
    const { id, ...rest } = params;
    return this.httpClient.post(
      `/subscriptions/${id}/prepaid-periods`,
      rest,
      options,
    );
  }

  /** Preview proration details for an immediate plan change without applying it. Free-to-paid changes are never scheduled and the change-plan endpoint returns hosted checkout for them, except a change without offerId or promoCode to a price whose free trial needs no payment method, for a customer who never had that plan: it starts the trial at once, so the preview reports nothing due today. A free-to-paid change with customTrialDays above 0 starts a trial too and also reports nothing due today. Between two paid plans, effective chooses: now previews the change whatever the plans and intervals are, and period_end is scheduled. Without it, interval direction takes precedence: a longer interval is immediate and a shorter interval is scheduled. When the interval is unchanged, a higher-sort-order plan is immediate and a lower-sort-order plan is scheduled. A paid-to-free change is always scheduled. Returns credit, charge, and net amount. Without effective, the target plan must belong to the same plan group as the current plan, otherwise a 400 with code `plans_not_in_same_group` is returned. A change between two free plans has nothing to prorate and returns a zero-amount estimate. Scheduled changes return a 400 with code `plan_change_scheduled`; apply those via the change-plan endpoint. While a cancellation is scheduled the preview returns 409 with code `already_scheduled`, as the change would; uncancel the subscription first. Pass offerId to quote the destination plan with an Offer, or promoCode to quote it with the Offer of a promo code validated with the checkout's rules. */
  async previewChange(
    params: PreviewChangePlanParams,
    options?: RequestOptions,
  ): Promise<PreviewChange> {
    const { id, ...rest } = params;
    return this.httpClient.post(
      `/subscriptions/${id}/preview-change`,
      rest,
      options,
    );
  }

  /** Reactivates a subscription. A past_due subscription retries its outstanding renewal charge (recovering to active on success). A canceled subscription generates a fresh invoice, charges the saved card, and resets the billing period; when that invoice totals zero, for example under an Offer, it is marked paid without a charge and the subscription becomes active at once, still requiring a saved payment method. When the customer already has another open subscription, reactivating a canceled one is rejected with already_has_active_subscription and nothing is charged; a first payment left pending on another subscription is canceled instead, as creating a subscription does. On a successful charge the subscription becomes active; a declined charge returns an error with a recoveryUrl in the error details that can be sent to the customer to update their card. A past_due subscription without a payment method returns no_payment_method with the same recoveryUrl. A canceled subscription may apply an Offer by offerId; past-due recovery cannot. */
  async reactivate(
    params: ReactivateSubscriptionParams,
    options?: RequestOptions,
  ): Promise<ReactivatedSubscription> {
    const { id, ...rest } = params;
    return this.httpClient.post(
      `/subscriptions/${id}/reactivate`,
      rest,
      options,
    );
  }

  /** Generates a hosted, signed recovery link that lets the customer pay the outstanding renewal charge for a past_due subscription. Unlike reactivate, which charges server-to-server, this returns a link the merchant can deliver through their own email, SMS, or dashboard. The link carries a self-contained signed token and stays payable while the subscription is past_due and the renewal is unpaid. If dunning cancels the subscription, the same link still collects that renewal and paying it reactivates the subscription; if the customer already has another open subscription, the link charges nothing. */
  async createRecoveryLink(
    params: CreateSubscriptionRecoveryLinkParams,
    options?: RequestOptions,
  ): Promise<RecoveryLink> {
    const { id } = params;
    return this.httpClient.post(
      `/subscriptions/${id}/recovery-links`,
      {},
      options,
    );
  }

  /** Resume a paused subscription. Immediate pauses continue the preserved period without a charge. Period-end pauses charge a new period before access is restored. */
  async resume(
    params: ResumeSubscriptionParams,
    options?: RequestOptions,
  ): Promise<SubscriptionResume> {
    const { id } = params;
    return this.httpClient.post(`/subscriptions/${id}/resume`, {}, options);
  }

  /** Get a subscription by its public ID, regardless of status (including pending_payment and past_due). */
  async get(
    params: GetSubscriptionParams,
    options?: RequestOptions,
  ): Promise<Subscription> {
    const { id } = params;
    return this.httpClient.get(`/subscriptions/${id}`, undefined, options);
  }

  /** Revoke the plan or interval change scheduled for the end of the period, so the subscription stays on its current plan. Returns the updated subscription. */
  async revokeScheduledPlanChange(
    params: RevokeScheduledPlanChangeParams,
    options?: RequestOptions,
  ): Promise<Subscription> {
    const { id } = params;
    return this.httpClient.delete(
      `/subscriptions/${id}/scheduled-plan-change`,
      undefined,
      options,
    );
  }

  /** Cancel the move to another plan version pending for the next renewal, so the subscription stays on its version, and send subscription.version_change_canceled with reason canceled_by_merchant. A move made now has nothing pending to revoke. With nothing pending it changes nothing. Returns the subscription. */
  async revokeScheduledVersionChange(
    params: RevokeScheduledVersionChangeParams,
    options?: RequestOptions,
  ): Promise<Subscription> {
    const { id } = params;
    return this.httpClient.delete(
      `/subscriptions/${id}/scheduled-version-change`,
      undefined,
      options,
    );
  }

  /** Revert a scheduled cancellation and return the updated subscription. Only works before cancellation takes effect. When the cancellation scheduled a move to the group's default plan instead, it reverts that move: the subscription keeps its plan and renews normally. */
  async uncancel(
    params: UncancelSubscriptionParams,
    options?: RequestOptions,
  ): Promise<Subscription> {
    const { id } = params;
    return this.httpClient.post(`/subscriptions/${id}/uncancel`, {}, options);
  }

  /** Get the active subscription for a customer. Returns null if none. */
  async getActive(
    params: GetActiveSubscriptionParams,
    options?: RequestOptions,
  ): Promise<Subscription | null> {
    return this.httpClient.get("/subscriptions/active", params, options);
  }

  /** List subscriptions, newest first. Filter by customer ID, status or plan version. Send `limit` or `cursor` to receive them in pages and follow `nextCursor` while `hasMore` is true; without them the response holds every matching subscription, up to 80,000. */
  async list(
    params?: ListSubscriptionsParams,
    options?: RequestOptions,
  ): Promise<{
    object: "list";
    data: Array<SubscriptionSummary>;
    hasMore: boolean;
    nextCursor?: string;
  }> {
    return this.httpClient.get("/subscriptions", params, options);
  }

  /** Create a subscription for a customer. Commet selects the default price when priceId is omitted. The subscription starts at the base USD price; country pricing is resolved from the buyer's request country when the checkout opens. Without an offer override, Commet applies the price's automatic introductory Offer. Pass offerId to apply an active compatible Offer directly, or cardPromotionId to preselect a card-eligible Promotional Offer for the initial checkout when card promotions are enabled for the organization. For the initial checkout, provider accepts either a processor name or an exact payment connection ID. When the price's free trial requires no payment method, the subscription starts trialing right away with no checkout (checkoutUrl null, hasPaymentMethod false); it cannot be combined with offerId, promoCode, cardPromotionId, provider or paymentMethodTypes, and an organization that cannot charge yet receives 403. When the customer already has a past_due subscription, the 409 error details carry its subscriptionId, its status and, while its renewal is unpaid, a recoveryUrl where the customer can pay it. */
  async create(
    params: CreateSubscriptionParams,
    options?: RequestOptions,
  ): Promise<CreatedSubscription> {
    return this.httpClient.post("/subscriptions", params, options);
  }
}
