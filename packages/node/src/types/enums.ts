export type BillingInterval =
  | "weekly"
  | "monthly"
  | "quarterly"
  | "semiannual"
  | "yearly"
  | "one_time";

export type ConsumptionModel = "metered" | "credits" | "balance";

export type FeatureType = "boolean" | "usage" | "seats" | "quota";

export type InvoiceType =
  | "recurring"
  | "overage"
  | "plan_change"
  | "adjustment"
  | "credit_purchase"
  | "balance_topup"
  | "addon_activation"
  | "one_time_payment"
  | "reactivation"
  | "resume"
  | "prepayment";

export type PaymentMethod =
  | "card"
  | "oxxo"
  | "mercado_pago"
  | "google_pay"
  | "smartpix"
  | "apple_pay"
  | "link"
  | "nequi";

export type PaymentProvider = "stripe" | "commet" | "dlocal";

export type SubPaymentMethod =
  | "credit_card"
  | "debit_card"
  | "prepaid_card"
  | "bank_transfer"
  | "account_money";

export type SubscriptionStatus =
  | "draft"
  | "pending_payment"
  | "trialing"
  | "active"
  | "past_due"
  | "paused"
  | "canceled";

export type Timezone =
  | "UTC"
  | "America/New_York"
  | "America/Chicago"
  | "America/Denver"
  | "America/Los_Angeles"
  | "America/Sao_Paulo"
  | "America/Mexico_City"
  | "America/Buenos_Aires"
  | "America/Santiago"
  | "America/Bogota"
  | "America/Lima"
  | "America/Asuncion"
  | "Europe/London"
  | "Europe/Paris"
  | "Europe/Berlin"
  | "Europe/Madrid"
  | "Asia/Tokyo"
  | "Asia/Shanghai"
  | "Asia/Singapore"
  | "Asia/Dubai"
  | "Australia/Sydney";

export type TransactionStatus =
  | "pending"
  | "succeeded"
  | "failed"
  | "refunded"
  | "disputed";
