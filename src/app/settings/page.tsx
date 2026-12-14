"use client";

import { AccountProfile } from "@/features/account/account-profile";
import { AppVersion } from "@/features/account/app-version";
import { SettingsList } from "@/features/account/settings-list";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";

export default function SettingsPage() {
  return (
    <section>
      <PageHeader title={t({ en: "Settings", it: "Impostazioni" })} />
      <div className="mt-6 flex flex-col gap-8 md:max-w-4xl">
        <AccountProfile />
        <SettingsList />
        <AppVersion />
      </div>
    </section>
  );
}
