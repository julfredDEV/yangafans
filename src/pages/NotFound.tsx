import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 text-center">
      <div className="h-16 w-16 rounded-2xl gradient-gold flex items-center justify-center shadow-gold mb-6">
        <span className="font-display font-bold text-primary-foreground text-2xl">F</span>
      </div>
      <h1 className="font-display text-6xl font-bold text-gradient-gold mb-2">404</h1>
      <p className="text-lg text-muted-foreground mb-8">Cette page n'existe pas</p>
      <Button variant="gold" size="lg" asChild>
        <Link to="/">
          <Home className="h-5 w-5 mr-2" />
          Retour à l'accueil
        </Link>
      </Button>
    </div>
  );
};

export default NotFound;
