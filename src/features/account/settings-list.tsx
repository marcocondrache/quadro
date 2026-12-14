import { ArrowSquareOutIcon, BrowserIcon, HouseIcon, SignOutIcon } from "@phosphor-icons/react";
import { Separator } from "@ui-sdk/react/separator";
import Link from "next/link";
import { useState } from "react";
import { Row, RowCaret } from "@/components/row";
import { useHassUrl } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { LanguageSetting } from "./language-setting";
import { SignOutDialog } from "./sign-out-dialog";
import { pushTransition } from "@/layout/page-transition";

const rowClass = "min-h-16 w-full px-5 py-2";

export function SettingsList() {
  const address = useHassUrl();
  const [signingOut, setSigningOut] = useState(false);

  return (
    <div className="-mx-5">
      <ul className="space-y-2">
        <li>
          <Row
            render={<Link href="/settings/home" transitionTypes={pushTransition} />}
            className={rowClass}
            icon={<HouseIcon weight="fill" className="size-6 text-ink-muted" aria-hidden="true" />}
            title={t({ en: "My home", it: "La mia casa" })}
            detail={t({ en: "Systems and assumptions", it: "Impianti e ipotesi" })}
            trailing={<RowCaret />}
          />
        </li>
        <li>
          <LanguageSetting className="px-5 py-2" />
        </li>
        {address && (
          <li>
            <Row
              render={<a href={address} target="_blank" rel="noreferrer" />}
              className={rowClass}
              icon={
                <BrowserIcon weight="fill" className="size-6 text-ink-muted" aria-hidden="true" />
              }
              title={t({ en: "Open Home Assistant", it: "Apri Home Assistant" })}
              trailing={<ArrowSquareOutIcon className="size-5 text-control" aria-hidden="true" />}
            />
          </li>
        )}
      </ul>
      <Separator className="mx-5 my-4 w-auto" />
      <Row
        onClick={() => setSigningOut(true)}
        className={`${rowClass} text-danger`}
        icon={<SignOutIcon className="size-6" aria-hidden="true" />}
        title={t({ en: "Sign out", it: "Esci" })}
        trailing={null}
      />
      {signingOut && <SignOutDialog onClosed={() => setSigningOut(false)} />}
    </div>
  );
}
