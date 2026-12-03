"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

interface StatisticheGenerali {
  totale_segnalazioni: number;
  segnalazioni_chiuse: number;
}

export default function HomePage() {
  const [stats, setStats] = useState<StatisticheGenerali | null>(null);
  const [errore, setErrore] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<StatisticheGenerali>("/segnalazioni/generali")
      .then(setStats)
      .catch((err: unknown) => {
        setErrore(
          err instanceof Error
            ? err.message
            : "Impossibile contattare il server",
        );
      });
  }, []);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-xl space-y-8 px-4 py-10">
        <header className="space-y-3">
          <Badge variant="secondary">
            Straytegy · Segnalazione cani liberi
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight">
            Hai visto un cane libero o in difficoltà?
          </h1>
          <p className="text-muted-foreground">
            Invia una segnalazione geolocalizzata agli enti autorizzati e segui
            l&apos;esito dell&apos;intervento nella tua area personale.
          </p>
        </header>

        <section className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/login"
            className={buttonVariants({ size: "lg", className: "flex-1" })}
          >
            Accedi
          </Link>
          <Link
            href="/registrati"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className: "flex-1",
            })}
          >
            Registrati come cittadino
          </Link>
        </section>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Trasparenza sul territorio
            </CardTitle>
            <CardDescription>
              Contatori aggiornati delle segnalazioni sulla piattaforma
            </CardDescription>
          </CardHeader>
          <CardContent>
            {errore ? (
              <Alert variant="destructive">
                <AlertTitle>Caricamento non riuscito</AlertTitle>
                <AlertDescription>{errore}</AlertDescription>
              </Alert>
            ) : stats === null ? (
              <p className="text-sm text-muted-foreground">
                Caricamento statistiche...
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border bg-muted/50 p-4">
                  <p className="text-2xl font-bold">
                    {stats.totale_segnalazioni}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Segnalazioni inviate
                  </p>
                </div>
                <div className="rounded-lg border bg-muted/50 p-4">
                  <p className="text-2xl font-bold">
                    {stats.segnalazioni_chiuse}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Segnalazioni chiuse
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Alert>
          <AlertTitle>È un&apos;emergenza immediata?</AlertTitle>
          <AlertDescription className="mt-1 space-y-2">
            <p>
              Se il cane è ferito, investito o in pericolo su strada trafficata,
              chiama subito i soccorsi:
            </p>
            <ul className="space-y-1 font-medium text-foreground">
              <li>• Numero Unico Emergenze: 112</li>
              <li>• Polizia Locale / Servizio Veterinario ASL territoriale</li>
            </ul>
          </AlertDescription>
        </Alert>
      </div>
    </main>
  );
}
