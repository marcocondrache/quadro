"use client";

import { AccountProfile } from "@/features/account/account-profile";
import { AppVersion } from "@/features/account/app-version";
import { SettingsList } from "@/features/account/settings-list";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";
import { PageTransition } from "@/layout/page-transition";

export default function SettingsPage() {
  return (
    <PageTransition>
      <PageHeader title={t({ en: "Settings", it: "Impostazioni" })} />
      <div className="mt-6 flex flex-col gap-8">
        <AccountProfile />
        <SettingsList />
        <AppVersion />
      </div>
    </PageTransition>
  );
}
