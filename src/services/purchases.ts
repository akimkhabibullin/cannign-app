export const premiumProductId = "com.zagotovki.preserves.premium";

export type PremiumPurchaseResult =
  | { status: "purchased" }
  | { status: "cancelled" }
  | { status: "unavailable"; reason: string };

export async function purchasePremium(): Promise<PremiumPurchaseResult> {
  return {
    status: "unavailable",
    reason: "StoreKit purchases need a development build; Expo Go can preview the premium flow only."
  };
}

export async function restorePremiumPurchase(): Promise<PremiumPurchaseResult> {
  return {
    status: "unavailable",
    reason: "Restore purchases after adding a StoreKit-capable purchase library to a development build."
  };
}
