"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { customerAuthClient } from "@/lib/customer-auth-client";
import type { Locale } from "@/lib/types";

/** Signs out in the browser, so the header stops showing the profile link straight away. */
export function SignOutButton({ locale, label, errorLabel }: { locale: Locale; label: string; errorLabel: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setPending(true);
    setFailed(false);
    const { error } = await customerAuthClient.signOut().catch((error: unknown) => ({ error }));
    if (error) {
      setFailed(true);
      setPending(false);
      return;
    }
    router.push(`/${locale}`);
    router.refresh();
  }

  return <>
    <button className="text-button" type="button" onClick={signOut} disabled={pending}>{label}</button>
    {failed ? <p className="account-card-error" role="alert">{errorLabel}</p> : null}
  </>;
}
