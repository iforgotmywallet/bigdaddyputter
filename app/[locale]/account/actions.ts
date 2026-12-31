"use server";

import { and, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LANGUAGE_CHOICE_COOKIE, parseLocalePreference } from "@/lib/locale-selection";
import { feedback } from "@/lib/i18n/feedback";
import { getMessages } from "@/lib/i18n";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db/client";
import { getCustomerProfile } from "@/db/queries/customers";
import { customerInterests, customerProfiles, customerUser, putters } from "@/db/schema";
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
  if (!session) redirect(`/${pageLocale}/account/login?next=/${pageLocale}/account`);

  const result = customerProfileSchema.safeParse({
    name: formData.get("name"),
    preferredLocale: formData.get("preferredLocale"),
    countryRegion: formData.get("countryRegion"),
    phone: formData.get("phone"),
    contactPreference: formData.get("contactPreference"),
    marketingOptIn: formData.get("marketingOptIn") === "on",
  });
  if (!result.success) {
    const copy = getMessages(pageLocale);
    const fields = result.error.flatten().fieldErrors;
    return {
      status: "error",
      message: messages.checkFields,
      errors: Object.fromEntries(Object.keys(fields).map((key) => [key, key === "phone" ? copy.account.contactMissing : copy.contact.invalidField])),
    };
  }

  const { name, ...fields } = result.data;
  const profile = { ...fields, countryRegion: fields.countryRegion || null, phone: fields.phone || null, updatedAt: new Date() };
  let previousLocale;
  try {
    const db = getDb();
    previousLocale = (await getCustomerProfile(session.user.id, pageLocale)).preferredLocale;
    await db.update(customerUser).set({ name, updatedAt: new Date() }).where(eq(customerUser.id, session.user.id));
    await db.insert(customerProfiles).values({ userId: session.user.id, ...profile })
      .onConflictDoUpdate({ target: customerProfiles.userId, set: profile });
  } catch (error) {
    console.error("Unable to save customer profile", error);
    return { status: "error", message: getMessages(pageLocale).ui.genericError };
  }

  // A newly chosen language takes effect now and is remembered on this device, like the header's language menu.
  if (fields.preferredLocale !== previousLocale) {
    (await cookies()).set(LANGUAGE_CHOICE_COOKIE, fields.preferredLocale, { httpOnly: false, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
    if (fields.preferredLocale !== pageLocale) redirect(`/${fields.preferredLocale}/account?saved=1`);
  }
  revalidatePath(`/${pageLocale}/account`);
  return { status: "success", message: messages.profileSaved };
}

/** Saves or removes as asked, so a page left open in another tab cannot do the opposite. */
export async function setCustomerInterestAction(
  previous: InterestActionState,
  formData: FormData,
): Promise<InterestActionState> {
  const pageLocale = parseLocalePreference(String(formData.get("locale")), "en");
  const messages = feedback[pageLocale];
  const session = await getCustomerSession();
  const result = customerInterestSchema.safeParse({
    putterId: formData.get("putterId"),
    locale: formData.get("locale"),
    slug: formData.get("slug"),
    intent: formData.get("intent"),
  });
  if (!result.success) return { status: "error", message: messages.interestError, interested: previous.interested };

  const { putterId, locale, slug, intent } = result.data;
  if (!session) redirect(`/${locale}/account/login?next=/${locale}/collection/${slug}`);
  try {
    const db = getDb();
    if (intent === "remove") {
      await db.delete(customerInterests).where(and(eq(customerInterests.userId, session.user.id), eq(customerInterests.putterId, putterId)));
    } else {
      const [published] = await db.select({ id: putters.id }).from(putters)
        .where(and(eq(putters.id, putterId), eq(putters.isPublished, true)))
        .limit(1);
      if (!published) return { status: "error", message: messages.unavailable, interested: previous.interested };
      await db.insert(customerInterests).values({ userId: session.user.id, putterId }).onConflictDoNothing();
    }
  } catch (error) {
    console.error("Unable to update customer interest", error);
    return { status: "error", message: messages.interestError, interested: previous.interested };
  }
  revalidatePath(`/${locale}/collection/${slug}`);
  revalidatePath(`/${locale}/account`);
  return { status: "success", message: "", interested: intent === "add" };
}
