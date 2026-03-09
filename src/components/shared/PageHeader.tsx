import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  onBack?: () => void;
  showBack?: boolean;
  action?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, onBack, showBack = true, action, className }: PageHeaderProps) {
  const navigate = useNavigate();
  return (
    <div className={cn("sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border", className)}>
      <div className="flex items-center justify-between px-4 h-11">
        <div className="flex items-center gap-3 min-w-0">
          {showBack && (
            <button onClick={onBack || (() => navigate(-1))} className="p-1 -ml-1">
              <ArrowLeft className="h-6 w-6" strokeWidth={1.5} />
            </button>
          )}
          <h1 className="text-base font-bold truncate">{title}</h1>
        </div>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
    </div>
  );
}
