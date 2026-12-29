"use server";

import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isLocale, parseLocalePreference } from "@/lib/locale-selection";
import { feedback } from "@/lib/i18n/feedback";
import { getMessages } from "@/lib/i18n";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db/client";
import { customerInterests, customerProfiles, customerUser, putters } from "@/db/schema";
import { customerAuth } from "@/lib/customer-auth";
import { getCustomerSession } from "@/lib/customer-session";
import { customerInterestSchema, customerProfileSchema } from "@/lib/validation/customer";

export interface ProfileActionState {
  status: "idle" | "success" | "error";
  message: string;
  errors?: Record<string, string>;
}

export interface InterestActionState {
  status: "idle" | "success" | "error";
  message: string;
  interested: boolean;
}

export async function updateCustomerProfileAction(
  _previous: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const pageLocale = parseLocalePreference(String(formData.get("locale")), "en");
  const messages = feedback[pageLocale];
  const session = await getCustomerSession();
  if (!session) return { status: "error", message: messages.signIn };

  const result = customerProfileSchema.safeParse({
    name: formData.get("name"),
    preferredLocale: formData.get("preferredLocale"),
    countryRegion: formData.get("countryRegion"),
    phone: formData.get("phone"),
    contactPreference: formData.get("contactPreference"),
    marketingOptIn: formData.get("marketingOptIn") === "on",
  });
  if (!result.success) {
    const fields = result.error.flatten().fieldErrors;
    return {
      status: "error",
      message: messages.checkFields,
      errors: Object.fromEntries(Object.keys(fields).map((key) => [key, getMessages(pageLocale).contact.invalidField])),
    };
  }

  const data = result.data;
  const db = getDb();
  await db.update(customerUser).set({ name: data.name, updatedAt: new Date() }).where(eq(customerUser.id, session.user.id));
  await db.insert(customerProfiles).values({
    userId: session.user.id,
    preferredLocale: data.preferredLocale,
    countryRegion: data.countryRegion || null,
    phone: data.phone || null,
    contactPreference: data.contactPreference,
    marketingOptIn: data.marketingOptIn,
    updatedAt: new Date(),
  }).onConflictDoUpdate({
    target: customerProfiles.userId,
    set: {
      preferredLocale: data.preferredLocale,
      countryRegion: data.countryRegion || null,
      phone: data.phone || null,
      contactPreference: data.contactPreference,
      marketingOptIn: data.marketingOptIn,
      updatedAt: new Date(),
    },
  });
  revalidatePath(`/${pageLocale}/account`);
  return { status: "success", message: messages.profileSaved };
}

export async function toggleCustomerInterestAction(
  previous: InterestActionState,
  formData: FormData,
): Promise<InterestActionState> {
  const pageLocale = parseLocalePreference(String(formData.get("locale")), "en");
  const messages = feedback[pageLocale];
  const session = await getCustomerSession();
  if (!session) return { status: "error", message: messages.signIn, interested: previous.interested };
  const result = customerInterestSchema.safeParse({
    putterId: formData.get("putterId"),
    locale: formData.get("locale"),
    slug: formData.get("slug"),
  });
  if (!result.success) return { status: "error", message: messages.interestError, interested: previous.interested };

  const { putterId, locale, slug } = result.data;
  const db = getDb();
  const [published] = await db.select({ id: putters.id }).from(putters)
    .where(and(eq(putters.id, putterId), eq(putters.isPublished, true)))
    .limit(1);
  if (!published) return { status: "error", message: messages.unavailable, interested: previous.interested };

  const [existing] = await db.select({ putterId: customerInterests.putterId }).from(customerInterests)
    .where(and(eq(customerInterests.userId, session.user.id), eq(customerInterests.putterId, putterId)))
    .limit(1);
  const interested = !existing;
  if (existing) {
    await db.delete(customerInterests).where(and(eq(customerInterests.userId, session.user.id), eq(customerInterests.putterId, putterId)));
  } else {
    await db.insert(customerInterests).values({ userId: session.user.id, putterId }).onConflictDoNothing();
  }
  revalidatePath(`/${locale}/collection/${slug}`);
  revalidatePath(`/${locale}/account`);
  return { status: "success", message: "", interested };
}

export async function signOutCustomerAction(formData: FormData) {
  const locale = String(formData.get("locale") ?? "en");
  await customerAuth.api.signOut({ headers: await headers() });
  redirect(`/${isLocale(locale) ? locale : "en"}`);
}
