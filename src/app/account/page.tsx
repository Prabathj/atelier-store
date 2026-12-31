import type { Metadata } from "next";
import { Suspense } from "react";

import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Account information | Atelier Store",
};

const monthFormat = new Intl.DateTimeFormat("en-AU", {
  month: "long",
  year: "numeric",
  timeZone: "Australia/Sydney",
});

export default function AccountPage() {
  return (
    <>
      <h1 className="text-title">Account information</h1>
      <Suspense fallback={<AccountInformationSkeleton />}>
        <AccountInformation />
      </Suspense>
    </>
  );
}

async function AccountInformation() {
  const user = await requireUser();

  return (
    <dl className="mt-stack border-t">
      <InformationRow label="Name">{user.name}</InformationRow>
      <InformationRow label="Email">{user.email}</InformationRow>
      <InformationRow label="Customer since">{monthFormat.format(user.createdAt)}</InformationRow>
    </dl>
  );
}

function AccountInformationSkeleton() {
  const bar = <span className="inline-block h-4 w-32 bg-surface align-middle" />;

  return (
    <>
      <p role="status" className="sr-only">
        Loading your account information
      </p>
      <dl aria-hidden="true" className="mt-stack border-t">
        <InformationRow label="Name">{bar}</InformationRow>
        <InformationRow label="Email">{bar}</InformationRow>
        <InformationRow label="Customer since">{bar}</InformationRow>
      </dl>
    </>
  );
}

function InformationRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b py-3">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 text-right break-words">{children}</dd>
    </div>
  );
}
