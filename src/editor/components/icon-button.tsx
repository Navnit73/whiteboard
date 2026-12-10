import { cn } from "cn";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

/** Square icon button; `label` is the accessible name and tooltip, `active` marks a pressed toggle. */
export function IconButton({
  label,
  shortcut,
  active,
  className,
  children,
  ...props
}: ComponentProps<typeof Button> & { label: string; shortcut?: string; active?: boolean }) {
  const title = shortcut ? `${label} (${shortcut})` : label;
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      aria-keyshortcuts={shortcut}
      aria-pressed={active}
      title={title}
      className={cn(active && "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary", className)}
      {...props}
    >
      {children}
    </Button>
  );
}
