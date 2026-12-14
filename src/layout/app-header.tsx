import { SignOutButton } from "@/features/account/sign-out-button";

export function AppHeader() {
  return (
    <header className="flex items-center justify-between px-7 pt-6 pb-4 md:px-10">
      <span className="text-title">Casa</span>
      <SignOutButton />
    </header>
  );
}
