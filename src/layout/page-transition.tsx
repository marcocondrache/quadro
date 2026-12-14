import { type ReactNode, ViewTransition } from "react";

/**
 * The content of a page, which fades out and in as the page changes, and on
 * phones slides with the way it was opened: see `page` in `index.css`. Every
 * `page.tsx` renders one, as only a page mounts and unmounts as you navigate.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <section>{children}</section>
    </ViewTransition>
  );
}

/** For `transitionTypes` on a link to a page under the current one. */
export const pushTransition = ["push"];

/** For `transitionTypes` on a link back to the page above. */
export const popTransition = ["pop"];
