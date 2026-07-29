import Link from "next/link";
import { Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <p className="text-7xl font-bold text-accent mb-4">404</p>
        <h1 className="text-2xl font-bold text-foreground mb-2">
          Page introuvable
        </h1>
        <p className="text-muted-foreground mb-6 text-sm">
          La page que vous cherchez n&apos;existe pas ou a été déplacée.
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            href="/fr"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md bg-accent text-accent-foreground hover:bg-accent/90 transition"
          >
            Retour à l&apos;accueil
          </Link>
          <Link
            href="/fr/jobs"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md border text-foreground hover:bg-muted transition"
          >
            <Search size={15} />
            Voir les offres
          </Link>
        </div>
      </div>
    </div>
  );
}
