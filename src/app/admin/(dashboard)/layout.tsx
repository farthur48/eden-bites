import type { ReactNode } from "react";
import { after } from "next/server";

import { requireAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/layout/admin-shell";
import { getNewOrderCount } from "@/lib/data/orders";
import { getBusinessSettings } from "@/lib/data/settings";
import { dispatchPendingNotifications } from "@/lib/notifications/service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireAdmin();
  const [newOrderCount, settings] = await Promise.all([
    getNewOrderCount(),
    getBusinessSettings(),
  ]);
  const showNewOrders = settings?.notify_dashboard !== false;

  // Automatic retry: whenever an admin opens the dashboard, re-send any SMS or
  // email that failed earlier and is due another attempt (up to 5 tries each).
  after(() =>
    dispatchPendingNotifications({ limit: 10 }).catch((error) => {
      console.error("[notifications] dispatch_on_dashboard_failed", String(error));
    }),
  );

  return (
    <AdminShell
      email={user.email ?? "Signed in"}
      newOrderCount={showNewOrders ? newOrderCount : 0}
      logoUrl={settings?.logo_url}
    >
      {children}
    </AdminShell>
  );
}
