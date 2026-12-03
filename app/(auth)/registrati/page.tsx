"use client";

import Link from "next/link";
import { SubmitEvent, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { Utente } from "@/lib/types";
import { ArrowLeftIcon } from "lucide-react";

export default function RegistratiPage() {
  const [codiceFiscale, setCodiceFiscale] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [inCaricamento, setInCaricamento] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [creato, setCreato] = useState(false);

  async function gestisciInvio(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrore(null);
    setInCaricamento(true);

    try {
      await apiFetch<Utente>("/auth/sign-up/cittadino", {
        method: "POST",
        body: JSON.stringify({
          codice_fiscale: codiceFiscale,
          username,
          email,
          password,
        }),
      });
      setCreato(true);
    } catch (err: unknown) {
      setErrore(
        err instanceof Error ? err.message : "Errore durante la registrazione",
      );
    } finally {
      setInCaricamento(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <CardTitle className="text-2xl">Registrati</CardTitle>
        </CardHeader>
        <CardContent>
          {creato ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                Account creato con successo! Ora puoi effettuare l&apos;accesso.
              </div>
              <Link
                href="/login"
                className={buttonVariants({ className: "w-full" })}
              >
                Vai al login
              </Link>
            </div>
          ) : (
            <form onSubmit={gestisciInvio} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="codice_fiscale">Codice Fiscale</Label>
                <Input
                  id="codice_fiscale"
                  value={codiceFiscale}
                  onChange={(e) =>
                    setCodiceFiscale(e.target.value.toUpperCase())
                  }
                  placeholder="RSSMRA80A01H501U"
                  maxLength={16}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="mariorossi"
                  minLength={3}
                  maxLength={50}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="mario@esempio.it"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  maxLength={128}
                  required
                />
              </div>

              {errore && (
                <p className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                  {errore}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={inCaricamento}>
                {inCaricamento ? "Registrazione..." : "Crea account"}
              </Button>
              <div className="flex items-center justify-between text-sm text-slate-600">
                <Link href="/" className="flex items-center">
                  <ArrowLeftIcon />
                  Torna alla home
                </Link>
                <p className="text-center text-sm text-slate-600">
                  Hai già un account?{" "}
                  <Link href="/login" className="font-semibold hover:underline">
                    Accedi
                  </Link>
                </p>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
