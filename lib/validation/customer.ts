import { z } from "zod";
import { locales } from "@/lib/types";

export const customerProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  preferredLocale: z.enum(locales),
  countryRegion: z.string().trim().max(100),
  phone: z.string().trim().max(40),
  contactPreference: z.enum(["email", "phone", "whatsapp", "wechat"]),
  marketingOptIn: z.boolean(),
}).refine((profile) => profile.contactPreference === "email" || profile.phone.length >= 3, { path: ["phone"], message: "A number or ID is needed for this contact method" });

export const customerInterestSchema = z.object({
  putterId: z.string().uuid(),
  locale: z.enum(locales),
  intent: z.enum(["add", "remove"]),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
});
