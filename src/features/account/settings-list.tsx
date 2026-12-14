import {
  ArrowSquareOutIcon,
  BrowserIcon,
  CaretRightIcon,
  HouseIcon,
  SignOutIcon,
} from "@phosphor-icons/react";
import { Separator } from "@ui-sdk/react/separator";
import Link from "next/link";
import { useState } from "react";
import { Row } from "@/components/row";
import { useHassUrl } from "@/lib/hass/hooks";
import { SignOutDialog } from "./sign-out-dialog";

const rowClass = "min-h-16 w-full px-5 py-2";

export function SettingsList() {
  const address = useHassUrl();
  const [signingOut, setSigningOut] = useState(false);

  return (
    <div className="-mx-5">
      <ul className="space-y-2">
        <li>
          <Row
            render={<Link href="/impostazioni/casa" />}
            className={rowClass}
            icon={<HouseIcon weight="fill" className="size-6 text-ink-muted" aria-hidden="true" />}
            title="La mia casa"
            detail="Impianti e ipotesi"
            trailing={<CaretRightIcon className="size-5 text-control" aria-hidden="true" />}
          />
        </li>
        {address && (
          <li>
            <Row
              render={<a href={address} target="_blank" rel="noreferrer" />}
              className={rowClass}
              icon={
                <BrowserIcon weight="fill" className="size-6 text-ink-muted" aria-hidden="true" />
              }
              title="Apri Home Assistant"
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
        title="Esci"
        trailing={null}
      />
      {signingOut && <SignOutDialog onClosed={() => setSigningOut(false)} />}
    </div>
  );
}
