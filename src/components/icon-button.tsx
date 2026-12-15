import { Button, type ButtonProps } from "@ui-sdk/react/button";

interface IconButtonProps extends Omit<ButtonProps, "className"> {
  "aria-label": string;
  className?: string;
}

/** A button, or a link through `render`, that shows only an icon. */
export function IconButton({ className = "", ...props }: IconButtonProps) {
  return (
    <Button
      {...props}
      className={`size-11 rounded-lg border-0 bg-transparent hover:bg-ink/5 active:bg-ink/10 ${className}`}
    />
  );
}
