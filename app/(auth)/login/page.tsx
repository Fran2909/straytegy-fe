"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { SubmitEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch, removeToken, saveToken } from "@/lib/api";
import { TokenRisposta, Utente } from "@/lib/types";
import { ArrowLeftIcon } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [inCaricamento, setInCaricamento] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  async function gestisciLogin(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrore(null);
    setInCaricamento(true);

    try {
      const tokenData = await apiFetch<TokenRisposta>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      saveToken(tokenData.access_token);

      const utente = await apiFetch<Utente>("/auth/me");

      if (utente.ruolo === "admin") {
        router.push("/admin");
      } else if (utente.ruolo === "ente") {
        router.push("/ente");
      } else {
        router.push("/cittadino");
      }
    } catch (err: unknown) {
      removeToken();
      setErrore(err instanceof Error ? err.message : "Accesso non riuscito");
    } finally {
      setInCaricamento(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <CardTitle className="text-2xl">Accedi</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={gestisciLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@esempio.it"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
              {inCaricamento ? "Accesso in corso..." : "Accedi"}
            </Button>

            <div className="flex items-center justify-between text-sm text-slate-600">
              <Link href="/" className="flex items-center">
                <ArrowLeftIcon />
                Torna alla home
              </Link>
              <Link
                href="/registrati"
                className="font-semibold hover:underline"
              >
                Registrati
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
