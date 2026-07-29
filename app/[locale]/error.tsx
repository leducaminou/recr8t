"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-4">
          <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertTriangle size={28} className="text-destructive" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-2">
          Une erreur est survenue
        </h1>
        <p className="text-muted-foreground mb-6 text-sm">
          Nous n&apos;avons pas pu charger cette page. Veuillez réessayer.
        </p>
        <button
          onClick={reset}
          className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium rounded-md bg-accent text-accent-foreground hover:bg-accent/90 transition"
        >
          Réessayer
        </button>
      </div>
    </div>
  );
}
