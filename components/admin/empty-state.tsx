import * as React from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  variant?: "empty" | "filtered" | "error" | "success";
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  variant = "empty",
  className,
}: EmptyStateProps) {
  const iconWrapperCls = {
    empty:    "bg-muted/50 text-muted-foreground",
    filtered: "bg-muted/50 text-muted-foreground",
    error:    "bg-red-100 dark:bg-red-900/20 text-red-500",
    success:  "bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600",
  }[variant];

  return (
    <div className={cn("flex flex-col items-center justify-center py-16 px-4 text-center", className)}>
      {icon && (
        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4", iconWrapperCls)}>
          {icon}
        </div>
      )}
      <p className="text-sm font-semibold text-foreground">{title}</p>
      {description && (
        <p className="text-xs text-muted-foreground mt-1 max-w-xs leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
