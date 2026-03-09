import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usePageTitle } from "@/hooks/usePageTitle";

interface InfoPageLayoutProps {
  title: string;
  metaTitle?: string;
  metaDesc?: string;
  children: React.ReactNode;
}

export function InfoPageLayout({ title, metaTitle, metaDesc, children }: InfoPageLayoutProps) {
  usePageTitle(metaTitle || title, metaDesc);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="flex items-center gap-3 px-4 h-11 max-w-2xl mx-auto">
          <button onClick={() => navigate(-1)} className="-ml-1 p-1">
            <ArrowLeft className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <span className="font-semibold text-sm">{title}</span>
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-5 py-8 pb-20">
        {children}
      </main>
    </div>
  );
}

/** Reusable section heading */
export function InfoSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-base font-bold mb-3">{title}</h2>
      <div className="text-sm text-muted-foreground leading-relaxed space-y-3">
        {children}
      </div>
    </section>
  );
}
