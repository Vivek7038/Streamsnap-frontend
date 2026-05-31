import { cn } from "@/lib/utils";
import { CopyButton } from "@/components/CopyButton";

interface ResultCardProps {
  title: string;
  icon?: React.ReactNode;
  copyText?: string;
  error?: string | null;
  full?: boolean;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function ResultCard({
  title,
  icon,
  copyText,
  error,
  full,
  actions,
  children,
}: ResultCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-[#0f0f0f] p-4 animate-in fade-in duration-300",
        error ? "border-destructive/40" : "border-border",
        full && "col-span-full"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          {icon && <span className="text-muted-foreground">{icon}</span>}
          {title}
        </div>
        {copyText && !error && <CopyButton text={copyText} />}
      </div>

      {/* Body */}
      {error ? (
        <p className="text-sm text-destructive">
          ⚠️ {title} failed: {error}
        </p>
      ) : (
        <div className="text-sm text-muted-foreground leading-relaxed">{children}</div>
      )}

      {/* Optional footer actions */}
      {actions && !error && <div className="mt-3">{actions}</div>}
    </div>
  );
}
