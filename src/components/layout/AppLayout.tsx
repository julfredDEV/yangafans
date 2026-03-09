import { ReactNode } from "react";
import { Sidebar } from "@/components/shared/Sidebar";
import { BottomNav } from "@/components/shared/BottomNav";

interface AppLayoutProps {
  children: ReactNode;
  showNav?: boolean;
}

export function AppLayout({ children, showNav = true }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <main className="flex-1 min-h-screen max-w-full overflow-x-hidden pb-20 md:pb-0 animate-fade-in-up" style={{ animationDuration: "0.2s" }}>
        {children}
      </main>
      {showNav && <BottomNav />}
    </div>
  );
}
