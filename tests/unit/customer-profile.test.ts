import { describe, expect, it } from "vitest";
import { customerInterestSchema, customerProfileSchema } from "@/lib/validation/customer";

const profile = { name: "Ada Wong", preferredLocale: "en", countryRegion: "", phone: "", contactPreference: "email", marketingOptIn: false };

describe("customer profile", () => {
  it("does not need a number when email is preferred", () => {
    expect(customerProfileSchema.safeParse(profile).success).toBe(true);
  });
  it.each(["phone", "whatsapp", "wechat"])("needs a number or ID when %s is preferred", (contactPreference) => {
    const missing = customerProfileSchema.safeParse({ ...profile, contactPreference, phone: "  " });
    expect(missing.error?.flatten().fieldErrors).toHaveProperty("phone");
    expect(customerProfileSchema.safeParse({ ...profile, contactPreference, phone: "+852 5555 1234" }).success).toBe(true);
  });
  it("needs an explicit choice to save or remove an item", () => {
    const item = { putterId: "e782253c-4bbe-4fa5-bf04-4e5d97af9ae8", locale: "en", slug: "a-putter" };
    expect(customerInterestSchema.safeParse(item).success).toBe(false);
    expect(customerInterestSchema.safeParse({ ...item, intent: "remove" }).success).toBe(true);
  });
});
