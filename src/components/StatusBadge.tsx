import { cn } from "@/lib/utils";

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-status-pending/15 text-status-pending border-status-pending/30" },
  accepted: { label: "Accepted", className: "bg-status-accepted/15 text-status-accepted border-status-accepted/30" },
  rejected: { label: "Rejected", className: "bg-status-rejected/15 text-status-rejected border-status-rejected/30" },
  recovered: { label: "Recovered", className: "bg-status-recovered/15 text-status-recovered border-status-recovered/30" },
  available: { label: "Available", className: "bg-primary/10 text-primary border-primary/30" },
  searching: { label: "Searching", className: "bg-status-pending/15 text-status-pending border-status-pending/30" },
  completed: { label: "Completed", className: "bg-status-recovered/15 text-status-recovered border-status-recovered/30" },
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const config = statusConfig[status] || { label: status, className: "bg-muted text-muted-foreground border-border" };
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize", config.className, className)}>
      {config.label}
    </span>
  );
}
