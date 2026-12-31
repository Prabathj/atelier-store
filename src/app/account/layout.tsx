import { AccountNav } from "@/components/account-nav";

// Layout only. Each page has to call requireUser() itself, because a layout does not run again on
// client navigation.
export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <main id="main" className="flex-1">
      <div className="container-page grid gap-stack pt-stack pb-section md:grid-cols-[12rem_minmax(0,1fr)] md:gap-x-section">
        <AccountNav />
        <div className="max-w-reading">{children}</div>
      </div>
    </main>
  );
}
