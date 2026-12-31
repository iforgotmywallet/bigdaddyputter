import { z } from "zod";
import { locales } from "@/lib/types";

const normalized = (min: number, max: number) => z.string().transform((value) => value.replace(/\s+/g, " ").trim()).pipe(z.string().min(min).max(max));

export const inquirySchema = z.object({
  name: normalized(2, 80),
  contactMethod: z.enum(["email", "phone", "whatsapp", "wechat"]),
  contactValue: normalized(3, 150),
  countryRegion: z.string().transform((value) => value.replace(/\s+/g, " ").trim()).pipe(z.string().max(100)).optional(),
  message: normalized(10, 2000),
  putterId: z.string().uuid().optional().or(z.literal("")),
  locale: z.enum(locales),
  sourceUrl: z.string().url().max(500).optional().or(z.literal("")),
  consent: z.literal("on"),
  company: z.string().max(0, "Spam detected").optional(),
}).refine(({ contactMethod, contactValue }) => contactMethod !== "email" || z.email().safeParse(contactValue).success, { path: ["contactValue"], message: "Enter a valid email address" });

export type InquiryInput = z.infer<typeof inquirySchema>;
