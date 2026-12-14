import { appIcon } from "../app-icon";

export const dynamic = "force-static";

// iOS asks for this path even without a link to it.
export function GET() {
  return appIcon(180);
}
