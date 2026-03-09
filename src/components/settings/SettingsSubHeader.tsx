import { ArrowLeft } from "lucide-react";

interface SettingsSubHeaderProps {
  title: string;
  onBack: () => void;
  action?: React.ReactNode;
}

export function SettingsSubHeader({ title, onBack, action }: SettingsSubHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
      <div className="flex items-center justify-between px-4 h-11">
        <button onClick={onBack} className="-ml-1 p-1">
          <ArrowLeft className="h-6 w-6" strokeWidth={1.5} />
        </button>
        <span className="font-bold text-sm">{title}</span>
        <div className="w-8">{action}</div>
      </div>
    </header>
  );
}
