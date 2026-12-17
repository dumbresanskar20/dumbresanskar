import * as React from "react";
import { cn } from "@/lib/utils";
export function Input({
  className,
  type,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex min-w-0 w-full rounded-md border border-white/20 px-3 py-2 text-base shadow-xs disabled:opacity-50 md:text-sm",
        className,
      )}
      {...props}
    />
  );
}
