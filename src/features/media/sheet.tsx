import { Drawer, DrawerBackdrop, DrawerContent, DrawerTitle } from "@ui-sdk/react/drawer";
import { type ReactNode, useEffect, useState } from "react";

interface SheetProps {
  title: string;
  /** Runs once the sheet has slid away. */
  onClosed: () => void;
  children: ReactNode;
}

/**
 * A sheet from the bottom edge, open as long as it is mounted. Import it only
 * from modules that are loaded lazily: the drawer is heavy for the page.
 */
export function Sheet({ title, onClosed, children }: SheetProps) {
  const [open, setOpen] = useState(false);

  // A drawer open on mount skips its entrance, so it opens on the next frame.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
      onOpenChangeComplete={(opened) => {
        if (!opened) {
          onClosed();
        }
      }}
    >
      <DrawerBackdrop className="bg-black/60" />
      <DrawerContent className="gap-5 rounded-t-md border-0 bg-raised px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-ink">
        <div className="mx-auto h-1 w-10 shrink-0 rounded-full bg-control" aria-hidden="true" />
        <DrawerTitle className="text-center text-subtitle">{title}</DrawerTitle>
        {children}
      </DrawerContent>
    </Drawer>
  );
}
